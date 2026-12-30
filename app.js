{
'use strict';

/* ---------- Utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } }
};
const num = v => { if (v === '' || v == null) return null; const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
const fmt = n => n == null ? '–' : String(Math.round(n * 10) / 10).replace('.', ',');
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const gens = it => String(it.generos || '').split(',').map(s => s.trim()).filter(Boolean);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const hoy = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const prom = it => { const a = num(it.puntaje_a), b = num(it.puntaje_b); if (a == null && b == null) return null; if (a == null) return b; if (b == null) return a; return (a + b) / 2; };
const hue = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };

const ESTADO = { 'por ver': 'Por ver', 'visto': 'Ya la vimos' };
// Solo usamos Por ver y Vistas: cualquier otro estado (por ejemplo «viendo» cargado a mano) cuenta como Por ver.
const soloDos = arr => (arr || []).map(it => ({ ...it, estado: it.estado === 'visto' ? 'visto' : 'por ver' }));
const GEN_PRIMERO = ['Ciencia ficción', 'Fantasía', 'Terror', 'Suspenso', 'Comedia', 'Crimen', 'Documental', 'Aventura', 'Misterio'];
const GENEROS = ['Acción', 'Animación', 'Aventura', 'Bélica', 'Ciencia ficción', 'Comedia', 'Crimen', 'Documental', 'Drama', 'Familia', 'Fantasía', 'Historia', 'Misterio', 'Música', 'Romance', 'Suspenso', 'Terror', 'Western'];
// Códigos de género de TMDB pasados a nombres propios, para que pelis y series usen los mismos.
const MOVIE_G = { 28: ['Acción'], 12: ['Aventura'], 16: ['Animación'], 35: ['Comedia'], 80: ['Crimen'], 99: ['Documental'], 18: ['Drama'], 10751: ['Familia'], 14: ['Fantasía'], 36: ['Historia'], 27: ['Terror'], 10402: ['Música'], 9648: ['Misterio'], 10749: ['Romance'], 878: ['Ciencia ficción'], 53: ['Suspenso'], 10752: ['Bélica'], 37: ['Western'] };
const TV_G = { 10759: ['Acción', 'Aventura'], 16: ['Animación'], 35: ['Comedia'], 80: ['Crimen'], 99: ['Documental'], 18: ['Drama'], 10751: ['Familia'], 10762: ['Familia'], 9648: ['Misterio'], 10765: ['Ciencia ficción', 'Fantasía'], 10768: ['Bélica'], 37: ['Western'] };
const genreId = (map, name) => { for (const k in map) if (map[k].includes(name)) return k; return null; };

// Datos de ejemplo para el modo demo (los puntajes son inventados).
const SAMPLE = [
  { id: 'e1', titulo: 'Duna: Parte Dos', tipo: 'Película', generos: 'Ciencia ficción, Aventura', anio: '2024', estado: 'visto', puntaje_a: 9, puntaje_b: 8, notas: 'La vimos en el cine', plataforma: 'Max', agregado: '2026-11-02' },
  { id: 'e2', titulo: 'Mickey 17', tipo: 'Película', generos: 'Ciencia ficción, Comedia', anio: '2025', estado: 'visto', puntaje_a: 8, puntaje_b: 7, notas: '', plataforma: '', agregado: '2026-11-10' },
  { id: 'e3', titulo: 'Relatos salvajes', tipo: 'Película', generos: 'Comedia, Drama, Suspenso', anio: '2014', estado: 'visto', puntaje_a: 9, puntaje_b: 9, notas: 'Para volver a ver', plataforma: '', agregado: '2026-11-15' },
  { id: 'e4', titulo: 'El Eternauta', tipo: 'Serie', generos: 'Ciencia ficción, Drama', anio: '2025', estado: 'visto', puntaje_a: 8, puntaje_b: 10, notas: '', plataforma: 'Netflix', agregado: '2026-11-20' },
  { id: 'e5', titulo: 'Severance', tipo: 'Serie', generos: 'Ciencia ficción, Drama, Misterio', anio: '2022', estado: 'por ver', puntaje_a: '', puntaje_b: '', notas: '', plataforma: 'Apple TV+', agregado: '2026-12-01' },
  { id: 'e6', titulo: 'The Bear', tipo: 'Serie', generos: 'Comedia, Drama', anio: '2022', estado: 'por ver', puntaje_a: '', puntaje_b: '', notas: '', plataforma: 'Disney+', agregado: '2026-12-10' },
  { id: 'e7', titulo: 'Pobres criaturas', tipo: 'Película', generos: 'Ciencia ficción, Romance, Comedia', anio: '2023', estado: 'por ver', puntaje_a: '', puntaje_b: '', notas: '', plataforma: '', agregado: '2026-12-18' },
  { id: 'e8', titulo: 'Oppenheimer', tipo: 'Película', generos: 'Drama, Historia', anio: '2023', estado: 'por ver', puntaje_a: '', puntaje_b: '', notas: '', plataforma: '', agregado: '2026-12-20' }
];

// Recomendaciones de ejemplo para el modo demo (sin puntajes inventados).
const SAMPLE_RECS = {
  'Película': [
    { titulo: 'El secreto de sus ojos', anio: '2009', porque: 'Relatos salvajes' },
    { titulo: 'La llegada', anio: '2016', porque: 'Duna: Parte Dos' },
    { titulo: 'Blade Runner 2049', anio: '2017', porque: 'Duna: Parte Dos' },
    { titulo: 'Parasite', anio: '2019', porque: 'Relatos salvajes' },
    { titulo: 'Interestelar', anio: '2014', porque: 'Duna: Parte Dos' },
    { titulo: 'Nueve reinas', anio: '2000', porque: 'Relatos salvajes' },
    { titulo: 'El origen', anio: '2010', porque: 'Duna: Parte Dos' },
    { titulo: 'Whiplash', anio: '2014', porque: 'Relatos salvajes' },
    { titulo: 'Ex Machina', anio: '2014', porque: 'Duna: Parte Dos' },
    { titulo: 'El ciudadano ilustre', anio: '2016', porque: 'Relatos salvajes' }
  ],
  'Serie': [
    { titulo: 'Dark', anio: '2017', porque: 'El Eternauta' },
    { titulo: 'Black Mirror', anio: '2011', porque: 'El Eternauta' },
    { titulo: 'El reino', anio: '2021', porque: 'El Eternauta' },
    { titulo: 'Severance', anio: '2022', porque: 'El Eternauta' },
    { titulo: 'Chernobyl', anio: '2019', porque: 'El Eternauta' },
    { titulo: 'The Last of Us', anio: '2023', porque: 'El Eternauta' },
    { titulo: '1899', anio: '2022', porque: 'El Eternauta' },
    { titulo: 'El marginal', anio: '2016', porque: 'El Eternauta' },
    { titulo: 'Stranger Things', anio: '2016', porque: 'El Eternauta' }
  ]
};

/* ---------- Ajustes y estado ---------- */
const CFG = window.APP_CONFIG || {};
const S = Object.assign({ scriptUrl: '', pin: '', tmdbKey: '', omdbKey: '', personaA: '', personaB: '', demoElegido: false }, store.get('pys.ajustes', {}));
if (!S.scriptUrl && CFG.SCRIPT_URL && !S.demoElegido) S.scriptUrl = CFG.SCRIPT_URL;
// El PIN no queda guardado en el celular: se pide cada vez que abren la app y vive solo mientras está abierta.
const ses = {
  get() { try { return sessionStorage.getItem('pys.pin') || ''; } catch (e) { return ''; } },
  set(v) { try { if (v) sessionStorage.setItem('pys.pin', v); else sessionStorage.removeItem('pys.pin'); } catch (e) { /* sin almacenamiento */ } }
};
function guardarAjustes() { const { pin, ...resto } = S; store.set('pys.ajustes', resto); }
if ('pin' in store.get('pys.ajustes', {})) guardarAjustes(); // borra el PIN que versiones anteriores dejaban guardado
S.pin = ses.get();
let remote = store.get('pys.remoto', {});
const nameA = () => S.personaA || remote.personaA || CFG.PERSONA_A || 'Gise';
const nameB = () => S.personaB || remote.personaB || CFG.PERSONA_B || 'Leo';
const tmdbKey = () => S.tmdbKey || remote.tmdbKey || '';
const omdbKey = () => S.omdbKey || remote.omdbKey || '';
const demo = () => !S.scriptUrl;

let items = [];
let queue = store.get('pys.cola', []);
let flushing = false;
const F = Object.assign({ estado: 'por ver', tipo: '', genero: '', orden: 'recientes' }, store.get('pys.filtros', {}));
if (F.estado !== 'visto') F.estado = 'por ver';
F.q = '';
const D = Object.assign({ tipo: 'Película', genero: 'Ciencia ficción', decada: '' }, store.get('pys.descubrir', {}));
D.genero = 'Ciencia ficción'; // Siempre arranca en Ciencia ficción, aunque la última vez hayan elegido otro
let view = 'home';
let cargando = false;

// Al agregar un título, unos pochoclos saltan desde el perro del aviso.
function pochoclosToast(t) {
  if (!t.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = t.getBoundingClientRect(), x0 = r.left + 28, y0 = r.top + r.height / 2;
  const capa = document.createElement('div'); capa.className = 'pochoclos'; capa.setAttribute('aria-hidden', 'true');
  document.body.append(capa);
  for (let i = 0; i < 9; i++) {
    const img = new Image(); img.src = 'pochoclo.png'; img.alt = '';
    const s = 18 + Math.random() * 12; img.style.width = s + 'px';
    img.style.left = (x0 - s / 2 + (Math.random() - .5) * 20) + 'px'; img.style.top = (y0 - s / 2) + 'px';
    capa.append(img);
    const dx = (Math.random() - .25) * r.width * .6, dy = -(45 + Math.random() * 55), g = (Math.random() - .5) * 400, dur = 850 + Math.random() * 300;
    img.animate([
      { transform: 'translate(0,0) scale(.4) rotate(0deg)', opacity: 0, easing: 'cubic-bezier(.15,.7,.35,1)' },
      { offset: .1, opacity: 1 },
      { offset: .5, transform: `translate(${dx * .6}px,${dy}px) scale(1) rotate(${g * .5}deg)`, opacity: 1, easing: 'cubic-bezier(.55,0,.85,.4)' },
      { transform: `translate(${dx}px,${dy * .1}px) scale(1) rotate(${g}deg)`, opacity: 0 }
    ], { duration: dur, delay: i * 40, fill: 'both' });
  }
  setTimeout(() => capa.remove(), 1700);
}
let toastT;
// festeja = se agregó un título: lleva el perro y un check, y el lector de pantalla dice "Agregada".
function toast(m, festeja = false) { const t = $('#toast'); $('#toastTxt').textContent = m; $('#aviso').textContent = ''; setTimeout(() => { $('#aviso').textContent = festeja ? `Agregada: ${m}` : m; }, 60); $('#toastImg').hidden = !festeja; $('#toastCheck').hidden = !festeja; t.classList.toggle('con-img', festeja); t.hidden = false; if (festeja) pochoclosToast(t); clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2800); }
function setSync(m) { $('#sync').textContent = m; }

/* ---------- Planilla (Apps Script) ---------- */
async function call(action, data = {}) {
  // Sin encabezados: así el navegador no hace el pedido previo que Apps Script no acepta.
  const r = await fetch(S.scriptUrl, { method: 'POST', body: JSON.stringify(Object.assign({ action, pin: S.pin }, data)) });
  if (!r.ok) throw new Error('No pude conectar con la planilla (' + r.status + ')');
  let j; try { j = await r.json(); } catch (e) { throw new Error('La URL no parece ser la del Apps Script'); }
  if (!j.ok) throw new Error(j.error || 'Error de la planilla');
  return j;
}
function saveLocal() {
  store.set(demo() ? 'pys.demo' : 'pys.cache', items);
  store.set('pys.cola', queue);
}
async function flush() {
  if (demo() || flushing || !queue.length) return;
  flushing = true; setSync('Guardando…');
  try {
    while (queue.length) { await call(queue[0].action, queue[0].data); queue.shift(); store.set('pys.cola', queue); }
    setSync('');
  } catch (e) {
    setSync('Sin guardar: ' + queue.length);
  } finally { flushing = false; }
}
function persist(action, data) {
  if (!demo()) {
    // Si ya había un guardado pendiente del mismo título, queda solo el último.
    const id = data.id || data.item?.id;
    queue = queue.filter(op => (op.data.id || op.data.item?.id) !== id);
    queue.push({ action, data });
  }
  saveLocal(); flush();
}
async function load() {
  $('#demo').hidden = !demo();
  if (demo()) { items = soloDos(store.get('pys.demo', null) || SAMPLE); render(); return; }
  items = soloDos(store.get('pys.cache', [])); render();
  if (!S.pin) { mostrarPin(); return; }
  setSync('Actualizando…'); cargando = true; if (!items.length) render();
  try {
    const c = await call('config'); remote = c.config || {}; store.set('pys.remoto', remote);
    await flush();
    if (queue.length) { render(); return; }
    const j = await call('list');
    items = soloDos(j.items); saveLocal(); setSync(''); render();
  } catch (e) { setSync('Sin conexión'); toast(e.message); }
  finally { if (cargando) { cargando = false; render(); } }
}
addEventListener('online', flush);

/* ---------- TMDB y OMDb ---------- */
async function tmdb(path, params = {}) {
  const u = new URL('https://api.themoviedb.org/3' + path);
  u.searchParams.set('api_key', tmdbKey()); u.searchParams.set('language', 'es-AR');
  for (const k in params) u.searchParams.set(k, params[k]);
  const r = await fetch(u);
  if (r.status === 401) throw new Error('La clave de TMDB no funciona');
  if (!r.ok) throw new Error('TMDB no respondió');
  return r.json();
}
const imdbCache = store.get('pys.imdb', {});
async function imdbRating(imdbId) {
  if (!imdbId || !omdbKey()) return null;
  if (imdbId in imdbCache) return imdbCache[imdbId];
  const r = await fetch('https://www.omdbapi.com/?apikey=' + encodeURIComponent(omdbKey()) + '&i=' + encodeURIComponent(imdbId));
  const j = await r.json();
  const v = j.imdbRating && j.imdbRating !== 'N/A' ? parseFloat(j.imdbRating) : null;
  imdbCache[imdbId] = v; store.set('pys.imdb', imdbCache);
  return v;
}
async function fromTmdb(mt, id, estado) {
  const d = await tmdb(`/${mt}/${id}`, { append_to_response: 'external_ids' });
  const map = mt === 'tv' ? TV_G : MOVIE_G;
  const g = [...new Set((d.genres || []).flatMap(x => map[x.id] || []))];
  const imdbId = d.imdb_id || d.external_ids?.imdb_id || '';
  let imdb = ''; try { imdb = (await imdbRating(imdbId)) ?? ''; } catch (e) { /* sigue sin IMDb */ }
  return {
    id: uid(), titulo: d.title || d.name || '', tipo: mt === 'tv' ? 'Serie' : 'Película', generos: g.join(', '),
    anio: String(d.release_date || d.first_air_date || '').slice(0, 4), estado,
    puntaje_a: '', puntaje_b: '', notas: '', plataforma: '', imdb, tmdb: d.vote_average ? Math.round(d.vote_average * 10) / 10 : '',
    tmdb_id: mt + ':' + id, imdb_id: imdbId, poster: d.poster_path || '', agregado: hoy(), visto_el: estado === 'visto' ? hoy() : ''
  };
}
async function addFromTmdb(mt, id, estado) {
  if (items.some(x => x.tmdb_id === mt + ':' + id)) { toast('Ya está en la lista'); return null; }
  const it = await fromTmdb(mt, id, estado);
  items.unshift(it); persist('save', { item: it }); render();
  toast(it.titulo, true);
  return it;
}

/* ---------- Dónde verla (TMDB, con datos de JustWatch) ---------- */
const PAIS = /^[A-Z]{2}$/.test(CFG.PAIS || '') ? CFG.PAIS : 'AR';
const NOMBRE_PLAT = { 'Amazon Prime Video': 'Prime Video', 'Disney Plus': 'Disney+', 'Apple TV Plus': 'Apple TV+', 'Paramount Plus': 'Paramount+', 'HBO Max': 'Max', 'Paramount+ Amazon Channel': 'Paramount+', 'Netflix basic with Ads': 'Netflix', 'Netflix Standard with Ads': 'Netflix', 'Amazon Prime Video with Ads': 'Prime Video' };
const nombrePlat = n => NOMBRE_PLAT[n] || String(n || '').replace(/ (Standard|basic|Basic)? ?with Ads$/, '').trim();
const DIAS3 = 3 * 24 * 3600 * 1000;
const dondeCache = store.get('pys.donde', {});
const tmdbRef = it => /^(movie|tv):\d+$/.test(it.tmdb_id || '') ? it.tmdb_id : '';
function dondeGuardado(ref) {
  const c = dondeCache[ref];
  return c && Date.now() - c.t < DIAS3 ? c : null;
}
async function dondeVer(ref) {
  const ya = dondeGuardado(ref); if (ya) return ya;
  const [mt, id] = ref.split(':');
  const j = await tmdb(`/${mt}/${id}/watch/providers`);
  const r = (j.results || {})[PAIS] || {};
  const lista = arr => { const vistos = new Set(); return (arr || []).sort((x, y) => (x.display_priority ?? 99) - (y.display_priority ?? 99)).map(x => ({ n: nombrePlat(x.provider_name), l: x.logo_path || '' })).filter(x => x.n && !vistos.has(x.n) && vistos.add(x.n)); };
  const s = lista([...(r.flatrate || []), ...(r.free || []), ...(r.ads || [])]);
  const enS = new Set(s.map(x => x.n));
  const al = lista([...(r.rent || []), ...(r.buy || [])]).filter(x => !enS.has(x.n));
  const c = { t: Date.now(), s, a: al };
  dondeCache[ref] = c;
  // Se guardan solo las últimas 300 para no llenar el teléfono.
  const claves = Object.keys(dondeCache);
  if (claves.length > 300) claves.sort((x, y) => dondeCache[x].t - dondeCache[y].t).slice(0, claves.length - 300).forEach(k => delete dondeCache[k]);
  store.set('pys.donde', dondeCache);
  return c;
}
// Texto corto para la tarjeta: lo que eligieron ustedes primero, si no, lo que dice TMDB.
function dondeTexto(it) {
  if (it.plataforma) return (it.estado === 'visto' ? 'La vimos en ' : 'En ') + it.plataforma;
  const ref = tmdbRef(it), c = ref && dondeGuardado(ref);
  if (c && c.s.length) return 'En ' + c.s.slice(0, 2).map(x => x.n).join(', ') + (c.s.length > 2 ? ` y ${c.s.length - 2} más` : '');
  if (c && c.a.length) return 'Para alquilar o comprar';
  return '';
}
function dondeSpan(it) {
  const ref = tmdbRef(it), t = dondeTexto(it);
  const falta = !t && ref && !dondeGuardado(ref) && tmdbKey();
  return t || falta ? `<span class="donde"${falta ? ` data-donde="${ref}"` : ''}>${esc(t)}</span>` : '';
}
// Completa las tarjetas que todavía no saben dónde verse, de a 3 por vez.
async function ponerDonde(root) {
  if (!tmdbKey()) return;
  const cola = [...root.querySelectorAll('[data-donde]')];
  const worker = async () => {
    while (cola.length) {
      const el = cola.shift();
      if (!el.isConnected) continue;
      try {
        const c = await dondeVer(el.dataset.donde);
        const txt = c.s.length ? 'En ' + c.s.slice(0, 2).map(x => x.n).join(', ') + (c.s.length > 2 ? ` y ${c.s.length - 2} más` : '') : c.a.length ? 'Para alquilar o comprar' : '';
        el.textContent = txt; el.removeAttribute('data-donde');
        if (!txt) el.remove();
      } catch (e) { el.removeAttribute('data-donde'); el.remove(); }
    }
  };
  await Promise.all([worker(), worker(), worker()]);
}
function dondeFicha(c) {
  const chip = x => `<li>${x.l ? `<img src="https://image.tmdb.org/t/p/w92${/^\/[\w.-]+$/.test(x.l) ? x.l : ''}" alt="" width="28" height="28" loading="lazy">` : ''}<span>${esc(x.n)}</span></li>`;
  if (!c.s.length && !c.a.length) return '<p class="nota">No figura en ninguna plataforma de tu país por ahora.</p>';
  return (c.s.length ? `<ul class="plats">${c.s.map(chip).join('')}</ul>` : '<p class="nota">No está incluida en ninguna suscripción por ahora.</p>')
    + (c.a.length ? `<p class="nota">Para alquilar o comprar: ${c.a.map(x => esc(x.n)).join(', ')}.</p>` : '')
    + '<p class="fuente">Datos de JustWatch</p>';
}

/* ---------- Dibujo ---------- */
function poster(it, cls = 'poster') {
  const p = /^\/[\w.-]+$/.test(it.poster || '') ? it.poster : '';
  const ini = esc(String(it.titulo || '?').trim().charAt(0).toUpperCase());
  return `<span class="${cls}" aria-hidden="true" data-i="${ini}" style="--h:${hue(it.titulo)}">${p ? `<img src="https://image.tmdb.org/t/p/w185${p}" alt="" loading="lazy">` : ''}</span>`;
}
function puntajeExterno(it) {
  const i = num(it.imdb), t = num(it.tmdb);
  if (i != null) return `<span class="imdb">IMDb ${fmt(i)}</span>`;
  if (t != null) return `<span class="imdb">TMDB ${fmt(t)}</span>`;
  return '';
}
function card(it) {
  const a = num(it.puntaje_a), b = num(it.puntaje_b), p = prom(it);
  const meta = [it.tipo, it.anio, gens(it).slice(0, 2).join(', ')].filter(Boolean).map(esc).join(' · ');
  const sc = (a != null || b != null)
    ? `<span>${esc(nameA())} <b>${fmt(a)}</b></span><span>${esc(nameB())} <b>${fmt(b)}</b></span>`
    : `<span class="pill">${esc(ESTADO[it.estado] || 'Por ver')}</span>`;
  const faltan = it.estado === 'visto' ? [a == null ? nameA() : '', b == null ? nameB() : ''].filter(Boolean) : [];
  const falta = faltan.length ? `<span class="falta">Falta puntaje de ${esc(faltan.join(' y '))}</span>` : '';
  return `<li><button class="card" data-id="${esc(it.id)}">${poster(it)}<span class="info"><span class="t">${esc(it.titulo)}</span><span class="m">${meta}</span>${dondeSpan(it)}<span class="sc">${sc}${puntajeExterno(it)}${falta}</span></span>${a != null && b != null ? `<span class="avg"><b>${fmt(p)}</b><small>prom.</small></span>` : ''}</button></li>`;
}
function filtered() {
  const by = {
    recientes: (a, b) => String(b.agregado || '').localeCompare(String(a.agregado || '')) || String(b.id).localeCompare(String(a.id)),
    puntaje: (a, b) => (prom(b) ?? -1) - (prom(a) ?? -1),
    imdb: (a, b) => (num(b.imdb) ?? num(b.tmdb) ?? -1) - (num(a.imdb) ?? num(a.tmdb) ?? -1),
    anio: (a, b) => (num(b.anio) ?? 0) - (num(a.anio) ?? 0),
    titulo: (a, b) => String(a.titulo).localeCompare(String(b.titulo), 'es')
  };
  const q = F.estado === 'visto' ? '' : norm(F.q); // En Vistas no hay buscador
  return items.filter(it => it.estado === F.estado && (!F.tipo || it.tipo === F.tipo) && (!F.genero || gens(it).includes(F.genero)) && (!q || norm(it.titulo).includes(q)))
    .sort(by[F.orden] || by.recientes);
}
function render() {
  $('#nPorVer').textContent = items.filter(i => i.estado === 'por ver').length;
  $('#nVistas').textContent = items.filter(i => i.estado === 'visto').length;
  $('#btnAzar').hidden = F.estado === 'visto';
  $$('#fTipo button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tipo === (F.tipo || '')));
  // Cuántas hay en esta lista (por ver o vistas) de cada tipo, en el globito de cada botón.
  $$('#fTipo button').forEach(b => { b.querySelector('.badge').textContent = items.filter(i => i.estado === F.estado && (!b.dataset.tipo || i.tipo === b.dataset.tipo)).length; });
  $('#fOrden').value = F.orden;
  $('#q').hidden = F.estado === 'visto';
  const usados = [...new Set(items.flatMap(gens))].sort((a, b) => a.localeCompare(b, 'es'));
  $('#fGenero').innerHTML = '<option value="">Todos los géneros</option>' + usados.map(g => `<option>${esc(g)}</option>`).join('');
  $('#fGenero').value = usados.includes(F.genero) ? F.genero : '';
  const r = filtered();
  $('#lista').innerHTML = r.map(card).join('');
  ponerDonde($('#lista'));
  const vacio = $('#vacio');
  vacio.hidden = r.length > 0;
  const [img, txt] = cargando && !items.length ? ['piensa', 'Buscando su lista…']
    : items.length ? ['triste', 'No hay nada con estos filtros.']
    : ['', 'Todavía no anotaron nada. Volvé al inicio y tocá Agregar para empezar.'];
  vacio.innerHTML = `<img class="mascota chica" src="mascota${img ? '-' + img : ''}.jpg" alt="" width="96" height="96"><span>${txt}</span>`;
  if (view === 'descubrir' && !agregandoEnDescubrir) renderDescubrir();
}

/* ---------- Ficha ---------- */
const PLATAFORMAS = Array.isArray(CFG.PLATAFORMAS) && CFG.PLATAFORMAS.length ? CFG.PLATAFORMAS : ['Netflix', 'Prime Video', 'Disney+', 'Max', 'Apple TV+', 'Paramount+', 'Mercado Play', 'YouTube', 'Cine', 'Otra'];
// Si un título ya tenía una plataforma que no está en la lista, se suma para no perderla.
const plataformas = actual => actual && !PLATAFORMAS.includes(actual) ? [...PLATAFORMAS, actual] : PLATAFORMAS;
let cur = null, borrarArmado = false;
function openFicha(id, pedirPuntaje = false) {
  const it = items.find(x => x.id === id); if (!it) return;
  cur = { ...it }; borrarArmado = false; $('#btnBorrar').textContent = 'Borrar';
  const meta = [it.tipo, it.anio, gens(it).join(', ')].filter(Boolean).map(esc).join(' · ');
  const imdbLink = /^tt\d+$/.test(it.imdb_id || '') ? `<a href="https://www.imdb.com/title/${it.imdb_id}/" target="_blank" rel="noopener">Ver en IMDb</a>` : '';
  $('#fichaBody').innerHTML = `
    <div class="fhead">${poster(it, 'poster big')}<div><h2>${esc(it.titulo)}</h2><p class="m">${meta}</p><p class="sc">${puntajeExterno(it)}</p>${imdbLink}</div></div>
    ${pedirPuntaje ? `<p class="pedir">Ya la vimos: pongámosle puntaje.</p>` : ''}
    ${tmdbRef(it) && tmdbKey() ? `<section class="donde-ver" aria-labelledby="dvTit"><h3 id="dvTit">Dónde verla</h3><div id="dvBody">${dondeGuardado(tmdbRef(it)) ? dondeFicha(dondeGuardado(tmdbRef(it))) : '<p class="nota">Buscando…</p>'}</div></section>` : ''}
    <div class="seg" id="fEstado" role="group" aria-label="Estado">${Object.keys(ESTADO).map(e => `<button type="button" data-estado="${e}" aria-pressed="${it.estado === e}">${ESTADO[e]}</button>`).join('')}</div>
    ${['a', 'b'].map(k => `<div class="rate"><span>Puntaje de ${esc(k === 'a' ? nameA() : nameB())}</span><div class="nums" role="group" aria-label="Puntaje de ${esc(k === 'a' ? nameA() : nameB())}">${Array.from({ length: 10 }, (_, i) => i + 1).map(n => `<button type="button" data-k="${k}" data-n="${n}" aria-pressed="${num(it['puntaje_' + k]) === n}" aria-label="${n} de 10">${n}</button>`).join('')}</div></div>`).join('')}
    <label><span id="fPlatTxt">${it.estado === 'visto' ? 'Dónde la vimos' : 'Dónde la vamos a ver'}</span><select id="fPlat"><option value="">Sin elegir</option>${plataformas(it.plataforma).map(p => `<option${p === it.plataforma ? ' selected' : ''}>${esc(p)}</option>`).join('')}</select></label>
    <label>Notas<textarea id="fNotas" rows="3">${esc(it.notas)}</textarea></label>`;
  $('#ficha').showModal();
  const ref = tmdbRef(it);
  if (ref && tmdbKey() && !dondeGuardado(ref)) {
    dondeVer(ref).then(c => { const b = $('#dvBody'); if (b && cur && cur.id === it.id) b.innerHTML = dondeFicha(c); })
      .catch(() => { const b = $('#dvBody'); if (b && cur && cur.id === it.id) b.innerHTML = '<p class="nota">No pude ver dónde está ahora.</p>'; });
  }
}
$('#ficha').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !cur) return;
  if (b.dataset.estado) { cur.estado = b.dataset.estado; $$('#fEstado button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#fPlatTxt').textContent = cur.estado === 'visto' ? 'Dónde la vimos' : 'Dónde la vamos a ver'; }
  if (b.dataset.k) {
    const k = 'puntaje_' + b.dataset.k, n = +b.dataset.n;
    cur[k] = num(cur[k]) === n ? '' : n;
    $$(`.nums button[data-k="${b.dataset.k}"]`).forEach(x => x.setAttribute('aria-pressed', num(cur[k]) === +x.dataset.n));
    if (cur[k] !== '' && cur.estado === 'por ver') { cur.estado = 'visto'; $$('#fEstado button').forEach(x => x.setAttribute('aria-pressed', x.dataset.estado === 'visto')); $('#fPlatTxt').textContent = 'Dónde la vimos'; }
  }
});
$('#btnGuardar').addEventListener('click', () => {
  cur.plataforma = $('#fPlat').value.trim(); cur.notas = $('#fNotas').value.trim();
  if (cur.estado === 'visto' && !cur.visto_el) cur.visto_el = hoy();
  const i = items.findIndex(x => x.id === cur.id); if (i < 0) return;
  items[i] = cur; persist('save', { item: cur }); $('#ficha').close(); render(); toast('Guardado');
});
$('#btnBorrar').addEventListener('click', () => {
  if (!borrarArmado) { borrarArmado = true; $('#btnBorrar').textContent = '¿Seguro? Tocá de nuevo'; return; }
  items = items.filter(x => x.id !== cur.id); persist('delete', { id: cur.id }); $('#ficha').close(); render(); toast('Borrada de la lista');
});

/* ---------- Alta ---------- */
let altaEstado = 'por ver', searchT, searchSeq = 0;
function openAlta() {
  $('#q2').value = ''; $('#res').innerHTML = '';
  const sinClave = !tmdbKey();
  $('#q2').hidden = sinClave;
  $('#altaNota').textContent = sinClave ? 'Para buscar con póster, géneros y puntaje de IMDb, cargá la clave de TMDB en el Apps Script o en Ajustes. Mientras, agregala a mano.' : '';
  $('#manual').open = sinClave;
  $('#alta').showModal();
  if (!sinClave) setTimeout(() => $('#q2').focus(), 50);
}
$('#altaEstado').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  altaEstado = b.dataset.estado; $$('#altaEstado button').forEach(x => x.setAttribute('aria-pressed', x === b));
});
$('#q2').addEventListener('input', () => {
  clearTimeout(searchT);
  const q = $('#q2').value.trim();
  if (q.length < 2) { $('#res').innerHTML = ''; return; }
  searchT = setTimeout(async () => {
    const seq = ++searchSeq;
    $('#altaNota').textContent = 'Buscando…';
    try {
      const j = await tmdb('/search/multi', { query: q, include_adult: 'false' });
      if (seq !== searchSeq) return;
      const r = (j.results || []).filter(x => x.media_type === 'movie' || x.media_type === 'tv').slice(0, 10);
      $('#altaNota').textContent = r.length ? '' : 'No encontré nada con ese nombre. Probá en inglés o agregala a mano.';
      $('#res').innerHTML = r.map(x => {
        const ya = items.some(i => i.tmdb_id === x.media_type + ':' + x.id);
        const it = { titulo: x.title || x.name, poster: x.poster_path };
        const meta = [x.media_type === 'tv' ? 'Serie' : 'Película', String(x.release_date || x.first_air_date || '').slice(0, 4)].filter(Boolean).join(' · ');
        return `<li><div class="card">${poster(it)}<span class="info"><span class="t">${esc(it.titulo)}</span><span class="m">${esc(meta)}</span><span class="ov">${esc(x.overview)}</span></span><button class="add" data-mt="${x.media_type}" data-tid="${x.id}" ${ya ? 'disabled' : ''}>${ya ? 'Ya está' : 'Agregar'}</button></div></li>`;
      }).join('');
    } catch (e) { if (seq === searchSeq) $('#altaNota').textContent = e.message; }
  }, 350);
});
$('#res').addEventListener('click', async e => {
  const b = e.target.closest('.add'); if (!b || b.disabled) return;
  b.disabled = true; b.textContent = '…';
  try {
    const it = await addFromTmdb(b.dataset.mt, b.dataset.tid, altaEstado);
    if (!it) { b.textContent = 'Ya está'; return; }
    $('#alta').close();
    if (it.estado === 'visto') openFicha(it.id, true);
  }
  catch (err) { toast(err.message); b.disabled = false; b.textContent = 'Agregar'; }
});
const mGen = new Set();
$('#mGeneros').innerHTML = GENEROS.map(g => `<button type="button" data-g="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join('');
$('#mGeneros').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const g = b.dataset.g; mGen.has(g) ? mGen.delete(g) : mGen.add(g); b.setAttribute('aria-pressed', mGen.has(g));
});
$('#manualForm').addEventListener('submit', e => {
  e.preventDefault();
  const titulo = $('#mTitulo').value.trim(); if (!titulo) return;
  const it = { id: uid(), titulo, tipo: $('#mTipo').value, generos: [...mGen].join(', '), anio: $('#mAnio').value.replace(/\D/g, '').slice(0, 4), estado: altaEstado, puntaje_a: '', puntaje_b: '', notas: '', plataforma: '', imdb: '', tmdb: '', tmdb_id: '', imdb_id: '', poster: '', agregado: hoy(), visto_el: altaEstado === 'visto' ? hoy() : '' };
  items.unshift(it); persist('save', { item: it });
  e.target.reset(); mGen.clear(); $$('#mGeneros button').forEach(b => b.setAttribute('aria-pressed', 'false'));
  $('#alta').close(); render(); toast(titulo, true);
  if (it.estado === 'visto') openFicha(it.id, true);
});

/* ---------- Al azar ---------- */
let azarId = null;
function elegir() {
  const pool = items.filter(it => it.estado === 'por ver' && (!F.tipo || it.tipo === F.tipo) && (!F.genero || gens(it).includes(F.genero)));
  const filtro = [F.tipo, F.genero].filter(Boolean).join(', ');
  if (!pool.length) { $('#azarNota').textContent = 'No hay nada pendiente' + (filtro ? ` con el filtro ${filtro}` : '') + '.'; $('#azarBody').innerHTML = ''; azarId = null; return; }
  const opciones = pool.length > 1 ? pool.filter(x => x.id !== azarId) : pool;
  const it = opciones[Math.floor(Math.random() * opciones.length)];
  azarId = it.id;
  $('#azarNota').textContent = `Entre ${pool.length} pendientes${filtro ? ' (' + filtro + ')' : ''}, hoy toca:`;
  $('#azarBody').innerHTML = `<ul class="lista">${card(it)}</ul>`;
}
$('#btnAzar').addEventListener('click', () => { azarId = null; elegir(); $('#azar').showModal(); });
$('#btnOtra').addEventListener('click', elegir);
$('#btnVerFicha').addEventListener('click', () => { if (!azarId) return; $('#azar').close(); openFicha(azarId); });
$('#azarBody').addEventListener('click', e => { const c = e.target.closest('.card'); if (c) { $('#azar').close(); openFicha(c.dataset.id); } });

/* ---------- Descubrir ---------- */
let dSeq = 0, rSeq = 0, recKey = '';
let generosAbiertos = false;
// "Para nosotros" va en un carrusel de a 5. Cada visita a Descubrir arranca en otras 5 y "Ver más" suma las siguientes.
const REC_PASO = 5;
let recPool = [], recMt = '', recLista = [], recInicio = 0, recMostradas = 0, nuevaVisitaDescubrir = false;
const recVistas = store.get('pys.recVistas', {});
function recOrden() { return [...recLista.slice(recInicio), ...recLista.slice(0, recInicio)]; }
function guardarAvanceRecs() {
  recVistas[D.tipo] = recLista.length ? (recInicio + recMostradas) % recLista.length : 0;
  store.set('pys.recVistas', recVistas);
}
function empezarRecs() {
  nuevaVisitaDescubrir = false;
  const enLista = new Set(items.map(i => i.tmdb_id).filter(Boolean));
  recLista = recPool.filter(x => !recMt || !enLista.has(recMt + ':' + x.id));
  recInicio = recLista.length ? (recVistas[D.tipo] || 0) % recLista.length : 0;
  recMostradas = Math.min(REC_PASO, recLista.length);
  guardarAvanceRecs();
  const ul = $('#dRec');
  ul.innerHTML = recOrden().slice(0, recMostradas).map(x => recCard(x, recMt)).join('');
  ul.scrollLeft = 0;
  completarRecs(recOrden().slice(0, recMostradas));
}
function completarRecs(nuevas) {
  const ul = $('#dRec');
  $('#dRecMas').hidden = recMostradas >= recLista.length;
  $('#recFlechas').hidden = recMostradas < 2;
  flechasRecs();
  if (!recMt) return;
  ponerDonde(ul);
  const seq = rSeq;
  if (omdbKey()) ponerImdb(nuevas, recMt, ul, () => seq === rSeq);
}
function flechasRecs() {
  const ul = $('#dRec');
  $('#recAnt').disabled = ul.scrollLeft < 8;
  $('#recSig').disabled = ul.scrollLeft + ul.clientWidth >= ul.scrollWidth - 8;
}
function pasoRecs() { const li = $('#dRec li'); return li ? li.getBoundingClientRect().width + 12 : 300; }
$('#recAnt').addEventListener('click', () => $('#dRec').scrollBy({ left: -pasoRecs(), behavior: 'smooth' }));
$('#recSig').addEventListener('click', () => $('#dRec').scrollBy({ left: pasoRecs(), behavior: 'smooth' }));
$('#dRec').addEventListener('scroll', flechasRecs, { passive: true });
$('#dRecMas').addEventListener('click', () => {
  const antes = recMostradas;
  recMostradas = Math.min(recMostradas + REC_PASO, recLista.length);
  guardarAvanceRecs();
  const nuevas = recOrden().slice(antes, recMostradas);
  const ul = $('#dRec');
  ul.insertAdjacentHTML('beforeend', nuevas.map(x => recCard(x, recMt)).join(''));
  completarRecs(nuevas);
  // Lleva el carrusel a la primera nueva, sin mover la página.
  const li = ul.children[antes];
  if (li) ul.scrollTo({ left: li.offsetLeft - ul.offsetLeft, behavior: 'smooth' });
});
// Qué géneros les gustan más: promedio de sus puntajes por género (mínimo un título puntuado).
function gustos(tipo) {
  const acc = {};
  items.filter(i => i.tipo === tipo && prom(i) != null).forEach(i => gens(i).forEach(g => { (acc[g] = acc[g] || []).push(prom(i)); }));
  return Object.entries(acc).map(([g, v]) => ({ g, n: v.length, p: v.reduce((a, b) => a + b, 0) / v.length }))
    .sort((a, b) => b.p - a.p || b.n - a.n);
}
function renderDescubrir() {
  $$('#dTipo button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tipo === D.tipo));
  $('#dDecada').value = D.decada;
  // Orden elegido por Gise; el corazón va solo en Ciencia ficción. Después, el resto en orden alfabético.
  const fav = ['Ciencia ficción'];
  const orden = [...GEN_PRIMERO, ...GENEROS.filter(g => !GEN_PRIMERO.includes(g))];
  // Hasta Crimen a la vista; el resto aparece con "Ver más" (o si el género elegido está entre esos).
  const corte = orden.indexOf('Crimen') + 1;
  const abiertos = generosAbiertos || orden.indexOf(D.genero) >= corte;
  $('#dGeneros').innerHTML = orden.map((g, i) => `<button type="button" data-g="${esc(g)}" aria-pressed="${g === D.genero}"${!abiertos && i >= corte ? ' hidden' : ''}>${esc(g)}${fav.includes(g) ? '<span class="fav" aria-hidden="true">♥</span><span class="vh"> (favorito)</span>' : ''}</button>`).join('')
    + (abiertos ? '' : '<button type="button" class="mas-generos" id="dGenMas">Ver más</button>');
  $('#dGustos').textContent = '';
  const plural = D.tipo === 'Serie' ? 'series' : 'películas';
  $('#dTopTit').textContent = `Mejor puntuadas de ${D.genero.toLowerCase()}`;
  $('#dMineTit').textContent = `Las de ${D.genero.toLowerCase()} que más nos gustaron`;
  const mine = items.filter(i => i.tipo === D.tipo && gens(i).includes(D.genero) && prom(i) != null).sort((a, b) => prom(b) - prom(a)).slice(0, 5);
  $('#dMine').innerHTML = mine.length ? mine.map(card).join('') : `<li class="nota">Todavía no puntuaron ${plural} de ${esc(D.genero.toLowerCase())}.</li>`;
  cargarRecs();
  cargarTop();
}
function recCard(x, mt) {
  const ya = mt && items.some(i => i.tmdb_id === mt + ':' + x.id);
  const it = { titulo: x.titulo, poster: x.poster };
  const sc = x.nota != null ? `<span class="sc"><span class="imdb">TMDB ${fmt(x.nota)}</span>${mt ? `<span class="imdb" data-imdb="${x.id}"></span>` : ''}</span>` : '';
  const btn = mt ? `<button class="add" data-mt="${mt}" data-tid="${x.id}" ${ya ? 'disabled' : ''}>${ya ? 'En la lista' : '+ Por ver'}</button>` : '';
  return `<li><div class="card">${poster(it)}<span class="info"><span class="t">${esc(x.titulo)}</span><span class="m">${esc(x.anio || '')}</span><span class="porque">Porque nos gustó ${esc(x.porque)}</span>${mt ? dondeSpan({ tmdb_id: mt + ':' + x.id }) : ''}${sc}</span>${btn}</div></li>`;
}
// Recomendaciones de TMDB a partir de lo que mejor puntuaron, sin lo que ya está en la lista.
async function cargarRecs() {
  const nota = $('#dRecNota'), ul = $('#dRec');
  const plural = D.tipo === 'Serie' ? 'series' : 'películas';
  if (demo() && !tmdbKey()) {
    nota.textContent = 'Así se ven las recomendaciones (son de ejemplo).';
    const k = 'demo|' + D.tipo;
    if (k === recKey && !nuevaVisitaDescubrir) return;
    recKey = k; recPool = SAMPLE_RECS[D.tipo] || []; recMt = '';
    empezarRecs();
    return;
  }
  if (!tmdbKey()) { recKey = ''; ul.innerHTML = ''; $('#dRecMas').hidden = true; $('#recFlechas').hidden = true; nota.textContent = 'Con la clave de TMDB, acá aparecen recomendaciones armadas con lo que mejor puntuaron.'; return; }
  const semillas = items.filter(i => i.tipo === D.tipo && prom(i) != null && prom(i) >= 7.5 && /^(movie|tv):\d+$/.test(i.tmdb_id || ''))
    .sort((a, b) => prom(b) - prom(a)).slice(0, 6);
  if (!semillas.length) { recKey = ''; ul.innerHTML = ''; $('#dRecMas').hidden = true; $('#recFlechas').hidden = true; nota.textContent = `Cuando puntuemos con 7,5 o más alguna de las ${plural} que agregamos desde la búsqueda, acá aparecen parecidas.`; return; }
  // Lo que ya agregaron se saca al empezar cada visita, así que agregar uno no vuelve a buscar ni mueve el carrusel.
  const key = D.tipo + '|' + semillas.map(i => i.tmdb_id + '=' + prom(i)).join(',');
  if (key === recKey) { if (nuevaVisitaDescubrir) empezarRecs(); return; }
  recKey = key;
  const seq = ++rSeq;
  nota.textContent = 'Buscando…'; ul.innerHTML = ''; $('#dRecMas').hidden = true; $('#recFlechas').hidden = true;
  const mt = D.tipo === 'Serie' ? 'tv' : 'movie';
  const enLista = new Set(items.map(i => i.tmdb_id).filter(Boolean));
  const pool = {};
  try {
    await Promise.all(semillas.map(async s => {
      const id = s.tmdb_id.split(':')[1];
      const j = await tmdb(`/${mt}/${id}/recommendations`);
      (j.results || []).slice(0, 20).forEach((x, pos) => {
        if (enLista.has(mt + ':' + x.id) || (x.vote_count || 0) < 100) return;
        const r = pool[x.id] = pool[x.id] || { id: x.id, titulo: x.title || x.name, anio: String(x.release_date || x.first_air_date || '').slice(0, 4), poster: x.poster_path, nota: x.vote_average, puntos: 0, porque: s.titulo, mejor: -Infinity };
        // Suma más si la recomiendan varias de sus favoritas y si viene de una que puntuaron más alto.
        const peso = prom(s) - 6 + (20 - pos) / 20;
        r.puntos += peso + (x.vote_average || 0) / 10;
        if (peso > r.mejor) { r.mejor = peso; r.porque = s.titulo; }
      });
    }));
    if (seq !== rSeq) return;
    const res = Object.values(pool).sort((a, b) => b.puntos - a.puntos).slice(0, 40);
    nota.textContent = res.length ? `Parecidas a las ${plural} que mejor puntuaron.` : 'No encontré recomendaciones nuevas por ahora.';
    recPool = res; recMt = mt;
    empezarRecs();
  } catch (e) { if (seq === rSeq) { nota.textContent = e.message; recKey = ''; } }
}
// Trae el puntaje de IMDb de a 4 por vez, para no saturar la clave gratuita de OMDb.
async function ponerImdb(lista, mt, ul, vigente) {
  const cola = lista.slice();
  const worker = async () => {
    while (cola.length && vigente()) {
      const x = cola.shift();
      try {
        const ids = await tmdb(`/${mt}/${x.id}/external_ids`);
        const v = await imdbRating(ids.imdb_id);
        const el = ul.querySelector(`[data-imdb="${x.id}"]`);
        if (el && v != null && vigente()) el.textContent = 'IMDb ' + fmt(v);
      } catch (e) { /* sigue con el próximo */ }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
}
async function cargarTop() {
  const seq = ++dSeq, nota = $('#dNota'), ul = $('#dTop');
  ul.innerHTML = '';
  if (!tmdbKey()) {
    nota.textContent = demo()
      ? 'En la vista previa no se ven. Cuando la app esté conectada a la planilla, acá aparecen las mejor puntuadas de cada género.'
      : 'Para ver las mejor puntuadas de cada género falta la clave de TMDB en el puente.';
    return;
  }
  const tv = D.tipo === 'Serie', gid = genreId(tv ? TV_G : MOVIE_G, D.genero);
  if (!gid) { nota.textContent = 'TMDB no tiene esta categoría para series. Probá con películas.'; return; }
  const p = { with_genres: gid, sort_by: 'vote_average.desc', 'vote_count.gte': tv ? 300 : 1500, include_adult: 'false' };
  const campo = tv ? 'first_air_date' : 'primary_release_date';
  const dec = +D.decada;
  if (dec === 1900) p[campo + '.lte'] = '1999-12-31';
  else if (dec) { p[campo + '.gte'] = dec + '-01-01'; if (dec < 2020) p[campo + '.lte'] = (dec + 9) + '-12-31'; }
  nota.textContent = 'Buscando…';
  try {
    const j = await tmdb('/discover/' + (tv ? 'tv' : 'movie'), p);
    if (seq !== dSeq) return;
    const res = (j.results || []).slice(0, 15);
    const mt = tv ? 'tv' : 'movie';
    nota.textContent = res.length ? `Ordenadas por el puntaje de TMDB${omdbKey() ? ', con el de IMDb al lado' : ''}.` : 'No encontré títulos con esos filtros.';
    ul.innerHTML = res.map(x => {
      const ya = items.some(i => i.tmdb_id === mt + ':' + x.id);
      const it = { titulo: x.title || x.name, poster: x.poster_path };
      const anio = String(x.release_date || x.first_air_date || '').slice(0, 4);
      return `<li><div class="card">${poster(it)}<span class="info"><span class="t">${esc(it.titulo)}</span><span class="m">${esc(anio)}</span>${dondeSpan({ tmdb_id: mt + ':' + x.id })}<span class="sc"><span class="imdb">TMDB ${fmt(x.vote_average)}</span><span class="imdb" data-imdb="${x.id}"></span></span></span><button class="add" data-mt="${mt}" data-tid="${x.id}" ${ya ? 'disabled' : ''}>${ya ? 'En la lista' : '+ Por ver'}</button></div></li>`;
    }).join('');
    ponerDonde(ul);
    if (omdbKey()) ponerImdb(res, mt, ul, () => seq === dSeq);
  } catch (e) { if (seq === dSeq) nota.textContent = e.message; }
}
$('#dTipo').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; D.tipo = b.dataset.tipo; store.set('pys.descubrir', D); $('#titulo').textContent = tituloDe('descubrir'); renderDescubrir(); });
$('#dDecada').addEventListener('change', e => { D.decada = e.target.value; store.set('pys.descubrir', D); renderDescubrir(); });
$('#dGeneros').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'dGenMas') {
    generosAbiertos = true;
    const prim = $('#dGeneros button[hidden]');
    $$('#dGeneros button[hidden]').forEach(x => { x.hidden = false; });
    b.remove();
    if (prim) prim.focus();
    return;
  }
  D.genero = b.dataset.g; store.set('pys.descubrir', D); renderDescubrir(); });
const alAgregar = async e => {
  const b = e.target.closest('.add'); if (!b || b.disabled) return;
  b.disabled = true; b.textContent = '…';
  agregandoEnDescubrir = true;
  try {
    await addFromTmdb(b.dataset.mt, b.dataset.tid, 'por ver');
    // Si el mismo título aparece en otra lista de Descubrir, también queda marcado.
    $$(`#vDescubrir .add[data-mt="${b.dataset.mt}"][data-tid="${b.dataset.tid}"]`).forEach(x => { x.disabled = true; x.textContent = 'En la lista'; });
  }
  catch (err) { toast(err.message); b.disabled = false; b.textContent = '+ Por ver'; }
  finally { agregandoEnDescubrir = false; }
};
$('#dTop').addEventListener('click', alAgregar);
$('#dRec').addEventListener('click', alAgregar);
$('#dMine').addEventListener('click', e => { const c = e.target.closest('.card'); if (c) openFicha(c.dataset.id); });

/* ---------- Ajustes ---------- */
function openAjustes(msg = '') {
  $('#ajustesNota').textContent = msg;
  $('#aUrl').value = S.scriptUrl;
  $('#aA').value = S.personaA; $('#aB').value = S.personaB;
  $('#aTmdb').value = S.tmdbKey; $('#aOmdb').value = S.omdbKey;
  if (!$('#ajustes').open) $('#ajustes').showModal();
}
$('#ajustesForm').addEventListener('submit', async e => {
  e.preventDefault();
  const url = $('#aUrl').value.trim();
  if (url && !/^https:\/\/script\.google(usercontent)?\.com\//.test(url)) { $('#ajustesNota').textContent = 'La URL tiene que ser la de tu Apps Script (empieza con https://script.google.com/).'; return; }
  const urlNueva = url !== S.scriptUrl;
  Object.assign(S, { scriptUrl: url, personaA: $('#aA').value.trim(), personaB: $('#aB').value.trim(), tmdbKey: $('#aTmdb').value.trim(), omdbKey: $('#aOmdb').value.trim(), demoElegido: !url });
  guardarAjustes();
  // Si cambió la planilla, hay que entrar de nuevo con el PIN de esa planilla.
  if (url && urlNueva) { $('#ajustes').close(); salir(); return; }
  if (url) {
    $('#ajustesNota').textContent = 'Probando…';
    try { await call('config'); } catch (err) { $('#ajustesNota').textContent = err.message; return; }
    toast('Conectado con la planilla');
  }
  $('#ajustes').close(); load();
});
$('#btnDemo').addEventListener('click', () => {
  S.scriptUrl = ''; S.demoElegido = true; guardarAjustes();
  store.set('pys.demo', null); $('#ajustes').close(); load(); toast('Modo ejemplo');
});

/* ---------- Eventos generales ---------- */
$('#lista').addEventListener('click', e => { const c = e.target.closest('.card'); if (c) openFicha(c.dataset.id); });
$('#q').addEventListener('input', e => { F.q = e.target.value; render(); });
$('#fTipo').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; F.tipo = b.dataset.tipo; store.set('pys.filtros', F); render(); });
for (const [id, k] of [['fGenero', 'genero'], ['fOrden', 'orden']]) $('#' + id).addEventListener('change', e => { F[k] = e.target.value; store.set('pys.filtros', F); render(); });
/* ---------- Pantallas: PIN, inicio y secciones ---------- */
const TITULOS = { home: 'Pelis y series', listas: 'Nuestra lista', porver: 'Por ver', vistas: 'Vistas', descubrir: 'Descubrir' };
// En Descubrir el título dice qué se está mirando: pelis o series.
// Subtítulo bajo el título de la barra, solo en las páginas que lo tienen.
const SUBTITULOS = { porver: 'Mirá lo que falta por ver', vistas: 'Mirá todas las que vimos' };
const tituloDe = view => view === 'descubrir' ? (D.tipo === 'Serie' ? 'Descubrir series' : 'Descubrir pelis') : TITULOS[view];
// A dónde lleva la flecha de volver desde cada página.
const PADRE = { listas: 'home', porver: 'listas', vistas: 'listas', descubrir: 'home' };
const HASH = { home: '', listas: 'lista', porver: 'porver', vistas: 'vistas', descubrir: 'descubrir' };
const llegoDesde = {};
function ir() {
  const h = location.hash.slice(1);
  const antes = view;
  view = { lista: 'listas', porver: 'porver', vistas: 'vistas', descubrir: 'descubrir' }[h] || 'home';
  // Si se entró desde la página de arriba, «volver» es lo mismo que el botón atrás del celular.
  if (PADRE[view] === antes) llegoDesde[view] = true;
  else if (antes !== view && PADRE[antes] !== view) llegoDesde[view] = false;
  if (view === 'porver' || view === 'vistas') { F.estado = view === 'vistas' ? 'visto' : 'por ver'; store.set('pys.filtros', F); render(); }
  $('#vHome').hidden = view !== 'home'; $('#vListas').hidden = view !== 'listas';
  $('#vLista').hidden = view !== 'porver' && view !== 'vistas'; $('#vDescubrir').hidden = view !== 'descubrir';
  $('#btnVolver').hidden = view === 'home';
  $('.top').hidden = view === 'home'; document.body.classList.toggle('sin-barra', view === 'home'); document.body.classList.toggle('en-listas', view === 'listas');
  $('#btnVolver').setAttribute('aria-label', view === 'porver' || view === 'vistas' ? 'Volver a Nuestra lista' : 'Volver al inicio');
  $('#titulo').textContent = tituloDe(view);
  $('.top').classList.toggle('seccion', view !== 'home');
  $('#sub').textContent = SUBTITULOS[view] || ''; $('#sub').hidden = !SUBTITULOS[view];
  if (view === 'descubrir') { nuevaVisitaDescubrir = true; generosAbiertos = false; renderDescubrir(); }
  scrollTo(0, 0);
}
// Al agregar desde Descubrir no se vuelve a dibujar la pantalla, para que no salte y no pierdan dónde estaban.
var agregandoEnDescubrir = false;
addEventListener('hashchange', ir);
$('#btnVolver').addEventListener('click', () => {
  if (llegoDesde[view]) { history.back(); return; }
  const destino = HASH[PADRE[view] || 'home'];
  history.replaceState(null, '', location.pathname + location.search + (destino ? '#' + destino : ''));
  ir();
});
// Estado de la pantalla del PIN: saluda, piensa mientras entra, triste si el PIN falla, festeja al entrar.
function cara(c) { $('#pantallaPin').dataset.estado = c; }
$('#pin').addEventListener('input', () => { if ($('#pantallaPin').dataset.estado === 'triste') { cara('saluda'); $('#pinError').textContent = ''; } });
function mostrarPin(msg = '') {
  $('#app').hidden = true; $('#pantallaPin').hidden = false;
  $('#pinSub').textContent = `de ${nameA()} y ${nameB()}`;
  $('#pinError').textContent = msg; $('#pinNota').hidden = !demo();
  cara(msg ? 'triste' : 'saluda');
  $('#pin').value = '';
  setTimeout(() => $('#pin').focus(), 50);
}
// Al entrar bien, los pochoclos saltan del balde del perro (fondo de 832x1248, balde en 416,790).
new Image().src = 'pochoclo.png';
// En el celu primero se cierra el teclado (si no, tapa el balde) y se espera a que la pantalla se acomode.
async function saltanPochoclos() {
  const p = $('#pantallaPin');
  if (!p.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (document.activeElement && document.activeElement.matches('input')) { document.activeElement.blur(); await new Promise(ok => setTimeout(ok, 350)); }
  const r = p.getBoundingClientRect(), s = Math.max(r.width / 832, r.height / 1248);
  const vh = window.visualViewport ? visualViewport.height : innerHeight;
  const x0 = r.left + (r.width - 832 * s) / 2 + 416 * s, y0 = Math.min(r.top + r.height - 1248 * s + 790 * s, vh * .78);
  const capa = document.createElement('div'); capa.className = 'pochoclos'; capa.setAttribute('aria-hidden', 'true');
  document.body.append(capa);
  let fin = 0;
  for (let i = 0; i < 18; i++) {
    const img = new Image(); img.src = 'pochoclo.png'; img.alt = '';
    const t = (50 + Math.random() * 40) * s;
    img.style.width = t + 'px';
    img.style.left = (x0 + (Math.random() - .5) * 280 * s - t / 2) + 'px';
    img.style.top = (y0 + Math.random() * 40 * s - t / 2) + 'px';
    capa.append(img);
    const dx = (Math.random() - .5) * r.width * .7, dy = -(.3 + Math.random() * .27) * vh;
    const giro = (Math.random() - .5) * 540, delay = i * 30, dur = 1000 + Math.random() * 350;
    fin = Math.max(fin, delay + dur);
    img.animate([
      { transform: 'translate(0,0) scale(.5) rotate(0deg)', opacity: 0, easing: 'cubic-bezier(.15,.7,.35,1)' },
      { offset: .08, opacity: 1 },
      { offset: .5, transform: `translate(${dx * .6}px,${dy}px) scale(1) rotate(${giro * .5}deg)`, opacity: 1, easing: 'cubic-bezier(.55,0,.85,.4)' },
      { transform: `translate(${dx}px,${dy * .2}px) scale(1) rotate(${giro}deg)`, opacity: 0 }
    ], { duration: dur, delay, fill: 'both' });
  }
  await new Promise(ok => setTimeout(ok, Math.min(fin, 1400)));
}
function mostrarApp() { $$('.pochoclos').forEach(c => c.remove()); $('#pantallaPin').hidden = true; $('#app').hidden = false; ir(); load(); }
function salir() {
  S.pin = ''; ses.set('');
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  mostrarPin();
}
$('#pinForm').addEventListener('submit', async e => {
  e.preventDefault();
  const v = $('#pin').value.trim();
  if (!v) { $('#pinError').textContent = 'Escribí el PIN.'; return; }
  if (demo()) { S.pin = v; ses.set(v); $('#pinBtn').disabled = true; await saltanPochoclos(); $('#pinBtn').disabled = false; mostrarApp(); return; }
  const b = $('#pinBtn'); b.disabled = true; $('#pinError').textContent = 'Entrando…'; cara('piensa');
  S.pin = v;
  try {
    const c = await call('config'); remote = c.config || {}; store.set('pys.remoto', remote);
    ses.set(v); $('#pinError').textContent = ''; cara('festeja');
    await saltanPochoclos(); mostrarApp();
  } catch (err) {
    S.pin = '';
    $('#pinError').textContent = /pin/i.test(err.message) ? 'El PIN no es correcto.' : err.message;
    cara('triste');
    $('#pin').select();
  } finally { b.disabled = false; }
});
$('#btnSalir').addEventListener('click', () => { $('#ajustes').close(); salir(); });
$('#btnAlta').addEventListener('click', openAlta);
document.addEventListener('click', e => {
  if (e.target.closest('[data-close]')) e.target.closest('dialog')?.close();
  const o = e.target.closest('[data-open="ajustes"]'); if (o) openAjustes();
});
// Tocar afuera de una hoja la cierra.
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
// Si un póster no carga, queda la inicial con color.
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.remove(); }, true);

// App instalable y con lo último guardado sin conexión (solo cuando está publicada, no en la vista previa).
try {
  if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});
} catch (e) { /* sin service worker */ }

if (S.pin) mostrarApp(); else mostrarPin();
}
