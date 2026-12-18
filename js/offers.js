/* West Derby Tyres — first-visit offer popup (content comes from config.js → offer) */
(function () {
  'use strict';
  const O = window.WDT_CONFIG.offer;
  const modalEl = document.getElementById('offerModal');
  if (!modalEl || !O || !O.enabled) return;

  const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
  const img = document.getElementById('offerImg');
  img.src = O.image; img.alt = O.imageAlt || '';
  const hl = document.getElementById('offerHeadline');
  const parts = String(O.headline).split(/(?<=\.)\s+/);
  hl.textContent = parts[0];
  if (parts.length > 1) { hl.append(document.createElement('br')); const em = document.createElement('em'); em.textContent = parts.slice(1).join(' '); hl.append(em); }
  set('offerText', O.text);
  set('offerValidity', O.validity);
  set('offerCta', O.cta);
  const eyebrow = document.getElementById('offerEyebrow');
  eyebrow.append(document.createTextNode(O.eyebrow || ''));
  const sample = document.getElementById('offerSample');
  if (O.sampleLabel) { sample.textContent = O.sampleLabel; sample.hidden = false; }

  const KEY = 'wdt_offer_seen';
  let seen = false;
  try { seen = sessionStorage.getItem(KEY) === '1'; } catch (e) { /* storage blocked: show once per page load */ }
  if (seen) return;

  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  const markSeen = () => { try { sessionStorage.setItem(KEY, '1'); } catch (e) {} };

  function show() { markSeen(); modal.show(); }
  if (document.documentElement.classList.contains('is-ready')) setTimeout(show, O.delayMs || 0);
  else document.addEventListener('wdt:ready', () => setTimeout(show, O.delayMs || 0), { once: true });

  // "Book Now" → close popup, then take the visitor to the booking section
  document.getElementById('offerCta').addEventListener('click', () => {
    modalEl.addEventListener('hidden.bs.modal', () => window.WDT.scrollToId('service'), { once: true });
    modal.hide();
  });
})();
