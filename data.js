/* ============================================================
   DATOS DEL JUEGO — edita aquí, no en game.js
   Cada cifra lleva su fuente (ver FUENTES al final).
   Lo marcado "supuesto" o "ilustrativo" NO viene de una fuente:
   es una decisión del escenario y se avisa en pantalla.
   ============================================================ */
window.DATOS = {

  CONFIG: {
    HORAS_INICIO: 24,
    MAX_UNIDADES: 30,
    // Food Monitor Program (2025): dos adultos necesitaban entre 39.595 y 41.735 CUP
    // al mes solo para alimentarse. Punto medio dividido entre 2. Hoy sería mayor.
    CANASTA_ALIMENTARIA_POR_PERSONA: 20333,
    HORAS_APAGON: 12,
    HORAS_COCINAR: 3,
    LITROS_POR_HORA: 1,        // una planta gasta cerca de 1 L por hora (testimonio, Infobae, oct 2026)
    PRECIO_GASOLINA: 5000,     // "más de 5.000 pesos el litro" (testimonio, Diario de Cuba, 2026)
    HORAS_VECINA: 2,
    PROB_VECINA: 0.5,          // probabilidad de que una vecina tenga batería y ofrezca guardar lo fresco (juego)
    // Imprevisto "cumpleaños": flan casero calculado con los precios del juego
    FLAN: { huevos: 6, azucarLb: 1, lecheFraccionKg: 0.25, horas: 2 },
    // Imprevisto "oferta lejos": precio más bajo visto para el arroz (La Plaza Boulevard, 25 oct 2026)
    OFERTA_ARROZ: { precio: 260, horas: 3 },
    // Imprevisto "visita inesperada": lo que cuesta darle de comer a una persona más
    VISITA: { arroz: 2, proteina: 1 }
  },

  /* Las vidas de la ruleta. ingreso = CUP al mes de todo el hogar.
     adultos / mayores / ninos = personas. equipo: lo que ya tiene para los apagones.
     peso: probabilidad relativa en la ruleta. */
  VIDAS: [
    { id: "humilde", icono: "🏠", corto: "Salario mínimo", peso: 1,
      titulo: "Familia humilde con un salario mínimo",
      desc: "Tres personas viven de un solo salario mínimo.",
      adultos: 2, mayores: 0, ninos: 1, ingreso: 3210, equipo: [], supuesto: false,
      datos: [
        { t: "Con 3.210 pesos no alcanza ni para un cartón de huevos en los puntos más caros de septiembre y octubre de 2026 (hasta 4.500).", f: "Directorio Cubano, 20 sep 2026" },
        { t: "El salario de tu hogar cubre el {pct}% de la canasta alimentaria para {personas} personas.", f: "Food Monitor Program (2025)" }
      ] },
    { id: "jubilada", icono: "👵", corto: "Pensión mínima", peso: 1,
      titulo: "Jubilada que vive sola",
      desc: "Vive de la pensión mínima y nadie más aporta.",
      adultos: 0, mayores: 1, ninos: 0, ingreso: 3056, equipo: [], supuesto: false,
      datos: [
        { t: "Con la pensión mínima de 3.056 pesos no alcanza para un kilo de leche en polvo, que llegó a 4.500 en La Habana en octubre de 2026.", f: "Diario de Cuba / Infobae, oct 2026" },
        { t: "Tu pensión cubre el {pct}% de la canasta alimentaria de una persona.", f: "Food Monitor Program (2025)" }
      ] },
    { id: "abuelo", icono: "👴", corto: "Abuelo y nieto", peso: 1,
      titulo: "Abuelo que cría a su nieto con su pensión",
      desc: "Una sola pensión mínima sostiene a un abuelo y a su nieto.",
      adultos: 0, mayores: 1, ninos: 1, ingreso: 3056, equipo: [], supuesto: false,
      datos: [
        { t: "Con 3.056 pesos no alcanza para un kilo de leche en polvo (4.500 en octubre de 2026), que es lo que un niño necesita.", f: "Diario de Cuba / Infobae, oct 2026" },
        { t: "La pensión cubre el {pct}% de la canasta alimentaria de dos personas.", f: "Food Monitor Program (2025)" }
      ] },
    { id: "madre3", icono: "👪", corto: "Tres hijos", peso: 1,
      titulo: "Madre con tres hijos y un salario mínimo",
      desc: "Cuatro personas viven de un solo salario mínimo.",
      adultos: 1, mayores: 0, ninos: 3, ingreso: 3210, equipo: [], supuesto: false,
      datos: [
        { t: "Para cuatro personas, 3.210 pesos cubren el {pct}% de la canasta alimentaria.", f: "Food Monitor Program (2025)" },
        { t: "El nuevo salario mínimo equivale a menos de cinco dólares al mes al cambio informal.", f: "CiberCuba, 2 ago 2026" }
      ] },
    { id: "maestra", icono: "📚", corto: "Maestra", peso: 1,
      titulo: "Madre soltera, maestra, con su hijo",
      desc: "Un salario de educación para dos personas.",
      adultos: 1, mayores: 0, ninos: 1, ingreso: 5824, equipo: [], supuesto: false,
      datos: [
        { t: "El salario medio de Educación fue de 5.824 pesos en agosto de 2026. Un cartón de huevos y un litro de aceite, a precios del juego, ya lo superan.", f: "ONEI, agosto 2026" },
        { t: "Ese salario cubre el {pct}% de la canasta alimentaria de dos personas.", f: "Food Monitor Program (2025)" }
      ] },
    { id: "medica", icono: "🩺", corto: "Médica joven", peso: 1,
      titulo: "Médica recién graduada que vive sola",
      desc: "Un salario del sector salud para una sola persona.",
      adultos: 1, mayores: 0, ninos: 0, ingreso: 7045, equipo: [], supuesto: false,
      datos: [
        { t: "Un médico recién graduado cobra 7.045 pesos al mes; un especialista de segundo grado, 8.880.", f: "Resolución 15/2026 (Diario de Cuba)" },
        { t: "Un cartón de huevos y un litro de aceite, a precios del juego, suman 6.500: casi todo tu salario.", f: "Directorio Cubano, sep–oct 2026" }
      ] },
    { id: "pareja", icono: "💑", corto: "Dos salarios medios", peso: 1,
      titulo: "Pareja joven con su gato",
      desc: "Dos salarios medios estatales y un gato que también come.",
      adultos: 2, mayores: 0, ninos: 0, mascota: true, ingreso: 14708, equipo: [], supuesto: false,
      datos: [
        { t: "Dos salarios medios suman 14.708 pesos (7.354 cada uno). Un kilo de leche en polvo y un litro de aceite, a precios del juego, se llevan más de la mitad.", f: "ONEI, agosto 2026" },
        { t: "Ese ingreso cubre el {pct}% de la canasta alimentaria de dos personas.", f: "Food Monitor Program (2025)" }
      ] },
    { id: "tres", icono: "🏡", corto: "Tres generaciones", peso: 1,
      titulo: "Tres generaciones bajo un mismo techo",
      desc: "Los abuelos, los padres y tres niños, con dos salarios medios y una pensión.",
      adultos: 2, mayores: 1, ninos: 3, ingreso: 17764, equipo: [], supuesto: false,
      datos: [
        { t: "Dos salarios medios (7.354 cada uno) y una pensión de 3.056 suman 17.764 pesos para seis personas: el {pct}% de la canasta alimentaria.", f: "ONEI, agosto 2026; Diario de Cuba; Food Monitor Program (2025)" }
      ] },
    { id: "constructor", icono: "🔨", corto: "Construcción", peso: 1,
      titulo: "Obrero de la construcción con su familia",
      desc: "Un solo salario, el del sector mejor pagado, para cuatro personas.",
      adultos: 2, mayores: 0, ninos: 2, ingreso: 14743, equipo: [], supuesto: false,
      datos: [
        { t: "La construcción es el sector con el salario medio más alto: 14.743 pesos en agosto de 2026. Aun así, para tu familia cubre el {pct}% de la canasta alimentaria.", f: "ONEI, agosto 2026; Food Monitor Program (2025)" }
      ] },
    { id: "remesas", icono: "✈️", corto: "Con remesas", peso: 1,
      titulo: "Familia de cuatro con remesas",
      desc: "Un salario medio y una ayuda mensual de un familiar en el exterior. Tienen una EcoFlow.",
      adultos: 2, mayores: 0, ninos: 2, ingreso: 57354, ingresoEstatal: 7354, equipo: ["ecoflow"], supuesto: true,
      supuestoTexto: "La remesa de 50.000 pesos es un supuesto del escenario, no un dato.",
      datos: [
        { t: "Sin la ayuda de fuera, el salario medio de 7.354 pesos cubriría solo el {pctEstatal}% de la canasta alimentaria de tu hogar.", f: "ONEI, agosto 2026; Food Monitor Program (2025)" },
        { t: "En determinados hogares es un familiar emigrado quien paga la planta, la batería o los paneles.", f: "Directorio Cubano" }
      ] },
    { id: "mipyme", icono: "🏪", corto: "Con una mipyme", peso: 1,
      titulo: "Familia con una mipyme",
      desc: "Un negocio propio que sostiene a la familia. Tienen planta eléctrica y EcoFlow.",
      adultos: 2, mayores: 0, ninos: 2, ingreso: 250000, equipo: ["ecoflow", "planta"], supuesto: true,
      supuestoTexto: "El ingreso de 250.000 pesos es un supuesto del escenario, no un dato.",
      datos: [
        { t: "Los hogares con recursos combinan baterías, paneles, generadores y sistemas híbridos, mientras el déficit de generación supera la mitad de la demanda.", f: "IPS Cuba vía Infobae, 24 oct 2026" },
        { t: "Una planta gasta cerca de un litro de gasolina por hora; a más de 5.000 pesos el litro, mantener la luz 12 horas cuesta más que 18 salarios mínimos.", f: "Infobae, oct 2026; Diario de Cuba, 2026" }
      ] },
    { id: "adinerada", icono: "💎", corto: "Varios negocios", peso: 1,
      titulo: "Familia adinerada con varios negocios",
      desc: "Varios negocios y mucho margen. Tienen planta, EcoFlow y paneles solares.",
      adultos: 2, mayores: 0, ninos: 3, ingreso: 900000, equipo: ["ecoflow", "planta", "paneles"], supuesto: true,
      supuestoTexto: "El ingreso de 900.000 pesos es un supuesto del escenario, no un dato.",
      datos: [
        { t: "Una estación EcoFlow DELTA 2 Max se anuncia a 1.127 dólares puesta en Cuba, con paneles para recargarla.", f: "DimeCuba vía Directorio Cubano" },
        { t: "En marzo de 2026 el sistema eléctrico generaba 1.140 MW frente a una demanda de 2.347 MW.", f: "CiberCuba, abril 2026" }
      ] }
  ],

  EQUIPOS: {
    ecoflow: { icono: "🔋", nombre: "EcoFlow (batería)" },
    planta:  { icono: "⛽", nombre: "Planta eléctrica" },
    paneles: { icono: "☀️", nombre: "Paneles solares" }
  },

  /* Precios de referencia, sep–nov 2026. 'rango' es lo que se vio en distintos puntos de venta.
     proteina = porciones que aporta; base = cuenta como base (arroz). */
  PRODUCTOS: [
    { id: "arroz",    icono: "🍚", nombre: "Libra de arroz",        precio: 350,  rango: "260–480",         base: true },
    { id: "frijoles", icono: "🥫", nombre: "Libra de frijoles",     precio: 450,  rango: "400–500",         proteina: 1 },
    { id: "azucar",   icono: "🍬", nombre: "Libra de azúcar",       precio: 600,  rango: "570–630" },
    { id: "pan",      icono: "🍞", nombre: "Bolsa de pan",          precio: 550,  rango: "550–600" },
    { id: "pollo",    icono: "🍗", nombre: "Libra de pollo",        precio: 750,  rango: "675–800",         perecedero: true, proteina: 1 },
    { id: "cerdo",    icono: "🥩", nombre: "Libra de lomo de cerdo", precio: 2000, rango: "1.750–2.000",    perecedero: true, proteina: 1 },
    { id: "queso",    icono: "🧀", nombre: "Libra de queso blanco", precio: 1100, rango: "1.100",           perecedero: true, proteina: 1 },
    { id: "huevos",   icono: "🥚", nombre: "Cartón de 30 huevos",   precio: 3500, rango: "2.900–4.500",     perecedero: true, proteina: 4 },
    { id: "tomate",   icono: "🍅", nombre: "Libra de tomate",       precio: 1000, rango: "500–1.200",       perecedero: true },
    { id: "aceite",   icono: "🍶", nombre: "Litro de aceite",       precio: 3000, rango: "2.000–3.800" },
    { id: "leche",    icono: "🥛", nombre: "Kilo de leche en polvo", precio: 4500, rango: "3.800–5.000",    proteina: 2 },
    { id: "gato",     icono: "🐟", nombre: "Comida para el gato",   precio: 700,  rango: "ilustrativo",     soloMascota: true, ilustrativo: true }
  ],

  // Mínimo que el juego exige por persona para que "Alimentación" cuente (simplificación; un día = un mes).
  REQUISITOS: { arroz: 4, proteina: 3 },

  AGUA: { botella: 200, horasCisterna: 4 },
  SALUD: { medicamento: 1500, horasMedico: 6 },

  CONTEXTO: {
    apagon: "En Cuba, el 66% de los problemas de agua y el 87% del bombeo dependen de la electricidad. Un apagón no solo apaga la luz.",
    salud: "461 de 651 medicamentos básicos están en falta o baja cobertura."
  },

  // Línea que se muestra a todas las vidas al final.
  GENERALES: [
    { t: "Los alimentos subieron un 50,72% entre octubre de 2025 y octubre de 2026.", f: "Cifras oficiales (ONEI) vía 14ymedio" }
  ],

  FUENTES: [
    { dato: "Salario mínimo: 3.210 CUP desde el 1 de julio de 2026", fuente: "Resolución 14/2026 (Cubanet, Diario de Cuba)", fecha: "jun–jul 2026", url: "https://www.cubanet.org/protege-a-las-personas-en-situacion-mas-dificil-diaz-canel-se-jacta-del-aumento-salarial/" },
    { dato: "Salario medio: 7.354 CUP; Educación 5.824; Construcción 14.743", fuente: "ONEI vía ABC Color", fecha: "agosto 2026 (publicado 13 oct 2026)", url: "https://www.abc.com.py/internacionales/2026/10/13/salario-medio-en-cuba-se-ubica-en-7354-pesos-o-9-dolares-al-cambio-informal-segun-onei/" },
    { dato: "Pensión mínima de 3.056 CUP", fuente: "Diario de Cuba. Discrepancia: otros reportes de julio de 2026 citan una pensión mínima de 1.528", fecha: "2026", url: "https://diariodecuba.com/cuba/1780934494_67334.html" },
    { dato: "Canasta alimentaria: 39.595–41.735 CUP al mes para dos adultos (aquí, 20.333 por persona)", fuente: "Food Monitor Program vía Periódico Cubano", fecha: "2025", url: "https://www.periodicocubano.com/?p=725913" },
    { dato: "Precios: arroz, azúcar, pan, tomate, leche en polvo", fuente: "Reporte de mercados, Directorio Cubano", fecha: "25 oct 2026", url: "https://www.directoriocubano.info/?p=157273" },
    { dato: "Precios: huevos, aceite, pollo, queso, cerdo", fuente: "Reporte de mercados, Directorio Cubano", fecha: "20–27 sep 2026", url: "https://www.directoriocubano.info/?p=151574" },
    { dato: "Precio de los frijoles (400–500; hasta 700–950 en algunas localidades)", fuente: "Directorio Cubano / CiberCuba", fecha: "oct–nov 2026", url: "https://www.directoriocubano.info/?p=160068" },
    { dato: "Alimentos +50,72% interanual", fuente: "ONEI vía 14ymedio / Directorio Cubano", fecha: "oct 2026", url: "https://www.directoriocubano.info/?p=160290" },
    { dato: "Gasolina a más de 5.000 CUP el litro", fuente: "Testimonio en Diario de Cuba (el precio varía)", fecha: "2026", url: "https://diariodecuba.com/cuba/1786986627_68500.html" },
    { dato: "Planta: cerca de 1 litro por hora; baterías, paneles y generadores en los hogares", fuente: "IPS Cuba vía Infobae", fecha: "24 oct 2026", url: "https://www.infobae.com/cuba/2026/10/24/las-baterias-y-las-estaciones-portatiles-se-consolidan-como-respaldo-domestico-ante-los-apagones-en-cuba/" },
    { dato: "EcoFlow DELTA 2 Max: 1.127,28 USD puesta en Cuba", fuente: "DimeCuba vía Directorio Cubano", fecha: "2026", url: "https://www.directoriocubano.info/?p=160640" },
    { dato: "Generación 1.140 MW frente a demanda de 2.347 MW (marzo 2026)", fuente: "CiberCuba", fecha: "abril 2026", url: "https://www.cibercuba.com/noticias/2026-04-22-u1-e135253-s27061-nid326690-800-dolares-instalar-panel-solar-triciclo-electrico" },
    { dato: "66% de problemas de agua y 87% del bombeo dependen de la electricidad", fuente: "", fecha: "" },
    { dato: "461 de 651 medicamentos básicos en falta o baja cobertura", fuente: "", fecha: "" },
    { dato: "Botella de 5 L (200 CUP) y medicamento (1.500 CUP)", fuente: "", fecha: "" },
    { dato: "Salario de un médico recién graduado: 7.045 CUP; especialista de segundo grado: 8.880", fuente: "Resolución 15/2026 (Diario de Cuba)", fecha: "jul 2026", url: "https://diariodecuba.com/economia/1784376558_68068.html" },
    { dato: "El salario mínimo equivale a menos de cinco dólares al mes al cambio informal", fuente: "CiberCuba", fecha: "2 ago 2026", url: "https://www.cibercuba.com/noticias/2026-08-02-u1-e209395-s27061-nid336850-aceite-vegetal-autentico-campeon-olimpico-precios" },
    { dato: "Arroz a 260 CUP la libra (precio más bajo visto, La Plaza Boulevard)", fuente: "Reporte de mercados, Directorio Cubano", fecha: "25 oct 2026", url: "https://www.directoriocubano.info/?p=157273" },
    { dato: "Ingresos de los hogares con remesas o negocios; precio de la comida del gato; mínimo de arroz y proteína por persona; probabilidad de que una vecina tenga batería; ingredientes del flan y comida de una visita: supuestos del juego, sin fuente", fuente: "", fecha: "" }
  ]
};
