/* West Derby Tyres — site behaviour. Reads js/config.js. */
(function () {
  'use strict';
  var C = window.WDT_CONFIG;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  function waUrl(msg) { return 'https://wa.me/' + C.contact.whatsappNumber + '?text=' + encodeURIComponent(msg); }
  function validPhone(v) { return /^\d{7,15}$/.test(String(v).replace(/[\s\-().+]/g, '')); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  /* ---------- config bindings ---------- */
  function get(p) { return p.split('.').reduce(function (o, k) { return o ? o[k] : undefined; }, C); }
  $$('[data-cfg]').forEach(function (el) { var v = get(el.dataset.cfg); if (v != null) el.textContent = v; });
  var addr = C.address.lines.map(esc).join('<br>');
  $$('[data-address]').forEach(function (el) { el.innerHTML = addr; });
  $$('[data-hours]').forEach(function (ul) { ul.innerHTML = C.hours.map(function (h) { return '<li><span>' + esc(h.days) + '</span><span>' + esc(h.time) + '</span></li>'; }).join(''); });
  $$('[data-link]').forEach(function (a) {
    var t = a.dataset.link;
    if (t === 'tel') a.href = 'tel:' + C.contact.phoneTel;
    if (t === 'mail') a.href = 'mailto:' + C.contact.email;
    if (t === 'maps') { a.href = C.address.mapsUrl; a.target = '_blank'; a.rel = 'noopener'; }
    if (t === 'whatsapp') { a.href = 'https://wa.me/' + C.contact.whatsappNumber; a.target = '_blank'; a.rel = 'noopener'; }
    if (t === 'emergency') { a.href = waUrl('URGENT EMERGENCY REQUEST — ' + C.company.name + '\n\nHello, I need immediate tyre service assistance. Please contact me as soon as possible.'); a.target = '_blank'; a.rel = 'noopener'; }
  });
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* offer band */
  var o = C.offer;
  if (o && $('#offer')) {
    if (!o.enabled) { $('#offer').hidden = true; }
    else {
      var hp = o.headline.split(/(?<=\.)\s+/); $('#offerHead').innerHTML = '<span>' + esc(hp[0]) + '</span>' + (hp[1] ? '<em>' + esc(hp.slice(1).join(' ')) + '</em>' : '');
      $('#offerText').textContent = o.text + ' ' + o.validity;
      if (o.sampleLabel) { var s = $('#offerSample'); s.textContent = o.sampleLabel; s.hidden = false; }
    }
  }

  /* ---------- nav ---------- */
  var burger = $('.burger'), nav = $('.nav');
  if (burger) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') !== 'true';
      burger.setAttribute('aria-expanded', open);
      nav.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { burger.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); document.body.style.overflow = ''; }); });
  }
  var hdr = $('.hdr'), lastY = 0;
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    if (hdr && !(nav && nav.classList.contains('open'))) hdr.classList.toggle('hide', y > lastY && y > 300);
    lastY = y;
  }, { passive: true });

  /* ---------- reveal + spin ---------- */
  var rv = $$('[data-r]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  /* how-it-works scroll animation */
  var stp = $('.stp');
  if (stp && !reduce) {
    var sTyre = $('.stp__tyre', stp), sCards = $$('.stp__list li:not(.gt)', stp), sArrows = $$('.stp__list .gt', stp), sBtn = $('.stp__btn', stp), sTick = false;
    stp.classList.add('stp--anim');
    function clamp01(v) { return Math.max(0, Math.min(1, v)); }
    function stpUpdate() {
      sTick = false;
      var r = stp.getBoundingClientRect(), vh = window.innerHeight;
      var p = clamp01((vh - r.top) / (vh + r.height * 0.4));   // 0 as it enters, 1 as it leaves
      var enter = clamp01(p / 0.55);
      if (sTyre) {
        sTyre.style.transform = 'translate3d(' + ((1 - enter) * 120) + 'px,' + ((p - 0.5) * -60) + 'px,0) rotate(' + ((1 - enter) * 24 + (p - 0.5) * 6) + 'deg) scale(' + (0.78 + 0.22 * enter) + ')';
        sTyre.style.opacity = clamp01(enter * 1.4);
      }
      sCards.forEach(function (c, i) {
        var t = clamp01((p - 0.08 - i * 0.1) / 0.22);
        c.style.opacity = t;
        c.style.transform = 'translate3d(0,' + ((1 - t) * 50) + 'px,0) scale(' + (0.92 + 0.08 * t) + ')';
      });
      sArrows.forEach(function (a, i) {
        var t = clamp01((p - 0.2 - i * 0.1) / 0.15);
        a.style.opacity = t; a.style.transform = 'translateX(' + ((1 - t) * -14) + 'px)';
      });
      if (sBtn) { var tb = clamp01((p - 0.42) / 0.2); sBtn.style.opacity = tb; sBtn.style.transform = 'translateX(' + ((1 - tb) * -60) + 'px)'; }
    }
    function stpReq() { if (!sTick) { sTick = true; requestAnimationFrame(stpUpdate); } }
    window.addEventListener('scroll', stpReq, { passive: true });
    window.addEventListener('resize', stpReq);
    stpUpdate();
  }

  var spins = $$('[data-spin]');
  if (spins.length && !reduce) {
    var tick = false;
    var upd = function () {
      tick = false;
      spins.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > innerHeight + 100) return;
        el.style.transform = 'rotate(' + ((r.top + r.height / 2) * -0.35).toFixed(1) + 'deg)';
      });
    };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* ---------- tyre size decoder ---------- */
  var dec = $('#decoder');
  if (dec) {
    var LI = { 75: 387, 80: 450, 82: 475, 84: 500, 86: 530, 88: 560, 89: 580, 90: 600, 91: 615, 92: 630, 94: 670, 95: 690, 96: 710, 97: 730, 98: 750, 99: 775, 100: 800, 102: 850, 104: 900, 105: 925, 106: 950, 108: 1000, 110: 1060 };
    var SP = { Q: 160, S: 180, T: 190, H: 210, V: 240, W: 270, Y: 300 };
    var f = {
      w: $('#dW'), a: $('#dA'), r: $('#dR'), l: $('#dL'), s: $('#dS')
    };
    function opts(sel, arr, def, fmt) { sel.innerHTML = arr.map(function (v) { return '<option value="' + v + '"' + (v == def ? ' selected' : '') + '>' + (fmt ? fmt(v) : v) + '</option>'; }).join(''); }
    var ws = []; for (var i = 135; i <= 335; i += 10) ws.push(i);
    ws = [145, 155, 165, 175, 185, 195, 205, 215, 225, 235, 245, 255, 265, 275, 285, 295, 305, 315];
    opts(f.w, ws, 205);
    opts(f.a, [30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80], 55);
    opts(f.r, [13, 14, 15, 16, 17, 18, 19, 20, 21, 22], 16, function (v) { return 'R' + v; });
    opts(f.l, Object.keys(LI).map(Number), 91);
    opts(f.s, Object.keys(SP), 'V');
    function run() {
      var w = +f.w.value, a = +f.a.value, r = +f.r.value, l = +f.l.value, s = f.s.value;
      var code = w + '/' + a + ' R' + r + ' ' + l + s;
      $('#arcTop').textContent = code;
      $('#arcBot').textContent = code;
      var side = w * a / 100;
      $('#oW').innerHTML = '<b>' + w + '</b> mm wide';
      $('#oR').innerHTML = '<b>' + r + '</b> inch rim';
      $('#oL').innerHTML = '<b>' + l + ' ' + s + '</b> load index';
      $('#oA').innerHTML = '<b>' + Math.round(side) + '</b> mm sidewall';
      $('#oS').innerHTML = '<b>' + s + '</b> speed rating <small>(' + SP[s] + ' km/h)</small>';
      $('#oT').innerHTML = '<b>Radial</b> tyre <small>(' + LI[l] + ' kg max)</small>';
      $('#decoCode').textContent = code;
    }
    $('#decoRead').addEventListener('click', function () {
      run();
      var rd = $('.read2', dec); rd.classList.remove('pulse'); void rd.offsetWidth; rd.classList.add('pulse');
    });
    $$('select', dec).forEach(function (s) { s.addEventListener('change', run); });
    run();
    $('#decoBook').addEventListener('click', function () {
      try { sessionStorage.setItem('wdt_size', $('#decoCode').textContent); } catch (e) {}
    });
  }

  /* ---------- booking ---------- */
  var bk = $('#bookForm');
  if (bk) {
    var B = C.booking, today = new Date(); today.setHours(0, 0, 0, 0);
    var dateEl = $('#bDate'), slotsEl = $('#slots');
    var max = new Date(today); max.setDate(max.getDate() + B.windowDays);
    dateEl.min = iso(today); dateEl.max = iso(max);
    var vSel = $('#bVeh'); vSel.innerHTML = '<option value="">Choose vehicle…</option>' + B.vehicleTypes.map(function (v) { return '<option>' + esc(v) + '</option>'; }).join('');
    try { var sz = sessionStorage.getItem('wdt_size'); if (sz && $('#bSize')) $('#bSize').value = sz; } catch (e) {}
    var q = new URLSearchParams(location.search).get('service');
    if (q) { var r0 = $('input[name=service][value="' + q + '"]'); if (r0) r0.checked = true; }

    function renderSlots() {
      var v = dateEl.value;
      if (!v) { slotsEl.innerHTML = ''; return; }
      var d = new Date(v + 'T00:00:00');
      if (B.closedWeekdays.indexOf(d.getDay()) > -1 || B.blockedDates.indexOf(v) > -1) { slotsEl.innerHTML = '<p class="none note">We are closed that day. Please pick another date.</p>'; return; }
      var now = new Date(), isToday = iso(d) === iso(now), blocked = B.blockedSlots[v] || [], html = '', n = 0;
      B.slots.forEach(function (s) {
        if (!s.enabled) return;
        var p = s.start.split(':'), t = new Date(d); t.setHours(+p[0], +p[1], 0, 0);
        var off = blocked.indexOf(s.id) > -1 || (isToday && t - now < B.minLeadMinutes * 60000);
        if (!off) n++;
        html += '<label class="choice"><input type="radio" name="slot" value="' + esc(s.label) + '"' + (off ? ' disabled' : '') + '><span>' + esc(s.label) + '</span></label>';
      });
      slotsEl.innerHTML = n ? html : '<p class="none note">No times left that day. Please pick another date.</p>';
      sync();
    }
    function sync() {
      var sv = ($('input[name=service]:checked') || {}).value, sl = ($('input[name=slot]:checked') || {}).value;
      var map = { shop: 'Visit the shop', home: 'Mobile — at my address' };
      $('#sumService').textContent = sv ? map[sv] : '—';
      $('#sumWhen').textContent = dateEl.value ? new Date(dateEl.value + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + (sl ? ', ' + sl : '') : '—';
      $('#sumVeh').textContent = vSel.value || '—';
    }
    bk.addEventListener('change', function (e) { if (e.target === dateEl) renderSlots(); else sync(); });
    renderSlots();

    bk.addEventListener('submit', function (e) {
      e.preventDefault();
      var errs = {}, name = $('#bName').value.trim(), phone = $('#bPhone').value.trim();
      var sv = ($('input[name=service]:checked') || {}).value, sl = ($('input[name=slot]:checked') || {}).value;
      if (!sv) errs.service = 'Choose shop or mobile.';
      if (!vSel.value) errs.veh = 'Choose your vehicle.';
      if (!dateEl.value) errs.date = 'Pick a date.';
      else if (!sl) errs.slot = 'Pick a time.';
      if (!name) errs.name = 'Enter your name.';
      if (!validPhone(phone)) errs.phone = 'Enter a valid phone number (7–15 digits).';
      ['service', 'veh', 'date', 'slot', 'name', 'phone'].forEach(function (k) { var el = $('#e-' + k); if (el) el.textContent = errs[k] || ''; });
      var first = Object.keys(errs)[0];
      if (first) { var t = $('#e-' + first); t.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); return; }
      var lines = ['BOOKING REQUEST — ' + C.company.name, '',
        'Service: ' + (sv === 'shop' ? 'Visit the shop' : 'Mobile tyre service'),
        'Vehicle: ' + vSel.value,
        'Tyre size: ' + ($('#bSize').value.trim() || 'Not sure'),
        'Date: ' + dateEl.value, 'Time: ' + sl, '',
        'Name: ' + name, 'Phone: ' + phone];
      var n = $('#bNotes').value.trim(); if (n) lines.push('', 'Notes: ' + n);
      lines.push('', 'Please confirm availability. Thank you.');
      var url = waUrl(lines.join('\n'));
      window.open(url, '_blank', 'noopener');
      var done = $('#bDone'); done.hidden = false; $('#bResend').href = url; done.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  /* ---------- enquiry ---------- */
  var en = $('#enqForm');
  if (en) {
    en.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = $('#eName').value.trim(), p = $('#ePhone').value.trim(), m = $('#eMsg').value.trim(), bad = false;
      $('#x-name').textContent = n ? '' : 'Enter your name.'; if (!n) bad = true;
      $('#x-phone').textContent = validPhone(p) ? '' : 'Enter a valid phone number (7–15 digits).'; if (!validPhone(p)) bad = true;
      $('#x-msg').textContent = m ? '' : 'Tell us how we can help.'; if (!m) bad = true;
      if (bad) return;
      var mail = $('#eMail').value.trim();
      var msg = 'ENQUIRY — ' + C.company.name + '\n\nName: ' + n + '\nPhone: ' + p + (mail ? '\nEmail: ' + mail : '') + '\n\n' + m;
      window.open(waUrl(msg), '_blank', 'noopener');
      $('#enqDone').hidden = false;
    });
  }

  /* map */
  var map = $('#mapBox');
  if (map) {
    if (C.address.mapsEmbedUrl) map.innerHTML = '<iframe title="Map to ' + esc(C.company.nameTitle) + '" loading="lazy" src="' + esc(C.address.mapsEmbedUrl) + '"></iframe>';
    else map.innerHTML = '<div><p class="lead" style="font-weight:700;margin-bottom:20px">' + addr + '</p><a class="btn" target="_blank" rel="noopener" href="' + esc(C.address.mapsUrl) + '">Open in Google Maps</a></div>';
  }
})();
