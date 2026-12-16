(function () {
  'use strict';
  var d = document, w = window;
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* footer year */
  var yr = d.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* hero entrance: start on the first frame, never wait for fonts or images */
  var hero = d.querySelector('.hero');
  var heroImg = d.querySelector('.hero__img');
  if (hero) {
    if (reduce) { hero.classList.add('is-in'); }
    else {
      requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('is-in'); }); });
      setTimeout(function () { if (heroImg) heroImg.classList.add('drift'); }, 2700);
    }
  }

  /* header shrink */
  var hdr = d.getElementById('hdr');
  function onScroll() { if (hdr) hdr.classList.toggle('is-small', w.scrollY > 24); }
  w.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* mobile menu */
  var burger = d.querySelector('.burger'), menu = d.getElementById('menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    menu.hidden = !open;
    d.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  w.addEventListener('resize', function () { if (w.innerWidth > 1080) setMenu(false); });

  /* disabled language switch */
  Array.prototype.forEach.call(d.querySelectorAll('[aria-disabled="true"]'), function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
  });

  /* scroll reveals, with the above-the-fold guard */
  var revealSel = '.proof__item, .svc__head, .svc__it, .sez__text > .h2, .sez__lead, .int__head > *, .int__map, .int__it, .story__text > *, .story__pic, .tl__it, .why__pic, .why__list li, .ct__info > *, .form';
  var items = d.querySelectorAll(revealSel);
  if (!reduce && 'IntersectionObserver' in w) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    var groups = new Map();
    Array.prototype.forEach.call(items, function (el) {
      el.classList.add('rv');
      var p = el.parentElement, i = groups.get(p) || 0; groups.set(p, i + 1);
      el.style.transitionDelay = Math.min(i, 5) * 80 + 'ms';
      if (el.getBoundingClientRect().top < w.innerHeight) { el.classList.add('is-in'); }
      else io.observe(el);
    });
  }

  /* count-up (quantities only) */
  var counts = d.querySelectorAll('.count');
  function runCount(el) {
    var to = parseFloat(el.getAttribute('data-to')), t0 = null, dur = 1400;
    function step(ts) {
      if (!t0) t0 = ts; var k = Math.min((ts - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(to * e); if (k < 1) requestAnimationFrame(step);
    }
    el.textContent = '0'; requestAnimationFrame(step);
  }
  if (!reduce && 'IntersectionObserver' in w) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { runCount(en.target); co.unobserve(en.target); } });
    }, { threshold: .6 });
    Array.prototype.forEach.call(counts, function (c) { co.observe(c); });
  }

  /* services: photo swap on hover, focus and scroll */
  var svcItems = d.querySelectorAll('.svc__it'), svcImgs = d.querySelectorAll('.svc__pic img');
  function svcSet(k) {
    Array.prototype.forEach.call(svcImgs, function (im) { im.classList.toggle('is-on', im.getAttribute('data-k') === k); });
    Array.prototype.forEach.call(svcItems, function (it) { it.classList.toggle('is-on', it.getAttribute('data-k') === k); });
  }
  Array.prototype.forEach.call(svcItems, function (it) {
    var k = it.getAttribute('data-k');
    it.addEventListener('mouseenter', function () { svcSet(k); });
    it.addEventListener('focus', function () { svcSet(k); });
  });
  if ('IntersectionObserver' in w && w.innerWidth > 899) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) svcSet(en.target.getAttribute('data-k')); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    Array.prototype.forEach.call(svcItems, function (it) { so.observe(it); });
  }

  /* section scene: layers follow the active step */
  var steps = d.querySelectorAll('.sez__step'), layers = d.querySelectorAll('.sez .sz');
  function sezSet(n) {
    Array.prototype.forEach.call(steps, function (s) { s.classList.toggle('is-on', +s.getAttribute('data-step') <= n); });
    Array.prototype.forEach.call(layers, function (l, i) { l.classList.toggle('is-on', i < n); });
  }
  if (reduce || !('IntersectionObserver' in w)) {
    Array.prototype.forEach.call(layers, function (l) { l.classList.add('is-on'); });
    Array.prototype.forEach.call(steps, function (s) { s.classList.add('is-on'); });
  } else {
    sezSet(1);
    var mid = w.innerWidth > 899 ? '-40% 0px -50% 0px' : '-62% 0px -30% 0px';
    var zo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) sezSet(+en.target.getAttribute('data-step')); });
    }, { rootMargin: mid });
    Array.prototype.forEach.call(steps, function (s) { zo.observe(s); });
  }

  /* projects: highlight the place on the map */
  var pins = d.querySelectorAll('.pin'), its = d.querySelectorAll('.int__it');
  function pinSet(p, it) {
    Array.prototype.forEach.call(pins, function (pin) { pin.classList.toggle('is-on', pin.getAttribute('data-p') === p); });
    Array.prototype.forEach.call(its, function (x) { x.classList.toggle('is-on', x === it); });
  }
  Array.prototype.forEach.call(its, function (it) {
    var p = it.getAttribute('data-p');
    it.addEventListener('mouseenter', function () { pinSet(p, it); });
    it.addEventListener('focus', function () { pinSet(p, it); });
  });
  if (its.length) pinSet(its[0].getAttribute('data-p'), null);

  /* timeline line draws with scroll */
  var tl = d.querySelector('.tl');
  if (tl && !reduce) {
    var tlUpdate = function () {
      var r = tl.getBoundingClientRect(), vh = w.innerHeight;
      var k = (vh * .85 - r.top) / (r.height || 1); k = Math.max(0, Math.min(1, k));
      tl.style.setProperty('--tl', k.toFixed(3));
    };
    w.addEventListener('scroll', tlUpdate, { passive: true }); tlUpdate();
  }

  /* hero photo parallax (desktop) */
  var fig = d.querySelector('.hero__fig');
  if (fig && !reduce && w.innerWidth > 899) {
    w.addEventListener('scroll', function () {
      var y = w.scrollY; if (y < w.innerHeight) fig.style.transform = 'translateY(' + (y * -0.08).toFixed(1) + 'px)';
    }, { passive: true });
  }

  /* magnetic buttons */
  if (!reduce && w.matchMedia('(hover: hover)').matches) {
    Array.prototype.forEach.call(d.querySelectorAll('.mag'), function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .12).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .2).toFixed(1) + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }

  /* form validation */
  var form = d.querySelector('.form');
  if (form) {
    var rules = {
      name: function (v) { return v.trim().length > 1 ? '' : 'Scrivete nome e cognome.'; },
      phone: function (v) { return v.replace(/[^0-9]/g, '').length >= 6 ? '' : 'Serve un numero di telefono valido.'; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Controllate l\'indirizzo email.'; }
    };
    function check(input) {
      var fn = rules[input.name]; if (!fn) return true;
      var msg = fn(input.value), f = input.closest('.field'), err = f && f.querySelector('.err');
      if (f) f.classList.toggle('has-err', !!msg);
      if (err) err.textContent = msg;
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    }
    Array.prototype.forEach.call(form.querySelectorAll('input[name="name"], input[name="phone"], input[name="email"]'), function (i) {
      i.addEventListener('blur', function () { if (i.value) check(i); });
      i.addEventListener('input', function () { if (i.closest('.field').classList.contains('has-err')) check(i); });
    });
    form.addEventListener('submit', function (e) {
      var ok = true, first = null;
      Array.prototype.forEach.call(form.querySelectorAll('input[name="name"], input[name="phone"], input[name="email"]'), function (i) {
        if (!check(i)) { ok = false; if (!first) first = i; }
      });
      if (!ok) { e.preventDefault(); first.focus(); }
    });
  }
})();
