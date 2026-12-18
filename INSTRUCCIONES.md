# Rosario Perpetuo — cómo publicarlo

> **Ya publicado**
> - Página: https://jgg-ia.github.io/rosario-wilson-tamayo/
> - Hoja de inscripciones: "Rosario Perpetuo - Wilson Tamayo" (Drive de Lazos de Amor Mariano), pestaña **Inscritos**
> - Código: proyecto Apps Script "Rosario - Inscripciones" (Hoja → Extensiones → Apps Script)
>
> Importante: el código debe crearse **desde la Hoja** (Extensiones → Apps Script) y llevar `/** @OnlyCurrentDoc */`. Así solo pide acceso a esa Hoja; si pide acceso a todas las Hojas, Google lo bloquea. Los permisos se aprueban en Chrome o Edge, no en navegadores integrados.

La página tiene dos partes:

| Parte | Dónde vive | Para qué |
|---|---|---|
| `index.html` | **GitHub Pages** (gratis) | Lo que ve la gente: horarios, registro, mapa, muro |
| `Code.gs` | **Google Apps Script** dentro de una Hoja de cálculo (gratis) | Guarda los registros. GitHub Pages solo sirve archivos y no puede guardar datos por sí solo |

Los registros quedan en una Hoja de Google normal, pestaña **Inscritos**: puedes verlos, corregir un nombre o borrar una fila, y la página se actualiza sola.

---

## Paso 1 — Crear la hoja y el backend (10 min)

1. Crea una Hoja de cálculo nueva en Google Drive (ej. *Rosario Wilson Tamayo*).
2. Menú **Extensiones → Apps Script**.
3. Borra lo que aparece y pega todo el contenido de `Code.gs`. Guarda (💾).
4. En la lista de funciones de arriba elige **`configurar`** y pulsa **Ejecutar** (en Chrome).
   Google pedirá permisos: *Revisar permisos → tu cuenta → Configuración avanzada → Ir a (proyecto) → Permitir*.
   Esto crea la pestaña **Inscritos**.
5. Pulsa **Implementar → Nueva implementación**:
   - Tipo (⚙️): **Aplicación web**
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario**
   - **Implementar** → copia la **URL de la aplicación web** (termina en `/exec`).

> Si más adelante cambias `Code.gs`, usa **Implementar → Gestionar implementaciones → ✏️ → Versión: Nueva** para que la URL siga siendo la misma.

## Paso 2 — Configurar la página

Abre `index.html` y, cerca del inicio del bloque `<script>`, edita `CONFIG`:

```js
API_URL: 'https://script.google.com/macros/s/XXXX/exec',  // la URL del paso 1
NOMBRE: 'Wilson Tamayo',
FECHA_INICIO: '2026-12-21',   // Día 1, empieza a las 12:00 a. m. hora Colombia
DIAS: 9,
CUPOS_POR_HORA: 2,
FOTO_URL: '',                 // opcional, ej. 'wilson.jpg' (sube la foto al repositorio)
```

Si cambias `CUPOS_POR_HORA` o `DIAS`, cambia también `CUPOS_POR_HORA` y `TOTAL_HORAS` al inicio de `Code.gs`.

Sin `API_URL` la página funciona en **modo demostración** (con datos de ejemplo, guardados solo en tu navegador), útil para revisarla.

## Paso 3 — Publicar en GitHub Pages

1. En github.com: **New repository** → nombre, ej. `rosario-wilson` → **Public** → *Create*.
2. **Add file → Upload files** → sube `index.html` (y la foto si la usas) → *Commit*.
3. **Settings → Pages** → *Source: Deploy from a branch* → Branch **main**, carpeta **/ (root)** → *Save*.
4. En 1–2 minutos queda en: `https://TU-USUARIO.github.io/rosario-wilson/`

Ese es el enlace para compartir por WhatsApp.

## Qué hace la página

- **Anillo-rosario**: 216 cuentas, una por hora; se doran al llenarse.
- **Mapa de calor 9 × 24**: se ve de un vistazo qué horas están vacías; al tocar una, salta a ella.
- **Pestañas por día** con cada hora, sus cupos, nombres, bandera y ciudad. *Solo horarios con cupo* oculta las horas llenas.
- **"Tomar el próximo horario libre"**: busca la siguiente hora vacía y abre el formulario.
- **Hora local**: quien está fuera de Colombia puede ver los horarios en su propia hora.
- **"Ahora mismo"**: cuenta regresiva antes de empezar; durante la novena muestra quién está rezando en esa hora.
- **Mapa mundial** con un punto por ciudad (la ubicación la calcula la página con OpenStreetMap a partir de ciudad y país) y conteo por país.
- **Muro** de personas agrupadas por país, con buscador.
- Al registrarse: botón para **Google Calendar**, archivo **.ics** (iPhone/Outlook, con aviso 10 min antes) e **invitación por WhatsApp**.
- Se actualiza sola cada minuto. El servidor impide que una hora pase del cupo aunque dos personas se registren al mismo tiempo.

## Notas

- Los nombres, ciudades y países son **públicos** en la página (así funciona el muro). Conviene decirlo al compartirla.
- Para quitar o corregir a alguien, edita o borra su fila en la pestaña **Inscritos**.
- Todas las horas se basan en Colombia (UTC−5, sin horario de verano). Para otra zona, cambia `ZONA`, `ZONA_NOMBRE` y `OFFSET_HORAS`.
