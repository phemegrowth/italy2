/* GA Costruzioni: blueprint-frame hero, header, menu, anchors, reveals, phone bar, form validation, and the GSAP
   signature scene: a closed door in its frame; the key turns, the two leaves swing open and the finished room
   behind them comes forward, while the four steps (sopralluogo, cantiere, finiture, consegna) advance. */
(function () {
  'use strict';
  var d = document, html = d.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  html.classList.remove('no-js');
  html.classList.add('js');
  if (reduce) html.classList.add('is-ready');
  else requestAnimationFrame(function () { requestAnimationFrame(function () { html.classList.add('is-ready'); }); });

  var pic = d.querySelector('.frame__pic');
  if (pic && !reduce) setTimeout(function () { pic.classList.add('is-drift'); }, 2000);

  var header = d.querySelector('.header');
  function onScroll() { header.classList.toggle('is-small', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var burger = d.querySelector('.burger'), menu = d.getElementById('menu');
  function setMenu(open) {
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    html.classList.toggle('menu-open', open);
    d.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setMenu(!menu.classList.contains('is-open')); });
  menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); burger.focus(); } });

  d.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) { e.preventDefault(); return; }
      var t = d.querySelector(id);
      if (!t) return;
      e.preventDefault();
      var y = id === '#top' ? 0 : t.getBoundingClientRect().top + window.scrollY - (t.hasAttribute('data-scene') ? 0 : header.offsetHeight - 1);
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  function reveal(els, cb) {
    els = Array.prototype.slice.call(els);
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(cb); return; }
    var io = new IntersectionObserver(function (entries) {
      var k = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        setTimeout(function () { cb(el); }, (k++) * 80);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    els.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) cb(el); else io.observe(el); });
  }
  reveal(d.querySelectorAll('.r, .rc'), function (el) { el.classList.add('is-in'); });
  reveal(d.querySelectorAll('.steps__line'), function (el) { el.classList.add('is-in'); });

  var pbar = d.querySelector('.pbar'), hero = d.querySelector('.hero'), contact = d.getElementById('contatti'), scenePinned = false;
  function bar() {
    var past = hero ? hero.getBoundingClientRect().bottom < 0 : window.scrollY > 200, inContact = false;
    if (contact) { var cr = contact.getBoundingClientRect(); inContact = cr.top < window.innerHeight * 0.6 && cr.bottom > 0; }
    pbar.classList.toggle('is-on', past && !scenePinned && !inContact);
  }
  window.addEventListener('scroll', bar, { passive: true });
  bar();

  var form = d.querySelector('form[data-netlify]');
  if (form) {
    var msgs = { name: 'Scrivete nome e cognome.', phone: 'Serve un numero per richiamarvi.', email: 'Indirizzo email non valido.', message: 'Due righe sul lavoro.' };
    var fields = form.querySelectorAll('input[name="name"], input[name="phone"], input[name="email"], textarea');
    var check = function (f) {
      var w = f.closest('.field'), err = w.querySelector('.err');
      var v = f.value.trim(), ok = f.required ? v !== '' : true;
      if (ok && v && f.type === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      if (ok && f.type === 'tel') ok = v.replace(/\D/g, '').length >= 9;
      w.classList.toggle('has-err', !ok);
      err.textContent = ok ? '' : (msgs[f.name] || 'Campo obbligatorio.');
      f.setAttribute('aria-invalid', ok ? 'false' : 'true');
      return ok;
    };
    fields.forEach(function (f) { f.addEventListener('blur', function () { if (f.value) check(f); }); });
    form.addEventListener('submit', function (e) {
      var first = null;
      fields.forEach(function (f) { if (!check(f) && !first) first = f; });
      if (first) { e.preventDefault(); first.focus(); }
    });
  }
  /* lavori: prima / durante / dopo filter */
  var fb = d.querySelectorAll('.filter button');
  fb.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filter');
      fb.forEach(function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      d.querySelectorAll('.shot').forEach(function (s) {
        var off = f !== 'tutte' && s.getAttribute('data-f') !== f;
        s.classList.toggle('is-off', off);
        if (!off) { var im = s.querySelector('.rc'); if (im) im.classList.add('is-in'); }
      });
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });

  d.querySelectorAll('[data-year]').forEach(function (y) { y.textContent = new Date().getFullYear(); });

  /* GSAP signature scene */
  function start() {
    if (reduce || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    html.classList.add('st-on');
    var mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', function () { return scene(false); });
    mm.add('(max-width: 899px)', function () { return scene(true); });
    var rf = function () { ScrollTrigger.refresh(); };
    window.addEventListener('load', rf);
    setTimeout(rf, 1200);
  }
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(start); else window.addEventListener('load', start);

  function scene(small) {
    var sec = d.querySelector('[data-scene]');
    if (!sec) return;
    var q = function (x) { return sec.querySelectorAll(x); };
    var steps = q('.scene__steps li'), cap = sec.querySelector('.scene__cap'), cur = -1;
    var names = []; steps.forEach(function (li) { names.push(li.querySelector('span').textContent); });
    function setStep(i) {
      if (i === cur) return; cur = i;
      steps.forEach(function (li, k) { li.classList.toggle('is-on', k === i); });
      cap.innerHTML = '<b>0' + (i + 1) + '</b> ' + names[i];
    }
    setStep(0);
    var tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: sec, start: 'top top', end: small ? '+=140%' : '+=200%', pin: true, scrub: 0.6, anticipatePin: 1,
        onToggle: function (s) { scenePinned = s.isActive; bar(); },
        onUpdate: function (s) { var p = s.progress; setStep(p < 0.22 ? 0 : p < 0.45 ? 1 : p < 0.72 ? 2 : 3); }
      }
    });
    tl.fromTo(q('.door'), { scale: 0.88 }, { scale: 1, duration: 0.18 }, 0)
      .fromTo(q('.key svg'), { rotation: 0 }, { rotation: 90, duration: 0.18, ease: 'power1.inOut' }, 0.2)
      .to(q('.key'), { opacity: 0, duration: 0.05 }, 0.42)
      .fromTo(q('.door__leaf--l'), { rotationY: 0 }, { rotationY: -104, duration: 0.36, ease: 'power1.in' }, 0.45)
      .fromTo(q('.door__leaf--r'), { rotationY: 0 }, { rotationY: 104, duration: 0.36, ease: 'power1.in' }, 0.45)
      .fromTo(q('.door__room img'), { scale: 1.25 }, { scale: 1, duration: 0.5 }, 0.45)
      .to({}, { duration: 0.08 });
    return function () { scenePinned = false; };
  }
})();
