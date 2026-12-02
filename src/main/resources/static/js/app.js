const API = '/api/v1';
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cop = (n) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);
const store = {
  get token() { return localStorage.getItem('av_token'); },
  set token(v) { v ? localStorage.setItem('av_token', v) : localStorage.removeItem('av_token'); },
  get pedidos() { return JSON.parse(localStorage.getItem('av_pedidos') || '[]'); },
  set pedidos(v) { localStorage.setItem('av_pedidos', JSON.stringify(v)); },
};
let carrito = [];

function roles() {
  try { return JSON.parse(atob(store.token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).roles || []; }
  catch { return []; }
}
const tiene = (r) => roles().includes(r);

async function api(ruta, metodo = 'GET', cuerpo) {
  const h = { 'Content-Type': 'application/json' };
  if (store.token) h.Authorization = 'Bearer ' + store.token;
  const r = await fetch(API + ruta, { method: metodo, headers: h, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
  const txt = await r.text();
  let d; try { d = txt ? JSON.parse(txt) : null; } catch { d = { error: txt }; }
  if (!r.ok) {
    if (r.status === 401 || r.status === 403) d = { error: 'No tienes permiso o tu sesión expiró. Inicia sesión de nuevo.' };
    throw new Error(d && typeof d === 'object' ? Object.values(d).join(' · ') : 'Error ' + r.status);
  }
  return d;
}
function aviso(t, tipo = 'ok') {
  $('#aviso').innerHTML = `<div class="msg ${tipo === 'err' ? 'err' : 'ok'}">${esc(t)}</div>`;
  scrollTo({ top: 0, behavior: 'smooth' });
  setTimeout(() => $('#aviso').innerHTML = '', 6000);
}
const ok = (p) => p.catch((e) => aviso(e.message, 'err'));

/* ---------- barra de sesión ---------- */
function pintarSesion() {
  $('#sesion').innerHTML = store.token
    ? `<button class="btn" onclick="mostrar('panel')">${(PERFIL[roles()[0]] || PERFIL.DEFECTO).boton}</button><button class="btn pri" onclick="salir()">Salir</button>`
    : `<button class="btn" onclick="modalAuth('login')">Iniciar sesión</button><button class="btn pri" onclick="modalAuth('registro')">Registrarse</button>`;
}
function salir() { store.token = null; carrito = []; pintarSesion(); mostrar('home'); }
function ir(id) {
  mostrar('home');
  document.getElementById(id).scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function mostrar(v) {
  $('#home').classList.toggle('hidden', v !== 'home');
  $('#panel').classList.toggle('hidden', v !== 'panel');
  if (v === 'panel') { pintarPanel(); scrollTo({ top: 0 }); }
}

/* ---------- modales ---------- */
function abrir(html) { $('#modal-box').innerHTML = html; $('#modal').classList.add('on'); }
function cerrar() { $('#modal').classList.remove('on'); }
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') cerrar(); });
const datos = (f) => Object.fromEntries(new FormData(f));

function modalAuth(tab) {
  const reg = tab === 'registro';
  abrir(`<div class="tabs"><button class="btn sm ${reg ? '' : 'act'}" onclick="modalAuth('login')">Iniciar sesión</button>
    <button class="btn sm ${reg ? 'act' : ''}" onclick="modalAuth('registro')">Registrarse</button></div>
    <div id="m-err"></div>
    ${reg ? `<form onsubmit="registrar(event)">
      <select name="rol" onchange="camposRol(this.value)"><option value="comprador">Soy comprador</option><option value="agricultor">Soy agricultor</option><option value="transportista">Soy transportista</option></select>
      <input name="nombre" placeholder="Nombre" required><input name="apellido" placeholder="Apellido" required>
      <input name="identificacion" placeholder="Identificación (10 dígitos)" pattern="[0-9]{10}" required>
      <input name="telefono" placeholder="Teléfono" required><input name="correo" type="email" placeholder="Correo" required>
      <input name="contrasena" type="password" minlength="8" placeholder="Contraseña (mín. 8)" required>
      <input name="municipio" placeholder="Municipio" required>
      <div id="extra"><input name="direccionEntrega" placeholder="Dirección de entrega" required></div>
      <button class="btn pri">Crear cuenta</button></form>`
      : `<form onsubmit="entrar(event)"><input name="identificacion" placeholder="Identificación" required>
      <input name="contrasena" type="password" placeholder="Contraseña" required><button class="btn pri">Entrar</button></form>`}`);
}
function camposRol(r) { $('#extra').innerHTML = r === 'comprador' ? '<input name="direccionEntrega" placeholder="Dirección de entrega" required>' : ''; }
const errModal = (e) => $('#m-err').innerHTML = `<div class="msg err">${esc(e.message)}</div>`;

async function entrar(e) {
  e.preventDefault();
  try {
    const r = await api('/auth/login', 'POST', datos(e.target));
    store.token = r.token; cerrar(); pintarSesion(); mostrar('panel');
  } catch (x) { errModal(x); }
}
async function registrar(e) {
  e.preventDefault();
  const d = datos(e.target), rol = d.rol; delete d.rol;
  const ruta = { comprador: '/auth/register/comprador', agricultor: '/auth/register', transportista: '/auth/register/transportista' }[rol];
  try {
    await api(ruta, 'POST', d);
    cerrar(); aviso('Cuenta creada. Ya puedes iniciar sesión.'); modalAuth('login');
  } catch (x) { errModal(x); }
}

/* ---------- imágenes de producto ---------- */
const sinTildes = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const ICONOS = {
  aguacate: '🥑', banano: '🍌', platano: '🍌', tomate: '🍅', papa: '🥔', yuca: '🥔', zanahoria: '🥕',
  cebolla: '🧅', maiz: '🌽', mazorca: '🌽', lechuga: '🥬', repollo: '🥬', pimenton: '🫑', aji: '🌶️',
  mango: '🥭', pina: '🍍', naranja: '🍊', mandarina: '🍊', limon: '🍋', fresa: '🍓', mora: '🫐',
  uva: '🍇', sandia: '🍉', papaya: '🍈', melon: '🍈', coco: '🥥', ajo: '🧄', pepino: '🥒',
  berenjena: '🍆', brocoli: '🥦', champinon: '🍄', frijol: '🫘', arroz: '🌾', cafe: '☕',
  huevo: '🥚', leche: '🥛', queso: '🧀', miel: '🍯', manzana: '🍎', pera: '🍐', durazno: '🍑',
  cereza: '🍒', kiwi: '🥝', guayaba: '🍐', maracuya: '🍋', lulo: '🍊', cilantro: '🌿',
};
const ICONO_CATEGORIA = {frutas: '🍎', verduras: '🥬', tuberculos: '🥔', granos: '🌾'};
function foto(p) {
  const nombre = sinTildes(p.nombre);
  const clave = Object.keys(ICONOS).find((k) => nombre.includes(k));
  const emoji = clave ? ICONOS[clave] : (ICONO_CATEGORIA[sinTildes(p.categoria)] || '🌱');
  const slug = nombre.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `<div class="foto"><span>${emoji}</span>
    <img src="img/productos/${slug}.jpg" alt="${esc(p.nombre)}" onload="this.classList.add('ok')" onerror="this.remove()"></div>`;
}

/* ---------- catálogo ---------- */
async function cargarCatalogo() {
  const {categoria, municipio} = datos($('#f-filtro'));
  const q = new URLSearchParams();
  if (categoria.trim()) q.set('categoria', categoria.trim());
  if (municipio.trim()) q.set('municipio', municipio.trim());
  try {
    const r = await api('/productos' + (q.toString() ? '?' + q : ''));
    $('#msg-prod').textContent = r.productos.length ? '' : (r.mensaje || 'No hay productos disponibles.');
    $('#productos').innerHTML = r.productos.map((p) => `<div class="card prod">
      ${foto(p)}
      <span class="tag">${esc(p.categoria)}</span><h4>${esc(p.nombre)}</h4>
      <div>${p.cantidad} ${esc(p.unidadMedida.toLowerCase())} · cosecha ${esc(p.fechaCosecha)}</div>
      <div class="precio">${cop(p.precio)} / ${esc(p.unidadMedida.toLowerCase())}</div>
      <div class="row"><button class="btn sm" onclick="contactar(${p.id}, '${esc(p.nombre)}')">Contactar</button>
      <button class="btn sm nar" onclick="agregar(${p.id}, '${esc(p.nombre)}', ${p.precio})">Al pedido</button></div></div>`).join('');
  } catch (x) { aviso(x.message, 'err'); }
}
$('#f-filtro').addEventListener('submit', (e) => { e.preventDefault(); cargarCatalogo(); });
function limpiarFiltro() { $('#f-filtro').reset(); cargarCatalogo(); }
function requiereComprador() {
  if (!store.token) { modalAuth('login'); return false; }
  if (!tiene('COMPRADOR')) { aviso('Esta acción es solo para compradores.', 'err'); return false; }
  return true;
}
function contactar(id, nombre) {
  if (!requiereComprador()) return;
  abrir(`<h3>Contactar por ${nombre}</h3><div id="m-err"></div><form onsubmit="enviarContacto(event, ${id})">
    <textarea name="mensaje" rows="4" maxlength="1000" placeholder="Escribe tu consulta o propuesta…" required></textarea>
    <button class="btn pri">Enviar mensaje</button></form>`);
}
async function enviarContacto(e, id) {
  e.preventDefault();
  try { await api(`/productos/${id}/contacto`, 'POST', datos(e.target)); cerrar(); aviso('Mensaje enviado al agricultor.'); }
  catch (x) { errModal(x); }
}
function agregar(id, nombre, precio) {
  if (!requiereComprador()) return;
  const it = carrito.find((c) => c.productoId === id);
  it ? it.cantidad++ : carrito.push({ productoId: id, nombre, precio, cantidad: 1 });
  aviso(`${nombre} agregado al pedido (${carrito.length} producto/s). Ve a "Mi panel" para confirmarlo.`);
}

/* ---------- panel por rol ---------- */
function pintarPanel() {
  const p = $('#panel');
  if (!store.token) { p.innerHTML = '<p class="vacio">Inicia sesión para ver tu panel.</p>'; return; }
  const rs = roles(), perfil = PERFIL[rs[0]] || PERFIL.DEFECTO;
  p.innerHTML = `<div class="panel-head" data-rol="${esc(rs[0] || '')}">
      <div class="rol-pills">${rs.map((r) => `<span class="rol">${(PERFIL[r] || PERFIL.DEFECTO).icono} ${(PERFIL[r] || {}).rol || esc(r)}</span>`).join('')}</div>
      <h2>${perfil.titulo}</h2><p>${perfil.sub}</p></div>
    <div class="panel-cols" id="cols"></div>`;
  if (tiene('COMPRADOR')) panelComprador();
  if (tiene('AGRICULTOR')) panelAgricultor();
  if (tiene('TRANSPORTISTA')) panelTransportista();
}
const col = (titulo, html) => $('#cols').insertAdjacentHTML('beforeend', `<div class="card"><h3>${titulo}</h3>${html}</div>`);

const PERFIL = {
  AGRICULTOR: { rol: 'Agricultor', icono: '🌱', boton: 'Mi finca', titulo: 'Mi finca en Agrovalle', sub: 'Publica tus cosechas, responde a los compradores y despacha tus pedidos.' },
  COMPRADOR: { rol: 'Comprador', icono: '🛒', boton: 'Mi compra', titulo: 'Mi compra directa del campo', sub: 'Arma tu pedido, págalo y sigue su entrega hasta tu puerta.' },
  TRANSPORTISTA: { rol: 'Transportista', icono: '🚚', boton: 'Mi ruta', titulo: 'Mi ruta de entregas', sub: 'Registra tus vehículos y consulta las paradas del día.' },
  DEFECTO: { rol: '', icono: '👤', boton: 'Mi panel', titulo: 'Mi panel', sub: '' },
};
const ETIQ = { PENDIENTE: 'Pendiente de pago', CONFIRMADO: 'Confirmado', EN_TRANSPORTE: 'En camino', ENTREGADO: 'Entregado', CANCELADO: 'Cancelado' };

function panelComprador() {
  const total = carrito.reduce((s, c) => s + c.precio * c.cantidad, 0);
  col('Mi pedido en curso', carrito.length ? `${carrito.map((c) => `<div class="linea"><div><b>${esc(c.nombre)}</b><div class="sub">${cop(c.precio)} c/u</div></div>
    <div class="qty"><button onclick="cantidad(${c.productoId}, -1)">−</button><span>${c.cantidad}</span><button onclick="cantidad(${c.productoId}, 1)">+</button></div></div>`).join('')}
    <div class="total"><span>Total aprox.</span><b>${cop(total)}</b></div>
    <form onsubmit="crearPedido(event)"><input name="direccionEntrega" placeholder="Dirección de entrega" required>
    <button class="btn nar">Confirmar pedido</button></form>`
    : `<p class="vacio">Aún no agregas productos.</p><button class="btn pri sm" onclick="ir('catalogo')">Explorar el catálogo</button>`);
  const ids = store.pedidos.slice().reverse();
  col('Mis pedidos', ids.length ? ids.map((id) => `<div class="pedido"><div class="pedido-top"><b>Pedido #${id}</b><span class="badge" id="b-${id}">…</span></div>
    <div class="sub" id="d-${id}"></div><div class="row acciones" id="a-${id}"></div></div>`).join('')
    : '<p class="vacio">Tus pedidos aparecerán aquí cuando confirmes el primero.</p>');
  ids.forEach(cargarPedido);
}
function cantidad(id, d) {
  const it = carrito.find((c) => c.productoId === id);
  it.cantidad += d;
  if (it.cantidad <= 0) carrito = carrito.filter((c) => c !== it);
  pintarPanel();
}
async function crearPedido(e) {
  e.preventDefault();
  await ok((async () => {
    const r = await api('/pedidos', 'POST', {
      direccionEntrega: datos(e.target).direccionEntrega,
      items: carrito.map(({ productoId, cantidad }) => ({ productoId, cantidad }))
    });
    store.pedidos = [...store.pedidos, r.id]; carrito = [];
    aviso(`Pedido #${r.id} creado por ${cop(r.total)}. Ahora puedes pagarlo.`); pintarPanel();
  })());
}
async function cargarPedido(id) {
  const b = $('#b-' + id), d = $('#d-' + id), a = $('#a-' + id);
  try {
    const r = await api(`/pedidos/${id}/seguimiento`);
    b.textContent = ETIQ[r.estado] || r.estado; b.className = 'badge ' + r.estado;
    d.textContent = [r.mensaje, r.fechaEstimadaLlegada && 'Llegada estimada: ' + r.fechaEstimadaLlegada,
    r.fechaEntrega && 'Entregado el ' + r.fechaEntrega.slice(0, 10)].filter(Boolean).join(' · ');
    const T = [`Ver transporte||transporte(${id})`];
    const acc = {
      PENDIENTE: [`Pagar|nar|pagar(${id})`, `Cancelar|peligro|cancelar(${id})`],
      CONFIRMADO: [...T, `Cancelar|peligro|cancelar(${id})`],
      EN_TRANSPORTE: [...T, `Confirmar recepción|pri|recibir(${id})`],
      ENTREGADO: [`Reportar un problema||inconformidad(${id})`],
      CANCELADO: [],
    }[r.estado] || [];
    a.innerHTML = acc.map((x) => { const [t, c, f] = x.split('|'); return `<button class="btn sm ${c}" onclick="${f}">${t}</button>`; }).join('');
  } catch (x) { b.textContent = 'No disponible'; d.textContent = x.message; }
}
const transporte = (id) => ok(api(`/pedidos/${id}/transporte`).then((r) =>
  aviso(`Pedido #${id}: ${r.tipoTransporte} · placa ${r.placa} · ruta del ${r.fechaRuta}.`)));
const recibir = (id) => ok(api(`/pedidos/${id}/recepcion`, 'POST').then(() => { aviso('Recepción confirmada. ¡Gracias!'); pintarPanel(); }));
const cancelar = (id) => { const m = prompt('Motivo de la cancelación:'); if (m) ok(api(`/pedidos/${id}/cancelacion`, 'POST', { motivo: m }).then(() => { aviso('Pedido cancelado.'); pintarPanel(); })); };
function pagar(id) {
  abrir(`<h3>Pagar pedido #${id}</h3><div id="m-err"></div><form onsubmit="hacerPago(event, ${id})">
    <select name="medioPago"><option value="PSE">PSE</option><option value="TARJETA">Tarjeta</option><option value="CONTRAENTREGA">Contraentrega</option></select>
    <button class="btn nar">Pagar</button></form>`);
}
async function hacerPago(e, id) {
  e.preventDefault();
  try { const r = await api(`/pedidos/${id}/pago`, 'POST', datos(e.target)); cerrar(); aviso(`${r.mensaje || 'Pago'} · ${r.estado} · ref. ${r.referenciaTransaccion || '—'}`); pintarPanel(); }
  catch (x) { errModal(x); }
}
function inconformidad(id) {
  abrir(`<h3>Reportar un problema · pedido #${id}</h3><div id="m-err"></div><form onsubmit="enviarInconformidad(event, ${id})">
    <textarea name="descripcion" rows="4" maxlength="1000" placeholder="¿Qué pasó con tu pedido?" required></textarea>
    <input name="evidenciaUrl" type="url" placeholder="Enlace a una foto o evidencia (https://…)" required>
    <button class="btn pri">Enviar reporte</button></form>`);
}
async function enviarInconformidad(e, id) {
  e.preventDefault();
  try { await api(`/pedidos/${id}/inconformidad`, 'POST', datos(e.target)); cerrar(); aviso('Reporte enviado. Lo revisaremos pronto.'); }
  catch (x) { errModal(x); }
}

function panelAgricultor() {
  col('Publicar producto', `<form onsubmit="publicar(event)">
    <input name="nombre" placeholder="Nombre" required><input name="categoria" placeholder="Categoría (ej. Frutas)" required>
    <input name="cantidad" type="number" min="1" placeholder="Cantidad" required>
    <select name="unidadMedida">${['KILOGRAMO', 'GRAMO', 'TONELADA', 'LIBRA', 'ARROBA', 'UNIDAD', 'DOCENA', 'BULTO', 'SACO', 'CANASTILLA', 'CAJA', 'ATADO'].map((u) => `<option>${u}</option>`).join('')}</select>
    <input name="precio" type="number" min="1" step="any" placeholder="Precio (COP)" required>
    <input name="fechaCosecha" type="date" required><button class="btn pri">Publicar</button></form>`);
  col('Mensajes de compradores', '<div id="contactos">Cargando…</div>');
  col('Mis pedidos recibidos', '<div id="pedidos-agr">Cargando…</div>');
  ok(api('/contactos').then((l) => $('#contactos').innerHTML = l.length ? l.map((c) => `<div class="item">Producto #${c.productoId}: ${esc(c.mensaje)}
    ${c.respuesta ? `<br><i>Tu respuesta: ${esc(c.respuesta)}</i>` : `<br><button class="btn sm" onclick="responder(${c.id})">Responder</button>`}</div>`).join('') : '<p class="vacio">Sin mensajes.</p>'));
  ok(api('/pedidos').then((l) => $('#pedidos-agr').innerHTML = l.length ? l.map((p) => `<div class="item"><b>#${p.id}</b> · <span class="badge ${p.estado}">${ETIQ[p.estado] || p.estado}</span><br>${esc(p.direccionEntrega)}
    <br><button class="btn sm" onclick="asignar(${p.id})">Asignar vehículo</button></div>`).join('') : '<p class="vacio">Sin pedidos.</p>'));
}
async function publicar(e) {
  e.preventDefault();
  const d = datos(e.target); d.cantidad = +d.cantidad; d.precio = +d.precio;
  await ok(api('/productos', 'POST', d).then((r) => { aviso(r.mensaje || 'Producto publicado.'); e.target.reset(); }));
}
function responder(id) { const r = prompt('Tu respuesta:'); if (r) ok(api(`/contactos/${id}/respuesta`, 'POST', { respuesta: r }).then(() => { aviso('Respuesta enviada.'); pintarPanel(); })); }
function asignar(pedidoId) {
  abrir(`<h3>Asignar vehículo · pedido #${pedidoId}</h3><div id="m-err"></div>
    <form onsubmit="buscarVehiculos(event, ${pedidoId})">
      <input name="tipoTransporte" placeholder="Tipo de transporte (ej. Camión)" required>
      <button class="btn pri">Buscar vehículos</button>
    </form>
    <div id="lista-veh"></div>`);
}
async function buscarVehiculos(e, pedidoId) {
  e.preventDefault();
  try {
    const r = await api(`/vehiculos?tipoTransporte=${encodeURIComponent(datos(e.target).tipoTransporte)}`);
    $('#lista-veh').innerHTML = `<p class="sub" style="margin-top:12px">${esc(r.mensaje)}</p>` + r.vehiculos.map((v) =>
      `<div class="item"><b>${esc(v.tipoTransporte)} · ${esc(v.placa)}</b>
      <div class="sub">${v.capacidadKg} kg · ${esc(v.transportista)} · ${esc(v.municipio)}</div>
      <button class="btn sm pri" onclick="confirmarAsignacion(${pedidoId}, ${v.id})">Asignar este</button></div>`).join('');
  } catch (x) { errModal(x); }
}
async function confirmarAsignacion(pedidoId, vehiculoId) {
  try {
    const r = await api(`/pedidos/${pedidoId}/asignacion`, 'POST', { vehiculoId });
    cerrar();
    aviso(`Asignado a la ruta del ${r.fechaRuta}, parada ${r.ordenEntrega}.`);
    pintarPanel();
  } catch (x) { errModal(x); }
}

function panelTransportista() {
  col('Registrar vehículo', `<form onsubmit="nuevoVehiculo(event)"><input name="tipoTransporte" placeholder="Tipo (ej. Camión)" required>
    <input name="placa" maxlength="10" placeholder="Placa" required><input name="capacidadKg" type="number" min="1" step="any" placeholder="Capacidad (kg)" required>
    <button class="btn pri">Guardar</button></form>`);
  col('Ruta del día', '<div id="ruta">Cargando…</div>');
  ok(api('/rutas').then((r) => $('#ruta').innerHTML = r && r.paradas && r.paradas.length ? `<b>${esc(r.fecha)} · ${esc(r.vehiculo)}</b>` + r.paradas.map((p) =>
    `<div class="item">${p.orden}. ${esc(p.nombreComprador)} — ${esc(p.direccionEntrega)}, ${esc(p.municipio)} <span class="est">${esc(p.estadoPedido)}</span></div>`).join('') : '<p class="vacio">Sin paradas hoy.</p>'));
}
async function nuevoVehiculo(e) {
  e.preventDefault();
  const d = datos(e.target); d.capacidadKg = +d.capacidadKg;
  await ok(api('/vehiculos', 'POST', d).then(() => { aviso('Vehículo registrado.'); e.target.reset(); }));
}

pintarSesion();
cargarCatalogo();