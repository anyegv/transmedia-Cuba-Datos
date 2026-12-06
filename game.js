/* Un mes en Cuba: gira la ruleta — lógica del juego
   Sin cuentas, sin nombres y sin servidor: no se guarda ningún dato personal. */
(() => {
  'use strict';

  const { CONFIG, VIDAS, EQUIPOS, PRODUCTOS, REQUISITOS, AGUA, SALUD, CONTEXTO, GENERALES, FUENTES } = window.DATOS;
  const $ = (id) => document.getElementById(id);
  const pantalla = $('pantalla');
  const reducir = Boolean(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const PASOS = ['Mercado', 'Apagón', 'Agua', 'Imprevisto', 'Salud', 'Resultado'];
  const producto = (id) => PRODUCTOS.find((p) => p.id === id);

  /* ---------- utilidades ---------- */
  function h(tag, props = {}, ...hijos) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v === false || v == null) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
    for (const hijo of hijos.flat(Infinity)) {
      if (hijo == null || hijo === false) continue;
      el.append(hijo.nodeType ? hijo : document.createTextNode(String(hijo)));
    }
    return el;
  }

  // Solo se usa con SVG escrito aquí (nunca con texto de la persona).
  function svg(texto) {
    const t = document.createElement('template');
    t.innerHTML = texto.trim();
    return t.content.firstChild;
  }

  function fmt(n) {
    const s = String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (n < 0 ? '−' : '') + s;
  }
  function corto(n) { return n >= 100000 ? fmt(Math.round(n / 1000)) + ' mil' : fmt(n); }

  function mostrar(...nodos) {
    pantalla.replaceChildren(...nodos);
    pantalla.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  const tarjeta = (clase, ...hijos) => h('section', { class: 'tarjeta ' + clase }, ...hijos);
  const titulo = (emoji, texto) => h('h2', {}, h('span', { class: 'em', 'aria-hidden': 'true' }, emoji), texto);

  /* ---------- sonido: suave, sintetizado, sin fondo continuo ---------- */
  const Sonido = (() => {
    let ctx = null, activo = true, turno = 0;
    const PENTA = [523.25, 587.33, 659.25, 783.99, 880];
    try { activo = localStorage.getItem('ss_sonido') !== '0'; } catch { /* sin almacenamiento */ }

    function iniciar() {
      if (!ctx) {
        try { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); } catch { ctx = null; }
      }
      if (ctx && ctx.state === 'suspended') ctx.resume();
    }
    // Nota "de marimba": ataque rápido, caída suave
    function pluck(f, dur, vol, retraso) {
      if (!activo || !ctx) return;
      const t = ctx.currentTime + (retraso || 0);
      [[f, 'triangle', 1], [f * 2, 'sine', 0.25]].forEach(([fr, tipo, k]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = tipo; o.frequency.value = fr;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol * k, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.03);
      });
    }
    function deslizar(f0, f1, dur, vol) {
      if (!activo || !ctx) return;
      const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.03);
    }
    const arpegio = (notas, vol, paso) => notas.forEach((f, i) => pluck(f, 0.35, vol, i * (paso || 0.11)));

    return {
      iniciar,
      get activo() { return activo; },
      alternar() {
        activo = !activo;
        try { localStorage.setItem('ss_sonido', activo ? '1' : '0'); } catch { /* ignorar */ }
        if (activo) iniciar();
        return activo;
      },
      clic() { pluck(PENTA[turno++ % PENTA.length], 0.16, 0.05); },
      tic() { pluck(1400, 0.04, 0.012); },
      listo() { arpegio([523.25, 659.25, 783.99], 0.05); },
      apagon() { deslizar(660, 220, 0.9, 0.05); },
      luz() { arpegio([392, 523.25, 659.25], 0.045, 0.1); },
      perdida() { pluck(330, 0.3, 0.045); pluck(262, 0.4, 0.045, 0.16); },
      bien() { arpegio([523.25, 659.25, 783.99, 1046.5], 0.05, 0.12); },
      mal() { arpegio([392, 349.23, 293.66], 0.04, 0.2); }
    };
  })();

  /* ---------- ilustraciones ---------- */
  function figura(cx, base, s, cls) {
    const r = 7 * s, w = 18 * s, hh = 30 * s;
    return `<circle class="${cls}" cx="${cx}" cy="${base - hh - r + 2}" r="${r}"/>` +
           `<rect class="${cls}" x="${cx - w / 2}" y="${base - hh}" width="${w}" height="${hh}" rx="${8 * s}"/>`;
  }
  function gatito(cx, base) {
    return `<ellipse class="gato" cx="${cx}" cy="${base - 5}" rx="9" ry="5.5"/>` +
           `<circle class="gato" cx="${cx + 8}" cy="${base - 12}" r="5"/>` +
           `<polygon class="gato" points="${cx + 4},${base - 15} ${cx + 5},${base - 21} ${cx + 8},${base - 16}"/>` +
           `<polygon class="gato" points="${cx + 9},${base - 16} ${cx + 12},${base - 21} ${cx + 13},${base - 15}"/>`;
  }
  function avatarVida(v) {
    const items = [];
    for (let i = 0; i < v.adultos; i++) items.push({ k: 'a', cls: i % 2 ? 'av2' : 'av1' });
    for (let i = 0; i < v.mayores; i++) items.push({ k: 'm', cls: 'av4' });
    for (let i = 0; i < v.ninos; i++) items.push({ k: 'n', cls: i % 2 ? 'av5' : 'av3' });
    if (v.mascota) items.push({ k: 'g' });
    const n = items.length, slot = 110 / n, esc = n > 5 ? 0.66 : n > 3 ? 0.82 : 1;
    let partes = '';
    items.forEach((it, i) => {
      const x = 5 + slot * (i + 0.5);
      if (it.k === 'g') partes += gatito(x - 4, 58);
      else partes += figura(x, 58, it.k === 'n' ? esc * 0.62 : it.k === 'm' ? esc * 0.9 : esc, it.cls);
    });
    return svg(`<svg viewBox="0 0 120 62" role="img" aria-label="${v.titulo}">${partes}</svg>`);
  }

  function calle() {
    const edif = [
      [4, 56, 72, 'f1', 3, 3], [62, 48, 92, 'f2', 2, 4], [112, 60, 62, 'f3', 3, 2],
      [174, 50, 100, 'f4', 2, 4], [226, 58, 76, 'f1', 3, 3], [286, 70, 58, 'f2', 3, 2]
    ];
    let partes = '<rect class="cielo" x="0" y="0" width="360" height="120"/>';
    edif.forEach(([x, w, alto, cls, cols, filas], bi) => {
      const y = 120 - alto;
      partes += `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${alto}" rx="3"/>`;
      for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
        const vx = x + 8 + c * ((w - 16) / cols) + 2, vy = y + 10 + f * 20;
        const enc = bi === 3 && f === 1 && c === 0;
        partes += `<rect class="${enc ? 'luz' : 'ventana'}" x="${vx}" y="${vy}" width="9" height="13" rx="4"/>`;
      }
    });
    return svg(`<svg viewBox="0 0 360 120" role="img" aria-label="Fachadas de una calle cubana. Solo una ventana tiene la luz encendida.">${partes}</svg>`);
  }

  function bombillo() {
    return svg(`<svg class="bombillo" viewBox="0 0 64 72" aria-hidden="true">
      <g class="rayos"><line x1="32" y1="2" x2="32" y2="9"/><line x1="8" y1="16" x2="13" y2="20"/><line x1="56" y1="16" x2="51" y2="20"/><line x1="4" y1="38" x2="11" y2="38"/><line x1="60" y1="38" x2="53" y2="38"/></g>
      <path class="vidrio" d="M32 14c-10 0-17 7-17 16 0 6 3 10 6 14 2 2 3 5 3 8h16c0-3 1-6 3-8 3-4 6-8 6-14 0-9-7-16-17-16z"/>
      <rect class="base" x="24" y="52" width="16" height="6" rx="2"/><rect class="base" x="26" y="60" width="12" height="6" rx="3"/>
    </svg>`);
  }

  function ruedaSvg() {
    const R = 140, C = 150, n = VIDAS.length, paso = 360 / n;
    const pt = (a, r) => [C + r * Math.sin(a * Math.PI / 180), C - r * Math.cos(a * Math.PI / 180)];
    let s = '';
    VIDAS.forEach((v, i) => {
      const a0 = i * paso, a1 = (i + 1) * paso, m = a0 + paso / 2;
      const [x0, y0] = pt(a0, R), [x1, y1] = pt(a1, R), [ex, ey] = pt(m, R * 0.79), [tx, ty] = pt(m, R * 0.57);
      s += `<path class="sl s${i % 12}" d="M${C} ${C} L${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z"/>` +
           `<text class="ic" x="${ex.toFixed(1)}" y="${ey.toFixed(1)}">${v.icono}</text>` +
           `<text class="mo" x="${tx.toFixed(1)}" y="${ty.toFixed(1)}">${corto(v.ingreso)}</text>`;
    });
    s += `<circle class="centro" cx="${C}" cy="${C}" r="20"/>`;
    const minimo = fmt(Math.min(...VIDAS.map((v) => v.ingreso))), maximo = fmt(Math.max(...VIDAS.map((v) => v.ingreso)));
    return svg(`<svg class="rueda" id="rueda" viewBox="0 0 300 300" role="img" aria-label="Ruleta con ${n} vidas posibles en Cuba, de ${minimo} a ${maximo} pesos al mes">${s}</svg>`);
  }

  /* ---------- estado ---------- */
  let estado = null;
  let saldoMostrado = 0;
  let raf = 0;
  let rotActual = 0;

  const personas = (v) => v.adultos + v.mayores + v.ninos;
  const tieneEnergia = (v) => v.equipo.length > 0;

  function estadoNuevo(vida) {
    return {
      vida, saldo: vida.ingreso, horas: CONFIG.HORAS_INICIO, horasGastadas: 0,
      comprado: {}, cantidades: {}, perdidas: {}, extras: [], eventos: [],
      apagon: null, agua: null, salud: null, combustible: 0,
      vecina: !tieneEnergia(vida) && Math.random() < CONFIG.PROB_VECINA
    };
  }
  function gastarHoras(n) {
    const antes = estado.horas;
    estado.horas = Math.max(0, estado.horas - n);
    estado.horasGastadas += antes - estado.horas;
  }

  function animarSaldo(desde, hasta) {
    const out = $('hud-saldo');
    cancelAnimationFrame(raf);
    if (reducir || desde === hasta) { out.textContent = fmt(hasta); saldoMostrado = hasta; return; }
    const t0 = performance.now(), dur = 450;
    const paso = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      out.textContent = fmt(desde + (hasta - desde) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(paso); else saldoMostrado = hasta;
    };
    raf = requestAnimationFrame(paso);
  }

  function actualizarHud(saldoVista, indicePaso) {
    const saldo = saldoVista != null ? saldoVista : estado.saldo;
    if (saldo !== saldoMostrado) animarSaldo(saldoMostrado, saldo);
    $('hud-saldo').classList.toggle('deuda', saldo < 0);
    const pct = Math.max(0, Math.min(100, (estado.horas / CONFIG.HORAS_INICIO) * 100));
    $('hud-relleno').style.width = pct + '%';
    $('hud-relleno').classList.toggle('bajo', pct <= 30);
    $('hud-horas').textContent = estado.horas + ' h';
    $('hud-barra').setAttribute('aria-valuenow', String(estado.horas));
    if (indicePaso != null) {
      [...$('pasos').children].forEach((li, i) => {
        li.className = i < indicePaso ? 'hecho' : (i === indicePaso ? 'actual' : '');
        if (i === indicePaso) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
    }
  }

  function iniciarHud() {
    $('hud').hidden = false;
    $('hud-hogar').textContent = 'Saldo · ' + estado.vida.corto;
    $('pasos').replaceChildren(...PASOS.map((p) => h('li', { title: p })));
    saldoMostrado = estado.saldo;
    $('hud-saldo').textContent = fmt(estado.saldo);
    actualizarHud(null, 0);
  }

  /* ---------- inicio y ruleta ---------- */
  function pantallaInicio() {
    document.body.classList.remove('apagon');
    $('hud').hidden = true;
    estado = null;

    const rueda = ruedaSvg();
    const zona = h('div', { id: 'zona' });
    const btnGirar = h('button', { type: 'button', class: 'btn', onclick: girar }, 'Girar la ruleta');
    zona.append(btnGirar);

    let girando = false;
    function girar() {
      if (girando) return;
      girando = true; btnGirar.disabled = true;
      Sonido.iniciar(); Sonido.clic();

      const total = VIDAS.reduce((s, v) => s + (v.peso || 1), 0);
      let r = Math.random() * total, idx = 0;
      for (let i = 0; i < VIDAS.length; i++) { r -= VIDAS[i].peso || 1; if (r <= 0) { idx = i; break; } }

      const paso = 360 / VIDAS.length;
      const mid = idx * paso + paso / 2, jitter = (Math.random() - 0.5) * paso * 0.6;
      const objetivo = ((360 - (mid + jitter)) % 360 + 360) % 360;
      const actual = ((rotActual % 360) + 360) % 360;
      const delta = (objetivo - actual + 360) % 360;
      rotActual += 360 * 5 + delta;

      if (reducir) {
        rueda.style.transition = 'none';
        rueda.style.transform = `rotate(${rotActual}deg)`;
        girando = false; mostrarVida(VIDAS[idx]);
        return;
      }
      rueda.style.transition = '';
      rueda.style.transform = `rotate(${rotActual}deg)`;
      const ticks = 32;
      for (let k = 1; k <= ticks; k++) setTimeout(() => Sonido.tic(), 4600 * (1 - Math.pow(1 - k / ticks, 2)));
      setTimeout(() => { girando = false; Sonido.listo(); mostrarVida(VIDAS[idx]); }, 5000);
    }

    function mostrarVida(v) {
      const eq = h('ul', { class: 'equipo', 'aria-label': 'Equipo para los apagones' },
        v.equipo.length
          ? v.equipo.map((e) => h('li', {}, EQUIPOS[e].icono + ' ' + EQUIPOS[e].nombre))
          : h('li', { class: 'nada' }, 'Sin planta, batería ni paneles'));
      zona.replaceChildren(
        h('div', { class: 'vida', role: 'status' },
          h('div', { class: 'av' }, avatarVida(v)),
          h('h2', {}, v.titulo),
          h('p', {}, v.desc),
          h('p', { class: 'monto' }, fmt(v.ingreso) + ' CUP al mes'),
          eq,
          v.supuesto ? h('p', { class: 'aviso' }, v.supuestoTexto) : null
        ),
        h('button', { type: 'button', class: 'btn', onclick: () => { Sonido.clic(); comenzar(v); } }, 'Empezar con esta vida'),
        h('button', { type: 'button', class: 'btn secundario', onclick: () => { Sonido.clic(); zona.replaceChildren(btnGirar); btnGirar.disabled = false; } }, 'Girar otra vez')
      );
    }

    mostrar(tarjeta('t-inicio',
      h('div', { class: 'portada' }, calle()),
      h('h1', {}, 'Un mes en Cuba'),
      h('p', {}, 'La ruleta te asigna una vida. Un día del juego equivale a un mes: vas al mercado, aguantas un apagón, buscas agua, te sale un imprevisto y alguien se enferma. Al final, comparas con los datos.'),
      h('div', { class: 'ruleta' }, rueda, h('div', { class: 'puntero', 'aria-hidden': 'true' })),
      zona,
      h('p', { class: 'nota' }, 'Todas las vidas tienen la misma probabilidad. La ruleta no refleja cuántas personas viven en cada situación.')
    ));
  }

  function comenzar(vida) {
    estado = estadoNuevo(vida);
    iniciarHud();
    pantallaMercado();
  }

  /* ---------- mercado ---------- */
  function pantallaMercado() {
    document.body.classList.remove('apagon');
    const v = estado.vida, n = personas(v);
    const q = {};
    const productos = PRODUCTOS.filter((p) => !p.soloMascota || v.mascota);
    productos.forEach((p) => { q[p.id] = 0; });
    const necArroz = REQUISITOS.arroz * n, necProt = REQUISITOS.proteina * n;

    const total = () => productos.reduce((s, p) => s + p.precio * q[p.id], 0);
    const refs = {};
    const totalOut = h('span', {}, '0 CUP');
    const quedaOut = h('span', {}, fmt(estado.saldo) + ' CUP');
    const btnSeguir = h('button', { type: 'button', class: 'btn' }, 'Ir sin comprar');

    const arrozTxt = h('span', {}), protTxt = h('span', {});
    const arrozBar = h('div', {}), protBar = h('div', {});
    const metaArroz = h('div', { class: 'meta' }, h('span', {}, 'Arroz: ', arrozTxt), h('div', { class: 'tira' }, arrozBar));
    const metaProt = h('div', { class: 'meta' }, h('span', {}, 'Proteína: ', protTxt), h('div', { class: 'tira' }, protBar));

    function refrescar() {
      const disponible = estado.saldo - total();
      totalOut.textContent = fmt(total()) + ' CUP';
      quedaOut.textContent = fmt(disponible) + ' CUP';
      actualizarHud(disponible, 0);
      btnSeguir.textContent = total() > 0 ? 'Continuar' : 'Ir sin comprar';
      const arroz = q.arroz || 0;
      const prot = productos.reduce((s, p) => s + (p.proteina || 0) * q[p.id], 0);
      arrozTxt.textContent = arroz + ' de ' + necArroz + ' lb';
      protTxt.textContent = prot + ' de ' + necProt + ' porciones';
      arrozBar.style.width = Math.min(100, (arroz / necArroz) * 100) + '%';
      protBar.style.width = Math.min(100, (prot / necProt) * 100) + '%';
      metaArroz.classList.toggle('ok', arroz >= necArroz);
      metaProt.classList.toggle('ok', prot >= necProt);
      productos.forEach((p) => {
        refs[p.id].n.textContent = q[p.id];
        refs[p.id].menos.disabled = q[p.id] === 0;
        refs[p.id].mas.disabled = p.precio > disponible || q[p.id] >= CONFIG.MAX_UNIDADES;
      });
    }

    const ul = h('ul', { class: 'productos' });
    productos.forEach((p) => {
      const out = h('output', { 'aria-live': 'polite' }, '0');
      const menos = h('button', { type: 'button', 'aria-label': 'Quitar ' + p.nombre, onclick: () => { q[p.id]--; Sonido.clic(); refrescar(); } }, '−');
      const mas = h('button', { type: 'button', 'aria-label': 'Añadir ' + p.nombre, onclick: () => { q[p.id]++; Sonido.clic(); refrescar(); } }, '+');
      refs[p.id] = { n: out, menos, mas };
      ul.append(h('li', {},
        h('span', { class: 'icono', 'aria-hidden': 'true' }, p.icono),
        h('span', {},
          h('span', { class: 'prod-nombre' }, p.nombre),
          h('span', { class: 'prod-precio' }, fmt(p.precio) + ' CUP'),
          h('span', { class: 'prod-rango' }, p.ilustrativo ? 'precio ilustrativo' : 'visto entre ' + p.rango),
          p.perecedero ? h('span', { class: 'prod-nota' }, 'Se echa a perder sin nevera') : null
        ),
        h('span', { class: 'cantidad' }, menos, out, mas)
      ));
    });

    btnSeguir.addEventListener('click', () => {
      Sonido.clic();
      estado.comprado = { ...q };
      estado.saldo -= total();
      pantallaApagon();
    });

    mostrar(tarjeta('t-mercado',
      titulo('🛒', 'El mercado'),
      h('p', {}, 'Precios de sep–nov 2026. Para ' + (n === 1 ? 'una persona' : n + ' personas') +
        ' el juego pide, como mínimo, ' + REQUISITOS.arroz + ' libras de arroz y ' + REQUISITOS.proteina + ' porciones de proteína por persona.'),
      h('div', { class: 'metas' }, metaArroz, metaProt),
      ul,
      h('div', { class: 'total-linea' }, h('span', {}, 'Total de la compra'), totalOut),
      h('div', { class: 'total-linea fuerte' }, h('span', {}, 'Te quedaría'), quedaOut),
      btnSeguir
    ));
    refrescar();
  }

  /* ---------- apagón ---------- */
  const perecederasCompradas = () => PRODUCTOS.filter((p) => p.perecedero && (estado.comprado[p.id] || 0) > 0);

  function resolverApagon(modo) {
    // modo: 'energia' (se salva todo), 'cocinar' (la mitad), 'nada' (se pierde lo fresco)
    estado.cantidades = {}; estado.perdidas = {};
    PRODUCTOS.forEach((p) => {
      const nn = estado.comprado[p.id] || 0;
      if (!nn) return;
      let queda = nn;
      if (p.perecedero) {
        if (modo === 'cocinar') queda = Math.floor(nn / 2);
        else if (modo === 'nada') queda = 0;
      }
      if (queda > 0) estado.cantidades[p.id] = queda;
      if (queda < nn) estado.perdidas[p.id] = nn - queda;
    });
  }

  function pantallaApagon() {
    actualizarHud(null, 1);
    const v = estado.vida;
    const frescas = perecederasCompradas();
    const litros = CONFIG.HORAS_APAGON * CONFIG.LITROS_POR_HORA;
    const costoPlanta = litros * CONFIG.PRECIO_GASOLINA;

    Sonido.apagon();
    document.body.classList.add('apagon');

    function elegir(modo, coste, horas, clave) {
      Sonido.clic();
      resolverApagon(modo);
      estado.apagon = clave;
      if (coste) { estado.saldo -= coste; estado.combustible = coste; }
      if (horas) gastarHoras(horas);
      const perdio = Object.keys(estado.perdidas).length > 0;
      pantallaAgua(perdio);
    }

    const opciones = [];
    if (v.equipo.includes('ecoflow')) {
      opciones.push(h('button', { type: 'button', class: 'opcion', onclick: () => elegir('energia', 0, 0, 'ecoflow') },
        h('strong', {}, v.equipo.includes('paneles') ? 'Encender la EcoFlow (se recarga con tus paneles)' : 'Encender la EcoFlow'),
        h('span', {}, 'Gratis · la nevera sigue funcionando')));
    }
    if (v.equipo.includes('planta')) {
      const falta = costoPlanta > estado.saldo;
      opciones.push(h('button', { type: 'button', class: 'opcion', disabled: falta, onclick: () => elegir('energia', costoPlanta, 0, 'planta') },
        h('strong', {}, 'Poner la planta eléctrica'),
        h('span', {}, litros + ' litros de gasolina · ' + fmt(costoPlanta) + ' CUP' + (falta ? ' · no te alcanza' : ''))));
    }
    if (frescas.length) {
      if (estado.vecina) {
        opciones.push(h('button', { type: 'button', class: 'opcion', onclick: () => elegir('energia', 0, CONFIG.HORAS_VECINA, 'vecina') },
          h('strong', {}, 'Llevar lo fresco a la vecina que tiene batería'),
          h('span', {}, 'Pierdes ' + CONFIG.HORAS_VECINA + ' horas · se salva todo, pero le debes un favor')));
      }
      opciones.push(h('button', { type: 'button', class: 'opcion', onclick: () => elegir('cocinar', 0, CONFIG.HORAS_COCINAR, 'cocinar') },
        h('strong', {}, 'Cocinar a la carrera lo que se pueda'),
        h('span', {}, 'Pierdes ' + CONFIG.HORAS_COCINAR + ' horas · salvas la mitad de lo fresco')));
      opciones.push(h('button', { type: 'button', class: 'opcion', onclick: () => elegir('nada', 0, 0, 'nada') },
        h('strong', {}, 'No hacer nada'),
        h('span', {}, 'Se pierde todo lo fresco')));
    } else {
      opciones.push(h('button', { type: 'button', class: 'btn', onclick: () => elegir('nada', 0, 0, 'sin-fresco') }, 'Continuar'));
    }

    const estadoEquipo = tieneEnergia(v)
      ? 'Tienes con qué sostener la luz: ' + v.equipo.map((e) => EQUIPOS[e].nombre.toLowerCase()).join(', ') + '.'
      : 'No tienes planta, batería ni paneles.' + (estado.vecina ? ' Una vecina sí tiene batería.' : ' Ningún vecino cercano tiene batería.');

    mostrar(tarjeta('t-apagon',
      bombillo(),
      h('div', { class: 'alerta', role: 'alert' },
        h('h2', {}, 'Apagón de ' + CONFIG.HORAS_APAGON + ' horas'),
        h('p', {}, 'La nevera no funciona y los alimentos frescos corren peligro.')
      ),
      h('p', {}, estadoEquipo),
      frescas.length
        ? h('p', {}, 'En peligro: ', frescas.map((p, i) => [(estado.comprado[p.id] + ' × ' + p.nombre.toLowerCase()), i < frescas.length - 1 ? ', ' : '']), '.')
        : h('p', { class: 'suave' }, 'No compraste nada que se eche a perder.'),
      h('p', { class: 'suave' }, CONTEXTO.apagon),
      opciones
    ));
  }

  /* ---------- agua ---------- */
  function opcion(titulo_, detalle, onclick, desactivada) {
    return h('button', { type: 'button', class: 'opcion', disabled: Boolean(desactivada), onclick: () => { Sonido.clic(); onclick(); } },
      h('strong', {}, titulo_), h('span', {}, detalle));
  }

  function pantallaAgua(huboPerdida) {
    document.body.classList.remove('apagon');
    Sonido.luz();
    if (huboPerdida) setTimeout(() => Sonido.perdida(), 450);
    actualizarHud(null, 2);
    const v = estado.vida;
    const perdidos = Object.keys(estado.perdidas);
    const costoPerdido = perdidos.reduce((s, id) => s + producto(id).precio * estado.perdidas[id], 0);

    const opciones = [];
    if (tieneEnergia(v)) opciones.push(opcion('Bombear agua con tu equipo', 'Gratis · sin esperar', () => { estado.agua = 'bomba'; pantallaImprevisto(); }));
    opciones.push(
      opcion('Esperar el camión cisterna', 'Gratis · pierdes ' + AGUA.horasCisterna + ' horas', () => { estado.agua = 'cisterna'; gastarHoras(AGUA.horasCisterna); pantallaImprevisto(); }),
      opcion('Comprar una botella de 5 litros en la bodega', fmt(AGUA.botella) + ' CUP', () => { estado.agua = 'botella'; estado.saldo -= AGUA.botella; pantallaImprevisto(); }),
      opcion('No hacer nada', 'Sin costo · sin agua para cocinar', () => { estado.agua = 'nada'; pantallaImprevisto(); })
    );

    mostrar(tarjeta('t-agua',
      huboPerdida
        ? h('div', { class: 'alerta' }, h('p', {}, 'Se perdió: ',
            perdidos.map((id, i) => [h('span', { class: 'perdido' }, estado.perdidas[id] + ' × ' + producto(id).nombre.toLowerCase()), i < perdidos.length - 1 ? ', ' : '']),
            '. Son ' + fmt(costoPerdido) + ' CUP.'))
        : null,
      titulo('💧', 'El agua'),
      h('p', {}, 'Volvió la luz, pero el bombeo tarda. ¿Cómo consigues agua para cocinar y beber?'),
      opciones
    ));
  }

  /* ---------- imprevisto ---------- */
  function costoFlan() {
    const f = CONFIG.FLAN;
    return Math.round(f.huevos * (producto('huevos').precio / 30) + f.azucarLb * producto('azucar').precio + f.lecheFraccionKg * producto('leche').precio);
  }

  function pantallaImprevisto() {
    actualizarHud(null, 3);
    const v = estado.vida, n = personas(v);
    const pool = ['visita', 'oferta'];
    if (v.ninos > 0) pool.push('cumple');
    const tipo = pool[Math.floor(Math.random() * pool.length)];
    const seguir = () => pantallaSalud();
    let cuerpo, intro;

    if (tipo === 'cumple') {
      const costo = costoFlan(), falta = costo > estado.saldo;
      intro = ['🎂', 'Es el cumpleaños de uno de los niños', 'Quiere un flan. A los precios del juego, con ' + CONFIG.FLAN.huevos + ' huevos, ' + CONFIG.FLAN.azucarLb + ' libra de azúcar y ' + (CONFIG.FLAN.lecheFraccionKg * 1000) + ' g de leche en polvo, salen unos ' + fmt(costo) + ' CUP.'];
      cuerpo = [
        opcion('Hacer el flan', fmt(costo) + ' CUP · ' + CONFIG.FLAN.horas + ' horas' + (falta ? ' · no te alcanza' : ''), () => {
          estado.saldo -= costo; gastarHoras(CONFIG.FLAN.horas);
          estado.extras.push({ t: 'Flan de cumpleaños', m: costo }); estado.eventos.push('cumple'); seguir();
        }, falta),
        opcion('Una vela y un abrazo', 'Gratis', () => { estado.extras.push({ t: 'Cumpleaños sin flan', m: null }); estado.eventos.push('sin-cumple'); seguir(); })
      ];
    } else if (tipo === 'visita') {
      const V = CONFIG.VISITA;
      intro = ['🚪', 'Llega una visita a la hora de comer', 'Alguien de la familia llega sin avisar. Darle de comer son ' + V.arroz + ' libras de arroz y ' + V.proteina + ' porción de proteína de lo que tienes.'];
      cuerpo = [
        opcion('Compartir tu comida', 'Sale de tu despensa', () => {
          const a = Math.min(V.arroz, estado.cantidades.arroz || 0);
          if (a) estado.cantidades.arroz -= a;
          const conProt = PRODUCTOS.filter((p) => p.proteina && (estado.cantidades[p.id] || 0) > 0).sort((x, y) => x.proteina - y.proteina)[0];
          if (conProt) estado.cantidades[conProt.id] -= 1;
          estado.extras.push({ t: 'Compartiste comida con una visita', m: null }); estado.eventos.push('visita'); seguir();
        }),
        opcion('Decirle que hoy no se puede', 'No pierdes comida', () => { estado.extras.push({ t: 'No pudiste invitar a la visita', m: null }); estado.eventos.push('sin-visita'); seguir(); })
      ];
    } else {
      const O = CONFIG.OFERTA_ARROZ;
      const necesita = Math.max(0, REQUISITOS.arroz * n - (estado.cantidades.arroz || 0));
      const unidades = Math.min(necesita, Math.max(0, Math.floor(estado.saldo / O.precio)));
      const detalle = necesita === 0 ? 'Ya tienes arroz de sobra' : unidades === 0 ? 'No te alcanza para comprar' :
        'Pierdes ' + O.horas + ' horas · ' + unidades + ' lb por ' + fmt(unidades * O.precio) + ' CUP';
      intro = ['🏃', 'Te cuentan de arroz más barato', 'Hay un mercado donde la libra está a ' + O.precio + ' CUP, el precio más bajo que se vio, pero queda lejos. Ahora te faltan ' + necesita + ' libras.'];
      cuerpo = [
        opcion('Ir a comprar arroz', detalle, () => {
          const costo = unidades * O.precio;
          gastarHoras(O.horas); estado.saldo -= costo;
          estado.cantidades.arroz = (estado.cantidades.arroz || 0) + unidades;
          estado.extras.push({ t: unidades + ' × libra de arroz a ' + O.precio + ' (lejos)', m: costo }); estado.eventos.push('oferta'); seguir();
        }, necesita === 0 || unidades === 0),
        opcion('Quedarte en casa', 'No pierdes tiempo', () => { estado.eventos.push('sin-oferta'); seguir(); })
      ];
    }

    mostrar(tarjeta('t-imprevisto',
      titulo(intro[0], intro[1]),
      h('p', {}, intro[2]),
      cuerpo
    ));
  }

  /* ---------- salud ---------- */
  function pantallaSalud() {
    actualizarHud(null, 4);
    const v = estado.vida;
    const enfermo = personas(v) === 1 ? 'Te enfermas tú. Nadie puede ir a la farmacia por ti.'
      : v.ninos > 0 ? 'Uno de los niños amanece con fiebre.' : 'Tu pareja amanece con fiebre.';
    mostrar(tarjeta('t-salud',
      titulo('🩺', 'La salud'),
      h('div', { class: 'alerta', role: 'alert' }, h('p', {}, enfermo)),
      h('p', { class: 'suave' }, CONTEXTO.salud),
      opcion('Ir al médico de familia', 'Gratis · esperas ' + SALUD.horasMedico + ' horas', () => { estado.salud = 'medico'; gastarHoras(SALUD.horasMedico); pantallaResultado(); }),
      opcion('Comprar un medicamento en el mercado informal', fmt(SALUD.medicamento) + ' CUP', () => { estado.salud = 'medicina'; estado.saldo -= SALUD.medicamento; pantallaResultado(); }),
      opcion('Aguantar', 'Sin costo · riesgo de salud', () => { estado.salud = 'aguantar'; pantallaResultado(); })
    ));
  }

  /* ---------- evaluación ---------- */
  function evaluar() {
    const v = estado.vida, n = personas(v);
    const arroz = estado.cantidades.arroz || 0;
    const prot = PRODUCTOS.reduce((s, p) => s + (p.proteina || 0) * (estado.cantidades[p.id] || 0), 0);
    const necArroz = REQUISITOS.arroz * n, necProt = REQUISITOS.proteina * n;

    let alimentacion;
    if (estado.agua === 'nada') alimentacion = { ok: false, texto: 'Hay comida, pero sin agua no se puede cocinar.' };
    else if (arroz < necArroz) alimentacion = { ok: false, texto: 'Faltó arroz: ' + arroz + ' de ' + necArroz + ' libras.' };
    else if (prot < necProt) alimentacion = { ok: false, texto: 'Faltó proteína: ' + prot + ' de ' + necProt + ' porciones.' };
    else alimentacion = { ok: true, texto: 'Arroz y proteína suficientes para el mes del juego.' };

    const aguaR = estado.agua === 'nada' ? { ok: false, texto: 'Sin agua para cocinar ni beber.' }
      : estado.agua === 'bomba' ? { ok: true, texto: 'Bombeaste con tu equipo, sin esperar.' }
      : estado.agua === 'botella' ? { ok: true, texto: 'Pagaste agua en la bodega.' }
      : { ok: true, texto: 'Esperaste el camión cisterna y perdiste horas.' };

    const salud = estado.salud === 'aguantar' ? { ok: false, texto: 'Nadie atendió la enfermedad: riesgo para la salud.' }
      : estado.salud === 'medicina' ? { ok: true, texto: 'Compraste el medicamento (' + fmt(SALUD.medicamento) + ' CUP).' }
      : { ok: true, texto: 'Te atendieron tras una larga espera.' };

    const pilares = [alimentacion.ok, aguaR.ok, salud.ok].filter(Boolean).length;
    return { alimentacion, agua: aguaR, salud, pilares, cubrio: pilares === 3 && estado.saldo >= 0 };
  }

  function insignias() {
    const e = estado, lista = [];
    if (['ecoflow', 'planta'].includes(e.apagon)) lista.push('🔋 Tuviste luz propia');
    if (e.apagon === 'vecina') lista.push('🤝 Una vecina te guardó la comida');
    if (Object.keys(e.perdidas).length) lista.push('🌑 Perdiste comida en el apagón');
    if (e.eventos.includes('visita')) lista.push('🍚 Compartiste tu comida');
    if (e.eventos.includes('cumple')) lista.push('🎂 Hubo flan de cumpleaños');
    if (e.eventos.includes('oferta')) lista.push('🏃 Fuiste lejos por un mejor precio');
    if (e.horasGastadas >= 10) lista.push('⏳ Esperaste ' + e.horasGastadas + ' horas');
    if (e.saldo < 0) lista.push('🧾 Terminaste en deuda');
    if (e.vida.mascota && (e.cantidades.gato || 0) > 0) lista.push('🐱 El gato comió');
    return lista;
  }

  function fila(titulo_, r) {
    return h('li', {},
      h('span', { class: 'marca ' + (r.ok ? 'si' : 'no'), 'aria-label': r.ok ? 'Cubierto' : 'No cubierto' }, r.ok ? '✓' : '✗'),
      h('div', {}, h('strong', {}, titulo_), r.texto));
  }

  function ticket() {
    const filas = [];
    PRODUCTOS.forEach((p) => {
      const nn = estado.comprado[p.id] || 0;
      if (!nn) return;
      filas.push(h('div', { class: 'l' }, h('span', {}, nn + ' × ' + p.nombre.toLowerCase()), h('span', {}, fmt(nn * p.precio))));
      if (estado.perdidas[p.id]) filas.push(h('div', { class: 'l perdida' }, h('span', {}, estado.perdidas[p.id] + ' perdidas en el apagón'), h('span', {}, '')));
    });
    if (estado.combustible) filas.push(h('div', { class: 'l' }, h('span', {}, 'Gasolina para la planta'), h('span', {}, fmt(estado.combustible))));
    if (estado.agua === 'botella') filas.push(h('div', { class: 'l' }, h('span', {}, 'Botella de agua'), h('span', {}, fmt(AGUA.botella))));
    estado.extras.forEach((x) => filas.push(h('div', { class: x.m == null ? 'l nota-l' : 'l' }, h('span', {}, x.t), h('span', {}, x.m == null ? '' : fmt(x.m)))));
    if (estado.salud === 'medicina') filas.push(h('div', { class: 'l' }, h('span', {}, 'Medicamento'), h('span', {}, fmt(SALUD.medicamento))));
    if (!filas.length) filas.push(h('div', { class: 'l' }, h('span', {}, 'No gastaste nada'), h('span', {}, '0')));
    if (estado.vida.mascota && !(estado.cantidades.gato > 0)) filas.push(h('div', { class: 'l nota-l' }, h('span', {}, 'El gato se quedó sin comer'), h('span', {}, '')));
    filas.push(h('div', { class: 'l sep' }, h('span', {}, 'Saldo final'), h('span', {}, fmt(estado.saldo) + ' CUP')));
    return h('div', { class: 'ticket' }, h('h3', {}, 'Tu mes en un recibo'), filas);
  }

  /* ---------- resultado ---------- */
  function datosCanasta() {
    const v = estado.vida, n = personas(v);
    const canasta = CONFIG.CANASTA_ALIMENTARIA_POR_PERSONA * n;
    return {
      n, canasta,
      pct: Math.round((v.ingreso / canasta) * 100),
      pctEstatal: v.ingresoEstatal ? Math.round((v.ingresoEstatal / canasta) * 100) : null,
      veces: (v.ingreso / canasta).toFixed(1).replace('.', ',')
    };
  }
  const sustituir = (txt, d) => txt.replace('{pct}', d.pct).replace('{pctEstatal}', d.pctEstatal).replace('{personas}', d.n);

  function pantallaResultado() {
    actualizarHud(null, 5);
    const v = estado.vida, ev = evaluar(), d = datosCanasta(), medallas = insignias();
    const copia = { vida: v, saldo: estado.saldo, ev, d };
    if (ev.cubrio) Sonido.bien(); else Sonido.mal();

    const brecha = d.pct < 100
      ? h('div', { class: 'brecha' },
          h('p', { class: 'num' }, d.pct + '%'),
          h('p', {}, 'Tu hogar tenía ' + fmt(v.ingreso) + ' pesos al mes. La canasta alimentaria para ' +
            (d.n === 1 ? 'una persona' : d.n + ' personas') + ' necesitaba ' + fmt(d.canasta) + ' (en 2025; hoy sería más).'),
          h('div', { class: 'barras' },
            h('div', { class: 'fila tiene' }, 'Lo que entra: ' + fmt(v.ingreso), h('div', { class: 'tira' }, h('div', { style: 'width:' + Math.min(100, d.pct) + '%' }))),
            h('div', { class: 'fila necesita' }, 'Lo que haría falta: ' + fmt(d.canasta), h('div', { class: 'tira' }, h('div', { style: 'width:100%' })))))
      : h('div', { class: 'brecha' },
          h('p', { class: 'num' }, d.veces + '×'),
          h('p', {}, 'Tu hogar tenía ' + fmt(v.ingreso) + ' pesos al mes: ' + d.veces + ' veces la canasta alimentaria de ' + fmt(d.canasta) + ' (2025). Para ti el problema no es el dinero, sino cuánta energía y tiempo cuesta mantener la vida normal.'),
          v.supuesto ? h('p', { class: 'nota' }, v.supuestoTexto) : null);

    const lineas = [...v.datos.map((x) => ({ t: sustituir(x.t, d), f: x.f })), ...GENERALES];

    mostrar(tarjeta('t-resultado',
      h('span', { class: 'sello' + (ev.cubrio ? ' ok' : '') }, ev.cubrio ? 'Llegaste a fin de mes' : 'No alcanzó'),
      h('h2', {}, v.titulo),
      h('p', {}, ev.cubrio ? 'Cubriste alimentación, agua y salud.' : 'No pudiste cubrir los tres pilares sin endeudarte o renunciar a algo.'),
      medallas.length ? h('ul', { class: 'equipo insignias', 'aria-label': 'Lo que pasó en tu mes' }, medallas.map((m) => h('li', {}, m))) : null,
      h('ul', { class: 'pilares' }, fila('Alimentación', ev.alimentacion), fila('Agua', ev.agua), fila('Salud', ev.salud)),
      ticket(),
      brecha,
      h('h3', {}, 'Lo que dicen los datos'),
      h('ul', { class: 'lineas' }, lineas.map((l) => h('li', {}, l.t, h('span', { class: 'fte' }, 'Fuente: ' + l.f)))),
      h('button', { type: 'button', class: 'btn', id: 'btn-compartir', onclick: () => compartir(copia) }, 'Comparte tu resultado'),
      h('button', { type: 'button', class: 'btn secundario', onclick: () => { Sonido.clic(); comenzar(v); } }, 'Jugar otra vez con esta vida'),
      h('button', { type: 'button', class: 'btn secundario', onclick: () => { Sonido.clic(); pantallaInicio(); } }, 'Girar la ruleta otra vez')
    ));
  }

  /* ---------- compartir (imagen para Stories) ---------- */
  function dibujarImagen(r) {
    const c = document.createElement('canvas');
    c.width = 1080; c.height = 1920;
    const g = c.getContext('2d');
    const fondo = g.createLinearGradient(0, 0, 0, 1920);
    fondo.addColorStop(0, '#2A9D94'); fondo.addColorStop(1, '#26394A');
    g.fillStyle = fondo; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#F4C95D'; g.fillRect(90, 150, 120, 10);
    g.textBaseline = 'top';
    const texto = (t, x, y, size, peso, color, ancho) => {
      g.font = `${peso} ${size}px "Trebuchet MS", Arial, sans-serif`;
      g.fillStyle = color;
      let linea = '', yy = y;
      for (const w of t.split(' ')) {
        const prueba = linea ? linea + ' ' + w : w;
        if (ancho && g.measureText(prueba).width > ancho && linea) { g.fillText(linea, x, yy); yy += size * 1.2; linea = w; }
        else linea = prueba;
      }
      g.fillText(linea, x, yy);
      return yy + size * 1.2;
    };
    let y = 210;
    y = texto('Un mes en Cuba', 90, y, 84, 700, '#FFFFFF', 900);
    y = texto('Me tocó: ' + r.vida.titulo, 90, y + 10, 56, 400, '#E8F7F5', 900);
    y += 90;
    y = texto('Ingreso del hogar', 90, y, 48, 400, '#D5ECE9', 900);
    y = texto(fmt(r.vida.ingreso) + ' CUP', 90, y, 150, 700, '#FFFFFF', 900);
    y += 40;
    y = texto('Saldo final: ' + fmt(r.saldo) + ' CUP', 90, y, 64, 700, r.saldo < 0 ? '#FFC1B4' : '#FFFFFF', 900);
    y = texto(r.ev.pilares + ' de 3 pilares cubiertos', 90, y + 10, 56, 400, '#FFFFFF', 900);
    y += 70;
    const frase = r.d.pct < 100
      ? 'Mi hogar cubría el ' + r.d.pct + '% de la canasta alimentaria.'
      : 'Mi hogar tenía ' + r.d.veces + ' veces la canasta alimentaria.';
    texto(frase, 90, y, 56, 400, '#F4C95D', 900);
    texto('¿Qué vida te tocaría a ti?', 90, 1700, 56, 700, '#F4C95D', 900);
    return c;
  }

  async function compartir(r) {
    const btn = $('btn-compartir');
    const blob = await new Promise((res) => dibujarImagen(r).toBlob(res, 'image/png'));
    const archivo = new File([blob], 'mi-resultado.png', { type: 'image/png' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
        await navigator.share({ files: [archivo], title: 'Un mes en Cuba' });
        return;
      }
    } catch { /* cancelado: se descarga */ }
    const a = h('a', { href: URL.createObjectURL(blob), download: 'mi-resultado.png' });
    document.body.append(a); a.click(); a.remove();
    if (btn) btn.textContent = 'Imagen descargada';
  }

  /* ---------- fuentes y sonido ---------- */
  function iniciarFuentes() {
    const ul = $('lista-fuentes');
    FUENTES.forEach((f) => {
      ul.append(h('li', {}, f.dato, ' — ',
        f.fuente
          ? [f.url ? h('a', { href: f.url, target: '_blank', rel: 'noopener noreferrer' }, f.fuente) : f.fuente, f.fecha ? ' (' + f.fecha + ')' : '']
          : h('span', { class: 'pendiente' }, 'fuente pendiente')));
    });
    const dlg = $('dlg-fuentes');
    $('btn-fuentes').addEventListener('click', () => (dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', '')));
    $('cerrar-fuentes').addEventListener('click', () => (dlg.close ? dlg.close() : dlg.removeAttribute('open')));
  }

  function iniciarBotonSonido() {
    const b = $('btn-sonido');
    const pintar = () => { b.textContent = Sonido.activo ? '🔊 Sonido: sí' : '🔇 Sonido: no'; b.setAttribute('aria-pressed', String(Sonido.activo)); };
    b.addEventListener('click', () => { Sonido.alternar(); pintar(); if (Sonido.activo) Sonido.clic(); });
    pintar();
  }

  iniciarFuentes();
  iniciarBotonSonido();
  pantallaInicio();
})();
