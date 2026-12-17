/* Données communes au questionnaire (index.html) et au rapport (rapport.html) */
const LETTERS = {
  D:{name:"Dominance",verb:"Agir",hex:"#d64545",
     univers:"le goût du défi et du résultat",
     atouts:["Décide vite et sait trancher","Stimulé par les difficultés et les imprévus","Tourné vers l'action concrète","Affirmé, il fait avancer le groupe"],
     coco:"Donne de l'élan à la construction du séjour : aide les jeunes à décider et à passer à l'action.",
     echanges:["Laisser une belle place à la parole des jeunes","Prendre un temps d'écoute avant de trancher","Partager les décisions avec l'équipe quand c'est possible"]},
  I:{name:"Influence",verb:"Entraîner",hex:"#e8a800",
     univers:"le plaisir partagé et l'imaginaire",
     atouts:["Convivial, tonique, créatif","Sait donner envie et embarquer les jeunes","Apporte des idées originales","Crée une bonne ambiance dans l'équipe"],
     coco:"Fait naître les idées et donne envie aux jeunes de s'impliquer dans le programme.",
     echanges:["Poser un cadre simple pour que les idées prennent forme","Aller au bout des tâches moins ludiques avec l'équipe","Garder des moments d'écoute pour chacun"]},
  S:{name:"Stabilité",verb:"Coopérer",hex:"#2f9e63",
     univers:"l'harmonie du groupe et les repères relationnels",
     atouts:["À l'écoute et respectueux de chacun","Calme, méthodique, fiable","Facilite l'entente dans l'équipe","Rassure les jeunes comme les collègues"],
     coco:"Veille à ce que chaque voix compte, surtout celles qui s'expriment moins, dans les choix du groupe.",
     echanges:["Oser donner son avis et dire non quand c'est utile","Aborder les changements de programme avec l'équipe","Exprimer ce que l'on ressent sans attendre"]},
  C:{name:"Conformité",verb:"Structurer",hex:"#2f6fd0",
     univers:"la règle, la précision et la préparation",
     atouts:["Rigoureux, précis, bien préparé","Attentif à la sécurité et aux règles","Analyse les situations avec objectivité","Aime résoudre les problèmes"],
     coco:"Aide les jeunes à transformer leurs envies en programme réaliste : budget, horaires, sécurité.",
     echanges:["Laisser de la souplesse quand le programme se construit avec les jeunes","S'appuyer sur l'équipe quand il faut décider vite","Garder du temps pour le jeu et pour les ressentis"]}
};

/* 16 mises en situation, 4 réponses (une par lettre). Même questions et même ordre pour tous les candidats. */
const Q = [
 // Thème 1 : Construire avec les jeunes
 {t:"Construire avec les jeunes", s:"Au début du séjour, il s'agit de construire avec les jeunes le programme des deux semaines.",
  o:{D:"Je pose les grandes décisions à prendre et on avance vite vers des choix concrets.",
     I:"Je lance un grand remue-méninges ludique où chacun imagine le séjour idéal.",
     S:"Je veille à ce que chaque jeune puisse donner son avis, même les plus discrets.",
     C:"Je propose une méthode claire : recueillir les envies, les trier, puis valider ce qui est réalisable."}},
 {t:"Construire avec les jeunes", s:"À Istanbul, les jeunes proposent trois visites différentes pour la journée et n'arrivent pas à se mettre d'accord.",
  o:{D:"Je les fais voter rapidement et on retient le choix de la majorité pour avancer.",
     I:"Je leur propose de défendre chacun leur idée avec enthousiasme, puis je cherche à les combiner dans une journée qui donne envie.",
     S:"Je m'assure que chacun puisse s'exprimer, surtout les plus discrets, avant de chercher un accord.",
     C:"Je les aide à comparer les options : horaires, coûts, trajets, faisabilité, avant de choisir."}},
 {t:"Construire avec les jeunes", s:"Un jeune propose une idée originale que vous n'aviez pas du tout prévue.",
  o:{D:"Je regarde vite si c'est faisable et je lui confie la responsabilité de la mettre en place.",
     I:"Je m'enthousiasme et j'embarque le groupe dans l'idée.",
     S:"Je l'encourage et je m'assure que les autres ont aussi envie d'y participer.",
     C:"Je vérifie la faisabilité : coût, sécurité, temps nécessaire, autorisations."}},
 {t:"Construire avec les jeunes", s:"Les jeunes veulent préparer eux-mêmes la soirée du dernier soir à Istanbul.",
  o:{D:"Je les laisse prendre les commandes, avec un objectif ambitieux et des rôles bien répartis.",
     I:"Je les aide à imaginer une ambiance et un effet de surprise dont ils se souviendront.",
     S:"Je recueille les envies de chacun pour que tous y trouvent leur place.",
     C:"Je les aide à préparer un déroulé précis : horaires, lieu, matériel, plan B."}},
 // Thème 2 : Vivre ensemble et cadre
 {t:"Vivre ensemble et cadre", s:"À Sofia, un groupe de jeunes demande à sortir se promener en fin de journée, sans animateur.",
  o:{D:"J'annonce que c'est possible dans un cadre précis (groupes de 3 minimum, horaires, règles de vie) et je donne ma réponse tout de suite.",
     I:"Je transforme la sortie en défi par groupes de 3 minimum : le cadre devient un jeu.",
     S:"J'écoute leur besoin d'autonomie et je construis avec eux, en groupes de 3 minimum, un cadre qui rassure les jeunes comme l'équipe.",
     C:"Je rappelle la loi la plus stricte entre la France et le pays où nous sommes, puis je définis précisément les horaires et les règles de vie."}},
 {t:"Vivre ensemble et cadre", s:"Les règles de vie ont été écrites avec les jeunes au début du séjour. Quelques jours plus tard, plusieurs ne les respectent plus.",
  o:{D:"Je les rassemble sans attendre et je leur rappelle clairement ce que nous avons décidé ensemble.",
     I:"Je relance l'envie de bien vivre ensemble avec un jeu ou un défi autour des règles.",
     S:"Je discute avec les jeunes concernés pour comprendre ce qui coince, avant de revenir sur les règles.",
     C:"Je reprends les règles écrites avec eux et nous vérifions ensemble ce qui n'est plus respecté."}},
 {t:"Vivre ensemble et cadre", s:"Un jeune de 16 ans reste sur son téléphone et boude les activités du séjour depuis deux jours.",
  o:{D:"Je lui parle franchement et je lui propose une responsabilité concrète dans le séjour.",
     I:"J'essaie de lui redonner envie avec une activité qui le branche, une blague, une idée.",
     S:"Je prends le temps de discuter avec lui, sans le brusquer, pour comprendre ce qui ne va pas.",
     C:"Je rappelle les règles du séjour sur le téléphone et je regarde avec lui ce qui est possible."}},
 {t:"Vivre ensemble et cadre", s:"Pendant le long trajet en train entre Sofia et Istanbul, l'ambiance s'alourdit : les jeunes s'ennuient et deux d'entre eux se disputent.",
  o:{D:"Je les sépare rapidement et je pose un cadre précis pour le reste du trajet.",
     I:"Je lance un jeu collectif ou un défi dans le wagon pour relancer l'ambiance.",
     S:"Je discute avec chacun en tête-à-tête pour apaiser la situation.",
     C:"Je rappelle les règles de vie du voyage et je reprends calmement les faits avec eux."}},
 // Thème 3 : En équipe de 3
 {t:"En équipe de 3", s:"Lors du week-end de préparation, il faut répartir les rôles dans l'équipe de 3 animateurs.",
  o:{D:"Je propose une répartition tout de suite pour avancer.",
     I:"Je lance des idées pour le séjour et je me propose pour ce qui est créatif et animation.",
     S:"Je veille à ce que la répartition convienne à chacun et je prends ce qui reste.",
     C:"Je propose un tableau précis : qui fait quoi, et pour quand."}},
 {t:"En équipe de 3", s:"Un collègue ne fait pas sa part des tâches du quotidien (courses, comptes, rangement).",
  o:{D:"Je lui en parle directement, dès aujourd'hui.",
     I:"J'en parle sur un ton léger pour ne pas gâcher l'ambiance.",
     S:"J'hésite à en parler et je cherche d'abord à comprendre ce qui se passe pour lui.",
     C:"Je reprends ce qui avait été convenu et je le lui rappelle factuellement."}},
 {t:"En équipe de 3", s:"Un collègue et vous n'êtes pas d'accord sur la place à laisser aux jeunes dans le programme du lendemain.",
  o:{D:"Je défends mon idée avec des arguments et on tranche vite.",
     I:"J'essaie de le convaincre en lui faisant imaginer le résultat.",
     S:"Je cherche un compromis qui préserve la bonne entente.",
     C:"Je propose de lister les avantages et les inconvénients de chaque option avant de décider."}},
 {t:"En équipe de 3", s:"Après une journée de marche sous la chaleur, l'équipe est épuisée, mais le lendemain reste à organiser.",
  o:{D:"Je lance un point de 15 minutes chrono : on décide l'essentiel et on arrête.",
     I:"Je détends l'équipe avec un peu d'humour et on repart avec de l'énergie.",
     S:"Je prends des nouvelles de chacun avant de parler d'organisation.",
     C:"Je reprends les points de la journée et je note ce qu'il faut anticiper pour demain."}},
 // Thème 4 : Imprévus et initiative
 {t:"Imprévus et initiative", s:"Le train est retardé de plusieurs heures et vous êtes sur le quai avec 20 jeunes.",
  o:{D:"Je prends la direction des opérations : décisions rapides, consignes claires.",
     I:"Je maintiens le moral du groupe avec des jeux et de la bonne humeur.",
     S:"Je rassure les jeunes et l'équipe et je reste disponible pour chacun.",
     C:"Je vérifie les informations officielles, les billets et les possibilités, puis j'informe les responsables."}},
 {t:"Imprévus et initiative", s:"Lors d'une visite en ville, vous réalisez qu'un jeune n'est plus avec le groupe.",
  o:{D:"J'organise immédiatement les recherches en répartissant les zones.",
     I:"Je garde le groupe calme et occupé pendant que mes collègues cherchent.",
     S:"Je reste proche des jeunes pour les rassurer et je coordonne calmement avec mes collègues.",
     C:"J'applique la procédure prévue : dernier endroit vu, point de rendez-vous, comptage, appels."}},
 {t:"Imprévus et initiative", s:"Une activité choisie par les jeunes est annulée sur place, ou coûte bien plus cher que prévu.",
  o:{D:"Je décide rapidement d'une alternative et je l'annonce.",
     I:"Je présente cela comme l'occasion d'inventer mieux et je relance les idées.",
     S:"J'explique la situation avec douceur et je recueille leurs réactions pour qu'ils se sentent entendus.",
     C:"Je vérifie le budget restant et je propose des options chiffrées."}},
 {t:"Imprévus et initiative", s:"Quelques jours avant l'arrivée à Istanbul, le lieu d'hébergement prévu change.",
  o:{D:"Je m'adapte vite et je prends ma part en main.",
     I:"J'y vois l'occasion d'une nouvelle aventure, ça me stimule.",
     S:"J'ai besoin d'un peu de temps et de savoir comment cela va se passer pour l'équipe.",
     C:"Je demande les détails : pourquoi, quand, et quelles conséquences sur le planning et la sécurité."}}
];

/* Ordre d'affichage des 4 réponses : fixe, identique pour tous les candidats */
const ORDER = [
 ["I","C","D","S"],["D","S","I","C"],["C","I","S","D"],["S","D","C","I"],
 ["D","C","S","I"],["I","S","C","D"],["S","C","I","D"],["C","D","I","S"],
 ["I","D","S","C"],["S","I","D","C"],["D","I","C","S"],["C","S","D","I"],
 ["S","D","I","C"],["I","C","S","D"],["C","I","D","S"],["D","S","C","I"]
];

const COL  = {D:"#d64545",I:"#e8a800",S:"#2f9e63",C:"#2f6fd0"};
const TINT = {D:"#fdecec",I:"#fff5d6",S:"#e6f5ec",C:"#e6eefb"};
const LET4 = ["D","I","S","C"];
function score(answers){ const s={D:0,I:0,S:0,C:0}; answers.forEach(L=>{ if(L) s[L]++; }); return s; }
function ranking(s){ const prio=LET4; return prio.slice().sort((a,b)=> s[b]-s[a] || prio.indexOf(a)-prio.indexOf(b)); }
function profileText(s){
  const r=ranking(s), top=s[r[0]], ex=r.filter(L=>s[L]===top);
  if(ex.length===4) return "Profil très équilibré : les quatre tendances à égalité ("+top+"/16 chacune)";
  if(ex.length>1) return "Profil équilibré entre "+ex.map(L=>LETTERS[L].name).join(", ").replace(/, ([^,]*)$/," et $1")+" ("+top+"/16 chacun)";
  const sec=r[1];
  return LETTERS[r[0]].name+" dominante ("+top+"/16)"+(s[sec]>0?", puis "+LETTERS[sec].name+" ("+s[sec]+"/16)":"");
}
function fullName(p,n){ return p.trim()+" "+n.trim().toUpperCase(); }

const ADMIN_HASH = "746b00310072d2f8e34024f7b3b299386b84b38db7958f096208ad9919d9a076";
async function sha256hex(t){ const b=await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)); return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,"0")).join(""); }
async function isAdmin(p,n){ try{ return (await sha256hex(p.trim()+"|"+n.trim()))===ADMIN_HASH; }catch(e){ return false; } }
function b64url(str){ return btoa(unescape(encodeURIComponent(str))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""); }
function b64decode(s){ s=s.replace(/-/g,"+").replace(/_/g,"/"); while(s.length%4) s+="="; return decodeURIComponent(escape(atob(s))); }
function rapportBase(){ return location.href.split("#")[0].replace(/[^\/]*$/,"") + "rapport.html"; }
/* Lien de rapport court : #prenom.nom.code.date[.t]  (l'ancien format base64 reste lisible) */
const encP = x => encodeURIComponent(x).replace(/\./g,"%2E");
function packAnswers(a){ let n=0; for(const ch of a) n=n*4+LET4.indexOf(ch); return n.toString(36).padStart(7,"0"); }
function unpackAnswers(c){ let n=parseInt(c,36); const r=[]; for(let i=0;i<16;i++){ r.unshift(LET4[n%4]); n=Math.floor(n/4); } return r.join(""); }
function rapportUrl(d){
  return rapportBase()+"#"+[encP(d.p),encP(d.n),packAnswers(d.a),Math.floor(new Date(d.t).getTime()/60000).toString(36)].join(".")+(d.m==="test"?".t":"");
}
function parseReport(h){
  try{
    h=String(h||"").replace(/^#/,""); let d;
    if(h.indexOf(".")>-1){
      const q=h.split("."); if(q.length<4) return null;
      d={p:decodeURIComponent(q[0]),n:decodeURIComponent(q[1]),a:unpackAnswers(q[2]),t:new Date(parseInt(q[3],36)*60000).toISOString(),m:q[4]==="t"?"test":"reel"};
    } else d=JSON.parse(b64decode(h));
    if(!d || typeof d.a!=="string" || d.a.length!==16 || /[^DISC]/.test(d.a) || !d.p || !d.n || isNaN(new Date(d.t))) return null;
    return d;
  }catch(e){ return null; }
}
/* Export PDF : impression sur ordinateur, vrai fichier PDF sur téléphone */
function isMobile(){ return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.innerWidth<700; }
function loadScript(src){ return new Promise((ok,ko)=>{ if(window.html2pdf) return ok(); const s=document.createElement("script"); s.src=src; s.onload=ok; s.onerror=ko; document.head.appendChild(s); }); }
async function savePdf(o){
  const say = t => { const e=document.getElementById(o.statusId||"pdfStatus"); if(e) e.textContent=t||""; };
  document.title = o.filename.replace(/\.pdf$/,"");
  const el=o.el, sx=window.scrollX, sy=window.scrollY, w0=el.style.width, mw0=el.style.maxWidth;
  try{
    say("Préparation du PDF, quelques secondes...");
    await loadScript("html2pdf.min.js");
    window.scrollTo(0,0);
    const fixCss=document.createElement("style"); fixCss.textContent=".html2pdf__container{left:0!important;right:auto!important;margin:0!important}"; document.head.appendChild(fixCss);
    el.style.width=o.width+"px"; el.style.maxWidth="none";
    const SC=1.5; let t1=[], t2=[], tF=[], canvas=null, pdf=null;
    const worker = html2pdf().set({
      margin:[8,8,8,8], filename:o.filename, image:{type:"jpeg",quality:0.92},
      html2canvas:{scale:SC,useCORS:true,width:o.width,windowWidth:o.width,scrollX:0,scrollY:0,
        ignoreElements:e=>e.classList&&e.classList.contains("noprint"),
        onclone:doc=>{ try{
          const c=doc.querySelector(".html2pdf__container"); const base=(c&&c.firstElementChild)||doc.body, br=base.getBoundingClientRect().top;
          const q=sel=>Array.from(base.querySelectorAll(sel)).map(e=>(e.getBoundingClientRect().top-br)*SC).sort((x,y)=>x-y);
          t1=q(".hero,.sec,.dtitle,.dsub,.qcard,.profile,.notice"); t2=q(".mrow,.trow,.brow,.co li,.two,.fact"); tF=q(".dtitle");
        }catch(e){} }},
      jsPDF:{unit:"mm",format:"a4",orientation:"portrait"}
    }).from(el);
    await worker.toCanvas().get("canvas",c=>{canvas=c;}).toPdf().get("pdf",p=>{pdf=p;});
    /* découpe propre : on coupe uniquement entre deux blocs, jamais au milieu d'une carte */
    const W=canvas.width, H=canvas.height, pageH=Math.floor(W*281/194);
    const cuts=[0]; let y=0;
    while(H-y>pageH){
      const lim=y+pageH, min=y+pageH*0.35;
      let c=tF.filter(t=>t>y+4&&t<=lim)[0];
      if(c==null) c=t1.filter(t=>t>min&&t<=lim).pop();
      if(c==null) c=t2.filter(t=>t>min&&t<=lim).pop();
      if(c==null) c=lim;
      cuts.push(Math.floor(c)); y=Math.floor(c);
    }
    cuts.push(H);
    const old=pdf.getNumberOfPages();
    for(let k=0;k<cuts.length-1;k++){
      const sh=cuts[k+1]-cuts[k]; if(sh<4) continue;
      const cv=document.createElement("canvas"); cv.width=W; cv.height=sh;
      const cx=cv.getContext("2d"); cx.fillStyle="#fff"; cx.fillRect(0,0,W,sh); cx.drawImage(canvas,0,cuts[k],W,sh,0,0,W,sh);
      pdf.addPage(); pdf.addImage(cv.toDataURL("image/jpeg",0.92),"JPEG",8,8,194,sh/W*194);
    }
    for(let i=old;i>=1;i--) pdf.deletePage(i);
    if(o.meta){ try{ pdf.setProperties({subject:"disc:"+o.meta, keywords:"disc:"+o.meta}); }catch(e){} }
    const blob = pdf.output("blob");
    fixCss.remove(); el.style.width=w0; el.style.maxWidth=mw0; window.scrollTo(sx,sy);
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=o.filename; document.body.appendChild(a); a.click(); setTimeout(()=>{ a.remove(); URL.revokeObjectURL(a.href); }, 4000);
    say("PDF enregistré sur votre appareil (dossier Téléchargements).");
  }catch(e){ document.querySelectorAll("style").forEach(x=>{ if(/html2pdf__container/.test(x.textContent)) x.remove(); }); el.style.width=w0; el.style.maxWidth=mw0; window.scrollTo(sx,sy); say(""); window.print(); }
}
function esc(s){ return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
/* Détail des 16 situations : les 4 réactions, celle choisie est colorée */
function detailCards(ans){
  return Q.map((q,i)=>{
    const opts=LET4.map(L=>{const ch=ans[i]===L;
      return '<div class="opt'+(ch?' chosen':'')+'" style="'+(ch?'background:'+TINT[L]+';border-color:'+COL[L]:'')+'"><span class="ob" style="background:'+(ch?COL[L]:'#c9cfdb')+'">'+L+'</span><span class="ot">'+q.o[L]+'</span>'+(ch?'<span class="tick" style="color:'+COL[L]+'">✓ choisi</span>':'')+'</div>'}).join("");
    return '<div class="qcard"><div class="qhead"><span class="qn">'+(i+1)+'</span><span class="qth">'+q.t+'</span></div><div class="qs">'+q.s+'</div><div class="og">'+opts+'</div></div>'}).join("");
}


/* ---- visuels du résultat (candidat) ---- */
function radarSvg(sc, main){
  const cx=150,cy=150,R=110, ax={D:[0,-1],I:[1,0],S:[0,1],C:[-1,0]};
  const pt=(L,v)=>[cx+ax[L][0]*R*v/16, cy+ax[L][1]*R*v/16];
  const poly=LET4.map(L=>pt(L,sc[L]).join(",")).join(" ");
  const rings=[4,8,12,16].map(v=>'<polygon points="'+LET4.map(L=>pt(L,v).join(",")).join(" ")+'" fill="none" stroke="#dde2ec"/>').join("");
  const axes=LET4.map(L=>{const [x,y]=pt(L,16);const lx=cx+ax[L][0]*(R+26), ly=cy+ax[L][1]*(R+22);
    return '<line x1="'+cx+'" y1="'+cy+'" x2="'+x+'" y2="'+y+'" stroke="#dde2ec"/><circle cx="'+lx+'" cy="'+ly+'" r="15" fill="'+COL[L]+'"/><text x="'+lx+'" y="'+(ly+5)+'" text-anchor="middle" fill="#fff" font-weight="700" font-size="15">'+L+'</text>'}).join("");
  const dots=LET4.map(L=>{const [x,y]=pt(L,sc[L]);return '<circle cx="'+x+'" cy="'+y+'" r="6" fill="'+COL[L]+'" stroke="#fff" stroke-width="2"/>'}).join("");
  return '<svg viewBox="-12 0 324 300" width="280" height="259" style="max-width:100%;height:auto">'+rings+axes+'<polygon points="'+poly+'" fill="'+COL[main]+'33" stroke="'+COL[main]+'" stroke-width="2.5"/>'+dots+'</svg>';
}
function themeRowsHtml(ans){
  const themes=[...new Set(Q.map(q=>q.t))];
  return themes.map(t=>{const c={D:0,I:0,S:0,C:0};Q.forEach((q,i)=>{if(q.t===t)c[ans[i]]++});
    const segs=LET4.filter(L=>c[L]).map(L=>'<div class="seg" style="flex:'+c[L]+';background:'+COL[L]+'">'+L+' '+c[L]+'</div>').join("");
    return '<div class="trow"><div class="tname">'+t+'</div><div class="stack">'+segs+'</div></div>'}).join("");
}
function ribbonHtml(ans){
  return '<div class="ribbon">'+ans.map((a,i)=>'<div class="rb"><div class="rbd" style="background:'+COL[a]+'">'+a+'</div><div class="rbn">'+(i+1)+'</div></div>').join("")+'</div>';
}
