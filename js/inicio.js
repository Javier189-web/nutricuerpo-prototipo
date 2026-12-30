/* NutriCuerpo · Inicio: la secuencia del punto, los paneles y el frasco */
(() => {
  const { $, $$, quieto, fino } = NC;
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), entre = (v, a, b) => lim((v - a) / (b - a)), suave = t => t * t * (3 - 2 * t);
  const movil = () => innerWidth < 768;

  /* Video de entrada: pausa, frases al ritmo del montaje */
  const vid = $('.entrada__video'), pausa = $('[data-pausa]'), frases = $$('[data-frases] li');
  if (vid) {
    const pon = p => { p ? vid.pause() : vid.play().catch(() => { }); pausa.setAttribute('aria-pressed', p); pausa.setAttribute('aria-label', p ? 'Reproducir video' : 'Pausar video'); };
    let manual = false;
    pausa.addEventListener('click', () => { manual = !vid.paused; pon(manual); });
    if (quieto) { manual = true; vid.removeAttribute('autoplay'); pon(true); }
    new IntersectionObserver(([e]) => { if (!manual) e.isIntersecting ? vid.play().catch(() => { }) : vid.pause(); }).observe(vid);
    let fr = 0; vid.addEventListener('timeupdate', () => { const i = Math.min(frases.length - 1, Math.floor(vid.currentTime / (vid.duration || 14.8) * frases.length)); if (i !== fr) { fr = i; frases.forEach((f, k) => f.classList.toggle('activa', k === i)); } });
  }

  /* Apertura: el punto final del título crece y descubre la sección siguiente */
  const ap = $('[data-apertura]');
  if (ap && !quieto) {
    ap.classList.add('apertura--viva');
    const fijo = $('.apertura__fijo', ap), punto = $('[data-punto]'), dec = $('[data-declaracion]'), h1 = $('.entrada__t'), st = { late: 1 };
    let g = { x: 0, y: 0, r: 12, R: 2000 }, p = 0, listo = false;
    const mide = () => {
      const a = fijo.getBoundingClientRect(), b = punto.getBoundingClientRect(); if (!b.width) return;
      const x = b.left + b.width / 2 - a.left, y = b.top + b.height / 2 - a.top;
      g = { x, y, r: b.width / 2, R: Math.hypot(Math.max(x, a.width - x), Math.max(y, a.height - y)) + 20 };
      dec.style.setProperty('--x', x + 'px'); dec.style.setProperty('--y', y + 'px'); pinta();
    };
    const pinta = () => {
      const t = entre(p, .02, .64), r = listo ? g.r * (t === 0 ? st.late : 1) + (g.R - g.r) * Math.pow(t, 2.6) : 0;
      dec.style.setProperty('--r', r.toFixed(1) + 'px'); dec.style.pointerEvents = t > .9 ? 'auto' : 'none'; dec.inert = t < .9;
    };
    /* el texto de la declaración entra cuando el círculo ya cubre su zona; no queda a medias */
    const tit = $('[data-lineas]', dec); let dentro;
    const arma = () => {
      const s = SplitText.create(tit, { type: 'lines', mask: 'lines', linesClass: 'ln' });
      dentro && dentro.kill();
      dentro = gsap.timeline({ paused: true })
        .fromTo(s.lines, { yPercent: 108 }, { yPercent: 0, duration: .95, stagger: .075 }, 0)
        .fromTo(tit, { fontStretch: '90%' }, { fontStretch: '116%', duration: 1.3 }, 0)
        .fromTo(dec, { '--foto': 0 }, { '--foto': 1, duration: 1.15, ease: 'expo.inOut' }, .05)
        .fromTo($('[data-declara-acc]'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .8 }, .45);
      dentro.progress(p > .5 ? 1 : 0);
    };
    ScrollTrigger.create({
      trigger: ap, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true, onRefresh: mide,
      onUpdate: s => { p = s.progress; p > .004 && toma(); pinta(); if (!dentro) return; if (p > .47 && !dentro.vuelta) { dentro.vuelta = 1; dentro.timeScale(1).play(); } else if (p < .4 && dentro.vuelta) { dentro.vuelta = 0; dentro.timeScale(1.8).reverse(); } }
    });
    /* La entrada corre en CSS. Cuando termina, o si la persona ya empezó a bajar, el círculo de la sección toma el lugar del punto */
    const aire = () => h1.getAnimations({ subtree: true }).filter(a => a.playState !== 'finished');
    function toma() {
      if (listo) return; listo = true; aire().forEach(a => a.finish()); ap.classList.add('apertura--punto'); mide();
      gsap.to(st, { late: 1.13, duration: 1.7, ease: 'sine.inOut', repeat: -1, yoyo: true, onUpdate() { if (p < .02) pinta(); } });
    }
    document.fonts.ready.then(() => { arma(); Promise.allSettled(aire().map(a => a.finished)).then(toma); });
    let an = innerWidth; addEventListener('resize', () => { if (innerWidth === an) return; an = innerWidth; arma(); mide(); });
  }

  /* Tratamientos: el panel activo se abre y su nombre se ensancha */
  const pan = $$('.panel');
  if (pan.length) {
    const act = x => pan.forEach(p => p.classList.toggle('activo', p === x)); act(pan[0]);
    pan.forEach(p => { p.addEventListener('focus', () => act(p)); if (fino) p.addEventListener('pointerenter', () => innerWidth >= 1024 && act(p)); });
    new IntersectionObserver(es => es.forEach(e => e.isIntersecting && innerWidth < 1024 && act(e.target)), { rootMargin: '-45% 0px -45% 0px' }).observe(pan[0]);
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && innerWidth < 1024 && act(e.target)), { rootMargin: '-40% 0px -55% 0px' }); pan.forEach(p => io.observe(p));
    if (!quieto && innerWidth >= 1024) gsap.fromTo(pan, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, stagger: .09, ease: 'expo.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: '[data-paneles]', start: 'top 78%' } });
  }

  /* Ciencia celular: una vuelta del frasco por cada fórmula */
  const ce = $('[data-celular]');
  if (ce) {
    const fi = $$('.ficha', ce), claves = fi.map(f => f.dataset.ficha), n = fi.length, [f1, f2] = $$('.celular__fondo', ce);
    const izq = $('[data-izq]', ce), der = $('[data-der]', ce), nom = $('[data-nombres]', ce), caja = $('[data-frasco]', ce), tapas = $$('[data-tapas] button', ce), fijo = $('.celular__fijo', ce), bur = $('.celular__burbujas', ce);
    const fr = new Frasco(caja, claves); let act = -1, t = 0, s, vis = false;
    const pon = i => {
      if (i === act) return; act = i; const f = fi[i];
      fi.forEach((x, k) => x.classList.toggle('activa', k === i)); tapas.forEach((x, k) => x.setAttribute('aria-pressed', k === i));
      fijo.style.setProperty('--letra', f.dataset.t); izq.textContent = f.dataset.izq; der.textContent = f.dataset.der; nom.toggleAttribute('data-junto', f.dataset.der === '+');
      caja.setAttribute('aria-label', `Frasco de ${$('h3', f).textContent}. Arrastra para girarlo.`);
      if (!fr.gl) $('img', caja).src = `media/frasco/${claves[i]}.webp`;
    };
    const pinta = v => {
      t = v; const i = Math.min(n - 2, Math.floor(v)), f = v - i, c = lim(Math.round(v), 0, n - 1); pon(c);
      fr.pon(v); f1.style.background = fi[i].dataset.f; f2.style.background = fi[i + 1].dataset.f;
      f2.style.clipPath = `circle(${(Math.pow(entre(f, .06, .9), 1.5) * 112).toFixed(2)}% at 50% 52%)`;
      /* el nombre se estrecha al irse y toma aire al llegar */
      const d = Math.abs(v - c), a = 1 - entre(d, .1, .42), w = +fi[c].dataset.w, w0 = Math.min(w, 78);
      der.style.fontStretch = (w0 + (w - w0) * suave(a)).toFixed(1) + '%'; der.style.opacity = suave(a).toFixed(3);
      const cambia = fi[c].dataset.izq !== 'Nutri' || (fi[lim(c + Math.sign(v - c), 0, n - 1)].dataset.izq !== 'Nutri');
      izq.style.opacity = cambia ? suave(a).toFixed(3) : 1; izq.style.fontStretch = cambia ? (78 + 44 * suave(a)).toFixed(1) + '%' : '';
    };
    /* cada fórmula descansa un tramo antes de girar */
    const reposo = p => { const v = p * (n - 1), i = Math.floor(v); return i + suave(entre(v - i, .24, .82)); };
    pinta(0);
    if (!quieto) {
      ce.classList.add('celular--viva');
      s = ScrollTrigger.create({ trigger: ce, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: x => pinta(reposo(x.progress)) });
      gsap.fromTo(caja, { yPercent: 26, scale: .86 }, { yPercent: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: ce, start: 'top 90%', end: 'top top', scrub: true } });
      const inc = gsap.quickTo(caja, 'rotation', { duration: .7, ease: 'power3' });
      ScrollTrigger.create({ trigger: ce, start: 'top bottom', end: 'bottom top', onUpdate: x => { inc(lim(x.getVelocity() / 420, -5, 5)); clearTimeout(ce._q); ce._q = setTimeout(() => inc(0), 90); } });
    }
    tapas.forEach((b, i) => b.addEventListener('click', () => {
      if (s) NC.ir(s.start + (s.end - s.start) * (i / (n - 1)), .9 + .25 * Math.abs(i - t)); else pinta(i);
    }));
    /* arrastrar gira el frasco; al soltar vuelve al frente */
    const o = { g: 0 }; let x0, g0;
    caja.addEventListener('pointerdown', e => { x0 = e.clientX; g0 = o.g; gsap.killTweensOf(o); caja.setPointerCapture(e.pointerId); });
    caja.addEventListener('pointermove', e => { if (x0 == null) return; const d = -(e.clientX - x0) / (caja.clientWidth * 3.1), v = g0 + d; o.g = Math.abs(v) < .22 ? v : Math.sign(v) * (.22 + (Math.abs(v) - .22) * .4); o.g = lim(o.g, -.4, .4); if (t + o.g < 0) o.g = Math.max(o.g, -.24); if (t + o.g > n - 1) o.g = Math.min(o.g, .24); fr.pon(t, o.g); });
    const suelta = () => { if (x0 == null) return; x0 = null; caja.classList.add('usado'); gsap.to(o, { g: 0, duration: quieto ? .2 : 1.4, ease: quieto ? 'none' : 'elastic.out(1,.55)', onUpdate: () => fr.pon(t, o.g) }); };
    caja.addEventListener('pointerup', suelta); caja.addEventListener('pointercancel', suelta);
    caja.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); tapas[lim(act + d, 0, n - 1)].click(); } });
    new IntersectionObserver(([e]) => { if (e.isIntersecting) fr.carga(); }, { rootMargin: '900px' }).observe(ce);
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (quieto) return; if (vis) { if (!bur.src) bur.src = bur.dataset.src; bur.play().catch(() => { }); } else bur.pause(); }).observe(ce);
  }

  addEventListener('load', () => ScrollTrigger.refresh());
})();
