(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* curtain + hero reveal */
  function go() { doc.classList.add('ready'); }
  if (reduce) { go(); } else {
    var started = false;
    var start = function () { if (started) return; started = true; setTimeout(go, 650); };
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(start); }
    window.addEventListener('load', start);
    setTimeout(start, 1200);
  }

  /* footer year */
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* header shrink + floating WhatsApp after hero */
  var hdr = document.getElementById('hdr');
  var wa = document.querySelector('.wa');
  var hero = document.querySelector('.hero');
  function onScroll() {
    var y = window.scrollY || 0;
    hdr.classList.toggle('is-small', y > 24);
    if (wa && hero) wa.classList.toggle('is-hidden', y < hero.offsetHeight * 0.6);
    drawLine();
  }

  /* mobile menu */
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('menu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    menu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth >= 900 && !menu.hidden) setMenu(false); });

  /* reveals */
  var targets = document.querySelectorAll('.reveal, .step, .house, .about__fig');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.transitionDelay = el.classList.contains('step') ? (Math.min(sib, 4) * 80) + 'ms' : '';
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    targets.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('in');
      else io.observe(el);
    });
  }

  /* count-up (sourced figures only: 4,9 and 74 from Google) */
  function fmt(v, dec) { return dec ? v.toFixed(dec).replace('.', ',') : String(Math.round(v)); }
  var counts = document.querySelectorAll('.count');
  if (!reduce && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || '0', 10), t0 = null;
        co.unobserve(el);
        function step(t) {
          if (!t0) t0 = t;
          var p = Math.min((t - t0) / 1400, 1), e = 1 - Math.pow(1 - p, 3);
          el.textContent = fmt(to * e, dec);
          if (p < 1) requestAnimationFrame(step); else el.textContent = fmt(to, dec);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counts.forEach(function (el) { co.observe(el); });
  }

  /* rooms: tap a room, the panel swaps */
  var data = [];
  var tpl = document.getElementById('room-data');
  if (tpl) data = Array.prototype.map.call(tpl.content.children, function (d) { return d.dataset; });
  var rooms = document.querySelectorAll('.room');
  var panel = document.querySelector('.panel');
  var img = document.getElementById('room-img');
  var current = 0;
  function show(i) {
    if (i === current || !data[i]) return;
    current = i;
    rooms.forEach(function (r) {
      var on = +r.dataset.room === i;
      r.classList.toggle('is-on', on);
      r.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var d = data[i];
    function swap() {
      img.src = d.img; img.width = +d.w; img.height = +d.h; img.alt = d.alt;
      document.getElementById('room-n').textContent = '0' + (i + 1) + ' / 0' + data.length;
      document.getElementById('room-t').textContent = d.t;
      document.getElementById('room-p').textContent = d.p;
      var ul = document.getElementById('room-ul');
      ul.innerHTML = '';
      d.ul.split('|').forEach(function (s) { var li = document.createElement('li'); li.textContent = s; ul.appendChild(li); });
      panel.classList.remove('is-swap');
    }
    if (reduce) { swap(); return; }
    panel.classList.add('is-swap');
    setTimeout(swap, 260);
  }
  rooms.forEach(function (r) {
    r.addEventListener('click', function () { show(+r.dataset.room); });
    r.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(+r.dataset.room); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); var n = (current + 1) % rooms.length; show(n); rooms[n].focus(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); var p = (current + rooms.length - 1) % rooms.length; show(p); rooms[p].focus(); }
    });
  });
  /* preload room photos once the section is near */
  var preloaded = false;
  function preload() { if (preloaded) return; preloaded = true; data.forEach(function (d) { var i = new Image(); i.src = d.img; }); }
  var roomsSec = document.getElementById('stanze');
  if ('IntersectionObserver' in window && roomsSec) {
    new IntersectionObserver(function (en, o) { if (en[0].isIntersecting) { preload(); o.disconnect(); } }, { rootMargin: '400px' }).observe(roomsSec);
  }

  /* drag strip */
  var strip = document.querySelector('.strip');
  if (strip) {
    var down = false, sx = 0, sl = 0, moved = false;
    strip.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; sx = e.clientX; sl = strip.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 4) { moved = true; strip.classList.add('is-drag'); }
      strip.scrollLeft = sl - dx;
    });
    window.addEventListener('pointerup', function () { down = false; setTimeout(function () { strip.classList.remove('is-drag'); }, 0); });
    strip.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    strip.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { strip.scrollBy({ left: 300, behavior: reduce ? 'auto' : 'smooth' }); }
      if (e.key === 'ArrowLeft') { strip.scrollBy({ left: -300, behavior: reduce ? 'auto' : 'smooth' }); }
    });
  }

  /* method: line draws with scroll, steps light up */
  var steps = document.querySelector('.steps');
  var lineSpan = document.querySelector('.steps__line span');
  var stepEls = document.querySelectorAll('.step');
  function drawLine() {
    if (!steps || !lineSpan) return;
    if (reduce) { lineSpan.style.setProperty('--p', 1); stepEls.forEach(function (s) { s.classList.add('is-lit'); }); return; }
    var r = steps.getBoundingClientRect(), vh = window.innerHeight;
    var p = Math.max(0, Math.min(1, (vh * 0.62 - r.top) / r.height));
    lineSpan.style.setProperty('--p', p.toFixed(3));
    stepEls.forEach(function (s) {
      var sr = s.getBoundingClientRect();
      s.classList.toggle('is-lit', sr.top + 22 < vh * 0.62);
    });
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { onScroll(); ticking = false; });
  }, { passive: true });
  onScroll();

  /* form validation (Italian, inline) */
  var form = document.querySelector('.form');
  if (form) {
    var msgs = { name: 'Scrivete il vostro nome.', phone: 'Serve un numero di telefono valido.', email: "Controllate l'indirizzo email.", lavoro: 'Scegliete il tipo di lavoro.' };
    function check(el) {
      var f = el.closest('.f'); if (!f) return true;
      var err = f.querySelector('.err'), ok = true, v = el.value.trim();
      if (el.required && !v) ok = false;
      if (ok && el.type === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      if (ok && el.type === 'tel') ok = v.replace(/[^\d]/g, '').length >= 8;
      f.classList.toggle('bad', !ok);
      el.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (err) err.textContent = ok ? '' : (msgs[el.name] || 'Campo obbligatorio.');
      return ok;
    }
    form.querySelectorAll('input[required], select[required]').forEach(function (el) {
      if (el.type === 'checkbox') return;
      el.addEventListener('blur', function () { if (el.value) check(el); });
      el.addEventListener('input', function () { if (el.closest('.f').classList.contains('bad')) check(el); });
    });
    form.addEventListener('submit', function (e) {
      var ok = true, first = null;
      form.querySelectorAll('input[required]:not([type=checkbox]), select[required]').forEach(function (el) {
        if (!check(el)) { ok = false; first = first || el; }
      });
      var box = form.querySelector('input[name=privacy]'), ce = form.querySelector('.err--chk');
      if (!box.checked) { ok = false; ce.textContent = 'Serve il consenso per potervi ricontattare.'; first = first || box; } else ce.textContent = '';
      if (!ok) { e.preventDefault(); first.focus(); }
    });
  }
})();
