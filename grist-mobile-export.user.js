// ==UserScript==
// @name         Grist Mobile – envoyer vers le téléphone
// @namespace    https://batex23.github.io/grist-mobile/
// @version      1.0.0
// @description  Ajoute un bouton 📱 sur Grist pour envoyer la liste de tes documents et pages vers l'appli Grist Mobile (QR code), sans clé API.
// @author       Batex23
// @match        https://grist.numerique.gouv.fr/*
// @require      https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js
// @grant        none
// @noframes
// @run-at       document-idle
// @updateURL    https://batex23.github.io/grist-mobile/grist-mobile-export.user.js
// @downloadURL  https://batex23.github.io/grist-mobile/grist-mobile-export.user.js
// ==/UserScript==

(function () {
  'use strict';

  const APP_URL = 'https://batex23.github.io/grist-mobile/';
  const QR_MAX = 2900; // capacité max d'un QR code (octets, correction L)

  /* ---------- Bouton flottant ---------- */
  const btn = document.createElement('button');
  btn.textContent = '📱';
  btn.title = 'Envoyer mes documents vers Grist Mobile';
  Object.assign(btn.style, {
    position: 'fixed', right: '18px', bottom: '18px', zIndex: 99999, width: '48px', height: '48px',
    borderRadius: '50%', border: '0', background: '#16b378', color: '#fff', fontSize: '22px',
    boxShadow: '0 3px 10px rgba(0,0,0,.25)', cursor: 'pointer'
  });
  btn.onclick = open;
  document.body.appendChild(btn);

  /* ---------- API Grist (même origine : la session suffit) ---------- */
  async function api(path) {
    const r = await fetch('/api' + path, { credentials: 'same-origin', headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(r.status + ' sur ' + path);
    return r.json();
  }
  async function pages(docId) {
    try {
      const q = encodeURIComponent('SELECT p.viewRef AS id, v.name AS name, p.indentation AS ind FROM _grist_Pages p JOIN _grist_Views v ON v.id = p.viewRef ORDER BY p.pagePos');
      const r = await api(`/docs/${docId}/sql?q=${q}`);
      return (r.records || []).map(x => [x.fields.id, x.fields.name, x.fields.ind || 0]);
    } catch (e) { return []; }
  }
  async function collect(progress) {
    const orgs = await api('/orgs');
    const docs = [];
    for (const o of orgs) {
      let wss = [];
      try { wss = await api(`/orgs/${o.id}/workspaces`); } catch (e) { continue; }
      for (const ws of wss) for (const d of (ws.docs || [])) {
        if (d.removedAt) continue;
        docs.push({ id: d.id, urlId: d.urlId || d.id, name: d.name, ws: ws.name, org: o.domain || String(o.id), orgName: o.name, pages: [] });
      }
    }
    let done = 0;
    for (let i = 0; i < docs.length; i += 4) {
      await Promise.all(docs.slice(i, i + 4).map(async d => { d.pages = await pages(d.id); progress(++done, docs.length); }));
    }
    return docs;
  }

  /* ---------- Encodage : JSON compact → deflate → base64url ---------- */
  async function encode(docs) {
    const payload = {
      v: 1, s: location.origin, t: Date.now(),
      d: docs.map(d => [d.id, d.urlId === d.id ? 0 : d.urlId, d.name, d.ws, d.org, d.orgName, d.pages])
    };
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    const buf = new Uint8Array(await new Response(stream).arrayBuffer());
    let bin = ''; buf.forEach(b => bin += String.fromCharCode(b));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  /* ---------- Fenêtre ---------- */
  let docs = [], selected = new Set();
  function open() {
    const ov = document.createElement('div');
    ov.id = 'gm-ov';
    ov.innerHTML = `
      <style>
        #gm-ov{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:100000;display:flex;align-items:center;justify-content:center;font:14px/1.4 -apple-system,Segoe UI,Roboto,sans-serif}
        #gm-box{background:#fff;color:#1d2422;border-radius:16px;width:min(860px,94vw);max-height:90vh;display:flex;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.3)}
        #gm-left{flex:1;padding:20px;overflow:auto;border-right:1px solid #e3e8e6}
        #gm-right{width:340px;padding:20px;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}
        #gm-box h3{margin:0 0 6px;color:#16b378}
        .gm-ws{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:#6b7672;margin:14px 0 4px}
        .gm-doc{display:flex;gap:8px;align-items:center;padding:4px 0;cursor:pointer}
        .gm-doc small{color:#6b7672}
        #gm-qr svg{width:290px;height:290px}
        .gm-b{padding:9px 14px;border-radius:10px;border:0;background:#e3e8e6;cursor:pointer;font-weight:600}
        .gm-b.p{background:#16b378;color:#fff}
        #gm-info{font-size:13px;color:#6b7672}
        @media (max-width:700px){#gm-box{flex-direction:column}#gm-right{width:auto}}
      </style>
      <div id="gm-box">
        <div id="gm-left"><h3>Documents à envoyer</h3><div id="gm-list">Lecture de tes documents…</div></div>
        <div id="gm-right">
          <h3>Grist Mobile</h3>
          <div id="gm-qr"></div>
          <div id="gm-info"></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
            <button class="gm-b" id="gm-copy">Copier le lien</button>
            <button class="gm-b p" id="gm-close">Fermer</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    ov.querySelector('#gm-close').onclick = () => ov.remove();
    ov.querySelector('#gm-copy').onclick = async () => {
      const link = ov.dataset.link; if (!link) return;
      try { await navigator.clipboard.writeText(link); info('Lien copié. Envoie-le-toi (mail, message) et ouvre-le sur le téléphone.'); }
      catch (e) { prompt('Copie ce lien :', link); }
    };

    const info = t => ov.querySelector('#gm-info').textContent = t;
    collect((n, tot) => { ov.querySelector('#gm-list').textContent = `Lecture des pages… ${n}/${tot}`; })
      .then(d => { docs = d; if (!selected.size) docs.forEach(x => selected.add(x.id)); renderList(ov); refresh(ov, info); })
      .catch(e => { ov.querySelector('#gm-list').textContent = 'Erreur : ' + e.message + ' — es-tu bien connecté à Grist ?'; });
  }

  function renderList(ov) {
    const by = {};
    docs.forEach(d => (by[d.orgName + ' · ' + d.ws] ||= []).push(d));
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    ov.querySelector('#gm-list').innerHTML =
      `<div style="display:flex;gap:8px;margin:4px 0 8px"><button class="gm-b" id="gm-all">Tout cocher</button><button class="gm-b" id="gm-none">Tout décocher</button></div>` +
      Object.entries(by).map(([ws, list]) => `<div class="gm-ws">${esc(ws)}</div>` + list.map(d =>
        `<label class="gm-doc"><input type="checkbox" data-id="${esc(d.id)}" ${selected.has(d.id) ? 'checked' : ''}> ${esc(d.name)} <small>(${d.pages.length} p.)</small></label>`).join('')).join('');
    const info = t => ov.querySelector('#gm-info').textContent = t;
    ov.querySelectorAll('[data-id]').forEach(cb => cb.onchange = () => { cb.checked ? selected.add(cb.dataset.id) : selected.delete(cb.dataset.id); refresh(ov, info); });
    ov.querySelector('#gm-all').onclick = () => { docs.forEach(d => selected.add(d.id)); renderList(ov); refresh(ov, info); };
    ov.querySelector('#gm-none').onclick = () => { selected.clear(); renderList(ov); refresh(ov, info); };
  }

  let seq = 0;
  async function refresh(ov, info) {
    const my = ++seq;
    const chosen = docs.filter(d => selected.has(d.id));
    const link = APP_URL + '#import=' + await encode(chosen);
    if (my !== seq) return;
    ov.dataset.link = link;
    const qrBox = ov.querySelector('#gm-qr');
    if (link.length > QR_MAX) {
      qrBox.innerHTML = '<div style="width:290px;height:120px;display:flex;align-items:center;justify-content:center;background:#fde8e8;color:#8a1f1f;border-radius:12px;padding:12px">Trop de documents pour un seul QR code. Décoche-en quelques-uns, ou utilise « Copier le lien ».</div>';
    } else {
      const qr = qrcode(0, 'L'); qr.addData(link, 'Byte'); qr.make();
      qrBox.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    }
    info(`${chosen.length} document(s), ${chosen.reduce((s, d) => s + d.pages.length, 0)} page(s). Scanne avec l'appareil photo du téléphone : l'appli Grist Mobile se remplit automatiquement.`);
  }
})();
