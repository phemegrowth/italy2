/* Casa Programma, Trieste: header, menu, hero split + parallax, reveals, count-up, services accordion, permute lanes, listing filter + strip, form. */
(function () {
  'use strict';
  var d = document, w = window;
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) d.documentElement.classList.add('reduce');

  var yr = d.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* header shrink + floating WhatsApp after the hero */
  var hdr = d.getElementById('hdr'), wa = d.querySelector('.wa');
  var heroImg = d.querySelector('.hero__img'), hero = d.querySelector('.hero');
  var desk = w.matchMedia('(min-width: 900px)');
  function onScroll() {
    var y = w.scrollY;
    if (hdr) hdr.classList.toggle('is-scrolled', y > 24);
    if (wa) wa.classList.toggle('is-on', y > w.innerHeight * 0.7);
    /* hero photo moves slower than the page (desktop split) */
    if (heroImg && !reduce && desk.matches && hero.classList.contains('is-settled') && y < w.innerHeight * 1.2) {
      heroImg.style.transform = 'translate3d(0,' + (y * 0.22).toFixed(1) + 'px,0) scale(1.06)';
    }
  }
  w.addEventListener('scroll', onScroll, { passive: true });

  /* menu */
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
  w.addEventListener('resize', function () { if (w.innerWidth >= 1040) setMenu(false); });
  d.querySelectorAll('[aria-disabled="true"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });

  /* hero entrance: starts on the first frame */
  if (hero) {
    if (reduce) { hero.classList.add('is-in'); }
    else {
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        hero.classList.add('is-in');
        setTimeout(function () {
          if (heroImg) { heroImg.style.transition = 'none'; heroImg.style.transform = 'scale(1.06)'; }
          hero.classList.add('is-settled'); onScroll();
        }, 2300);
      }); });
    }
  }
  onScroll();

  /* reveals */
  var groups = ['.proof__item', '.svc__aside > .kicker', '.svc__aside > .h2', '.acc__it', '.per__head > *', '.imm__head > *', '.card', '.about__txt > *', '.contact__info > *', '.form'];
  var items = [];
  groups.forEach(function (sel) {
    d.querySelectorAll(sel).forEach(function (el, i) { el.classList.add('reveal'); el.style.setProperty('--d', (Math.min(i, 6) * 0.08) + 's'); items.push(el); });
  });
  var extra = [].slice.call(d.querySelectorAll('.about__pic, .map'));
  function show(el) { el.classList.add('is-in'); if (el.classList.contains('proof__item')) countUp(el); }
  if (reduce || !('IntersectionObserver' in w)) { items.concat(extra).forEach(show); }
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.concat(extra).forEach(function (el) { if (el.getBoundingClientRect().top < w.innerHeight) show(el); else io.observe(el); });
  }

  /* count-up (sourced figures only) */
  function countUp(host) {
    var el = host.querySelector('.count'); if (!el || el.dataset.done) return; el.dataset.done = '1';
    var to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || '0', 10);
    var fmt = function (v) { return v.toFixed(dec).replace('.', ','); };
    if (reduce) { el.textContent = fmt(to); return; }
    var t0 = null, dur = 1300;
    function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1); el.textContent = fmt(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }

  /* services accordion, photo follows the open item (and hover on desktop) */
  var accs = [].slice.call(d.querySelectorAll('.acc__it')), pics = [].slice.call(d.querySelectorAll('.svc__pics img'));
  function setPic(k) { pics.forEach(function (p) { p.classList.toggle('is-on', p.dataset.k === String(k)); }); }
  accs.forEach(function (it) {
    var b = it.querySelector('.acc__h');
    b.addEventListener('click', function () {
      var open = !it.classList.contains('is-open');
      accs.forEach(function (o) { o.classList.remove('is-open'); o.querySelector('.acc__h').setAttribute('aria-expanded', 'false'); });
      if (open) { it.classList.add('is-open'); b.setAttribute('aria-expanded', 'true'); setPic(it.dataset.k); }
    });
    b.addEventListener('mouseenter', function () { setPic(it.dataset.k); });
  });

  /* permute: the two lanes draw with scroll and meet; steps light up */
  var per = d.querySelector('.per'), lanes = d.querySelectorAll('.lane'), steps = [].slice.call(d.querySelectorAll('.step')), meet = d.querySelector('.lanes__meet');
  if (per && lanes.length) {
    var tickPer = function () {
      var p;
      if (reduce) p = 1;
      else {
        var r = per.getBoundingClientRect(), vh = w.innerHeight;
        p = desk.matches ? (-r.top) / Math.max(1, r.height - vh) : (vh * 0.85 - r.top) / (r.height * 0.9);
        p = Math.max(0, Math.min(1, desk.matches ? p * 1.15 + 0.05 : p));
      }
      lanes.forEach(function (l) { l.style.setProperty('--p', p.toFixed(3)); });
      if (meet) meet.style.setProperty('--m-op', Math.max(0, Math.min(1, (p - 0.75) / 0.2)).toFixed(2));
      var n = Math.min(steps.length, Math.floor(p * (steps.length + 0.2)) + (p > 0.02 ? 1 : 0));
      steps.forEach(function (s, k) { s.classList.toggle('is-on', k < n); });
    };
    if (!reduce) { w.addEventListener('scroll', tickPer, { passive: true }); w.addEventListener('resize', tickPer); }
    tickPer();
  }

  /* listings: filter chips, drag, arrows, progress */
  var strip = d.querySelector('.strip'), prog = d.querySelector('.strip__prog');
  function setProg() { if (!strip || !prog) return; var max = strip.scrollWidth - strip.clientWidth; var v = max > 0 ? 0.15 + 0.85 * (strip.scrollLeft / max) : 1; prog.style.setProperty('--sp', v.toFixed(3)); }
  d.querySelectorAll('.chip').forEach(function (c) {
    c.addEventListener('click', function () {
      d.querySelectorAll('.chip').forEach(function (o) { o.classList.toggle('is-on', o === c); o.setAttribute('aria-pressed', String(o === c)); });
      var f = c.dataset.f;
      d.querySelectorAll('.card').forEach(function (card) { card.classList.toggle('is-out', f !== 'all' && card.dataset.c !== f); card.classList.add('is-in'); });
      if (strip) { strip.scrollTo({ left: 0, behavior: reduce ? 'auto' : 'smooth' }); setTimeout(setProg, 400); }
    });
  });
  if (strip) {
    var down = false, sx = 0, sl = 0, moved = false;
    strip.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = strip.scrollLeft; });
    w.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; strip.classList.add('is-drag'); } strip.scrollLeft = sl - dx; });
    w.addEventListener('pointerup', function () { down = false; strip.classList.remove('is-drag'); });
    strip.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    strip.addEventListener('dragstart', function (e) { e.preventDefault(); });
    strip.addEventListener('scroll', setProg, { passive: true });
    d.querySelectorAll('.arrow').forEach(function (b) {
      b.addEventListener('click', function () { var c = strip.querySelector('.card:not(.is-out)'); var stp = c ? c.getBoundingClientRect().width + 16 : 320; strip.scrollBy({ left: stp * parseInt(b.dataset.dir, 10), behavior: reduce ? 'auto' : 'smooth' }); });
    });
    setProg();
  }

  /* magnetic main button (mouse only) */
  if (!reduce && w.matchMedia('(hover: hover)').matches) {
    d.querySelectorAll('.mag').forEach(function (b) {
      b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.16 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.28 + 'px)'; });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }

  /* form validation */
  var form = d.querySelector('.form');
  if (form) {
    var msg = { name: 'Scrivete nome e cognome.', phone: 'Serve un numero per richiamarvi.', email: 'Controllate l\'indirizzo email.', motivo: 'Scegliete un motivo.' };
    var check = function (el) {
      var f = el.closest('.f'); if (!f) return true;
      var ok = el.value.trim() !== '';
      if (ok && el.type === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim());
      if (ok && el.type === 'tel') ok = el.value.replace(/\D/g, '').length >= 6;
      f.classList.toggle('is-bad', !ok); f.querySelector('.err').textContent = ok ? '' : msg[el.name];
      return ok;
    };
    form.querySelectorAll('.f [required]').forEach(function (el) { el.addEventListener('blur', function () { check(el); }); });
    form.addEventListener('submit', function (e) {
      var ok = true, first = null;
      form.querySelectorAll('.f [required]').forEach(function (el) { if (!check(el)) { ok = false; first = first || el; } });
      var chk = form.querySelector('[name="privacy"]'), ce = form.querySelector('.err--chk');
      if (chk && !chk.checked) { ok = false; ce.textContent = 'Serve il consenso per ricontattarvi.'; first = first || chk; } else if (ce) ce.textContent = '';
      if (!ok) { e.preventDefault(); first.focus(); }
    });
  }
})();
