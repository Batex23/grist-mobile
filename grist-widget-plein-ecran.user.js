// ==UserScript==
// @name         Grist – widget en plein écran (mobile)
// @namespace    https://github.com/Batex23/grist-mobile
// @version      1.1.0
// @description  Sur téléphone, affiche uniquement le HTML du widget personnalisé, bord à bord : plus aucune barre Grist ni barre du navigateur.
// @author       Batex23
// @match        https://grist.numerique.gouv.fr/*
// @grant        none
// @noframes
// @run-at       document-idle
// @updateURL    https://raw.githubusercontent.com/Batex23/grist-mobile/main/grist-widget-plein-ecran.user.js
// @downloadURL  https://raw.githubusercontent.com/Batex23/grist-mobile/main/grist-widget-plein-ecran.user.js
// ==/UserScript==

(function () {
  'use strict';

  const MOBILE_MAX = 820;                 // largeur max considérée comme « téléphone »
  const KEY = 'gwfs_off';                 // mémorise si l'utilisateur a désactivé le mode
  const isMobile = () => Math.min(screen.width, innerWidth) <= MOBILE_MAX;
  let enabled = (() => { try { return localStorage.getItem(KEY) !== '1'; } catch (e) { return true; } })();
  let current = null;

  /* ---------- Style : l'iframe du widget recouvre tout l'écran ---------- */
  const css = document.createElement('style');
  css.textContent = `
    /* Tout ce qui n'est pas le widget devient invisible ET traversable (barres Grist comprises,
       même quand elles sont « au-dessus » du widget dans l'empilement de Grist) */
    html.gwfs-on, html.gwfs-on body { overflow:hidden !important; overscroll-behavior:none !important; background:#fff !important; }
    html.gwfs-on body * { visibility:hidden !important; }
    html.gwfs-on iframe.gwfs-target, html.gwfs-on #gwfs-btn { visibility:visible !important; }
    /* Chaque parent du widget passe au premier plan (sinon position:fixed reste prisonnier d'un parent) */
    html.gwfs-on .gwfs-anc { z-index:2147483600 !important; transform:none !important; filter:none !important; contain:none !important;
      overflow:visible !important; will-change:auto !important; }
    iframe.gwfs-target {
      position:fixed !important; inset:0 !important; width:100vw !important; height:100dvh !important;
      max-width:none !important; max-height:none !important; margin:0 !important; border:0 !important;
      z-index:2147483600 !important; background:#fff !important;
    }
    /* Petit onglet sur le bord droit, à mi-hauteur : loin des barres d'onglets des widgets */
    #gwfs-btn {
      position:fixed; z-index:2147483647; right:0; top:42%; width:26px; height:46px; padding:0;
      border:0; border-radius:12px 0 0 12px; background:rgba(15,23,42,.55); color:#fff;
      font:15px/46px sans-serif; text-align:center; box-shadow:-2px 2px 8px rgba(0,0,0,.25); opacity:.6; touch-action:manipulation;
    }
    #gwfs-btn:active { opacity:1; }
    html:not(.gwfs-on) #gwfs-btn { background:rgba(22,179,120,.9); opacity:.9; }
  `;
  document.head.appendChild(css);

  const btn = document.createElement('button');
  btn.id = 'gwfs-btn';
  btn.title = 'Widget plein écran';
  document.body.appendChild(btn);

  /* ---------- Trouver le widget affiché ---------- */
  function visibleWidget() {
    const frames = [...document.querySelectorAll('iframe.custom_view')].filter(f => {
      if (f.style.visibility === 'hidden') return false;
      const r = f.getBoundingClientRect();
      return (r.width > 0 && r.height > 0) || f === current;
    });
    if (!frames.length) return null;
    if (current && frames.includes(current)) return current;
    // Sur mobile Grist n'affiche qu'un widget à la fois : on prend le plus grand
    return frames.sort((a, b) => area(b) - area(a))[0];
  }
  const area = el => { const r = el.getBoundingClientRect(); return r.width * r.height; };

  function apply() {
    const target = enabled && isMobile() ? visibleWidget() : null;
    if (target !== current) {
      document.querySelectorAll('.gwfs-anc').forEach(el => el.classList.remove('gwfs-anc'));
      if (current) current.classList.remove('gwfs-target');
      if (target) {
        target.classList.add('gwfs-target');
        for (let el = target.parentElement; el && el !== document.body; el = el.parentElement) el.classList.add('gwfs-anc');
      }
      current = target;
    }
    document.documentElement.classList.toggle('gwfs-on', !!current);
    btn.style.display = isMobile() && (current || visibleWidget()) ? '' : 'none';
    btn.textContent = current ? '⤡' : '⤢';
  }

  /* ---------- Plein écran du navigateur (masque aussi sa barre) ---------- */
  function goFullscreen() {
    const el = document.documentElement;
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req && !document.fullscreenElement) { try { req.call(el, { navigationUI: 'hide' }); } catch (e) {} }
  }
  function exitFullscreen() {
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
  }

  btn.addEventListener('click', () => {
    if (current && document.fullscreenElement) {          // plein écran actif → retour à Grist
      enabled = false; exitFullscreen();
    } else if (current) {                                   // widget seul mais barre du navigateur visible
      goFullscreen();
    } else {                                                // mode désactivé → on le réactive
      enabled = true; goFullscreen();
    }
    try { localStorage.setItem(KEY, enabled ? '0' : '1'); } catch (e) {}
    apply();
  });

  // Grist change de page sans recharger : on surveille le DOM
  let scheduled = false;
  new MutationObserver(() => {
    if (scheduled) return; scheduled = true;
    requestAnimationFrame(() => { scheduled = false; apply(); });
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
  addEventListener('resize', apply);
  document.addEventListener('fullscreenchange', apply);
  apply();
})();
