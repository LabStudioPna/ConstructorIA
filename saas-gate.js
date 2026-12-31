/* ==========================================================================
   LABStudio Unified 5-Day Free Trial + Mercado Pago Paywall Gate (FiscoIA Standard)
   - Forces Google 1-click sign-in or Personal Key (FIA-...) on first open
   - Founders (fundador/admin) & active paid plans enter directly with 0 banners
   - Active 5-day trial: full app access + compact top bar with Mercado Pago CTA
   - Expired trial (Day 6+): clean paywall blocking app with direct MP checkout
   - Offline-friendly: honors valid cached session when network is unavailable
   ========================================================================== */
(function () {
  'use strict';

  const CFG = {"name": "ConstructorIA", "icon": "./icon-192.png", "storageKey": "constructoria_session_v3", "authUrl": "https://vps-6064485-x.dattaweb.com/webhook/constructoria-auth", "estadoUrl": "https://vps-6064485-x.dattaweb.com/webhook/constructoria-estado", "checkoutUrl": "https://vps-6064485-x.dattaweb.com/webhook/constructoria-crear-pago", "plan1Label": "USD 55/mes", "plan2Key": "trimestral", "plan2Label": "Pack Trimestral 3 meses (USD 149)"};
  const GOOGLE_CLIENT_ID = '770326349307-rv1uf77479oc8ejrsh3hmhkieqgous2o.apps.googleusercontent.com';

  // Detect installed PWA mode immediately and mark <html>
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches
    || window.matchMedia('(display-mode: window-controls-overlay)').matches
    || window.navigator.standalone === true;
  if (isStandalone) {
    document.documentElement.classList.add('lab-is-standalone');
  }

  function readSession() {
    try {
      const raw = localStorage.getItem(CFG.storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  }

  function saveSession(s) {
    try {
      if (s) localStorage.setItem(CFG.storageKey, JSON.stringify(s));
      else localStorage.removeItem(CFG.storageKey);
    } catch (_) {}
  }

  function injectStyles() {
    if (document.getElementById('lab-gate-styles')) return;
    const st = document.createElement('style');
    st.id = 'lab-gate-styles';
    st.textContent = `
      .lab-is-standalone [data-install-pwa],
      .lab-is-standalone [data-pwa-install],
      .lab-is-standalone #appInstallPwaBtn,
      .lab-is-standalone #installPwaBtn,
      .lab-is-standalone #landingInstallPwaBtn { display: none !important; }

      .lab-mp-btn {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 7px !important;
        background: linear-gradient(135deg, #009EE3, #007EB5) !important;
        color: #FFFFFF !important;
        border: 2px solid #FFE600 !important;
        border-radius: 11px !important;
        font-weight: 800 !important;
        font-size: 13.5px !important;
        padding: 10px 16px !important;
        cursor: pointer !important;
        text-decoration: none !important;
        box-shadow: 0 4px 14px rgba(0, 158, 227, 0.34) !important;
        transition: transform 0.14s ease, filter 0.14s ease !important;
        font-family: Inter, system-ui, sans-serif !important;
      }
      .lab-mp-btn:hover { filter: brightness(1.07); transform: translateY(-1px); }
      .lab-mp-btn:active { transform: scale(0.98); }

      #labSaasGate {
        position: fixed;
        inset: 0;
        z-index: 9999;
        background: rgba(15, 23, 42, 0.84);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        font-family: Inter, system-ui, -apple-system, sans-serif;
      }
      #labSaasGate.open { display: flex; }
      .lab-gate-card {
        width: 100%;
        max-width: 430px;
        background: #FFFFFF;
        color: #0F172A;
        border-radius: 20px;
        padding: 26px 22px;
        border: 1px solid #CBD5E1;
        box-shadow: 0 28px 70px rgba(0, 0, 0, 0.45);
        text-align: center;
        max-height: 94vh;
        overflow-y: auto;
      }
      .lab-gate-logo { width: 58px; height: 58px; border-radius: 14px; margin: 0 auto 10px; display: block; box-shadow: 0 6px 18px rgba(0,0,0,0.14); }
      .lab-gate-pill {
        display: inline-block;
        padding: 4px 11px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 800;
        background: #ECFDF5;
        color: #047857;
        border: 1px solid #A7F3D0;
        margin-bottom: 10px;
      }
      .lab-gate-pill.expired { background: #FEF2F2; color: #B91C1C; border-color: #FECACA; }
      .lab-gate-card h2 { font-size: 21px; font-weight: 800; margin: 0 0 6px; color: #0F172A; letter-spacing: -0.02em; }
      .lab-gate-card p { font-size: 13.5px; color: #475569; margin: 0 0 16px; line-height: 1.5; }
      .lab-gate-gsi { display: flex; justify-content: center; margin: 12px 0; min-height: 44px; }
      .lab-gate-divider { display: flex; align-items: center; gap: 10px; margin: 14px 0; color: #94A3B8; font-size: 12px; }
      .lab-gate-divider::before, .lab-gate-divider::after { content: ''; flex: 1; height: 1px; background: #E2E8F0; }
      .lab-gate-input {
        width: 100%;
        padding: 11px 13px;
        border-radius: 10px;
        border: 1.5px solid #CBD5E1;
        background: #F8FAFC;
        color: #0F172A;
        font-size: 14px;
        margin-bottom: 9px;
        outline: none;
        box-sizing: border-box;
      }
      .lab-gate-input:focus { border-color: #009EE3; background: #FFFFFF; }
      .lab-gate-sec-btn {
        width: 100%;
        padding: 11px 14px;
        border-radius: 10px;
        border: 1.5px solid #CBD5E1;
        background: #F1F5F9;
        color: #0F172A;
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .lab-gate-sec-btn:hover { background: #E2E8F0; }
      .lab-gate-msg { font-size: 12.5px; margin-top: 10px; min-height: 18px; color: #0369A1; font-weight: 600; }
      .lab-gate-msg.err { color: #DC2626; }
      .lab-gate-plans { display: grid; gap: 10px; margin: 14px 0; }
      .lab-gate-foot { margin-top: 14px; font-size: 11.5px; color: #64748B; }
      .lab-gate-foot a { color: #0369A1; text-decoration: underline; }

      /* Trial slim banner */
      #labTrialStrip {
        display: none;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        padding: 8px 14px;
        background: #EFF6FF;
        border-bottom: 1px solid #BFDBFE;
        color: #1E3A8A;
        font-size: 12.5px;
        font-weight: 600;
        font-family: Inter, system-ui, sans-serif;
      }
      #labTrialStrip.show { display: flex; }
      #labTrialStrip .lab-mp-btn { padding: 6px 12px !important; font-size: 12px !important; border-width: 1.5px !important; }

      /* Pay modal */
      #labPayModal {
        position: fixed;
        inset: 0;
        z-index: 10020;
        background: rgba(15, 23, 42, 0.78);
        backdrop-filter: blur(8px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        font-family: Inter, system-ui, sans-serif;
      }
      #labPayModal.open { display: flex; }
    `;
    document.head.appendChild(st);
  }

  function ensureUI() {
    injectStyles();
    if (!document.getElementById('labSaasGate')) {
      const gate = document.createElement('div');
      gate.id = 'labSaasGate';
      const SVG_SPARK = '<svg style="width:14px;height:14px;stroke:currentColor;stroke-width:1.9;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;" viewBox="0 0 24 24"><path d="M12 3l1.8 4.8L18.6 9.6l-4.8 1.8L12 16.2l-1.8-4.8L5.4 9.6l4.8-1.8L12 3z" fill="currentColor" fill-opacity="0.22"/></svg>';
      const SVG_CARD = '<svg style="width:14px;height:14px;stroke:currentColor;stroke-width:1.9;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2" fill="currentColor" fill-opacity="0.18"/><line x1="2" y1="10" x2="22" y2="10"/></svg>';
      const SVG_STAR = '<svg style="width:14px;height:14px;stroke:currentColor;stroke-width:1.9;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="currentColor" fill-opacity="0.22"/></svg>';
      const SVG_REFRESH = '<svg style="width:14px;height:14px;stroke:currentColor;stroke-width:1.9;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>';
      const SVG_LOCK = '<svg style="width:13px;height:13px;stroke:currentColor;stroke-width:1.9;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;" viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2" fill="currentColor" fill-opacity="0.18"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
      gate.innerHTML = `
        <div class="lab-gate-card">
          <img class="lab-gate-logo" src="${CFG.icon}" alt="${CFG.name}">
          <div id="labGatePill" class="lab-gate-pill" style="display:inline-flex;align-items:center;gap:6px;">${SVG_SPARK}<span>5 días gratis · Acceso completo sin tarjeta</span></div>
          <h2 id="labGateTitle">Ingresá a ${CFG.name}</h2>
          <p id="labGateDesc">Iniciá sesión en 1 clic con tu cuenta de Google para activar tu prueba gratuita de 5 días. Al día 6 elegís si activás tu plan con Mercado Pago.</p>

          <div id="labGateLoginBlock">
            <div id="labGateGsiWrap" class="lab-gate-gsi"></div>
            <div class="lab-gate-divider">o ingresá con tu clave personal</div>
            <input id="labGateEmail" class="lab-gate-input" type="email" placeholder="Tu email (ej: estudio@gmail.com)">
            <input id="labGateCode" class="lab-gate-input" type="text" placeholder="Clave personal (FIA-XXXX-...)">
            <button id="labGateKeyBtn" type="button" class="lab-gate-sec-btn">Entrar con mi Clave</button>
          </div>

          <div id="labGatePayBlock" style="display:none;">
            <div class="lab-gate-plans">
              <button type="button" class="lab-mp-btn" data-mp-plan="mensual" style="width:100%;display:inline-flex;align-items:center;justify-content:center;gap:6px;">
                ${SVG_CARD}Pagar Plan Mensual (${CFG.plan1Label}) · Mercado Pago
              </button>
              <button type="button" class="lab-mp-btn" data-mp-plan="${CFG.plan2Key}" style="width:100%;display:inline-flex;align-items:center;justify-content:center;gap:6px;">
                ${SVG_STAR}Pagar ${CFG.plan2Label} · Mercado Pago
              </button>
            </div>
            <button id="labGateRecheckBtn" type="button" class="lab-gate-sec-btn" style="margin-bottom:8px;display:inline-flex;align-items:center;justify-content:center;gap:6px;">${SVG_REFRESH}Ya pagué — Verificar mi acceso</button>
            <button id="labGateSwitchBtn" type="button" class="lab-gate-sec-btn" style="background:transparent;">Cambiar cuenta / ingresar otra clave</button>
          </div>

          <div id="labGateMsg" class="lab-gate-msg"></div>
          <div class="lab-gate-foot" style="display:inline-flex;align-items:center;justify-content:center;gap:5px;width:100%;">
            ${SVG_LOCK}<span>Arquitectura Cero-Logs · <a href="index.html">Volver a la web</a></span>
          </div>
        </div>
      `;
      document.body.appendChild(gate);
    }

    if (!document.getElementById('labPayModal')) {
      const SVG_CARD = '<svg style="width:14px;height:14px;stroke:currentColor;stroke-width:1.9;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2" fill="currentColor" fill-opacity="0.18"/><line x1="2" y1="10" x2="22" y2="10"/></svg>';
      const SVG_STAR = '<svg style="width:14px;height:14px;stroke:currentColor;stroke-width:1.9;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="currentColor" fill-opacity="0.22"/></svg>';
      const pm = document.createElement('div');
      pm.id = 'labPayModal';
      pm.innerHTML = `
        <div class="lab-gate-card" style="position:relative;">
          <button id="labPayClose" type="button" style="position:absolute;top:12px;right:12px;width:32px;height:32px;border-radius:8px;border:1px solid #CBD5E1;background:#F8FAFC;cursor:pointer;font-size:15px;">✕</button>
          <img class="lab-gate-logo" src="${CFG.icon}" alt="${CFG.name}">
          <div class="lab-gate-pill" style="background:#E0F2FE;color:#0369A1;border-color:#7DD3FC;display:inline-flex;align-items:center;gap:6px;">${SVG_CARD}Checkout oficial Mercado Pago</div>
          <h2>Activá ${CFG.name} Pro</h2>
          <p>Pagás en pesos al dólar oficial del día con tarjeta, transferencia o dinero en cuenta de Mercado Pago. Activación automática al instante.</p>
          <div class="lab-gate-plans">
            <button type="button" class="lab-mp-btn" data-mp-plan="mensual" style="width:100%;display:inline-flex;align-items:center;justify-content:center;gap:6px;">
              ${SVG_CARD}Plan Mensual (${CFG.plan1Label}) · Mercado Pago
            </button>
            <button type="button" class="lab-mp-btn" data-mp-plan="${CFG.plan2Key}" style="width:100%;display:inline-flex;align-items:center;justify-content:center;gap:6px;">
              ${SVG_STAR}${CFG.plan2Label} · Mercado Pago
            </button>
          </div>
          <div id="labPayMsg" class="lab-gate-msg"></div>
        </div>
      `;
      document.body.appendChild(pm);
      pm.addEventListener('click', (e) => {
        if (e.target === pm || e.target.id === 'labPayClose') pm.classList.remove('open');
      });
    }

    if (!document.getElementById('labTrialStrip')) {
      const SVG_CARD = '<svg style="width:14px;height:14px;stroke:currentColor;stroke-width:1.9;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2" fill="currentColor" fill-opacity="0.18"/><line x1="2" y1="10" x2="22" y2="10"/></svg>';
      const SVG_CLOCK = '<svg style="width:14px;height:14px;stroke:currentColor;stroke-width:1.9;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.16"/><polyline points="12 7 12 12 15 15"/></svg>';
      const strip = document.createElement('div');
      strip.id = 'labTrialStrip';
      strip.innerHTML = `
        <span id="labTrialText" style="display:inline-flex;align-items:center;gap:6px;">${SVG_CLOCK}<span>Prueba gratuita activa</span></span>
        <button type="button" class="lab-mp-btn" id="labTrialPayBtn" style="display:inline-flex;align-items:center;gap:6px;">${SVG_CARD}Activar Plan · Mercado Pago</button>
      `;
      const anchor = document.querySelector('.tab-rail, .lab-nav-wrap, .app-nav, .app-topbar');
      if (anchor && anchor.parentNode) {
        anchor.parentNode.insertBefore(strip, anchor.nextSibling);
      } else {
        document.body.insertBefore(strip, document.body.firstChild);
      }
      document.getElementById('labTrialPayBtn').addEventListener('click', () => {
        document.getElementById('labPayModal').classList.add('open');
      });
    }
  }

  function setMsg(id, txt, isErr) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = txt || '';
    el.className = 'lab-gate-msg' + (isErr ? ' err' : '');
  }

  function openGate(mode, detailMsg) {
    ensureUI();
    const gate = document.getElementById('labSaasGate');
    const pill = document.getElementById('labGatePill');
    const title = document.getElementById('labGateTitle');
    const desc = document.getElementById('labGateDesc');
    const loginBlk = document.getElementById('labGateLoginBlock');
    const payBlk = document.getElementById('labGatePayBlock');

    if (mode === 'expired') {
      pill.innerHTML = '<svg style="width:13px;height:13px;stroke:currentColor;stroke-width:1.9;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;" viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2" fill="currentColor" fill-opacity="0.18"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span>Prueba gratuita de 5 días finalizada</span>';
      pill.className = 'lab-gate-pill expired';
      title.textContent = `Activá tu plan de ${CFG.name}`;
      desc.textContent = detailMsg || 'Tu período de prueba de 5 días terminó. Elegí tu plan y pagá seguro con Mercado Pago para seguir usando todas las herramientas.';
      loginBlk.style.display = 'none';
      payBlk.style.display = 'block';
    } else {
      pill.innerHTML = '<svg style="width:14px;height:14px;stroke:currentColor;stroke-width:1.9;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;" viewBox="0 0 24 24"><path d="M12 3l1.8 4.8L18.6 9.6l-4.8 1.8L12 16.2l-1.8-4.8L5.4 9.6l4.8-1.8L12 3z" fill="currentColor" fill-opacity="0.22"/></svg><span>5 días gratis · Acceso completo sin tarjeta</span>';
      pill.className = 'lab-gate-pill';
      title.textContent = `Ingresá a ${CFG.name}`;
      desc.textContent = 'Iniciá sesión en 1 clic con Google para activar tu prueba gratuita de 5 días (mismas funciones que el plan pago).';
      loginBlk.style.display = 'block';
      payBlk.style.display = 'none';
      renderGoogleButton();
    }
    gate.classList.add('open');
  }

  function closeGate() {
    const g = document.getElementById('labSaasGate');
    if (g) g.classList.remove('open');
  }

  function updateAppBadges(s) {
    const plan = String(s.plan || 'trial').toLowerCase();
    const isFounder = plan === 'fundador' || plan === 'admin';
    const isPaid = ['mensual', 'trimestral', 'anual', 'campana', 'pro', 'estudio', 'multi'].includes(plan);
    const strip = document.getElementById('labTrialStrip');

    // Update topbar account pill if present (CampoIA / ConstructorIA)
    const lbl = document.getElementById('accountBtnLabel');
    if (lbl) {
      if (isFounder) lbl.textContent = '★ Fundador';
      else if (isPaid) lbl.textContent = `✓ ${plan.toUpperCase()}`;
      else lbl.textContent = `Trial (${s.diasRestantes ?? 5}d)`;
    }

    if (strip) {
      if (!isFounder && !isPaid) {
        const d = s.diasRestantes != null ? s.diasRestantes : 5;
        document.getElementById('labTrialText').innerHTML = `<svg style="width:14px;height:14px;stroke:currentColor;stroke-width:1.9;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.16"/><polyline points="12 7 12 12 15 15"/></svg><span>Prueba gratuita: te quedan ${d} día${d === 1 ? '' : 's'} de acceso completo</span>`;
        strip.classList.add('show');
      } else {
        strip.classList.remove('show');
      }
    }
  }

  async function verifyAccess(s) {
    if (!s || !s.email || !s.codigoAcceso) {
      openGate('login');
      return;
    }
    try {
      const r = await fetch(CFG.estadoUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: s.email, clave: s.codigoAcceso, codigoAcceso: s.codigoAcceso })
      });
      const d = await r.json();
      const merged = {
        ...s,
        plan: d.plan || s.plan || 'trial',
        acceso: d.acceso !== false && d.habilitado !== false,
        diasRestantes: d.diasRestantes ?? s.diasRestantes,
        limiteMensual: d.limiteMensual ?? s.limiteMensual,
        usadasMesActual: d.usadasMesActual ?? s.usadasMesActual
      };
      saveSession(merged);
      if (merged.acceso) {
        closeGate();
        updateAppBadges(merged);
      } else {
        openGate('expired', d.mensaje || 'Tu prueba gratuita de 5 días finalizó.');
      }
    } catch (_) {
      // Offline grace: if already had valid session locally, let user work offline
      if (s.acceso !== false) {
        closeGate();
        updateAppBadges(s);
      } else {
        openGate('expired');
      }
    }
  }

  async function handleGoogleCredential(response) {
    setMsg('labGateMsg', 'Verificando cuenta con Google...');
    try {
      const r = await fetch(CFG.authUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: response.credential, id_token: response.credential })
      });
      const d = await r.json();
      const email = d.email || d.usuario?.email || '';
      const code = d.codigoAcceso || d.clave || d.usuario?.codigoAcceso || '';
      if (!email || !code) throw new Error(d.error || d.mensaje || 'No se pudo validar tu cuenta.');
      const sess = {
        email,
        nombre: d.nombre || d.usuario?.nombre || '',
        codigoAcceso: code,
        plan: d.plan || d.usuario?.plan || 'trial',
        acceso: d.acceso !== false && d.habilitado !== false,
        diasRestantes: d.diasRestantes ?? 5
      };
      saveSession(sess);
      if (sess.acceso) {
        closeGate();
        updateAppBadges(sess);
      } else {
        openGate('expired', d.mensaje);
      }
    } catch (e) {
      setMsg('labGateMsg', e.message || 'Error al ingresar con Google.', true);
    }
  }

  function renderGoogleButton() {
    const wrap = document.getElementById('labGateGsiWrap');
    if (!wrap) return;
    if (window.google && window.google.accounts && window.google.accounts.id) {
      wrap.innerHTML = '';
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredential
      });
      window.google.accounts.id.renderButton(wrap, {
        theme: 'outline',
        size: 'large',
        width: 300,
        text: 'continue_with',
        shape: 'pill',
        locale: 'es'
      });
    } else {
      setTimeout(renderGoogleButton, 400);
    }
  }

  async function startMercadoPagoCheckout(planKey, msgId) {
    const s = readSession() || {};
    const email = s.email || (document.getElementById('labGateEmail')?.value || '').trim();
    if (!email || !email.includes('@')) {
      setMsg(msgId, 'Ingresá primero con tu cuenta de Google o escribí tu email.', true);
      return;
    }
    setMsg(msgId, 'Generando link de pago en Mercado Pago al dólar oficial de hoy...');
    try {
      const r = await fetch(CFG.checkoutUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          nombre: s.nombre || email.split('@')[0],
          plan: planKey,
          returnUrl: window.location.origin + window.location.pathname
        })
      });
      const d = await r.json();
      const url = d.init_point || d.checkoutUrl || d.url || d.linkPago;
      if (!url) throw new Error(d.error || d.mensaje || 'No se pudo generar el link de Mercado Pago.');
      window.location.href = url;
    } catch (e) {
      setMsg(msgId, e.message || 'Error conectando con Mercado Pago.', true);
    }
  }

  function wireEvents() {
    document.addEventListener('click', (e) => {
      const mpBtn = e.target.closest('[data-mp-plan]');
      if (mpBtn) {
        e.preventDefault();
        const inModal = Boolean(mpBtn.closest('#labPayModal'));
        startMercadoPagoCheckout(mpBtn.dataset.mpPlan, inModal ? 'labPayMsg' : 'labGateMsg');
        return;
      }
      if (e.target.id === 'labGateKeyBtn') {
        const email = (document.getElementById('labGateEmail').value || '').trim().toLowerCase();
        const code = (document.getElementById('labGateCode').value || '').trim().toUpperCase();
        if (!email || !code) {
          setMsg('labGateMsg', 'Completá tu email y tu clave personal (FIA-...).', true);
          return;
        }
        setMsg('labGateMsg', 'Verificando clave...');
        verifyAccess({ email, codigoAcceso: code });
        return;
      }
      if (e.target.id === 'labGateRecheckBtn') {
        setMsg('labGateMsg', 'Verificando pago...');
        verifyAccess(readSession());
        return;
      }
      if (e.target.id === 'labGateSwitchBtn') {
        saveSession(null);
        openGate('login');
        return;
      }
      // Intercept "Plan USD 20/mes" link in ComercioIA app to open Mercado Pago checkout directly!
      const planLink = e.target.closest('a[href="index.html#precios"]');
      if (planLink) {
        e.preventDefault();
        document.getElementById('labPayModal').classList.add('open');
      }
    });
  }

  window.LABSaasGate = {
    openCheckout: () => { ensureUI(); document.getElementById('labPayModal').classList.add('open'); },
    recheck: () => verifyAccess(readSession()),
    logout: () => { saveSession(null); openGate('login'); }
  };

  function boot() {
    ensureUI();
    wireEvents();
    // Style existing checkout/plan buttons in Mercado Pago blue
    document.querySelectorAll('a[href="index.html#precios"], #btnPayMonthly, #btnPayCampana, #btnPayTrimestral, #btnPayCorralon, [id*="Pay"], [id*="Checkout"], [id*="checkout"]').forEach((b) => {
      if (b.tagName === 'BUTTON' || b.tagName === 'A') b.classList.add('lab-mp-btn');
    });

    const s = readSession();
    if (!s || !s.email || !s.codigoAcceso) {
      openGate('login');
    } else {
      verifyAccess(s);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
