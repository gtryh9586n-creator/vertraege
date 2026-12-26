'use strict';
/* Fristen. Gleiche Regeln in notify.py (vertraege-daten): Änderungen immer an beiden Stellen.
   Alle Tage als 'JJJJ-MM-TT'. "ablauf" ist der letzte Vertragstag, "frist" der letzte Tag für den Eingang der Kündigung. */
const FRIST=(()=>{
  const p2=n=>String(n).padStart(2,'0');
  const iso=d=>d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate());
  const zerlege=s=>s.split('-').map(Number);
  const plusTage=(s,n)=>{const[y,m,d]=zerlege(s);return iso(new Date(Date.UTC(y,m-1,d+n)))};
  const plusMonate=(s,n)=>{const[y,m,d]=zerlege(s),letzter=new Date(Date.UTC(y,m+n,0)).getUTCDate();return iso(new Date(Date.UTC(y,m-1+n,Math.min(d,letzter))))};
  const abstand=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/864e5);
  const heute=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
  const verschiebe=(s,n,einheit)=>einheit==='Monate'?plusMonate(s,n):plusTage(s,n*(einheit==='Wochen'?7:1));
  /* nächster Kündigungstermin: {frist, ende} oder null */
  function naechste(v,h){
    const k=v.kuendigung||{};
    if(!k.ablauf||!['verlaengerung','jederzeit'].includes(k.modus)||!(k.frist>=0)||k.frist===null||k.frist==='')return null;
    const start=plusTage(k.ablauf,1),schritt=k.modus==='verlaengerung'?+k.verlaengerung||0:0;
    for(let i=0;i<600;i++){
      const tag=plusMonate(start,i*schritt),frist=plusTage(verschiebe(tag,-k.frist,k.einheit),-1);
      if(frist>=h)return{frist,ende:plusTage(tag,-1)};
      if(!schritt)return null;
    }
    return null;
  }
  /* jährlicher Vergleich: bleibt 14 Tage stehen, bis er als erledigt markiert ist */
  function vergleich(v,h){
    if(!v.vergleichAm)return null;
    for(let i=0;i<200;i++){const t=plusMonate(v.vergleichAm,i*12);if(t>=plusTage(h,-14)&&t!==v.verglichen)return t}
    return null;
  }
  /* alle anstehenden Termine eines Vertrags */
  function termine(v,h){
    const l=[],k=v.kuendigung||{};
    if(v.status==='gekuendigt')return l;
    const n=naechste(v,h);
    if(n)l.push({typ:'kuendigung',tag:n.frist,ende:n.ende,still:v.geprueft===n.frist});
    if(k.modus==='fest'&&k.ablauf&&k.ablauf>=h)l.push({typ:'ende',tag:k.ablauf,ende:k.ablauf,still:v.geprueft===k.ablauf});
    if(v.sonderBis&&v.sonderBis>=h)l.push({typ:'sonder',tag:v.sonderBis,still:false});
    const j=vergleich(v,h);if(j)l.push({typ:'vergleich',tag:j,still:false});
    return l.sort((a,b)=>a.tag.localeCompare(b.tag));
  }
  /* jederzeit kündbar: frühestes Ende, wenn die Kündigung heute eingeht */
  function fruehestens(v,h){
    const k=v.kuendigung||{};
    if(k.modus!=='jederzeit'||!(k.frist>=0)||k.frist===null||k.frist==='')return null;
    let e;
    const monatsletzter=s=>plusTage(plusMonate(s.slice(0,8)+'01',1),-1);
    if(k.zum==='werktag3'){
      let t=h.slice(0,8)+'01',n=0;
      for(;;t=plusTage(t,1)){if(new Date(t).getUTCDay()!==0)n++;if(n===3)break}
      e=monatsletzter(plusMonate(h.slice(0,8)+'01',k.frist-(h<=t?1:0)));
    }else{e=verschiebe(h,k.frist,k.einheit);if(k.zum==='monatsende')e=monatsletzter(e)}
    return k.ablauf&&k.ablauf>e?k.ablauf:e;
  }
  return{plusTage,plusMonate,abstand,heute,naechste,termine,fruehestens};
})();
if(typeof module!=='undefined')module.exports=FRIST;
