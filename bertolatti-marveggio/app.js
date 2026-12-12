/* Bertolatti & Marveggio: header, menu, reveals, count-ups, filters, gallery, forms, and the "Su per la valle" scene. */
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
  matchMedia('(min-width: 1101px)').addEventListener('change', e => e.matches && setMenu(false));

  // reveals (anything already on screen shows at once)
  const rv = $$('.sec-head, .card, .pvc-list li, .pvc-media, .contact-info, .contact .form, .proof-row > div, .quotes, .team-list li, .team-copy, .ops-grid > *, .keyfacts, .prose, .dati, .cmp, .inc-list, .fit-col, .faq, .cta-grid > *, .office, .jobs .wrap > *, .v-end');
  rv.forEach(n => { n.classList.add('rv'); const i = n.parentElement ? [...n.parentElement.children].indexOf(n) : 0; n.style.setProperty('--rd', Math.min(i, 5) * 0.07 + 's'); });
  const steps = $$('.steps');
  steps.forEach(s => $$('li', s).forEach((li, i) => li.style.setProperty('--i', i)));
  if (RM || !('IntersectionObserver' in window)) { rv.forEach(n => n.classList.add('in')); steps.forEach(s => s.classList.add('in')); }
  else {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -6% 0px' });
    [...rv, ...steps].forEach(n => n.getBoundingClientRect().top < innerHeight ? n.classList.add('in') : io.observe(n));
    // safety net: never leave content hidden (fast jumps, anchors, print)
    addEventListener('load', () => setTimeout(() => $$('.rv:not(.in)').forEach(n => { const r = n.getBoundingClientRect(); if (r.bottom < 0) n.classList.add('in'); }), 300));
  }

  // count-ups (sourced quantities only)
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

  // listing filters
  const list = $('[data-list]');
  if (list) {
    const box = $('.filters'), F = n => box.querySelector('[name="' + n + '"]'), all = $$('.card', list), empty = $('.empty'), num = $('[data-n]');
    const q = new URLSearchParams(location.search);
    if (q.get('c') === 'affitto') box.querySelector('input[value="affitto"]').checked = true;
    const apply = () => {
      const c = box.querySelector('input[name="c"]:checked').value, cat = F('cat').value, ar = F('area').value, sort = F('sort').value;
      const shown = all.filter(x => x.dataset.contratto === c && (!cat || x.dataset.cat === cat) && (!ar || x.dataset.area === ar));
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

  // forms: validate, keep the data, open thanks.html (on Netlify the POST goes to the agency inbox)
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
      try { sessionStorage.setItem('bm-form', JSON.stringify({ form: f.getAttribute('name'), data })); } catch (_) {}
      location.href = 'thanks.html';
    });
    $$('input, select, textarea', f).forEach(i => i.addEventListener('input', () => { const w = i.closest('.invalid'); w && w.classList.remove('invalid'); }));
  });

  // thanks page: prefilled email
  if (d.body.dataset.page === 'thanks') {
    let s = null; try { s = JSON.parse(sessionStorage.getItem('bm-form')); } catch (_) {}
    if (s && s.data) {
      const nm = (s.data.name || '').split(' ')[0]; if (nm) $('[data-name]').textContent = ', ' + nm;
      const labels = { name: 'Nome', phone: 'Telefono', email: 'Email', message: 'Messaggio', richiesta: 'Interesse', immobile: 'Immobile', tipologia: 'Tipologia', stato: 'Stato', comune: 'Comune', modo: 'Valutazione', zona: 'Zona', budget: 'Budget' };
      const body = Object.entries(s.data).map(([k, v]) => (labels[k] || k) + ': ' + v).join('\n');
      const subj = { visita: 'Richiesta di visita', valutazione: 'Richiesta di valutazione', vendere: 'Vendere casa con PiùValoreCasa', cerco: 'Ricerca immobile' }[s.form] || 'Richiesta dal sito';
      $('[data-mail]').href = 'mailto:info@bertolatti.it?subject=' + encodeURIComponent(subj + (s.data.immobile ? ': ' + s.data.immobile : '')) + '&body=' + encodeURIComponent(body);
    }
  }

  // ------------------------------------------------------------ Su per la valle
  const sc = $('.valle');
  if (!sc || RM) return;
  const track = $('.v-track', sc), far = $('.v-far', sc), mid = $('.v-mid', sc), near = $('.v-near', sc), route = $('.v-route-svg', sc);
  const caps = $$('.v-cap', sc), pins = $$('.v-pin', sc), towns = $$('.v-town', sc), rail = $$('.v-rail li', sc), cnt = $('.v-count b', sc);
  const N = caps.length, K = 4.2, KM = 3.3, KF = 2.4;
  let cur = -1, ticking = false;
  // scroll t (0..1) -> position p (0..1) with a hold at every stop
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const toP = t => {
    const seg = 1 / N, hold = 0.55;                     // each stop owns 1/N of the scroll, 55% of it standing still
    const k = Math.min(N - 1, Math.floor(t / seg)), f = (t - k * seg) / seg;
    if (k >= N - 1 || f < hold) return { p: k / (N - 1), i: k };
    const m = ease((f - hold) / (1 - hold));
    return { p: (k + m) / (N - 1), i: m < .5 ? k : k + 1 };
  };
  const set = i => {
    if (i === cur) return; cur = i;
    caps.forEach((c, j) => c.classList.toggle('on', j === i));
    pins.forEach((c, j) => c.classList.toggle('on', j === i));
    towns.forEach((c, j) => c.classList.toggle('on', j === i));
    rail.forEach((c, j) => c.classList.toggle('on', j === i));
    if (cnt) cnt.textContent = String(i + 1).padStart(2, '0');
  };
  const draw = () => {
    ticking = false;
    const r = track.getBoundingClientRect(), span = r.height - innerHeight;
    const t = Math.min(1, Math.max(0, -r.top / span));
    const { p, i } = toP(t);
    const vw = innerWidth;
    near.style.transform = `translate3d(${-p * (K - 1) * vw}px,0,0)`;
    mid.style.transform = `translate3d(${-p * (KM - 1) * vw}px,0,0)`;
    far.style.transform = `translate3d(${-p * (KF - 1) * vw}px,0,0)`;
    route.style.clipPath = `inset(0 ${(100 - 100 * (0.5 + p * (K - 1)) / K).toFixed(3)}% 0 0)`;
    set(i);
    bar && bar.classList.toggle('hide', r.top < innerHeight * .5 && r.bottom > innerHeight * .5);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(draw); } }, { passive: true });
  addEventListener('resize', draw);
  draw();
})();
