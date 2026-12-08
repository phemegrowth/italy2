/* Ristrutturazioni Cafariello: header, menu, reveals, count-up, "Strato dopo strato" scene, one-contact diagram, wall explorer, colours, forms. */
(() => {
  const d = document;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const KEY = 'cafariello-form';
  const MAIL = 'cafarielloa@gmail.com';

  $$('[data-year]').forEach(n => n.textContent = new Date().getFullYear());

  // header shrink + phone call bar (one passive listener, one rAF)
  const hd = $('.site-header'), bar = $('.callbar');
  let tick = false;
  const onScroll = () => {
    tick = false; const y = scrollY;
    hd && hd.classList.toggle('scrolled', y > 12);
    bar && bar.classList.toggle('show', y > innerHeight * 0.5);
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
  matchMedia('(min-width: 1101px)').addEventListener('change', e => e.matches && setMenu(false));

  // reveals
  const rv = $$('.sec-head, .svc-list li, .rev, .mini, .svc, .faq-list details, .ct-info, .contact .form, .ph, .prose > p, .ticks li, .values > div, .fasi li, .xp, .cg-art, .pr-wrap, .big-quote, .cta-in, .diag-wrap')
    .filter(n => !n.closest('.hero, .phero, .scene'));
  rv.forEach(n => { n.classList.add('rv'); const i = n.parentElement ? [...n.parentElement.children].indexOf(n) : 0; n.style.setProperty('--rd', Math.min(i, 5) * 0.06 + 's'); });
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
      const n = en.target, to = +n.dataset.count, t0 = performance.now(), dur = 1200;
      const step = t => { const p = Math.min(1, (t - t0) / dur); n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
      n.textContent = '0'; requestAnimationFrame(step);
    }), { threshold: 0.6 });
    counts.forEach(n => cio.observe(n));
  }

  // ---------------------------------------------------------------- signature scene
  const sc = $('.scene');
  if (sc && !RM && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    sc.classList.add('live');
    const svg = $('.iso', sc), q = s => $$(s, svg);
    const lis = $$('.steps li', sc), caps = $$('.cap', sc), cnt = $('.scene-count b', sc);
    const N = caps.length;
    const setStep = k => {
      lis.forEach((li, i) => { li.classList.toggle('on', i <= k); li.classList.toggle('now', i === k); });
      caps.forEach((c, i) => c.classList.toggle('on', i === k));
      if (cnt) cnt.textContent = String(k + 1).padStart(2, '0');
    };
    // start state (the markup is the finished room)
    gsap.set(q('.s-old'), { opacity: 1 });
    gsap.set(q('.s-meas, .s-debris, .s-ceil, .s-led, .s-boardpaint, .s-planks, .s-fin, .s-key'), { opacity: 0 });
    gsap.set(q('.s-roller'), { opacity: 0, x: 0, y: 0 });
    gsap.set(q('.s-imp path'), { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(q('.s-studs line, .s-ins polygon'), { scaleY: 0, transformOrigin: '50% 100%' });
    gsap.set(q('.s-ceilgrid line'), { opacity: 0 });
    gsap.set(q('.s-boards polygon'), { opacity: 0, x: -26, y: 14 });
    gsap.set(q('.pc-rect'), { attr: { width: 330 } });
    setStep(0);

    const tl = gsap.timeline({ defaults: { ease: 'none' } });
    tl.to(q('.s-meas'), { opacity: 1, duration: .3 }, .1)
      .to(q('.s-meas'), { opacity: 0, duration: .2 }, 1.0)
      .to(q('.s-tiles polygon'), { y: 90, opacity: 0, duration: .45, stagger: { each: .015, from: 'random' }, ease: 'power2.in' }, 1.05)
      .to(q('.s-strips polygon'), { y: 50, opacity: 0, duration: .4, stagger: .03, ease: 'power2.in' }, 1.15)
      .to(q('.s-debris'), { opacity: 1, duration: .15 }, 1.3)
      .to(q('.s-debris'), { opacity: 0, y: 10, duration: .2 }, 1.85)
      .to(q('.s-imp path'), { strokeDashoffset: 0, duration: .7, stagger: .12 }, 2.05)
      .to(q('.s-studs line'), { scaleY: 1, duration: .35, stagger: .05 }, 3.05)
      .to(q('.s-ceilgrid line'), { opacity: 1, duration: .1, stagger: .02 }, 3.4)
      .to(q('.s-ins polygon'), { scaleY: 1, duration: .35, stagger: .06, ease: 'power1.out' }, 4.05)
      .to(q('.s-boards polygon'), { opacity: 1, x: 0, y: 0, duration: .3, stagger: .12, ease: 'power2.out' }, 5.05)
      .to(q('.s-ceil'), { opacity: 1, duration: .35 }, 6.05)
      .to(q('.s-led'), { opacity: 1, duration: .3 }, 6.45)
      .to(q('.s-roller'), { opacity: 1, duration: .1 }, 7.0)
      .to(q('.pc-rect'), { attr: { width: 621 }, duration: .7 }, 7.1)
      .to(q('.s-roller'), { x: 291, y: 168, duration: .7 }, 7.1)
      .to(q('.s-boardpaint'), { opacity: 1, duration: .6 }, 7.1)
      .to(q('.pc-rect'), { attr: { width: 700 }, duration: .05 }, 7.8)
      .to(q('.s-roller'), { opacity: 0, duration: .1 }, 7.82)
      .to(q('.s-planks'), { opacity: 1, duration: .3 }, 8.0)
      .to(q('.s-fin'), { opacity: 1, duration: .35 }, 8.1)
      .to(q('.s-key'), { opacity: 1, duration: .25 }, 8.4)
      .to({}, { duration: .5 }, 8.65);
    const total = tl.duration();
    const mobile = matchMedia('(max-width: 860px)').matches;
    ScrollTrigger.create({
      trigger: sc, pin: $('.scene-pin', sc), start: 'top top', end: '+=' + (mobile ? 420 : 680) + '%', scrub: .6, animation: tl, anticipatePin: 1,
      onUpdate: self => setStep(Math.min(N - 1, Math.floor(self.progress * total))),
      onToggle: self => d.body.classList.toggle('in-scene', self.isActive)
    });
    addEventListener('load', () => ScrollTrigger.refresh());
  } else if (sc) {
    $$('.steps li', sc).forEach(li => li.classList.add('on'));
  }

  // ---------------------------------------------------------------- one contact diagram
  $$('.one').forEach(one => {
    const dg = $('[data-diag]', one), btns = $$('.toggle button', one), notes = $$('[data-note]', one);
    const set = v => { dg.dataset.v = v; btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); notes.forEach(n => n.hidden = n.dataset.note !== v); };
    btns.forEach(b => b.addEventListener('click', () => { auto = false; set(b.dataset.v); }));
    let auto = true;
    if (!RM && 'IntersectionObserver' in window) {
      set('senza');
      const o = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; o.disconnect(); setTimeout(() => auto && set('con'), 1600); }, { threshold: .5 });
      o.observe(dg);
    }
  });

  // ---------------------------------------------------------------- wall explorer
  const xp = $('.xp');
  if (xp) {
    $$('.ly-g', xp).forEach(g => g.style.setProperty('--i', g.dataset.i));
    const cta = $('[data-xp-cta]', xp);
    $$('[data-sol]', xp).forEach(b => b.addEventListener('click', () => {
      $$('[data-sol]', xp).forEach(x => x.setAttribute('aria-pressed', x === b));
      $$('.xp-panel', xp).forEach(p => p.hidden = p.dataset.panel !== b.dataset.sol);
      if (cta) cta.href = 'preventivo.html?lavoro=cartongesso&soluzione=' + b.dataset.sol;
    }));
    $$('[data-lastra]', xp).forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.lastra;
      $$('[data-lastra]', xp).forEach(x => x.setAttribute('aria-pressed', x === b));
      $$('.ly-board', xp).forEach(r => r.setAttribute('class', 'ly ly-board lastra-' + k));
      $$('.xp-note', xp).forEach(n => n.hidden = n.dataset.note !== k);
    }));
  }

  // colour try-out
  const pr = $('.pr-wrap');
  if (pr) $$('.sw').forEach(b => b.addEventListener('click', () => {
    $$('.sw').forEach(x => x.setAttribute('aria-pressed', x === b));
    pr.style.setProperty('--wall', b.dataset.c);
  }));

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

  // preventivo: preset from URL + live summary
  const pv = $('form.pv');
  if (pv) {
    const map = { cartongesso: 'Lavori in cartongesso', imbiancatura: 'Imbiancatura e decorazioni', ristrutturazione: 'Ristrutturazione completa', isolamento: 'Isolamento termico e acustico' };
    const sol = { parete: 'parete divisoria', controparete: 'controparete isolante', controsoffitto: 'controsoffitto con LED', bagno: 'parete per bagno e cucina' };
    const u = new URLSearchParams(location.search), l = map[u.get('lavoro')];
    if (l) $$('input[name=lavoro]', pv).forEach(i => { if (i.value === l) i.checked = true; });
    if (sol[u.get('soluzione')]) { const m = $('textarea[name=message]', pv); m.value = 'Mi interessa una ' + sol[u.get('soluzione')] + ' in cartongesso.'; }
    const sum = $('[data-sum]'), ck = '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12.5 4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const draw = () => {
      const lav = $$('input[name=lavoro]:checked', pv).map(i => i.value);
      const one = n => { const i = $('input[name=' + n + ']:checked', pv); return i ? i.value : ''; };
      const z = $('input[name=zona]', pv).value.trim();
      const rows = [...lav, one('immobile'), z, one('quando') && 'Inizio: ' + one('quando').toLowerCase(), one('lingua') && 'Lingua: ' + one('lingua')].filter(Boolean);
      sum.innerHTML = rows.length ? rows.map(r => '<li>' + ck + esc(r) + '</li>').join('') : '<li class="dim">Scegli il lavoro per iniziare.</li>';
    };
    pv.addEventListener('input', draw); pv.addEventListener('change', draw); draw();
  }

  // thanks page
  if (d.body.dataset.page === 'thanks') {
    let s = null; try { s = JSON.parse(sessionStorage.getItem(KEY)); } catch (_) {}
    if (s && s.data) {
      const L = { name: 'Nome', phone: 'Telefono', email: 'Email', lavoro: 'Lavoro', immobile: 'Immobile', zona: 'Zona', quando: 'Inizio', lingua: 'Lingua', message: 'Messaggio' };
      const body = Object.keys(s.data).map(k => (L[k] || k) + ': ' + s.data[k]).join('\n');
      const nm = $('[data-name]'); if (nm && s.data.name) nm.textContent = ', ' + s.data.name.split(' ')[0];
      const pre = $('.summary'); if (pre) { pre.textContent = body; pre.hidden = false; }
      const subj = 'Richiesta sopralluogo dal sito' + (s.data.name ? ' - ' + s.data.name : '');
      $('[data-mail]').href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
    }
  }
})();
