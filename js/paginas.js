/* NutriCuerpo · Páginas interiores */
(() => {
  const { $, $$, quieto, fino, lim } = NC;
  const suave = t => t * t * (3 - 2 * t);

  /* Portada de tratamiento: la luz se abre, el frasco da una vuelta y el nombre toma aire */
  const fr = $('[data-frente]');
  if (fr) {
    const caja = $('[data-frasco]', fr), k = caja.dataset.solo, F = new Frasco(caja, [k]), o = { g: quieto ? 0 : -1, s: 0, d: 0 }, pon = () => F.pon(0, o.g + o.s + o.d);
    const listo = F.carga();
    if (!quieto) {
      const sp = $$('.frente__nombre span', fr), w = sp.map(x => x.style.getPropertyValue('--w'));
      gsap.timeline()
        .fromTo('.frente__luz', { scale: .02 }, { scale: 1, duration: 1.3, ease: 'expo.inOut' }, 0)
        .fromTo(caja, { yPercent: 34, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.2 }, .35)
        .fromTo(sp, { opacity: 0, fontStretch: '78%' }, { opacity: 1, fontStretch: i => w[i], duration: 1.2, stagger: .06 }, .55)
        .fromTo('.frente__bajo > *', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .8, stagger: .08 }, .8);
      listo.then(() => gsap.to(o, { g: 0, duration: 1.9, ease: 'expo.out', delay: .3, onUpdate: pon }));
      const st = { trigger: fr, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to(o, { s: .5, ease: 'none', onUpdate: pon, scrollTrigger: st });
      gsap.to('.frente__a', { xPercent: -16, ease: 'none', scrollTrigger: st }); gsap.to('.frente__b', { xPercent: 16, ease: 'none', scrollTrigger: st });
      gsap.to('.frente__luz', { scale: 2.6, ease: 'power1.in', immediateRender: false, scrollTrigger: st });
    }
    let x0, d0; caja.addEventListener('pointerdown', e => { x0 = e.clientX; d0 = o.d; gsap.killTweensOf(o, 'd'); caja.setPointerCapture(e.pointerId); });
    caja.addEventListener('pointermove', e => { if (x0 == null) return; o.d = d0 - (e.clientX - x0) / (caja.clientWidth * 3.1); pon(); });
    const suelta = () => { if (x0 == null) return; x0 = null; caja.classList.add('usado'); gsap.to(o, { d: Math.round(o.d), duration: quieto ? .2 : 1.3, ease: quieto ? 'none' : 'expo.out', onUpdate: pon }); };
    caja.addEventListener('pointerup', suelta); caja.addEventListener('pointercancel', suelta);
  }

  /* Filas: la que está a la altura de los ojos se ensancha, hasta donde le alcanza el lugar */
  $$('[data-filas]').forEach(f => {
    const fs = $$('.fila', f), act = x => fs.forEach(y => y.classList.toggle('activa', y === x)); act(fs[0]);
    let W = 0; const mide = () => {
      if (W === f.clientWidth) return; W = f.clientWidth;
      const t = fs.map(y => { const h = $('h3', y), m = h.cloneNode(true); m.className = 'mide'; m.setAttribute('aria-hidden', 'true'); y.append(m); return { y, h, m }; }); let q = t;
      for (const w of [116, 108, 100, 96, 92, 88, 84, 80]) { q.forEach(o => { o.m.style.fontStretch = w + '%'; }); const c = q.map(o => w === 80 || o.m.offsetWidth <= o.h.clientWidth); q.forEach((o, i) => c[i] && o.y.style.setProperty('--abre', w + '%')); q = q.filter((o, i) => !c[i]); if (!q.length) break; }
      t.forEach(o => o.m.remove());
    };
    document.fonts.ready.then(() => new ResizeObserver(mide).observe(f));
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && act(e.target)), { rootMargin: '-46% 0px -50% 0px' }); fs.forEach(x => { io.observe(x); if (fino) x.addEventListener('pointerenter', () => act(x)); });
  });

  /* Nivel: el punto baja por el arco */
  const nv = $('[data-nivel]');
  if (nv && !quieto) {
    nv.classList.add('nivel--viva');
    const l = $('.nivel__l', nv), d = $('.nivel__d', nv), v = $('.nivel__v', nv), L = v.getTotalLength(), cap = $$('.nivel__caps p', nv); let a = 0;
    const pinta = p => { const t = .06 + suave(p) * .8, q = v.getPointAtLength(L * t); d.setAttribute('cx', q.x); d.setAttribute('cy', q.y); l.style.strokeDashoffset = 1 - t; const i = Math.min(cap.length - 1, Math.floor(p * cap.length * .999)); if (i !== a) { a = i; cap.forEach((c, k) => c.classList.toggle('activa', k === i)); } };
    pinta(0); ScrollTrigger.create({ trigger: nv, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => pinta(s.progress) });
  }

  /* Mapa: los puntos se encienden en ondas desde Dallas */
  const mp = $('[data-mapa]');
  if (mp && !quieto) {
    const an = $$('.mapa__p path', mp), c = $$('.mapa__c circle', mp);
    gsap.set(an, { strokeWidth: 0 }); gsap.set(c, { scale: 0 }); gsap.set($$('.mapa__n text', mp), { opacity: 0 });
    gsap.timeline({ scrollTrigger: { trigger: $('.mapa__caja', mp), start: 'top 72%' } })
      .to(c, { scale: 1, duration: .8, ease: 'back.out(2)', stagger: .12 }, 0).to($$('.mapa__n text', mp), { opacity: 1, duration: .6 }, .2)
      .to(an, { keyframes: [{ strokeWidth: 13, duration: .35, ease: 'power2.out' }, { strokeWidth: 8.5, duration: .6, ease: 'power2.inOut' }], stagger: .075 }, .15);
  }

  /* Portada de péptidos y fórmulas apiladas */
  const hi = $('[data-hilera]');
  if (hi && !quieto) {
    gsap.timeline().fromTo($('img', hi), { clipPath: 'circle(6% at 52% 40%)', scale: 1.12 }, { clipPath: 'circle(110% at 52% 40%)', scale: 1, duration: 1.5, ease: 'expo.inOut', clearProps: 'clipPath' }, 0)
      .fromTo('.hilera__t', { opacity: 0, fontStretch: '78%' }, { opacity: 1, fontStretch: '122%', duration: 1.3 }, .7).fromTo('.hilera__bajo > *', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .8, stagger: .08 }, .95);
    gsap.to($('img', hi), { yPercent: 9, ease: 'none', immediateRender: false, scrollTrigger: { trigger: hi, start: 'top top', end: 'bottom top', scrub: true } });
  }
  const fo = $$('.formula');
  if (fo.length) {
    /* Apiladas, el navegador no sabe dónde empieza cada una: se calcula para los enlaces directos y para el teclado */
    const lugar = i => fo[0].parentElement.getBoundingClientRect().top + scrollY + i * (fo[i].offsetHeight + (parseFloat(getComputedStyle(fo[1]).marginTop) || 0));
    const ancla = () => { const i = fo.findIndex(f => '#' + f.id === location.hash); if (i >= 0) NC.lenis ? NC.lenis.scrollTo(lugar(i), { immediate: true, force: true }) : scrollTo(0, lugar(i)); };
    addEventListener('hashchange', () => requestAnimationFrame(ancla)); addEventListener('load', () => requestAnimationFrame(ancla));
    fo.forEach((f, i) => f.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) NC.ir(lugar(i), .7); }));
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('activa', e.isIntersecting)), { rootMargin: '-42% 0px -42% 0px' }); fo.forEach(f => io.observe(f));
    if (!quieto) fo.forEach((f, i) => { if (i < fo.length - 1) gsap.to(f, { yPercent: -16, '--velo': .62, ease: 'none', scrollTrigger: { trigger: fo[i + 1], start: 'top bottom', end: 'top top', scrub: true } }); });
  }

  /* Misión: las palabras se encienden al leer */
  const le = $('[data-lee]');
  if (le && !quieto) document.fonts.ready.then(() => { const s = SplitText.create(le, { type: 'words' }); gsap.fromTo(s.words, { opacity: .3 }, { opacity: 1, ease: 'none', stagger: .06, duration: .3, scrollTrigger: { trigger: le, start: 'top 74%', end: 'bottom 52%', scrub: .4 } }); });

  /* Horario y políticas */
  const hd = $$('[data-horas] > div')[(new Date().getDay() + 6) % 7]; if (hd) hd.classList.add('hoy');
  const po = $('[data-pol]');
  if (po) { const t = $$('[role=tab]', po), pan = $$('[role=tabpanel]', po), ve = i => { t.forEach((x, k) => { x.setAttribute('aria-selected', k === i); x.tabIndex = k === i ? 0 : -1; }); pan.forEach((x, k) => x.hidden = k !== i); if (!quieto) gsap.fromTo(pan[i], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .5 }); }; t.forEach((x, i) => { x.onclick = () => ve(i); x.onkeydown = e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const k = (i + d + t.length) % t.length; ve(k); t[k].focus(); } }; }); }

  /* Formulario de cita: los mismos cuatro campos que hoy */
  $$('[data-form]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault(); const c = f.elements.correo, ok = c.checkValidity(), er = $('.campo__error', f);
    c.setAttribute('aria-invalid', !ok); er.hidden = ok; if (!ok) return c.focus();
    f.reset(); $('.formulario__ok', f).hidden = false;
  }));

  addEventListener('load', () => ScrollTrigger.refresh());
})();
