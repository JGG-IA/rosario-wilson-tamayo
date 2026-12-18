/**
 * Backend del Rosario Perpetuo — Google Apps Script
 * Guarda las inscripciones en esta Hoja de cálculo y las entrega a la página web.
 * Pega este código en: Extensiones > Apps Script (ver INSTRUCCIONES.md).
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

function geocodificar_(ciudad, pais) {
  const clave = ('geo|' + ciudad + '|' + pais).toLowerCase().slice(0, 240);
  const cache = CacheService.getScriptCache();
  const enCache = cache.get(clave);
  if (enCache) return JSON.parse(enCache);
  let res = { lat: '', lng: '' };
  try {
    const r = Maps.newGeocoder().setLanguage('es').setRegion(pais.toLowerCase()).geocode(ciudad + ', ' + pais);
    if (r.status === 'OK' && r.results.length) {
      const loc = r.results[0].geometry.location;
      res = { lat: loc.lat, lng: loc.lng };
    }
  } catch (e) { console.warn(e); }
  cache.put(clave, JSON.stringify(res), 21600);
  return res;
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

  const geo = geocodificar_(ciudad, pais);   // fuera del bloqueo: puede tardar

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return json_({ ok: false, error: 'Mucha gente inscribiéndose a la vez. Intenta de nuevo.' });
  try {
    const actuales = leer_();
    const enHora = actuales.filter(x => x.slot === slot);
    if (enHora.length >= CUPOS_POR_HORA) return json_({ ok: false, error: 'Esa hora se acaba de llenar. Elige otra, por favor.', inscritos: actuales });
    if (enHora.some(x => x.nombre.toLowerCase() === nombre.toLowerCase())) return json_({ ok: false, error: 'Ya estás inscrito en esa hora.', inscritos: actuales });

    hoja_().appendRow([new Date(), slot, Math.floor(slot / 24) + 1, limpio_(d.hora, 80), nombre, ciudad, pais, geo.lat, geo.lng]);
    SpreadsheetApp.flush();
    return json_({ ok: true, inscritos: leer_() });
  } finally {
    lock.releaseLock();
  }
}

/** Ejecuta esto una vez desde el editor para crear la hoja y autorizar los permisos. */
function configurar() {
  hoja_();
  console.log(geocodificar_('Medellín', 'CO'));
}
