/* Nuova Edil Costruzioni: header, menu, reveals, count-up, building scene, before/after, gallery, filters, wizard, forms. */
(() => {
  const d = document;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const KEY = 'nec-form';

  $$('[data-year]').forEach(n => n.textContent = new Date().getFullYear());

  // header shrink + phone call bar (one passive listener, one rAF)
  const hd = $('.site-header'), bar = $('.callbar');
  let tick = false;
  const onScroll = () => {
    tick = false; const y = scrollY;
    hd && hd.classList.toggle('scrolled', y > 12);
    bar && bar.classList.toggle('show', y > innerHeight * 0.6);
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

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
  const rv = $$('.sec-head, .svc-list li, .pcard, .offer, .steps li, .rv-score, blockquote, .ct-info, .contact .form, .ba, .svc, .of-block, .prose, .scheda, .ap-grid article, .duo figure, .wide, .ph-img, .tb-steps, .facts > div')
    .filter(n => !n.closest('.hero') || n.closest('.facts'));
  rv.forEach(n => { n.classList.add('rv'); const i = n.parentElement ? [...n.parentElement.children].indexOf(n) : 0; n.style.setProperty('--rd', Math.min(i, 5) * 0.07 + 's'); });
  if (RM || !('IntersectionObserver' in window)) rv.forEach(n => n.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(n => io.observe(n));
  }

  // count-up (true numbers only)
  const counts = $$('[data-count]');
  if (!RM && counts.length && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return; cio.unobserve(en.target);
      const n = en.target, to = +n.dataset.count, t0 = performance.now(), dur = 1300;
      const step = t => { const p = Math.min(1, (t - t0) / dur); n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
      n.textContent = '0'; requestAnimationFrame(step);
    }), { threshold: 0.6 });
    counts.forEach(n => cio.observe(n));
  }

  // lavori filter chips
  const grid = $('[data-grid]');
  if (grid) $$('.chip').forEach(ch => ch.addEventListener('click', () => {
    $$('.chip').forEach(c => { c.classList.toggle('on', c === ch); c.setAttribute('aria-pressed', c === ch); });
    const f = ch.dataset.f;
    $$('.pcard', grid).forEach(c => c.classList.toggle('out', f !== 'all' && c.dataset.cat !== f));
  }));

  // before / after
  $$('.ba').forEach(ba => {
    const r = $('.ba-range', ba), set = v => { ba.style.setProperty('--p', v + '%'); r.value = v; };
    r.addEventListener('input', () => set(r.value));
    if (!RM && 'IntersectionObserver' in window) {
      const o = new IntersectionObserver(es => {
        if (!es[0].isIntersecting) return; o.disconnect();
        const t0 = performance.now();
        const step = t => { const p = Math.min(1, (t - t0) / 1800); const k = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; set(Math.round(92 - k * 42)); if (p < 1) requestAnimationFrame(step); };
        set(92); requestAnimationFrame(step);
      }, { threshold: 0.55 });
      o.observe(ba);
    }
  });

  // gallery
  const tr = $('.g-track');
  if (tr) {
    const th = $$('.g-th'), cnt = $('.g-count b'), slides = $$('.g-slide', tr);
    let cur = 0;
    const mark = k => { cur = k; th.forEach((t, i) => t.classList.toggle('on', i === k)); if (cnt) cnt.textContent = k + 1; };
    const go = k => { k = (k + slides.length) % slides.length; tr.scrollTo({ left: slides[k].offsetLeft, behavior: RM ? 'auto' : 'smooth' }); mark(k); };
    th.forEach((t, k) => t.addEventListener('click', () => go(k)));
    $('.g-prev') && $('.g-prev').addEventListener('click', () => go(cur - 1));
    $('.g-next') && $('.g-next').addEventListener('click', () => go(cur + 1));
    let raf = 0; tr.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => mark(Math.round(tr.scrollLeft / tr.clientWidth))); }, { passive: true });
    tr.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } });
  }

  // shared form helpers
  const validate = (scope) => {
    let ok = true;
    $$('[required]', scope).forEach(i => {
      if (i.type === 'radio') return;
      const wrap = i.closest('.f, .f-check'); let bad = i.type === 'checkbox' ? !i.checked : !i.value.trim();
      if (!bad && i.type === 'email') bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value.trim());
      if (!bad && i.type === 'tel') bad = i.value.replace(/\D/g, '').length < 6;
      wrap && wrap.classList.toggle('invalid', bad); if (bad) ok = false;
    });
    if (!ok) { const first = $('.invalid input, .invalid select, .invalid textarea', scope); first && first.focus(); }
    return ok;
  };
  const collect = f => {
    const data = {};
    new FormData(f).forEach((v, k) => {
      if (['form-name', 'bot-field', 'privacy'].includes(k)) return;
      v = String(v).trim(); if (!v) return;
      data[k] = data[k] ? data[k] + ', ' + v : v;
    });
    return data;
  };
  const send = f => {
    try { sessionStorage.setItem(KEY, JSON.stringify({ form: f.getAttribute('name'), data: collect(f) })); } catch (_) {}
    location.href = 'thanks.html';
  };
  $$('form.form').forEach(f => {
    $$('input, select, textarea', f).forEach(i => i.addEventListener('input', () => { const w = i.closest('.invalid'); w && w.classList.remove('invalid'); }));
    if (f.classList.contains('wiz')) return;
    f.addEventListener('submit', e => { e.preventDefault(); if (validate(f)) send(f); });
  });

  // preventivo wizard
  const wiz = $('form.wiz');
  if (wiz) {
    const steps = $$('.wz', wiz), marks = $$('.wz-steps li', wiz), back = $('.wz-back', wiz), next = $('.wz-next', wiz);
    const ta = $('[data-summary]', wiz), out = $('.rg output b', wiz), mq = $('[name="mq"]', wiz);
    const sheet = $('.sheet'), offerBox = $('.sh-offer');
    let at = 0, touchedInt = false, touchedTa = false;
    const PRESET = { appartamento: ['demolizioni', 'elettrico', 'idraulico', 'pavimenti', 'serramenti', 'imbiancatura', 'pratiche', 'showroom'], villa: ['demolizioni', 'elettrico', 'idraulico', 'pavimenti', 'serramenti', 'imbiancatura', 'pratiche', 'showroom'],
      bagno: ['demolizioni', 'idraulico', 'pavimenti', 'showroom'], cucina: ['demolizioni', 'idraulico', 'elettrico', 'pavimenti'], parziale: ['demolizioni', 'pavimenti', 'imbiancatura'], condominio: [], impianti: ['elettrico', 'idraulico'] };
    const OFFER = { bagno: 'Per un bagno completo c’è anche l’<a href="offerte.html#bagno">offerta chiavi in mano a € 9.900 + IVA 10%</a>.',
      cucina: 'Per una cucina completa c’è anche l’<a href="offerte.html#cucina">offerta chiavi in mano a € 7.900 + IVA 10%</a>.',
      appartamento: 'Per un appartamento di 50 m² c’è anche l’<a href="offerte.html#appartamento">offerta completa a € 24.900 + IVA 10%</a>.' };
    const val = n => { const el = wiz.elements[n]; return el ? (el.value || '').trim() : ''; };
    const tipoEl = () => $('input[name="tipo"]:checked', wiz);
    const ints = () => $$('input[name="interventi"]:checked', wiz).map(i => i.value);

    const drawPlan = () => {
      const g = $('.plan-g'); if (!g) return;
      const m = +mq.value, n = Math.max(1, +val('locali') || 1), b = Math.max(0, +val('bagni') || 0);
      const s = Math.sqrt(m), W = Math.min(270, s * 13.5), Hh = Math.min(150, s * 8.6), x = 150 - W / 2, y = 88 - Hh / 2;
      const top = n > 4 ? 4 : n, rest = n - top, hTop = Hh * 0.62, hBot = Hh - hTop;
      let r = `<rect class="outer" x="${x}" y="${y}" width="${W}" height="${Hh}"/>`;
      for (let i = 0; i < top; i++) r += `<rect x="${x + i * W / top}" y="${y}" width="${W / top}" height="${hTop}"/>`;
      const cells = rest + b + 1, cw = W / cells;
      for (let i = 0; i < cells; i++) { const wet = i >= rest && i < rest + b; r += `<rect class="${wet ? 'wet' : ''}" x="${x + i * cw}" y="${y + hTop}" width="${cw}" height="${hBot}"/>`; }
      r += `<line x1="${x}" y1="${y + Hh + 12}" x2="${x + W}" y2="${y + Hh + 12}"/><line x1="${x}" y1="${y + Hh + 7}" x2="${x}" y2="${y + Hh + 17}"/><line x1="${x + W}" y1="${y + Hh + 7}" x2="${x + W}" y2="${y + Hh + 17}"/>`;
      r += `<text x="150" y="${y + Hh + 26}" text-anchor="middle">${m} M² · ${n} LOC. · ${b} ${b === 1 ? 'BAGNO' : 'BAGNI'}</text>`;
      g.innerHTML = r;
    };
    const summary = () => {
      const t = tipoEl(), lines = [];
      lines.push('Lavoro: ' + (t ? t.value : 'da definire'));
      lines.push('Comune: ' + (val('comune') || 'non indicato'));
      lines.push('Superficie: ' + mq.value + ' m², ' + val('locali') + ' locali, ' + val('bagni') + (val('bagni') === '1' ? ' bagno' : ' bagni'));
      if (val('piano')) lines.push('Piano: ' + val('piano'));
      if (val('abitato')) lines.push('Durante i lavori: ' + val('abitato'));
      const i = ints(); lines.push('Da includere: ' + (i.length ? i.join(', ') : 'da definire'));
      if (val('budget')) lines.push('Budget: ' + val('budget'));
      if (val('tempi')) lines.push('Inizio lavori: ' + val('tempi'));
      return lines.join('\n');
    };
    const paint = () => {
      const t = tipoEl(), set = (k, v) => { const n = $(`[data-s="${k}"]`, sheet); if (n) n.textContent = v; };
      out.textContent = mq.value;
      set('tipo', t ? t.value : 'da scegliere'); set('comune', val('comune') || 'non indicato'); set('mq', mq.value + ' m²');
      set('lb', val('locali') + ' / ' + val('bagni')); const i = ints(); set('int', i.length ? i.length + ' voci' : 'nessuna'); set('budget', val('budget') || 'non indicato');
      const k = t ? t.dataset.k : '';
      if (OFFER[k]) { offerBox.innerHTML = OFFER[k]; offerBox.hidden = false; } else offerBox.hidden = true;
      drawPlan();
      if (!touchedTa) ta.value = summary();
    };
    const show = k => {
      at = k; steps.forEach((s, i) => s.classList.toggle('on', i === k));
      marks.forEach((m, i) => { m.classList.toggle('on', i === k); m.classList.toggle('done', i < k); });
      back.hidden = k === 0; wiz.classList.toggle('last', k === steps.length - 1);
      if (k > 0) { const top = wiz.getBoundingClientRect().top + scrollY - 90; if (scrollY > top) scrollTo({ top, behavior: RM ? 'auto' : 'smooth' }); }
      const first = $('input:not([type=hidden]), select', steps[k]); first && k > 0 && first.focus({ preventScroll: true });
    };
    next.addEventListener('click', () => {
      if (at === 0 && !tipoEl()) { steps[0].classList.add('invalid'); return; }
      steps[0].classList.remove('invalid'); show(Math.min(at + 1, steps.length - 1));
    });
    back.addEventListener('click', () => show(Math.max(at - 1, 0)));
    $$('input[name="tipo"]', wiz).forEach(r => r.addEventListener('change', () => {
      steps[0].classList.remove('invalid');
      if (!touchedInt) { const p = PRESET[r.dataset.k] || []; $$('input[name="interventi"]', wiz).forEach(c => c.checked = p.includes(c.dataset.k)); }
      paint();
    }));
    $$('input[name="interventi"]', wiz).forEach(c => c.addEventListener('change', () => { touchedInt = true; paint(); }));
    ta.addEventListener('input', () => { touchedTa = true; });
    wiz.addEventListener('input', e => { if (e.target !== ta) paint(); });
    wiz.addEventListener('change', e => { if (e.target !== ta) paint(); });
    $$('.stp', wiz).forEach(s => {
      const inp = $('input', s), min = +s.dataset.min, max = +s.dataset.max, b = $$('button', s);
      const clamp = v => Math.max(min, Math.min(max, isNaN(v) ? min : v));
      b[0].addEventListener('click', () => { inp.value = clamp(+inp.value - 1); paint(); });
      b[1].addEventListener('click', () => { inp.value = clamp(+inp.value + 1); paint(); });
      inp.addEventListener('blur', () => { inp.value = clamp(parseInt(inp.value, 10)); paint(); });
    });
    const q = new URLSearchParams(location.search).get('tipo');
    if (q) { const r = $(`input[name="tipo"][data-k="${q}"]`, wiz); if (r) { r.checked = true; r.dispatchEvent(new Event('change')); } }
    wiz.addEventListener('submit', e => {
      e.preventDefault();
      if (!tipoEl()) { show(0); steps[0].classList.add('invalid'); return; }
      if (at !== steps.length - 1) { show(steps.length - 1); return; }
      if (validate(steps[steps.length - 1])) send(wiz);
    });
    show(0); paint();
  }

  // thanks page
  if (d.body.dataset.page === 'thanks') {
    let s = null; try { s = JSON.parse(sessionStorage.getItem(KEY)); } catch (_) {}
    if (s && s.data) {
      const nm = (s.data.name || '').split(' ')[0]; if (nm) $('[data-name]').textContent = ', ' + nm;
      const L = { name: 'Nome', phone: 'Telefono', email: 'Email', message: 'Messaggio', tipo: 'Lavoro', tipologia: 'Tipo di intervento', comune: 'Comune', mq: 'Superficie m²', locali: 'Locali', bagni: 'Bagni', piano: 'Piano', abitato: 'Durante i lavori', interventi: 'Da includere', budget: 'Budget', tempi: 'Inizio lavori' };
      const order = s.form === 'preventivo' ? ['name', 'phone', 'email', 'message'] : Object.keys(s.data);
      const body = order.filter(k => s.data[k]).map(k => (k === 'message' && s.form === 'preventivo' ? 'Richiesta:\n' + s.data[k] : (L[k] || k) + ': ' + s.data[k])).join('\n');
      const subj = { preventivo: 'Richiesta di preventivo dal sito', sopralluogo: 'Richiesta di sopralluogo dal sito', contatti: 'Richiesta di consulenza dal sito' }[s.form] || 'Richiesta dal sito';
      const sm = $('.summary'); sm.textContent = body; sm.hidden = false;
      $('[data-mail]').href = 'mailto:info@nuovaedilcostruzioni.com?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
    }
  }

  // GSAP: building scene
  const G = window.gsap, ST = window.ScrollTrigger, scene = $('.scene');
  if (!scene || !G || !ST || RM) return;
  G.registerPlugin(ST);
  ST.config({ ignoreMobileResize: true });
  const build = () => {
    scene.classList.add('anim');
    const svg = $('.bld', scene), lines = $$('.lines .dw', svg), linesG = $('.lines', svg), fills = $$('.fl', svg), dims = $$('.dims > g', svg);
    const rect = $('.rv-rect', svg), cap = $('.scene-fig figcaption', scene), yr = $('.yr', scene), tag = $('.yr-tag', scene), now = $('.yr-now span', scene), lis = $$('.fasi li', scene);
    const names = lis.map(l => $('b', l).textContent);
    const T0 = 2.1, FL = 0.5, Y0 = +yr.dataset.from, Y1 = +yr.dataset.to;
    G.set(lines, { strokeDasharray: 1, strokeDashoffset: 1 });
    G.set(linesG, { opacity: 1 });
    G.set(fills, { scaleY: 0, transformOrigin: '50% 100%' });
    G.set(dims, { opacity: 0 });
    G.set(rect, { attr: { y: 640, height: 0 } });
    G.set(cap, { opacity: 0 });
    // entrance before the pin
    G.from($$('.scene-copy > *', scene), { opacity: 0, y: 26, duration: .9, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: scene, start: 'top 78%', once: true } });
    const state = t => {
      const p = Math.max(0, Math.min(1, (t - T0) / (FL * 6)));
      const y = Math.round(Y0 + (Y1 - Y0) * p);
      if (yr.textContent !== String(y)) yr.textContent = y;
      tag.style.visibility = p >= 1 ? 'visible' : 'hidden';
      let last = 0;
      lis.forEach((l, i) => { const on = t >= T0 + i * FL + .15; l.classList.toggle('lit', on); if (on) last = i; });
      now.textContent = names[last];
    };
    const mm = G.matchMedia();
    mm.add({ phone: '(max-width: 760px)', desk: '(min-width: 761px)' }, ctx => {
      const tl = G.timeline({ defaults: { ease: 'none' }, onUpdate: () => state(tl.time()),
        scrollTrigger: { trigger: scene, start: 'top top', end: ctx.conditions.phone ? '+=150%' : '+=210%', pin: '.scene-pin', scrub: .6, anticipatePin: 1 } });
      tl.to(lines, { strokeDashoffset: 0, duration: .7, stagger: { amount: 1.2 } }, 0)
        .to(dims, { opacity: 1, duration: .3, stagger: .06 }, .9);
      fills.forEach((f, i) => tl.to(f, { scaleY: 1, duration: FL * .9, ease: 'power1.inOut' }, T0 + i * FL));
      tl.to(rect, { attr: { y: 148, height: 492 }, duration: 1, ease: 'power2.inOut' }, T0 + 6 * FL + .3)
        .to(linesG, { opacity: .35, duration: .8 }, T0 + 6 * FL + .5)
        .to(cap, { opacity: 1, duration: .3 }, T0 + 6 * FL + 1.2)
        .to({}, { duration: .9 });
      state(0);
      return () => {};
    });
    ST.refresh();
  };
  (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(build);
  addEventListener('load', () => ST.refresh());
})();
