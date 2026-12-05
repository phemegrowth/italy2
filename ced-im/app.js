/* CED-IM preview: header, menu, hero deck, reveals, filters, map scene, steps line, before/after, gallery, forms. */
(() => {
  const d = document, root = d.documentElement;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];

  // year
  $$('[data-year]').forEach(n => n.textContent = new Date().getFullYear());

  // header shrink + phone call bar
  const hd = $('.site-header'), bar = $('.callbar');
  const onScroll = () => {
    const y = scrollY;
    hd && hd.classList.toggle('scrolled', y > 12);
    bar && bar.classList.toggle('show', y > innerHeight * 0.7);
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
  const rvSel = '.sec-head, .card, .sold-strip li, .about-copy, .tm, .contact-info, .contact .form, .tools li, .prose, .story-img, .keyfacts, .dati, .cta-grid > *, .ph-grid > .form, .proof-row > div, .stg-copy, .ba, .sell-side';
  const rv = $$(rvSel).filter(n => !n.closest('.hero'));
  rv.forEach((n, i) => { n.classList.add('rv'); const sib = n.parentElement ? [...n.parentElement.children].indexOf(n) : 0; n.style.setProperty('--rd', Math.min(sib, 5) * 0.08 + 's'); });
  if (RM || !('IntersectionObserver' in window)) rv.forEach(n => n.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(n => n.getBoundingClientRect().top < innerHeight ? n.classList.add('in') : io.observe(n));
  }

  // count-up (quantities only)
  const counts = $$('[data-count]');
  if (!RM && counts.length && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return; cio.unobserve(en.target);
      const n = en.target, to = +n.dataset.count, t0 = performance.now(), dur = 1400;
      const tick = t => { const p = Math.min(1, (t - t0) / dur); n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
      n.textContent = '0'; requestAnimationFrame(tick);
    }), { threshold: 0.6 });
    counts.forEach(n => cio.observe(n));
  }

  // hero deck
  const deck = $('.deck');
  if (deck) {
    const cards = $$('.dcard', deck), N = cards.length, cnt = $('.deck-count b');
    let top = 0, timer = null;
    const paint = () => cards.forEach((c, i) => {
      const dd = (i - top + N) % N; c.style.setProperty('--d', dd); c.classList.toggle('top', dd === 0); c.tabIndex = dd === 0 ? 0 : -1;
      c.setAttribute('aria-hidden', dd === 0 ? 'false' : 'true');
    });
    const next = () => {
      const cur = cards[top];
      if (!RM) { cur.classList.add('gone'); setTimeout(() => { cur.classList.remove('gone'); }, 700); }
      top = (top + 1) % N; paint(); if (cnt) cnt.textContent = String(top + 1).padStart(2, '0');
      // load the full image of the new top card lazily
    };
    cards.forEach(c => c.addEventListener('animationend', () => { c.style.animation = 'none'; }, { once: true }));
    paint();
    const start = () => { if (!RM && !timer) timer = setInterval(next, 4200); };
    const stop = () => { clearInterval(timer); timer = null; };
    $('.deck-next') && $('.deck-next').addEventListener('click', () => { stop(); next(); start(); });
    deck.addEventListener('pointerenter', stop); deck.addEventListener('pointerleave', start);
    d.addEventListener('visibilitychange', () => d.hidden ? stop() : start());
    setTimeout(start, 2200);
  }

  // hero quick search
  const qs = $('.qsearch');
  if (qs) { const go = $('.qs-go', qs); const upd = () => { const c = qs.querySelector('input[name="c"]:checked').value, co = qs.querySelector('select').value; go.href = 'immobili.html?c=' + c + (co ? '&comune=' + encodeURIComponent(co) : ''); }; qs.addEventListener('change', upd); upd(); }

  // filter chips (home)
  const fg = $('[data-filter-grid]');
  if (fg) $$('.chip').forEach(ch => ch.addEventListener('click', () => {
    $$('.chip').forEach(c => { c.classList.toggle('on', c === ch); c.setAttribute('aria-pressed', c === ch); });
    const f = ch.dataset.f;
    $$('.card', fg).forEach(c => c.classList.toggle('out', f !== 'all' && c.dataset.cat !== f));
  }));

  // listing filters (immobili.html)
  const list = $('[data-list]');
  if (list) {
    const form = $('.filters'), F = n => form.querySelector('[name="' + n + '"]'), all = $$('.card', list), empty = $('.empty'), num = $('[data-n]');
    const q = new URLSearchParams(location.search);
    if (q.get('comune')) F('comune').value = q.get('comune');
    if (q.get('c') === 'affitto') form.querySelector('input[value="affitto"]').checked = true;
    const apply = () => {
      const c = form.querySelector('input[name="c"]:checked').value, co = F('comune').value, cat = F('cat').value, max = +F('max').value || 0, sort = F('sort').value;
      let shown = all.filter(x => x.dataset.contratto === c && (!co || x.dataset.comune === co) && (!cat || x.dataset.cat === cat) && (!max || (+x.dataset.prezzo && +x.dataset.prezzo <= max)));
      all.forEach(x => x.classList.add('out'));
      if (sort) shown.sort((a, b) => { const pa = +a.dataset.prezzo || 9e9, pb = +b.dataset.prezzo || 9e9; return sort === 'asc' ? pa - pb : pb - pa; });
      else shown.sort((a, b) => all.indexOf(a) - all.indexOf(b));
      shown.forEach(x => { x.classList.remove('out'); x.classList.add('in'); list.appendChild(x); });
      num.textContent = shown.length; empty.hidden = shown.length > 0;
    };
    form.addEventListener('change', apply); apply();
  }

  // before / after
  $$('.ba').forEach(ba => {
    const r = $('.ba-range', ba), set = v => { ba.style.setProperty('--p', v + '%'); r.value = v; };
    r.addEventListener('input', () => set(r.value));
    const sec = ba.closest('section');
    $$('.stg-tabs button', sec).forEach(b => b.addEventListener('click', () => {
      $$('.stg-tabs button', sec).forEach(x => x.setAttribute('aria-selected', x === b));
      $('.ba-after', ba).src = b.dataset.a; $('.ba-before img', ba).src = b.dataset.b;
      const room = b.textContent.trim().toLowerCase();
      $('.ba-after', ba).alt = (room === 'camera' ? 'Camera' : 'Soggiorno') + ' arredato con home staging virtuale';
      $('.ba-before img', ba).alt = (room === 'camera' ? 'La stessa camera' : 'Lo stesso soggiorno') + ' vuoto';
    }));
    if (!RM && 'IntersectionObserver' in window) {
      const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { o.disconnect(); const t0 = performance.now(); const tick = t => { const p = Math.min(1, (t - t0) / 1600); const e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; set(Math.round(96 - e * 54)); if (p < 1) requestAnimationFrame(tick); }; set(96); requestAnimationFrame(tick); } }, { threshold: 0.5 });
      o.observe(ba);
    }
  });

  // sold strip drag (desktop mouse)
  $$('.sold-strip').forEach(s => {
    let down = false, x0 = 0, s0 = 0, moved = false;
    s.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = s.scrollLeft; s.classList.add('drag'); });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 3) moved = true; s.scrollLeft = s0 - dx; });
    addEventListener('pointerup', () => { if (!down) return; down = false; s.classList.remove('drag'); });
  });

  // gallery (detail pages)
  const tr = $('.g-track');
  if (tr) {
    const th = $$('.g-th'), cnt = $('.g-count b'), slides = $$('.g-slide', tr);
    const mark = k => { th.forEach((t, i) => t.classList.toggle('on', i === k)); if (cnt) cnt.textContent = k + 1; };
    th.forEach((t, k) => t.addEventListener('click', () => tr.scrollTo({ left: slides[k].offsetLeft - tr.offsetLeft, behavior: RM ? 'auto' : 'smooth' })));
    let raf = 0; tr.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => mark(Math.round(tr.scrollLeft / tr.clientWidth))); }, { passive: true });
    tr.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); tr.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * tr.clientWidth, behavior: 'smooth' }); } });
  }

  // forms: validate, then thanks page (GitHub Pages has no form backend; the real site connects to the agency email)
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
      try { sessionStorage.setItem('cedim-form', JSON.stringify({ form: f.getAttribute('name'), data })); } catch (_) {}
      location.href = 'thanks.html';
    });
    $$('input, select, textarea', f).forEach(i => i.addEventListener('input', () => { const w = i.closest('.invalid'); w && w.classList.remove('invalid'); }));
  });

  // thanks page
  if (d.body.dataset.page === 'thanks') {
    let s = null; try { s = JSON.parse(sessionStorage.getItem('cedim-form')); } catch (_) {}
    if (s && s.data) {
      const nm = (s.data.name || '').split(' ')[0]; if (nm) $('[data-name]').textContent = ', ' + nm;
      const labels = { name: 'Nome', phone: 'Telefono', email: 'Email', message: 'Messaggio', richiesta: 'Interesse', immobile: 'Immobile', tipologia: 'Tipologia', comune: 'Comune', mq: 'Superficie m²', stato: 'Stato', obiettivo: 'Obiettivo', tempi: 'Tempi', contratto: 'Vuole' };
      const body = Object.entries(s.data).map(([k, v]) => (labels[k] || k) + ': ' + v).join('\n');
      const subj = { 'visita-ced-im': 'Richiesta di visita', 'valutazione-ced-im': 'Richiesta di valutazione', 'cerco-ced-im': 'Ricerca immobile' }[s.form] || 'Richiesta dal sito';
      $('[data-mail]').href = 'mailto:cedims1985@gmail.com?subject=' + encodeURIComponent(subj + (s.data.immobile ? ': ' + s.data.immobile : '')) + '&body=' + encodeURIComponent(body);
    }
  }

  // GSAP: map scene + steps line
  const G = window.gsap, ST = window.ScrollTrigger;
  const scene = $('.scene');
  const pins = scene ? $$('.pin', scene).sort((a, b) => a.dataset.i - b.dataset.i) : [];
  const lis = scene ? $$('.towns li', scene) : [];
  const litTown = name => { const li = lis.find(l => l.dataset.t === name); li && li.classList.add('lit'); };
  const finalMap = () => { pins.forEach(p => litTown(p.textContent)); };
  const stepsSet = p => { const l = $('.steps-line span'); if (!l) return; l.style.setProperty('--prog', p); $$('.step').forEach((s, i, a) => s.classList.toggle('lit', p >= (i + 0.2) / a.length)); };

  if (!G || !ST || RM) { finalMap(); stepsSet(1); return; }
  G.registerPlugin(ST);
  ST.config({ ignoreMobileResize: true });
  const build = () => {
    if (scene) {
      const rings = $$('.ring', scene), rl = $$('.ring-l', scene), spokes = $$('.spoke', scene);
      G.set(rings, { opacity: 0, scale: .6, transformOrigin: 'center', transformBox: 'fill-box' });
      G.set(rl, { opacity: 0 });
      G.set(spokes, { strokeDasharray: 1, strokeDashoffset: 1 });
      pins.forEach(p => { G.set($('circle', p), { scale: 0, transformOrigin: 'center', transformBox: 'fill-box' }); G.set($('text', p), { opacity: 0, y: 6 }); });
      const mm = G.matchMedia();
      mm.add({ phone: '(max-width: 700px)', desk: '(min-width: 701px)' }, ctx => {
        const tl = G.timeline({ scrollTrigger: { trigger: scene, start: 'top top', end: ctx.conditions.phone ? '+=120%' : '+=170%', pin: '.scene-pin', scrub: 0.6, anticipatePin: 1 } });
        tl.to(rings, { opacity: 1, scale: 1, duration: .6, stagger: .15, ease: 'power2.out' })
          .to(rl, { opacity: 1, duration: .3, stagger: .1 }, '<.2');
        pins.forEach((p, i) => {
          const at = .5 + i * .22;
          const sp = $('.spoke', p);
          if (sp) tl.to(sp, { strokeDashoffset: 0, duration: .3, ease: 'none' }, at);
          tl.to($('circle', p), { scale: 1, duration: .25, ease: 'back.out(3)' }, at + .18)
            .to($('text', p), { opacity: 1, y: 0, duration: .2, onStart: () => litTown($('text', p).textContent), onReverseComplete: () => { const li = lis.find(l => l.dataset.t === $('text', p).textContent); li && li.classList.remove('lit'); } }, at + .22);
        });
        tl.to({}, { duration: .8 });
        return () => {};
      });
    }
    const steps = $('.steps');
    if (steps && $('.steps-line')) ST.create({ trigger: steps, start: 'top 70%', end: 'bottom 60%', scrub: true, onUpdate: s => stepsSet(s.progress) });
    ST.refresh();
  };
  (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(build);
  addEventListener('load', () => ST.refresh());
})();
