/* Edil Broker: header, menu, reveals, count-up, hero card, "Il preventivo, riga per riga" scene, money flow, calculator, before/after, timeline, forms. */
(() => {
  const d = document;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const KEY = 'edilbroker-form';
  const MAIL = 'info@edilbroker.com';
  const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const eur = n => fmt(n) + ' €';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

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
  matchMedia('(min-width: 1181px)').addEventListener('change', e => e.matches && setMenu(false));

  // hero: word reveal, then the strike on the quote card
  const hero = $('.hero');
  if (hero) { $$('.h-hero .w', hero).forEach((w, i) => w.style.setProperty('--i', i)); requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('on'))); }
  $$('.phero').forEach(p => requestAnimationFrame(() => requestAnimationFrame(() => p.classList.add('on'))));

  // reveals
  const rv = $$('.sec-head, .vt-list li, .vals li, .vs-col, .flow-wrap, .calc-box, .mt-rail li, .tst, .ba, .faq-list details, .ct-info, .contact .form, .svc, .tl-step, .cmp-scroll, .case-bars, .prose > p, .ticks li, .map-card, .hours, .big-quote, .cta-in, .phero-fig, .band-in')
    .filter(n => !n.closest('.hero, .scene'));
  rv.forEach(n => { n.classList.add('rv'); const i = n.parentElement ? [...n.parentElement.children].indexOf(n) : 0; n.style.setProperty('--rd', Math.min(i, 5) * 0.07 + 's'); });
  if (RM || !('IntersectionObserver' in window)) rv.forEach(n => n.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(n => { if (n.getBoundingClientRect().top < innerHeight) n.classList.add('in'); else io.observe(n); });
  }

  // count-up (sourced numbers only)
  const counts = $$('[data-count]');
  if (!RM && counts.length && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return; cio.unobserve(en.target);
      const n = en.target, to = +n.dataset.count, t0 = performance.now(), dur = 1200;
      const step = t => { const p = Math.min(1, (t - t0) / dur); n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
      n.textContent = '0'; requestAnimationFrame(step);
    }), { threshold: 0.6 });
    counts.forEach(n => cio.observe(n));
  }

  // ---------------------------------------------------------------- signature scene: the quote, line by line
  const scenes = $$('.scene');
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (scenes.length && !RM && hasGsap) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
  }
  const START = 78000, END = 57000;
  const TOT = [[0, 2, START, START], [2, 3, START, 70500], [3, 4, 70500, 61500], [4, 5, 61500, END], [5, 6, END, END]];
  const ST = { ok: 'Verificata', cmp: 'Impresa scelta', mat: 'Materiale scelto', cut: 'Tolta' };
  const setupScene = sc => {
    const rows = $$('.row', sc), stEls = rows.map(r => $('.r-st', r)), strikes = rows.map(r => $('.r-strike', r));
    const scan = $('.doc-scan', sc), tot = $('[data-tot]', sc), old = $('.dt-old', sc), stamp = $('.doc-stamp', sc), tag = $('[data-tag]', sc);
    const bids = $('.bids', sc), bidBars = $$('.bid i', sc), bidW = bidBars.map(b => +b.style.getPropertyValue('--w') || 1), pick = $('.bid.pick', sc), pickLbl = $('.bid.pick b', sc);
    const lis = $$('.sc-steps li', sc), caps = $$('.cap', sc), cnt = $('.sc-count b', sc);
    const N = caps.length, R = rows.length;
    const cutIdx = rows.map((r, i) => r.dataset.k === 'cut' ? i : -1).filter(i => i >= 0);
    let last = { step: -1, tag: '', tot: '' };
    const render = p => {
      const t = p * N;
      // step list + caption
      const step = Math.min(N - 1, Math.floor(t));
      if (step !== last.step) {
        last.step = step;
        lis.forEach((li, i) => { li.classList.toggle('on', i < step); li.classList.toggle('now', i === step); });
        caps.forEach((c, i) => c.classList.toggle('on', i === step));
        if (cnt) cnt.textContent = String(step + 1).padStart(2, '0');
      }
      // scanner sweeps rows during step 2
      const sp = clamp(t - 1);
      const rowH = rows[0].offsetHeight;
      scan.style.opacity = t > 1 && t < 2.02 ? 1 : 0;
      scan.style.transform = `translateY(${sp * (R - 1) * rowH}px)`;
      // row states
      rows.forEach((r, i) => {
        const k = r.dataset.k, el = stEls[i];
        let st = 'none', txt = '';
        const scanned = t > 1 + (i + 0.6) / R;
        if (scanned) {
          if (k === 'ok') { st = 'ok'; txt = ST.ok; }
          else if (k === 'cut') { st = 'rev'; txt = 'Ricarico'; }
          else if (k === 'cmp') { st = 'rev'; txt = 'Da confrontare'; }
          else if (k === 'mat') { st = 'rev'; txt = 'Da rivedere'; }
        }
        let s = 0;
        if (k === 'cut') { const j = cutIdx.indexOf(i); s = clamp((t - 2.1 - j * 0.35) / 0.35); if (s >= 1) { st = 'cut'; txt = ST.cut; } }
        if (k === 'cmp' && t > 3.75) { st = 'cmp'; txt = ST.cmp; }
        if (k === 'mat' && t > 4.45) { st = 'mat'; txt = ST.mat; }
        if (el.dataset.st !== st) el.dataset.st = st;
        if (txt && el.textContent !== txt) el.textContent = txt;
        if (strikes[i]) strikes[i].style.setProperty('--s', s.toFixed(3));
        r.style.opacity = k === 'cut' ? (1 - 0.45 * s).toFixed(3) : '';
      });
      // total
      let v = START;
      for (const [a, b, from, to] of TOT) if (t >= a) v = from + (to - from) * clamp((t - a) / (b - a));
      const tv = eur(Math.round(v / 100) * 100);
      if (tv !== last.tot) { tot.textContent = tv; last.tot = tv; }
      old.style.opacity = clamp((t - 2.2) / 0.4).toFixed(3);
      // bids panel: in for step 4, out before the stamp
      const bo = clamp((t - 3) / 0.3) * (1 - clamp((t - 4.35) / 0.3));
      bids.style.opacity = bo.toFixed(3);
      bids.style.transform = `translateY(${(1 - clamp((t - 3) / 0.3)) * 24}px)`;
      bidBars.forEach((b, i) => b.style.transform = `scaleX(${(clamp((t - 3.15 - i * 0.12) / 0.35) * bidW[i]).toFixed(3)})`);
      pick.classList.toggle('pick', t > 3.7); pickLbl.textContent = t > 3.7 ? 'Scelta' : '';
      // stamp + tag
      const so = clamp((t - 5.05) / 0.25);
      stamp.style.opacity = so.toFixed(3);
      stamp.style.transform = `rotate(-6deg) scale(${(1.4 - 0.4 * so).toFixed(3)})`;
      const tg = t < 1 ? 'Da analizzare' : t < 5 ? 'In analisi' : 'Contratti diretti';
      if (tg !== last.tag) { tag.textContent = tg; last.tag = tg; }
    };
    return render;
  };
  scenes.forEach(sc => {
    if (RM || !hasGsap) return; // markup is the final state
    sc.classList.add('live');
    const render = setupScene(sc);
    const proxy = { p: 0 };
    render(0);
    const mobile = matchMedia('(max-width: 700px)').matches;
    const tw = gsap.to(proxy, { p: 1, ease: 'none', paused: true, onUpdate: () => render(proxy.p) });
    ScrollTrigger.create({
      trigger: sc, pin: $('.scene-pin', sc), start: 'top top', end: '+=' + (mobile ? 260 : 340) + '%', scrub: .5, animation: tw, anticipatePin: 1,
      onToggle: self => d.body.classList.toggle('in-scene', self.isActive)
    });
  });

  // timeline line on "come funziona"
  const tl = $('[data-tl]');
  if (tl) {
    const steps = $$('.tl-step', tl), line = $('.tl-line i', tl);
    if (RM || !hasGsap) steps.forEach(s => s.classList.add('on'));
    else {
      gsap.registerPlugin(ScrollTrigger);
      line.style.setProperty('--p', 0);
      ScrollTrigger.create({ trigger: tl, start: 'top 60%', end: 'bottom 60%', scrub: true,
        onUpdate: self => line.style.setProperty('--p', self.progress.toFixed(4)) });
      steps.forEach(s => ScrollTrigger.create({ trigger: s, start: 'top 62%', onToggle: self => s.classList.toggle('on', self.progress > 0 || self.isActive), onLeaveBack: () => s.classList.remove('on'), onEnter: () => s.classList.add('on') }));
    }
  }
  if (hasGsap && !RM) { const refresh = () => ScrollTrigger.refresh(); d.fonts && d.fonts.ready.then(refresh); addEventListener('load', refresh); }

  // ---------------------------------------------------------------- money flow toggle
  $$('.flow-sec').forEach(sec => {
    const fw = $('[data-flow]', sec), btns = $$('.toggle button', sec), notes = $$('[data-note]', sec);
    const set = v => { fw.dataset.v = v; btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); notes.forEach(n => n.hidden = n.dataset.note !== v); };
    let auto = true;
    btns.forEach(b => b.addEventListener('click', () => { auto = false; set(b.dataset.v); }));
    if (!RM && 'IntersectionObserver' in window) {
      set('gc');
      const o = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; o.disconnect(); setTimeout(() => auto && set('br'), 2200); }, { threshold: .5 });
      o.observe(fw);
    }
  });

  // ---------------------------------------------------------------- savings calculator (their stated 15-35%)
  $$('[data-calc]').forEach(box => {
    const imp = $('[data-c=imp]', box), impR = $('[data-c=imp-r]', box), mq = $('[data-c=mq]', box);
    const o = k => $('[data-o=' + k + ']', box), cta = $('[data-calc-cta]', box);
    const fill = r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%');
    const parse = s => +String(s).replace(/[^\d]/g, '') || 0;
    const tipo = () => { const i = $('input[name=calc-tipo]:checked', box); return i ? i.value : 'ristrutturazione'; };
    const draw = () => {
      const a = parse(imp.value), m = +mq.value;
      o('mq').textContent = m + ' m²';
      o('lo').textContent = eur(a * 0.15); o('hi').textContent = eur(a * 0.35);
      o('after').textContent = 'da ' + eur(a * 0.65) + ' a ' + eur(a * 0.85);
      o('pm').textContent = m ? fmt(a / m) + ' €/m²' : '';
      fill(impR); fill(mq);
      cta.href = 'consulenza.html?progetto=' + (tipo() === 'nuova' ? 'nuova' : 'analisi') + '&importo=' + a + '&mq=' + m;
    };
    imp.addEventListener('input', () => { const a = parse(imp.value); if (a) impR.value = Math.min(+impR.max, Math.max(+impR.min, a)); draw(); });
    imp.addEventListener('blur', () => { const a = parse(imp.value); imp.value = a ? fmt(a) : ''; });
    impR.addEventListener('input', () => { imp.value = fmt(+impR.value); draw(); });
    mq.addEventListener('input', draw);
    box.addEventListener('change', draw);
    draw();
  });

  // ---------------------------------------------------------------- before / after
  $$('[data-ba-box]').forEach(box => {
    const sec = box.closest('section'), rng = $('input[type=range]', box);
    const after = $('.ba-after', box), before = $('.ba-before img', box);
    const set = v => box.style.setProperty('--x', v + '%');
    rng.addEventListener('input', () => set(rng.value));
    $$('[data-ba]', sec).forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.ba, n = b.textContent;
      $$('[data-ba]', sec).forEach(x => x.setAttribute('aria-pressed', x === b));
      after.src = 'assets/img/' + k + '-dopo.jpg'; after.alt = n + ' dopo la ristrutturazione, visualizzazione';
      before.src = 'assets/img/' + k + '-prima.jpg'; before.alt = n + ' prima della ristrutturazione, visualizzazione';
      rng.value = 50; set(50);
    }));
    // one gentle sweep the first time it is seen
    if (!RM && 'IntersectionObserver' in window) {
      const o = new IntersectionObserver(es => {
        if (!es[0].isIntersecting) return; o.disconnect();
        const t0 = performance.now();
        const go = t => { const p = Math.min(1, (t - t0) / 1600); const v = 50 + Math.sin(p * Math.PI * 2) * 22 * (1 - p); set(v.toFixed(1)); if (p < 1) requestAnimationFrame(go); };
        requestAnimationFrame(go);
      }, { threshold: .6 });
      o.observe(box);
    }
  });

  // ---------------------------------------------------------------- forms
  const validate = scope => {
    let ok = true;
    $$('[required]', scope).forEach(i => {
      const wrap = i.closest('.f, .f-check'); let bad = i.type === 'checkbox' ? !i.checked : !i.value.trim();
      if (!bad && i.type === 'email') bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value.trim());
      if (!bad && i.type === 'tel') bad = i.value.replace(/\D/g, '').length < 6;
      wrap && wrap.classList.toggle('invalid', bad); if (bad) ok = false;
    });
    if (!ok) { const first = $('.invalid input, .invalid textarea', scope); first && first.focus(); }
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
  $$('form.form').forEach(f => {
    $$('input, textarea', f).forEach(i => i.addEventListener('input', () => { const w = i.closest('.invalid'); w && w.classList.remove('invalid'); }));
    f.addEventListener('submit', ev => {
      ev.preventDefault();
      if (!validate(f)) return;
      try { sessionStorage.setItem(KEY, JSON.stringify({ form: f.getAttribute('name'), data: collect(f) })); } catch (_) {}
      location.href = 'thanks.html';
    });
  });

  // consulenza: preset from the calculator + live summary
  const pv = $('form.pv');
  if (pv) {
    const u = new URLSearchParams(location.search);
    const map = { analisi: 'Analisi di un preventivo', ristrutturazione: 'Ristrutturazione', nuova: 'Nuova costruzione' };
    if (map[u.get('progetto')]) $$('input[name=progetto]', pv).forEach(i => { if (i.value === map[u.get('progetto')]) i.checked = true; });
    if (+u.get('importo')) $('input[name=importo]', pv).value = fmt(+u.get('importo'));
    if (+u.get('mq')) $('input[name=mq]', pv).value = u.get('mq');
    const sum = $('[data-sum]'), est = $('[data-est]');
    const ck = '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12.5 4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const draw = () => {
      const one = n => { const i = $('input[name=' + n + ']:checked', pv); return i ? i.value : ''; };
      const val = n => $('input[name=' + n + ']', pv).value.trim();
      const a = +val('importo').replace(/[^\d]/g, '');
      const rows = [one('progetto'), one('immobile'), val('comune'), val('mq') && val('mq') + ' m²', a && 'Preventivo: ' + eur(a), one('quando') && 'Inizio: ' + one('quando').toLowerCase()].filter(Boolean);
      sum.innerHTML = rows.length ? rows.map(r => '<li>' + ck + esc(r) + '</li>').join('') : '<li class="dim">Scegli di cosa si tratta per iniziare.</li>';
      est.hidden = !a;
      if (a) est.textContent = 'Stima indicativa: con la media dei nostri clienti (15%-35%) l’ottimizzazione possibile è tra ' + eur(a * 0.15) + ' e ' + eur(a * 0.35) + '.';
    };
    pv.addEventListener('input', draw); pv.addEventListener('change', draw); draw();
  }

  // thanks page
  if (d.body.dataset.page === 'thanks') {
    let s = null; try { s = JSON.parse(sessionStorage.getItem(KEY)); } catch (_) {}
    if (s && s.data) {
      const L = { name: 'Nome', phone: 'Telefono', email: 'Email', progetto: 'Progetto', immobile: 'Immobile', comune: 'Comune', mq: 'Superficie (m²)', importo: 'Importo preventivo (€)', quando: 'Inizio', message: 'Messaggio' };
      const body = Object.keys(s.data).map(k => (L[k] || k) + ': ' + s.data[k]).join('\n');
      const nm = $('[data-name]'); if (nm && s.data.name) nm.textContent = ', ' + s.data.name.split(' ')[0];
      const pre = $('.summary'); if (pre) { pre.textContent = body; pre.hidden = false; }
      const subj = 'Richiesta consulenza dal sito' + (s.data.name ? ' - ' + s.data.name : '');
      $('[data-mail]').href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
    }
  }
})();
