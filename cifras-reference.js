/* ==========================================================================
   ConstructorIA v4.0 — Motor de Referencia de Obra & API Pública (Estilo Cifras)
   Costos del m² por Tipología (8 tipologías × 4 niveles · 16 rubros)
   Escala UOCRA · 32 Costos Unitarios (Mat + MO) · Serie CAC & Redeterminación
   ========================================================================== */
window.CONSTRUCTORIA_CIFRAS = (function () {
  'use strict';

  const API_BASE = 'https://vps-6064485-x.dattaweb.com/webhook/constructoria-api';

  const NIVELES = {
    basico:   { id: 'basico',   nombre: 'Básico / Económico', factor: 0.82, desc: 'Terminaciones funcionales, carpintería estándar, sanitarios línea económica.' },
    medio:    { id: 'medio',    nombre: 'Medio / Estándar',   factor: 1.00, desc: 'Calidad habitual de mercado (aluminio Módena, porcelanato medio, grifería cierre cerámico).' },
    superior: { id: 'superior', nombre: 'Superior',           factor: 1.22, desc: 'DVH A30/PVC, calefacción central o inverter, porcelanato rectificado gran formato.' },
    premium:  { id: 'premium',  nombre: 'Premium / Diseño',   factor: 1.48, desc: 'Carpintería PVC/RPT DVH, losa radiante, domótica, mesadas Silestone/Dekton, revestimientos tope.' }
  };

  // 16 Rubros estándar de incidencia (%)
  const INCIDENCIAS_PERFIL = {
    tradicional: [
      { rubro: 'Trabajos Preliminares y Obrador', pct: 2.8 },
      { rubro: 'Movimiento de Suelos y Fundaciones', pct: 7.4 },
      { rubro: 'Estructura Resistente (Hormigón Armado)', pct: 14.2 },
      { rubro: 'Mampostería y Tabiquería', pct: 10.6 },
      { rubro: 'Aislaciones e Impermeabilizaciones', pct: 3.4 },
      { rubro: 'Cubierta y Techos', pct: 7.8 },
      { rubro: 'Revoques, Contrapisos y Carpetas', pct: 9.2 },
      { rubro: 'Cielorrasos', pct: 3.1 },
      { rubro: 'Pisos, Zócalos y Revestimientos', pct: 9.5 },
      { rubro: 'Aberturas, Carpinterías y Vidrios', pct: 10.8 },
      { rubro: 'Instalación Sanitaria y Gas', pct: 6.4 },
      { rubro: 'Instalación Eléctrica y Corrientes Débiles', pct: 5.2 },
      { rubro: 'Climatización y Calefacción', pct: 2.6 },
      { rubro: 'Pintura General (Interior y Exterior)', pct: 4.1 },
      { rubro: 'Amoblamientos, Mesadas y Equipamiento', pct: 2.1 },
      { rubro: 'Limpieza Final y Varios de Obra', pct: 0.8 }
    ],
    steel: [
      { rubro: 'Trabajos Preliminares y Replanteo', pct: 2.5 },
      { rubro: 'Platea de Fundación Armada H21', pct: 10.5 },
      { rubro: 'Estructura Steel Framing (PGC/PGU + Ingeniería)', pct: 21.8 },
      { rubro: 'Rigidización OSB, Barreras y Emplacado Exterior', pct: 9.4 },
      { rubro: 'Sistema EIFS (EPS + Base Coat + Malla + Rev.)', pct: 7.8 },
      { rubro: 'Aislación Térmica y Acústica (Lana de Vidrio)', pct: 4.2 },
      { rubro: 'Cubierta Metálica / Panel Sándwich', pct: 7.4 },
      { rubro: 'Emplacado Interior Durlock y Masillado', pct: 7.1 },
      { rubro: 'Pisos, Zócalos y Revestimientos', pct: 7.5 },
      { rubro: 'Aberturas PVC / Aluminio DVH', pct: 9.6 },
      { rubro: 'Instalación Sanitaria y Gas', pct: 4.8 },
      { rubro: 'Instalación Eléctrica en Seco', pct: 3.9 },
      { rubro: 'Climatización / Solar', pct: 1.5 },
      { rubro: 'Pintura General', pct: 1.2 },
      { rubro: 'Amoblamientos y Mesadas', pct: 0.5 },
      { rubro: 'Limpieza Final y Varios', pct: 0.3 }
    ],
    industrial: [
      { rubro: 'Preliminares, Obrador y Seguridad', pct: 3.2 },
      { rubro: 'Movimiento de Suelos, Tosca y Compactación', pct: 12.5 },
      { rubro: 'Bases, Troncos y Vigas de Fundación H21', pct: 13.8 },
      { rubro: 'Estructura Metálica (Columnas, Cabriadas, Correas)', pct: 26.4 },
      { rubro: 'Cubierta Chapa C25 + Aislación Aluminio', pct: 11.2 },
      { rubro: 'Cerramientos Laterales Chapa / Premoldeado', pct: 9.8 },
      { rubro: 'Piso Industrial H21/H25 Allanado c/Fibra y Juntas', pct: 11.5 },
      { rubro: 'Portones Industriales y Carpinterías', pct: 4.2 },
      { rubro: 'Instalación Eléctrica Trifásica e Iluminación LED', pct: 3.8 },
      { rubro: 'Desagües Pluviales, Sanitario Vestuario y Red Incendio', pct: 2.8 },
      { rubro: 'Pintura Epoxi, Demarcación y Limpieza Final', pct: 0.8 }
    ],
    remodelacion: [
      { rubro: 'Demolición, Picado y Retiro de Escombros (Volquete)', pct: 10.5 },
      { rubro: 'Cañerías Agua Fría/Caliente, Desagües y Gas', pct: 16.5 },
      { rubro: 'Instalación Eléctrica y Luminarias', pct: 8.5 },
      { rubro: 'Albañilería, Revoques, Impermeabilización y Carpeta', pct: 14.0 },
      { rubro: 'Porcelanatos, Revestimientos y Pastina', pct: 18.5 },
      { rubro: 'Artefactos Sanitarios / Griferías / Mesada y Bacha', pct: 19.5 },
      { rubro: 'Amoblamiento / Mampara / Espejo y Accesorios', pct: 8.5 },
      { rubro: 'Pintura Cielorraso y Limpieza Final', pct: 4.0 }
    ]
  };

  const TIPOLOGIAS = [
    {
      id: 'vivienda_pb',
      nombre: 'Vivienda Unifamiliar Planta Baja',
      corto: 'Vivienda PB',
      icono: '🏠',
      m2Ref: 130,
      usdM2Medio: 1080,
      matShare: 0.56,
      moShare: 0.44,
      perfil: 'tradicional',
      plazoMeses: '8 a 11 meses',
      detalle: 'Mampostería tradicional (ladrillo hueco 18/12), estructura H°A°, techo chapa o losa, 3 dormitorios, 2 baños.'
    },
    {
      id: 'vivienda_duplex',
      nombre: 'Vivienda Dúplex / 2 Plantas',
      corto: 'Dúplex 2P',
      icono: '🏡',
      m2Ref: 160,
      usdM2Medio: 1165,
      matShare: 0.55,
      moShare: 0.45,
      perfil: 'tradicional',
      plazoMeses: '10 a 14 meses',
      detalle: 'Dos niveles con losa de entrepiso H°A°/viguetas, escalera, balcón, mayor densidad estructural y sanitaria.'
    },
    {
      id: 'steel_frame',
      nombre: 'Vivienda Steel Framing (Acero + EIFS)',
      corto: 'Steel Framing',
      icono: '🔩',
      m2Ref: 120,
      usdM2Medio: 1040,
      matShare: 0.62,
      moShare: 0.38,
      perfil: 'steel',
      plazoMeses: '4 a 6 meses',
      detalle: 'Platea H21 + perfilería PGC/PGU galvanizada + OSB + EIFS + lana de vidrio + Durlock. Obra rápida y alta eficiencia térmica.'
    },
    {
      id: 'edificio_3p',
      nombre: 'Edificio 3 Pisos c/Ascensor (PH)',
      corto: 'Edificio 3P',
      icono: '🏢',
      m2Ref: 900,
      usdM2Medio: 1120,
      matShare: 0.57,
      moShare: 0.43,
      perfil: 'tradicional',
      plazoMeses: '16 a 22 meses',
      detalle: 'Propiedad horizontal media escala, cocheras PB, ascensor hidráulico/electromecánico y espacios comunes.'
    },
    {
      id: 'edificio_altura',
      nombre: 'Edificio en Altura (>6 Pisos · Torre)',
      corto: 'Torre Altura',
      icono: '🏙️',
      m2Ref: 2500,
      usdM2Medio: 1210,
      matShare: 0.56,
      moShare: 0.44,
      perfil: 'tradicional',
      plazoMeses: '24 a 36 meses',
      detalle: 'Estructura independiente H°A° en altura, subsuelo/cocheras, núcleo ascensores, bombeo e incendio.'
    },
    {
      id: 'nave_industrial',
      nombre: 'Nave Industrial / Galpón Metálico',
      corto: 'Nave / Galpón',
      icono: '🏭',
      m2Ref: 500,
      usdM2Medio: 565,
      matShare: 0.66,
      moShare: 0.34,
      perfil: 'industrial',
      plazoMeses: '4 a 7 meses',
      detalle: 'Estructura metálica alma llena/reticulada, cerramiento chapa C25, piso industrial H21 allanado 15 cm.'
    },
    {
      id: 'remodelacion_bano',
      nombre: 'Remodelación Integral de Baño',
      corto: 'Remod. Baño',
      icono: '🚿',
      m2Ref: 6,
      usdM2Medio: 1540,
      matShare: 0.52,
      moShare: 0.48,
      perfil: 'remodelacion',
      plazoMeses: '3 a 5 semanas',
      detalle: 'Picado total, recambio cañerías termofusión/Awaduct, porcelanato piso/pared, sanitarios, grifería y mampara.'
    },
    {
      id: 'remodelacion_cocina',
      nombre: 'Remodelación Integral de Cocina',
      corto: 'Remod. Cocina',
      icono: '🍳',
      m2Ref: 12,
      usdM2Medio: 1390,
      matShare: 0.58,
      moShare: 0.42,
      perfil: 'remodelacion',
      plazoMeses: '4 a 6 semanas',
      detalle: 'Recambio instalaciones agua/gas/eléctrica, revestimiento, mesada granito/cuarzo, bajo mesada y alacenas.'
    }
  ];

  // Escala salarial UOCRA CCT 76/75 (Referencia Dic 2026 — Zona A base Litoral/Centro/CABA/PBA)
  // Zonas UOCRA: A (1.00), B (1.11 - Neuquén/RN/Chubut), C (1.42 - Santa Cruz), C-Austral (1.58 - TDF)
  const UOCRA_ZONAS = {
    'A':         { nombre: 'Zona A (Entre Ríos, Santa Fe, Córdoba, CABA, PBA, Ctes, Centro/Norte)', factor: 1.00 },
    'B':         { nombre: 'Zona B (Neuquén, Río Negro, Chubut)', factor: 1.11 },
    'C':         { nombre: 'Zona C (Santa Cruz)', factor: 1.42 },
    'C-Austral': { nombre: 'Zona C-Austral (Tierra del Fuego)', factor: 1.58 }
  };

  // Base hora Zona A (ARS ref Dólar Oficial 1655)
  const UOCRA_BASE = [
    { id: 'uocra-of-esp', categoria: 'Oficial Especializado', codigo: 'CCT 76/75 · Cat. 1', horaBase: 6150, presentismoPct: 20, cargasEmpresaPct: 62, nota: 'Albañilería fina, carpintero encofrador, armador hierro, yesero, electricista/sanitarista calificado.' },
    { id: 'uocra-of',     categoria: 'Oficial',               codigo: 'CCT 76/75 · Cat. 2', horaBase: 5260, presentismoPct: 20, cargasEmpresaPct: 62, nota: 'Albañil oficial de obra, colocador cerámicos, pintor, soldador de obra.' },
    { id: 'uocra-med-of', categoria: 'Medio Oficial',         codigo: 'CCT 76/75 · Cat. 3', horaBase: 4860, presentismoPct: 20, cargasEmpresaPct: 62, nota: 'Tareas de apoyo técnico en mampostería, revoques, estructura e instalaciones.' },
    { id: 'uocra-ayud',   categoria: 'Ayudante',              codigo: 'CCT 76/75 · Cat. 4', horaBase: 4470, presentismoPct: 20, cargasEmpresaPct: 62, nota: 'Movimiento de materiales, mezclas, limpieza, excavación manual y asistencia.' },
    { id: 'uocra-sereno', categoria: 'Sereno (Mensual)',      codigo: 'CCT 76/75 · Mes',    horaBase: 4120, presentismoPct: 20, cargasEmpresaPct: 62, mensual: true, nota: 'Custodia de obrador y materiales en turno nocturno/fines de semana (referencia 192h equiv.).' }
  ];

  // 32 Costos Unitarios de Ejecución (Materiales + Mano de Obra = Costo Directo Total · ARS base ER dólar 1655)
  const COSTOS_UNITARIOS = [
    { id: 'cu-exc-zap', rubro: 'Movimiento de Suelos', tarea: 'Excavación manual de zanjas y zapatas hasta 1.50 m', unidad: 'm³', mat: 2400, mo: 34500, rend: '3.2 h/m³' },
    { id: 'cu-rel-tos', rubro: 'Movimiento de Suelos', tarea: 'Relleno con tosca y compactación mecánica por capas (20 cm)', unidad: 'm³', mat: 32500, mo: 21500, rend: '1.1 h/m³' },
    { id: 'cu-hor-zap', rubro: 'Estructura H°A°', tarea: 'Hormigón armado H21 en zapatas y vigas de encadenado (incl. acero y encofr.)', unidad: 'm³', mat: 385000, mo: 215000, rend: '14 h/m³' },
    { id: 'cu-hor-col', rubro: 'Estructura H°A°', tarea: 'Hormigón armado H21 en columnas y vigas aéreas (incl. armadura y molde)', unidad: 'm³', mat: 435000, mo: 285000, rend: '19 h/m³' },
    { id: 'cu-hor-pla', rubro: 'Estructura H°A°', tarea: 'Platea de fundación armada H21 esp. 15 cm con malla doble Ø8 c/15', unidad: 'm²', mat: 89500, mo: 52500, rend: '3.5 h/m²' },
    { id: 'cu-los-vig', rubro: 'Estructura H°A°', tarea: 'Losa de viguetas pretensadas + ladrillo telgopor + capa compresión H21', unidad: 'm²', mat: 78500, mo: 48500, rend: '3.2 h/m²' },
    { id: 'cu-mam-h12', rubro: 'Mampostería', tarea: 'Mampostería ladrillo cerámico hueco 12x18x33 cm (tabique interior)', unidad: 'm²', mat: 22400, mo: 26500, rend: '1.8 h/m²' },
    { id: 'cu-mam-h18', rubro: 'Mampostería', tarea: 'Mampostería ladrillo cerámico hueco portante 18x18x33 cm (muro exterior)', unidad: 'm²', mat: 31800, mo: 32500, rend: '2.2 h/m²' },
    { id: 'cu-mam-com', rubro: 'Mampostería', tarea: 'Mampostería ladrillo común macizo esp. 15 cm (junta tomada o a revocar)', unidad: 'm²', mat: 26500, mo: 34500, rend: '2.4 h/m²' },
    { id: 'cu-mam-ret', rubro: 'Mampostería', tarea: 'Mampostería bloque hormigón celular curado Retak / Brimax 15 cm', unidad: 'm²', mat: 48500, mo: 24500, rend: '1.4 h/m²' },
    { id: 'cu-ais-hor', rubro: 'Aislaciones', tarea: 'Capa aisladora horizontal doble con mortero hidrófugo + pintura asfáltica', unidad: 'ml', mat: 7800, mo: 12500, rend: '0.8 h/ml' },
    { id: 'cu-mem-40',  rubro: 'Aislaciones', tarea: 'Impermeabilización techo con membrana asfáltica 40 kg 4 mm c/aluminio soldada', unidad: 'm²', mat: 13800, mo: 14500, rend: '0.7 h/m²' },
    { id: 'cu-rev-ext', rubro: 'Revoques', tarea: 'Revoque exterior completo 3 capas (azotado hidrófugo + grueso + fino)', unidad: 'm²', mat: 14500, mo: 31500, rend: '2.1 h/m²' },
    { id: 'cu-rev-int', rubro: 'Revoques', tarea: 'Revoque interior grueso y fino a la cal / 3 en 1 sobre mampostería', unidad: 'm²', mat: 11200, mo: 24800, rend: '1.6 h/m²' },
    { id: 'cu-rev-yes', rubro: 'Revoques', tarea: 'Enlucido interior de yeso proyectado / manual monocapa sobre muro', unidad: 'm²', mat: 12800, mo: 23500, rend: '1.4 h/m²' },
    { id: 'cu-rev-pla', rubro: 'Revoques', tarea: 'Revestimiento plástico exterior texturado (base + llaneado 2 manos)', unidad: 'm²', mat: 16500, mo: 19800, rend: '1.1 h/m²' },
    { id: 'cu-con-12',  rubro: 'Contrapisos', tarea: 'Contrapiso de hormigón pobre de cascote H° esp. 12 cm sobre terreno', unidad: 'm²', mat: 21500, mo: 19500, rend: '1.2 h/m²' },
    { id: 'cu-car-niv', rubro: 'Contrapisos', tarea: 'Carpeta cementicia niveladora hidrófuga esp. 2.5 cm bajo piso', unidad: 'm²', mat: 11800, mo: 17500, rend: '1.0 h/m²' },
    { id: 'cu-tec-cha', rubro: 'Techos', tarea: 'Techo chapa cincalum C25 sobre correas perfil C + aislante 10 mm + zinguería', unidad: 'm²', mat: 64500, mo: 46500, rend: '2.6 h/m²' },
    { id: 'cu-dur-tab', rubro: 'Seco / Durlock', tarea: 'Tabique Durlock doble placa 12.5 mm + solera/montante 70 + lana vidrio + masillado', unidad: 'm²', mat: 38500, mo: 32500, rend: '1.9 h/m²' },
    { id: 'cu-dur-cie', rubro: 'Seco / Durlock', tarea: 'Cielorraso suspendido placa yeso Durlock 9.5 mm + estructura + junta tomada', unidad: 'm²', mat: 24500, mo: 28500, rend: '1.7 h/m²' },
    { id: 'cu-sf-muro', rubro: 'Steel Framing', tarea: 'Muro exterior completo Steel Framing PGC 100 + OSB + EIFS + Durlock + lana', unidad: 'm²', mat: 118000, mo: 68500, rend: '3.6 h/m²' },
    { id: 'cu-pis-por', rubro: 'Pisos y Revest.', tarea: 'Colocación piso porcelanato rectificado 60x60/80x80 (incl. pegamento flexible y pastina)', unidad: 'm²', mat: 52500, mo: 34500, rend: '2.1 h/m²' },
    { id: 'cu-pis-cer', rubro: 'Pisos y Revest.', tarea: 'Colocación piso/revestimiento cerámico esmaltado estándar (incl. pegamento)', unidad: 'm²', mat: 29500, mo: 26500, rend: '1.7 h/m²' },
    { id: 'cu-pis-ado', rubro: 'Exteriores', tarea: 'Colocación adoquines intertrabados hormigón 6 cm sobre cama de arena compactada', unidad: 'm²', mat: 31500, mo: 24500, rend: '1.4 h/m²' },
    { id: 'cu-abe-col', rubro: 'Aberturas', tarea: 'Amurado y sellado de abertura de aluminio Módena/A30 (hasta 2.5 m²)', unidad: 'unidad', mat: 18500, mo: 68000, rend: '3.5 h/u' },
    { id: 'cu-ele-boc', rubro: 'Electricidad', tarea: 'Boca eléctrica completa (caño, caja, cable 2.5 mm², módulo y mano de obra AEA)', unidad: 'boca', mat: 24500, mo: 38500, rend: '2.0 h/boca' },
    { id: 'cu-san-pto', rubro: 'Sanitaria', tarea: 'Punto sanitario agua fría/caliente termofusión + desagüe PVC (por artefacto)', unidad: 'punto', mat: 48500, mo: 74500, rend: '4.0 h/pto' },
    { id: 'cu-gas-boc', rubro: 'Gas', tarea: 'Boca de gas domiciliario en caño termofusión Sigas c/llave y prueba hermeticidad', unidad: 'boca', mat: 68500, mo: 125000, rend: '5.5 h/boca' },
    { id: 'cu-pin-int', rubro: 'Pintura', tarea: 'Pintura látex interior paredes (lijado, fijador, enduido parcial y 2 manos)', unidad: 'm²', mat: 8900, mo: 15800, rend: '0.9 h/m²' },
    { id: 'cu-pin-ext', rubro: 'Pintura', tarea: 'Pintura impermeabilizante frentes exteriores (fijador + 3 manos elastomérico)', unidad: 'm²', mat: 14200, mo: 19500, rend: '1.1 h/m²' },
    { id: 'cu-cli-aa',  rubro: 'Climatización', tarea: 'Instalación aire acondicionado Split hasta 4500W (hasta 3m caño cobre + ménsulas)', unidad: 'equipo', mat: 68500, mo: 135000, rend: '4.5 h/eq' }
  ];

  // Serie Histórica Índice CAC (Base Dic 2014 = 100 · Referencia pública CAMARCO + Índice ConstructorIA Litoral)
  const SERIE_CAC = [
    { mes: '2025-10', label: 'Oct 2025', general: 15180.4, materiales: 16890.2, mano_obra: 12740.8, var_mes_pct: 2.1 },
    { mes: '2025-11', label: 'Nov 2025', general: 15544.7, materiales: 17245.0, mano_obra: 13123.0, var_mes_pct: 2.4 },
    { mes: '2025-12', label: 'Dic 2025', general: 15980.0, materiales: 17693.4, mano_obra: 13542.9, var_mes_pct: 2.8 },
    { mes: '2026-01', label: 'Ene 2026', general: 16427.4, materiales: 18153.4, mano_obra: 13976.3, var_mes_pct: 2.8 },
    { mes: '2026-02', label: 'Feb 2026', general: 16870.9, materiales: 18607.2, mano_obra: 14409.6, var_mes_pct: 2.7 },
    { mes: '2026-03', label: 'Mar 2026', general: 17410.8, materiales: 19184.0, mano_obra: 14913.9, var_mes_pct: 3.2 },
    { mes: '2026-04', label: 'Abr 2026', general: 17846.1, materiales: 19625.2, mano_obra: 15331.5, var_mes_pct: 2.5 },
    { mes: '2026-05', label: 'May 2026', general: 18238.7, materiales: 20017.7, mano_obra: 15714.8, var_mes_pct: 2.2 },
    { mes: '2026-06', label: 'Jun 2026', general: 18585.2, materiales: 20358.0, mano_obra: 16060.5, var_mes_pct: 1.9 },
    { mes: '2026-07', label: 'Jul 2026', general: 18994.1, materiales: 20765.2, mano_obra: 16462.0, var_mes_pct: 2.2 },
    { mes: '2026-08', label: 'Ago 2026', general: 19317.0, materiales: 21076.7, mano_obra: 16791.2, var_mes_pct: 1.7 },
    { mes: '2026-09', label: 'Sep 2026', general: 19703.3, materiales: 21456.1, mano_obra: 17177.4, var_mes_pct: 2.0 },
    { mes: '2026-10', label: 'Oct 2026', general: 20136.8, materiales: 21885.2, mano_obra: 17606.8, var_mes_pct: 2.2 },
    { mes: '2026-11', label: 'Nov 2026', general: 20459.0, materiales: 22191.6, mano_obra: 17941.3, var_mes_pct: 1.6 },
    { mes: '2026-12', label: 'Dic 2026', general: 20827.3, materiales: 22546.7, mano_obra: 18318.1, var_mes_pct: 1.8 }
  ];

  function getProvFactor(provincia) {
    const seed = window.CONSTRUCTORIA_SEED;
    if (provincia && seed && seed.PROV_FACTORS && seed.PROV_FACTORS[provincia]) {
      return seed.PROV_FACTORS[provincia];
    }
    return 1.0;
  }

  function calculateM2Budget(opts) {
    const o = opts || {};
    const tip = TIPOLOGIAS.find(t => t.id === o.tipologia) || TIPOLOGIAS[0];
    const niv = NIVELES[o.nivel] || NIVELES.medio;
    const m2 = Math.max(1, Number(o.m2 || tip.m2Ref));
    const provincia = o.provincia || 'Entre Ríos';
    const dolar = Math.max(100, Number(o.dolarOficial || 1655));
    const parPct = Number(o.parPct || 0);
    const honorariosPct = o.honorariosPct != null ? Number(o.honorariosPct) : 6;
    const provFactor = getProvFactor(provincia);
    const parFactor = 1 + (parPct / 100);

    const usdM2 = Math.round(tip.usdM2Medio * niv.factor * provFactor * parFactor);
    const arsM2 = Math.round(usdM2 * dolar);
    const totalObraArs = Math.round(arsM2 * m2);
    const totalObraUsd = Math.round(usdM2 * m2);
    const materialesArs = Math.round(totalObraArs * tip.matShare);
    const manoObraArs = totalObraArs - materialesArs;
    const honorariosArs = Math.round(totalObraArs * (honorariosPct / 100));
    const totalConHonorariosArs = totalObraArs + honorariosArs;

    const incidencias = (INCIDENCIAS_PERFIL[tip.perfil] || INCIDENCIAS_PERFIL.tradicional).map(r => {
      const ars = Math.round(totalObraArs * (r.pct / 100));
      return {
        rubro: r.rubro,
        pct: r.pct,
        ars,
        usd: Math.round(ars / dolar),
        arsM2: Math.round(ars / m2)
      };
    });

    return {
      tipologia: tip,
      nivel: niv,
      m2,
      provincia,
      provFactor,
      dolarOficial: dolar,
      parPct,
      honorariosPct,
      arsM2,
      usdM2,
      totalObraArs,
      totalObraUsd,
      materialesArs,
      materialesM2Ars: Math.round(materialesArs / m2),
      manoObraArs,
      manoObraM2Ars: Math.round(manoObraArs / m2),
      honorariosArs,
      totalConHonorariosArs,
      totalConHonorariosUsd: Math.round(totalConHonorariosArs / dolar),
      incidencias
    };
  }

  function getUocraTable(zona, dolarOficial) {
    const zKey = UOCRA_ZONAS[zona] ? zona : 'A';
    const z = UOCRA_ZONAS[zKey];
    const dolRatio = Number(dolarOficial || 1655) / 1655;
    return {
      zona: zKey,
      zonaNombre: z.nombre,
      factorZona: z.factor,
      vigencia: 'Referencia Dic 2026 · CCT 76/75',
      escalas: UOCRA_BASE.map(u => {
        const horaBasica = Math.round(u.horaBase * z.factor * dolRatio);
        const horaConPres = Math.round(horaBasica * (1 + u.presentismoPct / 100));
        const jornal8h = horaConPres * 8;
        const costoEmpresaHora = Math.round(horaConPres * (1 + u.cargasEmpresaPct / 100));
        const costoEmpresaJornal = costoEmpresaHora * 8;
        const mensualRef = horaConPres * (u.mensual ? 192 : 176);
        return {
          ...u,
          horaBasica,
          horaConPres,
          jornal8h,
          costoEmpresaHora,
          costoEmpresaJornal,
          mensualRef
        };
      })
    };
  }

  function getUnitCosts(provincia, dolarOficial) {
    const provFactor = getProvFactor(provincia);
    const dolRatio = Number(dolarOficial || 1655) / 1655;
    return COSTOS_UNITARIOS.map(c => {
      const matArs = Math.round(c.mat * provFactor * dolRatio);
      const moArs = Math.round(c.mo * (0.95 + (provFactor - 1) * 0.7) * dolRatio);
      return {
        ...c,
        matArs,
        moArs,
        totalArs: matArs + moArs
      };
    });
  }

  function calculateRedeterminacion(opts) {
    const o = opts || {};
    const monto = Math.max(0, Number(o.monto || 0));
    const idxTipo = ['general', 'materiales', 'mano_obra'].includes(o.indice) ? o.indice : 'general';
    const dObj = SERIE_CAC.find(x => x.mes === o.mesDesde) || SERIE_CAC[0];
    const hObj = SERIE_CAC.find(x => x.mes === o.mesHasta) || SERIE_CAC[SERIE_CAC.length - 1];
    const vDesde = Number(dObj[idxTipo]);
    const vHasta = Number(hObj[idxTipo]);
    const coef = vDesde > 0 ? (vHasta / vDesde) : 1;
    const varPct = (coef - 1) * 100;
    const montoActualizado = Math.round(monto * coef);
    return {
      indice: idxTipo,
      desde: dObj,
      hasta: hObj,
      valorDesde: vDesde,
      valorHasta: vHasta,
      coeficiente: Number(coef.toFixed(4)),
      variacionPct: Number(varPct.toFixed(2)),
      montoOriginal: monto,
      montoActualizado,
      diferencia: montoActualizado - monto
    };
  }

  function toCSV(rows, columns) {
    const esc = (v) => {
      const s = v == null ? '' : String(v);
      return /[",;\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const header = columns.map(c => esc(c.label)).join(';');
    const body = rows.map(r => columns.map(c => esc(typeof c.get === 'function' ? c.get(r) : r[c.key])).join(';')).join('\n');
    return '\uFEFF' + header + '\n' + body;
  }

  function buildApiUrl(recurso, params) {
    const qs = new URLSearchParams();
    if (recurso) qs.set('recurso', recurso);
    Object.entries(params || {}).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v).trim() !== '') qs.set(k, String(v));
    });
    return API_BASE + (qs.toString() ? '?' + qs.toString() : '');
  }

  return {
    API_BASE,
    NIVELES,
    TIPOLOGIAS,
    UOCRA_ZONAS,
    UOCRA_BASE,
    COSTOS_UNITARIOS,
    SERIE_CAC,
    calculateM2Budget,
    getUocraTable,
    getUnitCosts,
    calculateRedeterminacion,
    toCSV,
    buildApiUrl
  };
})();
