/* Note automatique d'un CV pour le séjour Sofia / Istanbul (15-17 ans, itinérant à l'étranger).
   0 à 2 : expérience avec des ados · 0 à 2 : étranger / itinérance · 0 à 1 : capacité à épauler l'équipe. */
(function(g){
  const PAYS = ["espagne","italie","grece","angleterre","royaume-uni","ecosse","irlande","portugal","croatie","maroc","japon","islande",
    "norvege","suede","finlande","danemark","allemagne","pologne","belgique","pays-bas","amsterdam","canada","turquie","istanbul","bulgarie",
    "sofia","roumanie","hongrie","autriche","suisse","republique tcheque","prague","slovenie","montenegro","albanie","malte","pays baltes",
    "lituanie","lettonie","estonie","tunisie","senegal","etats-unis","usa","mexique","londres","barcelone","madrid","rome","berlin","fuerteventura","sicile","sardaigne","baleares","canaries"];
  const NOM_PAYS = {"grece":"Grèce","ecosse":"Écosse","norvege":"Norvège","suede":"Suède","pays-bas":"Pays-Bas","republique tcheque":"République tchèque","slovenie":"Slovénie","etats-unis":"États-Unis","usa":"États-Unis","senegal":"Sénégal","royaume-uni":"Royaume-Uni","pays baltes":"Pays baltes","baleares":"Baléares"};
  const cap = s => NOM_PAYS[s] || s.charAt(0).toUpperCase()+s.slice(1);
  function plain(t){ return String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[’']/g," ").replace(/\s+/g," "); }
  function scoreCv(text){
    const t = plain(text);
    /* 1. ados */
    const ages = new Set(); let m; const re = /(\d{1,2})\s*(?:-|\/|a|à|–)\s*(\d{1,2})\s*ans/g;
    while((m=re.exec(t))){ const a=+m[1], b=+m[2]; if(b>=15 && b<=19 && a>=3 && a<b) ages.add(a+"-"+b+"@"+m.index); }
    const nAges = ages.size;
    const adoWord = /\bados?\b|adolescen|lycee|lyceen|college|preados?|sejours? avec des jeunes|jeunes de 1[1-7]/.test(t);
    let ados = nAges>=2 ? 2 : nAges===1 ? 1.5 : adoWord ? 1 : 0;
    /* 2. étranger / itinérance */
    const pays = PAYS.filter(p=>new RegExp("\\b"+p.replace(/[-\s]/g,"[-\\s]")+"\\b").test(t));
    const itin = /itineran|road ?trip|circuit/.test(t), etr = /etranger|international|europe/.test(t);
    let ext = pays.length>=5 ? 2 : pays.length>=3 ? 1.5 : pays.length>=1 ? 1 : etr ? 0.5 : 0;
    if(itin) ext += 0.5; ext = Math.min(2, ext);
    /* 3. épauler l'équipe */
    const fort = { "assistant(e) sanitaire":/assistante? sanitaire|\bas\b.*sanitaire/, "BAFD":/\bbafd\b/, "direction de séjour":/directeur|directrice|direction|adjoint/, "formation BAFA":/formateur|formatrice|formation bafa|session bafa/ };
    const moyen = { "BPJEPS / DEJEPS":/bpjeps|dejeps/, "coordination":/coordinat|responsable/, "enseignement / sport":/staps|capeps|professeure?|enseignante?/ };
    const atouts = Object.keys(fort).filter(k=>fort[k].test(t)), atoutsM = Object.keys(moyen).filter(k=>moyen[k].test(t));
    const lead = atouts.length ? 1 : atoutsM.length ? 0.5 : 0;
    const exp = Math.min(5, Math.round((ados+ext+lead)*2)/2);
    const facts = [];
    if(nAges) facts.push("Expérience avec des ados de 15 à 17 ans : "+nAges+" mention"+(nAges>1?"s":"")+" dans le CV");
    else if(adoWord) facts.push("Ados ou jeunes cités, sans tranche d'âge précise");
    else facts.push("Pas d'expérience avec des ados repérée");
    if(pays.length) facts.push((itin?"Itinérance · ":"")+"Pays cités : "+pays.slice(0,7).map(cap).join(", "));
    else facts.push(itin ? "Itinérance citée, sans pays" : "Pas de séjour à l'étranger repéré");
    if(atouts.length || atoutsM.length) facts.push("Atouts pour l'équipe : "+atouts.concat(atoutsM).join(", "));
    const lang = []; if(/anglais|english/.test(t)) lang.push("anglais"); if(/turc|turkish/.test(t)) lang.push("turc"); if(/bulgare/.test(t)) lang.push("bulgare");
    if(lang.length) facts.push("Langues utiles : "+lang.join(", "));
    const warn = exp<3 ? (nAges? "" : "Peu d'expérience avec des 15-17 ans repérée") + (pays.length||itin ? "" : (nAges?"":" · ")+"pas de séjour à l'étranger repéré") : "";
    return { exp, facts, warn: warn.replace(/^ · /,""), detail:{ados, ext, lead} };
  }
  g.scoreCv = scoreCv;
})(typeof window!=="undefined" ? window : globalThis);
