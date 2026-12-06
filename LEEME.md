# Un mes en Cuba: gira la ruleta — guía rápida

## Archivos
| Archivo | Para qué sirve |
|---|---|
| `index.html` | La página. Ábrela en el navegador para jugar. |
| `styles.css` | Diseño claro y luminoso (sin modo oscuro). En el apagón pasa a azul de atardecer. |
| `data.js` | 12 vidas, precios, equipo, textos y **fuentes**. Aquí editas cifras. |
| `game.js` | Lógica: ruleta, mercado, apagón, agua, imprevisto, salud, resultado y sonido. |

Sin ranking, sin nombres y sin servidor: no se guarda ningún dato de quien juega
(solo, en el propio dispositivo, si dejó el sonido activado o no).

## Cómo funciona
1. La ruleta (12 vidas) asigna ingreso mensual del hogar, personas y equipo para apagones.
2. **Mercado:** 11 productos (12 con gato) con precios de sep–nov 2026 y rango visto.
3. **Apagón:** según el equipo (EcoFlow, planta, paneles); sin equipo, a veces una vecina con batería (50 %), cocinar a la carrera o perder lo fresco.
4. **Agua**, **imprevisto** (uno al azar: cumpleaños con flan, visita inesperada o arroz más barato lejos) y **salud**.
5. **Resultado:** medallas de lo que pasó, recibo, canasta alimentaria y "Lo que dicen los datos" con su fuente.
6. **Sonido** suave y sintetizado (notas tipo marimba, sin fondo continuo). Se silencia desde el pie de página.

## Qué es dato y qué es supuesto
- **Dato con fuente:** salario mínimo, salarios medios (total, educación, construcción, médico recién graduado), pensión mínima, precios, canasta alimentaria, inflación de alimentos, gasolina, consumo de la planta. Todos en *Fuentes de los datos* con enlace.
- **Supuesto o ilustrativo:** remesa de 50.000 CUP; ingresos de 250.000 y 900.000 CUP; precio de la comida del gato; botella de agua (200) y medicamento (1.500); 66 %/87 % de agua y bombeo; 461 de 651 medicamentos; mínimo de arroz y proteína por persona; probabilidad de la vecina; ingredientes del flan y comida de la visita.
- **Discrepancia a revisar:** pensión mínima 3.056 (Diario de Cuba) frente a 1.528 (otros reportes de julio de 2026).

## Para editar
- Vidas: `VIDAS` en `data.js` (adultos, mayores, niños, ingreso, equipo, frases con fuente). `peso` cambia la probabilidad en la ruleta (hoy todas iguales).
- Precios: `PRODUCTOS`. Requisito de alimentación: `REQUISITOS`. Eventos: `CONFIG` (`FLAN`, `OFERTA_ARROZ`, `VISITA`, `PROB_VECINA`).

## Publicarlo
Sube la carpeta a un hosting estático gratuito (GitHub Pages, Netlify o Cloudflare Pages).
