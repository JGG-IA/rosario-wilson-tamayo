# Rosario Perpetuo por Wilson Tamayo

Novena de Rosario perpetuo, 9 días y 24 horas, por el eterno descanso de Wilson Tamayo.
Del 21 al 29 de diciembre de 2026. Las horas están en hora de Colombia, y cada hora tiene 2 cupos.

**🌐 Página:** https://jgg-ia.github.io/rosario-wilson-tamayo/

## Cómo funciona

| Parte | Dónde está | Qué hace |
|---|---|---|
| `index.html` | GitHub Pages (este repositorio) | Lo que ve la gente: horarios, inscripción, mapa, muro de nombres |
| `Code.gs` | Google Apps Script, dentro de la Hoja **"Rosario Perpetuo - Wilson Tamayo"** (Drive de Lazos de Amor Mariano) | Guarda y entrega las inscripciones |

Las inscripciones quedan en la pestaña **Inscritos** de esa Hoja.

## Tareas comunes

- **Corregir o quitar a alguien:** edita o borra su fila en la pestaña *Inscritos*. La página se actualiza sola en menos de un minuto.
- **Cambiar fechas, cupos o nombre:** edita `CONFIG`, al inicio del `<script>` de `index.html`. Si cambias `DIAS` o `CUPOS_POR_HORA`, cambia también `TOTAL_HORAS` y `CUPOS_POR_HORA` en el código de Apps Script.
- **Agregar una foto:** sube la imagen a este repositorio y pon su nombre en `FOTO_URL`, por ejemplo `'wilson.jpg'`.
- **Cambiar el código de Apps Script:** abre la Hoja y entra a *Extensiones → Apps Script* (proyecto "Rosario - Inscripciones"). Pega el nuevo `Code.gs`, guarda y entra a *Implementar → Gestionar implementaciones → ✏️ → Versión: Nueva → Implementar*. Así la dirección `/exec` no cambia.

## Lo que hay que tener en cuenta

- El código debe vivir **dentro de la Hoja** y empezar con `/** @OnlyCurrentDoc */`. Así solo pide acceso a esa Hoja. Si pidiera acceso a todas las Hojas, Google bloquearía la autorización.
- Los permisos de Google se aprueban en **Chrome o Edge**. Los navegadores integrados en otras aplicaciones dan el error `disabled_client`.
- Los nombres, ciudades y países de los inscritos son **públicos** en la página.
- El mapa ubica cada ciudad con OpenStreetMap a partir de la ciudad y el país.
