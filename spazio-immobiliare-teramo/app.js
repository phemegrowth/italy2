/* Spazio Immobiliare: header, menu, reveals, count-ups, quick search, filters, gallery, forms, and the "Dal Gran Sasso al mare" scene. */
(() => {
  const d = document;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];

  $$('[data-year]').forEach(n => n.textContent = new Date().getFullYear());

  // header shrink + phone call bar (one passive listener, no loops)
  const hd = $('.site-header'), bar = $('.callbar');
  const onScroll = () => {
    const y = scrollY;
    hd && hd.classList.toggle('scrolled', y > 12);
    bar && bar.classList.toggle('show', y > innerHeight * 0.6 || d.body.dataset.page !== 'home');
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // mobile menu
  const mb = $('.menu-btn'), mm = $('#mmenu');
  const setMenu = open => {
    if (!mb) return;
    mb.setAttribute('aria-expanded', open); mm.hidden = !open; d.body.classList.toggle('menu-open', open);
    mb.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
  };
  mb && mb.addEventListener('click', () => setMenu(mb.getAttribute('aria-expanded') !== 'true'));
  mm && mm.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  d.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  matchMedia('(min-width: 961px)').addEventListener('change', e => e.matches && setMenu(false));

  // reveals
  const rv = $$('.sec-head, .card, .svc, .svc-intro, .rev, .rev-score, .about-copy, .about-media, .contact-info, .contact .form, .cta-grid > *, .keyfacts, .prose, .dati, .story-img, .tm, .office-grid > *, .checklist li, .proof-row > div');
  rv.forEach(n => { n.classList.add('rv'); const i = n.parentElement ? [...n.parentElement.children].indexOf(n) : 0; n.style.setProperty('--rd', Math.min(i, 5) * 0.07 + 's'); });
  if (RM || !('IntersectionObserver' in window)) rv.forEach(n => n.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(n => io.observe(n));
  }

  // count-ups (true numbers only)
  const counts = $$('[data-count]');
  if (!RM && counts.length && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return; cio.unobserve(en.target);
      const n = en.target, to = +n.dataset.count, t0 = performance.now(), dur = 1300;
      const tick = t => { const p = Math.min(1, (t - t0) / dur); n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }), { threshold: 0.6 });
    counts.forEach(n => cio.observe(n));
  }

  // hero quick search
  const qs = $('.qsearch');
  if (qs) {
    const go = $('.qs-go', qs);
    const upd = () => { const c = qs.querySelector('input[name="c"]:checked').value, co = qs.querySelector('select').value; go.href = 'immobili.html?c=' + c + (co ? '&comune=' + encodeURIComponent(co) : ''); };
    qs.addEventListener('change', upd); upd();
  }

  // listing filters
  const list = $('[data-list]');
  if (list) {
    const box = $('.filters'), F = n => box.querySelector('[name="' + n + '"]'), all = $$('.card', list), empty = $('.empty'), num = $('[data-n]');
    const q = new URLSearchParams(location.search);
    if (q.get('comune') && [...F('comune').options].some(o => o.value === q.get('comune'))) F('comune').value = q.get('comune');
    if (q.get('c')) { const r = box.querySelector('input[name="c"][value="' + q.get('c') + '"]'); if (r) r.checked = true; }
    const apply = () => {
      const c = box.querySelector('input[name="c"]:checked').value, co = F('comune').value, tp = F('tipo').value, max = +F('max').value || 0, sort = F('sort').value;
      const shown = all.filter(x => (!c || x.dataset.contratto === c) && (!co || x.dataset.comune === co) && (!tp || x.dataset.tipo === tp) && (!max || +x.dataset.prezzo <= max));
      if (sort) shown.sort((a, b) => sort === 'asc' ? a.dataset.prezzo - b.dataset.prezzo : b.dataset.prezzo - a.dataset.prezzo);
      else shown.sort((a, b) => all.indexOf(a) - all.indexOf(b));
      all.forEach(x => x.classList.add('out'));
      shown.forEach(x => { x.classList.remove('out'); x.classList.add('in'); list.appendChild(x); });
      num.textContent = shown.length; empty.hidden = shown.length > 0;
    };
    box.addEventListener('change', apply); apply();
  }

  // gallery
  const tr = $('.g-track');
  if (tr) {
    const th = $$('.g-th'), cnt = $('.g-count b'), slides = $$('.g-slide', tr);
    const mark = k => { th.forEach((t, i) => t.classList.toggle('on', i === k)); if (cnt) cnt.textContent = k + 1; };
    th.forEach((t, k) => t.addEventListener('click', () => tr.scrollTo({ left: slides[k].offsetLeft - tr.offsetLeft, behavior: RM ? 'auto' : 'smooth' })));
    let raf = 0;
    tr.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => mark(Math.round(tr.scrollLeft / tr.clientWidth))); }, { passive: true });
    tr.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); tr.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * tr.clientWidth, behavior: RM ? 'auto' : 'smooth' }); } });
  }

  // forms: validate, keep a copy, open the thanks page (static hosting has no form backend)
  $$('form.form').forEach(f => {
    f.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      $$('[required]', f).forEach(i => {
        const wrap = i.closest('.f, .f-check'); let bad = i.type === 'checkbox' ? !i.checked : !i.value.trim();
        if (!bad && i.type === 'email') bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value.trim());
        if (!bad && i.type === 'tel') bad = i.value.replace(/\D/g, '').length < 6;
        wrap && wrap.classList.toggle('invalid', bad); if (bad) ok = false;
      });
      if (!ok) { const first = $('.invalid input, .invalid select, .invalid textarea', f); first && first.focus(); return; }
      const data = {}; new FormData(f).forEach((v, k) => { if (!['form-name', 'bot-field', 'privacy'].includes(k) && String(v).trim()) data[k] = String(v).trim(); });
      try { sessionStorage.setItem('spazio-form', JSON.stringify({ form: f.getAttribute('name'), data })); } catch (_) {}
      location.href = 'thanks.html';
    });
    $$('input, select, textarea', f).forEach(i => i.addEventListener('input', () => { const w = i.closest('.invalid'); w && w.classList.remove('invalid'); }));
  });

  if (d.body.dataset.page === 'thanks') {
    let s = null; try { s = JSON.parse(sessionStorage.getItem('spazio-form')); } catch (_) {}
    if (s && s.data) {
      const nm = (s.data.name || '').split(' ')[0]; if (nm) $('[data-name]').textContent = ', ' + nm;
      const labels = { name: 'Nome', phone: 'Telefono', email: 'Email', message: 'Messaggio', richiesta: 'Interesse', immobile: 'Immobile', tipologia: 'Tipologia', comune: 'Comune', mq: 'Superficie m²', obiettivo: 'Obiettivo', contratto: 'Vuole', zona: 'Zona' };
      const body = Object.entries(s.data).map(([k, v]) => (labels[k] || k) + ': ' + v).join('\n');
      const subj = { 'visita-spazio': 'Richiesta di visita', 'valutazione-spazio': 'Richiesta di valutazione', 'cerco-spazio': 'Ricerca immobile' }[s.form] || 'Richiesta dal sito';
      $('[data-mail]').href = 'mailto:info@spazioimmobiliareteramo.com?subject=' + encodeURIComponent(subj + (s.data.immobile ? ': ' + s.data.immobile : '')) + '&body=' + encodeURIComponent(body);
      const sum = $('.summary'); if (sum) { sum.textContent = 'Riepilogo: ' + Object.entries(s.data).filter(([k]) => k !== 'message').map(([k, v]) => (labels[k] || k) + ' ' + v).join(' · '); sum.hidden = false; }
    }
  }

  // ---------------------------------------------------------------- scene: Dal Gran Sasso al mare
  const G = window.gsap, ST = window.ScrollTrigger;
  const scene = $('.scene');
  if (!scene || !G || !ST || RM) return;   // finished map stays as built
  G.registerPlugin(ST);
  ST.config({ ignoreMobileResize: true });

  const cards = $$('.stop-card', scene);
  const setCard = i => cards.forEach((c, k) => c.classList.toggle('on', k === i));

  const setup = (svg, phone) => {
    const W = +svg.dataset.w, Hv = +svg.dataset.h, B = +svg.dataset.b;
    const cam = $('.cam', svg), far = $('.far', svg), mid = $('.mid', svg), route = $('.route', svg), peak = $('.peak', svg);
    const pins = {}; $$('.pin', svg).forEach(p => pins[p.dataset.k] = p);
    const P = k => ({ x: +pins[k].dataset.x, y: +pins[k].dataset.y });
    const px = +peak.dataset.x, py = +peak.dataset.y;
    const x0r = P('castelli').x, x1r = P('roseto').x, rf = k => (P(k).x - x0r) / (x1r - x0r);
    // camera stops: focus point, zoom, where the focus sits on screen (fraction of visible height), mountain heights
    const S = phone ? [1.3, 1.7, 1.55, 1.45, 1.35, 1.3, 1] : [1.4, 1.95, 1.75, 1.6, 1.45, 1.35, 1];
    const stops = [
      { cx: px + W * (phone ? 0.12 : 0.1), cy: B - 1.45 * (B - py), s: S[0], yf: phone ? 0.42 : 0.55, sf: 1.45, sm: 1.25, r: 0 },
      { cx: P('castelli').x, cy: P('castelli').y, s: S[1], yf: 0.64, sf: 1.35, sm: 1.2, r: 0 },
      { cx: P('montorio').x, cy: P('montorio').y, s: S[2], yf: 0.66, sf: 1.25, sm: 1.15, r: rf('montorio') },
      { cx: P('teramo').x, cy: P('teramo').y, s: S[3], yf: 0.68, sf: 1.16, sm: 1.1, r: rf('teramo') },
      { cx: P('campli').x, cy: P('campli').y, s: S[4], yf: 0.7, sf: 1.1, sm: 1.06, r: rf('campli') },
      { cx: P('giulianova').x, cy: P('giulianova').y, s: S[5], yf: 0.72, sf: 1.04, sm: 1.02, r: 1 },
      { cx: W / 2, cy: Hv / 2, s: 1, yf: 0.5, sf: 1, sm: 1, r: 1 }];
    const st = Object.assign({}, stops[0]);
    let vis = { x0: 0, y0: 0, w: W, h: Hv };
    const measure = () => {
      const r = svg.getBoundingClientRect(); if (!r.width || !r.height) return;
      const sc = phone ? Math.min(r.width / W, r.height / Hv) : Math.max(r.width / W, r.height / Hv);
      const w = r.width / sc, h = r.height / sc;
      vis = { x0: (W - w) / 2, y0: Hv - h, w, h };
    };
    const render = () => {
      const s = st.s;
      let tx, ty;
      {
        const Xt = vis.x0 + vis.w / 2, Yt = vis.y0 + st.yf * vis.h;
        tx = Xt - s * st.cx; ty = Yt - s * st.cy;
        // keep the land filling the view sideways
        const minTx = vis.x0 + vis.w - s * W, maxTx = vis.x0;
        tx = Math.min(maxTx, Math.max(minTx, tx));
        // blend to identity as zoom reaches 1
        const k = Math.min(1, Math.max(0, (s - 1) / 0.35));
        tx *= k; ty = ty * k;
      }
      cam.setAttribute('transform', 'translate(' + tx.toFixed(2) + ' ' + ty.toFixed(2) + ') scale(' + s.toFixed(4) + ')');
      const dxF = 0.12 * (st.cx - W / 2) * Math.min(1, (s - 1) / 0.5);
      far.setAttribute('transform', 'translate(' + dxF.toFixed(2) + ' ' + (B * (1 - st.sf)).toFixed(2) + ') scale(1 ' + st.sf.toFixed(4) + ')');
      mid.setAttribute('transform', 'translate(' + (dxF * 0.5).toFixed(2) + ' ' + (B * (1 - st.sm)).toFixed(2) + ') scale(1 ' + st.sm.toFixed(4) + ')');
      route.style.strokeDashoffset = (1 - st.r).toFixed(4);
      const inv = 1 / s;
      $$('.pin', svg).forEach(p => {
        const x = +p.dataset.x, y = +p.dataset.y;
        p.firstElementChild.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + inv.toFixed(4) + ') translate(' + (-x) + ' ' + (-y) + ')');
      });
      const pyT = B - st.sf * (B - py);
      peak.firstElementChild.setAttribute('transform', 'translate(' + (px + dxF).toFixed(2) + ' ' + pyT.toFixed(2) + ') scale(' + inv.toFixed(4) + ') translate(' + (-px) + ' ' + (-py) + ')');
    };
    route.style.strokeDasharray = '1 2';
    // timeline: travel to each stop, hold, then pull back to the whole view and hold
    const tl = G.timeline({ paused: true, defaults: { ease: 'power1.inOut' } });
    const arr = [0];
    for (let i = 1; i < stops.length; i++) {
      tl.to(st, Object.assign({ duration: i === stops.length - 1 ? 1.3 : 1, onUpdate: render }, stops[i]));
      arr.push(tl.duration());
      tl.to({}, { duration: i === stops.length - 1 ? 1.1 : 0.45 });
    }
    const keyStop = { castelli: 1, montorio: 2, teramo: 3, campli: 4, alba: 5, giulianova: 5, roseto: 5 };
    const litAt = {}; Object.keys(pins).forEach(k => { litAt[k] = k === 'mosciano' ? (arr[4] + arr[5]) / 2 - 0.2 : arr[keyStop[k]] - 0.3; });
    const nowKey = ['', 'castelli', 'montorio', 'teramo', 'campli', 'giulianova', ''];
    let lastCard = -1;
    const state = () => {
      const t = tl.time();
      let ci = 0; arr.forEach((a, i) => { if (t >= a - 0.35) ci = i; });
      if (ci !== lastCard) { setCard(ci); lastCard = ci; }
      Object.keys(pins).forEach(k => { pins[k].classList.toggle('lit', t >= litAt[k]); pins[k].classList.toggle('now', nowKey[ci] === k || (ci === 5 && ['alba', 'roseto'].includes(k))); });
    };
    tl.eventCallback('onUpdate', state);
    measure(); render(); tl.progress(0); state();
    return { tl, measure, render };
  };

  const gmm = G.matchMedia();
  gmm.add({ phone: '(max-width: 700px)', desk: '(min-width: 701px)' }, ctx => {
    const phone = ctx.conditions.phone;
    const svg = $(phone ? '.land-phone' : '.land-desk', scene);
    const sc = setup(svg, phone);
    // entrance before the pin: layers rise, first card in
    const rises = $$('.rise', svg);
    G.fromTo(rises, { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: 0.12, ease: 'power2.out', scrollTrigger: { trigger: scene, start: 'top 85%', once: true } });
    const trig = ST.create({
      trigger: scene, start: 'top top', end: phone ? '+=300%' : '+=420%', pin: '.scene-pin', scrub: 0.6, anticipatePin: 1,
      animation: sc.tl, onRefresh: () => { sc.measure(); sc.render(); }
    });
    return () => { trig.kill(); };
  });
  (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(() => ST.refresh());
  addEventListener('load', () => ST.refresh());
})();
