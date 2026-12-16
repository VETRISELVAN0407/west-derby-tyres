/* West Derby Tyres — frontend-only booking flow (calendar → slots → details → review → WhatsApp)
   No data is stored anywhere. Availability is display-only and driven by config.js → booking. */
(function () {
  'use strict';
  const CFG = window.WDT_CONFIG;
  const B = CFG.booking;
  const WDT = window.WDT;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const modalEl = $('#bookingModal');
  if (!modalEl) return;
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);

  const SERVICES = {
    shop: { label: 'Shop Visit', icon: 'bi-shop' },
    home: { label: 'Home Service', icon: 'bi-truck' }
  };
  const pad = (n) => String(n).padStart(2, '0');
  const keyOf = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const state = { step: 1, service: null, date: null, slotId: null, viewY: 0, viewM: 0, lastUrl: '' };

  /* ---------------- Availability (configurable in config.js) ---------------- */
  function slotsFor(date) {
    const k = keyOf(date);
    const dayClosed = B.closedWeekdays.includes(date.getDay()) || B.blockedDates.includes(k);
    const blocked = (B.blockedSlots && B.blockedSlots[k]) || [];
    const now = new Date();
    const isToday = keyOf(now) === k;
    return B.slots.map((s) => {
      let ok = s.enabled !== false && !dayClosed && !blocked.includes(s.id);
      if (ok && isToday) {
        const [h, m] = s.start.split(':').map(Number);
        const startMs = new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, m).getTime();
        if (startMs < now.getTime() + B.minLeadMinutes * 60000) ok = false;
      }
      return Object.assign({}, s, { available: ok });
    });
  }
  const dayAvailable = (d) => slotsFor(d).some((s) => s.available);
  const today = () => startOfDay(new Date());
  const maxDate = () => { const t = today(); t.setDate(t.getDate() + B.windowDays); return t; };
  const slotById = (id) => B.slots.find((s) => s.id === id);

  /* ---------------- Opening / resetting ---------------- */
  function reset() {
    state.service = null; state.date = null; state.slotId = null; state.lastUrl = '';
    const t = today(); state.viewY = t.getFullYear(); state.viewM = t.getMonth();
    $('#bkSent').hidden = true;
    renderSlots(); renderCalendar();
  }

  function open(service, pre) {
    reset();
    if (service && SERVICES[service]) {
      state.service = service;
      if (pre && pre.date && pre.slotId) {
        state.date = pre.date; state.slotId = pre.slotId;
        state.viewY = pre.date.getFullYear(); state.viewM = pre.date.getMonth();
        renderCalendar(); renderSlots(); goTo(3);
      } else if (pre && pre.date) {
        state.date = pre.date; state.viewY = pre.date.getFullYear(); state.viewM = pre.date.getMonth();
        renderCalendar(); renderSlots(); goTo(2);
      } else goTo(2);
    } else goTo(1);
    modal.show();
  }
  WDT.openBooking = open;

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-book]');
    if (!el) return;
    e.preventDefault();
    open(el.dataset.book);
  });

  /* ---------------- Step navigation ---------------- */
  function goTo(n) {
    state.step = n;
    $$('.bk-step', modalEl).forEach((s) => { s.hidden = Number(s.dataset.step) !== n; });
    $$('#bkProgress li').forEach((li) => {
      const p = Number(li.dataset.p);
      li.classList.toggle('is-active', p === n);
      li.classList.toggle('is-done', p < n);
      if (p === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    const footer = $('#bkFooter'), back = $('#bkBack'), next = $('#bkNext');
    footer.hidden = n === 1;
    back.querySelector('span').textContent = 'Back';
    if (n === 2) { next.innerHTML = '<span>Continue</span> <i class="bi bi-chevron-right"></i>'; updateNext(); }
    if (n === 3) {
      next.innerHTML = '<i class="bi bi-whatsapp"></i> <span>Confirm Booking</span>'; next.disabled = false;
      renderSummary(); $('#bkSent').hidden = true;
      $$('.only-home-txt', modalEl).forEach((el) => { el.hidden = state.service !== 'home'; });
    }
    $('#bkBody').scrollTop = 0;
    const h = $('.bk-step:not([hidden]) h3', modalEl); if (h) h.focus({ preventScroll: true });
  }

  function updateNext() { $('#bkNext').disabled = !(state.date && state.slotId); }

  $('#bkBack').addEventListener('click', () => { if (state.step > 1) goTo(state.step - 1); });
  $('#bkNext').addEventListener('click', () => {
    if (state.step === 2 && state.date && state.slotId) goTo(3);
    else if (state.step === 3) confirm();
  });

  /* ---------------- Step 1: service ---------------- */
  $$('.svc-opt', modalEl).forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.svc === 'emergency') { WDT.openWhatsApp(WDT.emergencyMessage()); modal.hide(); return; }
    state.service = b.dataset.svc;
    goTo(2);
  }));

  /* ---------------- Step 2: calendar ---------------- */
  function renderCalendar() {
    const grid = $('#calGrid');
    const first = new Date(state.viewY, state.viewM, 1);
    $('#calTitle').textContent = first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    const offset = (first.getDay() + 6) % 7; // Monday first
    const days = new Date(state.viewY, state.viewM + 1, 0).getDate();
    const t = today(), max = maxDate();
    let html = '';
    for (let i = 0; i < offset; i++) html += '<span class="cal-blank"></span>';
    for (let d = 1; d <= days; d++) {
      const date = new Date(state.viewY, state.viewM, d);
      const k = keyOf(date);
      const past = date < t, beyond = date > max;
      const off = past || beyond || !dayAvailable(date);
      const sel = state.date && keyOf(state.date) === k;
      const cls = ['cal-day', keyOf(t) === k ? 'is-today' : '', sel ? 'is-selected' : ''].filter(Boolean).join(' ');
      const label = date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      html += `<button type="button" class="${cls}" data-date="${k}" ${off ? 'disabled' : ''} aria-pressed="${sel ? 'true' : 'false'}" aria-label="${label}${off ? ' (unavailable)' : ''}">${d}</button>`;
    }
    grid.innerHTML = html;
    const prevOk = state.viewY > t.getFullYear() || (state.viewY === t.getFullYear() && state.viewM > t.getMonth());
    const nextFirst = new Date(state.viewY, state.viewM + 1, 1);
    $('#calPrev').disabled = !prevOk;
    $('#calNext').disabled = nextFirst > max;
  }
  $('#calPrev').addEventListener('click', () => { state.viewM--; if (state.viewM < 0) { state.viewM = 11; state.viewY--; } renderCalendar(); });
  $('#calNext').addEventListener('click', () => { state.viewM++; if (state.viewM > 11) { state.viewM = 0; state.viewY++; } renderCalendar(); });
  $('#calGrid').addEventListener('click', (e) => {
    const b = e.target.closest('.cal-day'); if (!b || b.disabled) return;
    const [y, m, d] = b.dataset.date.split('-').map(Number);
    state.date = new Date(y, m - 1, d);
    state.slotId = null; // one slot at a time; a new date resets it
    renderCalendar(); renderSlots(); updateNext();
  });

  /* ---------------- Step 2: time slots ---------------- */
  function renderSlots() {
    const box = $('#slots'), title = $('#slotTitle');
    if (!state.date) { box.innerHTML = '<p class="slot-empty">Select a date to see available times.</p>'; return; }
    box.innerHTML = slotsFor(state.date).map((s) => {
      const sel = state.slotId === s.id;
      return `<button type="button" role="radio" aria-checked="${sel}" class="slot${sel ? ' is-selected' : ''}" data-slot="${s.id}" ${s.available ? '' : 'disabled'}>
        <span>${s.label}</span><small>${s.available ? (sel ? 'Selected' : 'Available') : 'Unavailable'}</small></button>`;
    }).join('');
  }
  $('#slots').addEventListener('click', (e) => {
    const b = e.target.closest('.slot'); if (!b || b.disabled) return;
    state.slotId = b.dataset.slot;
    renderSlots(); updateNext();
  });

  const longDate = (d) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  /* ---------------- Step 4: summary + WhatsApp ---------------- */
  function collect() {
    return {
      service: SERVICES[state.service].label,
      home: state.service === 'home',
      date: longDate(state.date),
      time: slotById(state.slotId).label
    };
  }

  function renderSummary() {
    const d = collect();
    const rows = [
      ['Service type', d.service],
      ['Date', d.date],
      ['Time', d.time],
      d.home ? ['Location', 'Your home / chosen location — add the full address in WhatsApp'] : ['Location', CFG.address.lines.join(', ')]
    ];
    $('#bkSummary').innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  }

  function buildMessage(d) {
    return [
      'NEW SERVICE BOOKING — ' + CFG.company.name,
      '',
      'Service Type: ' + d.service,
      '',
      'Appointment Date: ' + d.date,
      'Preferred Time: ' + d.time,
      '',
      'Please confirm this appointment.'
    ].join('\n');
  }

  function confirm() {
    const res = WDT.openWhatsApp(buildMessage(collect()));
    const link = $('#bkResend');
    link.href = res.url;
    $('#bkSent').hidden = false;
    $('#bkSent').scrollIntoView({ block: 'nearest' });
  }

  /* ---------------- Inline "Book Your Appointment" widget ---------------- */
  const qbGo = $('#qbGo');
  if (qbGo) {
    let qbSvc = 'shop';
    const label = qbGo.querySelector('span'), foot = $('#qbFoot span');
    $$('[data-qb-svc]').forEach((b) => b.addEventListener('click', () => {
      qbSvc = b.dataset.qbSvc;
      $$('[data-qb-svc]').forEach((x) => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
      const em = qbSvc === 'emergency';
      qbGo.closest('.book-widget').classList.toggle('is-emergency', em);
      label.textContent = em ? 'Request Emergency Help' : 'Continue Booking';
      foot.textContent = em
        ? 'Opens a WhatsApp enquiry for urgent help. This is a message to our team, not an automatic dispatch — help is only on its way once we confirm.'
        : $('#qbFoot').dataset.default;
    }));
    qbGo.addEventListener('click', () => {
      if (qbSvc === 'emergency') WDT.openWhatsApp(WDT.emergencyMessage());
      else open(qbSvc);
    });
  }
})();
