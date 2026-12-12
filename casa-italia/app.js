/* Casa Italia: header, menu, reveals, count-ups, filters, gallery, forms, and the metro map scene. */
(() => {
  const d = document;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  if (RM) d.documentElement.classList.add('reduced');

  $$('[data-year]').forEach(n => n.textContent = new Date().getFullYear());

  // header shrink + phone call bar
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

  // reveals (anything already on screen shows at once)
  const rv = $$('.sec-head, .card, .serv-list li, .about-img, .about-copy, .contact-info, .contact .form, .proof-row > div, .val-grid > *, .rent-grid > *, .prose, .keyfacts, .dati, .serv-big li, .cta-grid > *, .story-grid > *, .office-grid > *, .ph-grid > .form, .ph-house, .split-grid > *');
  rv.forEach(n => { n.classList.add('rv'); const i = n.parentElement ? [...n.parentElement.children].indexOf(n) : 0; n.style.setProperty('--rd', Math.min(i, 5) * 0.07 + 's'); });
  const steps = $('.steps');
  if (steps) $$('li', steps).forEach((li, i) => li.style.setProperty('--i', i));
  if (RM || !('IntersectionObserver' in window)) { rv.forEach(n => n.classList.add('in')); steps && steps.classList.add('in'); }
  else {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -6% 0px' });
    rv.forEach(n => n.getBoundingClientRect().top < innerHeight ? n.classList.add('in') : io.observe(n));
    steps && io.observe(steps);
    // safety: never leave a section blank if an observer callback is missed (fast jumps, anchor links)
    addEventListener('scroll', () => { rv.forEach(n => { if (!n.classList.contains('in') && n.getBoundingClientRect().top < innerHeight) n.classList.add('in'); }); }, { passive: true });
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
    if (q.get('cat')) F('cat').value = q.get('cat');
    const apply = () => {
      const cat = F('cat').value, co = F('comune').value, mx = +F('max').value || Infinity, sort = F('sort').value;
      const shown = all.filter(x => (!cat || x.dataset.cat === cat) && (!co || x.dataset.comune === co) && +x.dataset.prezzo <= mx);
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

  // forms: validate, keep the data, open thanks.html (on static hosting without a form backend; on their hosting the forms go to the agency email)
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
      try { sessionStorage.setItem('casaitalia-form', JSON.stringify({ form: f.getAttribute('name'), data })); } catch (_) {}
      location.href = 'thanks.html';
    });
    $$('input, select, textarea', f).forEach(i => i.addEventListener('input', () => { const w = i.closest('.invalid'); w && w.classList.remove('invalid'); }));
  });

  // thanks page
  if (d.body.dataset.page === 'thanks') {
    let s = null; try { s = JSON.parse(sessionStorage.getItem('casaitalia-form')); } catch (_) {}
    if (s && s.data) {
      const nm = (s.data.name || '').split(' ')[0]; if (nm) $('[data-name]').textContent = ', ' + nm;
      const labels = { name: 'Nome', phone: 'Telefono', email: 'Email', message: 'Messaggio', richiesta: 'Interesse', immobile: 'Immobile', tipologia: 'Tipologia', zona: 'Zona', mq: 'Superficie m²', stato: 'Stato', obiettivo: 'Obiettivo', tempi: 'Tempi' };
      const body = Object.entries(s.data).map(([k, v]) => (labels[k] || k) + ': ' + v).join('\n');
      const subj = { 'visita-casaitalia': 'Richiesta informazioni', 'valutazione-casaitalia': 'Richiesta di valutazione', 'cerco-casaitalia': 'Ricerca immobile' }[s.form] || 'Richiesta dal sito';
      $('[data-mail]').href = 'mailto:info@immobiliarecasaitalia.it?subject=' + encodeURIComponent(subj + (s.data.immobile ? ': ' + s.data.immobile : '')) + '&body=' + encodeURIComponent(body);
    }
  }

  // ------------------------------------------------------------ the metro map
  const scene = $('.scene');
  if (!scene) return;
  const svg = $('.metro', scene), pin = $('.scene-pin', scene);
  const BOX = { x0: 246, y0: 160, x1: 880, y1: 990 };           // whole map, world units
  const pins = $$('.pin', svg).map(g => ({ g, x: +g.dataset.x, y: +g.dataset.y }));
  const stations = $$('.st', svg).map(c => ({ c, r: +c.dataset.r }));
  const labels = $$('.lb', svg).map(t => ({ t, x: +t.dataset.x, y: +t.dataset.y, dx: +t.dataset.dx, dy: +t.dataset.dy }));
  const lines = $$('.ln', svg), walk = $('.walk', svg), badges = $('.badges', svg);
  const caps = $$('.cap', scene), rail = $$('.rail li', scene), cnt = $('.scene-count b', scene);
  const office = pins[0];
  let hdTop = 74, W = 0, H = 0, phone = false, full = null, stopCams = [], cur = null;

  const layout = () => {
    W = pin.clientWidth || innerWidth; H = pin.clientHeight || innerHeight; phone = W <= 700;
    const hdH = phone ? 66 : 74; hdTop = hdH;
    // screen region where the map lives (the caption card takes the rest)
    const R = phone ? { x0: 8, y0: hdH + 8, x1: W - 8, y1: H * 0.54 } : { x0: Math.min(W * 0.36, 460), y0: hdH + 16, x1: W - 24, y1: H - 78 };
    const bw = BOX.x1 - BOX.x0, bh = BOX.y1 - BOX.y0;
    const s = Math.min((R.x1 - R.x0) / bw, (R.y1 - R.y0) / bh);
    full = { x: (BOX.x0 + BOX.x1) / 2, y: (BOX.y0 + BOX.y1) / 2, s, sx: (R.x0 + R.x1) / 2, sy: (R.y0 + R.y1) / 2 };
    const ss = phone ? Math.min(W / 250, (H * 0.5) / 250) : Math.min((W - R.x0) / 420, (H - hdH) / 400);
    // the pin sits low-left of the focus point so its photo (up-right) fits
    stopCams = pins.map(p => ({ x: p.x, y: p.y, s: ss, sx: phone ? W * 0.3 : R.x0 + (W - R.x0) * 0.38, sy: phone ? H * 0.36 : hdH + (H - hdH) * 0.6 }));
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (A, B, t) => ({ x: lerp(A.x, B.x, t), y: lerp(A.y, B.y, t), sx: lerp(A.sx, B.sx, t), sy: lerp(A.sy, B.sy, t), s: Math.exp(lerp(Math.log(A.s), Math.log(B.s), t)) });
  const apply = c => {
    const vx = c.x - c.sx / c.s, vy = c.y - c.sy / c.s;
    svg.setAttribute('viewBox', `${vx.toFixed(2)} ${vy.toFixed(2)} ${(W / c.s).toFixed(2)} ${(H / c.s).toFixed(2)}`);
    const k = 1 / c.s;   // one screen pixel in world units
    svg.style.setProperty('--lw', (phone ? 7 : 9) * Math.min(1.25, Math.max(.75, c.s / 1.4)) * k + 'px');
    svg.style.setProperty('--fs', (phone ? 11.5 : 13) * k + 'px');
    svg.classList.toggle('far', c.s < (phone ? 1.4 : 1.3)); svg.classList.toggle('ph', phone);
    stations.forEach(o => o.c.setAttribute('r', (o.r * 1.05 * k * Math.min(1.3, Math.max(.8, c.s / 1.4))).toFixed(2)));
    labels.forEach(o => { o.t.setAttribute('x', (o.x + o.dx * k * 1.1).toFixed(1)); o.t.setAttribute('y', (o.y + o.dy * k * 1.1).toFixed(1)); });
    const ps = (phone ? .82 : 1) * k;
    pins.forEach(p => p.g.setAttribute('transform', `translate(${p.x} ${p.y}) scale(${ps.toFixed(4)})`));
    badges && badges.setAttribute('transform', `translate(${vx.toFixed(1)} ${vy.toFixed(1)}) scale(${k.toFixed(4)}) translate(${phone ? 14 : W - 140} ${phone ? hdTop + 12 : 92}) translate(-250 -166)`);
  };
  const setLines = p => lines.forEach((l, i) => l.style.setProperty('--d', Math.min(1, Math.max(0, 1 - (p * 1.25 - i * 0.12))).toFixed(4)));
  const setKey = key => {
    if (key === cur) return; cur = key;
    caps.forEach(c => c.classList.toggle('on', c.dataset.cap === String(key)));
    pins.forEach((p, i) => p.g.classList.toggle('on', key === i));
    const n = typeof key === 'number' ? key : key === 'end' ? 5 : 0;
    rail.forEach(li => { const i = +li.dataset.i; li.classList.toggle('lit', typeof key === 'number' ? i <= key : key === 'end'); li.classList.toggle('cur', i === key); });
    if (cnt) cnt.textContent = String(n).padStart(2, '0');
    if (walk) walk.setAttribute('d', typeof key === 'number' && key > 0 ? `M${office.x} ${office.y}L${pins[key].x} ${pins[key].y}` : `M${office.x} ${office.y}`);
  };
  // timeline: full map, then each stop (move, hold), then back to the full map
  const plan = () => {
    const P = [[0, full, 'intro'], [.5, full, 'intro']]; let t = .5;
    stopCams.forEach((c, i) => { t += 1; P.push([t, c, i]); t += .7; P.push([t, c, i]); });
    t += 1; P.push([t, full, 'end']); t += .8; P.push([t, full, 'end']);
    return P;
  };
  let P = [];
  const at = p => {
    const T = p * P[P.length - 1][0];
    for (let i = 1; i < P.length; i++) {
      if (T <= P[i][0]) {
        const [t0, A, ka] = P[i - 1], [t1, B, kb] = P[i];
        const u = t1 > t0 ? (T - t0) / (t1 - t0) : 1, e = u * u * (3 - 2 * u);
        return [mix(A, B, e), u < .5 ? ka : kb];
      }
    }
    return [full, 'end'];
  };
  const render = p => { const [c, key] = at(p); apply(c); setKey(key); };

  layout(); P = plan();
  const Gs = window.gsap, ST = window.ScrollTrigger;
  if (!Gs || !ST || RM) {
    apply(full); setLines(1); setKey('end');
    addEventListener('resize', () => { layout(); P = plan(); apply(full); });
    return;
  }
  Gs.registerPlugin(ST);
  ST.config({ ignoreMobileResize: true });
  apply(full); setLines(0); setKey('intro');
  const pre = { p: 0 }, tour = { p: 0 };
  // lines draw while the map scrolls into view
  Gs.to(pre, { p: 1, ease: 'none', onUpdate: () => setLines(pre.p),
    scrollTrigger: { trigger: scene, start: 'top 85%', end: 'top 5%', scrub: .4 } });
  Gs.to(tour, { p: 1, ease: 'none', onUpdate: () => { setLines(1); render(tour.p); },
    scrollTrigger: { trigger: scene, start: 'top top', end: () => '+=' + Math.round(innerHeight * (phone ? 5 : 6.5)), pin: pin, scrub: .5, anticipatePin: 1, invalidateOnRefresh: true, onToggle: st => d.body.classList.toggle('in-scene', st.isActive) } });
  ST.addEventListener('refreshInit', () => { layout(); P = plan(); });
  ST.addEventListener('refresh', () => render(tour.p));
  (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(() => ST.refresh());
  addEventListener('load', () => ST.refresh());
})();
