'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const IC={pfeil:'M9 5l7 7-7 7',haken:'M5 12l5 5 9-10',haus:'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6',datei:'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',plan:'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5',waage:'M12 4v16M8 20h8M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z',mehr:'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6',plus:'M12 5v14M5 12h14',
auto:'M4 16v-4l2-6h12l2 6v4zM4 12h16M7 16v3M17 16v3',sofa:'M5 11V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4M3 11a2 2 0 0 1 4 0v3h10v-3a2 2 0 0 1 4 0v7H3zM6 18v2M18 18v2',schild:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',recht:'M5 21h10M10 17V8M6 8l4-4 5 5-4 4zM14 10l6 6',blitz:'M13 3L5 14h6l-1 7 8-11h-6z',netz:'M3 9a13 13 0 0 1 18 0M6 13a8 8 0 0 1 12 0M9 16.500a4 4 0 0 1 6 0M12 20v.1',tele:'M7 3h10v18H7zM11 18h2',play:'M3 5h18v13H3zM10 9l5 2.500-5 2.500zM8 21h8',sport:'M7 7v10M17 7v10M4 9v6M20 9v6M7 12h10',herz:'M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z'};
const ic=(n,k='')=>`<svg class="ic ${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;

/* ---------- Checklisten je Vertragsart ---------- */
const JN='jn',SB=['sb','Selbstbeteiligung'];
const ARTEN={
  miete:['Miete','haus',[['kalt','Kaltmiete'],['neben','Nebenkosten'],['kaution','Kaution'],['flaeche','Wohnfläche'],['erhoehung','Staffel- oder Indexmiete'],['verzicht','Kündigungsverzicht bis'],['schoen','Schönheitsreparaturen'],['klein','Kleinreparaturen (Grenze)'],['tiere','Tierhaltung'],['stellplatz','Stellplatz oder Keller']]],
  kfz:['Kfz-Versicherung','auto',[['fahrzeug','Fahrzeug'],['umfang','Umfang (Haftpflicht, Teil-, Vollkasko)'],['sfh','SF-Klasse Haftpflicht'],['sfv','SF-Klasse Vollkasko'],['sbt','Selbstbeteiligung Teilkasko'],['sbv','Selbstbeteiligung Vollkasko'],['km','Kilometer pro Jahr'],['fahrer','Fahrerkreis'],['werkstatt','Werkstattbindung',JN],['grob','Grobe Fahrlässigkeit versichert',JN],['tier','Tierschäden und Marderbiss'],['neuwert','Neuwert- oder Kaufpreisentschädigung'],['rabatt','Rabattschutz',JN],['brief','Schutzbrief',JN]]],
  hausrat:['Hausratversicherung','sofa',[['summe','Versicherungssumme'],['flaeche','Versicherte Wohnfläche'],['unter','Unterversicherungsverzicht',JN],['grob','Grobe Fahrlässigkeit versichert'],['fahrrad','Fahrraddiebstahl (Summe)'],['elementar','Elementarschäden',JN],['glas','Glasbruch',JN],['wert','Wertsachen (Grenze)'],['aussen','Außenversicherung'],['ueber','Überspannung'],SB]],
  haftpflicht:['Privathaftpflicht','schild',[['summe','Deckungssumme'],['personen','Versicherte Personen'],['ausfall','Forderungsausfall',JN],['miet','Mietsachschäden'],['schluessel','Schlüsselverlust'],['gefallen','Gefälligkeitsschäden',JN],['ausland','Ausland'],SB]],
  tier:['Tierversicherung','herz',[['tier','Tier'],['umfang','Umfang (Haftpflicht, OP, Kranken)'],['summe','Deckungssumme oder Jahresgrenze'],['wartezeit','Wartezeit'],['satz','GOT-Satz'],SB]],
  recht:['Rechtsschutz','recht',[['bereiche','Bereiche (Privat, Beruf, Verkehr, Wohnen)'],['summe','Versicherungssumme'],['wartezeit','Wartezeit'],['anwalt','Freie Anwaltswahl',JN],SB]],
  person:['Andere Versicherung','schild',[['umfang','Versichert ist'],['summe','Versicherungssumme'],['personen','Versicherte Personen'],['wartezeit','Wartezeit'],SB]],
  energie:['Strom oder Gas','blitz',[['arbeit','Arbeitspreis pro kWh'],['grund','Grundpreis'],['verbrauch','Verbrauch pro Jahr'],['garantie','Preisgarantie bis'],['bonus','Bonus'],['zaehler','Zählernummer']]],
  internet:['Internet und Festnetz','netz',[['down','Download'],['up','Upload'],['router','Router-Miete'],['telefon','Telefon-Flat',JN],['spaeter','Preis nach der Aktionszeit']]],
  mobil:['Mobilfunk','tele',[['daten','Datenvolumen'],['netz','Netz'],['tempo','Geschwindigkeit'],['flat','Telefon- und SMS-Flat',JN],['eu','EU-Roaming',JN],['geraet','Gerät im Vertrag'],['spaeter','Preis nach der Aktionszeit']]],
  abo:['Streaming und Abos','play',[['tarif','Tarif'],['personen','Personen oder Geräte'],['werbung','Mit Werbung',JN]]],
  fitness:['Fitness und Verein','sport',[['umfang','Leistungen'],['pause','Beitragspause möglich',JN],['gebuehr','Zusätzliche Gebühren']]],
  sonst:['Sonstiges','datei',[['umfang','Leistungen']]]};
const VERSICHERUNG=['kfz','hausrat','haftpflicht','tier','recht','person'];
const art=v=>ARTEN[v.art]||ARTEN.sonst;
const ZAHL={monat:['monatlich',12],quartal:['vierteljährlich',4],halbjahr:['halbjährlich',2],jahr:['jährlich',1]};

const S={tab:'uebersicht',offen:null,entwurf:null,neu:false,vertraege:[],geladen:false,meldung:'',blatt:null,vergleich:null,angebot:null,loeschen:false,trennen:false};

/* ---------- Daten: privates GitHub-Repository, auf dem Gerät nur verschlüsselt ---------- */
const API='https://api.github.com/repos/gtryh9586n-creator/vertraege-daten/contents/';
const lies_=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const merke=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const bin=u=>{let t='';for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(t)};
const u8=t=>Uint8Array.from(atob(t.replace(/\s/g,'')),c=>c.charCodeAt(0));
const kodiere=t=>new TextEncoder().encode(t),dekodiere=u=>new TextDecoder().decode(u);
const AES={name:'AES-GCM',length:256};
async function ableiten(pw,salz){const k=await crypto.subtle.importKey('raw',kodiere(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:salz,iterations:600000,hash:'SHA-256'},k,AES,false,['encrypt','decrypt'])}
async function packe(schluessel,text){const iv=crypto.getRandomValues(new Uint8Array(12));return{iv:bin(iv),d:bin(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},schluessel,kodiere(text))))}}
const oeffnePaket=async(schluessel,p)=>dekodiere(await crypto.subtle.decrypt({name:'AES-GCM',iv:u8(p.iv)},schluessel,u8(p.d)));
async function verschliesse(t,pw){const salz=crypto.getRandomValues(new Uint8Array(16));
  if(!merke('wv-tresor',{salz:bin(salz),...await packe(await ableiten(pw,salz),t)}))throw new Error('speicher')}
async function schliesseAuf(pw){const t=lies_('wv-tresor',null);return oeffnePaket(await ableiten(pw,u8(t.salz)),t)}
async function kopieSchluessel(t){const k=await crypto.subtle.importKey('raw',kodiere(t),'HKDF',false,['deriveKey']);return crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(32),info:kodiere('waechter-vertraege-kopie')},k,AES,false,['encrypt','decrypt'])}
const gesicht=()=>{const r=lies_('wv-gesicht',null);return lies_('wv-tresor',null)&&GESICHT.moeglich()&&GESICHT.gilt(r)?r:null};
async function gesichtEin(){const t=wurzel;if(!t)throw new Error('gesperrt');if(!merke('wv-gesicht',await GESICHT.einrichten('Wächter Verträge',kodiere(t))))throw new Error('speicher')}
async function gesichtAuf(leise){
  try{const t=dekodiere(await GESICHT.oeffnen(gesicht()));if(!token)await oeffne(t)}
  catch(e){const m=GESICHT.meldung(e);if(m&&!token&&!(leise&&e.name==='NotAllowedError')){S.meldung=m;zeichne()}}
}
const gesichtSofort=()=>{if(!token&&gesicht())GESICHT.sofort(()=>{if(!token)gesichtAuf(true)})};

/* wurzel = erster Schlüssel, den Passwort und Face ID schützen; token = der zurzeit gültige (schluessel.js). */
let wurzel='',token='',kopieKey=null,offen=[],sendet=false,stand='',kette=Promise.resolve();
function sichere(){
  const k=kopieKey,a=JSON.stringify(S.vertraege),o=JSON.stringify(offen);
  if(!k)return;
  kette=kette.then(async()=>{const x=await packe(k,a),y=await packe(k,o);if(!lies_('wv-tresor',null))return;
    if(!merke('wv-kopie',x)||!merke('wv-offen',y)){S.meldung='Der Speicher des Handys ist voll.';zeichne()}}).catch(()=>{});
}
const kopf=t=>({Authorization:'Bearer '+t,Accept:'application/vnd.github+json'});
async function hole(datei,t=token){
  const a=await fetch(API+datei,{headers:kopf(t),cache:'no-store'});
  if(!a.ok)throw{status:a.status};
  const j=await a.json();let c=j.content;
  if(!c){const g=await fetch(j.git_url,{headers:kopf(t),cache:'no-store'});if(!g.ok)throw{status:g.status};c=(await g.json()).content}
  return{sha:j.sha,wert:JSON.parse(dekodiere(u8(c)))};
}
/* liest, ändert, schreibt; bei Konflikt auf dem neuesten Stand noch einmal */
async function aendere(datei,tun,t=token,leer){
  for(let v=0;;v++){
    let alt;try{alt=await hole(datei,t)}catch(e){if(e.status!==404||leer===undefined)throw e;alt={wert:leer}}
    const a=await fetch(API+datei,{method:'PUT',headers:kopf(t),body:JSON.stringify({message:'App: '+datei+' geändert',sha:alt.sha,content:bin(kodiere(JSON.stringify(tun(alt.wert),null,1)))})});
    if(a.ok)return;
    if(![409,422].includes(a.status)||v>=3)throw{status:a.status};
  }
}
const wende=(l,op)=>{const i=l.findIndex(v=>v.id===op.id),n=[...l];if(!op.wert){if(i>=0)n.splice(i,1)}else if(i>=0)n[i]=op.wert;else n.push(op.wert);return n};
const fehlertext=e=>e?.status===401?'Der Zugangsschlüssel ist ungültig oder abgelaufen.':e?.status===403||e?.status===404?'Der Schlüssel darf nicht auf vertraege-daten zugreifen.':'Keine Verbindung. Änderungen werden später übertragen.';
const neuerSchluessel=()=>({repo:'vertraege-daten',tun:async neu=>{
  const w=wurzel;await hole('vertraege.json',neu);if(!w||w!==wurzel)throw{text:'Bitte erst entsperren.'};
  await SCHLUESSEL.setzen('wv-neu',w,neu);token=neu;stand='';lade();
}});
const pruefeAblauf=e=>{if(token&&e?.status===401)SCHLUESSEL.abgelaufen(neuerSchluessel())};
async function sende(){
  const t=token;
  if(sendet||!t||!offen.length)return;
  sendet=true;zeigeStand();
  try{while(token===t&&offen.length){
      const paket=[...offen];
      await aendere('vertraege.json',l=>paket.reduce(wende,l),t);
      if(token!==t)break;
      offen=offen.filter(o=>!paket.includes(o));sichere();
    }stand=''}
  catch(e){if(token===t){stand=fehlertext(e);pruefeAblauf(e)}}
  sendet=false;zeigeStand();
}
function speichere(id,wert){
  const op=JSON.parse(JSON.stringify({id,wert}));
  S.vertraege=wende(S.vertraege,op);offen.push(op);sichere();sende();
}
async function lade(){
  const t=token;if(!t)return zeichne();
  try{await sende();const r=await hole('vertraege.json',t);if(token!==t)return;S.vertraege=offen.reduce(wende,r.wert);S.geladen=true;sichere();if(!offen.length)stand=''}
  catch(e){if(token!==t)return;stand=fehlertext(e);pruefeAblauf(e)}
  if(S.entwurf||S.angebot||S.blatt||document.activeElement?.matches('input,textarea,select'))zeigeStand();else zeichne();
}
function zeigeStand(){$('#sync').textContent=!token?(lies_('wv-tresor',null)?'Gesperrt':'Noch nicht verbunden'):stand||(offen.length?'Übertrage …':S.geladen?lage():'Lade …')}
function lage(){const t=alleTermine().filter(t=>!t.still),n=t.filter(dran).length;return n?(n===1?'1 Termin':n+' Termine')+' jetzt prüfen':t.length?'Nächster Termin am '+datum(t[0].tag):S.vertraege.length?'Zurzeit keine Termine':'Noch keine Verträge'}

/* ---------- Rechnen und Formatieren ---------- */
const euro=n=>n.toLocaleString('de-DE',{style:'currency',currency:'EUR'});
const datum=s=>s?s.split('-').reverse().join('.'):'';
const liesZahl=t=>{t=String(t??'').replace(/[€\s]/g,'');if(!t)return null;t=t.includes(',')?t.replace(/\./g,'').replace(',','.'):/^\d{1,3}(\.\d{3})+$/.test(t)?t.replace(/\./g,''):t;return /^\d+(\.\d+)?$/.test(t)?+t:NaN};
const zahlText=n=>n==null?'':n.toLocaleString('de-DE',{minimumFractionDigits:n%1?2:0,useGrouping:false});
const proJahr=v=>v.beitrag==null?null:v.beitrag*(ZAHL[v.zahlweise]||ZAHL.monat)[1];
const vt=id=>S.vertraege.find(v=>v.id===id);
const beendet=v=>{const e=v.status==='gekuendigt'?v.gekuendigtZum:v.kuendigung?.modus==='fest'?v.kuendigung.ablauf:'';return !!e&&e<FRIST.heute()};
const laufend=()=>S.vertraege.filter(v=>!beendet(v));
const noch=t=>{const n=FRIST.abstand(t,FRIST.heute());return n<0?'jetzt':n===0?'heute':n===1?'noch 1 Tag':'noch '+n+' Tage'};
const alleTermine=()=>laufend().flatMap(v=>FRIST.termine(v,FRIST.heute()).map(t=>({...t,v}))).sort((a,b)=>a.tag.localeCompare(b.tag));
const TYP={kuendigung:'Kündigung muss da sein bis',sonder:'Sonderkündigung muss da sein bis',ende:'Vertrag endet am',vergleich:'Jährlicher Vergleich am'};
const dran=t=>!t.still&&FRIST.abstand(t.tag,FRIST.heute())<=(t.typ==='vergleich'?0:56);
const fristen=v=>FRIST.termine(v,FRIST.heute()).filter(t=>t.typ!=='vergleich');
function kurz(v){
  if(v.status==='gekuendigt')return'Gekündigt'+(v.gekuendigtZum?' zum '+datum(v.gekuendigtZum):'')+(v.bestaetigt?'':' · Bestätigung fehlt');
  const t=fristen(v)[0];
  if(t)return(t.typ==='ende'?'Endet am ':'Kündbar bis ')+datum(t.tag)+(t.still?' · bleibt diesmal':'');
  const f=FRIST.fruehestens(v,FRIST.heute());
  if(f===FRIST.heute())return'Täglich kündbar';
  return f?'Jederzeit kündbar, frühestens zum '+datum(f):'Frist fehlt noch';
}
const fehlt=v=>{const l=[],k=v.kuendigung||{};if(v.beitrag==null)l.push('Beitrag');
  if(!k.modus||(k.modus!=='jederzeit'&&!k.ablauf)||(k.modus!=='fest'&&k.frist==null))l.push('Kündigungsfrist');
  if(k.modus==='verlaengerung'&&!k.verlaengerung)l.push('Verlängerung');
  for(const[f,n]of art(v)[2])if(!v.details?.[f])l.push(n);return l};

/* ---------- Ansichten ---------- */
const box=x=>x.length?`<div class="liste">${x.join('')}</div>`:'';
const zeile=(v,rechts='')=>`<button data-a="oeffne" data-v="${esc(v.id)}">${ic(art(v)[1])}<span class="mitte"><b>${esc(v.name)}</b>${S.tab==='vertraege'&&v.name!==art(v)[0]?`<small class="neben">${esc(art(v)[0])}</small>`:''}<small class="neben">${esc(kurz(v))}</small></span>${rechts?`<em>${rechts}</em>`:''}${ic('pfeil','pfeil')}</button>`;
const terminZeile=t=>`<button class="${dran(t)?'eil':''}" data-a="oeffne" data-v="${esc(t.v.id)}">${ic(art(t.v)[1])}<span class="mitte"><b>${esc(t.v.name)}</b><small class="neben">${TYP[t.typ]} ${datum(t.tag)}</small></span><em class="${dran(t)?'warn':'neben'}">${t.still?'bleibt':noch(t.tag)}</em>${ic('pfeil','pfeil')}</button>`;
const leer=()=>`<div class="karte"><b>${S.geladen?'Noch keine Verträge':'Lade …'}</b>${S.geladen?`<div class="neben">Schick mir einen Vertrag im Chat, oder trage ihn hier von Hand ein.</div><button class="haupt voll" data-a="neu">${ic('plus')}Vertrag anlegen</button>`:''}</div>`;
function vUebersicht(){
  const l=laufend();if(!l.length)return leer();
  const jahr=l.reduce((s,v)=>s+(proJahr(v)||0),0),ts=alleTermine(),jetzt=ts.filter(dran),dann=ts.filter(t=>!dran(t)).slice(0,3),luecken=l.filter(v=>v.status!=='gekuendigt'&&fehlt(v).length),best=l.filter(v=>v.status==='gekuendigt'&&!v.bestaetigt);
  const gruppen={};l.forEach(v=>{const n=VERSICHERUNG.includes(v.art)?'Versicherungen':art(v)[0];gruppen[n]=(gruppen[n]||0)+(proJahr(v)||0)});
  return `<div class="kopfzahl" style="margin-top:4px"><b>${euro(jahr/12)} im Monat</b><div class="neben">${euro(jahr)} im Jahr · ${l.length} ${l.length===1?'Vertrag':'Verträge'}</div></div>
  ${jetzt.length?'<h2>Jetzt prüfen</h2>'+box(jetzt.map(terminZeile)):''}
  ${best.length?'<h2>Bestätigung fehlt</h2>'+box(best.map(v=>zeile(v))):''}
  ${dann.length?'<h2>Nächste Fristen</h2>'+box(dann.map(terminZeile)):''}
  <h2>Kosten im Monat</h2><div class="karte" style="margin-top:0;padding:8px 16px"><dl>${Object.entries(gruppen).sort((a,b)=>b[1]-a[1]).map(([n,x])=>`<div><dt>${n}</dt><dd>${euro(x/12)}</dd></div>`).join('')}</dl></div>
  ${luecken.length?'<h2>Angaben fehlen</h2>'+box(luecken.map(v=>zeile(v,`<span class="neben">${fehlt(v).length} offen</span>`))):''}`;
}
function vVertraege(){
  if(S.entwurf)return vFormular();
  const v=S.offen&&vt(S.offen);if(v)return vDetail(v);
  if(!S.vertraege.length)return leer();
  const alt=S.vertraege.filter(beendet),preis=v=>v.beitrag==null?'':`${euro(proJahr(v)/12)}<br><small class="neben">im Monat</small>`;
  return `<button class="haupt" data-a="neu" style="width:100%">${ic('plus')}Vertrag anlegen</button>`+
  box(Object.keys(ARTEN).flatMap(k=>laufend().filter(v=>(ARTEN[v.art]?v.art:'sonst')===k).map(v=>zeile(v,preis(v)))))+
  (alt.length?`<details style="margin-top:12px"><summary>Beendete Verträge (${alt.length})</summary>${box(alt.map(v=>zeile(v)))}</details>`:'');
}
const paare=l=>{const x=l.filter(p=>p[1]!=null&&p[1]!=='');return x.length?`<dl>${x.map(p=>`<div><dt>${p[0]}</dt><dd>${esc(p[1])}</dd></div>`).join('')}</dl>`:''};
const block=(titel,html)=>html?`<div class="karte"><h2>${titel}</h2>${html}</div>`:'';
const punkte=t=>{const l=String(t||'').split('\n').map(s=>s.trim()).filter(Boolean);return l.length?`<ul>${l.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`:''};
const einheit=(n,e)=>n+' '+(+n===1?{Tage:'Tag',Wochen:'Woche',Monate:'Monat'}[e]||e:e);
const feld=(id,l,w='',typ='text',mehr='')=>`<label for="${id}">${l}</label><input id="${id}" type="${typ}" value="${esc(w)}" ${mehr}>`;
function vDetail(v){
  const h=FRIST.heute(),k=v.kuendigung||{},ts=FRIST.termine(v,h),t=ts.find(x=>x.typ!=='sonder'&&x.typ!=='vergleich'),j=ts.find(x=>x.typ==='vergleich'),luecken=fehlt(v),f=FRIST.fruehestens(v,h),gek=v.status==='gekuendigt';
  const MOD={verlaengerung:'Verlängert sich automatisch',jederzeit:'Jederzeit kündbar',fest:'Endet von selbst'};
  let aktion='';
  if(S.blatt==='erhoehung')aktion=`<form class="karte" id="erhoehung"><h2>Beitrag erhöht</h2>${feld('e-beitrag','Neuer Beitrag in Euro ('+(ZAHL[v.zahlweise]||ZAHL.monat)[0]+')','','text','inputmode="decimal" required')}${feld('e-ab','Gilt ab',h,'date','required')}${feld('e-post','Schreiben erhalten am',h,'date')}${feld('e-sonder','Sonderkündigung möglich bis',VERSICHERUNG.includes(v.art)?FRIST.plusMonate(h,1):'','date')}
    <p class="neben">${VERSICHERUNG.includes(v.art)?'Vorschlag: ein Monat nach Erhalt. Das gilt meist nur, wenn der Beitrag ohne bessere Leistung steigt. Prüfe das Schreiben.':'Die Frist steht im Schreiben. Ohne Sonderkündigung lässt du das Feld leer.'}</p><div class="reihe"><button type="button" data-a="blattzu">Abbrechen</button><button class="haupt" type="submit">Speichern</button></div></form>`;
  if(S.blatt==='kuendigen')aktion=`<form class="karte" id="kuendigen"><h2>Als gekündigt eintragen</h2><p class="neben">Die App verschickt keine Kündigung. Sie merkt sich nur, dass du gekündigt hast.</p>${feld('k-zum','Vertrag endet am',t?.ende||f||'','date','required')}<div class="reihe" style="margin-top:12px"><button type="button" data-a="blattzu">Abbrechen</button><button class="haupt" type="submit">Eintragen</button></div></form>`;
  return `<button data-a="zurueck">‹ Zurück</button>
  <div class="karte"><div class="neben">${esc(art(v)[0])}</div><h2 style="margin:0;font-size:22px">${esc(v.name)}</h2>${v.anbieter?`<div>${esc(v.anbieter)}</div>`:''}
    ${v.beitrag!=null?`<p style="margin:12px 0 0"><b style="font-size:22px">${euro(v.beitrag)}</b> <span class="neben">${(ZAHL[v.zahlweise]||ZAHL.monat)[0]}${v.zahlweise!=='jahr'?' · '+euro(proJahr(v))+' im Jahr':''}</span></p>`:''}</div>
  ${ts.filter(x=>x.typ==='sonder').map(x=>`<div class="karte" style="border:1px solid var(--warn)"><b class="warn">Sonderkündigung bis ${datum(x.tag)}</b><div class="neben">${noch(x.tag)}, dann muss sie beim Anbieter sein.</div></div>`).join('')}
  <div class="karte" ${t&&dran(t)?'style="border:1px solid var(--warn)"':''}><h2>Kündigung</h2>
    ${gek?`<b>${esc(kurz(v))}</b>`:t?`<b class="${dran(t)?'warn':''}">${t.typ==='ende'?'Endet am':'Muss da sein bis'} ${datum(t.tag)}</b> <span class="neben">(${noch(t.tag)})</span>`:f===h?'<b>Täglich kündbar</b><div class="neben">Der Vertrag endet, sobald die Kündigung da ist. Schließe erst den neuen ab.</div>':f?`<b>Frühestens zum ${datum(f)}</b><div class="neben">wenn die Kündigung heute eingeht</div>`:'<b class="warn">Frist fehlt noch</b>'}
    ${paare([['Beginn',datum(v.beginn)],['Art',MOD[k.modus]],[k.modus==='jederzeit'?'Mindestlaufzeit bis':'Laufzeit bis',datum((t&&k.modus==='verlaengerung')?t.ende:k.ablauf)],['Mindestlaufzeit',v.mindest],['Verlängerung',k.modus==='verlaengerung'&&k.verlaengerung?'um '+einheit(k.verlaengerung,'Monate'):''],['Frist',k.modus!=='fest'&&k.frist!=null?k.frist===0?'keine':einheit(k.frist,k.einheit||'Monate')+({monatsende:' zum Monatsende',werktag3:' zum Monatsende, Eingang bis zum 3. Werktag'}[k.zum]||''):''],['Form',k.form]])}
    ${gek?`<div class="reihe" style="margin-top:12px">${v.bestaetigt?'':'<button class="haupt" data-a="bestaetigt">Bestätigung ist da</button>'}<button data-a="zurueckgenommen">Doch nicht gekündigt</button></div>`:
    `${t?`<button class="voll" data-a="behalten" data-v="${t.tag}">${t.still?'Wieder erinnern':'Diesmal behalten'}</button><div class="neben" style="margin-top:4px">${t.still?'Für diese Frist kommt keine Erinnerung.':'Erinnerungen 8 Wochen, 4 Wochen und 1 Woche vorher.'}</div>`:''}
    <div class="reihe" style="margin-top:12px"><button data-a="blatt" data-v="erhoehung">Beitrag erhöht</button><button data-a="blatt" data-v="kuendigen">Gekündigt</button></div>`}</div>
  ${aktion}
  ${j&&!gek?`<div class="karte" ${dran(j)?'style="border:1px solid var(--warn)"':''}><h2>Jährlicher Vergleich</h2><b class="${dran(j)?'warn':''}">${dran(j)?'Jetzt vergleichen':'Nächster: '+datum(j.tag)}</b><div class="neben">An diesem Tag kommt eine Mitteilung, jedes Jahr.</div>${dran(j)?`<button class="voll" data-a="verglichen" data-v="${j.tag}">Für dieses Jahr erledigt</button>`:''}</div>`:''}
  ${block('Wichtigste Angaben',paare(art(v)[2].map(([f,n])=>[n,v.details?.[f]])))}
  ${block('Enthalten',punkte(v.enthalten))}${block('Nicht enthalten',punkte(v.ausgeschlossen))}
  ${block('Unterlagen und Kontakt',paare([['Vertragsnummer',v.nummer],['Kontakt',v.kontakt],['Ablage',v.ablage]]))}
  ${block('Preisverlauf',v.preise?.length?paare(v.preise.map(p=>[p.ab?'ab '+datum(p.ab):'bisher',euro(p.beitrag)])):'')}
  ${block('Notiz',v.notiz?`<div style="white-space:pre-line">${esc(v.notiz)}</div>`:'')}
  ${luecken.length?`<div class="karte"><h2>Noch offen</h2><div class="neben">${esc(luecken.join(', '))}</div></div>`:''}
  <button class="haupt voll" data-a="vergleiche">${ic('waage')}Angebote vergleichen</button>
  <div class="reihe" style="margin-top:12px"><button data-a="bearbeiten">Bearbeiten</button><button data-a="loeschen">${S.loeschen?'Wirklich löschen?':'Löschen'}</button></div>`;
}

/* Formular: jede Eingabe landet sofort im Entwurf (data-f = Pfad) */
const lesen=(o,p)=>p.split('.').reduce((x,k)=>x?.[k],o);
const setzen=(o,p,w)=>{const k=p.split('.'),l=k.pop();k.reduce((x,y)=>x[y]??(x[y]={}),o)[l]=w};
const ff=(p,l,typ='text',mehr='')=>`<label for="f-${p}">${l}</label><input id="f-${p}" data-f="${p}" type="${typ}" value="${esc(lesen(S.entwurf,p))}" ${mehr}>`;
const fs=(p,l,opt)=>`<label for="f-${p}">${l}</label><select id="f-${p}" data-f="${p}">${opt.map(([w,n])=>`<option value="${w}" ${(lesen(S.entwurf,p)??'')===w?'selected':''}>${n}</option>`).join('')}</select>`;
const fm=(p,l)=>`<label for="f-${p}">${l}</label><textarea id="f-${p}" data-f="${p}" rows="4">${esc(lesen(S.entwurf,p))}</textarea>`;
const detailFeld=([k,n,typ])=>typ===JN?fs('details.'+k,n,[['','Noch offen'],['Ja','Ja'],['Nein','Nein']]):ff('details.'+k,n);
function vFormular(){
  const e=S.entwurf,m=e.kuendigung.modus||'';
  return `<form id="formular"><button type="button" data-a="abbrechen">‹ Abbrechen</button>
  <div class="karte"><h2>${S.neu?'Neuer Vertrag':'Vertrag bearbeiten'}</h2>${fs('art','Vertragsart',Object.entries(ARTEN).map(([k,a])=>[k,a[0]]))}${ff('name','Name','text','placeholder="'+esc(art(e)[0])+'"')}${ff('anbieter','Anbieter')}${ff('nummer','Vertragsnummer')}${ff('kontakt','Kontakt für die Kündigung')}</div>
  <div class="karte"><h2>Kosten</h2>${ff('beitrag','Beitrag in Euro','text','inputmode="decimal"')}${fs('zahlweise','Zahlweise',Object.entries(ZAHL).map(([k,z])=>[k,z[0]]))}</div>
  <div class="karte"><h2>Laufzeit und Kündigung</h2>${ff('beginn','Beginn','date')}${ff('mindest','Mindestlaufzeit','text','placeholder="z. B. 12 Monate"')}
    ${fs('kuendigung.modus','Wie endet der Vertrag?',[['','Weiß ich noch nicht'],['verlaengerung','Verlängert sich automatisch'],['jederzeit','Jederzeit kündbar'],['fest','Endet von selbst']])}
    ${m?ff('kuendigung.ablauf',m==='jederzeit'?'Mindestlaufzeit bis (falls vorhanden)':'Letzter Vertragstag','date'):''}
    ${m&&m!=='jederzeit'?'<div class="neben">Steht im Vertrag „01.01., 0 Uhr“ oder „12 Uhr“, nimm den Tag davor.</div>':''}
    ${m==='verlaengerung'?ff('kuendigung.verlaengerung','Verlängert sich um (Monate)','text','inputmode="numeric"'):''}
    ${m&&m!=='fest'?`<div class="reihe"><div>${ff('kuendigung.frist','Kündigungsfrist','text','inputmode="numeric"')}</div><div>${fs('kuendigung.einheit','Einheit',[['Monate','Monate'],['Wochen','Wochen'],['Tage','Tage']])}</div></div>`:''}
    ${m==='jederzeit'?fs('kuendigung.zum','Kündbar zum',[['','jedem Tag'],['monatsende','Monatsende'],['werktag3','Monatsende, Eingang bis 3. Werktag (Miete)']]):''}
    ${ff('vergleichAm','Jährlich vergleichen am (erster Termin)','date')}<div class="neben">Praktisch bei Verträgen ohne Stichtag.</div>
    ${fs('kuendigung.form','Form der Kündigung',[['','Weiß ich noch nicht'],['Textform (E-Mail reicht)','Textform (E-Mail reicht)'],['Schriftform (Brief mit Unterschrift)','Schriftform (Brief mit Unterschrift)'],['Online','Online']])}</div>
  <div class="karte"><h2>${esc(art(e)[0])}: das solltest du wissen</h2>${art(e)[2].map(detailFeld).join('')}</div>
  <div class="karte"><h2>Leistungen und Notizen</h2>${fm('enthalten','Enthalten (ein Punkt pro Zeile)')}${fm('ausgeschlossen','Nicht enthalten (ein Punkt pro Zeile)')}${ff('ablage','Wo liegt das Original?')}${fm('notiz','Notiz')}</div>
  <div class="status" id="fehler" role="alert"></div><button class="haupt voll" type="submit">Speichern</button></form>`;
}
function vFristen(){
  const ts=alleTermine();if(!laufend().length)return leer();
  const frei=laufend().filter(v=>v.status!=='gekuendigt'&&!fristen(v).length&&FRIST.fruehestens(v,FRIST.heute())),ohne=laufend().filter(v=>v.status!=='gekuendigt'&&!fristen(v).length&&!FRIST.fruehestens(v,FRIST.heute())),gek=laufend().filter(v=>v.status==='gekuendigt');
  const monate={};ts.forEach(t=>{const m=new Date(t.tag+'T12:00').toLocaleDateString('de-DE',{month:'long',year:'numeric'});(monate[m]??=[]).push(terminZeile(t))});
  const teil=(n,l)=>l.length?`<h2>${n}</h2>`+box(l.map(v=>zeile(v))):'';
  return Object.entries(monate).map(([m,l])=>`<h2>${m}</h2>`+box(l)).join('')+teil('Jederzeit kündbar',frei)+teil('Gekündigt',gek)+teil('Frist fehlt',ohne);
}
function vVergleich(){
  const l=laufend();if(!l.length)return leer();
  const v=vt(S.vergleich)||l[0],an=v.angebote||[];S.vergleich=v.id;
  const wahl=`<label for="vwahl" style="margin-top:0">Vertrag</label><select id="vwahl">${l.map(x=>`<option value="${esc(x.id)}" ${x===v?'selected':''}>${esc(x.name)}</option>`).join('')}</select>`;
  if(S.angebot)return wahl+`<form class="karte" id="angebot"><h2>Neues Angebot</h2>${feld('a-anbieter','Anbieter','','text','required')}<div class="reihe"><div>${feld('a-beitrag','Beitrag in Euro','','text','inputmode="decimal" required')}</div><div><label for="a-zahl">Zahlweise</label><select id="a-zahl">${Object.entries(ZAHL).map(([k,z])=>`<option value="${k}" ${k===v.zahlweise?'selected':''}>${z[0]}</option>`).join('')}</select></div></div>
    ${art(v)[2].map(([k,n])=>`<label for="a-d-${k}">${n}${v.details?.[k]?` (jetzt: ${esc(v.details[k])})`:''}</label><input id="a-d-${k}" data-d="${k}">`).join('')}
    <div class="status" id="fehler" role="alert"></div><div class="reihe"><button type="button" data-a="angebotzu">Abbrechen</button><button class="haupt" type="submit">Speichern</button></div></form>`;
  const jetzt=proJahr(v),reihe=(n,a,b,anders)=>`<tr class="${anders?'anders':''}"><th scope="row">${n}</th><td>${a}</td>${b.map(x=>`<td>${x}</td>`).join('')}</tr>`;
  const spar=a=>{if(jetzt==null)return'–';const d=jetzt-proJahr(a);return d>0?`<b>${euro(d)} weniger</b>`:d<0?euro(-d)+' mehr':'gleich'};
  return wahl+(an.length?`<div class="karte"><div class="tabelle" style="margin:0"><table><thead><tr><th></th><th scope="col">Jetzt<br>${esc(v.anbieter||v.name)}</th>${an.map(a=>`<th scope="col">${esc(a.anbieter)}</th>`).join('')}</tr></thead><tbody>
    ${reihe('Im Jahr',jetzt==null?'–':euro(jetzt),an.map(a=>euro(proJahr(a))))}${reihe('Unterschied','',an.map(spar))}
    ${art(v)[2].filter(([k])=>v.details?.[k]||an.some(a=>a.details?.[k])).map(([k,n])=>reihe(n,esc(v.details?.[k]||'–'),an.map(a=>esc(a.details?.[k]||'–')),an.some(a=>(a.details?.[k]||'')!==(v.details?.[k]||'')))).join('')}
    ${reihe('','',an.map((a,i)=>`<button data-a="angebotweg" data-v="${i}" aria-label="Angebot ${esc(a.anbieter)} entfernen">Entfernen</button>`))}</tbody></table></div><p class="neben">Hell markiert: Hier unterscheiden sich die Leistungen.</p></div>`:'<div class="karte"><b>Noch kein Angebot</b><div class="neben">Trage ein Angebot ein. Dann siehst du Preis und Leistung nebeneinander.</div></div>')+
  `<div class="neben" style="margin-top:12px">${esc(kurz(v))}</div><button class="haupt voll" data-a="angebotneu">${ic('plus')}Angebot eintragen</button>`;
}
/* Einstellungen: eine Zeile je Thema, aufgeklappte bleiben beim Neuzeichnen offen. */
const offenSet=new Set();
const einstZeile=(k,titel,kurz,inhalt)=>`<details class="set" data-set="${k}" ${offenSet.has(k)?'open':''}><summary><span><b>${titel}</b><small>${kurz}</small></span></summary>${inhalt}</details>`;
document.addEventListener('toggle',e=>{const k=e.target.dataset?.set;if(k)e.target.open?offenSet.add(k):offenSet.delete(k)},true);
document.querySelector('header').addEventListener('click',e=>{if(!e.target.closest('button'))scrollTo({top:0,behavior:'smooth'})});
function vMehr(){return einstZeile('push','Erinnerungen','Mitteilungen zu deinen Fristen',`<div class="neben">Mitteilung 8 Wochen, 4 Wochen und 1 Woche vor jeder Frist und am Tag deines jährlichen Vergleichs. Einmal pro Gerät einschalten.</div><button class="voll" data-a="push">Mitteilungen einschalten</button>`)
  +einstZeile('sicher','Sicherheit',gesicht()?'Face ID ist an':'Passwort, Schlüssel',`<div class="neben">Die App sperrt sich nach 5 Minuten im Hintergrund. Auf dem Handy liegen die Daten verschlüsselt, auf GitHub in deinem privaten Repository.</div>${GESICHT.moeglich()?`<button class="voll" data-a="gesichtein">${gesicht()?'Face ID neu einrichten':'Face ID einrichten'}</button>`:''}<button class="voll" data-a="sperren">Jetzt sperren</button><div class="neben" style="margin-top:16px">Nur nötig, wenn dein GitHub-Schlüssel abläuft oder du das Gerät abgibst.</div><button class="voll" data-a="tauschen">GitHub-Schlüssel tauschen</button><button class="voll" data-a="trennen">${S.trennen?(offen.length?'Nicht übertragene Änderungen gehen verloren. Trotzdem?':'Wirklich entfernen?'):'Schlüssel von diesem Handy entfernen'}</button>`)
  +einstZeile('daten','Daten','Neu laden',`<button class="voll" data-a="neuladen" style="margin-top:0">Neu laden</button>`)
  +`<p class="neben">Die Fristen rechnet die App aus deinen Angaben. Es gilt immer, was im Vertrag steht.</p>`}
function vVerbinden(){
  const zu=!!lies_('wv-tresor',null),konto='<input type="text" name="username" autocomplete="username" value="Wächter Verträge" readonly aria-label="Konto" style="margin-top:12px">';
  const pw=(id,l,a)=>`<label for="${id}">${l}</label><input id="${id}" type="password" autocomplete="${a}" autocapitalize="off" required>`;
  if(zu)return `<form class="karte" id="entsperren"><b>Gesperrt</b>${gesicht()?'<button type="button" class="haupt voll" data-a="gesicht">Mit Face ID öffnen</button>':''}<div class="neben" style="margin-top:12px">${gesicht()?'Oder mit Passwort:':'Einmal mit Passwort öffnen, danach kannst du Face ID einschalten.'}</div>${konto}${pw('pw','Passwort','current-password')}<button class="haupt voll" type="submit">Entsperren</button><button class="voll" type="button" data-a="trennen">${S.trennen?'Wirklich? Du brauchst dann einen GitHub-Schlüssel.':'Passwort vergessen: neu verbinden'}</button></form>`;
  return `<form class="karte" id="verbinden"><b>Mit deinen Verträgen verbinden</b><div class="neben">Nur einmal: Schlüssel einfügen und ein Passwort festlegen.</div>
    <ol class="neben" style="margin-top:12px"><li><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">Schlüssel bei GitHub anlegen</a></li><li>Bei „Repository access“ nur <b>vertraege-daten</b> wählen.</li><li>Bei „Permissions“ den Punkt <b>Contents</b> auf „Read and write“ stellen.</li></ol>
    ${pw('tok','GitHub-Schlüssel','off')}${konto}${pw('pw','Neues Passwort (mindestens 10 Zeichen)','new-password')}${pw('pw2','Passwort wiederholen','new-password')}<div class="status" id="fehler" role="alert"></div><button class="haupt voll" type="submit">Speichern</button></form>`;
}
const T={uebersicht:['Übersicht',vUebersicht,'haus'],vertraege:['Verträge',vVertraege,'datei'],fristen:['Fristen',vFristen,'plan'],vergleich:['Vergleich',vVergleich,'waage'],mehr:['Einstellungen',vMehr]};
function zeichne(){
  $('#titel').textContent=token?T[S.tab][0]:'Verträge';
  $('#main').innerHTML=(S.meldung?`<div class="status" role="status" style="margin:0 0 12px">${esc(S.meldung)}</div>`:'')+(token?T[S.tab][1]():vVerbinden());
  $('#nav').innerHTML=token?Object.entries(T).filter(([,t])=>t[2]).map(([k,t])=>`<button data-a="tab" data-v="${k}" class="${S.tab===k?'an':''}" ${S.tab===k?'aria-current="page"':''}>${ic(t[2])}${t[0]}</button>`).join(''):'';
  $('#nav').style.display=token?'':'none';$('#gear').hidden=!token;$('#gear').className=S.tab==='mehr'?'an':'';zeigeStand();
}

/* ---------- Mitteilungen ---------- */
async function pushEin(){
  const sag=m=>{S.meldung=m;zeichne();scrollTo(0,0)};
  try{
    if(!('PushManager' in window)||!('Notification' in window))return sag('Füge die App erst zum Home-Bildschirm hinzu und öffne sie von dort.');
    if(await Notification.requestPermission()!=='granted')return sag('Mitteilungen sind für diese App nicht erlaubt. Du kannst das in den iPhone-Einstellungen ändern.');
    const key=(await hole('vapid.json')).wert.publicKey,reg=await navigator.serviceWorker.ready;
    const abo=(await reg.pushManager.getSubscription())||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(key.replace(/-/g,'+').replace(/_/g,'/'))});
    const j=abo.toJSON();
    await aendere('push.json',d=>({subs:[...d.subs.filter(x=>x.endpoint!==j.endpoint),j]}),token,{subs:[]});
    sag('Eingeschaltet. In ein paar Minuten kommt eine Testmitteilung.');
  }catch(e){sag(e?.status?fehlertext(e):'Das Einschalten hat nicht geklappt. Versuche es noch einmal.')}
}

/* ---------- Bedienung ---------- */
const nachOben=()=>scrollTo(0,0);
const zu=()=>{S.offen=null;S.blatt=null;S.loeschen=false};
document.addEventListener('click',e=>{
  const k=e.target.closest('[data-a]');if(!k)return;
  const a=k.dataset.a,w=k.dataset.v,v=vt(S.offen);
  if(a!=='loeschen')S.loeschen=false;
  if(a!=='trennen')S.trennen=false;
  S.meldung='';
  if(a==='tab'){
    if(S.entwurf&&w!=='vertraege'){S.meldung='Speichere den Vertrag erst, oder brich ab.';S.tab='vertraege'}
    else{if(!S.entwurf)zu();S.tab=w;S.blatt=null}
    nachOben()}
  else if(a==='oeffne'){zu();S.offen=w;S.tab='vertraege';nachOben()}
  else if(a==='zurueck'){zu();nachOben()}
  else if(a==='neu'){zu();S.tab='vertraege';S.neu=true;S.entwurf={id:'v'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),art:'hausrat',zahlweise:'monat',status:'aktiv',kuendigung:{einheit:'Monate'},details:{}};nachOben()}
  else if(a==='bearbeiten'){S.neu=false;S.entwurf=JSON.parse(JSON.stringify(v));S.entwurf.beitrag=zahlText(v.beitrag);S.entwurf.kuendigung={einheit:'Monate',...v.kuendigung};S.entwurf.details={...v.details};nachOben()}
  else if(a==='abbrechen'){S.entwurf=null;nachOben()}
  else if(a==='blatt'){S.blatt=w;zeichne();return $('#'+w).scrollIntoView({block:'center'})}
  else if(a==='blattzu')S.blatt=null;
  else if(a==='behalten')speichere(v.id,{...v,geprueft:v.geprueft===w?'':w});
  else if(a==='verglichen')speichere(v.id,{...v,verglichen:w});
  else if(a==='bestaetigt')speichere(v.id,{...v,bestaetigt:true});
  else if(a==='zurueckgenommen')speichere(v.id,{...v,status:'aktiv',gekuendigtZum:'',bestaetigt:false});
  else if(a==='loeschen'){if(S.loeschen){speichere(v.id,null);zu();nachOben()}else S.loeschen=true}
  else if(a==='vergleiche'){S.vergleich=v.id;S.angebot=null;S.tab='vergleich';nachOben()}
  else if(a==='angebotneu')S.angebot=true;
  else if(a==='angebotzu')S.angebot=null;
  else if(a==='angebotweg'){const x=vt(S.vergleich);speichere(x.id,{...x,angebote:x.angebote.filter((_,i)=>i!==+w)})}
  else if(a==='push')return pushEin();
  else if(a==='neuladen')return lade();
  else if(a==='gesicht')return gesichtAuf();
  else if(a==='gesichtein')return GESICHT.anbieten(gesichtEin);
  else if(a==='tauschen')return SCHLUESSEL.tauschen(neuerSchluessel());
  else if(a==='sperren')return sperre();
  else if(a==='trennen'){if(!S.trennen)S.trennen=true;else{S.trennen=false;S.entwurf=null;S.angebot=null;['wv-tresor','wv-neu','wv-gesicht','wv-kopie','wv-offen'].forEach(x=>localStorage.removeItem(x));return sperre()}}
  zeichne();
});
document.addEventListener('input',e=>{const p=e.target.dataset?.f;if(p&&S.entwurf)setzen(S.entwurf,p,e.target.value)});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='f-art'||t.id==='f-kuendigung.modus'){const y=scrollY;zeichne();scrollTo(0,y);document.getElementById(t.id).focus()}
  if(t.id==='vwahl'){S.vergleich=t.value;S.angebot=null;zeichne()}
  if(t.id==='e-post'&&t.value&&VERSICHERUNG.includes(vt(S.offen).art))$('#e-sonder').value=FRIST.plusMonate(t.value,1);
});
const heuteVorher=(liste,p)=>[...(liste||[]),p].sort((a,b)=>(a.ab||'').localeCompare(b.ab||''));
document.addEventListener('submit',async e=>{
  e.preventDefault();
  const id=e.target.id,wert=x=>$('#'+x).value,fehler=m=>{$('#fehler').textContent=m;$('#fehler').scrollIntoView({block:'center'})};
  if(id==='formular'){
    const n=JSON.parse(JSON.stringify(S.entwurf)),k=n.kuendigung,alt=vt(n.id);
    n.beitrag=liesZahl(n.beitrag);if(Number.isNaN(n.beitrag))return fehler('Der Beitrag ist keine Zahl. Beispiel: 12,50');
    for(const[f,name]of[['frist','Kündigungsfrist'],['verlaengerung','Verlängerung']]){const x=String(k[f]??'').trim();if(x&&!/^\d{1,3}$/.test(x))return fehler(name+': Bitte nur eine ganze Zahl eintragen.');k[f]=x?+x:null}
    n.name=(n.name||'').trim()||art(n)[0];
    if(n.beitrag!=null&&(!alt||alt.beitrag!==n.beitrag)&&!n.preise?.length)n.preise=[{ab:n.beginn||'',beitrag:n.beitrag}];
    else if(alt&&n.preise?.length&&alt.beitrag!==n.beitrag&&n.beitrag!=null)n.preise=heuteVorher(n.preise,{ab:FRIST.heute(),beitrag:n.beitrag});
    speichere(n.id,n);S.entwurf=null;S.offen=n.id;zeichne();return nachOben();
  }
  if(id==='erhoehung'){
    const v=vt(S.offen),b=liesZahl(wert('e-beitrag'));if(b==null||Number.isNaN(b)){S.meldung='Der Beitrag ist keine Zahl. Beispiel: 12,50';$('#e-beitrag').focus();$('#e-beitrag').setCustomValidity('Bitte eine Zahl eintragen, z. B. 12,50');$('#e-beitrag').reportValidity();$('#e-beitrag').oninput=x=>x.target.setCustomValidity('');return}
    speichere(v.id,{...v,beitrag:b,preise:heuteVorher(v.preise?.length?v.preise:v.beitrag!=null?[{ab:v.beginn||'',beitrag:v.beitrag}]:[],{ab:wert('e-ab'),beitrag:b}),sonderBis:wert('e-sonder')});S.meldung='';S.blatt=null;zeichne();return nachOben();
  }
  if(id==='kuendigen'){const v=vt(S.offen);speichere(v.id,{...v,status:'gekuendigt',gekuendigtZum:wert('k-zum'),bestaetigt:false});S.blatt=null;zeichne();return nachOben()}
  if(id==='angebot'){
    const v=vt(S.vergleich),b=liesZahl(wert('a-beitrag'));if(b==null||Number.isNaN(b))return fehler('Der Beitrag ist keine Zahl. Beispiel: 12,50');
    const details={};document.querySelectorAll('[data-d]').forEach(x=>{if(x.value.trim())details[x.dataset.d]=x.value.trim()});
    speichere(v.id,{...v,angebote:[...(v.angebote||[]),{anbieter:wert('a-anbieter').trim(),beitrag:b,zahlweise:wert('a-zahl'),details,vom:FRIST.heute()}]});S.angebot=null;zeichne();return nachOben();
  }
  const pw=wert('pw'),knopf=e.target.querySelector('[type=submit]');
  if(id==='entsperren'){
    knopf.disabled=true;let t;
    try{t=await schliesseAuf(pw)}catch(x){S.meldung='Das Passwort stimmt nicht.';return zeichne()}
    GESICHT.abbrechen();await oeffne(t);if(!gesicht())GESICHT.anbieten(gesichtEin);return;
  }
  if(id==='verbinden'){
    const t=wert('tok').trim();
    if(pw.length<10)return fehler('Das Passwort braucht mindestens 10 Zeichen.');
    if(pw!==wert('pw2'))return fehler('Die Passwörter sind nicht gleich.');
    knopf.disabled=true;
    try{await hole('vertraege.json',t)}catch(x){knopf.disabled=false;return fehler(x?.status?fehlertext(x):'Keine Verbindung. Versuche es noch einmal.')}
    try{await verschliesse(t,pw);localStorage.removeItem('wv-neu')}catch(x){knopf.disabled=false;return fehler('Speichern hat nicht geklappt.')}
    await oeffne(t);GESICHT.anbieten(gesichtEin);
  }
});

/* ---------- Start ---------- */
async function oeffne(t){
  await kette;kopieKey=await kopieSchluessel(t);
  const hol=async(k,d)=>{try{return JSON.parse(await oeffnePaket(kopieKey,lies_(k,null)))}catch(e){return d}};
  const kopie=await hol('wv-kopie',null);offen=await hol('wv-offen',[]);
  if(kopie){S.vertraege=kopie;S.geladen=true}
  const gueltig=await SCHLUESSEL.lesen('wv-neu',t);
  wurzel=t;token=gueltig;S.meldung='';stand='';zeichne();lade();
}
/* Ein begonnener Entwurf bleibt im Speicher und erscheint nach dem Entsperren wieder. */
function sperre(){GESICHT.weg();SCHLUESSEL.zu();wurzel=token='';kopieKey=null;offen=[];S.vertraege=[];S.geladen=false;S.meldung='';S.blatt=null;S.angebot=null;zeichne()}
zeichne();gesichtSofort();
let weg=0;
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){weg=Date.now();return}
  if(token&&weg&&Date.now()-weg>5*60000){sperre();return gesichtSofort()}
  lade();
});
addEventListener('online',lade);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})).catch(()=>{});
