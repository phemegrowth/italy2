/* Lucchi Agenzia Immobiliare: header, menu, reveals, count-ups, filters, gallery, forms, and the "Sotto i portici" scene. */
(() => {
  const d = document;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  if (RM) d.documentElement.classList.add('reduced');

  $$('[data-year]').forEach(n => n.textContent = new Date().getFullYear());

  // header shrink + phone call bar (one passive listener, one rAF per burst)
  const hd = $('.site-header'), bar = $('.callbar');
  let tick = false;
  const onScroll = () => {
    tick = false; const y = scrollY;
    hd && hd.classList.toggle('scrolled', y > 12);
    bar && bar.classList.toggle('show', y > innerHeight * 0.6 || d.body.dataset.page !== 'home');
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // mobile menu
  const mb = $('.menu-btn'), mm = $('#mmenu');
  const setMenu = open => {
    if (!mb) return;
    mb.setAttribute('aria-expanded', open); mm.hidden = !open; d.body.style.overflow = open ? 'hidden' : '';
    mb.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
  };
  mb && mb.addEventListener('click', () => setMenu(mb.getAttribute('aria-expanded') !== 'true'));
  mm && mm.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  d.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  matchMedia('(min-width: 1001px)').addEventListener('change', e => e.matches && setMenu(false));

  // reveals
  const rv = $$('.sec-head, .card, .serv-list li, .about-img, .about-copy, .contact-info, .contact .form, .proof-row > div, .val-grid > *, .prose, .keyfacts, .dati, .serv-big li, .cta-grid > *, .story-grid > *, .office-grid > *, .ph-grid > .form, .ph-arch');
  rv.forEach(n => { n.classList.add('rv'); const i = n.parentElement ? [...n.parentElement.children].indexOf(n) : 0; n.style.setProperty('--rd', Math.min(i, 5) * 0.07 + 's'); });
  const steps = $('.steps');
  if (steps) $$('li', steps).forEach((li, i) => li.style.setProperty('--i', i));
  if (RM || !('IntersectionObserver' in window)) { rv.forEach(n => n.classList.add('in')); steps && steps.classList.add('in'); }
  else {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(n => n.getBoundingClientRect().top < innerHeight ? n.classList.add('in') : io.observe(n));
    steps && io.observe(steps);
  }

  // count-ups (true quantities only)
  const counts = $$('[data-count]');
  if (!RM && counts.length && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return; cio.unobserve(en.target);
      const n = en.target, to = +n.dataset.count, t0 = performance.now(), dur = 1100;
      const step = t => { const p = Math.min(1, (t - t0) / dur); n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
      n.textContent = '0'; requestAnimationFrame(step);
    }), { threshold: 0.6 });
    counts.forEach(n => cio.observe(n));
  }

  // hero quick search
  const qs = $('.qsearch');
  if (qs) {
    const go = $('.qs-go', qs);
    const upd = () => { const c = qs.querySelector('input[name="c"]:checked').value, cat = qs.querySelector('select').value; go.href = 'immobili.html?c=' + c + (cat ? '&cat=' + cat : ''); };
    qs.addEventListener('change', upd); upd();
  }

  // home chips
  const fg = $('[data-filter-grid]');
  if (fg) $$('.chip').forEach(ch => ch.addEventListener('click', () => {
    $$('.chip').forEach(c => { c.classList.toggle('on', c === ch); c.setAttribute('aria-pressed', c === ch); });
    const f = ch.dataset.f;
    $$('.card', fg).forEach(c => { c.classList.toggle('out', f !== 'all' && c.dataset.cat !== f); c.classList.add('in'); });
  }));

  // listing filters
  const list = $('[data-list]');
  if (list) {
    const box = $('.filters'), F = n => box.querySelector('[name="' + n + '"]'), all = $$('.card', list), empty = $('.empty'), num = $('[data-n]');
    const q = new URLSearchParams(location.search);
    if (q.get('c') === 'affitto') box.querySelector('input[value="affitto"]').checked = true;
    if (q.get('cat')) F('cat').value = q.get('cat');
    if (q.get('c') === 'affitto') { const a = $$('.nav a, .mmenu nav a').filter(a => a.getAttribute('href') === 'immobili.html?c=affitto'); $$('.nav a[aria-current]').forEach(x => x.removeAttribute('aria-current')); a.forEach(x => x.setAttribute('aria-current', 'page')); }
    const apply = () => {
      const c = box.querySelector('input[name="c"]:checked').value, cat = F('cat').value, co = F('comune').value, sort = F('sort').value;
      const shown = all.filter(x => x.dataset.contratto === c && (!cat || x.dataset.cat === cat) && (!co || x.dataset.comune === co));
      all.forEach(x => x.classList.add('out'));
      if (sort) shown.sort((a, b) => sort === 'asc' ? a.dataset.prezzo - b.dataset.prezzo : b.dataset.prezzo - a.dataset.prezzo);
      else shown.sort((a, b) => all.indexOf(a) - all.indexOf(b));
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
    let raf = 0; tr.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => mark(Math.round(tr.scrollLeft / tr.clientWidth))); }, { passive: true });
    tr.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); tr.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * tr.clientWidth, behavior: RM ? 'auto' : 'smooth' }); } });
  }

  // forms: validate, keep the data, open thanks.html (GitHub Pages has no form backend; on their hosting the forms go to the agency email)
  $$('form.form').forEach(f => {
    f.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      $$('[required]', f).forEach(i => {
        const w = i.closest('.f, .f-check'); let bad = i.type === 'checkbox' ? !i.checked : !i.value.trim();
        if (!bad && i.type === 'email') bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value.trim());
        if (!bad && i.type === 'tel') bad = i.value.replace(/\D/g, '').length < 6;
        w && w.classList.toggle('invalid', bad); if (bad) ok = false;
      });
      if (!ok) { const first = $('.invalid input, .invalid select, .invalid textarea', f); first && first.focus(); return; }
      const data = {}; new FormData(f).forEach((v, k) => { if (!['form-name', 'bot-field', 'privacy'].includes(k) && String(v).trim()) data[k] = String(v).trim(); });
      try { sessionStorage.setItem('lucchi-form', JSON.stringify({ form: f.getAttribute('name'), data })); } catch (_) {}
      location.href = 'thanks.html';
    });
    $$('input, select, textarea', f).forEach(i => i.addEventListener('input', () => { const w = i.closest('.invalid'); w && w.classList.remove('invalid'); }));
  });

  // thanks page
  if (d.body.dataset.page === 'thanks') {
    let s = null; try { s = JSON.parse(sessionStorage.getItem('lucchi-form')); } catch (_) {}
    if (s && s.data) {
      const nm = (s.data.name || '').split(' ')[0]; if (nm) $('[data-name]').textContent = ', ' + nm;
      const labels = { name: 'Nome', phone: 'Telefono', email: 'Email', message: 'Messaggio', richiesta: 'Interesse', immobile: 'Immobile', tipologia: 'Tipologia', zona: 'Zona', mq: 'Superficie m²', stato: 'Stato', obiettivo: 'Obiettivo', tempi: 'Tempi', contratto: 'Vuole' };
      const body = Object.entries(s.data).map(([k, v]) => (labels[k] || k) + ': ' + v).join('\n');
      const subj = { 'visita-lucchi': 'Richiesta informazioni', 'valutazione-lucchi': 'Richiesta di valutazione', 'cerco-lucchi': 'Ricerca immobile' }[s.form] || 'Richiesta dal sito';
      $('[data-mail]').href = 'mailto:info@immobiliarelucchi.it?subject=' + encodeURIComponent(subj + (s.data.immobile ? ': ' + s.data.immobile : '')) + '&body=' + encodeURIComponent(body);
    }
  }

  // ------------------------------------------------------------ Sotto i portici
  const scene = $('.scene');
  if (!scene) return;
  const svg = $('.portico', scene), pin = $('.scene-pin', scene);
  const G = { A: 1, P: .55, DP: .5, HS: 1.5, T3: 3, D: 2.6, EY: 1.05, F: 947, N: 22, L: 11, K: [2, 4, 6, 8, 10, 12] };
  const FOG = [243, 226, 196], FRONT = [40, 60, 104], BACK = [17, 28, 55];
  const fr = [], bk = [];
  $$('.fr', svg).forEach(p => fr[+p.dataset.k] = p);
  $$('.bk', svg).forEach(p => bk[+p.dataset.k] = p);
  const ph = []; $$('.ph', svg).forEach(p => ph[+p.dataset.i] = p);
  const wall = $('.pl-wall', svg), ceil = $('.pl-ceil', svg), floor = $('.pl-floor', svg);
  const caps = $$('.cap', scene), rail = $$('.rail li', scene), cnt = $('.scene-count b', scene);
  let cy = 559, stops = [], cz0 = 0, czPre = 0, czEnd = 0, cur = null, lastCz = null;

  const hex = (c, f) => '#' + c.map((a, i) => Math.round(a + (FOG[i] - a) * f).toString(16).padStart(2, '0')).join('');
  const fog = dd => 1 - Math.exp(-Math.max(dd, 0) / G.L);
  const Y = (y, s) => (cy - (y - G.EY) * s).toFixed(1);
  const frameD = s => {
    const o = (G.A + G.P) * s, a = G.A * s;
    return `M${-o.toFixed(1)} ${Y(0, s)}V${Y(G.T3, s)}H${o.toFixed(1)}V${Y(0, s)}Z` +
      `M${-a.toFixed(1)} ${Y(0, s)}V${Y(G.HS, s)}A${a.toFixed(1)} ${a.toFixed(1)} 0 0 1 ${a.toFixed(1)} ${Y(G.HS, s)}V${Y(0, s)}Z`;
  };
  const layout = () => {
    const w = pin.clientWidth || innerWidth, h = pin.clientHeight || innerHeight, asp = w / h, vbW = 1000 * asp;
    svg.setAttribute('viewBox', `${(-vbW / 2).toFixed(1)} 0 ${vbW.toFixed(1)} 1000`);
    const dStop = Math.max(3.2, 2 * G.F / (0.8 * vbW));
    cy = 500 + 0.4 * G.F / dStop / 2 - (asp < .8 ? 110 : 0);
    stops = G.K.map(k => k * G.D - dStop);
    czEnd = Math.max(13 * G.D - dStop, 12 * G.D + G.DP + .02 - 2.3); cz0 = stops[0] - 4; czPre = cz0 - 5;
    const sky = $('#pg-sky'), cg = $('#pg-ceil'), fg2 = $('#pg-floor');
    sky && sky.setAttribute('cy', cy.toFixed(0)); cg && cg.setAttribute('y2', cy.toFixed(0)); fg2 && fg2.setAttribute('y2', cy.toFixed(0));
  };
  const pt = (x, y, z, cz) => { const s = G.F / (z - cz); return (x * s).toFixed(1) + ',' + Y(y, s); };
  const setCap = key => {
    if (key === cur) return; cur = key;
    caps.forEach(c => c.classList.toggle('on', c.dataset.cap === String(key)));
  };
  const draw = cz => {
    lastCz = cz;
    for (let k = 0; k < G.N; k++) {
      const zf = k * G.D, db = zf + G.DP - cz, df = zf - cz;
      if (bk[k]) { bk[k].setAttribute('d', db > .12 ? frameD(G.F / db) : ''); bk[k].setAttribute('fill', hex(BACK, fog(db))); }
      if (fr[k]) { fr[k].setAttribute('d', df > .12 ? frameD(G.F / df) : ''); fr[k].setAttribute('fill', hex(FRONT, fog(df))); }
    }
    G.K.forEach((k, i) => {
      const p = ph[i]; if (!p) return;
      const dp = k * G.D + G.DP + .02 - cz, op = Math.min(1, Math.max(0, (dp - 2.5) / .8));
      if (op <= 0) { p.setAttribute('opacity', '0'); p.style.display = 'none'; return; }
      const s = G.F / dp;
      p.style.display = '';
      p.setAttribute('x', (-G.A * s).toFixed(1)); p.setAttribute('y', Y(G.HS + G.A, s));
      p.setAttribute('width', (2 * G.A * s).toFixed(1)); p.setAttribute('height', ((G.HS + G.A) * s).toFixed(1));
      p.setAttribute('opacity', op.toFixed(3));
    });
    const o = G.A + G.P, zn = cz + .2, zfar = (G.N - 1) * G.D + G.DP;
    wall && wall.setAttribute('points', [pt(-o, 0, zn, cz), pt(-o, G.T3, zn, cz), pt(-o, G.T3, zfar, cz), pt(-o, 0, zfar, cz)].join(' '));
    ceil && ceil.setAttribute('points', [pt(-o, G.T3, zn, cz), pt(o, G.T3, zn, cz), pt(o, G.T3, zfar, cz), pt(-o, G.T3, zfar, cz)].join(' '));
    floor && floor.setAttribute('points', [pt(-o, 0, zn, cz), pt(o + .7, 0, zn, cz), pt(o + .7, 0, zfar, cz), pt(-o, 0, zfar, cz)].join(' '));
    // captions and rail
    let key = null;
    if (cz < stops[0] - 1.6) key = 'intro';
    else if (cz > stops[stops.length - 1] + 1.6) key = 'end';
    else stops.forEach((s, i) => { if (Math.abs(cz - s) < 1.6) key = i; });
    setCap(key);
    rail.forEach((li, i) => { li.classList.toggle('lit', cz >= stops[i] - 1.6); li.classList.toggle('cur', key === i); });
    if (cnt) { const n = typeof key === 'number' ? key + 1 : key === 'end' ? 6 : 1; cnt.textContent = String(n).padStart(2, '0'); }
  };
  // camera path: move, hold at each listing, move on, long hold on the full colonnade
  const camAt = p => {
    const pts = [[0, cz0]]; let t = 0;
    stops.forEach(s => { t += 1; pts.push([t, s]); t += .6; pts.push([t, s]); });
    t += 1; pts.push([t, czEnd]); t += 1; pts.push([t, czEnd]);
    const T = p * t;
    for (let i = 1; i < pts.length; i++) {
      if (T <= pts[i][0]) {
        const [t0, a] = pts[i - 1], [t1, b] = pts[i], u = t1 > t0 ? (T - t0) / (t1 - t0) : 1, e = u * u * (3 - 2 * u);
        return a + (b - a) * e;
      }
    }
    return czEnd;
  };

  layout();
  const Gs = window.gsap, ST = window.ScrollTrigger;
  if (!Gs || !ST || RM) {
    draw(czEnd);
    rail.forEach(li => li.classList.add('lit'));
    addEventListener('resize', () => { layout(); draw(czEnd); });
    return;
  }
  Gs.registerPlugin(ST);
  ST.config({ ignoreMobileResize: true });
  draw(czPre);
  const phone = () => innerWidth <= 700;
  const pre = { p: 0 }, walk = { p: 0 };
  // entrance before the pin: walk up to the portico while the section scrolls in
  Gs.to(pre, { p: 1, ease: 'none', onUpdate: () => { if (walk.p === 0) draw(czPre + (cz0 - czPre) * (1 - Math.pow(1 - pre.p, 2))); },
    scrollTrigger: { trigger: scene, start: 'top bottom', end: 'top top', scrub: .4 } });
  Gs.to(walk, { p: 1, ease: 'none', onUpdate: () => draw(camAt(walk.p)),
    scrollTrigger: { trigger: scene, start: 'top top', end: () => '+=' + Math.round(innerHeight * (phone() ? 4.2 : 6.4)), pin: pin, scrub: .5, anticipatePin: 1, invalidateOnRefresh: true } });
  ST.addEventListener('refreshInit', layout);
  ST.addEventListener('refresh', () => { if (lastCz !== null) draw(walk.p > 0 ? camAt(walk.p) : czPre + (cz0 - czPre) * (1 - Math.pow(1 - pre.p, 2))); });
  (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(() => ST.refresh());
  addEventListener('load', () => ST.refresh());
})();
