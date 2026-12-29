/* ConstructorIA v3.0 — Shared Offline-First Catalog (45 Argentine Materials + 24 Provincial Factors + Macro/IPC Baseline)
   Always available instantly offline; transparently refreshed live from n8n constructoria-indice & constructoria-precios when online. */
window.CONSTRUCTORIA_SEED = (function () {
  const PROV_FACTORS = {
    'Buenos Aires': 0.97, 'CABA': 0.96, 'Entre Ríos': 1.00, 'Santa Fe': 0.98, 'Córdoba': 0.99,
    'Mendoza': 1.04, 'Tucumán': 1.05, 'Salta': 1.07, 'Jujuy': 1.08, 'Corrientes': 1.03,
    'Misiones': 1.05, 'Chaco': 1.04, 'Formosa': 1.07, 'Santiago del Estero': 1.04, 'San Juan': 1.05,
    'San Luis': 1.03, 'La Pampa': 1.04, 'Catamarca': 1.07, 'La Rioja': 1.07, 'Neuquén': 1.15,
    'Río Negro': 1.14, 'Chubut': 1.18, 'Santa Cruz': 1.24, 'Tierra del Fuego': 1.28
  };

  const MACRO_DEFAULT = {
    ok: true,
    actualizado: '2026-12-29T16:00:00.000Z',
    dolar: {
      oficial: { nombre: 'Oficial', compra: 1605, venta: 1655 },
      blue: { nombre: 'Blue', compra: 1700, venta: 1720 },
      mep: { nombre: 'Bolsa', compra: 1648.5, venta: 1651 }
    },
    uva: { fecha: '2026-12-30', valor: 2262.32 },
    inflacion_mensual: [
      { fecha: '2025-10-31', valor: 2.3 }, { fecha: '2025-11-30', valor: 2.5 },
      { fecha: '2025-12-31', valor: 2.8 }, { fecha: '2026-01-31', valor: 2.9 },
      { fecha: '2026-02-28', valor: 2.9 }, { fecha: '2026-03-31', valor: 3.4 },
      { fecha: '2026-04-30', valor: 2.6 }, { fecha: '2026-05-31', valor: 2.1 },
      { fecha: '2026-06-30', valor: 1.9 }, { fecha: '2026-07-31', valor: 2.1 },
      { fecha: '2026-08-31', valor: 1.7 }, { fecha: '2026-09-30', valor: 1.9 },
      { fecha: '2026-10-31', valor: 2.2 }, { fecha: '2026-11-30', valor: 1.5 }
    ]
  };

  const BASE_45 = [
    { id: 'cemento-50', categoria: 'Obra Gruesa', material: 'Cemento Portland CPC40 x 50 kg', unidad: 'bolsa', usd: 8.6 },
    { id: 'cal-25', categoria: 'Obra Gruesa', material: 'Cal hidratada común x 25 kg', unidad: 'bolsa', usd: 4.9 },
    { id: 'cal-aerea-25', categoria: 'Obra Gruesa', material: 'Cal aérea / fina x 25 kg', unidad: 'bolsa', usd: 5.8 },
    { id: 'cemento-albanileria-40', categoria: 'Obra Gruesa', material: 'Cemento de albañilería Plasticor x 40 kg', unidad: 'bolsa', usd: 6.4 },
    { id: 'arena-m3', categoria: 'Obra Gruesa', material: 'Arena gruesa de río (bolsón 1 m³)', unidad: 'bolsón', usd: 34.0 },
    { id: 'piedra-m3', categoria: 'Obra Gruesa', material: 'Piedra partida granítica 6-20 (bolsón 1 m³)', unidad: 'bolsón', usd: 49.0 },
    { id: 'cascote-m3', categoria: 'Obra Gruesa', material: 'Cascote molido / escombro (bolsón 1 m³)', unidad: 'bolsón', usd: 26.0 },
    { id: 'hormigon-h21', categoria: 'Obra Gruesa', material: 'Hormigón elaborado H21 (bombeo incl.)', unidad: 'm³', usd: 138.0 },
    { id: 'aditivo-hidrofugo-20', categoria: 'Obra Gruesa', material: 'Hidrófugo en pasta (tipo Ceresita) x 20 kg', unidad: 'balde', usd: 24.5 },
    { id: 'film-polietileno', categoria: 'Obra Gruesa', material: 'Film polietileno negro 200 micrones', unidad: 'm²', usd: 0.95 },
    { id: 'lad-hueco-8', categoria: 'Mampostería', material: 'Ladrillo hueco 8x18x33 cm', unidad: 'unidad', usd: 0.42 },
    { id: 'lad-hueco-12', categoria: 'Mampostería', material: 'Ladrillo hueco 12x18x33 cm', unidad: 'unidad', usd: 0.56 },
    { id: 'lad-hueco-18', categoria: 'Mampostería', material: 'Ladrillo hueco 18x18x33 cm', unidad: 'unidad', usd: 0.78 },
    { id: 'lad-portante-12', categoria: 'Mampostería', material: 'Ladrillo cerámico portante 12x19x33 cm', unidad: 'unidad', usd: 0.74 },
    { id: 'lad-comun', categoria: 'Mampostería', material: 'Ladrillo común de primera (horno)', unidad: 'unidad', usd: 0.24 },
    { id: 'bloque-hormigon-19', categoria: 'Mampostería', material: 'Bloque de hormigón vibrado 19x19x39 cm', unidad: 'unidad', usd: 1.35 },
    { id: 'hierro-6', categoria: 'Aceros', material: 'Hierro aletado ADN 420 Ø 6 mm x 12 m', unidad: 'barra', usd: 4.8 },
    { id: 'hierro-8', categoria: 'Aceros', material: 'Hierro aletado ADN 420 Ø 8 mm x 12 m', unidad: 'barra', usd: 7.9 },
    { id: 'hierro-10', categoria: 'Aceros', material: 'Hierro aletado ADN 420 Ø 10 mm x 12 m', unidad: 'barra', usd: 12.1 },
    { id: 'hierro-12', categoria: 'Aceros', material: 'Hierro aletado ADN 420 Ø 12 mm x 12 m', unidad: 'barra', usd: 17.5 },
    { id: 'malla-sima-15x15', categoria: 'Aceros', material: 'Malla electrosoldada Q188 (15x15 Ø6) 2.4x6 m', unidad: 'paño', usd: 42.0 },
    { id: 'alambre-recocido', categoria: 'Aceros', material: 'Alambre negro recocido Nº 16 (rollo 1 kg)', unidad: 'kg', usd: 2.9 },
    { id: 'perfil-c-100', categoria: 'Aceros', material: 'Perfil C galvanizado 100x50x2 mm x 12 m', unidad: 'barra', usd: 46.0 },
    { id: 'chapa-cinc-25', categoria: 'Techos', material: 'Chapa acanalada cincalum C25 (1.10 m ancho)', unidad: 'ml', usd: 12.5 },
    { id: 'membrana-4mm', categoria: 'Techos', material: 'Membrana asfáltica aluminizada 4 mm x 10 m', unidad: 'rollo', usd: 44.0 },
    { id: 'aislante-espuma-10', categoria: 'Techos', material: 'Aislante espuma polietileno 10 mm aluminio (20 m²)', unidad: 'rollo', usd: 38.0 },
    { id: 'lana-vidrio-50', categoria: 'Techos', material: 'Lana de vidrio 50 mm con foil (rollo 21.6 m²)', unidad: 'rollo', usd: 54.0 },
    { id: 'vigueta-pretensada', categoria: 'Techos', material: 'Vigueta pretensada hormigón (por metro lineal)', unidad: 'ml', usd: 5.9 },
    { id: 'placa-yeso-125', categoria: 'Seco / Durlock', material: 'Placa de yeso estándar 12.5 mm (1.20x2.40 m)', unidad: 'placa', usd: 11.4 },
    { id: 'placa-verde-125', categoria: 'Seco / Durlock', material: 'Placa de yeso antihumedad verde 12.5 mm', unidad: 'placa', usd: 15.8 },
    { id: 'montante-70', categoria: 'Seco / Durlock', material: 'Montante acero galvanizado 69 mm x 2.60 m', unidad: 'perfil', usd: 5.2 },
    { id: 'solera-70', categoria: 'Seco / Durlock', material: 'Solera acero galvanizado 70 mm x 2.60 m', unidad: 'perfil', usd: 4.5 },
    { id: 'masilla-yeso-32', categoria: 'Seco / Durlock', material: 'Masilla lista para juntas Durlock x 32 kg', unidad: 'balde', usd: 25.0 },
    { id: 'cano-termofusion-25', categoria: 'Instalaciones', material: 'Caño agua termofusión PN20 Ø 25 mm x 4 m', unidad: 'tira', usd: 8.8 },
    { id: 'cano-cloaca-110', categoria: 'Instalaciones', material: 'Caño PVC desagüe cloacal 110 mm x 4 m', unidad: 'tira', usd: 16.5 },
    { id: 'tanque-1000l', categoria: 'Instalaciones', material: 'Tanque de agua tricapa 1.000 L', unidad: 'unidad', usd: 148.0 },
    { id: 'cable-25-100m', categoria: 'Instalaciones', material: 'Cable unipolar normalizado IRAM 2.5 mm² (100 m)', unidad: 'rollo', usd: 68.0 },
    { id: 'disyuntor-40a', categoria: 'Instalaciones', material: 'Interruptor diferencial (disyuntor) 2x40A 30mA', unidad: 'unidad', usd: 34.0 },
    { id: 'termica-20a', categoria: 'Instalaciones', material: 'Llave termomagnética bipolar 2x20A curva C', unidad: 'unidad', usd: 11.5 },
    { id: 'pegamento-ceramico-30', categoria: 'Terminaciones', material: 'Adhesivo impermeable para porcelanato x 30 kg', unidad: 'bolsa', usd: 11.8 },
    { id: 'porcelanato-60x60', categoria: 'Terminaciones', material: 'Porcelanato esmaltado rectificado 60x60 cm (1ª)', unidad: 'm²', usd: 19.5 },
    { id: 'latex-int-20', categoria: 'Terminaciones', material: 'Pintura látex interior lavable x 20 L', unidad: 'balde', usd: 64.0 },
    { id: 'fijador-20', categoria: 'Terminaciones', material: 'Fijador sellador concentrado al agua x 20 L', unidad: 'balde', usd: 41.0 },
    { id: 'revestimiento-plastico-30', categoria: 'Terminaciones', material: 'Revestimiento plástico texturado exterior x 30 kg', unidad: 'balde', usd: 58.0 },
    { id: 'ventana-modena-150', categoria: 'Terminaciones', material: 'Ventana aluminio Módena 150x110 cm DVH/Vidrio', unidad: 'unidad', usd: 235.0 }
  ];

  function buildIndex(provincia, dolarOficial) {
    const dol = Number(dolarOficial || MACRO_DEFAULT.dolar.oficial.venta);
    const factor = (provincia && PROV_FACTORS[provincia]) ? PROV_FACTORS[provincia] : 1.0;
    const desvio = Math.round((factor - 1) * 1000) / 10;
    return {
      ok: true,
      provincia: provincia || 'Promedio Nacional',
      actualizado: MACRO_DEFAULT.actualizado,
      dolar_oficial_ref: dol,
      costo_m2: {
        economica: Math.round(860 * dol * factor),
        estandar: Math.round(1080 * dol * factor),
        premium: Math.round(1450 * dol * factor)
      },
      materiales: BASE_45.map(m => {
        const nac = Math.round(m.usd * dol);
        const prom = Math.round(nac * factor);
        return {
          id: m.id,
          categoria: m.categoria,
          material: m.material,
          unidad: m.unidad,
          minimo: Math.round(prom * 0.87),
          promedio: prom,
          maximo: Math.round(prom * 1.15),
          promedio_nacional: nac,
          desvio_provincial_pct: provincia ? desvio : 0,
          fuente: 'Índice ConstructorIA (Offline)'
        };
      })
    };
  }

  return { PROV_FACTORS, MACRO_DEFAULT, buildIndex };
})();
