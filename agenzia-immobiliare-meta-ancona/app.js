/* Meta Immobiliare, Ancona: header, menu, hero frame, reveals, count-up, method track + tabs, listing strip, network, form. */
(function () {
  'use strict';
  var d = document, w = window;
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* year */
  var yr = d.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* header shrink + floating WhatsApp after the hero */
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
  w.addEventListener('resize', function () { if (w.innerWidth >= 1040) setMenu(false); });

  /* disabled language link */
  d.querySelectorAll('[aria-disabled="true"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });

  /* hero: roof lines draw, frame closes, photo fades in and drifts */
  var hero = d.querySelector('.hero');
  if (hero && !reduce) {
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      hero.classList.add('is-in');
      setTimeout(function () { hero.classList.add('is-drift'); }, 3400);
    }); });
  } else if (hero) { hero.classList.add('is-in'); }

  /* reveals */
  var groups = ['.proof__item', '.doors__head > *', '.door', '.met__aside > *', '.case__head > *', '.card', '.net__txt > *', '.svc__aside > *', '.list li', '.about__txt > *', '.about__pic', '.contact__info > *', '.form'];
  var items = [];
  groups.forEach(function (sel) {
    d.querySelectorAll(sel).forEach(function (el, i) { el.classList.add('reveal'); el.style.setProperty('--d', (Math.min(i, 6) * 0.08) + 's'); items.push(el); });
  });
  d.querySelectorAll('.proof__item').forEach(function (el) { el.classList.add('count-host'); });
  function show(el) { el.classList.add('is-in'); if (el.classList.contains('count-host')) countUp(el); }
  if (reduce || !('IntersectionObserver' in w)) { items.forEach(function (el) { el.classList.add('is-in'); }); }
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { if (el.getBoundingClientRect().top < w.innerHeight) show(el); else io.observe(el); });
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

  /* method: tabs */
  var tabs = [].slice.call(d.querySelectorAll('.tab')), panels = [].slice.call(d.querySelectorAll('.panel'));
  var userPicked = false, current = 0;
  function setTab(i, focus) {
    if (i === current && !focus) return;
    current = i;
    tabs.forEach(function (t, k) { var on = k === i; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    panels.forEach(function (p, k) { var on = k === i; p.classList.toggle('is-on', on); p.hidden = !on; });
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { userPicked = true; setTab(i); });
    t.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (k) { e.preventDefault(); userPicked = true; setTab((i + k + tabs.length) % tabs.length, true); }
    });
  });

  /* method: 20 dots light up with scroll; the phase follows until the visitor picks one */
  var met = d.querySelector('.met'), dots = [].slice.call(d.querySelectorAll('.track__dots li'));
  var bar = d.querySelector('.track__line span'), litOut = d.querySelector('[data-lit]');
  if (met && dots.length) {
    var tick = function () {
      var r = met.getBoundingClientRect(), vh = w.innerHeight;
      var p = reduce ? 1 : Math.max(0, Math.min(1, (vh * 0.75 - r.top) / (r.height * 0.8)));
      var n = Math.round(p * 20);
      dots.forEach(function (dt, k) { dt.classList.toggle('is-lit', k < n); dt.classList.toggle('is-cur', k === n - 1); });
      if (bar) bar.style.setProperty('--p', p.toFixed(3));
      if (litOut) litOut.textContent = n;
      if (!userPicked && n > 0) setTab(parseInt(dots[n - 1].dataset.p, 10));
    };
    if (!reduce) { w.addEventListener('scroll', tick, { passive: true }); w.addEventListener('resize', tick); }
    tick();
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
      b.addEventListener('click', function () { var c = strip.querySelector('.card'); var stp = c ? c.getBoundingClientRect().width + 16 : 320; strip.scrollBy({ left: stp * parseInt(b.dataset.dir, 10), behavior: reduce ? 'auto' : 'smooth' }); });
    });
  }

  /* network: lines draw from the centre */
  var web = d.querySelector('.web');
  if (web) {
    web.querySelectorAll('.web__lines line, .web__nodes circle').forEach(function (el) { el.style.setProperty('--i', [].indexOf.call(el.parentNode.children, el)); });
    if (reduce || !('IntersectionObserver' in w)) web.classList.add('is-in');
    else { var wo = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { web.classList.add('is-in'); wo.disconnect(); } }, { threshold: 0.35 }); wo.observe(web); }
  }

  /* magnetic button (mouse only) */
  if (!reduce && w.matchMedia('(hover: hover)').matches) {
    d.querySelectorAll('.mag').forEach(function (b) {
      b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.16 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.28 + 'px)'; });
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
