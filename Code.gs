/**
 * @OnlyCurrentDoc
 * Backend del Rosario Perpetuo — Google Apps Script
 * Guarda las inscripciones en ESTA Hoja de cálculo y las entrega a la página web.
 * Pégalo desde la Hoja: Extensiones > Apps Script (ver INSTRUCCIONES.md).
 * Solo pide acceso a esta Hoja (permiso no sensible).
 */
const HOJA = 'Inscritos';
const CUPOS_POR_HORA = 2;    // debe coincidir con CONFIG.CUPOS_POR_HORA de index.html
const TOTAL_HORAS = 9 * 24;  // DIAS * 24
const ENCABEZADOS = ['Registrado', 'Slot', 'Día', 'Horario (Colombia)', 'Nombre', 'Ciudad', 'País', 'Lat', 'Lng'];

function hoja_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(HOJA);
  if (!sh) {
    sh = ss.insertSheet(HOJA);
    sh.appendRow(ENCABEZADOS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, ENCABEZADOS.length).setFontWeight('bold').setBackground('#1d2a48').setFontColor('#f0d78c');
  }
  return sh;
}

function leer_() {
  const sh = hoja_();
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, ENCABEZADOS.length).getValues()
    .filter(r => r[4] !== '' && r[1] !== '')
    .map(r => ({ slot: Number(r[1]), nombre: String(r[4]), ciudad: String(r[5]), pais: String(r[6]), lat: r[7], lng: r[8] }));
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Evita que un texto se interprete como fórmula en la hoja
function limpio_(s, max) {
  s = String(s || '').replace(/\s+/g, ' ').trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

// Coordenadas calculadas por la página (OpenStreetMap); se validan aquí
function coord_(v, lim) {
  const n = Number(v);
  return v !== null && v !== '' && isFinite(n) && Math.abs(n) <= lim ? Math.round(n * 10000) / 10000 : '';
}

function doGet() {
  return json_({ ok: true, inscritos: leer_() });
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'Datos inválidos.' }); }

  const nombre = limpio_(d.nombre, 60);
  const ciudad = limpio_(d.ciudad, 60);
  const pais = String(d.pais || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);
  const slot = Number(d.slot);
  if (!nombre || !ciudad || pais.length !== 2) return json_({ ok: false, error: 'Completa nombre, ciudad y país.' });
  if (!Number.isInteger(slot) || slot < 0 || slot >= TOTAL_HORAS) return json_({ ok: false, error: 'Horario inválido.' });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return json_({ ok: false, error: 'Mucha gente inscribiéndose a la vez. Intenta de nuevo.' });
  try {
    const actuales = leer_();
    const enHora = actuales.filter(x => x.slot === slot);
    if (enHora.length >= CUPOS_POR_HORA) return json_({ ok: false, error: 'Esa hora se acaba de llenar. Elige otra, por favor.', inscritos: actuales });
    if (enHora.some(x => x.nombre.toLowerCase() === nombre.toLowerCase())) return json_({ ok: false, error: 'Ya estás inscrito en esa hora.', inscritos: actuales });

    hoja_().appendRow([new Date(), slot, Math.floor(slot / 24) + 1, limpio_(d.hora, 80), nombre, ciudad, pais, coord_(d.lat, 90), coord_(d.lng, 180)]);
    SpreadsheetApp.flush();
    return json_({ ok: true, inscritos: leer_() });
  } finally {
    lock.releaseLock();
  }
}

/** Ejecuta esto una vez desde el editor para crear la pestaña "Inscritos" y autorizar. */
function configurar() {
  hoja_();
}
