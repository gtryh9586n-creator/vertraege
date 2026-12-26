'use strict';
// Face ID für die Wächter-Apps (gleiche Datei in allen drei Repositories).
// Beim Einrichten entsteht ein Passkey. Seine zufällige Benutzerkennung (32 Byte) dient als Schlüssel:
// Sie liegt nur im Passwort-Manager, wird hier nie gespeichert und kommt erst nach Face ID zurück.
// Das geht ohne die PRF-Erweiterung, also auch mit Dashlane. Das Passwort bleibt als Ersatz bestehen.
const GESICHT = (() => {
  const wuerfel = n => crypto.getRandomValues(new Uint8Array(n));
  const text = a => btoa(String.fromCharCode(...new Uint8Array(a)));
  const bytes = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  const moeglich = () => !!(window.PublicKeyCredential && navigator.credentials);
  const gilt = r => !!(r && r.art === 'kennung' && r.id && r.iv && r.d);
  let laufend = null;
  const abbrechen = () => { if (laufend) laufend.abort(); laufend = null; };
  async function schluessel(kennung) {
    const k = await crypto.subtle.importKey('raw', kennung, 'HKDF', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: new TextEncoder().encode('waechter-faceid') }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function einrichten(name, geheim) {
    abbrechen();
    const kennung = wuerfel(32), iv = wuerfel(12);
    const c = await navigator.credentials.create({ publicKey: {
      challenge: wuerfel(32), rp: { name: 'Wächter' }, user: { id: kennung, name, displayName: name },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'required', requireResidentKey: true },
      timeout: 120000 } });
    return { art: 'kennung', id: text(c.rawId), iv: text(iv), d: text(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await schluessel(kennung), geheim)) };
  }
  async function oeffnen(r) {
    abbrechen();
    const steuer = laufend = new AbortController();
    try {
      const c = await navigator.credentials.get({ signal: steuer.signal, publicKey: {
        challenge: wuerfel(32), userVerification: 'required', timeout: 120000, allowCredentials: [{ type: 'public-key', id: bytes(r.id) }] } });
      const kennung = c.response.userHandle;
      if (!kennung || !kennung.byteLength) throw new Error('kennung');
      return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(r.iv) }, await schluessel(kennung), bytes(r.d)));
    } finally { if (laufend === steuer) laufend = null; }
  }
  const meldung = e => e.name === 'AbortError' ? '' : e.name === 'NotAllowedError'
    ? 'Face ID wurde abgebrochen. Tippe noch einmal oder nimm dein Passwort.'
    : 'Face ID hat nicht geklappt. Öffne mit dem Passwort und richte Face ID neu ein.';
  // Beim Öffnen gleich fragen. Lässt iOS das ohne Tippen nicht zu, bleibt der Knopf.
  const sofort = tun => setTimeout(() => { if (!document.hidden) tun(); }, 300);
  const weg = () => { const a = document.getElementById('gesicht'); if (a) a.remove(); };
  // Karte nach dem Entsperren mit Passwort. tun() richtet ein und speichert.
  function anbieten(tun) {
    weg();
    if (!moeglich()) return;
    const el = (art, inhalt, stil) => { const x = document.createElement(art); x.textContent = inhalt; x.style.cssText = stil; return x; };
    const karte = el('div', '', 'position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));max-width:496px;margin:auto;z-index:50;background:#1C1C20;color:#F4F1EF;border:1px solid #38363B;border-radius:16px;padding:16px;box-shadow:0 8px 32px #000');
    karte.id = 'gesicht'; karte.setAttribute('role', 'region'); karte.setAttribute('aria-label', 'Face ID');
    const info = el('div', 'Einmal einrichten, danach öffnet dein Gesicht die App.', 'color:#A8A5A3;font-size:14px;margin:4px 0 12px');
    info.setAttribute('role', 'status');
    const knopf = 'display:block;width:100%;min-height:44px;margin:8px 0 0;border-radius:10px;font:600 15px system-ui,sans-serif;color:#F4F1EF;';
    const ja = el('button', 'Face ID einschalten', knopf + 'background:#A31621;border:0'), nein = el('button', 'Später', knopf + 'background:transparent;border:1px solid #38363B');
    ja.type = nein.type = 'button';
    ja.onclick = async () => {
      ja.disabled = true;
      try { await tun(); info.textContent = 'Face ID ist eingeschaltet.'; ja.remove(); nein.textContent = 'Fertig'; }
      catch (e) { ja.disabled = false; info.textContent = e.name === 'NotAllowedError' ? 'Abgebrochen. Tippe noch einmal.' : 'Das hat nicht geklappt (' + e.name + '). Dein Passwort funktioniert weiter.'; }
    };
    nein.onclick = weg;
    karte.append(el('b', 'Mit Face ID öffnen', ''), info, ja, nein);
    document.body.append(karte);
  }
  return { moeglich, gilt, einrichten, oeffnen, meldung, sofort, anbieten, weg, abbrechen };
})();
