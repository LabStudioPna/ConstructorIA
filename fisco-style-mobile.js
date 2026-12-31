/* ==========================================================================
   LABStudio FiscoIA-Style Mobile & Scroll-Tabs Enhancer (ConstructorIA)
   ========================================================================== */
(function () {
  'use strict';

  function initScrollTabs(railSelector) {
    const rail = document.querySelector(railSelector);
    if (!rail || rail.dataset.labScrollInit) return;
    rail.dataset.labScrollInit = '1';

    const shell = document.createElement('div');
    shell.className = 'lab-tabs-shell';
    rail.parentNode.insertBefore(shell, rail);
    shell.appendChild(rail);

    const prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'lab-tab-arrow lab-tab-prev';
    prev.setAttribute('aria-label', 'Desplazar menú hacia la izquierda');
    prev.innerHTML = '&#8249;';

    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'lab-tab-arrow lab-tab-next';
    next.setAttribute('aria-label', 'Desplazar menú hacia la derecha');
    next.innerHTML = '&#8250;';

    shell.insertBefore(prev, rail);
    shell.appendChild(next);

    function updateArrows() {
      const maxScroll = rail.scrollWidth - rail.clientWidth;
      shell.classList.toggle('can-left', rail.scrollLeft > 4);
      shell.classList.toggle('can-right', maxScroll > 4 && rail.scrollLeft < maxScroll - 4);
    }

    prev.addEventListener('click', () => rail.scrollBy({ left: -210, behavior: 'smooth' }));
    next.addEventListener('click', () => rail.scrollBy({ left: 210, behavior: 'smooth' }));
    rail.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(updateArrows).observe(rail);

    rail.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (btn && rail.contains(btn)) {
        setTimeout(() => {
          btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
          setTimeout(updateArrows, 280);
        }, 20);
      }
    });

    updateArrows();
    setTimeout(updateArrows, 350);
  }

  function initMobileHeaderDrawer() {
    const group = document.querySelector('.app-status-group');
    if (!group || document.getElementById('labMenuToggle')) return;

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.id = 'labMenuToggle';
    toggle.className = 'lab-menu-toggle';
    toggle.setAttribute('aria-label', 'Más opciones');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = '☰';
    group.appendChild(toggle);

    const drawer = document.createElement('div');
    drawer.id = 'labMobileDrawer';
    drawer.className = 'lab-mobile-drawer';
    drawer.innerHTML = '<div class="drawer-title">Herramientas de obra</div>';

    const guideLink = document.createElement('a');
    guideLink.href = 'guia-completa.html';
    guideLink.className = 'icon-btn';
    guideLink.innerHTML = '<svg style="width:15px;height:15px;stroke:currentColor;stroke-width:1.9;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;" viewBox="0 0 24 24"><path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z" fill="currentColor" fill-opacity="0.16"/><path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z" fill="currentColor" fill-opacity="0.1"/></svg><span>Guía Completa</span>';
    guideLink.style.display = 'inline-flex';
    guideLink.style.alignItems = 'center';
    guideLink.style.gap = '6px';
    drawer.appendChild(guideLink);

    document.body.appendChild(drawer);

    const secondaryIds = ['netStatusPill', 'appThemeBtn'];

    function syncPlacement() {
      const isMobile = window.innerWidth <= 768;
      secondaryIds.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (isMobile) {
          if (el.parentNode !== drawer) drawer.insertBefore(el, guideLink);
        } else {
          if (el.parentNode !== group) group.insertBefore(el, toggle);
        }
      });
      const acc = document.getElementById('accountBtnLabel');
      if (acc && acc.textContent.includes('Ingresar con Google')) {
        acc.dataset.fullText = acc.dataset.fullText || acc.textContent;
        acc.textContent = isMobile ? 'Ingresar (5d)' : acc.dataset.fullText;
      }
      if (!isMobile) {
        drawer.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = '☰';
      }
    }

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = drawer.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? '✕' : '☰';
    });

    document.addEventListener('click', (e) => {
      if (drawer.classList.contains('open') && !drawer.contains(e.target) && e.target !== toggle) {
        drawer.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = '☰';
      }
    });

    window.addEventListener('resize', syncPlacement);
    syncPlacement();
  }

  function wrapWideTables() {
    document.querySelectorAll('table').forEach((t) => {
      if (t.parentElement && !t.parentElement.classList.contains('lab-table-scroll') && !t.parentElement.classList.contains('table-wrap')) {
        const wrap = document.createElement('div');
        wrap.className = 'lab-table-scroll';
        t.parentNode.insertBefore(wrap, t);
        wrap.appendChild(t);
      }
    });
  }

  function boot() {
    initScrollTabs('.tab-rail-inner');
    initMobileHeaderDrawer();
    wrapWideTables();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
