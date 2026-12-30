/* NutriCuerpo · Tienda: filtros, producto, carrito, búsqueda. En Shopify estas funciones ya existen; aquí solo se simulan. */
(() => {
  const { $, $$, quieto, fino, lim, usd } = NC, PR = window.PRODUCTOS, par = new URLSearchParams(location.search);

  /* Reacomoda sin saltos: cada tarjeta viaja de su sitio anterior al nuevo */
  const viaja = (cont, cambia) => {
    if (quieto) return cambia();
    const antes = new Map($$(':scope > *', cont).map(e => [e.dataset.id || 'foto', e.getBoundingClientRect()])); cambia();
    $$(':scope > *', cont).forEach((e, i) => { const a = antes.get(e.dataset.id || 'foto'), b = e.getBoundingClientRect(); gsap.killTweensOf(e); a ? gsap.fromTo(e, { x: a.left - b.left, y: a.top - b.top }, { x: 0, y: 0, duration: .8, ease: 'expo.out', clearProps: 'transform' }) : gsap.fromTo(e, { opacity: 0, scale: .94 }, { opacity: 1, scale: 1, duration: .6, delay: Math.min(.3, i * .02), clearProps: 'transform,opacity' }); });
  };

  /* Colección ------------------------------------------------------------ */
  const co = $('[data-coleccion]');
  if (co) {
    const cu = $('[data-cuad]', co), foto = $('[data-foto]', cu), num = k => { const v = parseFloat(par.get(k)); return isNaN(v) ? null : v; }, est = { col: par.get('c') || '', d: new Set((par.get('d') || '').split(',').filter(x => x === 'si' || x === 'no')), min: num('min'), max: num('max'), o: 'd', p: Math.max(1, Math.round(num('pag')) || 1) }, POR = 16;
    const nodo = new Map($$('.prod', cu).map(e => [e.dataset.id, e])), tope = Math.max(...PR.map(p => p.precio));
    const orden = { d: () => 0, v: () => 0, az: (a, b) => a.nombre.localeCompare(b.nombre, 'es'), za: (a, b) => b.nombre.localeCompare(a.nombre, 'es'), pa: (a, b) => a.precio - b.precio, pd: (a, b) => b.precio - a.precio, fa: (a, b) => a.fecha.localeCompare(b.fecha), fr: (a, b) => b.fecha.localeCompare(a.fecha) };
    /* la dirección guarda los filtros, como en la tienda: se puede compartir o volver a cargar */
    if (orden[par.get('o')]) est.o = par.get('o'); if (!$$('[data-col]', co).some(b => b.dataset.col === est.col)) est.col = '';
    $('[data-orden]', co).value = est.o; $$('[data-disp]', co).forEach(c => c.checked = est.d.has(c.value)); $('[data-min]', co).value = est.min ?? ''; $('[data-max]', co).value = est.max ?? '';
    const guarda = () => { const q = Object.entries({ c: est.col, d: [...est.d].join(), min: est.min ?? '', max: est.max ?? '', o: est.o === 'd' ? '' : est.o, pag: est.p > 1 ? est.p : '' }).filter(x => x[1] !== ''); history.replaceState(null, '', q.length ? '?' + new URLSearchParams(q) : location.pathname); };
    $('[data-tope-precio]', co).textContent = `El precio más alto es ${usd(tope)}`;
    const base = () => PR.filter(p => !est.col || p.colecciones.includes(est.col));
    /* cada colección muestra su nombre (en el tema: collection.title) */
    const tit = $('.col__t', co), rotulo = mueve => {
      const b = est.col && $(`[data-col="${est.col}"]`, co), t = b ? b.textContent : 'Tienda'; if (tit.textContent === t) return;
      tit.textContent = t; document.title = 'Prototipo · ' + `${t} | NutriCuerpo`; if (mueve && !quieto) gsap.fromTo(tit, { opacity: 0, fontStretch: '78%' }, { opacity: 1, fontStretch: '122%', duration: .9, overwrite: true });
    };
    const pinta = (mueve = true) => {
      const b = base(), l = b.filter(p => (!est.d.size || est.d.has(p.disponible ? 'si' : 'no')) && (est.min == null || p.precio >= est.min) && (est.max == null || p.precio <= est.max)).sort(orden[est.o]);
      const n = Math.max(1, Math.ceil(l.length / POR)); est.p = Math.min(est.p, n); const v = l.slice((est.p - 1) * POR, est.p * POR);
      const hace = () => { cu.replaceChildren(...v.map(p => nodo.get(p.id))); if (est.p === 1 && v.length > 6) cu.insertBefore(foto, cu.children[2] || null); };
      mueve ? viaja(cu, hace) : hace();
      $('[data-cuenta]', co).textContent = `${l.length} ${l.length === 1 ? 'producto' : 'productos'}`; $('[data-vacio]', co).hidden = !!l.length;
      $$('[data-n]', co).forEach(e => e.textContent = b.filter(p => p.disponible === (e.dataset.n === 'si')).length);
      const act = [...est.d].map(x => [x === 'si' ? 'Disponible' : 'Agotado', () => { est.d.delete(x); $(`[data-disp][value=${x}]`, co).checked = false; }]);
      if (est.min != null || est.max != null) act.push([`${usd(est.min || 0)} a ${usd(est.max ?? tope)}`, () => { est.min = est.max = null; $('[data-min]', co).value = $('[data-max]', co).value = ''; }]);
      const ac = $('[data-activos]', co); ac.replaceChildren(...act.map(([t, f]) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = t; x.setAttribute('aria-label', `Quitar filtro ${t}`); x.onclick = () => { f(); est.p = 1; pinta(); }; return x; }));
      const pg = $('[data-pags]', co); pg.replaceChildren(...(n < 2 ? [] : Array.from({ length: n }, (_, i) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = i + 1; x.setAttribute('aria-label', `Página ${i + 1}`); if (i + 1 === est.p) x.setAttribute('aria-current', 'page'); x.onclick = () => { est.p = i + 1; pinta(false); NC.ir($('.col__tabs', co).getBoundingClientRect().top + scrollY - 20, .9); if (!quieto) gsap.fromTo($$('.prod', cu), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .7, stagger: .03, clearProps: 'all' }); }; return x; })));
      $$('[data-col]', co).forEach(x => x.setAttribute('aria-pressed', x.dataset.col === est.col)); guarda(); ScrollTrigger.refresh();
    };
    $$('[data-col]', co).forEach(b => b.addEventListener('click', () => { est.col = b.dataset.col; est.p = 1; pinta(); rotulo(true); }));
    $$('[data-disp]', co).forEach(c => c.addEventListener('change', () => { c.checked ? est.d.add(c.value) : est.d.delete(c.value); est.p = 1; pinta(); }));
    ['min', 'max'].forEach(k => $(`[data-${k}]`, co).addEventListener('change', e => { est[k] = e.target.value === '' ? null : +e.target.value; est.p = 1; pinta(); }));
    $('[data-orden]', co).addEventListener('change', e => { est.o = e.target.value; est.p = 1; pinta(); });
    $('[data-limpia]', co).addEventListener('click', () => { est.d.clear(); est.min = est.max = null; $$('[data-disp]', co).forEach(c => c.checked = false); $('[data-min]', co).value = $('[data-max]', co).value = ''; pinta(); });
    document.addEventListener('click', e => $$('[data-pop][open]').forEach(d => { if (!d.contains(e.target)) d.open = false; }));
    $$('[data-pop]').forEach(d => d.addEventListener('keydown', e => { if (e.key === 'Escape') { d.open = false; $('summary', d).focus(); } }));
    pinta(false); rotulo();
    if (!quieto) { gsap.fromTo('.col__t', { opacity: 0, fontStretch: '78%' }, { opacity: 1, fontStretch: '122%', duration: 1.2 }); gsap.fromTo($$('.cuad > *', co).slice(0, 8), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .9, stagger: .05, delay: .15, clearProps: 'all' }); }
  }

  /* Cantidad ------------------------------------------------------------- */
  const cant = (c, fn) => { const i = $('input', c), [a, b] = $$('button', c), pon = v => { i.value = Math.max(1, v || 1); fn && fn(+i.value); }; a.onclick = () => pon(+i.value - 1); b.onclick = () => pon(+i.value + 1); i.onchange = () => pon(+i.value); };

  /* Producto --------------------------------------------------------------- */
  const pd = $('[data-producto]');
  if (pd) {
    const p = PR.find(x => x.id === par.get('p')) || PR[0]; document.title = 'Prototipo · ' + `${p.nombre} | NutriCuerpo`;
    $$('[data-nombre]').forEach(e => { if (!e.closest('.agregado')) e.textContent = p.nombre; });
    $$('[data-precio]').forEach(e => e.innerHTML = usd(p.precio) + (p.antes ? `<s><span class="oculto">Precio habitual </span>${usd(p.antes)}</s>` : ''));
    /* como en la tienda: entra elegido el primer sabor disponible y su foto va primero */
    const agotadas = p.agotadas || [], varias = p.variantes.length > 1; let elegida = p.variantes.includes(par.get('v')) ? par.get('v') : NC.libre(p);
    const prim = NC.foto(p, elegida), orden = [prim, ...p.fotos.filter(f => f !== prim)];
    $('[data-galeria]').innerHTML = orden.map((f, i) => `<button class="pd__img" type="button" data-zoom aria-label="Ampliar imagen ${i + 1}"><img src="media/producto/${f}-960.webp" width="960" height="960" ${i ? 'loading="lazy"' : ''} alt="${i ? '' : p.nombre}"></button>`).join('');
    /* mismo texto de la tienda, ordenado por tema */
    const [intro, ...r] = p.texto, g = { 'Descripción': [], 'Ingredientes': [], 'Modo de uso': [], 'Precauciones': [] };
    r.forEach(t => g[/^aporte nutricional/i.test(t) ? 'Descripción' : /precauc|mantener fuera|almacen|no apto|no exceda|consulte|embaraz|advertencia/i.test(t) ? 'Precauciones' : /ingrediente|mezcla exclusiva|contiene/i.test(t) ? 'Ingredientes' : /uso recomendado|modo de|porción|tome |mezcle|agregue|preparaci/i.test(t) ? 'Modo de uso' : 'Descripción'].push(t));
    $('[data-intro]').textContent = intro || '';
    $('[data-detalles]').innerHTML = Object.entries(g).filter(x => x[1].length).map(([k, v]) => `<details><summary>${k}<i aria-hidden="true"></i></summary><div class="resp"><div>${v.map(t => `<p>${t.replace(/</g, '&lt;')}</p>`).join('')}</div></div></details>`).join('');
    const op = $('[data-opciones]');
    const b = $('[data-agrega]'), rapida = $('.fija .boton'), hay = () => p.disponible && !agotadas.includes(elegida);
    const estado = () => { const h = hay(); b.disabled = rapida.disabled = !h; b.textContent = h ? 'Agregar al carrito' : 'Agotado'; rapida.textContent = h ? 'Agregar' : 'Agotado'; $('.shopay').hidden = $('[data-otros]').hidden = !h; };
    if (varias) {
      op.hidden = false; $('legend', op).textContent = 'Sabor';
      $('div', op).innerHTML = p.variantes.map(v => { const a = agotadas.includes(v); return `<label${a ? ' class="agotada"' : ''}><input type="radio" name="v" value="${v}" ${v === elegida ? 'checked' : ''}><span>${v}${a ? '<span class="oculto"> (agotado)</span>' : ''}</span></label>`; }).join('');
      op.addEventListener('change', e => {
        elegida = e.target.value; estado(); history.replaceState(null, '', '?' + new URLSearchParams({ p: p.id, v: elegida }));
        const im = $$('.pd__img')[orden.indexOf(NC.foto(p, elegida))]; if (!im) return;
        innerWidth >= 768 ? NC.ir(im.getBoundingClientRect().top + scrollY, .9) : im.parentElement.scrollTo({ left: im.offsetLeft, behavior: 'smooth' });
      });
    }
    /* La línea de Shop la escribe Shopify; aquí se calcula con el plan que la tienda publica hoy (desde $35, 2 pagos; desde $50, 4 pagos o 6 meses al 15 % anual) */
    const mes = v => v * .0125 / (1 - 1.0125 ** -6);
    $('[data-plazo]').innerHTML = p.precio < 35 ? `Paga a plazos en pedidos superiores a <b>${usd(35)}</b>` : p.precio < 50 ? `2 pagos de <b>${usd(p.precio / 2)}</b>` : `4 pagos, o desde <b>${usd(mes(p.precio))}</b>/mes`;
    let n = 1; cant($('[data-cant]'), v => n = v);
    if (!p.disponible) { $('[data-cant]').hidden = true; $('.pd__fila').style.gridTemplateColumns = '1fr'; }
    estado();
    const agrega = () => { if (!hay()) return; const v = varias ? elegida : ''; NC.carrito.agrega(p.id, n, v); NC.aviso(true, p.id, v); };
    $('[data-compra]').addEventListener('submit', e => { e.preventDefault(); agrega(); }); rapida.addEventListener('click', agrega);
    $('[data-comparte]').addEventListener('click', async e => { const t = e.currentTarget; try { if (navigator.share && !fino) await navigator.share({ title: p.nombre, url: location.href }); else { await navigator.clipboard.writeText(location.href); t.textContent = 'Enlace copiado'; setTimeout(() => t.textContent = 'Compartir', 2200); } } catch (_) { } });
    /* margen inferior enorme: solo cuenta como «fuera» cuando el botón quedó arriba, aunque se salte de golpe */
    let paso = false, enPie = false; const barra = () => $('[data-fija]').classList.toggle('abierto', p.disponible && paso && !enPie);
    new IntersectionObserver(([e]) => { paso = !e.isIntersecting; barra(); }, { rootMargin: '0px 0px 99999px 0px' }).observe(b);
    new IntersectionObserver(([e]) => { enPie = e.isIntersecting; barra(); }).observe($('.pie'));
    const rel = PR.filter(x => x.id !== p.id && x.disponible).sort((a, c) => (c.coleccion === p.coleccion) - (a.coleccion === p.coleccion)).slice(0, 4); $('[data-relacionados]').innerHTML = rel.map(x => NC.tarjeta(x)).join('');
    /* ampliar: la imagen se abre en círculo desde donde se tocó y sigue al puntero */
    const lu = $('[data-lupa]'), li = $('img', lu); let vuelve;
    const cierra = () => { lu.classList.remove('abierto'); lu.inert = true; NC.lenis && NC.lenis.start(); vuelve && vuelve.focus({ preventScroll: true }); };
    pd.addEventListener('click', e => { const z = e.target.closest('[data-zoom]'); if (!z) return; vuelve = z; const r = z.getBoundingClientRect(); lu.style.setProperty('--zx', `${e.clientX || r.left + r.width / 2}px`); lu.style.setProperty('--zy', `${e.clientY || r.top + r.height / 2}px`); li.src = $('img', z).src; li.alt = p.nombre; lu.inert = false; lu.offsetWidth; lu.classList.add('abierto'); NC.lenis && NC.lenis.stop(); $('button', lu).focus({ preventScroll: true }); });
    lu.addEventListener('pointermove', e => { lu.style.setProperty('--px', `${(.5 - e.clientX / innerWidth) * 24}%`); lu.style.setProperty('--py', `${(.5 - e.clientY / innerHeight) * 24}%`); }); lu.addEventListener('click', cierra); addEventListener('keydown', e => e.key === 'Escape' && lu.classList.contains('abierto') && cierra());
    if (!quieto) { gsap.fromTo('.pd__img img', { scale: 1.1 }, { scale: 1, duration: 1.4 }); gsap.fromTo('.pd h1', { opacity: 0, fontStretch: '78%' }, { opacity: 1, fontStretch: '116%', duration: 1.1 }); gsap.fromTo('.pd__fijo > *:not(h1)', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .8, stagger: .045, delay: .12, clearProps: 'all' }); }
    /* las preguntas se crean aquí: se les da el mismo movimiento */
    $$('[data-detalles] details').forEach(d => { const s = $('summary', d), c = $('.resp', d); s.addEventListener('click', e => { if (quieto) return; e.preventDefault(); if (d.open) gsap.to(c, { height: 0, duration: .32, ease: 'power3.out', onComplete() { d.open = false; c.style.height = ''; } }); else { d.open = true; gsap.fromTo(c, { height: 0 }, { height: c.scrollHeight, duration: .5, onComplete() { c.style.height = ''; } }); } }); });
  }

  /* Carrito ------------------------------------------------------------------ */
  const ca = $('[data-carrito]');
  if (ca) {
    const pinta = () => {
      const c = NC.carrito.lee(), ls = $('[data-lineas]', ca); $('[data-lleno]', ca).hidden = !c.length; $('[data-vacio]', ca).hidden = !!c.length;
      ls.replaceChildren(...c.map((x, i) => {
        const p = PR.find(y => y.id === x.id), li = document.createElement('li'); li.className = 'renglon';
        li.innerHTML = `<a href="producto.html?p=${p.id}"><img src="media/producto/${NC.foto(p, x.v)}-480.webp" width="150" height="150" alt=""></a><div class="renglon__medio"><h2 class="t4"><a href="producto.html?p=${p.id}">${p.nombre}</a></h2>${x.v ? `<p>${x.v}</p>` : ''}<p>${usd(p.precio)}</p><div class="renglon__fila"><div class="cant"><button type="button" aria-label="Quitar uno de ${p.nombre}">−</button><input type="number" value="${x.n}" min="1" inputmode="numeric" aria-label="Cantidad de ${p.nombre}"><button type="button" aria-label="Agregar uno de ${p.nombre}">+</button></div><button class="enlace" type="button" data-quita>Eliminar</button></div></div><p class="renglon__tot">${usd(p.precio * x.n)}</p>`;
        cant($('.cant', li), v => { const k = NC.carrito.lee(); k[i].n = v; NC.carrito.guarda(k); $('.renglon__tot', li).textContent = usd(p.precio * v); total(); });
        $('[data-quita]', li).onclick = () => { const quita = () => { const k = NC.carrito.lee(); k.splice(i, 1); NC.carrito.guarda(k); pinta(); }; quieto ? quita() : gsap.to(li, { height: 0, paddingBlock: 0, opacity: 0, duration: .45, ease: 'power3.inOut', onComplete: quita }); };
        return li;
      })); total();
    };
    const total = () => $('[data-total]', ca).textContent = usd(NC.carrito.lee().reduce((s, x) => s + x.n * PR.find(p => p.id === x.id).precio, 0));
    pinta(); $('[data-pagar]', ca).addEventListener('click', () => NC.nota('Aquí se abre la pantalla de pago de Shopify.'));
    if (!quieto) gsap.fromTo('.car .col__t', { opacity: 0, fontStretch: '78%' }, { opacity: 1, fontStretch: '122%', duration: 1.2 });
  }

  /* Búsqueda ------------------------------------------------------------------- */
  const bu = $('[data-buscar]');
  if (bu) {
    const q = $('input', bu); q.value = par.get('q') || '';
    const pinta = () => { const r = NC.busca(q.value), t = q.value.trim(); $('[data-n]', bu).textContent = t ? `${r.p.length} ${r.p.length === 1 ? 'resultado' : 'resultados'} para «${t}»` : 'Escribe el nombre de un producto o tratamiento.'; $('[data-pag]', bu).innerHTML = t ? r.g.map(g => `<a class="enlace" href="${g[1]}">${g[0]}</a>`).join('') : ''; $('[data-res]', bu).innerHTML = (t ? r.p : []).map(p => NC.tarjeta(p)).join(''); const k = $$('[data-res] > *', bu); if (!quieto && k.length) gsap.fromTo(k, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .6, stagger: .03 }); };
    $('form', bu).addEventListener('submit', e => { e.preventDefault(); history.replaceState(null, '', '?q=' + encodeURIComponent(q.value)); pinta(); }); q.addEventListener('input', pinta); pinta();
  }

  /* Colecciones: la foto redonda cambia con el nombre activo */
  const cs = $('[data-cols]');
  if (cs) { const a = $$('a', cs), f = $$('.cols__foto img', cs), act = i => { if (a[i].classList.contains('activo')) return; a.forEach((x, k) => x.classList.toggle('activo', k === i)); f.forEach(x => { x.classList.toggle('previa', x.classList.contains('activo')); x.classList.remove('activo'); }); f[i].classList.remove('previa'); f[i].offsetWidth; f[i].classList.add('activo'); }; a[0].classList.add('activo'); a.forEach((x, i) => ['pointerenter', 'focus'].forEach(ev => x.addEventListener(ev, () => act(i)))); }

  /* 404: el cero es el punto; persigue al puntero */
  const e4 = $('[data-404]');
  if (e4 && !quieto) { const o = $('.p404__o'); gsap.fromTo(o, { scale: 0 }, { scale: 1, duration: 1.2, ease: 'elastic.out(1,.6)', delay: .2 }); gsap.fromTo('.p404__n span', { fontStretch: '78%', opacity: 0 }, { fontStretch: '122%', opacity: 1, duration: 1.1 }); if (fino) { const x = gsap.quickTo(o, 'x', { duration: .9, ease: 'power3' }), y = gsap.quickTo(o, 'y', { duration: .9, ease: 'power3' }); e4.addEventListener('pointermove', e => { x((e.clientX / innerWidth - .5) * 120); y((e.clientY / innerHeight - .5) * 90); }); } }
})();
