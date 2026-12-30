/* NutriCuerpo · Base: desplazamiento, cabecera, menús, buscador, carrito, entradas */
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const raiz = document.documentElement, cuerpo = document.body;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: 'expo.out', duration: .9 });
  ScrollTrigger.config({ ignoreMobileResize: true });
  const NC = window.NC = { $, $$, quieto, fino, lenis: null };
  /* Nota breve: en la tienda real estos botones los atiende Shopify (idioma, cuenta, Shop Pay, pago) */
  let caja, reloj;
  NC.nota = t => { if (!caja) { caja = document.createElement('p'); caja.className = 'nota-flota'; caja.setAttribute('role', 'status'); document.body.append(caja); caja.offsetWidth; } caja.textContent = t; caja.classList.add('abierto'); clearTimeout(reloj); reloj = setTimeout(() => caja.classList.remove('abierto'), 3600); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-nota]'); if (b) { e.preventDefault(); NC.nota(b.dataset.nota); } });

  /* Cambio de página: se guarda dónde fue el clic para que el círculo nazca ahí (con teclado, desde el centro del enlace) */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a || a.target || e.defaultPrevented || a.origin !== location.origin) return;
    const r = a.getBoundingClientRect(), x = e.detail ? e.clientX : r.left + r.width / 2, y = e.detail ? e.clientY : r.top + r.height / 2;
    try { sessionStorage.setItem('nc-punto', [x / innerWidth * 100, y / innerHeight * 100].map(v => v.toFixed(2)).join()); } catch (_) { }
  });

  /* Desplazamiento suave, solo con ratón o panel táctil */
  if (!quieto && fino) {
    const l = NC.lenis = new Lenis({ lerp: .12, anchors: { offset: -10 } });
    l.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => l.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }
  NC.ir = (y, dur = 1.1) => NC.lenis ? NC.lenis.scrollTo(y, { duration: dur, easing: t => 1 - Math.pow(1 - t, 4) }) : scrollTo({ top: y, behavior: quieto ? 'auto' : 'smooth' });

  /* Cabecera: se esconde al bajar y vuelve al subir (igual que hoy) */
  const tope = $('#tope'), sobre = cuerpo.dataset.tope === 'sobre';
  let ult = scrollY, acum = 0;
  const portada = $('[data-apertura], [data-portada]');
  const cab = () => {
    const y = Math.max(0, scrollY), d = y - ult; ult = y;
    acum = Math.sign(d) === Math.sign(acum) ? acum + d : d;
    const limite = portada ? portada.offsetTop + portada.offsetHeight - 90 : 0;
    tope.classList.toggle('tope--fijo', y > 36);
    if (y < 120) tope.classList.remove('tope--fuera');
    else if (acum > 24) tope.classList.add('tope--fuera');
    else if (acum < -24) tope.classList.remove('tope--fuera');
    tope.classList.toggle('tope--sobre', sobre && y < limite);
  };
  addEventListener('scroll', cab, { passive: true }); cab();
  $$('.cab__link[href], .movil__lista a').forEach(a => { if (a.getAttribute('href') === (location.pathname.split('/').pop() || 'index.html')) a.setAttribute('aria-current', 'page'); });

  /* Menú de tratamientos */
  const mega = $('#mega'), bot = $('#abre-mega'), velo = $('#velo'); let espera;
  const megaPon = v => { mega.classList.toggle('abierto', v); velo.classList.toggle('abierto', v); tope.classList.toggle('tope--abierto', v); bot.setAttribute('aria-expanded', v); };
  if (mega) {
    bot.addEventListener('click', () => megaPon(!mega.classList.contains('abierto')));
    if (fino) {
      bot.addEventListener('pointerenter', () => { clearTimeout(espera); espera = setTimeout(() => megaPon(true), 90); });
      tope.addEventListener('pointerleave', () => { clearTimeout(espera); espera = setTimeout(() => megaPon(false), 180); });
      $$('.cab__link[href], .cab__logo, .cab__der', tope).forEach(e => e.addEventListener('pointerenter', () => { clearTimeout(espera); espera = setTimeout(() => megaPon(false), 120); }));
      mega.addEventListener('pointerenter', () => clearTimeout(espera));
    }
    velo.addEventListener('click', () => megaPon(false));
    mega.addEventListener('focusout', e => { if (e.relatedTarget && !mega.contains(e.relatedTarget) && e.relatedTarget !== bot) megaPon(false); });
    const fotos = $$('.mega__foto img'), enl = $$('.mega__lista a');
    /* Teclado: del botón se entra al menú, y al salir se sigue con la cabecera */
    bot.addEventListener('keydown', e => { if ((e.key === 'Tab' && !e.shiftKey || e.key === 'ArrowDown') && mega.classList.contains('abierto')) { e.preventDefault(); enl[0].focus(); } });
    mega.addEventListener('keydown', e => {
      const i = enl.indexOf(document.activeElement); if (i < 0) return;
      const paso = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
      if (paso) { e.preventDefault(); (enl[i + paso] || (paso < 0 ? bot : enl[i])).focus(); }
      if (e.key === 'Tab' && e.shiftKey && i === 0) { e.preventDefault(); bot.focus(); }
      if (e.key === 'Tab' && !e.shiftKey && i === enl.length - 1) { e.preventDefault(); megaPon(false); $('.cab__link[href]').focus(); }
    });
    enl.forEach((a, i) => ['pointerenter', 'focus'].forEach(ev => a.addEventListener(ev, () => {
      if (a.classList.contains('activo')) return;
      enl.forEach(x => x.classList.toggle('activo', x === a));
      fotos.forEach(f => { f.classList.toggle('previa', f.classList.contains('activo')); f.classList.remove('activo'); });
      fotos[i].classList.remove('previa'); fotos[i].classList.add('activo');
    })));
  }

  /* Hojas a pantalla completa: se abren desde el botón que las llama */
  let abierta = null, vuelve = null;
  const abre = (id, desde) => {
    const h = document.getElementById(id); if (!h) return;
    if (abierta && abierta !== h) { abierta.classList.remove('abierto'); abierta.inert = true; }
    const r = desde.getBoundingClientRect();
    h.style.setProperty('--ox', `${r.left + r.width / 2}px`); h.style.setProperty('--oy', `${r.top + r.height / 2}px`);
    vuelve = desde; abierta = h; h.inert = false; megaPon(false);
    h.offsetWidth; h.classList.add('abierto'); desde.setAttribute('aria-expanded', 'true');
    NC.lenis ? NC.lenis.stop() : (raiz.style.overflow = 'hidden');
    const foco = $('input', h) || $('[data-cierra]', h); setTimeout(() => foco.focus({ preventScroll: true }), 60);
    if (!quieto && id === 'menu') gsap.fromTo($$('.movil__lista a, .movil__pie > *', h), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .035, delay: .2 });
  };
  const cierra = () => {
    if (!abierta) return; const h = abierta; abierta = null;
    h.classList.remove('abierto'); h.inert = true;
    NC.lenis ? NC.lenis.start() : (raiz.style.overflow = '');
    if (vuelve) { vuelve.setAttribute('aria-expanded', 'false'); vuelve.focus({ preventScroll: true }); }
  };
  $$('[data-hoja]').forEach(b => b.addEventListener('click', () => abre(b.dataset.hoja, b)));
  $$('[data-cierra]').forEach(b => b.addEventListener('click', cierra));
  $$('.hoja a').forEach(a => a.addEventListener('click', () => { if (a.getAttribute('href').startsWith('#')) cierra(); }));
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (mega && mega.contains(document.activeElement)) bot.focus(); cierra(); megaPon(false); aviso(false); }
    if (e.key === 'Tab' && abierta) {
      const f = $$('a[href], button:not([disabled]), input', abierta).filter(x => x.offsetParent), i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* Tarjeta de producto (la misma que arma construir.py) */
  const PR = window.PRODUCTOS || [];
  const usd = NC.usd = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  /* primer sabor disponible, igual que en la tienda */
  NC.libre = p => p.variantes.find(v => !(p.agotadas || []).includes(v)) || p.variantes[0] || '';
  NC.foto = (p, v) => p.fotos[(p.foto_de_variante || [])[p.variantes.indexOf(v)] || 0];
  NC.tarjeta = (p, tam = '(min-width: 1024px) 25vw, 50vw') => {
    const im = p.fotos.slice(0, 2).map((n, k) => `<img src="media/producto/${n}-480.webp" srcset="media/producto/${n}-480.webp 480w, media/producto/${n}-960.webp 960w" sizes="${tam}" width="960" height="960" loading="lazy" alt="${k ? '' : p.nombre}">`).join('');
    const sello = !p.disponible ? '<span class="prod__sello">Agotado</span>' : p.antes ? '<span class="prod__sello">Oferta</span>' : '';
    const mas = p.disponible ? `<button class="prod__mas redondo" type="button" data-agregar="${p.id}" aria-label="Agregar ${p.nombre} al carrito"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>` : '';
    return `<article class="prod${p.disponible ? '' : ' prod--agotado'}" data-id="${p.id}"><div class="prod__foto">${im}${sello}${mas}</div><div class="prod__datos"><h3 class="prod__nom"><a href="producto.html?p=${p.id}">${p.nombre}</a></h3><p class="prod__precio">${usd(p.precio)}${p.antes ? `<s><span class="oculto">Precio habitual </span>${usd(p.antes)}</s>` : ''}</p></div></article>`;
  };

  /* Buscador predictivo: productos y páginas */
  const PAG = [['Nutri Skinny Shot', 'nutri-skinny-shot.html', 'perder peso inyección semanal'], ['Testosterona', 'testosterona.html', 'hombre hormonas energía'], ['Péptidos', 'peptidos.html', 'wolverine glow hair love nad bpc tb ghk'], ['Planes de pago', 'planes-de-pago.html', 'afterpay cherry'], ['Sobre Nosotros', 'sobre-nosotros.html', 'misión equipo'], ['Contacto', 'contacto.html', 'dallas houston clínica horario teléfono cita']];
  const limpio = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  NC.busca = q => { const t = limpio(q.trim()); return !t ? { p: PR.filter(p => p.disponible), g: PAG } : { p: PR.filter(p => limpio(p.nombre + ' ' + p.colecciones.join(' ')).includes(t)), g: PAG.filter(g => limpio(g[0] + ' ' + g[2]).includes(t)) }; };
  const q = $('#q'), res = $('#resultados');
  if (q) {
    const pinta = () => {
      const r = NC.busca(q.value), hay = q.value.trim();
      $('[data-paginas]', res).innerHTML = r.g.map(g => `<a href="${g[1]}">${g[0]}</a>`).join(''); $('.busca__pag', res).hidden = !r.g.length;
      $('[data-rotulo]', res).textContent = hay ? `Productos (${r.p.length})` : 'Productos';
      $('[data-productos]', res).innerHTML = r.p.slice(0, 4).map(p => NC.tarjeta(p, '(min-width: 1024px) 16vw, 44vw')).join('') || `<p class="nota">No encontramos productos para «${q.value.replace(/[<>&]/g, '')}».</p>`;
      if (!quieto) gsap.fromTo($$('[data-productos] > *', res), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .45, stagger: .04, overwrite: true });
    };
    q.addEventListener('input', pinta); $('#busca').addEventListener('focusin', pinta, { once: true });
  }

  /* Carrito: se guarda en el navegador; el aviso es el mismo comportamiento que hoy */
  const KEY = 'nc-shopify-carrito';
  const C = NC.carrito = {
    lee() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (_) { return []; } },
    guarda(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (_) { } C.pinta(); dispatchEvent(new CustomEvent('nc:carrito')); },
    agrega(id, n = 1, v = '') { const c = C.lee(), l = c.find(x => x.id === id && x.v === v); l ? l.n += n : c.push({ id, n, v }); C.guarda(c); },
    pinta() { const n = C.lee().reduce((s, x) => s + x.n, 0); $$('.cab__num').forEach(e => { e.textContent = n; e.dataset.n = n; }); $$('.cab__cuenta').forEach(e => e.setAttribute('aria-label', `Carrito, ${n} ${n === 1 ? 'artículo' : 'artículos'}`)); }
  };
  const av = $('#agregado'); let tAv;
  const aviso = NC.aviso = (v, id, detalle = '') => {
    if (!av) return; clearTimeout(tAv);
    if (v) {
      const p = PR.find(x => x.id === id); $('img', av).src = `media/producto/${NC.foto(p, detalle)}-480.webp`; $('[data-nombre]', av).textContent = p.nombre;
      $('[data-detalle]', av).textContent = [detalle, usd(p.precio)].filter(Boolean).join(' · '); $('[data-cuenta]', av).textContent = C.lee().reduce((s, x) => s + x.n, 0);
      tope.classList.remove('tope--fuera'); acum = 0; tAv = setTimeout(() => aviso(false), 6000);
      if (!quieto) gsap.fromTo('.cab__num', { scale: 1.7 }, { scale: 1, duration: .7, clearProps: 'transform' });
    }
    av.classList.toggle('abierto', v);
  };
  $$('[data-cierra-aviso]').forEach(b => b.addEventListener('click', () => aviso(false)));
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-agregar]'); if (!b) return; e.preventDefault();
    const p = PR.find(x => x.id === b.dataset.agregar), v = p.variantes.length > 1 ? NC.libre(p) : ''; C.agrega(p.id, 1, v); aviso(true, p.id, v);
    if (b.classList.contains('prod__mas')) { const s = b.innerHTML; b.classList.add('listo'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>'; setTimeout(() => { b.classList.remove('listo'); b.innerHTML = s; }, 1600); }
  });
  C.pinta();

  /* Entradas */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -14% 0px', threshold: .01 });
  NC.mira = c => $$('[data-sube], [data-abre]', c).forEach(e => io.observe(e)); NC.mira(document);
  /* Titulares que cambian de ancho: se parten por líneas en su ancho final, así respiran sin cambiar de renglón ni empujar lo de abajo */
  const resp = $$('[data-respira]'), anchos = $$('[data-respira], .visita__pasos h3'); let partes = [];
  const parte = () => {
    partes.forEach(s => s.revert()); anchos.forEach(h => h.classList.add('midiendo'));
    partes = anchos.map(h => SplitText.create(h, { type: 'lines', linesClass: 'ln' }));
    anchos.forEach(h => h.classList.remove('midiendo')); ScrollTrigger.refresh();
  };
  if (quieto) resp.forEach(h => io.observe(h));
  else if (anchos.length) {
    let an = innerWidth, letra = false;
    document.fonts.ready.then(() => { letra = true; });
    Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]).then(() => { parte(); resp.forEach(h => io.observe(h)); if (!letra) document.fonts.ready.then(parte); });
    addEventListener('resize', () => { if (innerWidth === an) return; an = innerWidth; parte(); });
  }
  if (!quieto) {
    $$('[data-acerca]').forEach(i => gsap.fromTo(i, { scale: 1.14, yPercent: -3 }, { scale: 1, yPercent: 0, ease: 'none', scrollTrigger: { trigger: i.parentElement, start: 'top bottom', end: 'bottom 40%', scrub: true } }));
    const m = $('[data-marca]'); if (m) gsap.fromTo($$('path', m), { yPercent: 130 }, { yPercent: 0, duration: 1.1, stagger: .045, scrollTrigger: { trigger: m, start: 'top 96%', toggleActions: 'play none none reset' } });
  }

  /* Preguntas: abren y cierran con altura real */
  $$('.preg details').forEach(d => {
    const s = $('summary', d), r = $('.resp', d); let an;
    s.addEventListener('click', e => {
      if (quieto) return; e.preventDefault(); an && an.kill();
      if (d.open && !d.dataset.va) { d.dataset.va = 1; an = gsap.to(r, { height: 0, duration: .35, ease: 'power3.out', onComplete() { d.open = false; delete d.dataset.va; r.style.height = ''; ScrollTrigger.refresh(); } }); }
      else { delete d.dataset.va; d.open = true; an = gsap.fromTo(r, { height: r.offsetHeight && d.dataset.va ? r.offsetHeight : 0 }, { height: r.scrollHeight, duration: .55, onComplete() { r.style.height = ''; ScrollTrigger.refresh(); } }); }
    });
  });

  /* Boletín y formularios: validan aquí; en Shopify los recibe el formulario nativo */
  $$('[data-boletin]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); const i = $('input', f), a = f.parentElement.querySelector('[data-boletin-aviso]'), ok = i.checkValidity(); i.setAttribute('aria-invalid', !ok); a.textContent = ok ? 'Gracias por suscribirte. Esto es un prototipo: tu correo no se guardó.' : 'Escribe un correo válido, por ejemplo nombre@correo.com.'; if (ok) f.reset(); }));

  /* Horario: resalta el día de hoy */
  const hoy = (new Date().getDay() + 6) % 7;
  $$('[data-horario]').forEach(h => { const a = $$('dt', h)[hoy], b = $$('dd', h)[hoy]; if (a) { a.classList.add('hoy'); b.classList.add('hoy'); } });

  /* Paso entre páginas: el círculo nace donde se tocó */
  document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (a && !a.getAttribute('href').startsWith('#')) try { sessionStorage.setItem('nc-xy', `${Math.round(e.clientX || innerWidth / 2)},${Math.round(e.clientY || innerHeight / 2)}`); } catch (_) { } }, true);

  /* Cursor de arrastre */
  const zonas = $$('[data-arrastra], [data-cinta], [data-frasco]');
  if (fino && !quieto && zonas.length) {
    const c = Object.assign(document.createElement('div'), { className: 'cursor', textContent: 'Arrastra' }); c.setAttribute('aria-hidden', 'true'); cuerpo.append(c); gsap.set(c, { scale: 0 });
    const x = gsap.quickTo(c, 'x', { duration: .45, ease: 'power3' }), y = gsap.quickTo(c, 'y', { duration: .45, ease: 'power3' }); let ve = false;
    const pon = v => { if (v === ve) return; ve = v; gsap.to(c, { scale: v ? 1 : 0, opacity: v ? 1 : 0, duration: v ? .5 : .25, overwrite: 'auto' }); };
    zonas.forEach(z => {
      z.addEventListener('pointerenter', e => { if (!ve) gsap.set(c, { x: e.clientX, y: e.clientY }); });
      z.addEventListener('pointermove', e => { x(e.clientX); y(e.clientY); pon(!e.target.closest('button, .prod__datos') && !z.classList.contains('usado')); });
      z.addEventListener('pointerleave', () => pon(false));
      z.addEventListener('pointerdown', () => gsap.to(c, { scale: .78, duration: .25 })); addEventListener('pointerup', () => ve && gsap.to(c, { scale: 1, duration: .5 }));
    });
  }

  /* Rieles horizontales: arrastre con inercia y flechas */
  $$('.riel').forEach(r => {
    let x0, s0, v = 0, ux, ut, mov = false;
    r.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; x0 = ux = e.clientX; s0 = r.scrollLeft; ut = e.timeStamp; v = 0; mov = false; gsap.killTweensOf(r); });
    addEventListener('pointermove', e => { if (x0 == null) return; const d = e.clientX - x0; if (!mov && Math.abs(d) > 5) { mov = true; r.classList.add('arrastrando'); } if (mov) { r.scrollLeft = s0 - d; v = .7 * v + .3 * ((e.clientX - ux) / Math.max(1, e.timeStamp - ut)); ux = e.clientX; ut = e.timeStamp; } });
    addEventListener('pointerup', () => { if (x0 == null) return; x0 = null; if (!mov) return; gsap.to(r, { scrollLeft: r.scrollLeft - v * 340, duration: .9, ease: 'power3.out', onComplete: () => r.classList.remove('arrastrando') }); setTimeout(() => r.classList.remove('arrastrando'), 950); });
    r.addEventListener('dragstart', e => e.preventDefault());
    const sec = r.closest('section'); $$('[data-riel]', sec).forEach(b => b.addEventListener('click', () => { const w = r.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(r).columnGap || 0); r.scrollBy({ left: b.dataset.riel * w * Math.max(1, Math.floor(r.clientWidth / w) - 1), behavior: quieto ? 'auto' : 'smooth' }); }));
    const est = () => $$('[data-riel]', sec).forEach(b => b.toggleAttribute('disabled', b.dataset.riel < 0 ? r.scrollLeft < 4 : r.scrollLeft > r.scrollWidth - r.clientWidth - 4)); r.addEventListener('scroll', est, { passive: true }); est();
  });

  const lim = NC.lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  /* Primera visita: el círculo cambia de imagen con cada paso */
  const pas = $$('.visita__pasos li'), cir = $$('.visita__circulo img');
  if (pas.length) {
    const ve = i => { if (pas[i].classList.contains('activo')) return; pas.forEach((p, k) => p.classList.toggle('activo', k === i)); cir.forEach(c => { c.classList.toggle('previa', c.classList.contains('activo')); c.classList.remove('activo'); }); cir[i].classList.remove('previa'); cir[i].offsetWidth; cir[i].classList.add('activo'); };
    pas[0].classList.add('activo');
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && ve(pas.indexOf(e.target))), { rootMargin: '-46% 0px -50% 0px' }); pas.forEach(p => io.observe(p));
  }

  /* Transformaciones: cinta continua que sigue el sentido del desplazamiento */
  const ci = $('[data-cinta]');
  if (ci) {
    const fila = $('.cinta__fila', ci), bt = $('[data-cinta-pausa]'), orig = [...fila.children]; orig.forEach(c => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); fila.append(k); });
    let x = 0, v = 0, base = 46, parada = quieto, ve = false, sobre = false, x0 = null, ux = 0; bt.setAttribute('aria-pressed', parada);
    const ancho = () => fila.scrollWidth / 2 + parseFloat(getComputedStyle(fila).columnGap || 0) / 2;
    let W = ancho(); addEventListener('resize', () => W = ancho());
    const pone = () => { x = ((x % W) + W) % W; fila.style.transform = `translate3d(${-x}px,0,0)`; };
    gsap.ticker.add((_, dt) => { if (!ve) return; const meta = parada || sobre || x0 != null ? 0 : base; v += (meta - v) * .06; if (x0 == null && Math.abs(v) > .2) { x += v * dt / 1000; pone(); } });
    if (!quieto) ScrollTrigger.create({ trigger: ci, start: 'top bottom', end: 'bottom top', onUpdate: s => { base = 46 * (s.direction || 1); if (!parada && !sobre) v = lim(v + s.getVelocity() * .012, -420, 420); } });
    new IntersectionObserver(([e]) => ve = e.isIntersecting).observe(ci);
    if (fino) { ci.addEventListener('pointerenter', () => sobre = true); ci.addEventListener('pointerleave', () => sobre = false); }
    bt.addEventListener('click', () => { parada = !parada; bt.setAttribute('aria-pressed', parada); bt.setAttribute('aria-label', parada ? 'Reanudar la galería' : 'Pausar la galería'); });
    ci.style.touchAction = 'pan-y';
    ci.addEventListener('pointerdown', e => { x0 = ux = e.clientX; ci.setPointerCapture(e.pointerId); });
    ci.addEventListener('pointermove', e => { if (x0 == null) return; const d = e.clientX - ux; ux = e.clientX; x -= d; v = -d * 50; pone(); });
    const fin = () => x0 = null; ci.addEventListener('pointerup', fin); ci.addEventListener('pointercancel', fin);
  }
})();
