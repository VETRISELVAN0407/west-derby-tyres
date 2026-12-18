/* West Derby Tyres — site behaviour (config bindings, preloader, nav, reveal, reviews, enquiry) */
(function () {
  'use strict';
  const C = window.WDT_CONFIG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Shared helpers (exposed for booking.js / offers.js) ---------- */
  const WDT = (window.WDT = {
    waUrl(message) {
      return 'https://wa.me/' + C.contact.whatsappNumber + '?text=' + encodeURIComponent(message);
    },
    openWhatsApp(message) {
      const url = WDT.waUrl(message);
      const w = window.open(url, '_blank', 'noopener');
      return { url, opened: !!w };
    },
    emergencyMessage() {
      return [
        'URGENT EMERGENCY REQUEST — ' + C.company.name,
        '',
        'Hello, I need immediate tyre service assistance.',
        '',
        'Please contact me as soon as possible.'
      ].join('\n');
    },
    scrollToId(id) {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    },
    isValidPhone(v) {
      const digits = String(v).replace(/[\s\-().+]/g, '');
      return /^\d{7,15}$/.test(digits);
    }
  });

  /* ---------- Config bindings ---------- */
  const get = (path) => path.split('.').reduce((o, k) => (o ? o[k] : undefined), C);
  $$('[data-cfg]').forEach((el) => { const v = get(el.dataset.cfg); if (v != null) el.textContent = v; });

  const addrHtml = C.address.lines.map((l) => l.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))).join('<br>');
  $$('[data-address]').forEach((el) => { el.innerHTML = addrHtml; });

  $$('[data-hours]').forEach((ul) => {
    ul.innerHTML = C.hours.map((h) => `<li><span>${h.days}</span><span>${h.time}</span></li>`).join('');
  });

  $$('[data-link]').forEach((a) => {
    switch (a.dataset.link) {
      case 'tel': a.href = 'tel:' + C.contact.phoneTel; break;
      case 'mail': a.href = 'mailto:' + C.contact.email; break;
      case 'maps': a.href = C.address.mapsUrl; break;
      case 'whatsapp': a.href = 'https://wa.me/' + C.contact.whatsappNumber; break;
      case 'emergency': a.href = WDT.waUrl(WDT.emergencyMessage()); break;
    }
  });

  /* Social icons: always shown; networks with no URL in config.js stay inert until one is added */
  const socials = [['facebook', 'facebook'], ['instagram', 'instagram'], ['youtube', 'youtube'], ['x', 'twitter-x'], ['linkedin', 'linkedin']];
  $$('[data-social]').forEach((ul) => {
    ul.innerHTML = socials.map(([k, icon]) => {
      const url = (C.social && C.social[k]) || '';
      return `<li><a href="${url || '#'}" ${url ? 'target="_blank" rel="noopener"' : 'data-pending="1"'} aria-label="${k === 'x' ? 'X (Twitter)' : k}"><i class="bi bi-${icon}"></i></a></li>`;
    }).join('');
    $$('[data-pending]', ul).forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
  });

  /* Footer subscribe -> WhatsApp request (no data is stored on the site) */
  const sub = $('#subForm');
  if (sub) sub.addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = sub.elements.email, v = inp.value.trim();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    sub.classList.toggle('is-invalid', !ok);
    if (!ok) { inp.focus(); $('#subNote').textContent = 'Please enter a valid email address.'; return; }
    $('#subNote').textContent = 'Opens WhatsApp with your request. Nothing is stored on this website.';
    WDT.openWhatsApp(['SUBSCRIBE REQUEST — ' + C.company.name, '', 'Please add this email to your offers and tyre-care updates list:', v].join('\n'));
  });

  const year = $('#year'); if (year) year.textContent = new Date().getFullYear();

  /* Map: embed if provided, otherwise a link card */
  const mapWrap = $('#mapWrap');
  if (mapWrap) {
    if (C.address.mapsEmbedUrl) {
      mapWrap.innerHTML = `<iframe src="${C.address.mapsEmbedUrl}" title="Map showing the ${C.company.nameTitle} shop" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;
    } else {
      mapWrap.innerHTML = `<a class="map-card" href="${C.address.mapsUrl}" target="_blank" rel="noopener"><i class="bi bi-geo-alt-fill"></i><span><b>Find our shop on Google Maps</b><small>Open location &amp; directions</small></span><i class="bi bi-arrow-up-right"></i></a>`;
    }
  }

  /* Structured data: complete only when the owner confirms real details */
  if (C.configured) {
    const ld = $('#ld-json');
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'AutoRepair',
      name: C.company.nameTitle,
      slogan: C.company.tagline,
      description: C.company.description,
      url: C.company.siteUrl,
      telephone: C.contact.phoneTel,
      email: C.contact.email,
      address: { '@type': 'PostalAddress', streetAddress: C.address.lines.join(', ') },
      hasMap: C.address.mapsUrl
    });
  }

  /* ---------- Preloader ---------- */
  const html = document.documentElement;
  const pre = $('#preloader');
  const started = performance.now();
  let finished = false;
  // Multipage: play the intro once per visit, then skip it on later pages.
  let seenIntro = false;
  try { seenIntro = sessionStorage.getItem('wdt-intro') === '1'; sessionStorage.setItem('wdt-intro', '1'); } catch (e) { /* storage blocked: show every page */ }
  if (seenIntro && pre) pre.style.display = 'none';
  const plFill = $('#plFill'), plPct = $('#plPct');
  let pct = 0, loaded = false;
  const MIN_MS = 2200; // minimum time the intro is on screen
  function paint(v) { pct = v; if (plPct) plPct.textContent = Math.round(v) + '%'; if (plFill) plFill.style.width = v + '%'; }
  (function tick() {
    if (finished || !pre) return;
    const t = performance.now() - started;
    // climb steadily; hold at 92% until the page has really loaded
    const target = Math.min(loaded ? 100 : 92, (t / MIN_MS) * 100);
    paint(Math.max(pct, target));
    if (pct < 100) requestAnimationFrame(tick);
    else finishPreload();
  })();
  function finishPreload() {
    if (finished) return; finished = true;
    paint(100);
    const wait = seenIntro ? 0 : 250; // brief beat on 100%
    setTimeout(() => {
      if (pre) pre.classList.add('is-done');
      html.classList.remove('is-loading');
      html.classList.add('is-ready');
      setTimeout(() => pre && pre.remove(), 700);
      document.dispatchEvent(new CustomEvent('wdt:ready'));
    }, wait);
  }
  if (document.readyState === 'complete') loaded = true;
  else window.addEventListener('load', () => { loaded = true; });
  if (seenIntro) finishPreload();
  setTimeout(finishPreload, 6000); // safety net

  /* ---------- Header: solid on scroll ---------- */
  const header = $('#siteHeader');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Mobile nav: close after choosing a link / book button */
  const navEl = $('#mainNav');
  if (navEl && window.bootstrap) {
    const collapse = bootstrap.Collapse.getOrCreateInstance(navEl, { toggle: false });
    $$('a.nav-link, .dropdown-item, .nav-cta', navEl).forEach((el) => el.addEventListener('click', () => { if (navEl.classList.contains('show')) collapse.hide(); }));
    navEl.addEventListener('show.bs.collapse', () => header.classList.add('menu-open'));
    navEl.addEventListener('hidden.bs.collapse', () => header.classList.remove('menu-open'));
  }

  /* ---------- Smooth in-page scrolling ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.target === '_blank') return;
    const id = a.getAttribute('href').slice(1);
    if (!id || a.hasAttribute('data-book')) return;
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    WDT.scrollToId(id);
    history.replaceState(null, '', '#' + id);
  });

  /* ---------- Scroll reveal ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    html.classList.add('js-reveal');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- Reviews slider ---------- */
  const track = $('#revTrack');
  if (track) {
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    track.innerHTML = C.reviews.map((r) => {
      const stars = Array.from({ length: 5 }, (_, i) => `<i class="bi bi-star${i < r.rating ? '-fill' : ''}"></i>`).join('');
      return `<article class="rev-card">
        <span class="rev-avatar" aria-hidden="true">${esc(r.name.trim().charAt(r.name.trim().length - 1).toUpperCase())}</span>
        <div class="rev-main">
          <div class="stars" role="img" aria-label="${r.rating} out of 5 stars">${stars}</div>
          <blockquote>${esc(r.text)}</blockquote>
          <p class="rev-name"><b>${esc(r.name)}</b>${C.reviewsAreSample ? '<span class="rev-sample">Sample</span>' : ''}</p>
        </div>
      </article>`;
    }).join('');
    if (!C.reviewsAreSample) { const n = $('#reviewNote'); if (n) n.remove(); }

    const cards = $$('.rev-card', track);
    const count = $('#revCount');
    const pad = (n) => String(n).padStart(2, '0');
    const step = () => { const c = cards[0]; return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0) : 300; };
    const current = () => Math.min(cards.length - 1, Math.round(track.scrollLeft / step()));
    const update = () => {
      const i = current();
      count.textContent = pad(i + 1) + ' / ' + pad(cards.length);
      $('#revPrev').disabled = track.scrollLeft <= 4;
      $('#revNext').disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    };
    const go = (dir) => track.scrollBy({ left: dir * step(), behavior: reduceMotion ? 'auto' : 'smooth' });
    $('#revPrev').addEventListener('click', () => go(-1));
    $('#revNext').addEventListener('click', () => go(1));
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- Hero / emergency link behaviour ---------- */
  // Emergency links are plain wa.me anchors (target=_blank) — nothing else needed.

  /* ---------- Enquiry form → WhatsApp ---------- */
  const form = $('#enquiryForm');
  if (form) {
    const setInvalid = (el, bad) => el.classList.toggle('is-invalid', bad);
    form.addEventListener('input', (e) => { if (e.target.classList.contains('is-invalid')) e.target.classList.remove('is-invalid'); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = form.elements;
      const name = f.name.value.trim(), phone = f.phone.value.trim(), email = f.email.value.trim(), msg = f.message.value.trim();
      const bad = {
        name: name.length < 2,
        phone: !WDT.isValidPhone(phone),
        email: email !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email),
        message: msg.length < 3
      };
      Object.keys(bad).forEach((k) => setInvalid(f[k], bad[k]));
      const firstBad = Object.keys(bad).find((k) => bad[k]);
      if (firstBad) { f[firstBad].focus(); return; }
      const text = [
        'WEBSITE ENQUIRY — ' + C.company.name, '',
        'Name: ' + name,
        'Phone: ' + phone,
        'Email: ' + (email || 'Not provided'), '',
        'Message: ' + msg
      ].join('\n');
      WDT.openWhatsApp(text);
    });
  }
})();
