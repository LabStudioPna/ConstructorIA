/* ==========================================================================
   CONSTRUCTORIA v3.0 — PWA INSTALLER + BOT SOPORTE OBRA 24/7 (WEB)
   Conecta con n8n: POST /webhook/constructoria-soporte-bot
   ========================================================================== */
(function () {
  if (window.__constructorWidgetLoaded) return;
  window.__constructorWidgetLoaded = true;

  const BOT_ENDPOINT = 'https://vps-6064485-x.dattaweb.com/webhook/constructoria-soporte-bot';
  const WA_LINK = 'https://wa.me/5493435344597?text=Hola%2C%20necesito%20ayuda%20con%20ConstructorIA';

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    });
  }

  let deferredPrompt = window.__labDeferredPrompt || null;
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isIOS = (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) && !window.MSStream;

  
  window.addEventListener("lab-pwa-ready", () => {
    if (window.__labDeferredPrompt) {
      deferredPrompt = window.__labDeferredPrompt;
      document.querySelectorAll("[data-install-pwa], #landingInstallPwaBtn, #installPwaBtn, #appInstallPwaBtn, #campoPwaBtn").forEach((b) => {
        if (b) b.style.display = "inline-flex";
      });
    }
  });
  if (window.__labDeferredPrompt) {
    deferredPrompt = window.__labDeferredPrompt;
  }
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    document.querySelectorAll('#landingInstallPwaBtn, #appInstallPwaBtn').forEach((btn) => {
      if (btn) btn.style.display = 'inline-flex';
    });
  });

  window.constructorTriggerPwaInstall = async function () {
    if (isStandalone) {
      alert('ConstructorIA ya está instalada como aplicación en este dispositivo.');
      return;
    }
    const pEvt = deferredPrompt || window.__labDeferredPrompt;
    if (pEvt) {
      pEvt.prompt();
      try { await pEvt.userChoice; } catch (_) {}
      deferredPrompt = null; window.__labDeferredPrompt = null;
      return;
    }
    if (false) {
      try { await deferredPrompt.userChoice; } catch (_) {}
      deferredPrompt = null;
      return;
    }
    if (isIOS) {
      alert('Para instalar ConstructorIA en iPhone/iPad:\n1) Tocá el botón Compartir (cuadrado con flecha hacia arriba).\n2) Elegí "Agregar a pantalla de inicio".');
    } else {
      alert('Para instalar ConstructorIA como app offline:\nTocá el menú del navegador (⋮) y elegí "Instalar aplicación" o "Agregar a la pantalla principal".');
    }
  };

  document.addEventListener('click', (e) => {
    if (e.target && (e.target.closest('[data-install-pwa], #landingInstallPwaBtn, #appInstallPwaBtn'))) {
      window.constructorTriggerPwaInstall();
    }
  });

  const style = document.createElement('style');
  style.textContent = `
    #obra-bot-fab{position:fixed;right:16px;bottom:16px;z-index:9990;display:flex;align-items:center;gap:8px;
      height:44px;padding:0 14px;border-radius:999px;border:1px solid rgba(242,198,138,.48);
      background:linear-gradient(135deg,#C87D2F 0%,#7A4B1E 100%);color:#FFFDF8;font-family:Inter,system-ui,sans-serif;
      font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 12px 30px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.26);
      transition:transform .18s ease,box-shadow .18s ease}
    #obra-bot-fab:hover{transform:translateY(-2px);box-shadow:0 18px 42px rgba(0,0,0,.52)}
    #obra-bot-fab .dot{width:8px;height:8px;border-radius:50%;background:#34D399;box-shadow:0 0 8px #34D399}
    #obra-bot-box{position:fixed;right:20px;bottom:84px;z-index:9991;width:360px;max-width:calc(100vw - 24px);
      height:490px;max-height:calc(100vh - 110px);display:none;flex-direction:column;border-radius:20px;overflow:hidden;
      background:rgba(12,18,29,.95);backdrop-filter:blur(22px);border:1px solid rgba(247,243,236,.16);
      box-shadow:0 28px 70px rgba(0,0,0,.56);color:#F7F3EC;font-family:Inter,system-ui,sans-serif}
    #obra-bot-box.open{display:flex}
    .ob-head{padding:14px 16px;background:linear-gradient(135deg,rgba(138,90,43,.92),rgba(17,24,38,.96));
      border-bottom:1px solid rgba(247,243,236,.12);display:flex;align-items:center;justify-content:space-between;gap:10px}
    .ob-title{display:flex;align-items:center;gap:10px}
    .ob-title img{width:30px;height:30px;border-radius:8px}
    .ob-title strong{display:block;font-size:14px;color:#FFFDF8}
    .ob-title small{display:block;font-size:11.5px;color:#F2C68A}
    .ob-close{background:rgba(255,255,255,.1);border:0;color:#FFFDF8;width:32px;height:32px;border-radius:8px;cursor:pointer;font-size:18px}
    .ob-msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;font-size:13.5px;line-height:1.5}
    .ob-msg{padding:10px 12px;border-radius:12px;max-width:88%;white-space:pre-wrap;word-wrap:break-word}
    .ob-msg.bot{align-self:flex-start;background:rgba(247,243,236,.08);border:1px solid rgba(247,243,236,.1);color:#F7F3EC}
    .ob-msg.user{align-self:flex-end;background:#C87D2F;color:#FFFDF8}
    .ob-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 10px}
    .ob-chip{font-size:11.5px;padding:6px 10px;border-radius:999px;border:1px solid rgba(242,198,138,.36);
      background:rgba(200,125,47,.16);color:#F2C68A;cursor:pointer}
    .ob-chip:hover{background:rgba(200,125,47,.32)}
    .ob-form{display:flex;gap:8px;padding:10px 12px;border-top:1px solid rgba(247,243,236,.12);background:rgba(10,15,24,.75)}
    .ob-form input{flex:1;height:40px;padding:0 12px;border-radius:10px;border:1px solid rgba(247,243,236,.16);
      background:rgba(247,243,236,.06);color:#F7F3EC;font-size:13.5px;outline:none}
    .ob-form button{height:40px;padding:0 14px;border-radius:10px;border:0;background:#E5A662;color:#16100A;font-weight:700;cursor:pointer}
    .ob-foot{padding:6px 12px;font-size:11px;color:#8B9BB2;display:flex;justify-content:space-between;background:rgba(10,15,24,.9)}
    .ob-foot a{color:#F2C68A;text-decoration:underline}
    @media(max-width:960px){#obra-bot-fab{bottom:76px;right:14px;height:46px;padding:0 14px;font-size:13px}#obra-bot-box{bottom:130px;right:12px}}
  `;
  document.head.appendChild(style);

  const fab = document.createElement('button');
  fab.id = 'obra-bot-fab';
  fab.type = 'button';
  fab.setAttribute('aria-label', 'Abrir soporte ConstructorIA 24/7');
  fab.innerHTML = '<span class="dot"></span><span>Soporte Obra 24/7</span>';

  const box = document.createElement('div');
  box.id = 'obra-bot-box';
  box.innerHTML = `
    <div class="ob-head">
      <div class="ob-title">
        <img src="icon-192.png" alt="ConstructorIA">
        <div><strong>Asistente ConstructorIA 24/7</strong><small>Precios · Planes · Corralones · PWA</small></div>
      </div>
      <button type="button" class="ob-close" aria-label="Cerrar chat">×</button>
    </div>
    <div class="ob-msgs" id="obMsgs">
      <div class="ob-msg bot">¡Hola! Soy el asistente 24/7 de ConstructorIA (Paraná, Entre Ríos). Preguntame sobre el Índice de 45 materiales, análisis de planos, presupuestos PDF con tu logo, planes para constructores o cómo destacar tu corralón.</div>
    </div>
    <div class="ob-chips">
      <button type="button" class="ob-chip" data-q="¿Cuánto sale ConstructorIA en pesos y lleva API keys?">Precios y API keys</button>
      <button type="button" class="ob-chip" data-q="¿Cómo funciona el Efecto Waze de corralones?">Efecto Waze</button>
      <button type="button" class="ob-chip" data-q="Tengo un corralón, ¿cómo me sumo como destacado?">Soy Corralón</button>
    </div>
    <form class="ob-form" id="obForm">
      <input type="text" id="obInput" placeholder="Escribí tu consulta..." autocomplete="off" required>
      <button type="submit">Enviar</button>
    </form>
    <div class="ob-foot">
      <span>Cero-logs · LABStudio.pna</span>
      <a href="${WA_LINK}" target="_blank" rel="noopener">WhatsApp humano →</a>
    </div>
  `;

  document.body.appendChild(fab);
  document.body.appendChild(box);

  fab.addEventListener('click', () => box.classList.toggle('open'));
  box.querySelector('.ob-close').addEventListener('click', () => box.classList.remove('open'));

  const msgs = box.querySelector('#obMsgs');
  const form = box.querySelector('#obForm');
  const input = box.querySelector('#obInput');

  async function sendQuestion(text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    const u = document.createElement('div');
    u.className = 'ob-msg user';
    u.textContent = clean;
    msgs.appendChild(u);

    const b = document.createElement('div');
    b.className = 'ob-msg bot';
    b.textContent = 'Pensando...';
    msgs.appendChild(b);
    msgs.scrollTop = msgs.scrollHeight;

    try {
      const res = await fetch(BOT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mensaje: clean })
      });
      const data = await res.json();
      b.textContent = (data && data.respuesta) ? data.respuesta : 'No pudimos responder ahora. Escribinos por WhatsApp al +54 9 3435 344597.';
    } catch (_) {
      b.textContent = 'Sin conexión en este momento. Cuando recuperes señal te respondo o escribinos por WhatsApp al +54 9 3435 344597.';
    }
    msgs.scrollTop = msgs.scrollHeight;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value;
    input.value = '';
    sendQuestion(q);
  });

  box.querySelectorAll('.ob-chip').forEach((c) => {
    c.addEventListener('click', () => sendQuestion(c.dataset.q));
  });
})();
