'use strict';
// GitHub-Schlüssel erneuern, für die Wächter-Apps (gleiche Datei in allen Repositories).
// Passwort und Face ID schützen weiter den ersten Schlüssel. Ein neuer wird mit einem daraus abgeleiteten
// Schlüssel verschlüsselt daneben abgelegt. So bleiben Passwort, Face ID und wartende Änderungen gültig.
const SCHLUESSEL = (() => {
  const kodiere = t => new TextEncoder().encode(t);
  const text = a => btoa(String.fromCharCode(...new Uint8Array(a)));
  const bytes = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  async function ableiten(wurzel) {
    const k = await crypto.subtle.importKey('raw', kodiere(wurzel), 'HKDF', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: kodiere('waechter-neuer-schluessel') }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function setzen(ort, wurzel, neu) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const paket = JSON.stringify({ iv: text(iv), d: text(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await ableiten(wurzel), kodiere(neu))) });
    try { localStorage.setItem(ort, paket); } catch { throw { text: 'Der Speicher des Handys ist voll.' }; }
  }
  // Der gültige Schlüssel: der erneuerte, sonst der erste.
  async function lesen(ort, wurzel) {
    try {
      const p = JSON.parse(localStorage.getItem(ort));
      return p ? new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(p.iv) }, await ableiten(wurzel), bytes(p.d))) : wurzel;
    } catch { return wurzel; }
  }
  const grund = (s, repo) => s === 401 ? 'Dieser Schlüssel ist ungültig oder abgelaufen.'
    : s === 404 ? `Bei diesem Schlüssel ist ${repo} nicht ausgewählt (GitHub: Repository access).`
    : s === 403 ? 'Diesem Schlüssel fehlt ein Recht (GitHub: Permissions, Contents auf „Read and write“).'
    : s ? `GitHub meldet Fehler ${s}. Versuche es später noch einmal.` : 'Keine Verbindung. Versuche es noch einmal.';
  const weg = () => { const a = document.getElementById('schluessel'); if (a) a.remove(); };
  let gefragt = false;
  // tun(neu) prüft und speichert; ein geworfener Fehler mit text oder status wird angezeigt.
  function fragen({ titel, info, repo, tun }) {
    weg();
    const el = (art, inhalt, stil) => { const x = document.createElement(art); x.textContent = inhalt; x.style.cssText = stil; return x; };
    const karte = el('div', '', 'position:fixed;left:12px;right:12px;top:calc(12px + env(safe-area-inset-top));max-width:496px;margin:auto;z-index:60;background:#1C1C20;color:#F4F1EF;border:1px solid #F2B84B;border-radius:16px;padding:16px;box-shadow:0 8px 32px #000;font:16px/1.45 system-ui,sans-serif');
    karte.id = 'schluessel'; karte.setAttribute('role', 'region'); karte.setAttribute('aria-label', titel);
    const hinweis = el('div', info, 'color:#A8A5A3;font-size:14px;margin:4px 0 0');
    const link = el('a', 'Auf GitHub erneuern: Schlüssel antippen, dann „Regenerate token“', 'display:block;color:#FF7B7F;font-size:14px;padding:12px 0');
    link.href = 'https://github.com/settings/personal-access-tokens'; link.target = '_blank'; link.rel = 'noopener';
    const feld = el('input', '', 'display:block;box-sizing:border-box;width:100%;min-height:44px;border-radius:10px;border:1px solid #38363B;background:#111113;color:#F4F1EF;padding:0 14px;font:16px system-ui,sans-serif');
    feld.type = 'password'; feld.placeholder = 'Neuer GitHub-Schlüssel'; feld.setAttribute('aria-label', 'Neuer GitHub-Schlüssel');
    feld.autocomplete = 'off'; feld.autocapitalize = 'off'; feld.spellcheck = false;
    const status = el('div', '', 'color:#F2B84B;font-size:14px;margin:8px 0 0'); status.setAttribute('role', 'status');
    const knopf = 'display:block;width:100%;min-height:44px;margin:8px 0 0;border-radius:10px;font:600 15px system-ui,sans-serif;color:#F4F1EF;';
    const ja = el('button', 'Schlüssel speichern', knopf + 'background:#A31621;border:0'), nein = el('button', 'Später', knopf + 'background:transparent;border:1px solid #38363B');
    ja.type = nein.type = 'button';
    ja.onclick = async () => {
      const neu = feld.value.trim();
      if (!neu) { status.textContent = 'Bitte den Schlüssel einfügen.'; return; }
      ja.disabled = true; status.textContent = 'Wird geprüft …';
      try {
        const meldung = await tun(neu);
        if (!karte.isConnected) return;
        gefragt = false; feld.remove(); link.remove(); ja.remove(); hinweis.textContent = '';
        status.style.color = '#F4F1EF'; status.textContent = meldung || 'Der neue Schlüssel ist gespeichert.'; nein.textContent = 'Fertig';
      } catch (e) { ja.disabled = false; status.textContent = e.text || grund(e.status, repo); }
    };
    feld.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); ja.click(); } };
    nein.onclick = weg;
    karte.append(el('b', titel, ''), hinweis, link, feld, status, ja, nein);
    document.body.append(karte);
  }
  // Von selbst nur einmal je Entsperren fragen, damit „Später“ gilt.
  const abgelaufen = o => { if (gefragt || document.getElementById('schluessel')) return; gefragt = true; fragen({ titel: 'Dein GitHub-Schlüssel ist abgelaufen', info: 'Füge den neuen ein. Passwort und Face ID bleiben, und deine Einträge auch.', ...o }); };
  const tauschen = o => fragen({ titel: 'GitHub-Schlüssel tauschen', info: 'Passwort, Face ID und deine Einträge bleiben erhalten.', ...o });
  const zu = () => { gefragt = false; weg(); };
  return { setzen, lesen, abgelaufen, tauschen, zu };
})();
