/* ==========================================================================
   ConstructorIA PWA v3.0 — Core Application Engine (LABStudio.pna · Paraná, ER)
   0 API Keys · Offline-First LocalStorage · Proxy IA Cero-Logs · Índice 45 Mat.
   Efecto Waze Anónimo · PDF con Logo + WhatsApp · Cómputos + Blondel/Ley 24.314
   ========================================================================== */
(function () {
  'use strict';

  const GOOGLE_CLIENT_ID = '770326349307-rv1uf77479oc8ejrsh3hmhkieqgous2o.apps.googleusercontent.com';
  const N8N = {
    PRECIOS_MACRO: 'https://vps-6064485-x.dattaweb.com/webhook/constructoria-precios',
    INDICE: 'https://vps-6064485-x.dattaweb.com/webhook/constructoria-indice',
    API_REF: 'https://vps-6064485-x.dattaweb.com/webhook/constructoria-api',
    BUSCAR: 'https://vps-6064485-x.dattaweb.com/webhook/constructoria-buscar',
    WAZE: 'https://vps-6064485-x.dattaweb.com/webhook/constructoria-waze',
    AUTH: 'https://vps-6064485-x.dattaweb.com/webhook/constructoria-auth',
    ESTADO: 'https://vps-6064485-x.dattaweb.com/webhook/constructoria-estado',
    PROXY: 'https://vps-6064485-x.dattaweb.com/webhook/constructoria-proxy',
    CHECKOUT: 'https://vps-6064485-x.dattaweb.com/webhook/constructoria-crear-pago'
  };

  if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }

  const $ = (id) => document.getElementById(id);
  const fmtARS = (n) => '$' + Math.round(Number(n || 0)).toLocaleString('es-AR');
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const readJSON = (k, fb) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } };
  const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  const PROVINCIAS = [
    'Entre Ríos', 'Santa Fe', 'Rosario (Santa Fe)', 'Córdoba', 'Corrientes',
    'Buenos Aires', 'CABA', 'Mendoza', 'Tucumán', 'Salta', 'Jujuy', 'Misiones',
    'Chaco', 'Formosa', 'Santiago del Estero', 'San Juan', 'San Luis', 'La Pampa',
    'Catamarca', 'La Rioja', 'Neuquén', 'Río Negro', 'Chubut', 'Santa Cruz', 'Tierra del Fuego'
  ];

  const SEED = window.CONSTRUCTORIA_SEED;
  const FALLBACK_INDEX = SEED ? SEED.buildIndex('Entre Ríos', 1655).materiales : [];

  // =========================================================================
  // PERSISTENT OFFLINE STATE
  // =========================================================================
  let session = readJSON('constructoria_session_v3', null);
  let selectedProv = localStorage.getItem('constructoria_prov_v3') || 'Entre Ríos';
  let macroData = readJSON('constructoria_macro_v3', SEED ? SEED.MACRO_DEFAULT : null);
  let dolarOficial = Number(macroData?.dolar?.oficial?.venta || 1655);
  let indiceData = SEED ? SEED.buildIndex(selectedProv, dolarOficial) : { provincia: selectedProv, dolar_oficial_ref: dolarOficial, materiales: FALLBACK_INDEX };
  let appVisibleLimit = 80;

  let budgetItems = readJSON('constructoria_budget_v3', [
    { id: 'bi-1', desc: 'Cemento Portland CPC40 x 50 kg', cant: 60, unidad: 'bolsa', precio: 14233 },
    { id: 'bi-2', desc: 'Ladrillo hueco 12x18x33 cm', cant: 1200, unidad: 'unidad', precio: 927 },
    { id: 'bi-3', desc: 'Hierro aletado ADN 420 Ø 10 mm x 12 m', cant: 45, unidad: 'barra', precio: 20025 }
  ]);

  let brandCfg = readJSON('constructoria_brand_v3', {
    nombre: 'Estudio de Arquitectura & Obra',
    matricula: 'MP Entre Ríos · CUIT',
    tel: '',
    cliente: 'Obra Residencial · Paraná',
    clienteWa: '',
    condiciones: '50% acopio de materiales al inicio, saldo contra certificación quincenal de avance. Precios sujetos a variación de lista de corralones pasados los días de validez.',
    logo: ''
  });

  let obras = readJSON('constructoria_obras_v3', [
    { id: 'obra-demo-1', nombre: 'Vivienda B° Parque Urquiza · 140 m²', cliente: 'Flia. Rossi', presupuesto: 250000000, m2: 140, creada: new Date().toISOString().slice(0, 10) }
  ]);
  let selectedObraId = obras[0] ? obras[0].id : null;
  let hojas = readJSON('constructoria_hojas_v3', [
    { id: 'hj-1', obraId: 'obra-demo-1', fecha: new Date().toISOString().slice(0, 10), avance: 18, personal: '1 oficial, 2 ayudantes', clima: 'Despejado', notas: 'Replanteo completo y llenado de zapatas sector norte.' }
  ]);
  let certs = readJSON('constructoria_certs_v3', []);
  let proveedores = readJSON('constructoria_prov_list_v3', [
    { id: 'pv-1', material: 'Cemento Portland CPC40 x 50 kg', proveedor: 'Corralón Litoral Paraná', precio: 13850, unidad: 'bolsa', entrega: 1, wa: '5493435344597' },
    { id: 'pv-2', material: 'Cemento Portland CPC40 x 50 kg', proveedor: 'Materiales del Centro', precio: 14400, unidad: 'bolsa', entrega: 2, wa: '' },
    { id: 'pv-3', material: 'Hierro aletado ADN 420 Ø 10 mm x 12 m', proveedor: 'Aceros Entre Ríos', precio: 19450, unidad: 'barra', entrega: 1, wa: '' }
  ]);

  let lastWazeExtracted = [];
  let lastComputoResult = null;
  let planoAttachment = null; // { name, type, base64, text }
  let chatHistory = [];

  // =========================================================================
  // THEME (MODO OBRA / SOL) & ONLINE/OFFLINE STATUS
  // =========================================================================
  const rootEl = document.documentElement;
  function applyTheme(t) {
    if (t === 'sun') {
      rootEl.setAttribute('data-theme', 'sun');
      $('appThemeIcon').textContent = '🌙';
      $('appThemeText').textContent = 'Modo Oscuro';
    } else {
      rootEl.removeAttribute('data-theme');
      $('appThemeIcon').textContent = '☀️';
      $('appThemeText').textContent = 'Modo Sol';
    }
    localStorage.setItem('constructoria_theme', t);
  }
  applyTheme(localStorage.getItem('constructoria_theme') || 'dark');
  $('appThemeBtn').addEventListener('click', () => applyTheme(rootEl.getAttribute('data-theme') === 'sun' ? 'dark' : 'sun'));

  function updateNet() {
    const p = $('netStatusPill'), t = $('netStatusText');
    if (navigator.onLine) { p.classList.remove('offline'); t.textContent = 'En línea'; }
    else { p.classList.add('offline'); t.textContent = 'Modo Offline'; }
  }
  window.addEventListener('online', updateNet);
  window.addEventListener('offline', updateNet);
  updateNet();

  // =========================================================================
  // 6-TAB NAVIGATION
  // =========================================================================
  function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach((b) => {
      const a = b.dataset.tab === tabName;
      b.classList.toggle('active', a);
      b.setAttribute('aria-selected', a ? 'true' : 'false');
    });
    document.querySelectorAll('.tab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === 'panel-' + tabName);
    });
    if (tabName === 'presupuesto') renderBudget();
    if (tabName === 'obras') renderObras();
    if (tabName === 'proveedores') renderProveedores();
  }
  window.__switchTab = switchTab;
  document.querySelectorAll('.tab-btn').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));

  // =========================================================================
  // ACCOUNT, GOOGLE 1-CLICK AUTH, PROXY IA CERO-LOGS & CHECKOUT MP
  // =========================================================================
  const modal = $('accountModal');
  const openModal = () => { modal.classList.add('open'); renderAccountModal(); };
  const closeModal = () => modal.classList.remove('open');
  $('accountBtn').addEventListener('click', openModal);
  $('closeAccountModal').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  function updateAccountBadge() {
    const lbl = $('accountBtnLabel');
    if (session && session.email && session.codigoAcceso) {
      const planLabel = session.plan ? String(session.plan).toUpperCase() : 'ACTIVO';
      const rest = (session.restantes != null) ? ` · ${session.restantes} IA` : '';
      lbl.textContent = `${session.nombre ? session.nombre.split(' ')[0] : session.email.split('@')[0]} (${planLabel}${rest})`;
    } else {
      lbl.textContent = 'Ingresar con Google (5d gratis)';
    }
  }

  function renderAccountModal() {
    if (session && session.email && session.codigoAcceso) {
      $('accLoggedOutView').style.display = 'none';
      $('accLoggedInView').style.display = 'block';
      $('accEmailDisplay').textContent = `${session.email} · Clave: ${session.codigoAcceso}`;
      $('accPlanDisplay').textContent = `Plan ${String(session.plan || 'Trial').toUpperCase()}` + (session.diasRestantes != null ? ` (${session.diasRestantes} días)` : '');
      $('accQuotaDisplay').textContent = session.limiteMensual ? `Consultas IA usadas: ${session.usadasMesActual || 0} / ${session.limiteMensual}` : 'Acceso habilitado · Proxy IA Cero-Logs';
    } else {
      $('accLoggedOutView').style.display = 'block';
      $('accLoggedInView').style.display = 'none';
      initGoogleButton();
    }
  }

  let gsiInitialized = false;
  function initGoogleButton() {
    if (!window.google || !google.accounts || !google.accounts.id) return;
    if (!gsiInitialized) {
      google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredential
      });
      gsiInitialized = true;
    }
    const slot = $('googleBtnSlot');
    if (slot) {
      slot.innerHTML = '';
      google.accounts.id.renderButton(slot, { theme: 'filled_black', size: 'large', shape: 'pill', text: 'continue_with', locale: 'es' });
    }
  }
  window.addEventListener('load', () => setTimeout(initGoogleButton, 700));

  async function handleGoogleCredential(resp) {
    $('accAuthMsg').textContent = 'Verificando cuenta con Google y activando 5 días gratis...';
    try {
      const r = await fetch(N8N.AUTH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: resp.credential, producto: 'ConstructorIA' })
      });
      const d = await r.json();
      if (!d || !d.ok) throw new Error(d?.error || 'No se pudo completar el ingreso.');
      session = {
        email: d.email || d.usuario?.email,
        nombre: d.nombre || d.usuario?.nombre || '',
        codigoAcceso: d.codigoAcceso || d.clave || d.usuario?.codigoAcceso || '',
        plan: d.plan || 'gratis',
        diasRestantes: d.diasRestantes ?? 5,
        usadasMesActual: d.usadasMesActual ?? 0,
        limiteMensual: d.limiteMensual ?? 50,
        restantes: (d.limiteMensual ?? 50) - (d.usadasMesActual ?? 0)
      };
      writeJSON('constructoria_session_v3', session);
      updateAccountBadge();
      renderAccountModal();
      $('accAuthMsg').textContent = '¡Listo! Ya podés usar la IA sin API keys.';
    } catch (e) {
      $('accAuthMsg').textContent = '⚠️ ' + e.message;
    }
  }

  $('btnManualVerify').addEventListener('click', async () => {
    const email = $('manualEmail').value.trim().toLowerCase();
    const key = $('manualKey').value.trim().toUpperCase();
    if (!email || !key) { $('accAuthMsg').textContent = 'Completá tu email y clave de acceso.'; return; }
    $('accAuthMsg').textContent = 'Validando clave...';
    try {
      const r = await fetch(N8N.PROXY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, codigoAcceso: key, modo: 'validar' })
      });
      const d = await r.json();
      if (!d || !d.ok) throw new Error(d?.error || 'Clave o email inválido.');
      session = {
        email,
        nombre: d.nombre || email.split('@')[0],
        codigoAcceso: key,
        plan: d.plan || 'activo',
        diasRestantes: d.diasRestantes,
        usadasMesActual: d.usadasMesActual || 0,
        limiteMensual: d.limiteMensual || 1000,
        restantes: Math.max(0, (d.limiteMensual || 1000) - (d.usadasMesActual || 0))
      };
      writeJSON('constructoria_session_v3', session);
      updateAccountBadge();
      renderAccountModal();
    } catch (e) {
      $('accAuthMsg').textContent = '⚠️ ' + e.message;
    }
  });

  $('btnRefreshEstado').addEventListener('click', async () => {
    if (!session?.email) return;
    $('accCheckoutStatus').textContent = 'Actualizando estado...';
    try {
      const r = await fetch(N8N.ESTADO, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: session.email })
      });
      const d = await r.json();
      if (d && d.ok) {
        session.plan = d.plan || session.plan;
        session.diasRestantes = d.diasRestantes ?? session.diasRestantes;
        session.usadasMesActual = d.usadasMesActual ?? session.usadasMesActual;
        session.limiteMensual = d.limiteMensual ?? session.limiteMensual;
        session.restantes = Math.max(0, (session.limiteMensual || 50) - (session.usadasMesActual || 0));
        writeJSON('constructoria_session_v3', session);
        updateAccountBadge();
        renderAccountModal();
        $('accCheckoutStatus').textContent = 'Estado actualizado ✓';
      }
    } catch (_) {
      $('accCheckoutStatus').textContent = 'No se pudo consultar en este momento.';
    }
  });

  $('btnLogout').addEventListener('click', () => {
    session = null;
    localStorage.removeItem('constructoria_session_v3');
    updateAccountBadge();
    renderAccountModal();
  });

  document.querySelectorAll('.checkout-plan-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!session?.email) { openModal(); return; }
      const plan = btn.dataset.plan || 'pro';
      $('accCheckoutStatus').textContent = 'Generando link de Mercado Pago al Dólar Oficial de hoy...';
      try {
        const r = await fetch(N8N.CHECKOUT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: session.email, nombre: session.nombre || session.email, plan })
        });
        const d = await r.json();
        const url = d.checkout_url || d.init_point;
        if (!url) throw new Error(d?.error || 'No pudimos generar el checkout.');
        $('accCheckoutStatus').innerHTML = `✅ Link generado (ARS ${fmtARS(d.monto_ars)}). <a href="${url}" target="_blank" rel="noopener" style="text-decoration:underline;font-weight:700;">Abrir Mercado Pago →</a>`;
        window.open(url, '_blank', 'noopener');
      } catch (e) {
        $('accCheckoutStatus').textContent = '⚠️ ' + e.message;
      }
    });
  });

  async function callProxyIA(messages, systemPrompt, maxTokens = 1400) {
    if (!session || !session.email || !session.codigoAcceso) {
      openModal();
      throw new Error('Ingresá en 1 clic con Google para activar tus 5 días gratis con IA incluida (0 API keys).');
    }
    const r = await fetch(N8N.PROXY, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: session.email,
        codigoAcceso: session.codigoAcceso,
        model: 'claude-haiku-4-5-20251001',
        max_tokens: maxTokens,
        system: systemPrompt,
        messages
      })
    });
    const d = await r.json();
    if (!d || !d.ok) {
      if (d?.motivo === 'vencido' || d?.motivo === 'cupo_agotado') openModal();
      throw new Error(d?.error || 'El motor IA no pudo responder.');
    }
    if (d.uso) {
      session.usadasMesActual = d.uso.usadas;
      session.limiteMensual = d.uso.limite;
      session.restantes = d.uso.restantes;
      writeJSON('constructoria_session_v3', session);
      updateAccountBadge();
    }
    if (d.respuesta) return d.respuesta;
    if (Array.isArray(d.content)) return d.content.filter(c => c.type === 'text').map(c => c.text).join('\n');
    if (d.data?.content) return d.data.content.filter(c => c.type === 'text').map(c => c.text).join('\n');
    return JSON.stringify(d);
  }

  // =========================================================================
  // TAB 1: PRECIOS HOY (ÍNDICE CONSTRUCTORIA + MACRO + ACTUALIZADOR IPC)
  // =========================================================================
  function initProvSelect() {
    const sel = $('appProvSel');
    sel.innerHTML = '<option value="">Promedio Nacional</option>' + PROVINCIAS.map(p => `<option value="${p}"${p === selectedProv ? ' selected' : ''}>${p}</option>`).join('');
  }

  function renderMacroUI() {
    if (!macroData) return;
    const ofV = Number(macroData.dolar?.oficial?.venta || dolarOficial);
    const blV = Number(macroData.dolar?.blue?.venta || 0);
    const mepV = Number(macroData.dolar?.mep?.venta || 0);
    dolarOficial = ofV;
    $('appDolarOf').textContent = fmtARS(ofV);
    $('appDolarSub').textContent = `Blue ${fmtARS(blV)} · MEP ${fmtARS(mepV)}`;
    $('appUvaVal').textContent = '$' + Number(macroData.uva?.valor || 0).toLocaleString('es-AR');
    const infl = macroData.inflacion_mensual || [];
    const last = infl[infl.length - 1];
    $('appIpcSub').textContent = last ? `IPC ${last.fecha.slice(0, 7)}: ${last.valor}%` : 'IPC INDEC';
    const selMes = $('ajMes');
    selMes.innerHTML = infl.map((x, i) => `<option value="${i}">${x.fecha.slice(0, 7)} (${x.valor}%)</option>`).join('');
    if (infl.length > 3) selMes.value = String(infl.length - 4);
    updateTopPill();
  }

  function updateTopPill() {
    const m2 = indiceData?.costo_m2?.estandar ? fmtARS(indiceData.costo_m2.estandar) : '—';
    $('macroTopPill').textContent = `Oficial: ${fmtARS(dolarOficial)} · m²: ${m2}`;
  }

  function populateAppCategories(mats) {
    const sel = $('appCatSel');
    if (!sel) return;
    const prev = sel.value;
    const counts = {};
    mats.forEach(m => { counts[m.categoria] = (counts[m.categoria] || 0) + 1; });
    sel.innerHTML = `<option value="">Todos los rubros (${mats.length.toLocaleString('es-AR')} ítems)</option>` +
      Object.entries(counts).map(([cat, n]) => `<option value="${cat}">${cat} (${n})</option>`).join('');
    if (prev && counts[prev]) sel.value = prev;
  }

  function populateBudgetDropdown() {
    const mats = indiceData?.materiales || FALLBACK_INDEX;
    const q = norm($('bCatalogFilter')?.value || '').trim();
    const terms = q ? q.split(/\s+/).filter(Boolean) : [];
    const list = terms.length
      ? mats.filter(m => terms.every(t => norm(m.material + ' ' + m.categoria).includes(t))).slice(0, 120)
      : mats.slice(0, 120);
    $('bAddSelect').innerHTML = list.map(m => `<option value="${m.id}">[${m.categoria}] ${m.material} (${fmtARS(m.promedio)}/${m.unidad})</option>`).join('') ||
      '<option value="">Sin resultados para tu filtro</option>';
  }

  function renderIndexUI() {
    const mats = indiceData?.materiales || FALLBACK_INDEX;
    if ($('appCatSel') && !$('appCatSel').options.length) populateAppCategories(mats);
    const q = norm($('appSearchMat').value).trim();
    const terms = q ? q.split(/\s+/).filter(Boolean) : [];
    const cat = $('appCatSel').value;

    $('appProvLbl').textContent = selectedProv || 'Nacional';
    $('corralonProvBadge').textContent = selectedProv || 'Nacional';
    $('bProvTag').textContent = selectedProv || 'Nacional';
    if (indiceData?.costo_m2) {
      $('appM2Std').textContent = fmtARS(indiceData.costo_m2.estandar);
      $('appM2Range').textContent = `Econ. ${fmtARS(indiceData.costo_m2.economica)} · Prem. ${fmtARS(indiceData.costo_m2.premium)}`;
    }
    $('appIdxCount').textContent = mats.length.toLocaleString('es-AR') + ' ítems';
    updateTopPill();

    const filtered = mats.filter(m => {
      if (cat && m.categoria !== cat) return false;
      if (terms.length) {
        const hay = norm(m.material + ' ' + m.categoria + ' ' + m.unidad + ' ' + (m.ref_barata || ''));
        if (!terms.every(t => hay.includes(t))) return false;
      }
      return true;
    });

    const shown = filtered.slice(0, appVisibleLimit);
    if ($('appIdxCountSummary')) {
      $('appIdxCountSummary').textContent = `Mostrando ${shown.length.toLocaleString('es-AR')} de ${filtered.length.toLocaleString('es-AR')} artículos (Catálogo: ${mats.length.toLocaleString('es-AR')})`;
    }
    if ($('appLoadMoreBtn')) {
      $('appLoadMoreBtn').style.display = filtered.length > appVisibleLimit ? 'inline-flex' : 'none';
    }

    $('appIndexBody').innerHTML = shown.map(m => `<tr>
      <td><strong>${m.material}</strong>${m.ref_barata ? `<br><span style="font-size:11.5px;color:var(--ok);font-weight:500;">🏷️ Ref. más barata: ${m.ref_barata}</span>` : ''}<br><span style="font-size:11px;color:var(--text-muted);">${m.categoria}</span></td>
      <td style="color:var(--text-muted);">${m.unidad}</td>
      <td class="num-col" style="color:var(--ok);">${fmtARS(m.minimo)}</td>
      <td class="num-col"><strong>${fmtARS(m.promedio)}</strong></td>
      <td class="num-col">${fmtARS(m.maximo)}</td>
      <td class="num-col"><button type="button" class="icon-btn add-idx-btn" data-id="${m.id}" style="height:30px;padding:0 10px;font-size:12px;">+ Presup.</button></td>
    </tr>`).join('') || '<tr><td colspan="6" style="text-align:center;padding:20px;color:var(--text-muted);">Sin resultados locales. Tocá <strong>🌐 Buscar en Mercado Libre</strong> arriba.</td></tr>';

    document.querySelectorAll('.add-idx-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const m = mats.find(x => x.id === btn.dataset.id);
        if (!m) return;
        addBudgetItem(m.material, 1, m.unidad, m.promedio);
        btn.textContent = '✓ Sumado';
        setTimeout(() => { btn.textContent = '+ Presup.'; }, 1100);
      });
    });

    populateBudgetDropdown();
  }

  function mergeLiveIndex(liveObj) {
    const base = SEED ? SEED.buildIndex(selectedProv, dolarOficial) : { provincia: selectedProv, dolar_oficial_ref: dolarOficial, materiales: FALLBACK_INDEX };
    if (!liveObj || !Array.isArray(liveObj.materiales)) return base;
    const liveMap = new Map(liveObj.materiales.map(m => [m.id, m]));
    const merged = base.materiales.map(m => liveMap.has(m.id) ? Object.assign({}, m, liveMap.get(m.id)) : m);
    liveObj.materiales.forEach(m => {
      if (!merged.some(x => x.id === m.id)) merged.push(m);
    });
    return Object.assign({}, base, liveObj, {
      total_catalogo: merged.length,
      categorias: [...new Set(merged.map(x => x.categoria))],
      materiales: merged
    });
  }

  let onCifrasSync = () => {};

  async function refreshPrecios() {
    if (SEED) {
      indiceData = SEED.buildIndex(selectedProv, dolarOficial);
      populateAppCategories(indiceData.materiales);
      appVisibleLimit = 80;
      renderIndexUI();
      onCifrasSync();
    }
    $('appIdxUpdated').textContent = 'Actualizando...';
    try {
      const [rM, rI] = await Promise.all([
        fetch(N8N.PRECIOS_MACRO).then(r => r.json()).catch(() => null),
        fetch(N8N.INDICE + '?limit=all' + (selectedProv ? '&provincia=' + encodeURIComponent(selectedProv) : '')).then(r => r.json()).catch(() => null)
      ]);
      if (rM && rM.ok) { macroData = rM; writeJSON('constructoria_macro_v3', macroData); renderMacroUI(); }
      if (rI && rI.ok && Array.isArray(rI.materiales) && rI.materiales.length > 500) {
        indiceData = mergeLiveIndex(rI);
        populateAppCategories(indiceData.materiales);
        $('appIdxUpdated').textContent = 'Hoy ' + new Date(rI.actualizado || Date.now()).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
        renderIndexUI();
        onCifrasSync();
      } else {
        $('appIdxUpdated').textContent = `Offline (${(indiceData.materiales || []).length.toLocaleString('es-AR')} ítems)`;
        onCifrasSync();
      }
    } catch (_) {
      $('appIdxUpdated').textContent = `Offline (${(indiceData.materiales || []).length.toLocaleString('es-AR')} ítems)`;
      onCifrasSync();
    }
  }

  $('appProvSel').addEventListener('change', () => {
    selectedProv = $('appProvSel').value;
    localStorage.setItem('constructoria_prov_v3', selectedProv);
    refreshPrecios();
  });
  $('appSearchMat').addEventListener('input', () => { appVisibleLimit = 80; renderIndexUI(); });
  $('appCatSel').addEventListener('change', () => { appVisibleLimit = 80; renderIndexUI(); });
  $('btnRefreshPrecios').addEventListener('click', refreshPrecios);
  if ($('appLoadMoreBtn')) $('appLoadMoreBtn').addEventListener('click', () => { appVisibleLimit += 100; renderIndexUI(); });
  if ($('bCatalogFilter')) $('bCatalogFilter').addEventListener('input', populateBudgetDropdown);
  if ($('appLiveSearchBtn')) {
    $('appLiveSearchBtn').addEventListener('click', async () => {
      const q = $('appSearchMat').value.trim();
      const box = $('appLiveBox');
      if (q.length < 2) {
        box.style.display = 'block';
        box.textContent = 'Escribí primero un artículo en el buscador (ej: tornillo T2, andamio, PGC 100, membrana, bomba Rowa) y volvé a presionar Buscar en Mercado Libre.';
        $('appSearchMat').focus();
        return;
      }
      box.style.display = 'block';
      box.textContent = `⏳ Buscando precios publicados en vivo en Argentina para "${q}"...`;
      try {
        const r = await fetch(N8N.BUSCAR + '?q=' + encodeURIComponent(q) + '&provincia=' + encodeURIComponent(selectedProv || 'Argentina'));
        const d = await r.json();
        if (d && d.ok && d.muestras > 0) {
          box.innerHTML = `<strong>🌐 En vivo para "${d.consulta}" (${d.muestras} publicaciones):</strong> Mín ${fmtARS(d.minimo)} · Prom <strong>${fmtARS(d.promedio)}</strong> · Máx ${fmtARS(d.maximo)}<br><span style="color:var(--ok);">🏷️ Más barato: ${d.ref_barata}</span> ${d.ref_url ? `<a href="${d.ref_url}" target="_blank" rel="noopener" style="color:var(--accent-bright);text-decoration:underline;">Ver ↗</a>` : ''} · <button type="button" id="addLiveToBudgetBtn" class="icon-btn" style="height:28px;font-size:12px;margin-left:6px;">+ Sumar al Presupuesto</button>`;
          $('addLiveToBudgetBtn')?.addEventListener('click', () => { addBudgetItem(d.consulta, 1, 'unidad', d.promedio); switchTab('presupuesto'); });
        } else {
          box.textContent = `ℹ️ ${d?.fuente || 'Mostrando coincidencias desde el Súper Acopio de 2.211 ítems (19 rubros).'}`;
        }
      } catch (_) {
        box.textContent = 'ℹ️ Buscador externo no disponible ahora; ya tenés los 2.211 ítems disponibles offline abajo.';
      }
    });
  }

  $('btnCalcAjuste').addEventListener('click', () => {
    const monto = Number($('ajMonto').value || 0);
    const idx = Number($('ajMes').value);
    const infl = macroData?.inflacion_mensual || [];
    if (!monto || isNaN(idx) || !infl.length) return;
    let factor = 1;
    for (let i = idx + 1; i < infl.length; i++) factor *= (1 + Number(infl[i].valor) / 100);
    const box = $('ajResultBox');
    box.style.display = 'block';
    box.textContent = `Presupuesto base (${infl[idx].fecha.slice(0, 7)}): ${fmtARS(monto)}\nEquivalente HOY por IPC acumulado (+${((factor - 1) * 100).toFixed(1)}%): ${fmtARS(monto * factor)}\nEn Dólar Oficial hoy: USD ${Math.round((monto * factor) / dolarOficial).toLocaleString('es-AR')}`;
  });

  // =========================================================================
  // TAB 2: PLANOS Y CHAT OBRA IA (CERO-LOGS)
  // =========================================================================
  async function extractFilePayload(file) {
    if (!file) return null;
    if (file.type === 'application/pdf') {
      const buf = await file.arrayBuffer();
      if (window.pdfjsLib) {
        const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
        let text = '';
        for (let p = 1; p <= Math.min(pdf.numPages, 5); p++) {
          const page = await pdf.getPage(p);
          const content = await page.getTextContent();
          text += content.items.map(it => it.str).join(' ') + '\n';
        }
        // Also render page 1 to JPEG for visual blueprint analysis
        const page1 = await pdf.getPage(1);
        const vp = page1.getViewport({ scale: 1.3 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.min(vp.width, 1400);
        canvas.height = Math.min(vp.height, 1400);
        await page1.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
        const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        return { name: file.name, mediaType: 'image/jpeg', base64: dataUrl.split(',')[1], text: text.trim().slice(0, 6000) };
      }
      return { name: file.name, mediaType: null, base64: null, text: 'PDF adjunto: ' + file.name };
    }
    // Image file -> resize to max 1400px JPEG
    return new Promise((resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const maxD = 1400;
        let w = img.width, h = img.height;
        if (w > maxD || h > maxD) {
          const ratio = Math.min(maxD / w, maxD / h);
          w = Math.round(w * ratio); h = Math.round(h * ratio);
        }
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        const dataUrl = c.toDataURL('image/jpeg', 0.8);
        resolve({ name: file.name, mediaType: 'image/jpeg', base64: dataUrl.split(',')[1], text: '' });
      };
      img.src = url;
    });
  }

  $('planoDropzone').addEventListener('click', () => $('planoFileInput').click());
  $('planoFileInput').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    $('planoFileStatus').textContent = `Procesando localmente "${f.name}"...`;
    planoAttachment = await extractFilePayload(f);
    $('planoFileStatus').textContent = `✅ Plano listo en memoria (cero-logs): ${f.name}`;
  });

  $('btnAnalizarPlano').addEventListener('click', async () => {
    const tipo = $('planoTipoObra').value;
    const calidad = $('planoCalidad').value;
    const notas = $('planoNotas').value.trim();
    const m2Ref = indiceData?.costo_m2 ? (calidad === 'Económica' ? indiceData.costo_m2.economica : calidad === 'Premium' ? indiceData.costo_m2.premium : indiceData.costo_m2.estandar) : 1787400;
    const out = $('planoAiOutput');
    out.textContent = '⏳ Analizando plano y estimando rubros al precio de hoy (cero-logs)...';

    const promptTxt = `Analizá este plano/proyecto de construcción en Argentina (${selectedProv || 'Argentina'}).
Tipo de obra: ${tipo} · Terminación: ${calidad} · Costo m² referencia hoy: ${fmtARS(m2Ref)}/m² (Dólar oficial ${fmtARS(dolarOficial)}).
Notas del profesional: ${notas || 'Sin notas adicionales'}.
${planoAttachment?.text ? 'Texto extraído del plano PDF:\n' + planoAttachment.text : ''}

Devolvé un informe técnico claro y accionable con:
1. Superficie cubierta/semicubierta estimada y listado de ambientes detectados.
2. Desglose estimado por rubros (Movimiento de suelo, Estructura H°, Mampostería, Techo, Instalaciones, Terminaciones) en ARS y USD.
3. Cronograma orientativo en semanas.
4. Alertas técnicas constructivas / normativas argentinas (CIRSOC, ventilaciones, accesibilidad Ley 24.314).`;

    const content = [];
    if (planoAttachment?.base64) {
      content.push({ type: 'image', source: { type: 'base64', media_type: planoAttachment.mediaType, data: planoAttachment.base64 } });
    }
    content.push({ type: 'text', text: promptTxt });

    try {
      const reply = await callProxyIA(
        [{ role: 'user', content }],
        'Sos un ingeniero civil y arquitecto senior argentino especialista en análisis de planos, cómputo y presupuesto de obra (normativa CIRSOC, AEA 90364, NAG-200). Respondé en español argentino claro y estructurado.'
      );
      out.textContent = reply;
      $('btnPlanoToBudget').style.display = 'inline-flex';
    } catch (e) {
      out.textContent = '⚠️ ' + e.message;
    }
  });

  $('btnPlanoToBudget').addEventListener('click', () => {
    const calidad = $('planoCalidad').value;
    const m2Ref = indiceData?.costo_m2 ? (calidad === 'Económica' ? indiceData.costo_m2.economica : calidad === 'Premium' ? indiceData.costo_m2.premium : indiceData.costo_m2.estandar) : 1787400;
    addBudgetItem(`Estimación integral obra (${$('planoTipoObra').value} · ${calidad})`, 100, 'm²', Math.round(m2Ref * 0.58));
    switchTab('presupuesto');
  });

  function appendChat(role, text) {
    const div = document.createElement('div');
    div.className = 'cmsg ' + role;
    div.textContent = text;
    $('chatMsgs').appendChild(div);
    $('chatMsgs').scrollTop = $('chatMsgs').scrollHeight;
    return div;
  }

  async function sendChat(q) {
    const clean = String(q || '').trim();
    if (!clean) return;
    appendChat('user', clean);
    const loadingEl = appendChat('ai', 'Analizando consulta técnica...');
    chatHistory.push({ role: 'user', content: clean });
    try {
      const reply = await callProxyIA(
        chatHistory.slice(-8),
        `Sos un arquitecto e ingeniero civil experto en construcción en Argentina (provincia de referencia: ${selectedProv || 'Argentina'}, Dólar oficial hoy: ${fmtARS(dolarOficial)}). Respondés con precisión técnica sobre CIRSOC, AEA 90364, NAG-200, Ley 24.314, rendimientos y costos de obra.`
      );
      loadingEl.textContent = reply;
      chatHistory.push({ role: 'assistant', content: reply });
    } catch (e) {
      loadingEl.textContent = '⚠️ ' + e.message;
    }
  }

  $('chatForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = $('chatInput').value;
    $('chatInput').value = '';
    sendChat(q);
  });
  document.querySelectorAll('.chat-quick').forEach(b => b.addEventListener('click', () => sendChat(b.dataset.q)));
  $('btnClearChat').addEventListener('click', () => {
    chatHistory = [];
    $('chatMsgs').innerHTML = '<div class="cmsg ai">Chat limpio. ¿Qué querés consultar sobre tu obra?</div>';
  });

  // =========================================================================
  // TAB 3: PRESUPUESTADOR + WAZE CORRALONES + PDF CON LOGO + WHATSAPP
  // =========================================================================
  function syncBrandInputs() {
    $('brNombre').value = brandCfg.nombre || '';
    $('brMatricula').value = brandCfg.matricula || '';
    $('brTel').value = brandCfg.tel || '';
    $('brCliente').value = brandCfg.cliente || '';
    $('brClienteWa').value = brandCfg.clienteWa || '';
    $('brCondiciones').value = brandCfg.condiciones || '';
    if (brandCfg.logo) {
      $('brLogoPreview').src = brandCfg.logo;
      $('brLogoPreviewWrap').style.display = 'flex';
    } else {
      $('brLogoPreviewWrap').style.display = 'none';
    }
  }
  ['brNombre', 'brMatricula', 'brTel', 'brCliente', 'brClienteWa', 'brCondiciones'].forEach(id => {
    $(id).addEventListener('input', () => {
      brandCfg.nombre = $('brNombre').value;
      brandCfg.matricula = $('brMatricula').value;
      brandCfg.tel = $('brTel').value;
      brandCfg.cliente = $('brCliente').value;
      brandCfg.clienteWa = $('brClienteWa').value;
      brandCfg.condiciones = $('brCondiciones').value;
      writeJSON('constructoria_brand_v3', brandCfg);
    });
  });
  $('brLogoInput').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = () => { brandCfg.logo = reader.result; writeJSON('constructoria_brand_v3', brandCfg); syncBrandInputs(); };
    reader.readAsDataURL(f);
  });
  $('btnRemoveLogo').addEventListener('click', () => { brandCfg.logo = ''; writeJSON('constructoria_brand_v3', brandCfg); syncBrandInputs(); });

  function addBudgetItem(desc, cant, unidad, precio) {
    budgetItems.push({ id: 'bi-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6), desc, cant: Number(cant) || 1, unidad: unidad || 'u', precio: Math.round(Number(precio) || 0) });
    writeJSON('constructoria_budget_v3', budgetItems);
    renderBudget();
  }

  function calcBudgetTotals() {
    const totMat = budgetItems.reduce((acc, it) => acc + (Number(it.cant) * Number(it.precio)), 0);
    const moPct = Number($('bManoObraPct').value || 0);
    const ggPct = Number($('bGastosPct').value || 0);
    const mo = totMat * (moPct / 100);
    const gg = (totMat + mo) * (ggPct / 100);
    const total = totMat + mo + gg;
    return { totMat, moPct, ggPct, mo, gg, total };
  }

  function renderBudget() {
    const tbody = $('budgetTableBody');
    if (!budgetItems.length) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:20px;color:var(--text-muted);">Agregá materiales del Índice ConstructorIA o desde Cómputos.</td></tr>';
    } else {
      tbody.innerHTML = budgetItems.map((it, idx) => `<tr>
        <td><input type="text" value="${it.desc.replace(/"/g, '&quot;')}" data-idx="${idx}" data-k="desc" class="bi-edit" style="width:100%;background:transparent;border:0;color:var(--text);font-weight:600;"></td>
        <td><input type="number" step="0.1" value="${it.cant}" data-idx="${idx}" data-k="cant" class="bi-edit" style="width:74px;padding:4px 6px;border-radius:6px;border:1px solid var(--border);background:var(--surface-glass-light);"></td>
        <td><input type="text" value="${it.unidad}" data-idx="${idx}" data-k="unidad" class="bi-edit" style="width:64px;padding:4px 6px;border-radius:6px;border:1px solid var(--border);background:var(--surface-glass-light);"></td>
        <td class="num-col"><input type="number" step="100" value="${it.precio}" data-idx="${idx}" data-k="precio" class="bi-edit" style="width:110px;text-align:right;padding:4px 6px;border-radius:6px;border:1px solid var(--border);background:var(--surface-glass-light);"></td>
        <td class="num-col"><strong>${fmtARS(it.cant * it.precio)}</strong></td>
        <td><button type="button" class="icon-btn bi-del" data-idx="${idx}" style="height:28px;padding:0 8px;color:var(--danger);">×</button></td>
      </tr>`).join('');
    }

    tbody.querySelectorAll('.bi-edit').forEach(el => {
      el.addEventListener('change', () => {
        const i = Number(el.dataset.idx), k = el.dataset.k;
        budgetItems[i][k] = (k === 'cant' || k === 'precio') ? Number(el.value || 0) : el.value;
        writeJSON('constructoria_budget_v3', budgetItems);
        renderBudget();
      });
    });
    tbody.querySelectorAll('.bi-del').forEach(el => {
      el.addEventListener('click', () => {
        budgetItems.splice(Number(el.dataset.idx), 1);
        writeJSON('constructoria_budget_v3', budgetItems);
        renderBudget();
      });
    });

    const t = calcBudgetTotals();
    $('bTotMat').textContent = fmtARS(t.totMat);
    $('bTotMo').textContent = fmtARS(t.mo + t.gg);
    $('bTotMoSub').textContent = `${t.moPct}% MO + ${t.ggPct}% GG/Ben.`;
    $('bTotFinal').textContent = fmtARS(t.total);
    $('bTotUsd').textContent = `≈ USD ${Math.round(t.total / dolarOficial).toLocaleString('es-AR')} (Oficial ${fmtARS(dolarOficial)})`;
  }

  $('btnAddCatalogItem').addEventListener('click', () => {
    const id = $('bAddSelect').value;
    const qty = Number($('bAddQty').value || 1);
    const m = (indiceData?.materiales || FALLBACK_INDEX).find(x => x.id === id);
    if (m) addBudgetItem(m.material, qty, m.unidad, m.promedio);
  });
  $('btnAddCustomItem').addEventListener('click', () => addBudgetItem('Rubro / Material personalizado', 1, 'gl', 50000));
  $('btnClearBudget').addEventListener('click', () => { if (confirm('¿Vaciar todos los ítems del presupuesto?')) { budgetItems = []; writeJSON('constructoria_budget_v3', budgetItems); renderBudget(); } });
  $('bManoObraPct').addEventListener('input', renderBudget);
  $('bGastosPct').addEventListener('input', renderBudget);

  // Branded Budget PDF (jsPDF)
  $('btnGenBudgetPdf').addEventListener('click', () => {
    if (!window.jspdf) { alert('Cargando generador PDF, probá en un segundo.'); return; }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const t = calcBudgetTotals();
    const hoy = new Date().toLocaleDateString('es-AR');

    // Header band (Architectural Slate + Copper line)
    doc.setFillColor(15, 22, 34);
    doc.rect(0, 0, 210, 36, 'F');
    doc.setFillColor(200, 125, 47);
    doc.rect(0, 36, 210, 2, 'F');

    let tx = 14;
    if (brandCfg.logo) {
      try { doc.addImage(brandCfg.logo, 'PNG', 14, 7, 22, 22); tx = 42; } catch (_) {}
    }
    doc.setTextColor(247, 243, 236);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text(brandCfg.nombre || 'Estudio / Constructora', tx, 16);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(229, 166, 98);
    doc.text(`${brandCfg.matricula || ''} ${brandCfg.tel ? '· Tel/WA: ' + brandCfg.tel : ''}`, tx, 23);
    doc.setTextColor(198, 208, 223);
    doc.text(`PRESUPUESTO DE OBRA · Fecha: ${hoy} · Validez: ${$('bValidez').value || 7} días`, tx, 30);

    // Client box
    doc.setTextColor(27, 20, 12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(`Comitente / Obra: ${brandCfg.cliente || 'A confirmar'}`, 14, 48);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 90, 75);
    doc.text(`Provincia de referencia: ${selectedProv || 'Argentina'} · Dólar Oficial ref.: ${fmtARS(dolarOficial)}`, 14, 54);

    // Table header
    let y = 63;
    doc.setFillColor(241, 236, 228);
    doc.rect(14, y - 5, 182, 8, 'F');
    doc.setTextColor(27, 20, 12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('DESCRIPCIÓN', 16, y);
    doc.text('CANT.', 118, y, { align: 'right' });
    doc.text('UNID.', 134, y, { align: 'right' });
    doc.text('P. UNIT.', 164, y, { align: 'right' });
    doc.text('SUBTOTAL', 194, y, { align: 'right' });
    y += 7;

    doc.setFont('helvetica', 'normal');
    budgetItems.forEach((it) => {
      if (y > 250) { doc.addPage(); y = 20; }
      const lines = doc.splitTextToSize(it.desc, 92);
      doc.text(lines, 16, y);
      doc.text(String(it.cant), 118, y, { align: 'right' });
      doc.text(String(it.unidad), 134, y, { align: 'right' });
      doc.text(fmtARS(it.precio), 164, y, { align: 'right' });
      doc.text(fmtARS(it.cant * it.precio), 194, y, { align: 'right' });
      y += Math.max(7, lines.length * 5 + 2);
      doc.setDrawColor(231, 223, 209);
      doc.line(14, y - 3, 196, y - 3);
    });

    y += 4;
    doc.setFont('helvetica', 'normal');
    doc.text('Subtotal Materiales:', 142, y, { align: 'right' });
    doc.text(fmtARS(t.totMat), 194, y, { align: 'right' }); y += 6;
    doc.text(`Mano de Obra (${t.moPct}%):`, 142, y, { align: 'right' });
    doc.text(fmtARS(t.mo), 194, y, { align: 'right' }); y += 6;
    doc.text(`Gastos Grales. y Beneficio (${t.ggPct}%):`, 142, y, { align: 'right' });
    doc.text(fmtARS(t.gg), 194, y, { align: 'right' }); y += 8;

    doc.setFillColor(138, 90, 43);
    doc.rect(112, y - 6, 84, 10, 'F');
    doc.setTextColor(255, 253, 248);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('TOTAL:', 142, y + 1, { align: 'right' });
    doc.text(fmtARS(t.total), 194, y + 1, { align: 'right' });
    y += 12;

    doc.setTextColor(90, 80, 65);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(`Equivalente orientativo: USD ${Math.round(t.total / dolarOficial).toLocaleString('es-AR')} (Dólar Oficial ${fmtARS(dolarOficial)})`, 194, y - 4, { align: 'right' });
    y += 6;
    const condLines = doc.splitTextToSize('Condiciones: ' + (brandCfg.condiciones || ''), 182);
    doc.text(condLines, 14, y);
    doc.setFontSize(7.5);
    doc.setTextColor(140, 130, 118);
    doc.text('Documento generado con ConstructorIA · LABStudio.pna (Paraná, ER)', 14, 288);

    doc.save(`Presupuesto-${(brandCfg.cliente || 'Obra').replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
  });

  $('btnSendBudgetWa').addEventListener('click', () => {
    const t = calcBudgetTotals();
    const num = (brandCfg.clienteWa || '').replace(/\D/g, '');
    const msg = `Hola! Te envío el presupuesto de *${brandCfg.nombre || 'nuestro estudio'}* para *${brandCfg.cliente || 'tu obra'}*:\n\n` +
      budgetItems.slice(0, 12).map(it => `• ${it.desc}: ${it.cant} ${it.unidad} × ${fmtARS(it.precio)} = ${fmtARS(it.cant * it.precio)}`).join('\n') +
      `\n\n• Materiales: ${fmtARS(t.totMat)}\n• Mano de Obra + GG: ${fmtARS(t.mo + t.gg)}\n*TOTAL ESTIMADO: ${fmtARS(t.total)}* (≈ USD ${Math.round(t.total / dolarOficial).toLocaleString('es-AR')})\nValidez: ${$('bValidez').value || 7} días. ¡Quedo a disposición!`;
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  // Efecto Waze Colaborativo Anónimo
  $('btnWazeAnalizar').addEventListener('click', async () => {
    const texto = $('wazeTexto').value.trim();
    const file = $('wazeFile').files[0];
    const corralon = $('wazeCorralon').value.trim() || 'Corralón local';
    if (!texto && !file) { alert('Subí una foto/PDF o pegá los precios del presupuesto de corralón.'); return; }

    const out = $('wazeOutput');
    out.style.display = 'block';
    out.textContent = '⏳ Analizando presupuesto de corralón con IA y comparando contra Índice ConstructorIA...';
    lastWazeExtracted = [];

    const payload = file ? await extractFilePayload(file) : null;
    const refSample = (indiceData?.materiales || FALLBACK_INDEX).slice(0, 20).map(m => `${m.material}: ${fmtARS(m.promedio)}/${m.unidad}`).join('\n');

    const content = [];
    if (payload?.base64) {
      content.push({ type: 'image', source: { type: 'base64', media_type: payload.mediaType, data: payload.base64 } });
    }
    content.push({
      type: 'text',
      text: `Analizá este presupuesto de corralón (${corralon}, provincia: ${selectedProv || 'Argentina'}):
${texto}
${payload?.text || ''}

Referencias Índice ConstructorIA hoy:
${refSample}

1) Primero escribí un análisis claro en español argentino indicando qué materiales están a buen precio y cuáles están por encima del promedio provincial.
2) Al final, incluí un bloque JSON exacto delimitado por \`\`\`json ... \`\`\` con un array de objetos [{"material":"...","unidad":"...","precio":12345}] con los precios unitarios detectados en ARS.`
    });

    try {
      const reply = await callProxyIA(
        [{ role: 'user', content }],
        'Sos un auditor de compras de obra argentina. Extraés precios unitarios de presupuestos de corralones con precisión y comparás contra el mercado.'
      );
      out.textContent = reply;
      const m = reply.match(/```json\s*([\s\S]*?)```/i);
      if (m) {
        try {
          const parsed = JSON.parse(m[1]);
          if (Array.isArray(parsed) && parsed.length) {
            lastWazeExtracted = parsed.filter(x => x.material && Number(x.precio) > 0);
            // Save locally to Mis Proveedores automatically
            lastWazeExtracted.forEach(x => {
              proveedores.push({ id: 'pv-' + Date.now() + Math.random().toString(36).slice(2, 5), material: x.material, proveedor: corralon, precio: Math.round(Number(x.precio)), unidad: x.unidad || 'unidad', entrega: 1, wa: '' });
            });
            writeJSON('constructoria_prov_list_v3', proveedores);
            $('btnWazeAportar').style.display = 'inline-flex';
          }
        } catch (_) {}
      }
    } catch (e) {
      out.textContent = '⚠️ ' + e.message;
    }
  });

  $('btnWazeAportar').addEventListener('click', async () => {
    if (!lastWazeExtracted.length) return;
    $('btnWazeAportar').disabled = true;
    try {
      const r = await fetch(N8N.WAZE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provincia: selectedProv || 'Entre Ríos', items: lastWazeExtracted })
      });
      const d = await r.json();
      alert(d.mensaje || '¡Aporte anónimo registrado en el Índice ConstructorIA!');
      $('btnWazeAportar').style.display = 'none';
      refreshPrecios();
    } catch (_) {
      alert('No pudimos enviar el aporte ahora. Tus precios igual quedaron guardados en Mis Proveedores.');
    } finally {
      $('btnWazeAportar').disabled = false;
    }
  });

  // =========================================================================
  // TAB 4: CARPETAS DE OBRA (PROYECTOS + HOJAS DIARIAS + CERTIFICADOS)
  // =========================================================================
  $('hjFecha').value = new Date().toISOString().slice(0, 10);

  document.querySelectorAll('[data-obratab]').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-obratab]').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      $('obraSubHojas').style.display = b.dataset.obratab === 'hojas' ? 'block' : 'none';
      $('obraSubCerts').style.display = b.dataset.obratab === 'certificados' ? 'block' : 'none';
    });
  });

  function renderObras() {
    $('obrasCountBadge').textContent = `${obras.length} obra${obras.length === 1 ? '' : 's'}`;
    if (!selectedObraId && obras.length) selectedObraId = obras[0].id;
    $('obrasList').innerHTML = obras.map(o => {
      const hs = hojas.filter(h => h.obraId === o.id).sort((a, b) => b.fecha.localeCompare(a.fecha));
      const av = hs.length ? hs[0].avance : 0;
      return `<div class="obra-item ${o.id === selectedObraId ? 'selected' : ''}" data-oid="${o.id}">
        <div>
          <strong style="display:block;font-size:14.5px;">${o.nombre}</strong>
          <span style="font-size:12px;color:var(--text-secondary);">${o.cliente} · ${o.m2 || '—'} m² · Contrato ${fmtARS(o.presupuesto)}</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <span class="badge badge-ok">${av}%</span>
          <button type="button" class="icon-btn del-obra-btn" data-oid="${o.id}" style="height:28px;padding:0 8px;color:var(--danger);">×</button>
        </div>
      </div>`;
    }).join('') || '<p style="font-size:13px;color:var(--text-muted);">Creá tu primera carpeta de obra arriba.</p>';

    $('obrasList').querySelectorAll('.obra-item').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target.classList.contains('del-obra-btn')) return;
        selectedObraId = el.dataset.oid;
        renderObras();
      });
    });
    $('obrasList').querySelectorAll('.del-obra-btn').forEach(b => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!confirm('¿Eliminar esta carpeta de obra?')) return;
        obras = obras.filter(x => x.id !== b.dataset.oid);
        if (selectedObraId === b.dataset.oid) selectedObraId = obras[0]?.id || null;
        writeJSON('constructoria_obras_v3', obras);
        renderObras();
      });
    });

    const cur = obras.find(o => o.id === selectedObraId);
    if (!cur) { $('selObraTitle').textContent = 'Sin obra seleccionada'; return; }
    const myHojas = hojas.filter(h => h.obraId === cur.id).sort((a, b) => b.fecha.localeCompare(a.fecha));
    const myCerts = certs.filter(c => c.obraId === cur.id);
    const ultAv = myHojas.length ? myHojas[0].avance : 0;
    const prevCertAv = myCerts.length ? myCerts[myCerts.length - 1].avanceActual : 0;

    $('selObraTitle').textContent = cur.nombre;
    $('selObraAvanceBadge').textContent = `${ultAv}% avance`;
    $('certHintText').textContent = `Contrato: ${fmtARS(cur.presupuesto)} · Certificado anterior acumulado: ${prevCertAv}% · Última hoja diaria: ${ultAv}%.`;

    $('hojasTableBody').innerHTML = myHojas.map(h => `<tr>
      <td class="tabular">${h.fecha}</td>
      <td><span class="badge badge-copper">${h.avance}%</span></td>
      <td>${h.personal}<br><small style="color:var(--text-muted);">${h.clima}</small></td>
      <td style="font-size:13px;">${h.notas}</td>
      <td><button type="button" class="icon-btn del-hj" data-id="${h.id}" style="height:28px;padding:0 8px;color:var(--danger);">×</button></td>
    </tr>`).join('') || '<tr><td colspan="5" style="text-align:center;padding:16px;color:var(--text-muted);">Sin hojas diarias registradas.</td></tr>';

    $('hojasTableBody').querySelectorAll('.del-hj').forEach(b => b.addEventListener('click', () => {
      hojas = hojas.filter(x => x.id !== b.dataset.id);
      writeJSON('constructoria_hojas_v3', hojas);
      renderObras();
    }));

    $('certsTableBody').innerHTML = myCerts.map(c => `<tr>
      <td class="tabular">#${c.nro}</td>
      <td>${c.periodo}</td>
      <td>${c.avanceAnterior}% → <strong>${c.avanceActual}%</strong></td>
      <td class="num-col"><strong>${fmtARS(c.neto)}</strong></td>
      <td><button type="button" class="icon-btn pdf-cert-btn" data-id="${c.id}" style="height:30px;padding:0 10px;">PDF</button></td>
    </tr>`).join('') || '<tr><td colspan="5" style="text-align:center;padding:16px;color:var(--text-muted);">Sin certificados emitidos.</td></tr>';

    $('certsTableBody').querySelectorAll('.pdf-cert-btn').forEach(b => b.addEventListener('click', () => exportCertPdf(b.dataset.id)));
  }

  $('btnAddObra').addEventListener('click', () => {
    const nombre = $('obNombre').value.trim();
    if (!nombre) return alert('Ingresá el nombre de la obra.');
    const o = { id: 'obra-' + Date.now(), nombre, cliente: $('obCliente').value.trim() || 'Particular', presupuesto: Number($('obPresupuesto').value || 0), m2: Number($('obM2').value || 0), creada: new Date().toISOString().slice(0, 10) };
    obras.unshift(o);
    selectedObraId = o.id;
    writeJSON('constructoria_obras_v3', obras);
    $('obNombre').value = ''; $('obCliente').value = ''; $('obPresupuesto').value = ''; $('obM2').value = '';
    renderObras();
  });

  $('btnAddHoja').addEventListener('click', () => {
    if (!selectedObraId) return alert('Primero creá o seleccioná una obra.');
    const h = { id: 'hj-' + Date.now(), obraId: selectedObraId, fecha: $('hjFecha').value || new Date().toISOString().slice(0, 10), avance: Number($('hjAvance').value || 0), personal: $('hjPersonal').value.trim() || '—', clima: $('hjClima').value, notas: $('hjNotas').value.trim() || 'Sin novedades' };
    hojas.unshift(h);
    writeJSON('constructoria_hojas_v3', hojas);
    $('hjNotas').value = '';
    renderObras();
  });

  $('btnExportHojasPdf').addEventListener('click', () => {
    if (!window.jspdf || !selectedObraId) return;
    const cur = obras.find(o => o.id === selectedObraId);
    const list = hojas.filter(h => h.obraId === selectedObraId).sort((a, b) => a.fecha.localeCompare(b.fecha));
    if (!list.length) return alert('Cargá al menos una hoja diaria.');
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold'); doc.setFontSize(15);
    doc.text(`Libro de Hojas Diarias — ${cur.nombre}`, 14, 18);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
    doc.text(`${brandCfg.nombre || 'ConstructorIA'} · Cliente: ${cur.cliente}`, 14, 25);
    let y = 36;
    list.forEach(h => {
      if (y > 265) { doc.addPage(); y = 20; }
      doc.setFont('helvetica', 'bold'); doc.text(`${h.fecha} · Avance: ${h.avance}% · Clima: ${h.clima} · Personal: ${h.personal}`, 14, y);
      y += 6;
      doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(h.notas, 180);
      doc.text(lines, 14, y);
      y += lines.length * 5 + 6;
    });
    doc.save(`Hojas-Diarias-${cur.nombre.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
  });

  $('btnEmitCert').addEventListener('click', () => {
    const cur = obras.find(o => o.id === selectedObraId);
    if (!cur || !cur.presupuesto) return alert('La obra debe tener un monto de contrato cargado.');
    const myCerts = certs.filter(c => c.obraId === cur.id);
    const prev = myCerts.length ? myCerts[myCerts.length - 1].avanceActual : 0;
    const actual = Number($('certAvanceActual').value || 0);
    if (actual <= prev) return alert(`El avance acumulado (${actual}%) debe ser mayor al último certificado (${prev}%).`);
    const pctPeriodo = actual - prev;
    const montoPeriodo = cur.presupuesto * (pctPeriodo / 100);
    const antPct = Number($('certAnticipoPct').value || 0);
    const deduccion = montoPeriodo * (antPct / 100);
    const neto = montoPeriodo - deduccion;
    const cert = { id: 'cert-' + Date.now(), obraId: cur.id, nro: myCerts.length + 1, fecha: new Date().toISOString().slice(0, 10), periodo: $('certPeriodo').value.trim() || new Date().toLocaleDateString('es-AR'), avanceAnterior: prev, avanceActual: actual, montoPeriodo, deduccion, neto };
    certs.push(cert);
    writeJSON('constructoria_certs_v3', certs);
    renderObras();
  });

  function exportCertPdf(certId) {
    if (!window.jspdf) return;
    const c = certs.find(x => x.id === certId);
    const cur = obras.find(o => o.id === c?.obraId);
    if (!c || !cur) return;
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.setFillColor(15, 22, 34); doc.rect(0, 0, 210, 30, 'F');
    doc.setTextColor(247, 243, 236); doc.setFont('helvetica', 'bold'); doc.setFontSize(15);
    doc.text(`CERTIFICADO DE AVANCE DE OBRA N° ${c.nro}`, 14, 15);
    doc.setFontSize(10); doc.setFont('helvetica', 'normal');
    doc.text(`${brandCfg.nombre || 'ConstructorIA'} · ${brandCfg.matricula || ''}`, 14, 23);
    doc.setTextColor(27, 20, 12); doc.setFontSize(11);
    let y = 44;
    const row = (k, v) => { doc.setFont('helvetica', 'bold'); doc.text(k, 14, y); doc.setFont('helvetica', 'normal'); doc.text(v, 194, y, { align: 'right' }); y += 9; };
    row('Obra:', cur.nombre);
    row('Comitente:', cur.cliente);
    row('Período:', `${c.periodo} (Emitido: ${c.fecha})`);
    row('Monto de Contrato:', fmtARS(cur.presupuesto));
    row('Avance Certificado:', `${c.avanceAnterior}% → ${c.avanceActual}% (+${(c.avanceActual - c.avanceAnterior).toFixed(1)}%)`);
    row('Monto Bruto del Período:', fmtARS(c.montoPeriodo));
    row('Deducción Anticipo / Fondo de Reparo:', '-' + fmtARS(c.deduccion));
    doc.setFillColor(138, 90, 43); doc.rect(14, y - 5, 182, 11, 'F');
    doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(12);
    doc.text('NETO A CERTIFICAR:', 20, y + 2); doc.text(fmtARS(c.neto), 190, y + 2, { align: 'right' });
    doc.save(`Certificado-${c.nro}-${cur.nombre.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
  }

  // =========================================================================
  // TAB 5: CÓMPUTOS OFFLINE VALORIZADOS HOY + BLONDEL / LEY 24.314
  // =========================================================================
  const CM_FIELDS = {
    hormigon: [{ id: 'cmM3', label: 'Volumen (m³)', type: 'number', val: '2.5' }, { id: 'cmDosif', label: 'Dosificación', type: 'select', opts: [['h21', 'Estructural H21 (1:2:3)'], ['h17', 'H17 (1:2.5:3.5)']] }],
    muroComun: [{ id: 'cmM2', label: 'Área del muro (m²)', type: 'number', val: '25' }],
    muroHueco: [{ id: 'cmM2', label: 'Área del muro (m²)', type: 'number', val: '25' }, { id: 'cmLadrillo', label: 'Tipo de ladrillo', type: 'select', opts: [['hueco8', 'Hueco 8x18x33'], ['hueco12', 'Hueco 12x18x33'], ['hueco18', 'Hueco 18x18x33'], ['port12', 'Portante 12x19x33']] }],
    revoque: [{ id: 'cmM2', label: 'Área a revestir (m²)', type: 'number', val: '40' }, { id: 'cmTipoRev', label: 'Tipo de revoque', type: 'select', opts: [['grueso', 'Revoque grueso'], ['fino', 'Revoque fino'], ['gfInt', 'Grueso + fino interior'], ['gfExt', 'Grueso + fino exterior (c/ hidrófugo)']] }],
    contrapiso: [{ id: 'cmM2', label: 'Área (m²)', type: 'number', val: '50' }, { id: 'cmEsp', label: 'Espesor (cm)', type: 'number', val: '10' }],
    carpeta: [{ id: 'cmM2', label: 'Área (m²)', type: 'number', val: '50' }, { id: 'cmEsp', label: 'Espesor (cm)', type: 'number', val: '2.5' }],
    pintura: [{ id: 'cmM2', label: 'Área a pintar (m²)', type: 'number', val: '80' }, { id: 'cmManos', label: 'Manos', type: 'number', val: '2' }, { id: 'cmRinde', label: 'Rendimiento (m²/L)', type: 'select', opts: [['10', '10 (estándar)'], ['8', '8 (absorbente)'], ['12', '12 (premium)']] }],
    yeso: [{ id: 'cmM2', label: 'Área del tabique (m²)', type: 'number', val: '25' }]
  };
  const KGM = { 6: 0.222, 8: 0.395, 10: 0.617, 12: 0.888, 16: 1.578 };

  function renderCmFields() {
    const caso = $('cmCaso').value;
    if (caso === 'acero') {
      $('cmFields').innerHTML = `
        <div class="field"><label>Elemento</label><select id="cmElem"><option value="columna">Columna</option><option value="viga">Viga</option><option value="losa">Losa</option></select></div>
        <div class="field"><label>Largo (m) o Área losa (m²)</label><input type="number" id="cmLargo" value="3" step="0.1"></div>
        <div class="field"><label>Cantidad elementos / Capas</label><input type="number" id="cmCant" value="4"></div>
        <div class="field"><label>Barras long. (o sep. losa cm)</label><input type="number" id="cmNB" value="4"></div>
        <div class="field"><label>Diámetro principal (mm)</label><select id="cmDiam"><option value="8">Ø8 mm</option><option value="10">Ø10 mm</option><option value="12" selected>Ø12 mm</option><option value="16">Ø16 mm</option></select></div>
        <div class="field"><label>Estribos sep. (cm) / Sección</label><input type="number" id="cmEstSep" value="15"></div>`;
      return;
    }
    $('cmFields').innerHTML = CM_FIELDS[caso].map(f => f.type === 'select'
      ? `<div class="field"><label>${f.label}</label><select id="${f.id}">${f.opts.map(o => `<option value="${o[0]}">${o[1]}</option>`).join('')}</select></div>`
      : `<div class="field"><label>${f.label}</label><input type="number" id="${f.id}" value="${f.val}" step="0.1"></div>`
    ).join('');
  }
  $('cmCaso').addEventListener('change', renderCmFields);

  function lookupPriceHoy(clave, unidad) {
    // 1. Check user's Mis Proveedores first
    const pvMatches = proveedores.filter(p => norm(p.material).includes(norm(clave)));
    if (pvMatches.length) {
      const best = pvMatches.reduce((a, b) => a.precio <= b.precio ? a : b);
      return { precio: best.precio, fuente: best.proveedor, unidadRef: best.unidad };
    }
    // 2. Fallback to live Índice ConstructorIA for selected province
    const mats = indiceData?.materiales || FALLBACK_INDEX;
    const hit = mats.find(m => norm(m.material).includes(norm(clave)) || norm(m.id).includes(norm(clave)));
    if (!hit) return null;
    let p = hit.promedio;
    // Unit conversion helpers (bolsa 50kg -> kg, balde 20L -> L, etc.)
    if (unidad === 'kg' && norm(hit.material).includes('50 kg')) p = p / 50;
    else if (unidad === 'kg' && norm(hit.material).includes('25 kg')) p = p / 25;
    else if (unidad === 'kg' && norm(hit.material).includes('32 kg')) p = p / 32;
    else if (unidad === 'L' && norm(hit.material).includes('20 l')) p = p / 20;
    else if (unidad === 'L' && norm(hit.material).includes('20 kg')) p = p / 20;
    return { precio: p, fuente: `Índice ${selectedProv || 'AR'}`, unidadRef: unidad };
  }

  $('cmCalcBtn').addEventListener('click', () => {
    const caso = $('cmCaso').value;
    const v = (id) => Number($(id)?.value || 0);
    const desp = 1 + Number($('cmDesp').value || 10) / 100;
    const items = [];
    const add = (nombre, cant, unidad, clave) => items.push({ nombre, cant: cant * desp, unidad, clave });

    if (caso === 'hormigon') {
      const m3 = v('cmM3'); const d = $('cmDosif').value === 'h21' ? { c: 7, a: 0.55, p: 0.75 } : { c: 6, a: 0.6, p: 0.8 };
      add('Cemento Portland x 50 kg', m3 * d.c, 'bolsas', 'cemento');
      add('Arena gruesa', m3 * d.a, 'm³', 'arena');
      add('Piedra partida', m3 * d.p, 'm³', 'piedra');
    } else if (caso === 'muroComun') {
      const m2 = v('cmM2');
      add('Ladrillo común', m2 * 60, 'unidad', 'ladrillo comun');
      add('Cemento Portland (bolsas 50 kg)', (m2 * 7) / 50, 'bolsas', 'cemento');
      add('Cal hidratada (bolsas 25 kg)', (m2 * 2.5) / 25, 'bolsas', 'cal hidratada');
      add('Arena gruesa', m2 * 0.035, 'm³', 'arena');
    } else if (caso === 'muroHueco') {
      const m2 = v('cmM2');
      const mapL = { hueco8: ['Ladrillo hueco 8x18x33', 16.5, 'hueco 8'], hueco12: ['Ladrillo hueco 12x18x33', 16.5, 'hueco 12'], hueco18: ['Ladrillo hueco 18x18x33', 16.5, 'hueco 18'], port12: ['Ladrillo portante 12x19x33', 15, 'portante 12'] }[$('cmLadrillo').value];
      add(mapL[0], m2 * mapL[1], 'unidad', mapL[2]);
      add('Cemento Portland (bolsas 50 kg)', (m2 * 0.011 * 175) / 50, 'bolsas', 'cemento');
      add('Cal hidratada (bolsas 25 kg)', (m2 * 0.011 * 175) / 25, 'bolsas', 'cal hidratada');
      add('Arena gruesa', m2 * 0.012, 'm³', 'arena');
    } else if (caso === 'revoque') {
      const m2 = v('cmM2'), t = $('cmTipoRev').value;
      const cemKg = t === 'fino' ? m2 * 0.5 : (t === 'gfExt' ? m2 * 7.2 : m2 * 4.5);
      add('Cemento Portland (bolsas 50 kg)', cemKg / 50, 'bolsas', 'cemento');
      add('Cal hidratada (bolsas 25 kg)', (m2 * 5) / 25, 'bolsas', 'cal hidratada');
      add('Arena gruesa', m2 * 0.028, 'm³', 'arena');
      if (t === 'gfExt') add('Hidrófugo en pasta', m2 * 0.13, 'L', 'hidrofugo');
    } else if (caso === 'contrapiso') {
      const m3 = v('cmM2') * v('cmEsp') / 100;
      add('Cemento Portland (bolsas 50 kg)', (m3 * 130) / 50, 'bolsas', 'cemento');
      add('Cal hidratada (bolsas 25 kg)', (m3 * 60) / 25, 'bolsas', 'cal hidratada');
      add('Arena gruesa', m3 * 0.45, 'm³', 'arena');
      add('Cascote molido', m3 * 0.90, 'm³', 'cascote');
    } else if (caso === 'carpeta') {
      const m2 = v('cmM2'), esp = v('cmEsp');
      add('Cemento Portland (bolsas 50 kg)', (m2 * esp * 4.5) / 50, 'bolsas', 'cemento');
      add('Arena gruesa', m2 * esp * 0.011, 'm³', 'arena');
    } else if (caso === 'yeso') {
      const m2 = v('cmM2');
      add('Placa de yeso 12.5 mm', m2 * 0.70, 'placa', 'placa de yeso');
      add('Montante 69 mm x 2.60 m', m2 * 1.0, 'perfil', 'montante');
      add('Solera 70 mm x 2.60 m', m2 * 0.27, 'perfil', 'solera');
      add('Masilla lista Durlock', m2 * 0.9, 'kg', 'masilla');
    } else if (caso === 'pintura') {
      const m2 = v('cmM2'), manos = v('cmManos') || 2, rinde = Number($('cmRinde').value || 10);
      add('Pintura látex interior', (m2 * manos) / rinde, 'L', 'latex interior');
      add('Fijador sellador', m2 / 12, 'L', 'fijador');
    } else if (caso === 'acero') {
      const elem = $('cmElem').value, L = v('cmLargo') || 3, cant = v('cmCant') || 1, nb = v('cmNB') || 4, d = Number($('cmDiam').value || 12), sep = v('cmEstSep') || 15;
      if (elem === 'losa') {
        const metros = L * (100 / Math.max(sep, 10)) * 2 * cant * 1.05;
        const barras = Math.ceil(metros / 12);
        add(`Hierro ADN 420 Ø${d} mm x 12 m (${Math.round(metros * KGM[d])} kg)`, barras, 'barra', `hierro-${d}`);
        add('Alambre negro recocido', Math.max(1, metros * KGM[d] * 0.012), 'kg', 'alambre');
      } else {
        const mLong = L * 1.08 * nb * cant;
        const nEst = (Math.ceil((L * 100) / sep) + 1) * cant;
        const mEst = nEst * 0.85;
        add(`Hierro Ø${d} mm long. x 12 m (${Math.round(mLong * KGM[d])} kg)`, Math.ceil(mLong / 12), 'barra', `hierro-${d}`);
        add(`Hierro Ø6 mm estribos x 12 m (${Math.round(mEst * KGM[6])} kg)`, Math.ceil(mEst / 12), 'barra', 'hierro-6');
        add('Alambre negro recocido', Math.max(1, (mLong * KGM[d] + mEst * KGM[6]) * 0.012), 'kg', 'alambre');
      }
    }

    let totalCosto = 0;
    const enriched = items.map(it => {
      const p = lookupPriceHoy(it.clave, it.unidad);
      const qtyR = it.cant >= 10 ? Math.ceil(it.cant) : Math.round(it.cant * 100) / 100;
      const sub = p ? qtyR * p.precio : 0;
      totalCosto += sub;
      return { ...it, qtyR, precioUnit: p ? Math.round(p.precio) : 0, sub, fuente: p ? p.fuente : 'Sin referencia' };
    });
    lastComputoResult = enriched;
    $('cmToBudgetBtn').style.display = 'inline-flex';

    $('cmResult').innerHTML = `<div class="table-wrap"><table class="obra-table">
      <thead><tr><th>Material (c/ ${$('cmDesp').value}% desp.)</th><th class="num-col">Cantidad</th><th class="num-col">Precio Hoy</th><th class="num-col">Subtotal</th></tr></thead>
      <tbody>${enriched.map(it => `<tr>
        <td><strong>${it.nombre}</strong><br><small style="color:var(--text-muted);">${it.fuente}</small></td>
        <td class="num-col"><strong>${it.qtyR}</strong> ${it.unidad}</td>
        <td class="num-col">${it.precioUnit ? fmtARS(it.precioUnit) : '—'}</td>
        <td class="num-col"><strong>${it.sub ? fmtARS(it.sub) : '—'}</strong></td>
      </tr>`).join('')}</tbody>
    </table></div>
    <div class="kpi-tile" style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;">
      <div><small>COSTO MATERIALES AL PRECIO DE HOY</small><strong style="color:var(--accent-bright);">${fmtARS(totalCosto)}</strong></div>
      <span class="tabular" style="font-size:13px;color:var(--text-secondary);">≈ USD ${Math.round(totalCosto / dolarOficial).toLocaleString('es-AR')}</span>
    </div>`;
  });

  $('cmToBudgetBtn').addEventListener('click', () => {
    if (!lastComputoResult) return;
    lastComputoResult.forEach(it => addBudgetItem(it.nombre, it.qtyR, it.unidad, it.precioUnit));
    switchTab('presupuesto');
  });

  // Verificador Escaleras Blondel & Rampas Ley 24.314
  $('veEscBtn').addEventListener('click', () => {
    const a = Number($('veAlzada').value), p = Number($('vePedada').value);
    const b = 2 * a + p;
    const ok = b >= 60 && b <= 64 && a <= 18 && p >= 26;
    const pSug = Math.min(Math.max(62 - 2 * a, 26), 32);
    const box = $('veEscResult'); box.style.display = 'block';
    box.textContent = `Blondel (2a + p): ${b.toFixed(1)} cm (${b >= 60 && b <= 64 ? '✓ OK 60–64' : '⚠️ Fuera de 60–64'})\nAlzada: ${a} cm (${a <= 18 ? '✓ ≤ 18' : '⚠️ Alta'}) · Pedada: ${p} cm (${p >= 26 ? '✓ ≥ 26' : '⚠️ Corta'})\nResultado: ${ok ? '✅ CUMPLE REGLA DE BLONDEL' : '⚠️ REVISAR — Sugerencia: pedada ' + pSug.toFixed(1) + ' cm'}`;
  });
  $('vePropBtn').addEventListener('click', () => {
    const des = Number($('veDesnivel').value);
    const n = Math.max(Math.round(des / 17.2), 2);
    const a = des / n, p = 62 - 2 * a, dev = ((n - 1) * p) / 100;
    const box = $('vePropResult'); box.style.display = 'block';
    box.textContent = `Escalones recomendados: ${n} alzadas de ${a.toFixed(1)} cm\nPedada óptima (Blondel 62): ${p.toFixed(1)} cm\nDesarrollo en planta: ${dev.toFixed(2)} m (${n - 1} pedadas)`;
  });
  $('veRampaBtn').addEventListener('click', () => {
    const des = Number($('veRampaDes').value), largo = Number($('veRampaLargo').value);
    const pend = ((des / 100) / largo) * 100;
    const ok = pend <= 8.33;
    const lMin = (des / 100) / 0.0833;
    const desc = Math.max(0, Math.ceil(des / 50) - 1);
    const box = $('veRampaResult'); box.style.display = 'block';
    box.textContent = `Pendiente: ${pend.toFixed(2)}% (relación 1:${(100 / pend).toFixed(1)})\nLey 24.314 (máx 8,33% / 1:12): ${ok ? '✅ CUMPLE' : '⚠️ NO CUMPLE — Largo mínimo: ' + lMin.toFixed(2) + ' m'}\nDescansos sugeridos: ${desc} (cada 50 cm de desnivel)`;
  });

  // =========================================================================
  // TAB 6: MIS PROVEEDORES (COMPARADOR DE CORRALONES + WHATSAPP)
  // =========================================================================
  function renderProveedores() {
    $('pvCountBadge').textContent = `${proveedores.length} precios`;
    // Best price per normalized material
    const bestByMat = {};
    proveedores.forEach(p => {
      const k = norm(p.material);
      if (!bestByMat[k] || p.precio < bestByMat[k]) bestByMat[k] = p.precio;
    });

    $('pvTableBody').innerHTML = proveedores.map(p => {
      const isBest = p.precio === bestByMat[norm(p.material)];
      const waHref = p.wa ? `https://wa.me/${p.wa.replace(/\D/g, '')}?text=${encodeURIComponent(`Hola ${p.proveedor}! Te consulto stock y precio actualizado de ${p.material} (${p.unidad}) para obra.`)}` : '';
      return `<tr>
        <td><strong>${p.material}</strong><br><small style="color:var(--text-muted);">${p.unidad}</small></td>
        <td>${p.proveedor}</td>
        <td class="num-col" style="color:${isBest ? 'var(--ok)' : 'var(--text)'};font-weight:700;">${fmtARS(p.precio)} ${isBest ? '<span class="badge badge-ok">Mejor ✓</span>' : ''}</td>
        <td>${p.entrega || 1} d</td>
        <td>${waHref ? `<a href="${waHref}" target="_blank" rel="noopener" class="icon-btn" style="height:28px;padding:0 10px;font-size:12px;">💬 Pedir</a>` : '<span style="color:var(--text-muted);font-size:12px;">—</span>'}</td>
        <td><button type="button" class="icon-btn pv-del" data-id="${p.id}" style="height:28px;padding:0 8px;color:var(--danger);">×</button></td>
      </tr>`;
    }).join('') || '<tr><td colspan="6" style="text-align:center;padding:20px;color:var(--text-muted);">Cargá precios de tus corralones a la derecha.</td></tr>';

    $('pvTableBody').querySelectorAll('.pv-del').forEach(b => b.addEventListener('click', () => {
      proveedores = proveedores.filter(x => x.id !== b.dataset.id);
      writeJSON('constructoria_prov_list_v3', proveedores);
      renderProveedores();
    }));
  }

  $('btnAddPv').addEventListener('click', () => {
    const mat = $('pvMaterial').value.trim(), prov = $('pvProveedor').value.trim(), precio = Number($('pvPrecio').value);
    if (!mat || !prov || !precio) return alert('Completá material, corralón y precio.');
    proveedores.unshift({ id: 'pv-' + Date.now(), material: mat, proveedor: prov, precio: Math.round(precio), unidad: $('pvUnidad').value.trim() || 'unidad', entrega: Number($('pvEntrega').value || 1), wa: $('pvWa').value.trim() });
    writeJSON('constructoria_prov_list_v3', proveedores);
    $('pvMaterial').value = ''; $('pvPrecio').value = '';
    renderProveedores();
  });

  $('btnPvAnalizarIa').addEventListener('click', async () => {
    if (!proveedores.length) return alert('Cargá al menos 2 precios para comparar.');
    const out = $('pvAiOutput'); out.style.display = 'block';
    out.textContent = '⏳ Analizando conveniencia de compras entre tus corralones...';
    const lista = proveedores.map(p => `${p.material} | ${p.proveedor} | ${fmtARS(p.precio)}/${p.unidad} | entrega ${p.entrega}d`).join('\n');
    try {
      const reply = await callProxyIA(
        [{ role: 'user', content: `Compará estos precios de mis corralones (${selectedProv || 'Argentina'}) y recomendame cómo conviene dividir la compra (flete vs ahorro, stock y acopio):\n${lista}` }],
        'Sos un jefe de compras de obra argentina. Respondé conciso y práctico.'
      );
      out.textContent = reply;
    } catch (e) {
      out.textContent = '⚠️ ' + e.message;
    }
  });

  // =========================================================================
  // CIFRAS REFERENCE HUB (COSTO m² · UOCRA · UNITARIOS · CAC · API PÚBLICA)
  // =========================================================================
  const CIFRAS = window.CONSTRUCTORIA_CIFRAS;

  function downloadCsvFile(filename, csvText) {
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function switchCifrasSub(subName) {
    document.querySelectorAll('.cifras-pill').forEach(p => {
      const act = p.dataset.sub === subName;
      p.classList.toggle('active', act);
      p.setAttribute('aria-selected', act ? 'true' : 'false');
    });
    document.querySelectorAll('.cifras-subview').forEach(v => {
      v.classList.toggle('active', v.id === 'sub-' + subName);
    });
  }

  function initCifrasHub() {
    if (!CIFRAS) return;

    document.querySelectorAll('.cifras-pill').forEach(btn => {
      btn.addEventListener('click', () => switchCifrasSub(btn.dataset.sub));
    });

    // Export current filtered materials to CSV
    $('appExportMatCsvBtn')?.addEventListener('click', () => {
      const mats = indiceData?.materiales || FALLBACK_INDEX;
      const q = norm($('appSearchMat')?.value || '').trim();
      const terms = q ? q.split(/\s+/).filter(Boolean) : [];
      const cat = $('appCatSel')?.value || '';
      const filtered = mats.filter(m => {
        if (cat && m.categoria !== cat) return false;
        if (terms.length) {
          const hay = norm(m.material + ' ' + m.categoria + ' ' + m.unidad + ' ' + (m.ref_barata || ''));
          if (!terms.every(t => hay.includes(t))) return false;
        }
        return true;
      });
      const csv = CIFRAS.toCSV(filtered, [
        { label: 'ID', key: 'id' },
        { label: 'Rubro', key: 'categoria' },
        { label: 'Artículo', key: 'material' },
        { label: 'Unidad', key: 'unidad' },
        { label: 'Mínimo ARS', key: 'minimo' },
        { label: 'Promedio ARS', key: 'promedio' },
        { label: 'Máximo ARS', key: 'maximo' },
        { label: 'Ref. Más Barata', key: 'ref_barata' }
      ]);
      downloadCsvFile(`ConstructorIA-Materiales-${(selectedProv || 'Nacional').replace(/\s+/g, '_')}.csv`, csv);
    });

    // ---- 1. COSTO m² POR TIPOLOGÍA ----
    const tipSel = $('m2TipologiaSel');
    if (tipSel) {
      tipSel.innerHTML = CIFRAS.TIPOLOGIAS.map(t => `<option value="${t.id}">${t.icono} ${t.nombre} (ref. ${t.m2Ref} m²)</option>`).join('');
      tipSel.addEventListener('change', () => {
        const t = CIFRAS.TIPOLOGIAS.find(x => x.id === tipSel.value);
        if (t && $('m2SupInput')) $('m2SupInput').value = t.m2Ref;
        renderM2Hub();
      });
    }
    ['m2NivelSel', 'm2SupInput', 'm2ParInput', 'm2HonInput'].forEach(id => {
      $(id)?.addEventListener('input', renderM2Hub);
      $(id)?.addEventListener('change', renderM2Hub);
    });

    let lastM2Calc = null;
    function renderM2Hub() {
      if (!tipSel) return;
      const calc = CIFRAS.calculateM2Budget({
        tipologia: tipSel.value,
        nivel: $('m2NivelSel')?.value || 'medio',
        m2: Number($('m2SupInput')?.value || 130),
        provincia: selectedProv || 'Entre Ríos',
        dolarOficial,
        parPct: Number($('m2ParInput')?.value || 0),
        honorariosPct: Number($('m2HonInput')?.value ?? 6)
      });
      lastM2Calc = calc;
      $('m2ProvBadge').textContent = `${calc.provincia} · Dólar ${fmtARS(dolarOficial)}`;
      $('m2TipDesc').textContent = `${calc.tipologia.detalle} · Nivel ${calc.nivel.nombre}: ${calc.nivel.desc}`;
      $('m2KpiArsM2').textContent = fmtARS(calc.arsM2);
      $('m2KpiUsdM2').textContent = `USD ${calc.usdM2.toLocaleString('es-AR')} / m²`;
      $('m2KpiTotal').textContent = fmtARS(calc.totalObraArs);
      $('m2KpiTotalUsd').textContent = `USD ${calc.totalObraUsd.toLocaleString('es-AR')} · Plazo ${calc.tipologia.plazoMeses}`;
      $('m2KpiMatMo').textContent = `${Math.round(calc.tipologia.matShare * 100)}% / ${Math.round(calc.tipologia.moShare * 100)}%`;
      $('m2KpiMatMoSub').textContent = `Mat ${fmtARS(calc.materialesArs)} · MO ${fmtARS(calc.manoObraArs)}`;
      $('m2HonLbl').textContent = `${calc.honorariosPct}%`;
      $('m2KpiGrandTotal').textContent = fmtARS(calc.totalConHonorariosArs);
      $('m2KpiHonVal').textContent = `Hon.: ${fmtARS(calc.honorariosArs)} (USD ${calc.totalConHonorariosUsd.toLocaleString('es-AR')})`;

      $('m2IncBody').innerHTML = calc.incidencias.map(r => `<tr>
        <td><strong>${r.rubro}</strong></td>
        <td><div class="inc-bar-wrap"><span style="width:42px;font-weight:600;">${r.pct.toFixed(1)}%</span><div class="inc-bar"><div class="inc-bar-fill" style="width:${Math.min(100, r.pct * 3.5)}%;"></div></div></div></td>
        <td class="num-col">${fmtARS(r.arsM2)}</td>
        <td class="num-col"><strong>${fmtARS(r.ars)}</strong></td>
        <td class="num-col" style="color:var(--text-secondary);">USD ${r.usd.toLocaleString('es-AR')}</td>
      </tr>`).join('');

      // Quick 8-typology comparison grid
      $('m2CompNivelBadge').textContent = `${calc.nivel.nombre} · ${calc.provincia}`;
      const grid = $('m2CompareGrid');
      if (grid) {
        grid.innerHTML = CIFRAS.TIPOLOGIAS.map(t => {
          const c = CIFRAS.calculateM2Budget({
            tipologia: t.id,
            nivel: calc.nivel.id,
            m2: t.m2Ref,
            provincia: calc.provincia,
            dolarOficial,
            parPct: calc.parPct
          });
          return `<button type="button" class="m2-tip-card${t.id === calc.tipologia.id ? ' active' : ''}" data-tip="${t.id}">
            <small>${t.icono} ${t.plazoMeses} · ref ${t.m2Ref} m²</small>
            <strong>${t.corto}</strong>
            <span class="m2-tip-price">${fmtARS(c.arsM2)} / m²</span>
            <small>USD ${c.usdM2.toLocaleString('es-AR')}/m² · Total ${fmtARS(c.totalObraArs)}</small>
          </button>`;
        }).join('');
        grid.querySelectorAll('.m2-tip-card').forEach(card => {
          card.addEventListener('click', () => {
            tipSel.value = card.dataset.tip;
            const t = CIFRAS.TIPOLOGIAS.find(x => x.id === card.dataset.tip);
            if (t) $('m2SupInput').value = t.m2Ref;
            renderM2Hub();
          });
        });
      }
    }

    $('btnM2ToBudget')?.addEventListener('click', () => {
      if (!lastM2Calc) return;
      const replace = budgetItems.length > 0 && confirm(`¿Reemplazar los ${budgetItems.length} ítems actuales del Presupuestador por los ${lastM2Calc.incidencias.length} rubros de "${lastM2Calc.tipologia.nombre}" (${lastM2Calc.m2} m² · ${lastM2Calc.nivel.nombre})?\n\nCancelar = sumarlos al final.`);
      if (replace) budgetItems = [];
      lastM2Calc.incidencias.forEach(r => {
        budgetItems.push({
          id: 'bi-m2-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
          desc: `${r.rubro} (${lastM2Calc.tipologia.corto} ${lastM2Calc.nivel.nombre} · ${r.pct}%)`,
          cant: lastM2Calc.m2,
          unidad: 'm²',
          precio: r.arsM2
        });
      });
      if ($('bManoObraPct')) $('bManoObraPct').value = 0;
      writeJSON('constructoria_budget_v3', budgetItems);
      renderBudget();
      switchTab('presupuesto');
      alert(`✅ Se cargaron ${lastM2Calc.incidencias.length} rubros (Costo Directo Mat+MO) en el Presupuestador.\nDejamos Mano de Obra extra en 0% para no duplicar.`);
    });

    $('btnM2ExportCsv')?.addEventListener('click', () => {
      if (!lastM2Calc) return;
      const csv = CIFRAS.toCSV(lastM2Calc.incidencias, [
        { label: 'Rubro', key: 'rubro' },
        { label: 'Incidencia %', key: 'pct' },
        { label: 'ARS por m2', key: 'arsM2' },
        { label: `Subtotal ARS (${lastM2Calc.m2} m2)`, key: 'ars' },
        { label: 'Subtotal USD', key: 'usd' }
      ]);
      downloadCsvFile(`ConstructorIA-m2-${lastM2Calc.tipologia.id}-${lastM2Calc.m2}m2.csv`, csv);
    });

    // ---- 2. UOCRA & 32 COSTOS UNITARIOS ----
    const unitRubroSel = $('unitRubroSel');
    if (unitRubroSel) {
      const rubros = [...new Set(CIFRAS.COSTOS_UNITARIOS.map(c => c.rubro))];
      unitRubroSel.innerHTML = `<option value="">Todos los rubros (${CIFRAS.COSTOS_UNITARIOS.length} tareas)</option>` +
        rubros.map(r => `<option value="${r}">${r}</option>`).join('');
    }
    $('uocraZonaSel')?.addEventListener('change', renderUocraAndUnit);
    $('unitSearch')?.addEventListener('input', renderUocraAndUnit);
    $('unitRubroSel')?.addEventListener('change', renderUocraAndUnit);

    function renderUocraAndUnit() {
      const zona = $('uocraZonaSel')?.value || 'A';
      const uData = CIFRAS.getUocraTable(zona, dolarOficial);
      if ($('uocraTableBody')) {
        $('uocraTableBody').innerHTML = uData.escalas.map(u => `<tr>
          <td><strong>${u.categoria}</strong><br><span style="font-size:11px;color:var(--text-muted);">${u.codigo} · ${u.nota}</span></td>
          <td class="num-col">${fmtARS(u.horaBasica)}</td>
          <td class="num-col">${fmtARS(u.horaConPres)}</td>
          <td class="num-col"><strong>${fmtARS(u.jornal8h)}</strong></td>
          <td class="num-col" style="color:var(--brand-bright);font-weight:700;">${fmtARS(u.costoEmpresaJornal)}</td>
          <td class="num-col"><button type="button" class="icon-btn add-uocra-btn" data-cat="${u.categoria}" data-val="${u.costoEmpresaJornal}" style="height:30px;padding:0 10px;font-size:12px;">+ Jornal</button></td>
        </tr>`).join('');
        $('uocraTableBody').querySelectorAll('.add-uocra-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            addBudgetItem(`Mano de obra UOCRA ${btn.dataset.cat} (Jornal 8h c/cargas Zona ${zona})`, 1, 'jornal', Number(btn.dataset.val));
            btn.textContent = '✓ Sumado';
            setTimeout(() => { btn.textContent = '+ Jornal'; }, 1100);
          });
        });
      }

      if ($('unitProvBadge')) $('unitProvBadge').textContent = selectedProv || 'Nacional';
      const units = CIFRAS.getUnitCosts(selectedProv || 'Entre Ríos', dolarOficial);
      const q = norm($('unitSearch')?.value || '').trim();
      const rSel = $('unitRubroSel')?.value || '';
      const filtered = units.filter(c => {
        if (rSel && c.rubro !== rSel) return false;
        if (q && !norm(c.tarea + ' ' + c.rubro + ' ' + c.unidad).includes(q)) return false;
        return true;
      });
      if ($('unitTableBody')) {
        $('unitTableBody').innerHTML = filtered.map(c => `<tr>
          <td><strong>${c.tarea}</strong><br><span style="font-size:11px;color:var(--text-muted);">${c.rubro}</span></td>
          <td style="color:var(--text-muted);">${c.unidad}</td>
          <td class="num-col">${fmtARS(c.matArs)}</td>
          <td class="num-col">${fmtARS(c.moArs)}</td>
          <td class="num-col"><strong>${fmtARS(c.totalArs)}</strong></td>
          <td style="font-size:11.5px;color:var(--text-muted);">${c.rend}</td>
          <td class="num-col"><button type="button" class="icon-btn add-unit-btn" data-id="${c.id}" style="height:30px;padding:0 10px;font-size:12px;">+ Presup.</button></td>
        </tr>`).join('') || '<tr><td colspan="7" style="text-align:center;padding:18px;color:var(--text-muted);">Sin tareas unitarias para ese filtro.</td></tr>';
        $('unitTableBody').querySelectorAll('.add-unit-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const item = units.find(x => x.id === btn.dataset.id);
            if (!item) return;
            addBudgetItem(`${item.tarea} (Mat + MO)`, 10, item.unidad, item.totalArs);
            btn.textContent = '✓ Sumado';
            setTimeout(() => { btn.textContent = '+ Presup.'; }, 1100);
          });
        });
      }
    }

    $('btnExportUocraCsv')?.addEventListener('click', () => {
      const zona = $('uocraZonaSel')?.value || 'A';
      const uData = CIFRAS.getUocraTable(zona, dolarOficial);
      const csv = CIFRAS.toCSV(uData.escalas, [
        { label: 'Categoría', key: 'categoria' },
        { label: 'Código', key: 'codigo' },
        { label: 'Hora Básica ARS', key: 'horaBasica' },
        { label: 'Hora c/Presentismo ARS', key: 'horaConPres' },
        { label: 'Jornal 8h ARS', key: 'jornal8h' },
        { label: 'Costo Empresa Jornal ARS', key: 'costoEmpresaJornal' }
      ]);
      downloadCsvFile(`ConstructorIA-UOCRA-Zona-${zona}.csv`, csv);
    });

    $('btnExportUnitCsv')?.addEventListener('click', () => {
      const units = CIFRAS.getUnitCosts(selectedProv || 'Entre Ríos', dolarOficial);
      const csv = CIFRAS.toCSV(units, [
        { label: 'Rubro', key: 'rubro' },
        { label: 'Tarea', key: 'tarea' },
        { label: 'Unidad', key: 'unidad' },
        { label: 'Materiales ARS', key: 'matArs' },
        { label: 'Mano de Obra ARS', key: 'moArs' },
        { label: 'Total Directo ARS', key: 'totalArs' },
        { label: 'Rendimiento', key: 'rend' }
      ]);
      downloadCsvFile(`ConstructorIA-Costos-Unitarios-${(selectedProv || 'Nacional').replace(/\s+/g, '_')}.csv`, csv);
    });

    // ---- 3. ÍNDICE CAC & REDETERMINACIÓN ----
    const selDesde = $('cacMesDesde'), selHasta = $('cacMesHasta');
    if (selDesde && selHasta) {
      const opts = CIFRAS.SERIE_CAC.map(s => `<option value="${s.mes}">${s.label} (Gral: ${s.general.toLocaleString('es-AR')})</option>`).join('');
      selDesde.innerHTML = opts;
      selHasta.innerHTML = opts;
      selDesde.value = CIFRAS.SERIE_CAC[Math.max(0, CIFRAS.SERIE_CAC.length - 7)].mes;
      selHasta.value = CIFRAS.SERIE_CAC[CIFRAS.SERIE_CAC.length - 1].mes;
    }
    ['cacMontoInput', 'cacMesDesde', 'cacMesHasta', 'cacTipoSel'].forEach(id => {
      $(id)?.addEventListener('input', renderCacHub);
      $(id)?.addEventListener('change', renderCacHub);
    });

    function renderCacHub() {
      if (!selDesde || !selHasta) return;
      const res = CIFRAS.calculateRedeterminacion({
        monto: Number($('cacMontoInput')?.value || 0),
        mesDesde: selDesde.value,
        mesHasta: selHasta.value,
        indice: $('cacTipoSel')?.value || 'general'
      });
      $('cacResCoef').textContent = `× ${res.coeficiente.toFixed(4)}`;
      $('cacResVar').textContent = `Variación acumulada: ${res.variacionPct >= 0 ? '+' : ''}${res.variacionPct.toFixed(2)}%`;
      $('cacResTotal').textContent = fmtARS(res.montoActualizado);
      $('cacResDiff').textContent = `Diferencia: ${res.diferencia >= 0 ? '+' : ''}${fmtARS(res.diferencia)} (≈ USD ${Math.round(res.montoActualizado / dolarOficial).toLocaleString('es-AR')})`;

      if ($('cacSerieBody')) {
        $('cacSerieBody').innerHTML = [...CIFRAS.SERIE_CAC].reverse().map(s => `<tr>
          <td><strong>${s.label}</strong></td>
          <td class="num-col"><strong>${s.general.toLocaleString('es-AR')}</strong></td>
          <td class="num-col">${s.materiales.toLocaleString('es-AR')}</td>
          <td class="num-col">${s.mano_obra.toLocaleString('es-AR')}</td>
          <td class="num-col" style="color:var(--ok);">+${s.var_mes_pct.toFixed(1)}%</td>
        </tr>`).join('');
      }
    }

    $('btnExportCacCsv')?.addEventListener('click', () => {
      const csv = CIFRAS.toCSV(CIFRAS.SERIE_CAC, [
        { label: 'Mes', key: 'mes' },
        { label: 'Período', key: 'label' },
        { label: 'CAC General', key: 'general' },
        { label: 'CAC Materiales', key: 'materiales' },
        { label: 'CAC Mano de Obra', key: 'mano_obra' },
        { label: 'Variación Mensual %', key: 'var_mes_pct' }
      ]);
      downloadCsvFile('ConstructorIA-Serie-Indice-CAC.csv', csv);
    });

    // ---- 4. API PÚBLICA DE REFERENCIA ----
    function buildCurrentApiUrl() {
      const rec = $('apiRecursoSel')?.value || 'resumen';
      const q = ($('apiQueryInput')?.value || '').trim();
      const fmt = $('apiFormatSel')?.value || 'json';
      const params = { provincia: selectedProv || 'Entre Ríos' };
      if (fmt === 'csv') params.formato = 'csv';
      if (q) {
        if (rec === 'm2') params.tipologia = q;
        else params.q = q;
      }
      const appName = ($('apiAppInput')?.value || '').trim();
      if (appName) params.app = appName;
      return CIFRAS.buildApiUrl(rec, params);
    }

    function updateApiSnippets() {
      const url = buildCurrentApiUrl();
      const csvUrl = url.includes('formato=csv') ? url : url + '&formato=csv';
      if ($('apiLiveUrlText')) $('apiLiveUrlText').textContent = url;
      if ($('btnApiOpenRaw')) $('btnApiOpenRaw').href = url;
      if ($('apiSheetsSnippet')) $('apiSheetsSnippet').textContent = `=IMPORTDATA("${csvUrl}")`;
      if ($('apiJsSnippet')) {
        $('apiJsSnippet').textContent = `const res = await fetch("${url.replace('&formato=csv', '')}");\nconst data = await res.json();\nconsole.log(data.licencia_y_atribucion, data);`;
      }
    }

    ['apiRecursoSel', 'apiQueryInput', 'apiFormatSel', 'apiAppInput'].forEach(id => {
      $(id)?.addEventListener('input', updateApiSnippets);
      $(id)?.addEventListener('change', updateApiSnippets);
    });

    $('btnApiCopyUrl')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(buildCurrentApiUrl()).catch(() => {});
      $('btnApiCopyUrl').textContent = '✓ Copiada';
      setTimeout(() => { $('btnApiCopyUrl').textContent = 'Copiar URL'; }, 1200);
    });

    $('btnApiCopySheets')?.addEventListener('click', () => {
      const txt = $('apiSheetsSnippet')?.textContent || '';
      navigator.clipboard?.writeText(txt).catch(() => {});
      $('btnApiCopySheets').textContent = '✓ Fórmula copiada';
      setTimeout(() => { $('btnApiCopySheets').textContent = 'Copiar fórmula Google Sheets'; }, 1300);
    });

    $('btnApiCopyBadge')?.addEventListener('click', () => {
      const txt = $('apiBadgeSnippet')?.textContent || '';
      navigator.clipboard?.writeText(txt).catch(() => {});
      $('btnApiCopyBadge').textContent = '✓ HTML de atribución copiado';
      setTimeout(() => { $('btnApiCopyBadge').textContent = 'Copiar HTML de atribución'; }, 1400);
    });

    $('btnApiTestLive')?.addEventListener('click', async () => {
      const url = buildCurrentApiUrl();
      const out = $('apiLiveOutput');
      out.textContent = `⏳ Consultando en vivo ${url} ...`;
      try {
        const r = await fetch(url);
        const text = await r.text();
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        try {
          const parsed = JSON.parse(text);
          out.textContent = JSON.stringify(parsed, null, 2).slice(0, 8000);
        } catch {
          out.textContent = text.slice(0, 8000);
        }
      } catch (e) {
        out.textContent = `⚠️ Error consultando la API (${e.message}). Verificá tu conexión o probá abrir la URL directa.`;
      }
    });

    onCifrasSync = () => {
      renderM2Hub();
      renderUocraAndUnit();
      renderCacHub();
      updateApiSnippets();
    };
    onCifrasSync();
  }

  // =========================================================================
  // BOOTSTRAP & URL DEEP LINKS (?add=<matId> · ?checkout=trimestral · #tab)
  // =========================================================================
  initProvSelect();
  renderMacroUI();
  renderIndexUI();
  initCifrasHub();
  syncBrandInputs();
  renderBudget();
  renderObras();
  renderCmFields();
  renderProveedores();
  updateAccountBadge();
  refreshPrecios();

  const params = new URLSearchParams(window.location.search);
  const addId = params.get('add');
  if (addId) {
    const m = (indiceData?.materiales || FALLBACK_INDEX).find(x => x.id === addId);
    if (m) addBudgetItem(m.material, 10, m.unidad, m.promedio);
  }
  if (params.get('import') === 'landing') {
    try {
      const raw = localStorage.getItem('constructoria_landing_handoff_v1');
      if (raw) {
        const payload = JSON.parse(raw);
        if (payload && Array.isArray(payload.items) && payload.items.length) {
          const provEl = $('appProvSel');
          if (payload.provincia && provEl) {
            const targetProv = payload.provincia === 'Promedio Nacional' ? '' : payload.provincia;
            const opt = Array.from(provEl.options).find(o => o.value === targetProv);
            if (opt) {
              provEl.value = targetProv;
              selectedProv = targetProv;
              try { localStorage.setItem('constructoria_prov_v3', targetProv); } catch (_) {}
            }
          }
          const isDefaultOnly = budgetItems.length > 0 && budgetItems.every(it => ['bi-1', 'bi-2', 'bi-3'].includes(it.id));
          if (isDefaultOnly) budgetItems = [];
          payload.items.forEach((it, idx) => {
            budgetItems.push({
              id: 'bi-imp-' + Date.now() + '-' + idx,
              desc: String(it.desc || 'Material').slice(0, 140),
              cant: Math.max(0.1, Number(it.cant) || 1),
              unidad: String(it.unidad || 'u').slice(0, 24),
              precio: Math.round(Number(it.precio) || 0)
            });
          });
          writeJSON('constructoria_budget_v3', budgetItems);
          renderBudget();
          localStorage.removeItem('constructoria_landing_handoff_v1');
          const safeSrc = String(payload.source || 'Portada').replace(/[<>&"]/g, '');
          const safeProv = String(payload.provincia || 'Argentina').replace(/[<>&"]/g, '');
          const banner = document.createElement('div');
          banner.style.cssText = 'margin-bottom:14px;padding:12px 15px;border-radius:12px;border:1px solid rgba(52,211,153,0.45);background:rgba(52,211,153,0.12);color:var(--ok);font-size:13px;font-weight:600;display:flex;justify-content:space-between;align-items:center;gap:10px;';
          banner.innerHTML = `<span>✓ Importamos ${payload.items.length} ítems desde "${safeSrc}" (${safeProv}). Ajustá cantidades, mano de obra y descargá tu PDF con logo.</span><button type="button" style="background:transparent;border:0;color:inherit;font-size:16px;cursor:pointer;line-height:1;" aria-label="Cerrar aviso">✕</button>`;
          banner.querySelector('button').addEventListener('click', () => banner.remove());
          const pPanel = $('panel-presupuesto');
          if (pPanel && pPanel.firstElementChild) pPanel.insertBefore(banner, pPanel.firstElementChild.nextSibling);
        }
      }
    } catch (_) {}
  }
  const hashTab = (window.location.hash || '').replace('#', '');
  if (hashTab.startsWith('precios-')) {
    switchTab('precios');
    const sub = hashTab.replace('precios-', '');
    if (['materiales', 'm2', 'uocra', 'cac', 'api'].includes(sub)) switchCifrasSub(sub);
  } else if (['precios', 'planos', 'presupuesto', 'obras', 'computos', 'proveedores'].includes(hashTab)) {
    switchTab(hashTab);
  }
  if (params.get('checkout')) {
    setTimeout(openModal, 450);
  }
})();
