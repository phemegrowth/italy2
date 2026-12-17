/* Aminei.Re Immobiliare: header, menu, hero house window, reveals, count-up, listing strip, accordion, steps, hill, form. */
(function () {
  'use strict';
  var d = document, w = window;
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* year */
  var yr = d.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* header shrink */
  var hdr = d.getElementById('hdr');
  var wa = d.querySelector('.wa');
  function onScroll() { if (hdr) hdr.classList.toggle('is-scrolled', w.scrollY > 24); if (wa) wa.classList.toggle('is-on', w.scrollY > w.innerHeight * 0.7); }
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
  w.addEventListener('resize', function () { if (w.innerWidth >= 1000) setMenu(false); });

  /* disabled language link */
  d.querySelectorAll('[aria-disabled="true"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });

  /* hero: house outline draws, window opens, photo drifts */
  var hero = d.querySelector('.hero');
  if (hero && !reduce) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        hero.classList.add('is-in');
        setTimeout(function () { hero.classList.add('is-open'); }, 750);
        setTimeout(function () { hero.classList.add('is-drift'); }, 3200);
      });
    });
  } else if (hero) { hero.classList.add('is-in', 'is-open'); }

  /* reveals */
  var groups = ['.proof__item', '.case__head > *', '.card', '.svc__aside > *', '.acc__item', '.hood__head > *', '.hood__facts li', '.step', '.met__aside > *', '.about__txt > *', '.about__pic', '.contact__info > *', '.form'];
  var items = [];
  groups.forEach(function (sel) {
    d.querySelectorAll(sel).forEach(function (el, i) { el.classList.add('reveal'); el.style.setProperty('--d', (Math.min(i, 6) * 0.08) + 's'); items.push(el); });
  });
  function show(el) { el.classList.add('is-in'); if (el.classList.contains('count-host')) countUp(el); }
  d.querySelectorAll('.proof__item').forEach(function (el) { el.classList.add('count-host'); });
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
    function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1); var e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * e); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }

  /* listing strip: drag + arrows */
  var strip = d.querySelector('.strip');
  if (strip) {
    var down = false, sx = 0, sl = 0, moved = false;
    strip.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = strip.scrollLeft; });
    w.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; strip.classList.add('is-drag'); } strip.scrollLeft = sl - dx; });
    w.addEventListener('pointerup', function () { down = false; strip.classList.remove('is-drag'); });
    strip.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    strip.addEventListener('dragstart', function (e) { e.preventDefault(); });
    d.querySelectorAll('.arrow').forEach(function (b) {
      b.addEventListener('click', function () { var c = strip.querySelector('.card'); var step = c ? c.getBoundingClientRect().width + 16 : 320; strip.scrollBy({ left: step * parseInt(b.dataset.dir, 10), behavior: reduce ? 'auto' : 'smooth' }); });
    });
  }

  /* accordion + image swap */
  var pics = d.querySelectorAll('.svc__pic img');
  d.querySelectorAll('.acc__item').forEach(function (item) {
    var btn = item.querySelector('button');
    btn.addEventListener('click', function () {
      var open = item.classList.contains('is-open');
      d.querySelectorAll('.acc__item').forEach(function (o) { o.classList.remove('is-open'); o.querySelector('button').setAttribute('aria-expanded', 'false'); });
      if (!open) { item.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
      var k = open ? '0' : item.dataset.k;
      pics.forEach(function (p) { p.classList.toggle('is-on', p.dataset.k === k); });
    });
  });

  /* method: progress line + lit steps */
  var steps = d.querySelector('[data-steps]');
  if (steps) {
    var line = steps.querySelector('.steps__line span'), list = steps.querySelectorAll('.step');
    var tick = function () {
      var r = steps.getBoundingClientRect(), vh = w.innerHeight;
      var p = reduce ? 1 : Math.max(0, Math.min(1, (vh * 0.65 - r.top) / r.height));
      if (line) line.style.setProperty('--p', p.toFixed(3));
      list.forEach(function (s) { s.classList.toggle('is-lit', reduce || s.getBoundingClientRect().top < vh * 0.65); });
    };
    if (!reduce) { w.addEventListener('scroll', tick, { passive: true }); w.addEventListener('resize', tick); }
    tick();
  }

  /* hill line */
  var hill = d.querySelector('.hill');
  if (hill) {
    if (reduce || !('IntersectionObserver' in w)) hill.classList.add('is-in');
    else { var ho = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { hill.classList.add('is-in'); ho.disconnect(); } }, { threshold: 0.3 }); ho.observe(hill); }
  }

  /* magnetic buttons (mouse only) */
  if (!reduce && w.matchMedia('(hover: hover)').matches) {
    d.querySelectorAll('.mag').forEach(function (b) {
      b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); var x = (e.clientX - r.left - r.width / 2) * 0.18, y = (e.clientY - r.top - r.height / 2) * 0.3; b.style.transform = 'translate(' + x + 'px,' + y + 'px)'; });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }

  /* form validation */
  var form = d.querySelector('.form');
  if (form) {
    var msg = { nome: 'Scrivete nome e cognome.', phone: 'Serve un numero per richiamarvi.', email: 'Controllate l\'indirizzo email.', motivo: 'Scegliete un motivo.' };
    var check = function (el) {
      var f = el.closest('.f'); if (!f) return true;
      var ok = el.value.trim() !== '';
      if (ok && el.type === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim());
      if (ok && el.type === 'tel') ok = el.value.replace(/\D/g, '').length >= 6;
      f.classList.toggle('is-bad', !ok); f.querySelector('.err').textContent = ok ? '' : msg[el.name];
      return ok;
    };
    form.querySelectorAll('[required]').forEach(function (el) { if (el.type !== 'checkbox') el.addEventListener('blur', function () { check(el); }); });
    form.addEventListener('submit', function (e) {
      var ok = true, first = null;
      form.querySelectorAll('.f [required]').forEach(function (el) { if (!check(el)) { ok = false; first = first || el; } });
      var chk = form.querySelector('[name="privacy"]'), ce = form.querySelector('.err--chk');
      if (chk && !chk.checked) { ok = false; ce.textContent = 'Serve il consenso per ricontattarvi.'; first = first || chk; } else if (ce) ce.textContent = '';
      if (!ok) { e.preventDefault(); first.focus(); }
    });
  }
})();
