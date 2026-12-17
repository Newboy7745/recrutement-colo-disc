/* Zone admin : équipe idéale + CV des candidats.
   Chargé seulement à l'ouverture de la zone admin. Les données partagées (résultats, lecture des CV, CV)
   sont chiffrées dans data/ et ne s'ouvrent qu'avec les identifiants admin. */
(function(){
"use strict";
const ITER = 250000;
const $ = id => document.getElementById(id);
const norm = s => String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/\s+/g," ").trim();
const nameKey = r => norm(r.p+" "+r.n);
const LS = { exp:"disc_exp_v1", pick:"disc_team_pick_v1", seen:"disc_bundle_seen_v1" };
const lsGet = (k,d) => { try{ const v=JSON.parse(localStorage.getItem(k)); return v==null?d:v; }catch(e){ return d; } };
const lsSet = (k,v) => { try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };
const hex = u => Array.from(u).map(x=>x.toString(16).padStart(2,"0")).join("");
const MEMBER_COL = ["#1f2933","#8b5cf6","#e08a00"];
const LNAME = {D:"Dominance · Agir", I:"Influence · Entraîner", S:"Stabilité · Coopérer", C:"Conformité · Structurer"};

let PASS = "", KEYC = null, B = null, built = false, lastRadar = null;

/* ---------- chiffrement ---------- */
async function keyFor(salt){
  const h = hex(salt); if(KEYC && KEYC.h===h) return KEYC.k;
  const km = await crypto.subtle.importKey("raw", new TextEncoder().encode(PASS), "PBKDF2", false, ["deriveKey"]);
  const k = await crypto.subtle.deriveKey({name:"PBKDF2", salt, iterations:ITER, hash:"SHA-256"}, km, {name:"AES-GCM", length:256}, false, ["decrypt"]);
  KEYC = {h, k}; return k;
}
async function dec(buf){ const u=new Uint8Array(buf); return crypto.subtle.decrypt({name:"AES-GCM", iv:u.slice(16,28)}, await keyFor(u.slice(0,16)), u.slice(28)); }
async function fetchDec(path){ const r=await fetch(path,{cache:"no-cache"}); if(!r.ok) throw new Error("HTTP "+r.status); return dec(await r.arrayBuffer()); }

/* ---------- CV sur l'appareil (IndexedDB) ---------- */
function idb(){ return new Promise((ok,ko)=>{ const r=indexedDB.open("disc_cv",1); r.onupgradeneeded=()=>r.result.createObjectStore("cv"); r.onsuccess=()=>ok(r.result); r.onerror=()=>ko(r.error); }); }
async function idbDo(mode, fn){ const db=await idb(); return new Promise((ok,ko)=>{ const tx=db.transaction("cv",mode), st=tx.objectStore("cv"); const req=fn(st); tx.oncomplete=()=>ok(req&&req.result); tx.onerror=()=>ko(tx.error); }); }
const idbGet = k => idbDo("readonly", st=>st.get(k));
const idbPut = (k,v) => idbDo("readwrite", st=>st.put(v,k));
const idbDel = k => idbDo("readwrite", st=>st.delete(k));
async function idbAll(){ const db=await idb(); return new Promise((ok,ko)=>{ const out={}; const tx=db.transaction("cv","readonly"); const c=tx.objectStore("cv").openCursor(); c.onsuccess=()=>{ const cur=c.result; if(cur){ out[cur.key]=cur.value; cur.continue(); } }; tx.oncomplete=()=>ok(out); tx.onerror=()=>ko(tx.error); }); }
let LOCALCV = {};

/* ---------- lecture des fichiers (PDF, Word, images) ---------- */
const abs = u => new URL(u, location.href).href;
function loadJs(src){ return new Promise((ok,ko)=>{ const s=document.createElement("script"); s.src=src; s.onload=ok; s.onerror=ko; document.head.appendChild(s); }); }
let PDFJS=null, OCRW=null, SCORE=false;
async function pdfjs(){ if(PDFJS) return PDFJS; const m=await import(abs("lib/pdf.min.mjs")); m.GlobalWorkerOptions.workerSrc=abs("lib/pdf.worker.min.mjs"); PDFJS=m; return m; }
async function mammothLib(){ if(!window.mammoth) await loadJs("lib/mammoth.browser.min.js"); return window.mammoth; }
async function scorer(){ if(!SCORE){ await loadJs("lib/cvscore.js"); SCORE=true; } return window.scoreCv; }
async function ocr(img){
  if(!OCRW){ if(!window.Tesseract) await loadJs("lib/tesseract/tesseract.min.js");
    const base=abs("lib/tesseract/"); OCRW = await Tesseract.createWorker("fra", 1, {workerPath:base+"worker.min.js", corePath:base, langPath:base.replace(/\/$/,""), gzip:true}); }
  const r = await OCRW.recognize(img); return r.data.text||"";
}
const isPdf = (t,n) => t==="application/pdf" || /\.pdf$/i.test(n||"");
const isDocx = (t,n) => /wordprocessingml|msword/.test(t||"") || /\.docx?$/i.test(n||"");
const isImg = (t,n) => /^image\//.test(t||"") || /\.(jpe?g|png|webp|heic)$/i.test(n||"");
async function openPdf(blob){ const lib=await pdfjs(); return lib.getDocument({data:new Uint8Array(await blob.arrayBuffer())}).promise; }
async function renderPage(doc, i, scale){ const pg=await doc.getPage(i), vp=pg.getViewport({scale}); const cv=document.createElement("canvas"); cv.width=Math.ceil(vp.width); cv.height=Math.ceil(vp.height);
  const cx=cv.getContext("2d",{willReadFrequently:true}); cx.fillStyle="#fff"; cx.fillRect(0,0,cv.width,cv.height); await pg.render({canvasContext:cx, viewport:vp}).promise; return cv; }
function imageToCanvas(blob){ return new Promise((ok,ko)=>{ const u=URL.createObjectURL(blob), im=new Image(); im.onload=()=>{ const cv=document.createElement("canvas"); cv.width=im.naturalWidth; cv.height=im.naturalHeight; const cx=cv.getContext("2d",{willReadFrequently:true}); cx.fillStyle="#fff"; cx.fillRect(0,0,cv.width,cv.height); cx.drawImage(im,0,0); URL.revokeObjectURL(u); ok(cv); }; im.onerror=()=>{ URL.revokeObjectURL(u); ko(new Error("image")); }; im.src=u; }); }
async function textOf(blob, type, name){
  if(isPdf(type,name)){ const doc=await openPdf(blob); let t=""; const n=Math.min(doc.numPages,4);
    for(let i=1;i<=n;i++){ const c=await (await doc.getPage(i)).getTextContent(); t+=c.items.map(x=>x.str).join(" ")+"\n"; }
    if(t.replace(/\s/g,"").length<150){ t=""; for(let i=1;i<=n;i++) t+=await ocr(await renderPage(doc,i,2))+"\n"; }
    return t; }
  if(isDocx(type,name)){ const m=await mammothLib(); return (await m.extractRawText({arrayBuffer:await blob.arrayBuffer()})).value||""; }
  if(isImg(type,name)) return ocr(blob);
  return "";
}
async function analyzeLocal(key){
  const e=LOCALCV[key]; if(!e) return;
  toast("Lecture du CV de "+e.p+" "+String(e.n).toUpperCase()+"...", true);
  try{ const t=await textOf(e.blob, e.type, e.name); const sc=await scorer(); e.auto = t.replace(/\s/g,"").length>60 ? sc(t) : null; e.autoTried=true;
    await idbPut(key, e); LOCALCV=await idbAll();
    toast(e.auto ? "Note automatique de "+e.p+" : "+String(e.auto.exp).replace(".",",")+"/5" : "Texte du CV illisible : donnez une note à la main.");
  }catch(err){ e.autoTried=true; try{ await idbPut(key, e); LOCALCV=await idbAll(); }catch(e2){} toast("Le CV n'a pas pu être lu automatiquement : donnez une note à la main."); }
}
let toastT=null;
function toast(msg, stay){ let el=$("axToast"); if(!el){ el=document.createElement("div"); el.id="axToast"; document.body.appendChild(el); }
  el.textContent=msg; el.classList.add("on"); clearTimeout(toastT); if(!stay) toastT=setTimeout(()=>el.classList.remove("on"), 3500); }

/* ---------- import d'un résultat depuis un fichier ---------- */
function detectRibbon(cv){
  const w=cv.width, h=cv.height, data=cv.getContext("2d",{willReadFrequently:true}).getImageData(0,0,w,h).data;
  const P={D:[214,69,69],I:[232,168,0],S:[47,158,99],C:[47,111,208]}, Ls=["D","I","S","C"];
  const cls=i=>{ const r=data[i],g=data[i+1],b=data[i+2]; let best=null,bd=2300; for(const L of Ls){ const c=P[L], d=(r-c[0])*(r-c[0])+(g-c[1])*(g-c[1])+(b-c[2])*(b-c[2]); if(d<bd){bd=d;best=L;} } return best; };
  const minW=Math.max(6, w*0.012);
  const rowRuns=y=>{ const runs=[]; let cur=null, st=0;
    for(let x=0;x<=w;x++){ const L = x<w ? cls((y*w+x)*4) : null; if(L!==cur){ if(cur && x-st>=minW) runs.push({L:cur,x0:st,x1:x}); cur=L; st=x; } }
    if(runs.length!==16) return null;
    const ws=runs.map(r=>r.x1-r.x0), mx=Math.max(...ws), mn=Math.min(...ws), avg=ws.reduce((a,b)=>a+b,0)/16;
    if(mx/mn>1.4) return null;
    for(let i=1;i<16;i++){ const g=runs[i].x0-runs[i-1].x1; if(g<1 || g>avg*0.7) return null; }
    return runs.map(r=>r.L).join(""); };
  for(let y=0;y<h-4;y++){ const a=rowRuns(y); if(a && rowRuns(y+2)===a) return a; }
  return null;
}
function splitName(s){
  const parts=String(s||"").replace(/[_]+/g," ").replace(/\s*\(\d+\)\s*$/,"").trim().split(/\s+/).filter(Boolean); if(parts.length<2) return null;
  let k=parts.length; while(k>1 && /^[A-ZÀ-Ý][A-ZÀ-Ý'’-]+$/.test(parts[k-1])) k--;
  if(k===parts.length) k=parts.length-1;
  return {p:parts.slice(0,k).join(" "), n:parts.slice(k).join(" ")};
}
function nameFromFile(fn){ const m=String(fn).replace(/_/g," ").match(/(?:mon profil|rapport candidat|rapport dacm|rapport|resultats?|résultats?)\s*[-–_ ]+\s*(.+?)\.(?:pdf|png|jpe?g|webp)$/i); return m ? splitName(m[1].replace(/_-_/g," ")) : null; }
async function importFiles(files){
  let added=0, found=0; const notes=[];
  for(const f of files){
    const name=f.name||"fichier", type=f.type||"";
    try{
      if(/^text\/|message/.test(type) || /\.(txt|eml|html?)$/i.test(name)){ const r=importText(await f.text()); added+=r.added; found+=r.seen; if(!r.seen) notes.push(name+" : aucun résultat dans ce texte"); continue; }
      let d=null;
      if(isPdf(type,name)){
        const doc=await openPdf(f);
        try{ const md=await doc.getMetadata(), k=((md.info&&(md.info.Keywords||md.info.Subject))||""), m=k.match(/disc:(\S+)/); if(m) d=parseReport(m[1]); }catch(e){}
        for(let i=1; !d && i<=Math.min(doc.numPages,4); i++){ const a=detectRibbon(await renderPage(doc,i,2)); if(a) d={a}; }
      } else if(isImg(type,name)){ const a=detectRibbon(await imageToCanvas(f)); if(a) d={a}; }
      if(!d){ notes.push(name+" : je n'y trouve pas les 16 réponses"); continue; }
      if(!d.p){ let nm=nameFromFile(name);
        if(!nm){ const ans=prompt("Prénom et NOM du candidat pour le fichier « "+name+" » :",""); nm=splitName(ans); }
        if(!nm){ notes.push(name+" : nom du candidat manquant"); continue; }
        d.p=nm.p; d.n=nm.n; }
      if(!d.t) d.t=new Date(f.lastModified||Date.now()).toISOString();
      found++;
      const dup=loadRecords().some(r=>r.m==="reel" && nameKey(r)===nameKey(d) && r.a===d.a);
      if(dup){ notes.push(d.p+" "+String(d.n).toUpperCase()+" : déjà dans la liste"); continue; }
      saveRecord({m:"reel",p:d.p,n:d.n,a:d.a,t:d.t}); added++; notes.push(d.p+" "+String(d.n).toUpperCase()+" ajouté(e) ✓");
    }catch(err){ notes.push(name+" : fichier illisible"); }
  }
  return { added, found, msg: notes.join(" · ") || "Aucun résultat trouvé." };
}

/* ---------- ouverture ---------- */
async function checkUpdate(){
  try{
    const cur=(document.querySelector('meta[name="app-version"]')||{}).content||"";
    const t=await (await fetch("index.html?nc="+Date.now(),{cache:"no-store"})).text();
    const m=t.match(/name="app-version" content="([^"]+)"/);
    if(m && m[1]!==cur && sessionStorage.getItem("disc_upd")!==m[1]){
      sessionStorage.setItem("disc_upd", m[1]);
      toast("Nouvelle version de la zone admin : mise à jour en cours. Retapez ensuite vos identifiants.", true);
      setTimeout(()=>location.replace(location.pathname+"?maj="+Date.now()), 1500);
      return true;
    }
  }catch(e){}
  return false;
}
window.AdminX = { importFiles, unlock: async function(pass){
  PASS = pass; build();
  if(await checkUpdate()) return;
  setStatus("Chargement des données de l'équipe...");
  try{ LOCALCV = await idbAll(); }catch(e){ LOCALCV = {}; }
  (async()=>{ for(const k of Object.keys(LOCALCV)){ if(!LOCALCV[k].autoTried) await analyzeLocal(k); } })();
  try{
    B = JSON.parse(new TextDecoder().decode(await fetchDec("data/equipe.bin")));
    const seen = new Set(lsGet(LS.seen, [])); let added = 0;
    (B.records||[]).forEach(x=>{ const d=parseReport(x.link); if(!d) return; const k=d.p+"|"+d.n+"|"+d.a+"|"+d.t;
      if(!seen.has(k)){ const before=loadRecords().length; saveRecord({m:"reel",p:d.p,n:d.n,a:d.a,t:d.t}); if(loadRecords().length>before) added++; seen.add(k); } });
    lsSet(LS.seen, Array.from(seen));
    setStatus(added ? added+" résultat(s) ajouté(s) automatiquement à la liste des réels." : "");
  }catch(e){ B = null; setStatus("Les données de l'équipe n'ont pas pu être ouvertes sur cet appareil."); }
}};
function setStatus(t){ const e=$("axStatus"); if(e){ e.textContent=t; e.classList.toggle("hidden", !t); } }

/* ---------- interface ---------- */
function build(){
  if(built) return; built = true;
  const css = document.createElement("style"); css.textContent = CSS; document.head.appendChild(css);
  const acts = document.querySelector("#screenAdmin .actions");
  const bT = document.createElement("button"); bT.className="btn tx-cta"; bT.id="btnTeam"; bT.innerHTML="✨ Équipe idéale";
  const bC = document.createElement("button"); bC.className="btn ghost"; bC.id="btnCvs"; bC.textContent="CV des candidats";
  acts.prepend(bC); acts.prepend(bT);
  const st = document.createElement("p"); st.id="axStatus"; st.className="ax-status hidden"; acts.after(st);
  const wrap = document.querySelector(".wrap");
  wrap.insertAdjacentHTML("beforeend", TEAM_HTML + CV_HTML);
  document.body.insertAdjacentHTML("beforeend", VIEWER_HTML);
  SCREENS.push("screenTeam","screenCv");
  bT.addEventListener("click", ()=>{ show("screenTeam"); renderTeam(); });
  bC.addEventListener("click", ()=>{ show("screenCv"); renderCv(); });
  $("txBack").addEventListener("click", ()=>show("screenAdmin"));
  $("cvBack").addEventListener("click", ()=>show("screenAdmin"));
  $("txToCv").addEventListener("click", ()=>{ show("screenCv"); renderCv(); });
  $("cvToTeam").addEventListener("click", ()=>{ show("screenTeam"); renderTeam(); });
  $("screenTeam").addEventListener("click", onTeamClick);
  $("screenCv").addEventListener("click", onCvClick);
  $("screenCv").addEventListener("change", onCvChange);
  $("cvAddBtn").addEventListener("click", addNewCv);
  $("vwClose").addEventListener("click", closeViewer);
  $("viewer").addEventListener("click", e=>{ if(e.target.id==="viewer") closeViewer(); });
}

/* ---------- données ---------- */
function model(){
  const recs = loadRecords().filter(r=>r.m==="reel");
  const latest = {};
  recs.forEach(r=>{ const k=nameKey(r); if(!latest[k] || (r.t||"")>(latest[k].t||"")) latest[k]=r; });
  const excl = new Set((B&&B.exclude)||[]);
  const PEOPLE = (B&&B.people)||{};
  const expLocal = lsGet(LS.exp, {});
  const team = ((B&&B.team)||[]).map((t,i)=>({ key:t.key, p:t.p, n:t.n, role:t.role, facts:t.facts||[], rec:latest[t.key]||null, col:MEMBER_COL[i]||"#555" }));
  const teamKeys = new Set(team.map(t=>t.key));
  const autoOf = k => LOCALCV[k] && LOCALCV[k].auto ? LOCALCV[k].auto : null;
  const expOf = k => (k in expLocal) ? expLocal[k] : autoOf(k) ? autoOf(k).exp : (PEOPLE[k] && PEOPLE[k].exp!=null ? PEOPLE[k].exp : null);
  const factsOf = k => autoOf(k) ? autoOf(k).facts : ((PEOPLE[k]||{}).facts||[]);
  const warnOf = k => autoOf(k) ? (autoOf(k).warn||"") : ((PEOPLE[k]||{}).warn||"");
  const cands = Object.keys(latest).filter(k=>!excl.has(k) && !teamKeys.has(k)).map(k=>{
    const r=latest[k], P=PEOPLE[k]||{};
    return { key:k, p:r.p, n:r.n, rec:r, exp:expOf(k), facts:factsOf(k), warn:warnOf(k), cv:P.cv||null, local:!!LOCALCV[k] };
  });
  const waiting = [];
  Object.keys(PEOPLE).forEach(k=>{ if(!latest[k] && !teamKeys.has(k)){ const P=PEOPLE[k]; waiting.push({key:k,p:P.p,n:P.n,exp:expOf(k),facts:factsOf(k),warn:warnOf(k),cv:P.cv||null,local:!!LOCALCV[k]}); } });
  Object.keys(LOCALCV).forEach(k=>{ if(!latest[k] && !PEOPLE[k] && !teamKeys.has(k)){ const L=LOCALCV[k]; waiting.push({key:k,p:L.p,n:L.n,exp:expOf(k),facts:factsOf(k),warn:warnOf(k),cv:null,local:true}); } });
  return { team, cands, waiting, latest };
}
const scoresOf = r => score(r.a.split(""));
function evaluate(c, known){
  const tot={D:0,I:0,S:0,C:0}; known.forEach(s=>LET4.forEach(L=>tot[L]+=s[L]));
  const base = Object.assign({}, tot);
  const sc = scoresOf(c.rec); LET4.forEach(L=>tot[L]+=sc[L]);
  const n = known.length+1, ideal = 4*n; let dev=0; LET4.forEach(L=>dev+=Math.abs(tot[L]-ideal));
  const comp = Math.max(0, Math.min(1, 1-dev/(12*n)));
  const e = c.exp==null ? 0.5 : c.exp/5;
  const reasons = [];
  const m = known.length;
  if(m){
    LET4.forEach(L=>{ if(sc[L]>=5 && base[L] < 4*m) reasons.push({t:"Apporte "+LETTERS[L].name.toLowerCase()+" ("+LETTERS[L].verb+")", good:true, L}); });
    LET4.forEach(L=>{ if(sc[L]>=7 && base[L] >= 4*m) reasons.push({t:"Renforce surtout "+LETTERS[L].name.toLowerCase()+", déjà présente", good:false, L}); });
  }
  return { comp, e, total: .5*comp + .5*e, sc, tot, n, reasons };
}
function classify(list){
  const fit = c => c.exp!=null && c.exp>=3;
  const sorted = list.slice().sort((a,b)=>b.ev.total-a.ev.total);
  const top = sorted.filter(fit).slice(0,4);
  const rest = sorted.filter(c=>!top.includes(c));
  const unfit = rest.filter(c=>c.exp!=null && c.exp<3);
  const others = rest.filter(c=>!unfit.includes(c));
  const nLow = Math.max(0, 4-unfit.length);
  const low = others.slice(Math.max(0, others.length-nLow)).concat(unfit).sort((a,b)=>b.ev.total-a.ev.total);
  const mid = others.filter(c=>!low.includes(c));
  return { top, mid, low };
}

/* ---------- dessin ---------- */
const pct = x => Math.round(x*100);
function stars(v){ if(v==null) return '<span class="tx-nostar">note à donner</span>'; let s=""; for(let i=1;i<=5;i++){ s+= v>=i ? "★" : (v>=i-.5 ? '<span class="half">★</span>' : '<span class="off">★</span>'); } return '<span class="tx-stars">'+s+'</span> <b>'+String(v).replace(".",",")+'/5</b>'; }
function miniBars(sc){ return '<div class="tx-mini">'+LET4.map(L=>'<span title="'+LNAME[L]+'"><i style="background:'+COL[L]+';height:'+(4+sc[L]*3)+'px"></i><em>'+L+sc[L]+'</em></span>').join("")+'</div>'; }
function avatar(p,n,sc,col){
  const ini=(String(p).charAt(0)+String(n).charAt(0)).toUpperCase();
  let bg="#cfd5e1"; if(sc){ const r=ranking(sc); bg="linear-gradient(135deg,"+COL[r[0]]+","+COL[r[1]]+")"; }
  return '<div class="tx-av" style="background:'+bg+';box-shadow:0 0 0 3px #fff,0 0 0 5px '+col+'">'+esc(ini)+'</div>';
}
function memberTile(m, i, pending){
  const sc = m.rec ? scoresOf(m.rec) : null;
  return '<div class="tx-tile'+(pending?' pending':'')+'" style="--d:'+(i*120)+'ms">'+
    avatar(m.p,m.n,sc,m.col)+
    '<div class="tx-tname">'+esc(m.p)+' <b>'+esc(String(m.n).toUpperCase())+'</b></div>'+
    '<div class="tx-role" style="color:'+m.col+'">'+esc(m.role)+'</div>'+
    (sc ? miniBars(sc)+'<div class="tx-prof">'+esc(profileText(sc))+'</div>' : '<div class="tx-wait"><span class="dot"></span>Questionnaire attendu</div>')+
    '<ul class="tx-facts">'+m.facts.map(f=>'<li>'+esc(f)+'</li>').join("")+'</ul>'+
    (m.rec ? '<a class="tx-link" href="'+rapportUrl(m.rec)+'" target="_blank" rel="noopener">Voir le rapport</a>' : '')+
  '</div>';
}
function slotTile(c, i){
  if(!c) return '<div class="tx-tile slot" style="--d:'+(i*120)+'ms"><div class="tx-av q">?</div><div class="tx-tname">3<sup>e</sup> animateur</div><div class="tx-role">À choisir</div><p class="muted" style="font-size:.82rem;margin:8px 0 0">Touchez « Placer dans l\'équipe » sur un candidat pour voir l\'équipe complète.</p></div>';
  const sc=scoresOf(c.rec);
  return '<div class="tx-tile chosen pop" style="--d:0ms">'+avatar(c.p,c.n,sc,MEMBER_COL[2])+
    '<div class="tx-tname">'+esc(c.p)+' <b>'+esc(String(c.n).toUpperCase())+'</b></div>'+
    '<div class="tx-role" style="color:'+MEMBER_COL[2]+'">3<sup>e</sup> animateur · choix provisoire</div>'+
    miniBars(sc)+'<div class="tx-prof">'+esc(profileText(sc))+'</div>'+
    '<button class="btn small ghost" data-unpick="1" style="margin-top:8px">Retirer</button></div>';
}
function radar(series){
  const cx=150, cy=150, R=112, MAX=10, ax={D:[0,-1],I:[1,0],S:[0,1],C:[-1,0]};
  const pt=(L,v)=>[cx+ax[L][0]*R*Math.min(v,MAX)/MAX, cy+ax[L][1]*R*Math.min(v,MAX)/MAX];
  const poly=vals=>LET4.map(L=>pt(L,vals[L]).map(x=>x.toFixed(1)).join(",")).join(" ");
  const rings=[2.5,5,7.5,10].map(v=>'<polygon points="'+poly({D:v,I:v,S:v,C:v})+'" fill="none" stroke="#e3e7ef"/>').join("");
  const ideal='<polygon points="'+poly({D:4,I:4,S:4,C:4})+'" fill="none" stroke="#98a2b3" stroke-dasharray="4 4" stroke-width="1.5"/>';
  const axes=LET4.map(L=>{ const [x,y]=pt(L,MAX), lx=cx+ax[L][0]*(R+24), ly=cy+ax[L][1]*(R+20);
    return '<line x1="'+cx+'" y1="'+cy+'" x2="'+x+'" y2="'+y+'" stroke="#e3e7ef"/><circle cx="'+lx+'" cy="'+ly+'" r="14" fill="'+COL[L]+'"/><text x="'+lx+'" y="'+(ly+5)+'" text-anchor="middle" fill="#fff" font-weight="700" font-size="14">'+L+'</text>'; }).join("");
  const shapes=series.map((s,i)=>'<polygon class="rp" data-i="'+i+'" points="'+poly(s.v)+'" fill="'+s.col+(s.fill?'2e':'10')+'" stroke="'+s.col+'" stroke-width="'+(s.fill?3:2)+'" stroke-linejoin="round" '+(s.dash?'stroke-dasharray="6 4"':'')+'/>').join("");
  return { html:'<svg viewBox="-14 -4 328 308" class="tx-radar">'+rings+ideal+axes+shapes+'</svg>', poly };
}
function animateRadar(series){
  const box=$("txRadarBox"); const r=radar(series);
  const prev = lastRadar; lastRadar = series.map(s=>Object.assign({},s.v));
  if(!prev){ box.innerHTML=r.html; return; }
  box.innerHTML = radar(series.map((s,i)=>Object.assign({},s,{v:prev[i]||{D:0,I:0,S:0,C:0}}))).html;
  const els=box.querySelectorAll(".rp"), t0=performance.now(), dur=650;
  const step=now=>{ const k=Math.min(1,(now-t0)/dur), e=1-Math.pow(1-k,3);
    els.forEach((el,i)=>{ const a=prev[i]||{D:0,I:0,S:0,C:0}, b=series[i].v, v={}; LET4.forEach(L=>v[L]=a[L]+(b[L]-a[L])*e); el.setAttribute("points", r.poly(v)); });
    if(k<1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function card(c, i, rank, kind, pickKey){
  const ev=c.ev, sc=ev.sc, t=pct(ev.total), ringCol = kind==="top"?"#16a34a":(kind==="low"?"#dc2626":"#e08a00");
  const medal = kind==="top" ? ["🥇","🥈","🥉","🏅"][rank]||"🏅" : "";
  const chips = ev.reasons.map(r=>'<span class="tx-chip '+(r.good?'good':'meh')+'"><i style="background:'+COL[r.L]+'"></i>'+esc(r.t)+'</span>').join("") +
    (c.warn ? '<span class="tx-chip warn">⚠️ '+esc(c.warn)+'</span>' : '') +
    (c.exp==null ? '<span class="tx-chip warn">Donnez une note d\'expérience pour le classer</span>' : '');
  const picked = pickKey===c.key;
  return '<article class="tx-card '+kind+(picked?' picked':'')+'" style="--d:'+(i*80)+'ms" data-key="'+esc(c.key)+'">'+
    '<div class="tx-ch">'+(medal?'<span class="tx-medal">'+medal+'</span>':'')+
      '<div class="tx-who"><div class="tx-cname">'+esc(c.p)+' <b>'+esc(String(c.n).toUpperCase())+'</b></div><div class="tx-prof">'+esc(profileText(sc))+'</div></div>'+
      '<div class="tx-ring" style="--rc:'+ringCol+'" data-to="'+t+'"><span>0</span><small>%</small></div></div>'+
    miniBars(sc)+
    '<div class="tx-meter"><span>Complémentarité avec l\'équipe</span><div class="tx-track"><div class="tx-fill" style="--w:'+pct(ev.comp)+'%;background:linear-gradient(90deg,#2f6fd0,#2f9e63)"></div></div><b>'+pct(ev.comp)+' %</b></div>'+
    '<div class="tx-meter"><span>Expérience pour ce séjour</span><div class="tx-exp">'+stars(c.exp)+'</div></div>'+
    (chips?'<div class="tx-chips">'+chips+'</div>':'')+
    (c.facts.length?'<details class="tx-more"><summary>Ce que dit son CV</summary><ul>'+c.facts.map(f=>'<li>'+esc(f)+'</li>').join("")+'</ul></details>':'')+
    '<div class="tx-acts">'+(picked?'<button class="btn small ghost" data-unpick="1">Retirer de l\'équipe</button>':'<button class="btn small" data-pick="'+esc(c.key)+'">Placer dans l\'équipe</button>')+
      '<a class="btn small ghost" href="'+rapportUrl(c.rec)+'" target="_blank" rel="noopener">Rapport</a>'+
      ((c.cv||c.local)?'<button class="btn small ghost" data-cv="'+esc(c.key)+'">CV</button>':'')+'</div>'+
  '</article>';
}
function waitCard(w, i){
  return '<article class="tx-card wait" style="--d:'+(i*80)+'ms">'+
    '<div class="tx-ch"><div class="tx-who"><div class="tx-cname">'+esc(w.p)+' <b>'+esc(String(w.n).toUpperCase())+'</b></div><div class="tx-prof">Profil DISC inconnu : questionnaire pas encore rempli</div></div><div class="tx-hour">⏳</div></div>'+
    '<div class="tx-meter"><span>Expérience pour ce séjour</span><div class="tx-exp">'+stars(w.exp)+'</div></div>'+
    (w.facts.length?'<details class="tx-more"><summary>Ce que dit son CV</summary><ul>'+w.facts.map(f=>'<li>'+esc(f)+'</li>').join("")+'</ul></details>':'')+
    '<div class="tx-acts"><button class="btn small" data-copylink="1">Copier le lien du questionnaire</button>'+((w.cv||w.local)?'<button class="btn small ghost" data-cv="'+esc(w.key)+'">CV</button>':'')+'</div>'+
  '</article>';
}
function renderTeam(){
  if(!B){ $("txBody").innerHTML='<p class="muted">Les données de l\'équipe ne sont pas encore chargées. Revenez dans un instant.</p>'; return; }
  const M = model();
  const known = M.team.filter(t=>t.rec).map(t=>scoresOf(t.rec));
  M.cands.forEach(c=>c.ev=evaluate(c, known));
  const pickKey = lsGet(LS.pick, ""); const pick = M.cands.find(c=>c.key===pickKey) || null;
  const G = classify(M.cands);
  const missing = M.team.filter(t=>!t.rec);
  $("txSub").innerHTML = missing.length
    ? 'Classement <b>provisoire</b> : calculé avec '+esc(M.team.filter(t=>t.rec).map(t=>t.p).join(" et ")||"personne")+'. Il se recalcule tout seul dès que le résultat de '+esc(missing.map(t=>t.p+" "+String(t.n).toUpperCase()).join(", "))+' est ajouté.'
    : 'Classement calculé avec toute l\'équipe déjà positionnée.';
  /* équipe */
  $("txTeam").innerHTML = M.team.map((m,i)=>memberTile(m,i,!m.rec)).join("") + slotTile(pick, M.team.length);
  /* équilibre */
  const members = M.team.filter(t=>t.rec).map(t=>({v:scoresOf(t.rec), col:t.col}));
  if(pick) members.push({v:scoresOf(pick.rec), col:MEMBER_COL[2]});
  const n = members.length || 1, tot={D:0,I:0,S:0,C:0}; members.forEach(m=>LET4.forEach(L=>tot[L]+=m.v[L]));
  const avg={}; LET4.forEach(L=>avg[L]=tot[L]/n);
  const series = [{v:avg, col:"#0ea5a4", fill:true}].concat(members.map(m=>({v:m.v,col:m.col,dash:true})));
  animateRadar(series);
  $("txLegend").innerHTML = '<span><i style="background:#0ea5a4"></i>Moyenne de l\'équipe</span>'+M.team.filter(t=>t.rec).map(t=>'<span><i style="background:'+t.col+'"></i>'+esc(t.p)+'</span>').join("")+(pick?'<span><i style="background:'+MEMBER_COL[2]+'"></i>'+esc(pick.p)+'</span>':'')+'<span><i class="dash"></i>Équilibre idéal</span>';
  const ideal = 4*n;
  $("txBars").innerHTML = LET4.map(L=>{ const w=Math.min(100, tot[L]/(ideal*2)*100);
    return '<div class="tx-brow"><span class="tx-bl"><span class="badge" style="background:'+COL[L]+'">'+L+'</span>'+LNAME[L]+'</span><div class="tx-btrack"><div class="tx-bfill" style="--w:'+w+'%;background:'+COL[L]+'"></div><div class="tx-bideal" title="Équilibre idéal"></div></div><b>'+tot[L]+'</b></div>'; }).join("");
  const low = LET4.filter(L=>tot[L] < ideal*0.8), high = LET4.filter(L=>tot[L] > ideal*1.35);
  $("txGap").innerHTML = members.length===0 ? "" :
    (low.length ? '🔎 Il manque surtout à l\'équipe : <b>'+low.map(L=>LETTERS[L].name+" ("+LETTERS[L].verb+")").join(", ")+'</b>.' : '✅ L\'équipe est bien répartie sur les 4 styles.') +
    (high.length ? ' Déjà très présent : '+high.map(L=>LETTERS[L].name).join(", ")+'.' : '');
  /* classement */
  const sec = (id, arr, kind, empty) => { $(id).innerHTML = arr.length ? arr.map((c,i)=>card(c,i,i,kind,pickKey)).join("") : '<p class="muted">'+empty+'</p>'; };
  sec("txTop", G.top, "top", "Aucun candidat ne convient encore assez pour être dans ce groupe.");
  sec("txMid", G.mid, "mid", "Personne entre les deux pour l'instant.");
  sec("txLow", G.low, "low", "Personne dans ce groupe pour l'instant.");
  $("txMidWrap").classList.toggle("hidden", !G.mid.length);
  $("txWait").innerHTML = M.waiting.length ? M.waiting.sort((a,b)=>(b.exp||0)-(a.exp||0)).map(waitCard).join("") : '<p class="muted">Aucun.</p>';
  $("txCount").textContent = M.cands.length+" questionnaire(s) · "+M.waiting.length+" CV sans questionnaire";
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    document.querySelectorAll("#screenTeam .tx-fill, #screenTeam .tx-bfill").forEach(el=>el.classList.add("go"));
    document.querySelectorAll("#screenTeam .tx-ring").forEach(el=>countUp(el));
  }));
}
function countUp(el){
  const to=+el.dataset.to, sp=el.querySelector("span"), t0=performance.now(), dur=1100;
  const step=now=>{ const k=Math.min(1,(now-t0)/dur), e=1-Math.pow(1-k,3), v=Math.round(to*e); sp.textContent=v; el.style.setProperty("--p", v); if(k<1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function onTeamClick(e){
  const t=e.target.closest("[data-pick],[data-unpick],[data-cv],[data-copylink]"); if(!t) return;
  if(t.dataset.pick){ lsSet(LS.pick, t.dataset.pick); renderTeam(); $("txTeam").scrollIntoView({behavior:"smooth", block:"start"}); }
  else if(t.dataset.unpick){ lsSet(LS.pick, ""); renderTeam(); }
  else if(t.dataset.cv){ openCv(t.dataset.cv); }
  else if(t.dataset.copylink){ copyText("https://tinyurl.com/recrutement-colo", t); }
}
function copyText(txt, btn){
  const done=()=>{ const o=btn.textContent; btn.textContent="Lien copié ✓"; setTimeout(()=>btn.textContent=o, 1800); };
  if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(txt).then(done, ()=>{ prompt("Copiez le lien :", txt); }); }
  else prompt("Copiez le lien :", txt);
}

/* ---------- CV ---------- */
function cvRows(){
  const M = model(); const rows = {};
  M.cands.forEach(c=>rows[c.key]={key:c.key,p:c.p,n:c.n,quiz:true,cv:c.cv,exp:c.exp});
  M.waiting.forEach(w=>rows[w.key]={key:w.key,p:w.p,n:w.n,quiz:false,cv:w.cv,exp:w.exp});
  return Object.values(rows).sort((a,b)=>a.n.localeCompare(b.n,"fr"));
}
function srcTag(k, expLocal){
  if(k in expLocal) return '<span class="cv-src man">ta note</span>';
  const L=LOCALCV[k]; if(L && L.auto) return '<span class="cv-src auto">auto</span>';
  if(!L && B && B.people && B.people[k] && B.people[k].auto) return '<span class="cv-src auto">auto</span>';
  if(L && !L.autoTried) return '<span class="cv-src run">lecture...</span>';
  return '';
}
function renderCv(){
  const rows = cvRows(), expLocal = lsGet(LS.exp, {});
  const opts = v => '<option value="">-</option>'+[0,0.5,1,1.5,2,2.5,3,3.5,4,4.5,5].map(x=>'<option value="'+x+'"'+(v===x?' selected':'')+'>'+String(x).replace(".",",")+'</option>').join("");
  $("cvList").innerHTML = rows.length ? rows.map((r,i)=>{
    const loc = !!LOCALCV[r.key], shared = !!(r.cv && B && B.cv && B.cv[r.cv]);
    const cvTag = loc ? '<span class="cv-tag dev">CV sur cet appareil</span>' : (shared ? '<span class="cv-tag ok">CV enregistré</span>' : '<span class="cv-tag no">Pas de CV</span>');
    return '<div class="cv-row" style="--d:'+(i*40)+'ms"><div class="cv-main"><div class="tx-cname">'+esc(r.p)+' <b>'+esc(String(r.n).toUpperCase())+'</b></div>'+
      '<div class="cv-tags">'+(r.quiz?'<span class="cv-tag ok">Questionnaire ✓</span>':'<span class="cv-tag wait">Questionnaire attendu</span>')+cvTag+'</div></div>'+
      '<div class="cv-ctrl"><label class="cv-exp">Expérience <select data-exp="'+esc(r.key)+'">'+opts(r.exp)+'</select>/5 '+srcTag(r.key, expLocal)+'</label>'+
      ((loc||shared)?'<button class="btn small" data-cv="'+esc(r.key)+'">Voir</button>':'')+
      '<label class="btn small ghost cv-up">'+(loc||shared?'Remplacer':'Ajouter')+'<input type="file" accept="image/*,application/pdf,.doc,.docx" data-up="'+esc(r.key)+'" data-p="'+esc(r.p)+'" data-n="'+esc(r.n)+'" hidden></label>'+
      (loc?'<button class="btn small ghost" data-delcv="'+esc(r.key)+'" style="color:#d64545">Retirer</button>':'')+'</div></div>';
  }).join("") : '<p class="muted">Aucun candidat pour l\'instant.</p>';
}
async function onCvClick(e){
  const t=e.target.closest("[data-cv],[data-delcv]"); if(!t) return;
  if(t.dataset.cv) openCv(t.dataset.cv);
  if(t.dataset.delcv){ if(!confirm("Retirer le CV ajouté sur cet appareil ?")) return; await idbDel(t.dataset.delcv); LOCALCV=await idbAll(); renderCv(); }
}
async function onCvChange(e){
  const t=e.target;
  if(t.dataset.exp!==undefined){ const m=lsGet(LS.exp,{}); if(t.value==="") delete m[t.dataset.exp]; else m[t.dataset.exp]=parseFloat(t.value); lsSet(LS.exp,m); renderCv(); }
  if(t.dataset.up!==undefined && t.files && t.files[0]){ await saveLocalCv(t.dataset.up, t.dataset.p, t.dataset.n, t.files[0]); renderCv(); }
}
async function saveLocalCv(key, p, n, file){
  await idbPut(key, {p, n, name:file.name, type:file.type||"application/octet-stream", blob:file, added:new Date().toISOString()});
  LOCALCV = await idbAll();
  analyzeLocal(key).then(()=>{ if(!$("screenCv").classList.contains("hidden")) renderCv(); if(!$("screenTeam").classList.contains("hidden")) renderTeam(); });
}
async function addNewCv(){
  const p=$("cvNewP").value.trim(), n=$("cvNewN").value.trim(), f=$("cvNewF").files[0];
  if(!p||!n||!f){ $("cvNewMsg").textContent="Indiquez le prénom, le nom et choisissez le fichier."; return; }
  await saveLocalCv(norm(p+" "+n), p, n, f);
  $("cvNewP").value=""; $("cvNewN").value=""; $("cvNewF").value=""; $("cvNewMsg").textContent="CV ajouté ✓"; renderCv();
}
async function openCv(key){
  const vw=$("viewer"), body=$("vwBody"); vw.classList.remove("hidden"); document.body.style.overflow="hidden";
  body.innerHTML='<p class="vw-load">Ouverture du CV...</p>'; $("vwDl").classList.add("hidden");
  const M=model(); const who = M.cands.concat(M.waiting).find(x=>x.key===key);
  $("vwTitle").textContent = who ? who.p+" "+String(who.n).toUpperCase() : "CV";
  try{
    const loc = LOCALCV[key];
    if(loc){
      const url=URL.createObjectURL(loc.blob); setDl(url, loc.name||"CV");
      if(isImg(loc.type, loc.name)){ body.innerHTML='<img src="'+url+'" alt="CV">'; return; }
      if(isPdf(loc.type, loc.name)){ const doc=await openPdf(loc.blob); const out=[];
        for(let i=1;i<=Math.min(doc.numPages,6);i++){ out.push('<img src="'+(await renderPage(doc,i,2)).toDataURL("image/jpeg",0.85)+'" alt="CV page '+i+'">'); }
        body.innerHTML=out.join(""); return; }
      if(isDocx(loc.type, loc.name)){ const m=await mammothLib(); const r=await m.convertToHtml({arrayBuffer:await loc.blob.arrayBuffer()}); body.innerHTML='<div class="vw-doc">'+r.value+'</div>'; return; }
      body.innerHTML='<p class="vw-load">Ce type de fichier ne peut pas s\'afficher ici : utilisez « Télécharger ».</p>'; return;
    }
    const P=(B&&B.people&&B.people[key])||{}, F=P.cv&&B.cv[P.cv];
    if(!F){ body.innerHTML='<p class="vw-load">Pas de CV pour cette personne.</p>'; return; }
    const imgs=[]; for(const id of F.imgs){ imgs.push(URL.createObjectURL(new Blob([await fetchDec("data/cv/"+id+".bin")],{type:"image/jpeg"}))); }
    body.innerHTML = imgs.map(u=>'<img src="'+u+'" alt="CV">').join("");
    if(F.orig){ const u=URL.createObjectURL(new Blob([await fetchDec("data/cv/"+F.orig+".bin")],{type:F.origType})); setDl(u, F.origName); }
  }catch(err){ body.innerHTML='<p class="vw-load">Le CV n\'a pas pu être ouvert.</p>'; }
}
function setDl(url, name){ const a=$("vwDl"); a.href=url; a.download=name; a.classList.remove("hidden"); }
function closeViewer(){ $("viewer").classList.add("hidden"); $("vwBody").innerHTML=""; document.body.style.overflow=""; }

/* ---------- gabarits ---------- */
const TEAM_HTML = `
<section id="screenTeam" class="card hidden tx">
  <div class="tx-top"><div><div class="tx-kicker">Séjour Sofia / Istanbul · août 2027</div><h1>Équipe idéale</h1></div>
    <div class="tx-topbtn"><button class="btn small ghost" id="txToCv">CV</button><button class="btn small ghost" id="txBack">Retour</button></div></div>
  <p class="muted" id="txSub"></p>
  <div id="txBody">
    <div class="tx-team" id="txTeam"></div>
    <div class="tx-balance">
      <div class="tx-rcol"><div id="txRadarBox"></div><div class="tx-legend" id="txLegend"></div></div>
      <div class="tx-bcol"><h2>Équilibre de l'équipe</h2><p class="muted" style="font-size:.85rem">Total des 16 réponses de chaque membre, par style. Le trait marque l'équilibre idéal.</p><div id="txBars"></div><p class="tx-gap" id="txGap"></p></div>
    </div>
    <div class="tx-count" id="txCount"></div>
    <h2 class="tx-sec gold"><span>🏆</span>Les 4 qui complètent le mieux l'équipe</h2><div id="txTop" class="tx-grid"></div>
    <div id="txMidWrap"><h2 class="tx-sec"><span>⚖️</span>Entre les deux</h2><div id="txMid" class="tx-grid"></div></div>
    <h2 class="tx-sec red"><span>🔻</span>Ceux qui conviennent le moins</h2><div id="txLow" class="tx-grid"></div>
    <h2 class="tx-sec wait"><span>📄</span>CV reçus, questionnaire pas encore fait</h2><div id="txWait" class="tx-grid"></div>
    <details class="tx-method"><summary>Comment le classement est calculé</summary>
      <p><b>Score = 50 % complémentarité + 50 % expérience.</b></p>
      <p><b>Complémentarité :</b> on additionne les réponses de l'équipe déjà positionnée avec celles du candidat. Plus l'équipe obtenue est répartie sur les 4 styles (Agir, Entraîner, Coopérer, Structurer), plus le score est haut.</p>
      <p><b>Expérience :</b> note sur 5 tirée du CV. Elle tient compte des séjours avec des 15-17 ans, des séjours à l'étranger ou itinérants, et de la capacité à épauler une animatrice qui débute (assistant sanitaire, formation BAFA, direction). Comme Asma fait son premier séjour, l'expérience pèse autant que la complémentarité.</p>
      <p><b>Règle :</b> une expérience notée sous 3/5 empêche d'entrer dans les 4 meilleurs et place le candidat dans « conviennent le moins ». Les notes se modifient dans l'écran CV.</p>
    </details>
  </div>
</section>`;
const CV_HTML = `
<section id="screenCv" class="card hidden">
  <div class="tx-top"><h1>CV des candidats</h1><div class="tx-topbtn"><button class="btn small ghost" id="cvToTeam">Équipe</button><button class="btn small ghost" id="cvBack">Retour</button></div></div>
  <p class="muted">Les CV déjà reçus sont enregistrés et protégés par vos identifiants admin. La note d'expérience sert au classement de l'équipe idéale.</p>
  <div id="cvList"></div>
  <h2 style="margin-top:22px">Ajouter le CV d'un nouveau candidat</h2>
  <div class="twocol"><input type="text" id="cvNewP" placeholder="Prénom"><input type="text" id="cvNewN" placeholder="Nom"></div>
  <input type="file" id="cvNewF" accept="image/*,application/pdf,.doc,.docx" style="margin-top:10px">
  <div class="actions"><button class="btn small" id="cvAddBtn">Ajouter le CV</button><span id="cvNewMsg" class="muted" style="align-self:center"></span></div>
  <p class="notice">Un CV ajouté ici reste sur cet appareil (téléphone ou ordinateur). Pour l'avoir aussi sur l'autre, ajoutez-le de la même façon depuis l'autre appareil.</p>
</section>`;
const VIEWER_HTML = `
<div id="viewer" class="hidden" role="dialog" aria-modal="true">
  <div class="vw-box"><div class="vw-head"><b id="vwTitle">CV</b><span><a id="vwDl" class="btn small ghost hidden" href="#">Télécharger</a><button class="btn small" id="vwClose">Fermer</button></span></div><div id="vwBody"></div></div>
</div>`;

const CSS = `
@property --p{syntax:'<number>';inherits:false;initial-value:0}
.tx-cta{background:linear-gradient(135deg,#2f6fd0,#8b5cf6 55%,#e08a00);box-shadow:0 6px 18px rgba(139,92,246,.3)}
.ax-status{font-size:.85rem;color:#2f9e63;margin:10px 0 0}
#screenTeam{width:min(1060px,calc(100vw - 24px));position:relative;left:50%;transform:translateX(-50%);padding:22px 18px}
.tx-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.tx-topbtn{display:flex;gap:6px;flex-shrink:0}
.tx-kicker{font-size:.72rem;letter-spacing:.08em;text-transform:uppercase;color:#8b5cf6;font-weight:700}
.tx-team{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;margin:16px 0 6px}
.tx-tile{border:1.5px solid var(--line);border-radius:18px;padding:16px;text-align:center;background:#fff;animation:txUp .6s both;animation-delay:var(--d)}
.tx-tile.pending{border-style:dashed;background:#faf8ff}
.tx-tile.slot{border-style:dashed;background:#fffaf2}
.tx-tile.chosen{border-color:#e08a00;box-shadow:0 8px 24px rgba(224,138,0,.18)}
.tx-tile.pop{animation:txPop .55s cubic-bezier(.2,1.6,.4,1) both}
.tx-av{width:62px;height:62px;border-radius:50%;margin:4px auto 10px;display:grid;place-items:center;color:#fff;font-weight:800;font-size:1.25rem;letter-spacing:.02em}
.tx-av.q{background:#fff;color:#e08a00;border:2px dashed #e08a00;font-size:1.6rem;animation:txFloat 2.4s ease-in-out infinite}
.tx-tname{font-size:1.02rem}.tx-role{font-size:.8rem;font-weight:700;margin-top:2px}
.tx-prof{font-size:.8rem;color:var(--muted)}
.tx-wait{display:inline-flex;align-items:center;gap:7px;margin:10px 0 4px;font-size:.85rem;color:#8b5cf6;font-weight:600}
.tx-wait .dot{width:9px;height:9px;border-radius:50%;background:#8b5cf6;animation:txPulse 1.4s infinite}
.tx-facts{text-align:left;margin:10px 0 0;padding-left:18px;font-size:.8rem;color:#475467}
.tx-link{font-size:.82rem;display:inline-block;margin-top:8px}
.tx-mini{display:flex;justify-content:center;align-items:flex-end;gap:10px;margin:10px 0 4px;height:56px}
.tx-mini span{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}
.tx-mini i{display:block;width:18px;border-radius:5px 5px 2px 2px;transform-origin:bottom;animation:txGrow .7s both;animation-delay:calc(var(--d,0ms) + 200ms)}
.tx-mini em{font-style:normal;font-size:.68rem;color:var(--muted);margin-top:3px;font-weight:700}
.tx-balance{display:grid;grid-template-columns:minmax(240px,340px) 1fr;gap:18px;align-items:center;background:linear-gradient(135deg,#f5f8ff,#f8f5ff);border-radius:18px;padding:16px;margin:12px 0}
@media (max-width:720px){.tx-balance{grid-template-columns:1fr}}
@media (max-width:560px){.tx-brow{grid-template-columns:1fr 28px;gap:4px 10px}.tx-bl{grid-column:1/-1}}
.tx-radar{width:100%;max-width:330px;display:block;margin:0 auto}
.tx-legend{display:flex;flex-wrap:wrap;gap:6px 12px;justify-content:center;font-size:.75rem;color:#475467}
.tx-legend i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:5px;vertical-align:-2px}
.tx-legend i.dash{background:none;border:1.5px dashed #98a2b3}
.tx-brow{display:grid;grid-template-columns:minmax(140px,190px) 1fr 28px;gap:10px;align-items:center;margin:9px 0;font-size:.85rem}
.tx-bl{display:flex;align-items:center;gap:6px;white-space:nowrap}
.tx-btrack{position:relative;height:14px;background:#e9edf5;border-radius:99px;overflow:visible}
.tx-bfill{height:100%;width:0;border-radius:99px;transition:width 1s cubic-bezier(.2,.8,.2,1)}
.tx-bfill.go{width:var(--w)}
.tx-bideal{position:absolute;left:50%;top:-4px;bottom:-4px;width:2px;background:#1f2933;opacity:.55;border-radius:2px}
.tx-gap{font-size:.92rem;margin:12px 0 0}
.tx-count{font-size:.8rem;color:var(--muted);text-align:right;margin:8px 2px 0}
.tx-sec{display:flex;align-items:center;gap:8px;margin:22px 0 10px;font-size:1.08rem;padding:10px 14px;border-radius:12px;background:#f3f5fa}
.tx-sec span{font-size:1.2rem}
.tx-sec.gold{background:linear-gradient(90deg,#fff4d6,#fffaf0)}
.tx-sec.red{background:linear-gradient(90deg,#fde8e8,#fff6f6)}
.tx-sec.wait{background:linear-gradient(90deg,#eef2ff,#f7f8ff)}
.tx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
@media (max-width:420px){.tx-grid{grid-template-columns:1fr}}
.tx-card{border:1.5px solid var(--line);border-radius:18px;padding:15px;background:#fff;animation:txUp .55s both;animation-delay:var(--d);transition:transform .2s,box-shadow .2s}
.tx-card:hover{transform:translateY(-3px);box-shadow:0 10px 26px rgba(20,30,50,.09)}
.tx-card.top{border-color:#f3d27a;background:linear-gradient(180deg,#fffdf6,#fff)}
.tx-card.low{border-color:#f5c2c2}
.tx-card.wait{border-style:dashed}
.tx-card.picked{outline:3px solid #e08a00;outline-offset:2px}
.tx-ch{display:flex;align-items:center;gap:10px}
.tx-medal{font-size:1.7rem;animation:txSpin .9s both;animation-delay:calc(var(--d) + 250ms)}
.tx-who{flex:1;min-width:0}.tx-cname{font-size:1.02rem}
.tx-ring{--p:0;width:60px;height:60px;border-radius:50%;flex-shrink:0;display:grid;place-items:center;background:radial-gradient(#fff 58%,transparent 59%),conic-gradient(var(--rc) calc(var(--p)*1%),#edf0f5 0);font-weight:800;font-size:1.05rem}
.tx-ring{grid-auto-flow:column;align-content:center}
.tx-ring small{font-size:.62rem;font-weight:700;color:var(--muted)}
.tx-hour{font-size:1.6rem;animation:txFloat 2.4s ease-in-out infinite}
.tx-meter{display:grid;grid-template-columns:1fr;gap:3px;margin:9px 0 0;font-size:.8rem;color:#475467}
.tx-meter b{font-size:.8rem;color:var(--ink)}
.tx-meter:has(.tx-track){grid-template-columns:1fr 46px}
.tx-meter:has(.tx-track) span{grid-column:1/-1}
.tx-track{height:9px;background:#edf0f5;border-radius:99px;overflow:hidden;align-self:center}
.tx-fill{height:100%;width:0;border-radius:99px;transition:width 1.1s cubic-bezier(.2,.8,.2,1)}
.tx-fill.go{width:var(--w)}
.tx-stars{color:#f5b301;letter-spacing:1px;font-size:1rem}.tx-stars .off{color:#dfe3ea}
.tx-stars .half{background:linear-gradient(90deg,#f5b301 50%,#dfe3ea 50%);-webkit-background-clip:text;background-clip:text;color:transparent}
.tx-nostar{color:#b54708;font-weight:600}
.tx-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.tx-chip{font-size:.74rem;border-radius:99px;padding:4px 10px;background:#f1f4f9;display:inline-flex;align-items:center;gap:6px}
.tx-chip i{width:8px;height:8px;border-radius:50%;display:inline-block}
.tx-chip.good{background:#e8f6ee;color:#17603b}.tx-chip.meh{background:#f4f4f6;color:#555}.tx-chip.warn{background:#fff1e6;color:#9a3d00}
.tx-more{margin-top:10px;font-size:.82rem}.tx-more summary{cursor:pointer;color:#2f6fd0;font-weight:600}
.tx-more ul{margin:6px 0 0;padding-left:18px;color:#475467}
.tx-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
.tx-acts a.btn{text-decoration:none}
.tx-method{margin-top:22px;background:#f6f7fb;border-radius:14px;padding:12px 14px;font-size:.88rem}
.tx-method summary{cursor:pointer;font-weight:700}
.tx-method p{margin:8px 0 0}
.cv-row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;align-items:center;border-bottom:1px solid var(--line);padding:12px 0;animation:txUp .45s both;animation-delay:var(--d)}
.cv-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}
.cv-tag{font-size:.7rem;border-radius:99px;padding:3px 9px;font-weight:600}
.cv-tag.ok{background:#e8f6ee;color:#17603b}.cv-tag.wait{background:#eef2ff;color:#3f3ab7}.cv-tag.no{background:#f4f4f6;color:#777}.cv-tag.dev{background:#fff1e6;color:#9a3d00}
.cv-ctrl{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.cv-exp{font-size:.8rem;color:#475467}.cv-exp select{font:inherit;padding:5px;border-radius:8px;border:1.5px solid var(--line);margin:0 3px}
.cv-up{cursor:pointer}
#viewer{position:fixed;inset:0;background:rgba(15,20,30,.72);z-index:60;display:flex;align-items:center;justify-content:center;padding:12px;animation:txFade .2s}
#viewer.hidden{display:none}
.vw-box{background:#fff;border-radius:16px;max-width:900px;width:100%;max-height:94vh;display:flex;flex-direction:column;overflow:hidden}
.vw-head{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line)}
.vw-head span{display:flex;gap:6px}.vw-head a.btn{text-decoration:none}
#vwBody{overflow:auto;padding:10px;background:#eef1f6}
#vwBody img{display:block;width:100%;height:auto;margin:0 auto 10px;border-radius:6px;box-shadow:0 2px 10px rgba(0,0,0,.12)}
.vw-load{text-align:center;color:var(--muted);padding:30px}
#axToast{position:fixed;left:50%;bottom:22px;transform:translate(-50%,30px);background:#1f2933;color:#fff;padding:11px 16px;border-radius:12px;font-size:.88rem;opacity:0;transition:.3s;z-index:70;max-width:92vw;box-shadow:0 8px 24px rgba(0,0,0,.25);pointer-events:none}
#axToast.on{opacity:1;transform:translate(-50%,0)}
.cv-src{font-size:.68rem;border-radius:99px;padding:2px 7px;font-weight:700;margin-left:2px}
.cv-src.auto{background:#e8f0ff;color:#2f6fd0}.cv-src.man{background:#f3ecff;color:#6d28d9}.cv-src.run{background:#fff1e6;color:#9a3d00}
.vw-doc{background:#fff;padding:22px;border-radius:6px;font-size:.92rem;line-height:1.5;box-shadow:0 2px 10px rgba(0,0,0,.12)}
@keyframes txUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes txPop{0%{opacity:0;transform:scale(.7)}100%{opacity:1;transform:none}}
@keyframes txGrow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes txPulse{0%{box-shadow:0 0 0 0 rgba(139,92,246,.55)}70%{box-shadow:0 0 0 10px rgba(139,92,246,0)}100%{box-shadow:0 0 0 0 rgba(139,92,246,0)}}
@keyframes txFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes txSpin{from{opacity:0;transform:rotate(-40deg) scale(.4)}to{opacity:1;transform:none}}
@keyframes txFade{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.tx *, .tx{animation:none!important;transition:none!important}}
`;
})();
