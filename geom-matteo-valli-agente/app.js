/* Geom. Matteo Valli: header, menu, hero drawing, reveals, count-up, document checklist, services swap, method line, strip, parallax, form. */
(function () {
  'use strict';
  var d = document, w = window;
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* year */
  var yr = d.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* header shrink + floating WhatsApp */
  var hdr = d.getElementById('hdr'), wa = d.querySelector('.wa');
  function onScroll() {
    if (hdr) hdr.classList.toggle('is-scrolled', w.scrollY > 24);
    if (wa) wa.classList.toggle('is-on', w.scrollY > w.innerHeight * 0.7);
  }
  w.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* mobile menu */
  var burger = d.querySelector('.burger'), menu = d.getElementById('menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    menu.hidden = !open;
    d.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu && !menu.hidden) { setMenu(false); burger.focus(); } });
  w.addEventListener('resize', function () { if (w.innerWidth > 1080) setMenu(false); });

  /* disabled language link */
  d.querySelectorAll('[aria-disabled="true"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });

  /* hero: construction lines draw, M settles, frame opens on the photo */
  var hero = d.querySelector('.hero');
  if (hero && !reduce) {
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      hero.classList.add('is-in');
      setTimeout(function () { hero.classList.add('is-drift'); }, 3000);
    }); });
  } else if (hero) { hero.classList.add('is-in'); }

  /* reveals */
  var groups = ['.proof__item', '.ver__aside > *', '.svc__head > *', '.sv', '.met__head > *', '.show__head > *', '.card', '.about__txt > *', '.about__pic', '.office__card', '.contact__info > *', '.form'];
  var items = [];
  groups.forEach(function (sel) {
    d.querySelectorAll(sel).forEach(function (el, i) {
      if (!el.classList.contains('about__pic')) el.classList.add('reveal');
      el.style.setProperty('--d', (Math.min(i, 6) * 0.08) + 's');
      items.push(el);
    });
  });
  d.querySelectorAll('.proof__item').forEach(function (el) { el.classList.add('count-host'); });
  function show(el) { el.classList.add('is-in'); if (el.classList.contains('count-host')) countUp(el); }
  if (reduce || !('IntersectionObserver' in w)) { items.forEach(function (el) { el.classList.add('is-in'); }); }
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { if (el.getBoundingClientRect().top < w.innerHeight) show(el); else io.observe(el); });
  }

  /* count-up (sourced figures only: Google rating and review count) */
  function countUp(host) {
    var el = host.querySelector('.count'); if (!el || el.dataset.done) return; el.dataset.done = '1';
    var to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || '0', 10);
    var fmt = function (v) { return v.toFixed(dec).replace('.', ','); };
    if (reduce) { el.textContent = fmt(to); return; }
    var t0 = null, dur = 1400;
    function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1); el.textContent = fmt(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }

  /* document checklist: each item ticks when it reaches the middle of the screen */
  var cks = [].slice.call(d.querySelectorAll('.ck')), vc = d.getElementById('vc');
  function setCount() { if (vc) vc.textContent = cks.filter(function (c) { return c.classList.contains('is-done'); }).length; }
  if (reduce || !('IntersectionObserver' in w)) { cks.forEach(function (c) { c.classList.add('is-done'); }); setCount(); }
  else {
    var cio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-done'); cio.unobserve(e.target); setCount(); } }); }, { rootMargin: '0px 0px -42% 0px' });
    cks.forEach(function (c) { cio.observe(c); });
  }

  /* services: hover, focus or tap swaps the photo */
  var svs = d.querySelectorAll('.sv'), pics = d.querySelectorAll('.svc__pic img');
  function pick(k) {
    svs.forEach(function (s) { s.classList.toggle('is-on', s.dataset.k === k); });
    pics.forEach(function (p) { p.classList.toggle('is-on', p.dataset.k === k); });
  }
  svs.forEach(function (s) {
    s.addEventListener('mouseenter', function () { pick(s.dataset.k); });
    s.addEventListener('focus', function () { pick(s.dataset.k); });
    s.addEventListener('click', function () { pick(s.dataset.k); });
  });

  /* method line draws with scroll, steps light up as the line reaches them */
  var steps = d.querySelector('[data-steps]');
  var line = steps && steps.querySelector('.steps__line span');
  var stepEls = steps ? [].slice.call(steps.querySelectorAll('.step')) : [];
  var off = d.querySelector('.office__img img');
  var ticking = false;
  function onFrame() {
    ticking = false;
    var vh = w.innerHeight;
    if (steps && line) {
      var r = steps.getBoundingClientRect();
      var p = Math.max(0, Math.min(1, (vh * 0.75 - r.top) / (r.height * 0.9)));
      if (reduce) p = 1;
      steps.style.setProperty('--p', p.toFixed(3));
      var mobile = w.innerWidth <= 760;
      stepEls.forEach(function (s, i) {
        var at = mobile ? (s.offsetTop / r.height) : (i / stepEls.length);
        s.classList.toggle('is-lit', p >= at + 0.02 || p >= 0.999);
      });
    }
    if (off && !reduce) {
      var o = off.parentNode.parentNode.getBoundingClientRect();
      if (o.bottom > 0 && o.top < vh) { var k = (o.top + o.height / 2 - vh / 2) / vh; off.style.setProperty('--py', (k * -60).toFixed(1) + 'px'); }
    }
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } }
  w.addEventListener('scroll', req, { passive: true }); w.addEventListener('resize', req); onFrame();

  /* strip: mouse drag + arrows */
  var strip = d.querySelector('.strip');
  if (strip) {
    var down = false, sx = 0, sl = 0, moved = false;
    strip.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = strip.scrollLeft; });
    w.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; strip.classList.add('is-drag'); } strip.scrollLeft = sl - dx; });
    w.addEventListener('pointerup', function () { down = false; strip.classList.remove('is-drag'); });
    strip.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    strip.addEventListener('dragstart', function (e) { e.preventDefault(); });
    d.querySelectorAll('.arrow').forEach(function (b) {
      b.addEventListener('click', function () {
        var c = strip.querySelector('.card'); var stepW = c ? c.getBoundingClientRect().width + 16 : 320;
        strip.scrollBy({ left: stepW * parseInt(b.dataset.dir, 10), behavior: reduce ? 'auto' : 'smooth' });
      });
    });
  }

  /* form validation */
  var form = d.querySelector('.form');
  if (form) {
    var msgs = { nome: 'Scrivete nome e cognome.', phone: 'Serve un numero di telefono valido.', email: "Controllate l'indirizzo email.", motivo: 'Scegliete un motivo.' };
    function check(el) {
      var f = el.closest('.f'), err = f && f.querySelector('.err'), ok = true, v = (el.value || '').trim();
      if (el.name === 'phone') ok = v.replace(/[^0-9]/g, '').length >= 8;
      else if (el.name === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      else ok = v.length > 1 || (el.tagName === 'SELECT' && v.length > 0);
      if (f) f.classList.toggle('is-bad', !ok);
      if (err) err.textContent = ok ? '' : msgs[el.name] || '';
      el.setAttribute('aria-invalid', String(!ok));
      return ok;
    }
    var req2 = form.querySelectorAll('input[required]:not([type="checkbox"]), select[required]');
    req2.forEach(function (el) { el.addEventListener('blur', function () { if (el.value) check(el); }); el.addEventListener('input', function () { if (el.closest('.f').classList.contains('is-bad')) check(el); }); });
    form.addEventListener('submit', function (e) {
      var ok = true, first = null;
      req2.forEach(function (el) { if (!check(el)) { ok = false; first = first || el; } });
      var pv = form.querySelector('input[name="privacy"]'), pe = form.querySelector('.err--chk');
      if (pv && !pv.checked) { ok = false; if (pe) pe.textContent = 'Serve il consenso per essere ricontattati.'; first = first || pv; } else if (pe) pe.textContent = '';
      if (!ok) { e.preventDefault(); if (first) first.focus(); }
    });
  }
})();
