/* Données communes au questionnaire (index.html) et au rapport (rapport.html) */
const LETTERS = {
  D:{name:"Dominance",verb:"Agir",hex:"#d64545",
     univers:"le goût du défi et du résultat",
     atouts:["Décide vite et sait trancher","Stimulé par les difficultés et les imprévus","Tourné vers l'action concrète","Affirmé, il fait avancer le groupe"],
     echanges:["Laisser une belle place à la parole des jeunes","Prendre un temps d'écoute avant de trancher","Partager les décisions avec l'équipe quand c'est possible"]},
  I:{name:"Influence",verb:"Entraîner",hex:"#e8a800",
     univers:"le plaisir partagé et l'imaginaire",
     atouts:["Convivial, tonique, créatif","Sait donner envie et embarquer les jeunes","Apporte des idées originales","Crée une bonne ambiance dans l'équipe"],
     echanges:["Poser un cadre simple pour que les idées prennent forme","Aller au bout des tâches moins ludiques avec l'équipe","Garder des moments d'écoute pour chacun"]},
  S:{name:"Stabilité",verb:"Coopérer",hex:"#2f9e63",
     univers:"l'harmonie du groupe et les repères relationnels",
     atouts:["À l'écoute et respectueux de chacun","Calme, méthodique, fiable","Facilite l'entente dans l'équipe","Rassure les jeunes comme les collègues"],
     echanges:["Oser donner son avis et dire non quand c'est utile","Aborder les changements de programme avec l'équipe","Exprimer ce que l'on ressent sans attendre"]},
  C:{name:"Conformité",verb:"Structurer",hex:"#2f6fd0",
     univers:"la règle, la précision et la préparation",
     atouts:["Rigoureux, précis, bien préparé","Attentif à la sécurité et aux règles","Analyse les situations avec objectivité","Aime résoudre les problèmes"],
     echanges:["Laisser de la souplesse quand le programme se construit avec les jeunes","S'appuyer sur l'équipe quand il faut décider vite","Garder du temps pour le jeu et pour les ressentis"]}
};

/* 16 mises en situation, 4 réponses (une par lettre), présentées dans un ordre mélangé */
const Q = [
 // Thème 1 : Avec les jeunes
 {t:"Avec les jeunes", s:"À Istanbul, les jeunes proposent trois visites différentes pour la journée et n'arrivent pas à se mettre d'accord.",
  o:{D:"Je les fais voter rapidement et on retient le choix de la majorité pour avancer.",
     I:"Je leur propose de défendre chacun leur idée avec enthousiasme, puis je cherche à les combiner dans une journée qui donne envie.",
     S:"Je m'assure que chacun puisse s'exprimer, surtout les plus discrets, avant de chercher un accord.",
     C:"Je les aide à comparer les options : horaires, coûts, trajets, faisabilité, avant de choisir."}},
 {t:"Avec les jeunes", s:"À Sofia, un groupe de jeunes demande à sortir se promener seul en fin de journée.",
  o:{D:"Je pose un cadre net (zones, horaires, binômes) et je donne ma réponse tout de suite.",
     I:"Je propose de transformer la sortie en défi par petits groupes : le cadre devient un jeu.",
     S:"J'écoute leur besoin d'autonomie et je cherche un compromis qui rassure les jeunes comme l'équipe.",
     C:"Je vérifie les règles du séjour (autorisations, assurance, horaires) et je définis précisément les conditions."}},
 {t:"Avec les jeunes", s:"Un jeune de 16 ans reste sur son téléphone et boude les activités depuis deux jours.",
  o:{D:"Je lui parle franchement et je lui propose une responsabilité concrète dans le séjour.",
     I:"J'essaie de lui redonner envie avec une activité qui le branche, une blague, une idée.",
     S:"Je prends le temps de discuter avec lui, sans le brusquer, pour comprendre ce qui ne va pas.",
     C:"Je rappelle les règles du séjour sur le téléphone et je regarde avec lui ce qui est possible."}},
 {t:"Avec les jeunes", s:"Pendant le long trajet en train entre Sofia et Istanbul, l'ambiance s'alourdit : les jeunes s'ennuient et deux d'entre eux se disputent.",
  o:{D:"Je les sépare rapidement et je pose un cadre précis pour le reste du trajet.",
     I:"Je lance un jeu collectif ou un défi dans le wagon pour relancer l'ambiance.",
     S:"Je discute avec chacun en tête-à-tête pour apaiser la situation.",
     C:"Je rappelle les règles de vie du voyage et je reprends calmement les faits avec eux."}},
 // Thème 2 : En équipe de 3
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
 {t:"En équipe de 3", s:"Un collègue et vous n'êtes pas d'accord sur le programme du lendemain.",
  o:{D:"Je défends mon idée avec des arguments et on tranche vite.",
     I:"J'essaie de le convaincre en lui faisant imaginer le résultat.",
     S:"Je cherche un compromis qui préserve la bonne entente.",
     C:"Je propose de lister les avantages et les inconvénients de chaque option avant de décider."}},
 {t:"En équipe de 3", s:"Après une journée de marche sous la chaleur, l'équipe est épuisée, mais le lendemain reste à organiser.",
  o:{D:"Je lance un point de 15 minutes chrono : on décide l'essentiel et on arrête.",
     I:"Je détends l'équipe avec un peu d'humour et on repart avec de l'énergie.",
     S:"Je prends des nouvelles de chacun avant de parler d'organisation.",
     C:"Je reprends les points de la journée et je note ce qu'il faut anticiper pour demain."}},
 // Thème 3 : Imprévus à l'étranger
 {t:"Imprévus à l'étranger", s:"Le train est retardé de plusieurs heures et vous êtes sur le quai avec 20 jeunes.",
  o:{D:"Je prends la direction des opérations : décisions rapides, consignes claires.",
     I:"Je maintiens le moral du groupe avec des jeux et de la bonne humeur.",
     S:"Je rassure les jeunes et l'équipe et je reste disponible pour chacun.",
     C:"Je vérifie les informations officielles, les billets et les possibilités, puis j'informe les responsables."}},
 {t:"Imprévus à l'étranger", s:"Lors d'une visite en ville, vous réalisez qu'un jeune n'est plus avec le groupe.",
  o:{D:"J'organise immédiatement les recherches en répartissant les zones.",
     I:"Je garde le groupe calme et occupé pendant que mes collègues cherchent.",
     S:"Je reste proche des jeunes pour les rassurer et je coordonne calmement avec mes collègues.",
     C:"J'applique la procédure prévue : dernier endroit vu, point de rendez-vous, comptage, appels."}},
 {t:"Imprévus à l'étranger", s:"Vous devez réserver un trajet ou un restaurant dans une langue que vous ne parlez pas.",
  o:{D:"Je me lance, j'essaie et je corrige au fur et à mesure.",
     I:"Je communique avec les gestes et le sourire, et j'embarque les jeunes dans l'aventure.",
     S:"Je demande de l'aide autour de moi et je prends le temps de bien me faire comprendre.",
     C:"Je prépare à l'avance les phrases utiles et je vérifie les informations avant de valider."}},
 {t:"Imprévus à l'étranger", s:"Une activité choisie par les jeunes est annulée sur place, ou coûte bien plus cher que prévu.",
  o:{D:"Je décide rapidement d'une alternative et je l'annonce.",
     I:"Je présente cela comme l'occasion d'inventer mieux et je relance les idées.",
     S:"J'explique la situation avec douceur et je recueille leurs réactions pour qu'ils se sentent entendus.",
     C:"Je vérifie le budget restant et je propose des options chiffrées."}},
 // Thème 4 : Initiative et autonomie
 {t:"Initiative et autonomie", s:"On vous confie la préparation de la soirée du dernier soir à Istanbul.",
  o:{D:"Je fixe un objectif ambitieux et je répartis les tâches.",
     I:"Je pense d'abord à l'ambiance et à l'effet de surprise.",
     S:"Je recueille les envies des jeunes pour que chacun y trouve sa place.",
     C:"Je prépare un déroulé précis : horaires, lieu, matériel, plan B."}},
 {t:"Initiative et autonomie", s:"Un jeune propose une idée originale que vous n'aviez pas du tout prévue.",
  o:{D:"Je regarde vite si c'est faisable et je lui confie la responsabilité de la mettre en place.",
     I:"Je m'enthousiasme et j'embarque le groupe dans l'idée.",
     S:"Je l'encourage et je m'assure que les autres ont aussi envie d'y participer.",
     C:"Je vérifie la faisabilité : coût, sécurité, temps nécessaire, autorisations."}},
 {t:"Initiative et autonomie", s:"Au bilan de fin de séjour, ce que j'aimerais que les jeunes et l'équipe retiennent de moi :",
  o:{D:"J'ai fait avancer les choses et on a atteint nos objectifs.",
     I:"J'ai apporté de la bonne humeur et des idées nouvelles.",
     S:"J'ai été à l'écoute et fiable pour tout le monde.",
     C:"J'ai été rigoureux et tout était bien carré."}},
 {t:"Initiative et autonomie", s:"Quelques jours avant l'arrivée à Istanbul, le lieu d'hébergement prévu change.",
  o:{D:"Je m'adapte vite et je prends ma part en main.",
     I:"J'y vois l'occasion d'une nouvelle aventure, ça me stimule.",
     S:"J'ai besoin d'un peu de temps et de savoir comment cela va se passer pour l'équipe.",
     C:"Je demande les détails : pourquoi, quand, et quelles conséquences sur le planning et la sécurité."}}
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
function rapportUrl(d){ return rapportBase() + "#" + b64url(JSON.stringify(d)); }
function esc(s){ return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
/* Détail des 16 situations : les 4 réactions, celle choisie est colorée */
function detailCards(ans){
  return Q.map((q,i)=>{
    const opts=LET4.map(L=>{const ch=ans[i]===L;
      return '<div class="opt'+(ch?' chosen':'')+'" style="'+(ch?'background:'+TINT[L]+';border-color:'+COL[L]:'')+'"><span class="ob" style="background:'+(ch?COL[L]:'#c9cfdb')+'">'+L+'</span><span class="ot">'+q.o[L]+'</span>'+(ch?'<span class="tick" style="color:'+COL[L]+'">✓ choisi</span>':'')+'</div>'}).join("");
    return '<div class="qcard"><div class="qhead"><span class="qn">'+(i+1)+'</span><span class="qth">'+q.t+'</span></div><div class="qs">'+q.s+'</div><div class="og">'+opts+'</div></div>'}).join("");
}
