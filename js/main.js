/* Portfólio · Bernardo Finkler — animações em JavaScript puro, sem bibliotecas. */
{
  const d = document, html = d.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = d) => r.querySelector(s);
  const $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* Dentro de um iframe (pré-visualização), links abrem no próprio quadro. */
  let framed = false;
  try { framed = window.self !== window.top } catch (e) { framed = true }
  if (framed) $$('a[target]').forEach(a => a.removeAttribute('target'));

  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- carregamento (uma vez por sessão) ---------- */
  const loader = $('#loader');
  let seen = false;
  try { seen = sessionStorage.getItem('bf-intro') === '1'; sessionStorage.setItem('bf-intro', '1') } catch (e) {}
  const ready = () => {
    html.classList.remove('is-loading');
    html.classList.add('is-ready');
    setTimeout(() => loader && loader.remove(), 1300);
  };
  if (!loader || reduce || seen) {
    if (loader) loader.remove();
    requestAnimationFrame(() => requestAnimationFrame(ready));
  } else {
    html.classList.add('is-loading');
    const cnt = $('#loaderCount'), bar = $('#loaderBar'), t0 = performance.now();
    let loaded = d.readyState === 'complete';
    addEventListener('load', () => { loaded = true });
    const step = now => {
      const t = now - t0;
      let p = 1 - Math.pow(1 - Math.min(1, t / 1150), 3);
      if (p >= 1 && !loaded && t < 2600) p = .99;
      cnt.textContent = Math.round(p * 100);
      bar.style.transform = `scaleX(${p})`;
      if (p < 1) requestAnimationFrame(step); else setTimeout(ready, 160);
    };
    requestAnimationFrame(step);
  }

  /* ---------- texto que acende palavra por palavra ---------- */
  const scrubs = $$('[data-scrub]').map(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, i) => {
      const s = d.createElement('span');
      s.className = 'w';
      s.textContent = w;
      el.append(s);
      if (i < words.length - 1) el.append(' ');
    });
    return { el, ws: $$('.w', el), n: -1 };
  });

  /* ---------- contadores ---------- */
  const fmt = (v, dec) => v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const count = el => {
    const to = parseFloat(el.dataset.count), dec = +(el.dataset.decimals || 0);
    const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = pre + fmt(to, dec) + suf; return }
    const t0 = performance.now(), D = 1700;
    const f = now => {
      const p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 4);
      el.textContent = pre + fmt(to * e, dec) + suf;
      if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  };

  /* ---------- revelar ao entrar na tela ---------- */
  const groups = new Map();
  $$('[data-reveal], .sec-head, [data-count]').forEach(el => {
    /* Elementos recortados (clip-path ou máscara da linha) não "aparecem" para o
       IntersectionObserver; observamos o pai deles. */
    const r = el.dataset.reveal;
    const target = (r === 'up' && el.parentElement.classList.contains('line')) || r === 'clip' || r === 'sign' ? el.parentElement : el;
    if (!groups.has(target)) groups.set(target, []);
    groups.get(target).push(el);
  });
  const show = els => els.forEach(el => {
    el.classList.add('is-in');
    if (el.dataset.count !== undefined) count(el);
  });
  if (reduce || !('IntersectionObserver' in window)) {
    groups.forEach(show);
  } else {
    const revealIO = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      show(groups.get(e.target) || []);
      revealIO.unobserve(e.target);
    }), { rootMargin: '0px 0px -10% 0px', threshold: 0.01 });
    groups.forEach((_, t) => revealIO.observe(t));
  }

  /* ---------- menu (celular) ---------- */
  const nav = $('#nav'), menu = $('#menu'), menuBtn = $('#menuBtn');
  let menuOpen = false;
  $$('nav a', menu).forEach((a, i) => a.style.setProperty('--i', i));
  const setMenu = open => {
    menuOpen = open;
    menu.classList.toggle('is-open', open);
    menu.inert = !open;
    menu.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    $('span', menuBtn).textContent = open ? 'Fechar' : 'Menu';
    html.classList.toggle('menu-open', open);
    if (open) nav.classList.remove('is-hidden');
  };
  menuBtn.addEventListener('click', () => setMenu(!menuOpen));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false) });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) { setMenu(false); menuBtn.focus() } });

  /* ---------- link ativo na navegação ---------- */
  const navLinks = $$('.nav__links a');
  if ('IntersectionObserver' in window) {
    const secIO = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => secIO.observe(s));
  }

  /* ---------- DadoCerto: telas que trocam conforme a história ---------- */
  const steps = $$('.step'), shots = $$('.shot'), dots = $$('.dc__dots i');
  const setStep = i => {
    steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
    shots.forEach((s, k) => s.classList.toggle('is-on', k === i));
    dots.forEach((s, k) => s.classList.toggle('is-on', k === i));
  };
  if ('IntersectionObserver' in window) {
    const stepIO = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) setStep(+e.target.dataset.step);
    }), { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(s => stepIO.observe(s));
  }

  /* ---------- fotos coloridas no toque (sem mouse) ---------- */
  if (!fine && 'IntersectionObserver' in window) {
    const colorIO = new IntersectionObserver(entries => entries.forEach(e => {
      e.target.classList.toggle('is-color', e.isIntersecting);
    }), { rootMargin: '-30% 0px -30% 0px' });
    $$('.photo, .badge-card, .ev__photos').forEach(el => colorIO.observe(el));
  }

  /* ---------- hackathons: rolagem horizontal ---------- */
  const hack = $('#hackathons'), track = $('#hackTrack');
  const wide = matchMedia('(min-width: 1024px)');
  let hackDist = 0;
  const setupH = () => {
    const on = wide.matches && !reduce;
    hack.classList.toggle('is-h', on);
    if (!on) { hack.style.height = ''; track.style.transform = ''; hackDist = 0; return }
    const last = track.lastElementChild;
    const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    hackDist = Math.max(0, last.offsetLeft + last.offsetWidth + pad - innerWidth);
    hack.style.height = (hackDist + innerHeight) + 'px';
  };

  /* ---------- parallax, progresso e barra ---------- */
  const moving = new Set();
  const movers = $$('[data-speed], [data-drift]');
  if (!reduce && 'IntersectionObserver' in window) {
    const parIO = new IntersectionObserver(entries => entries.forEach(e => {
      e.isIntersecting ? moving.add(e.target) : moving.delete(e.target);
    }), { rootMargin: '25% 0px' });
    movers.forEach(el => parIO.observe(el));
  }
  const progress = $('#progress'), tl = $('#timeline'), tlFill = $('#tlFill');
  let lastY = scrollY;
  const update = () => {
    const y = scrollY, H = innerHeight, max = html.scrollHeight - H;
    progress.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1) : 0})`;
    nav.classList.toggle('is-scrolled', y > 40);
    if (!menuOpen) {
      if (y > lastY + 4 && y > H * .7) nav.classList.add('is-hidden');
      else if (y < lastY - 4 || y < H * .7) nav.classList.remove('is-hidden');
    }
    lastY = y;

    moving.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      const c = r.top + r.height / 2 - H / 2;
      if (el.dataset.drift !== undefined) el.style.translate = `${(c * parseFloat(el.dataset.drift)).toFixed(1)}px 0`;
      else el.style.translate = `0 ${(c * parseFloat(el.dataset.speed)).toFixed(1)}px`;
    });

    scrubs.forEach(s => {
      const r = s.el.getBoundingClientRect();
      const p = reduce ? 1 : clamp((H * .88 - r.top) / (r.height + H * .38), 0, 1);
      const n = Math.round(p * s.ws.length * 1.08);
      if (n !== s.n) { s.ws.forEach((w, i) => w.classList.toggle('on', i < n)); s.n = n }
    });

    if (tl && tlFill) {
      const r = tl.getBoundingClientRect();
      tlFill.style.transform = `scaleY(${clamp((H * .6 - r.top) / r.height, 0, 1)})`;
    }

    if (hackDist) {
      const r = hack.getBoundingClientRect();
      const p = clamp(-r.top / (hack.offsetHeight - H), 0, 1);
      track.style.transform = `translate3d(${(-p * hackDist).toFixed(1)}px,0,0)`;
    }
  };
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { update(); ticking = false });
  }, { passive: true });

  /* ---------- faixas que reagem à velocidade da rolagem ---------- */
  const rows = $$('[data-marquee]').map(row => {
    const t = $('.marquee__track', row);
    row.append(t.cloneNode(true), t.cloneNode(true));
    return { row, dir: +row.dataset.marquee, x: 0, w: 0, tracks: $$('.marquee__track', row) };
  });
  let marqueeOn = true, mv = 0, my = scrollY, sign = 1;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => { marqueeOn = es[0].isIntersecting }).observe($('.marquee'));
  }
  const marquee = () => {
    const v = scrollY - my;
    my = scrollY;
    mv += (v - mv) * .12;
    if (Math.abs(mv) > 1) sign = mv > 0 ? 1 : -1;
    if (marqueeOn) rows.forEach(r => {
      if (!r.w) r.w = r.tracks[0].offsetWidth;
      if (!r.w) return;
      r.x -= (0.7 + Math.min(Math.abs(mv) * .35, 14)) * r.dir * sign;
      if (r.x <= -r.w) r.x += r.w;
      if (r.x > 0) r.x -= r.w;
      const skew = clamp(-mv * .18, -7, 7).toFixed(2);
      r.tracks.forEach(t => { t.style.transform = `translate3d(${r.x.toFixed(1)}px,0,0) skewX(${skew}deg)` });
    });
    requestAnimationFrame(marquee);
  };
  if (!reduce) requestAnimationFrame(marquee);

  /* ---------- luz que segue o mouse ---------- */
  $$('.hero, .contato').forEach(sec => {
    const target = sec.classList.contains('contato') ? $('.contato__glow', sec) : sec;
    sec.addEventListener('pointermove', e => {
      const r = sec.getBoundingClientRect();
      target.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      target.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- cursor e botões magnéticos ---------- */
  if (fine && !reduce) {
    html.classList.add('has-cursor');
    const cur = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring'), label = $('em', ring);
    let mx = -100, mY = -100, rx = -100, ry = -100;
    addEventListener('pointermove', e => {
      mx = e.clientX; mY = e.clientY;
      dot.style.transform = `translate3d(${mx}px,${mY}px,0)`;
      cur.classList.remove('is-hidden');
    }, { passive: true });
    const follow = () => {
      rx += (mx - rx) * .18; ry += (mY - ry) * .18;
      ring.style.transform = `translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0)`;
      requestAnimationFrame(follow);
    };
    requestAnimationFrame(follow);
    d.addEventListener('pointerover', e => {
      const t = e.target.closest('[data-cursor], a, button');
      const lab = t && t.dataset.cursor;
      cur.classList.toggle('is-label', !!lab);
      cur.classList.toggle('is-link', !!t && !lab);
      if (lab) label.textContent = lab;
    });
    html.addEventListener('pointerleave', () => cur.classList.add('is-hidden'));

    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.translate = `${((e.clientX - r.left - r.width / 2) * .22).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .32).toFixed(1)}px`;
      });
      b.addEventListener('pointerleave', () => { b.style.translate = '' });
    });
  }

  /* ---------- copiar e-mail ---------- */
  const copy = $('#copyMail');
  if (copy) copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.mail);
      copy.textContent = 'Copiado ✓';
      copy.classList.add('is-done');
    } catch (e) {
      copy.textContent = 'Selecione o e-mail acima';
    }
    setTimeout(() => { copy.textContent = 'Copiar e-mail'; copy.classList.remove('is-done') }, 2400);
  });

  /* ---------- medidas ---------- */
  let rt;
  const measure = () => { rows.forEach(r => { r.w = 0 }); setupH(); update() };
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(measure, 150) });
  if (wide.addEventListener) wide.addEventListener('change', measure);
  addEventListener('load', measure);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(measure);
  measure();
}
