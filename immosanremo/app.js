/* ImmoSanremo prospect homepage: vanilla JS, no libraries. */
(function () {
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* hero entrance: start on the first frame, no waiting for fonts or images */
  var hero = $('.hero');
  requestAnimationFrame(function () {
    hero.classList.add('go');
    setTimeout(function () { hero.classList.add('settled'); }, 1700);
  });

  /* header shrink */
  var hdr = $('#hdr');
  /* menu */
  var burger = $('.burger'), menu = $('#menu');
  function closeMenu() { menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Apri il menu'); document.body.style.overflow = ''; }
  burger.addEventListener('click', function () {
    var open = menu.hidden;
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    document.body.style.overflow = open ? 'hidden' : '';
  });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { closeMenu(); burger.focus(); } });

  /* reveals */
  var targets = $$('.svc__head > *, .svc__it, .price__text > *, .scale, .types__head > *, .card, .steps__head > *, .steps__list li, .about__pic, .about__text > *, .revs__head > *, .contact__info > *, .form, .proof__item');
  targets.forEach(function (el, i) { el.classList.add('rv'); el.style.setProperty('--i', String(i % 4)); });
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('in'); else io.observe(el);
    });
  }

  /* count-up (sourced quantities only: rating and review count) */
  function countUp(el) {
    var to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || '0', 10), t0 = null;
    function fmt(v) { return v.toFixed(dec).replace('.', ','); }
    if (reduce) { el.textContent = fmt(to); return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = clamp((t - t0) / 1400, 0, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(to * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counts = $$('.count');
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } });
    }, { threshold: .6 });
    counts.forEach(function (c) { cio.observe(c); });
  }

  /* services: image swap on hover / in view */
  var pics = $$('.svc__pic img'), items = $$('.svc__it');
  function showSvc(k) {
    pics.forEach(function (p) { p.classList.toggle('is-on', p.dataset.k === k); });
    items.forEach(function (it) { it.classList.toggle('is-on', it.dataset.k === k); });
  }
  items.forEach(function (it) {
    it.addEventListener('mouseenter', function () { showSvc(it.dataset.k); });
  });
  if ('IntersectionObserver' in window) {
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) showSvc(e.target.dataset.k); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    items.forEach(function (it) { sio.observe(it); });
  }

  /* price scale scene */
  var track = $('.price__track'), scale = $('.scale');
  var sales = $$('.sale'), state = $('.scale__state');
  var labels = ['Il prezzo che si spera', 'Il prezzo che dicono le vendite', 'Il prezzo giusto. Si vende.'];
  var lastLabel = -1;
  function scene() {
    var r = track.getBoundingClientRect(), vh = window.innerHeight, p;
    if (track.offsetHeight > vh * 1.2) p = clamp(-r.top / (r.height - vh), 0, 1);
    else p = clamp((vh * .85 - r.top) / (r.height * .9), 0, 1);
    sales.forEach(function (s, i) {
      var a = clamp((p - .05 - i * .05) / .15, 0, 1);
      s.style.setProperty('--sp', a.toFixed(3));
      s.style.setProperty('--so', a.toFixed(3));
    });
    var m = clamp((p - .45) / .35, 0, 1);
    var pin = 86 - (86 - 50) * (1 - Math.pow(1 - m, 2));
    scale.style.setProperty('--pin', pin.toFixed(2) + '%');
    var li = p < .45 ? 0 : (p < .8 ? 1 : 2);
    if (li !== lastLabel) { state.textContent = labels[li]; lastLabel = li; }
  }

  /* steps progress line */
  var list = $('.steps__list'), line = $('.steps__line'), steps = $$('.steps__list li');
  function stepsProg() {
    var r = list.getBoundingClientRect(), vh = window.innerHeight;
    var p = clamp((vh * .6 - r.top) / r.height, 0, 1);
    line.style.setProperty('--prog', p.toFixed(3));
    steps.forEach(function (li) {
      var lr = li.getBoundingClientRect();
      li.classList.toggle('is-lit', lr.top + 22 < vh * .6);
    });
  }

  /* hero parallax (desktop) */
  var himg = $('.hero__img'), wide = window.matchMedia('(min-width: 900px)');

  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY;
      hdr.classList.toggle('is-small', y > 40);
      if (reduce) return;
      if (wide.matches && y < window.innerHeight * 1.2) himg.style.setProperty('--py', (-y * .12).toFixed(1) + 'px');
      scene();
      stepsProg();
    });
  }
  if (!reduce) {
    line.style.setProperty('--prog', '0');
    scene(); stepsProg();
  } else {
    scale.style.setProperty('--pin', '50%');
    state.textContent = labels[2];
    steps.forEach(function (li) { li.classList.add('is-lit'); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* drag strip */
  var strip = $('.strip'), down = false, sx = 0, sl = 0, moved = false;
  strip.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse') return;
    down = true; moved = false; sx = e.clientX; sl = strip.scrollLeft; strip.classList.add('is-drag');
  });
  window.addEventListener('pointermove', function (e) {
    if (!down) return;
    var dx = e.clientX - sx; if (Math.abs(dx) > 3) moved = true;
    strip.scrollLeft = sl - dx;
  });
  window.addEventListener('pointerup', function () { if (down) { down = false; strip.classList.remove('is-drag'); } });
  strip.addEventListener('click', function (e) { if (moved) e.preventDefault(); }, true);

  /* marquee: duplicate the row for a seamless loop */
  var row = $('.marq__row');
  if (!reduce) {
    $$('.rev', row).forEach(function (r) { var c = r.cloneNode(true); c.setAttribute('aria-hidden', 'true'); row.appendChild(c); });
  }

  /* magnetic buttons */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    $$('.mag').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .15).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .25).toFixed(1) + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }

  /* form validation */
  var form = $('.form');
  function check(id, test) {
    var inp = document.getElementById(id), box = inp.closest('.f'), ok = test(inp.value.trim());
    box.classList.toggle('is-bad', !ok);
    inp.setAttribute('aria-invalid', String(!ok));
    return ok;
  }
  form.addEventListener('submit', function (e) {
    var ok = [
      check('f-name', function (v) { return v.length > 1; }),
      check('f-phone', function (v) { return v.replace(/[^0-9]/g, '').length >= 8; }),
      check('f-email', function (v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v); })
    ].every(Boolean);
    if (!ok) { e.preventDefault(); var bad = $('.is-bad input', form); if (bad) bad.focus(); }
  });
  $$('input', form).forEach(function (i) { i.addEventListener('input', function () { var b = i.closest('.f'); if (b) b.classList.remove('is-bad'); }); });

  /* footer year */
  $('#yr').textContent = String(new Date().getFullYear());
})();
