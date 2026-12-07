# transmedia-Cuba-Datos
Producto Transmedia sobre la situación del cubano

# 📡 Señales de una Crisis

Producto transmedia para la asignatura **Comunicación de Datos**.
Comunica datos verificables sobre la crisis cubana a público joven mediante piezas autónomas y visuales. Cada pieza responde a **una sola pregunta de datos**.

---

## 1. El mundo narrativo

El universo del proyecto es la **Cuba de 2026**: un país definido por reglas medibles, no por opiniones. El protagonista no es un personaje, es el dato. Cada pieza es una ventana a una de estas reglas.

- **El salario no alcanza:** Salario mínimo: 3.210 CUP. Canasta básica: 96.060 CUP (14 salarios medios).
- **La salud se desangra:** 106.131 médicos (2021) → 71.635 (2025). Caída del 32,5%.
- **La energía falla:** Déficit en hora pico: 69%. Apagones de hasta 30 horas.
- **El agua depende de la luz:** 87% de la población depende del bombeo eléctrico. 2,6 millones afectados.
- **La compra básica es un lujo:** Ticket de 9 productos: 9.630 CUP. No incluye carne, leche ni medicinas.

**Arco narrativo:** Un país que fue orgullo de salud se desangra en silencio. Cada médico que se va, cada apagón de 30 horas, cada compra que no alcanza, son señales de una crisis que se puede medir.

**Regla de coherencia:** Una pieza = un dato principal. Fuentes siempre citadas. Cada pieza es autónoma, pero en conjunto expanden el mundo.

---

## 2. Audiencia

- **Público objetivo:** Jóvenes de 18-35 años, en Cuba y en la diáspora (EE. UU., España, Latinoamérica).
- **Hábitos digitales:** Consumen contenido en Instagram y Twitter/X. Prefieren formatos cortos, visuales y con texto en pantalla. Desconfían de los medios tradicionales.
- **Motivaciones:** Entender la crisis, sentirse representados, compartir contenido que exprese su realidad.
- **Necesidades:** Información rápida, impactante y verificable.
- **Público secundario:** Estudiantes de periodismo, comunicación o ciencias de datos.

---

## 3. Requisitos del producto transmedia

- **Múltiples plataformas (mínimo 3):** Instagram (post), Twitter/X (hilos) y web (juego).
- **Contenido complementario, no repetitivo:** Cada pieza aporta un dato distinto. No se repite la misma información en todos los medios.
- **Historia y mundo narrativo:** La Cuba de 2026 con reglas medibles.
- **Audiencia activa (prosumidores):** Fase 1: compartir y guardar. Fase 2: jugar y generar un dato colectivo (0% cubre la canasta).
- **Coherencia y biblia transmedia:** Este README centraliza visión, datos y reglas del proyecto.
- **Precisión y no confusión:** Una pieza = un dato principal. Máximo dos elementos comparados. Fuentes citadas.
- **Experiencia y engagement:** Formatos de entretenimiento para que el dato no se sienta como una lección.

**Arquitectura en tres capas:**
1. **Capa 1 (Autónoma):** Post de Instagram + hilos de Twitter. Función: Captar atención, establecer tono, demostrar rigor.
2. **Capa 2 (Participación baja):** Encuestas simples (cuando haya seguidores). Función: Medir reacción, generar conversación.
3. **Capa 3 (Participación activa):** Juego web. Función: Convertir al espectador en jugador y generar un dato colectivo.

---

## 4. Pieza 1 — El juego interactivo: "El Simulador de Supervivencia"

**Concepto:** Juego de rol web de una sola partida (5-8 minutos). El jugador administra el salario mínimo de 3.210 CUP durante un "día" que representa un mes. Cada decisión tiene un costo real. Al final no hay ganador: hay un dato colectivo (el porcentaje de jugadores que cubren la canasta básica, que será casi con certeza 0%).

**Tecnología:** HTML, CSS y JavaScript. Sin backend complejo. `localStorage` para el contador colectivo. Mobile-first.

**Flujo de juego:**
- **1. Inicio:** Título: "Un día con 3.210 pesos". Texto: "Tienes el salario mínimo. Debes alimentar a dos personas. Toma decisiones. Al final, verás el dato." Botón: Empezar. (Dato: Salario mínimo: 3.210 CUP).
- **2. El mercado:** Lista de productos con precios reales: cartón de 30 huevos (4.500 CUP), libra de pollo (800 CUP), litro de aceite (3.000 CUP), libra de arroz (250 CUP), libra de frijoles (600 CUP). El jugador elige qué comprar. Saldo visible: 3.210 CUP. (El jugador no puede comprar ni el cartón de huevos. Si compra solo arroz y frijoles, se queda sin proteína).
- **3. El apagón:** Alerta: "Apagón de 12 horas. La nevera no funciona. Los alimentos frescos se pierden." El juego elimina los perecederos comprados. Texto: "En Cuba, el 66% de los problemas de agua y el 87% del bombeo dependen de la electricidad." (Dato: Dependencia eléctrica del agua: 87%).
- **4. El agua:** Opciones: A) Esperar el camión cisterna (gratis, pierdes 4 horas); B) Comprar botella de 5 litros (200 CUP); C) No hacer nada (sin agua para cocinar). (Dato: 2,6 millones de afectados. 66% por causas eléctricas).
- **5. La salud:** Alguien se enferma. Opciones: A) Médico de familia (gratis, esperas 6 horas); B) Medicamento en mercado informal (1.500 CUP); C) Aguantar (riesgo de salud). Texto: "461 de 651 medicamentos básicos están en falta o baja cobertura." (Dato: 461/651 medicamentos en falta).
- **6. Resultado:** Saldo restante; si cubrió alimentación, agua y salud; mensaje: "No cubriste la canasta básica. Necesitarías 96.060 pesos. Tienes 3.210." Giro colectivo: contador en tiempo real: "De los jugadores que han completado el reto, el 0% ha cubierto la canasta básica con el salario mínimo." Botón: "Comparte tu resultado" (genera imagen para Stories/Twitter). (Dato: Canasta básica: 96.060 CUP).

🔗 **Link de la pieza:** https://anyegv.github.io/transmedia-Cuba-Datos/

---

## 5. Pieza 2 — El post: "El Recibo de la Realidad" (carrusel de Instagram)

**Formato:** 5 slides en un solo carrusel. 

- **Slide 1 (Portada):** "EL RECIBO DE LA REALIDAD" + "Cuatro facturas. Cuatro datos. Una crisis." + "DESLIZA →".
- **Slide 2 (Tienda):** Recibo de mercado informal: arroz (850), frijoles (1.200), aceite (2.700), huevos (4.000), azúcar (400), ajo y cebolla (480). TOTAL: 9.630 CUP. Sello "NO ALCANZA". (Dato: Compra básica: 9.630 CUP).
- **Slide 3 (Agua):** Factura INRH: consumo 6 m³, importe 0 CUP, estado interrumpido. Dependencia del bombeo eléctrico: 87%. Personas afectadas: 2.600.000. Sello "SIN PRESIÓN".
- **Slide 4 (Corriente):** Factura UNE: consumo 150 kWh, importe 0 CUP, estado interrumpido. Déficit en hora pico: 69%. Horas sin servicio: 30 h. Sello "INTERRUMPIDO".
- **Slide 5 (Canasta):** Canasta básica real mensual (2 personas, 30 días): TOTAL 96.060 CUP. "No incluye ocio, ropa, imprevistos". Sello "SOLO LO BÁSICO".

🔗 **Link de la pieza:** https://www.instagram.com/p/Dgg_2j8JVyC/?cnvx=emNkenFpZWkwN2V2

---

## 6. Pieza 3 — Los tuits (Twitter/X)

Explican y muestran a través de una gráfica algunos de los problemas fundamentales por los que pasa Cuba, como es la disminución de sus médicos, la escasez de profesores y como distintos factores (migración, salud, educación, etc) hacen de su situación practicamente insostenible

🔗 **Link de la pieza:** https://x.com/anye_gtr?s=11

---

## 7. Fuentes

- **Salario mínimo:** Gaceta Oficial, Resolución 14/2026 (MTSS).
- **Precios de mercado informal:** reportes de oct. 2026.
- **Agua:** Infobae (5 nov. 2026) y ACN.
- **Electricidad:** reportes de apagones (ago. 2026).
- **Médicos:** Anuario Estadístico de Salud 2025 (MINSAP).
- **Educación:** Infobae (16 oct. 2026).
- **Alimentación:** elTOQUE (jun. 2026).
- **Migración:** OIM (mar. 2026).
