/* Find salons and job ads near her, read and improve her CV, take in what other apps share. Loaded after career.js, before app.js. */

/* ---------- places ---------- */
const plain=s=>s.normalize("NFD").replace(/[\u0300-\u036f’']/g,"").toLowerCase();
const norm=s=>plain(String(s||"")).replace(/\bste\b/g,"sainte").replace(/\bst\b/g,"saint").replace(/[^a-z0-9]+/g," ").trim();
const PLACE=new Map(NEAR.places.map(p=>[norm(p[0]),p]));
const placeOf=n=>PLACE.get(norm(String(n||"").split(",")[0]));
const home=()=>placeOf(town())||PLACE.get("lachute");
const kmTo=(x,y,h=home())=>Math.hypot(x-h[1],y-h[2]);
const kmText=k=>(k<1?"< 1":Math.round(k))+" km";

/* ---------- job ads: read twice a day from the federal Job Bank by our website (tools/jobs.js) ---------- */
const ADS_KEY="salon30_ads",ADS_URL="https://aadrenallen.github.io/salon30/live/jobs.json",AD_PAGE="https://www.guichetemplois.gc.ca/rechercheemplois/offredemploi/";
const local=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}};
const cleanAds=p=>({at:+p?.at||0,seen:(Array.isArray(p?.seen)?p.seen:[]).filter(x=>/^\d+$/.test(x)).slice(-400),jobs:(Array.isArray(p?.jobs)?p.jobs:[]).filter(j=>j&&/^\d+$/.test(j.id)&&j.t&&j.e).slice(0,300).map(j=>({...Object.fromEntries(["id","t","e","c","pay","d","exp","edu","duties","when","type","end"].map(k=>[k,typeof j[k]==="string"?j[k].slice(0,600):""])),...(isFinite(j.x)&&isFinite(j.y)&&j.x!==null?{x:+j.x,y:+j.y}:{})}))});
let ADS=cleanAds(local(ADS_KEY,{})),adsState="";
const saveAds=()=>{try{localStorage.setItem(ADS_KEY,JSON.stringify(ADS))}catch{}};
const liveAds=()=>ADS.jobs.filter(j=>!j.end||j.end>=dayKey());
const nearAds=km=>liveAds().filter(j=>km>=999||j.x!==undefined&&kmTo(j.x,j.y)<=km);
const freshAds=()=>nearAds(60).filter(j=>!ADS.seen.includes(j.id));
async function loadAds(){
  if(adsState==="busy")return;adsState="busy";
  try{
    const r=await fetch(window.Capacitor||location.protocol==="file:"?ADS_URL:"./live/jobs.json",{cache:"no-cache",signal:AbortSignal.timeout?.(15000)});
    if(!r.ok)throw 0;
    const p=await r.json();if(!Array.isArray(p.jobs))throw 0;
    ADS=cleanAds({...p,seen:ADS.seen});saveAds();adsState="";
  }catch{adsState="off"}
  if(!run&&(tab==="learn"||tab==="job"&&jobTab==="find")&&!document.activeElement?.matches("input,textarea,select"))render();
}
// plain badges from the ad's own words
const easyAd=j=>/un atout|sera form|débutant|aucune expérience|moins de 7 mois/i.test(j.exp);
const expText=e=>S.lang==="fr"?e:e.replace("à moins de","to").replace(/\bans?\b/g,"yr").replace("mois","mo").replace("et plus","or more").replace("yr to","to");

/* ---------- map, drawn from OpenStreetMap data: works offline ---------- */
const finder={kind:"salons",km:5,pin:"",more:12,q:""},RINGS=[5,15,40,80];
const MU=40; // map units per km
function areaMap(pins,km){
  const h=home(),w=km*2*MU,ht=w*.7,cx=h[1]*MU,cy=h[2]*MU,x0=cx-w/2,y0=cy-ht/2,f=w/390,inV=(x,y,m=0)=>x>x0+m&&x<x0+w-m&&y>y0+m&&y<y0+ht-m;
  const road=(d,c,s)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${s}" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`;
  const names=[];
  for(const p of [h,...NEAR.places.slice().sort((a,b)=>a[3]-b[3]||kmTo(a[1],a[2],h)-kmTo(b[1],b[2],h))]){
    if(names.length>7)break;
    const x=p[1]*MU,y=p[2]*MU;if(!inV(x,y,34*f)||names.some(n=>Math.abs(n[1]-x)<86*f&&Math.abs(n[2]-y)<24*f))continue;
    names.push([p[0],x,y]);
  }
  const dot=pins.length>60?3.2:6.5;
  return `<div class="area" data-km="${km}"><svg viewBox="${[x0,y0,w,ht].map(n=>n.toFixed(1)).join(" ")}" role="img" aria-label="${T("Map around","Carte autour de")} ${esc(h[0])}, ${pins.length} ${T("places. The list is below.","lieux. La liste est plus bas.")}"><path d="${NEAR.map.water}" fill="#2b4380"/>${km<=15?road(NEAR.map.small,"#3b2b56",km>5?.5:1.6):""}${km<=40?road(NEAR.map.mid,"#4b376d",km>15?1:2.4):""}${road(NEAR.map.big,"#7a5a9c",km>15?1.6:3.6)}
  ${pins.map(p=>{const on=p.id===finder.pin;return `<circle class="pin${on?" on":""}" data-pin="${esc(p.id)}" cx="${(p.x*MU).toFixed(1)}" cy="${(p.y*MU).toFixed(1)}" r="${((on?10:dot)*f).toFixed(2)}" fill="${p.mine?"#54d3a6":p.ad?"#ffd166":"#ff7fae"}" stroke="#1d1430" stroke-width="${1.6*f}"/>`}).join("")}
  ${names.map(([n,x,y])=>`<text x="${x}" y="${y+(y===cy&&x===cx?30*f:4*f)}" font-size="${12.5*f}" text-anchor="middle" fill="#e9dcf5" stroke="#1d1430" stroke-width="${3.5*f}" paint-order="stroke" font-family="Nunito" font-weight="800">${esc(n)}</text>`).join("")}</svg><small>© OpenStreetMap</small></div>`;
}
const onStreet=n=>S.salons.find(s=>norm(s.name)===norm(n));
function salonRow([n,x,y,c,st,ph,mail,ig,web,barb],i){
  const mine=onStreet(n),id="s"+i;
  return `<div class="card hit ${finder.pin===id?"on":""}" id="hit-${id}"><button class="who" data-a="pin" data-v="${id}"><b>${barb?"🪒":"✂️"}</b><span><strong>${esc(n)}</strong><small>${kmText(kmTo(x,y))} · ${esc([st,c].filter(Boolean).join(", "))}</small></span></button>
  <span class="go">${ph?`<a href="tel:${ph.replace(/\D/g,"")}" aria-label="${T("Call","Appeler")} ${esc(n)}">📞</a>`:""}<button data-a="${mine?"visit1":"keep"}" data-v="${mine?mine.id:i}" class="${mine?"ok":""}" aria-label="${mine?T("On my street","Sur ma rue"):T("Add to my street","Ajouter à ma rue")} : ${esc(n)}">${mine?"✅":"➕"}</button></span>
  ${finder.pin===id?`<div class="acts quick"><a href="${mapsUrl([n,st,c].filter(Boolean).join(" "))}" data-ext><b>🧭</b>Maps</a>${web?`<a href="${esc(web)}" data-ext><b>🌐</b>${/facebook/.test(web)?"Facebook":T("Website","Site")}</a>`:""}${ig?`<a href="https://www.instagram.com/${esc(ig)}/" data-ext><b>📸</b>Instagram</a>`:""}<a href="https://www.google.com/search?q=${encodeURIComponent(n+" "+c+" instagram")}" data-ext><b>🔎</b>${T("Their photos","Leurs photos")}</a></div>`:""}</div>`;
}
function adRow(j){
  const open=finder.pin===j.id,mine=S.salons.find(s=>s.note.includes("#"+j.id)),days=Math.max(0,Math.round((Date.now()-new Date(j.d+"T12:00"))/864e5));
  const tags=[easyAd(j)?["ok","🌱 "+T("Beginners considered","Débutantes considérées")]:j.exp?["","⏳ "+esc(expText(j.exp))]:null,/^aucun/i.test(j.edu)?["ok",T("No diploma asked","Aucun diplôme demandé")]:j.edu?["","🎓 "+(/équivalente/i.test(j.edu)?T("Diploma or experience","Diplôme ou expérience"):T("Diploma asked","Diplôme demandé"))]:null].filter(Boolean);
  return `<div class="card hit ad ${open?"on":""}" id="hit-${j.id}"><button class="who" data-a="pin" data-v="${j.id}" aria-expanded="${open}"><b>💼</b><span><strong>${esc(j.e)}</strong><small>${esc(j.t)}</small><small>${esc(j.c)}${j.x===undefined?"":" · "+kmText(kmTo(j.x,j.y))} · ${days<1?T("today","aujourd’hui"):days+" "+T("d","j")}</small></span></button>
  <p class="pay">💵 ${esc(j.pay||T("Pay not shown: ask","Salaire non indiqué : demande-le"))}</p>${tags.length?`<div class="tags">${tags.map(([c,n])=>`<span class="${c}">${n}</span>`).join("")}</div>`:""}
  ${open?`${j.when?`<p>🗓️ ${esc(j.when)}</p>`:""}${j.duties?`<p lang="fr">${esc(j.duties.slice(0,300).replace(/(\.)[^.]*$/,"$1"))}</p>`:""}${/diplôme ou|^(?!aucun).+/i.test(j.edu)||/\d ans/.test(j.exp)?`<p class="muted">${T("They ask for more than you have? Apply anyway and offer PAMT: some owners would rather train.","On demande plus que tu as ? Postule quand même et propose le PAMT : des patronnes aiment mieux former.")}</p>`:""}
  <div class="acts"><a class="btn small" href="${AD_PAGE+j.id}" data-ext>${T("Apply","Postuler")} ↗</a><button class="btn small ghost" data-a="adletter" data-v="${j.id}">✍️ ${T("Letter for them","Lettre pour eux")}</button><button class="btn small ghost" data-a="${mine?"visit1":"keepad"}" data-v="${mine?mine.id:j.id}">${mine?"✅ "+T("On my street","Sur ma rue"):"➕ "+T("My street","Ma rue")}</button></div>`:""}</div>`;
}
function findView(){
  const ads=finder.kind==="ads",h=home(),miss=!placeOf(town()),km=finder.km,q=encodeURIComponent;
  const shops=NEAR.salons.map((s,i)=>({s,i,k:kmTo(s[1],s[2],h)})).filter(o=>o.k<=km&&(!finder.q||norm(o.s[0]+" "+o.s[3]).includes(norm(finder.q)))).sort((a,b)=>a.k-b.k);
  const jobs=nearAds(km).sort((a,b)=>b.d.localeCompare(a.d));
  const fresh=freshAds().length,list=ads?jobs:shops,idOf=o=>ads?o.id:"s"+o.i;
  // the one picked on the map comes first
  const top=list.find(o=>idOf(o)===finder.pin),shown=[...(top?[top]:[]),...list.filter(o=>o!==top)].slice(0,finder.more);
  const pins=ads?jobs.filter(j=>j.x!==undefined).map(j=>({id:j.id,x:j.x,y:j.y,ad:1})):shops.map(o=>({id:"s"+o.i,x:o.s[1],y:o.s[2],mine:onStreet(o.s[0])}));
  return `<div class="seg"><button data-a="fkind" data-v="salons" aria-pressed="${!ads}">💈 ${T("Salons","Salons")}</button><button data-a="fkind" data-v="ads" aria-pressed="${ads}">💼 ${T("Job ads","Offres")}${fresh?` <em>${fresh}</em>`:""}</button></div>
  ${areaMap(pins,Math.min(km,80))}
  <div class="around"><label>📍<input id="fTown" list="towns" value="${esc(town())}" maxlength="60" autocomplete="off" aria-label="${T("Town","Ville")}"></label>${[...RINGS,...(ads?[999]:[])].map(k=>`<button class="chip ${k===km?"on":""}" data-a="fkm" data-v="${k}" aria-pressed="${k===km}">${k===999?"Québec":k+" km"}</button>`).join("")}</div><datalist id="towns">${NEAR.places.map(p=>`<option value="${esc(p[0])}">`).join("")}</datalist>
  ${miss?`<p class="muted">${T("I don’t know that town. Showing Lachute.","Je ne connais pas cette ville. Voici Lachute.")}</p>`:""}
  <div class="row-sb"><h3>${ads?`${jobs.length} ${T("open ads","offres ouvertes")}`:`${shops.length} salons`}</h3>${ads?`<small class="muted">${adsState==="busy"?T("Updating…","Mise à jour…"):ADS.at?(Date.now()-ADS.at>7*24*HOUR?"⚠️ ":"")+T("Updated ","Mis à jour : ")+new Date(ADS.at).toLocaleDateString(S.lang==="fr"?"fr-CA":"en-CA",{day:"numeric",month:"short"}):""}</small>`:`<input id="fq" type="search" value="${esc(finder.q)}" placeholder="${T("Name","Nom")}" aria-label="${T("Filter by name","Filtrer par nom")}">`}</div>
  ${shown.map(o=>ads?adRow(o):salonRow(o.s,o.i)).join("")||`<div class="card empty">${ads&&!ADS.jobs.length?T("Ads load when you’re online.","Les offres se chargent quand tu es en ligne."):T("Nothing this close. Try farther.","Rien d’aussi près. Essaie plus loin.")}${ads?`<br>${T("Most salons never post an ad. Write to the ones you like.","La plupart des salons n’affichent jamais. Écris à ceux que tu aimes.")}<br><button class="btn small" data-a="fkind" data-v="salons">💈 ${T("See salons","Voir les salons")}</button>`:""}</div>`}
  ${list.length>shown.length?`<button class="link" data-a="fmore">${T("Show more","En voir plus")} (${list.length-shown.length})</button>`:""}
  ${fold("elsewhere",T("Not in the list?","Pas dans la liste ?"),`<p class="muted">${T("In Maps, Instagram or Indeed, tap Share, then Salon30. It lands on your street.","Dans Maps, Instagram ou Indeed, touche Partager, puis Salon30. Ça arrive sur ta rue.")}</p><div class="acts quick">${[["🗺️","Google Maps",mapsUrl("salon de coiffure "+h[0])],["💼","Indeed",`https://emplois.ca.indeed.com/emplois?q=${q("coiffure")}&l=${q(h[0]+", QC")}`],["⚜️","Québec emploi","https://www.quebecemploi.gouv.qc.ca/plateforme-emploi/"]].map(([i,n,u])=>`<a href="${u}" data-ext><b>${i}</b>${n}</a>`).join("")}</div><button class="btn small ghost" data-a="byhand">✏️ ${T("Type one in","En écrire un")}</button>`)}
  ${ads?"":`<p class="muted tiny">${T("From OpenStreetMap, January 2027. Some may have moved or closed: call first.","Source : OpenStreetMap, janvier 2027. Certains ont pu déménager ou fermer : appelle d’abord.")}</p>`}`;
}
function addToStreet(name,note){
  S.salons.unshift({id:Date.now(),name:name.slice(0,120),note:note.slice(0,180),status:"to_contact",at:0,ok:[],when:""});sel=S.salons[0].id;streetX=0;save();beep("win");toast(T("On your street!","Sur ta rue !"));
}

/* ---------- reading a CV: PDF, Word or text, on the phone only ---------- */
const DATE_RX=/((?:(?:jan|f[ée]v|feb|mar|avr|apr|mai|may|juin|jun|juil|jul|ao[uû]|aug|sep|oct|nov|d[ée]c)[a-zéû]*\.?\s*|(?:[ée]t[ée]|summer)\s*|\d{1,2}[/.-])?(?:19|20)\d\d)(?:\s*(?:[-–—/]|à|au|to|jusqu.à|until)\s*((?:[a-zéû]+\.?\s*|\d{1,2}[/.-])?(?:19|20)\d\d|(?:aujourd.?hui|pr[ée]sent|maintenant|now|current|ce jour|en cours|actuel\w*)))?/i;
const HEADS=[["jobs",/^(exp[ée]riences?( (professionnelles?|de travail|d.emploi))?|(work|professional|employment) (experience|history)|emplois?|parcours professionnel|experience)$/],["edu",/^(formations?( acad[ée]mique| scolaire)?|[ée]tudes|scolarit[ée]|education|dipl[oô]mes?|parcours scolaire)$/],["langs",/^(langues?( parl[ée]es)?|languages?)$/],["avail",/^(disponibilit[ée]s?|availability)$/],["skills",/^(comp[ée]tences?.*|aptitudes?|habilet[ée]s|forces|qualit[ée]s.*|skills?.*|strengths|atouts|coiffure)$/],["other",/^(r[ée]f[ée]rences?.*|int[ée]r[êe]ts?.*|loisirs|interests|hobbies|objectif.*|objective|profil.*|profile|summary|b[ée]n[ée]volat|volunteer.*|coordonn[ée]es|contact|(mon )?portfolio|information.*)$/]];
const headOf=l=>{const k=l.replace(/^[•·▪●\s]+|[:：•\s]+$/g,"").trim().toLowerCase();return k.length<45?(HEADS.find(h=>h[1].test(k))||[])[0]:undefined};
// common jobs: French title, and lines she can claim if they are true
const JOBS_FR=[
[/caissi|cashier|epicerie|grocery/,"Caissière",["Accueil et service de plus de 100 clients par jour","Gestion de la caisse et des paiements sans erreur","Formation de nouveaux employés"]],
[/serveu|waitr|server|barista|cafe|coffee/,"Serveuse",["Service rapide et souriant aux heures de pointe","Gestion des commandes et des paiements","Clientèle régulière fidélisée"]],
[/vend|sales|retail|boutique|store|commis|clerk|magasin/,"Vendeuse",["Conseil personnalisé à la clientèle","Vente de produits complémentaires","Tenue et présentation du plancher de vente"]],
[/garde|babysit|nanny|child|daycare|educatri/,"Gardienne d’enfants",["Soin et sécurité de plusieurs enfants à la fois","Confiance des mêmes familles pendant plusieurs années","Coiffure et routine du matin"]],
[/menage|clean|entretien|janitor|housekeep/,"Préposée à l’entretien",["Nettoyage et désinfection selon un horaire précis","Travail minutieux et autonome","Suivi des produits et du matériel"]],
[/beneficiaire|caregiver|patient|health|psw|aide a domicile/,"Préposée aux bénéficiaires",["Soins d’hygiène et de confort avec respect","Écoute et patience auprès de personnes âgées","Coiffage et mise en beauté des résidents"]],
[/reception|adjointe|secretai|admin|office|bureau/,"Réceptionniste",["Accueil et prise de rendez-vous","Gestion du téléphone et de l’agenda","Encaissement et suivi des dossiers"]],
[/cuisin|cook|kitchen|plonge|dish|restaurant|fast food/,"Aide-cuisinière",["Respect strict des règles d’hygiène","Travail d’équipe aux heures de pointe","Préparation et organisation du poste"]],
[/usine|factory|entrepot|warehouse|production|emball|pack/,"Préposée à la production",["Respect des délais et de la qualité","Ponctualité et assiduité","Respect des règles de sécurité"]],
[/ongle|nail|esthet|beauty|maquill|makeup|cils|lash/,"Technicienne en beauté",["Service complet de l’accueil au paiement","Désinfection des outils entre chaque cliente","Conseil sur les soins à la maison"]],
[/coiff|hair|salon|barb/,"Assistante en coiffure",["Shampoings et préparation des clientes","Nettoyage et désinfection des postes","Accueil et prise de rendez-vous"]]];
const jobKind=title=>JOBS_FR.find(j=>j[0].test(plain(title)));
const frTitle=v=>/cashier|waitr|server\b|barista|clerk|sales|babysit|nanny|cleaner|housekeep|caregiver|receptionist|\bcook|dishwash|factory|warehouse|packer|nail tech|lash|hair/i.test(v)?jobKind(v)?.[1]||v:v;
const CAN_RX={wash:/shampo|soins? capillaire/,dry:/brushing|blow.?dr|mise en plis|sechage/,iron:/\bfer\b|ondulation|curling|waves/,braid:/tresse|chignon|braid|updo/,cut:/coupes? (de base|de cheveux|femme)|haircut/,men:/tondeuse|clipper|fade/,tint:/retouche|root colou?r/,foil:/meches|foils?|balayage/,ext:/rallonge|extension/,clean:/desinfect|disinfect|steriliz/};
const SOFT_RX={serv:/service.{0,12} client|clients? (par|a) |customer service|clientele/,cash:/caisse|cash|paiement/,book:/rendez.vous|telephone|appointment|booking|reception/,sell:/vente|vend|sales|selling/,tidy:/entretien menager|menage|cleaning|entretien des/,team:/equipe|team/,rush:/sous pression|heures de pointe|fast.paced|\brush\b|stress/,kids:/enfant|child|personnes agees|elder|beneficiaire|patien(ce|t)/};
function parseCv(text){
  const lines=String(text).replace(/\r/g,"").replace(/[\u00a0\u2009\u202f\t]/g," ").split("\n").map(l=>{l=l.replace(/\s{2,}/g," ").trim();const h=l.replace(/^•\s*/,"");return headOf(h)||/^\p{Lu}[\p{L}'’-]+ \p{Lu}[\p{L}'’-]+$/u.test(h)?h:l}).filter(Boolean).slice(0,400),all=lines.join("\n"),flat=plain(all),out={};
  out.mail=(all.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/)||[])[0]||"";
  out.phone=(all.match(/(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]\d{4}/)||[])[0]||"";
  out.link=(all.match(/(?:https?:\/\/)?(?:www\.)?(?:instagram\.com|linktr\.ee|tiktok\.com)\/[\w.@/-]+/i)||[])[0]||"";
  const isName=l=>/^[\p{Lu}][\p{L}'’.-]+(?: [\p{L}'’.-]+){1,3}$/u.test(l)&&l.split(" ").filter(w=>/^\p{Lu}/u.test(w)).length>1&&!headOf(l)&&!/curriculum|vitae|apprenti|coiff|resume|stylis/i.test(l)&&!placeOf(l);
  const named=lines.slice(0,8).find(isName)||lines.find((l,i)=>isName(l)&&headOf(lines[i+1]||""))||""; // a side column can come before the name
  out.name=named;if(out.name===out.name.toUpperCase())out.name=out.name.toLowerCase().replace(/(^|[\s'’-])\p{L}/gu,m=>m.toUpperCase());
  for(const l of lines.slice(0,14)){const hit=NEAR.places.filter(p=>p[0].length>3&&(" "+norm(l)+" ").includes(" "+norm(p[0])+" ")).sort((a,b)=>b[0].length-a[0].length)[0];if(hit&&!/\d{4}\s*[-–]/.test(l)){out.town=hit[0];break}}
  const sec={};let cur="top";
  for(const l of lines){if(l===named)continue;const h=headOf(l);if(h){cur=h;continue}const inl=l.match(/^(langues?(?: parlées)?|languages?|disponibilités?|availability)\s*:\s*(.+)$/i);if(inl){(sec[headOf(inl[1])]||=[]).push(inl[2]);continue}(sec[cur]||=[]).push(l)}
  const bare=l=>l.replace(/^[•·▪●◦*‣–—-]\s*/,""),isLi=l=>/^[•·▪●◦*‣–—-]\s*\S/.test(l);
  out.langs=(sec.langs||[]).map(bare).join(", ").slice(0,80)||[[/francais|french/,"Français"],[/anglais|english/,"Anglais"],[/espagnol|spanish/,"Espagnol"],[/arabe|arabic/,"Arabe"],[/russe|russian/,"Russe"]].filter(x=>x[0].test(flat)).map(x=>x[1]).join(", ");
  out.langs=out.langs.replace(/\bFrench\b/gi,"Français").replace(/\bEnglish\b/gi,"Anglais").replace(/\bSpanish\b/gi,"Espagnol");
  out.avail=(sec.avail||[]).map(bare).join(", ").slice(0,120);
  out.edu=(sec.edu||[]).map(bare).filter(l=>!/^autoformation|couleur et normes/i.test(l)).slice(0,2).join(", ").slice(0,160);
  // jobs: each date opens one; its title is on the same line, or in the lines just before (or after, when the date comes first)
  const J=sec.jobs||[],at=J.map((l,i)=>!isLi(l)&&DATE_RX.test(l)?i:-1).filter(i=>i>=0);out.jobs=[];
  const wordy=l=>l.replace(DATE_RX,"").replace(/[()|,;:–—-]+\s*$/,"").replace(/^[\s()|,;:–—-]+/,"").trim();
  const dateFirst=at.length&&at[0]===0&&!wordy(J[0]);
  at.forEach((i,n)=>{
    const end=at[n+1]??J.length,prev=n?at[n-1]+1:0,own=wordy(J[i]);let head=own?[own]:[],used=i;
    if(!own&&!dateFirst)for(let k=i-1;k>=prev&&!isLi(J[k])&&head.length<2;k--)head.unshift(J[k]);
    if(own||dateFirst)for(let k=i+1;k<end&&!isLi(J[k])&&head.length<2;k++){if(J[k].length>60||/[.]$/.test(J[k]))break;if(n<at.length-1&&own&&k===end-1)break;head.push(J[k]);used=k}
    const [a,...b]=head.join(" | ").split(/\s*\|\s*|\s+[–—-]\s+|,\s+|\s+(?:chez|at|@)\s+/).filter(Boolean);
    if(!a)return;
    const body=J.slice(used+1,end),li=body.filter(isLi);
    const duties=(li.length?li:body.filter(l=>l.length>12)).map(bare).map(x=>x.replace(/[.;]\s*$/,"")).slice(0,3);
    out.jobs.push({t:a.slice(0,80),p:b.join(", ").slice(0,80),d:J[i].match(DATE_RX)[0].replace(/\s*[–—]\s*/,"-").slice(0,30),w:duties.join("; ").slice(0,300)});
  });
  out.jobs=out.jobs.slice(0,5);
  out.can=Object.keys(CAN_RX).filter(k=>CAN_RX[k].test(flat));out.soft=Object.keys(SOFT_RX).filter(k=>SOFT_RX[k].test(flat));
  // things an employer may not ask for, so a CV should not offer them
  out.drop=[[/\b\d{3}[ -]\d{3}[ -]\d{3}\b(?![ -]?\d)/,["Social insurance number","Numéro d’assurance sociale"]],[/date de naissance|date of birth|\bne(e)? le\b|\b\d\d ans\b(?! d)|years old/,["Age or birth date","Âge ou date de naissance"]],[/(?<!\p{L})(c[ée]libataire|mariée?|[ée]tat civil|marital status|single)(?!\p{L})/iu,["Marital status","État civil"]],[/nationalite|nationality|religion/,["Nationality or religion","Nationalité ou religion"]]].filter(x=>x[0].test(flat)||x[0].test(all)).map(x=>x[1]);
  return out;
}
// an AI's answer comes back as JSON with the same field names
function parseAi(text){
  const m=String(text).match(/\{[^]*\}/);if(!m)return null;
  let p;try{p=JSON.parse(m[0].replace(/[“”]/g,'"'))}catch{return null}
  if(!p||typeof p!=="object"||!(Array.isArray(p.jobs)||p.edu||p.why||p.avail))return null;
  const s=(v,n)=>typeof v==="string"?v.replace(/\s+/g," ").trim().slice(0,n):Array.isArray(v)?v.filter(x=>typeof x==="string").join("; ").slice(0,n):"";
  return{ai:true,langs:s(p.langs,80),avail:s(p.avail,120),edu:s(p.edu,160),why:s(p.why,300),jobs:(Array.isArray(p.jobs)?p.jobs:[]).slice(0,3).filter(j=>j&&typeof j==="object").map(j=>({t:s(j.t,80),p:s(j.p,80),d:s(j.d,30),w:s(j.w,300)})).filter(j=>j.t),can:[],soft:[],drop:[]};
}
// PDF pieces back into reading order, one column at a time
function pdfLines(items){
  const rows=[];
  for(const o of items.filter(o=>o.s.trim()).sort((a,b)=>b.y-a.y||a.x-b.x)){
    const r=rows.find(r=>Math.abs(r.y-o.y)<Math.max(2,o.h*.35));r?r.it.push(o):rows.push({y:o.y,it:[o]});
  }
  const segs=[];
  rows.forEach((r,ri)=>{let c=null;for(const o of r.it.sort((a,b)=>a.x-b.x)){if(c&&o.x-c.x2<o.h*1.6){c.s+=(o.x-c.x2>o.h*.12&&!/\s$/.test(c.s)?" ":"")+o.s;c.x2=o.x+o.w}else segs.push(c={r:ri,x:o.x,x2:o.x+o.w,s:o.s})}});
  let cut=0,best=-1e9;
  for(const x of new Set(segs.map(s=>Math.round(s.x)))){
    const L=segs.filter(s=>s.x2<x),R=segs.filter(s=>s.x>=x-1),span=a=>[Math.min(...a.map(s=>s.r)),Math.max(...a.map(s=>s.r))],over=segs.length-L.length-R.length;
    if(L.length<4||R.length<4||over>segs.length*.2)continue;
    const [a,b]=span(L),[c,d]=span(R);if(Math.min(b,d)-Math.max(a,c)<Math.max(3,Math.min(b-a,d-c)*.5))continue; // one under the other, not side by side
    if(R.filter(s=>DATE_RX.test(s.s)&&s.s.length<34).length>R.length*.5)continue; // dates on the right are not a column
    const score=Math.min(L.length,R.length)-over*3;if(score>best){best=score;cut=x}
  }
  if(!cut)return rows.map((r,i)=>segs.filter(s=>s.r===i).map(s=>s.s.trim()).join("  "));
  const over=segs.filter(s=>s.x<cut-1&&s.x2>=cut);
  return[...over,...segs.filter(s=>s.x2<cut),...segs.filter(s=>s.x>=cut-1)].map(s=>s.s.trim());
}
let pdfReady;
const loadPdf=()=>pdfReady||=new Promise((ok,no)=>{const s=document.createElement("script");s.src="./pdf.min.js";s.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc="./pdf.worker.min.js";ok(pdfjsLib)};s.onerror=()=>{pdfReady=null;no(Error("pdf"))};document.head.append(s)});
async function pdfText(buf){
  const lib=await loadPdf(),doc=await lib.getDocument({data:buf,isEvalSupported:false,verbosity:0}).promise,out=[];
  for(let n=1;n<=Math.min(doc.numPages,6);n++){
    const page=await doc.getPage(n),{items}=await page.getTextContent();
    out.push(...pdfLines(items.filter(i=>i.str!==undefined).map(i=>({s:i.str,x:i.transform[4],y:i.transform[5],w:i.width,h:Math.hypot(i.transform[2],i.transform[3])||10}))));
  }
  doc.destroy();return out.join("\n");
}
async function unzipOne(u,name){
  const v=new DataView(u.buffer,u.byteOffset,u.byteLength);let e=u.length-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;
  if(e<0)throw Error("zip");
  for(let i=0,p=v.getUint32(e+16,true);i<v.getUint16(e+10,true);i++){
    const nl=v.getUint16(p+28,true),n=new TextDecoder().decode(u.subarray(p+46,p+46+nl));
    if(n===name){const o=v.getUint32(p+42,true),from=o+30+v.getUint16(o+26,true)+v.getUint16(o+28,true),data=u.subarray(from,from+v.getUint32(p+20,true));
      return v.getUint16(p+10,true)?new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()):data}
    p+=46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true);
  }
  throw Error("zip");
}
async function docxText(u){
  const x=new DOMParser().parseFromString(new TextDecoder().decode(await unzipOne(u,"word/document.xml")),"text/xml");
  return[...x.getElementsByTagName("w:p")].map(p=>(p.getElementsByTagName("w:numPr").length?"• ":"")+[...p.getElementsByTagName("*")].map(e=>e.tagName==="w:t"?e.textContent:e.tagName==="w:tab"?"   ":e.tagName==="w:br"?"\n":"").join("")).join("\n");
}
let cvIn=null; // what was read, waiting for her yes
function takeCvText(text){
  const f=parseAi(text)||parseCv(text),c=S.cv,found=[];
  const add=(k,n,v,old)=>{if(v&&v!==old)found.push({k,n,v,old:old||"",on:!old||!!f.ai})};
  add("name",["Name","Nom"],f.name,S.name);add("link",["Portfolio","Portfolio"],f.link,S.link);
  for(const [k,n] of CV_FIELDS)add(k,n,f[k],c[k]);
  add("why",["Why this salon","Pourquoi ce salon"],f.why,c.why);
  f.jobs.forEach((j,i)=>{
    if(!f.ai)j.t=frTitle(j.t);
    const slot=c.jobs.findIndex(o=>plain(o.t+o.p)===plain(j.t+j.p)),at=slot<0?i:slot,o=c.jobs[at];
    found.push({k:"job"+at,job:j,slot:at,n:["Job","Emploi"],v:[j.t,j.p,j.d].filter(Boolean).join(" · "),sub:j.w,old:o&&(o.t||o.p)?[o.t,o.p].filter(Boolean).join(", "):"",on:at<3&&(f.ai||!o||!(o.t||o.p)||slot>=0)});
  });
  for(const [k,l,n] of [["can",CAN,["Hair skills","Coiffure"]],["soft",SOFT,["Strengths","Forces"]]]){const fresh=f[k].filter(x=>!c[k].includes(x));if(fresh.length)found.push({k,ids:fresh,n,v:picked(fresh,l).join(", "),old:"",on:true})}
  cvIn={text:String(text).slice(0,20000),found:found.filter(x=>x.slot===undefined||x.slot<3),drop:f.drop,ai:!!f.ai};tab="job";jobTab="kit";jobOpen="cvread";
}
async function readCv(file){
  try{
    if(file.size>15e6)throw Error("big");
    const u=new Uint8Array(await file.arrayBuffer()),sig=String.fromCharCode(...u.subarray(0,5));
    toast(T("Reading…","Lecture…"));
    const text=sig==="%PDF-"?await pdfText(u):sig.startsWith("PK")?await docxText(u):/^text|json/.test(file.type)||/\.(txt|md)$/i.test(file.name)?new TextDecoder().decode(u):null;
    if(text===null){toast(T("Use a PDF or Word (.docx) file","Utilise un PDF ou un fichier Word (.docx)"));return}
    if(text.replace(/\s/g,"").length<40){cvIn={scan:true,found:[],drop:[]};tab="job";jobTab="kit";jobOpen="cvread"}else takeCvText(text);
  }catch(e){toast(T("Couldn’t read that file. Try a PDF, or paste the text.","Fichier illisible. Essaie un PDF, ou colle le texte."));return}
  if(!run){render();scrollTo(0,0)}
}
function useCv(){
  for(const x of cvIn.found.filter(x=>x.on)){
    if(x.job)S.cv.jobs[x.slot]={...x.job};
    else if(x.ids)S.cv[x.k].push(...x.ids.filter(i=>!S.cv[x.k].includes(i)));
    else if(x.k==="name"||x.k==="link")S[x.k]=x.v.slice(0,x.k==="name"?60:220);
    else S.cv[x.k]=x.v;
  }
  S.cv=cleanCv(S.cv);cvIn=null;jobOpen="cv";save();beep("win");confetti(20);
}
function cvReadView(){
  const n=cvIn?.found.filter(x=>x.on).length;
  return `${back(T("Read my CV","Lire mon CV"))}
  ${cvIn?.scan?`<div class="verdict warn">${T("That PDF is a picture. Open it in Google Lens, copy the text, then paste it here.","Ce PDF est une image. Ouvre-le dans Google Lens, copie le texte, puis colle-le ici.")}</div>`:""}
  ${cvIn&&!cvIn.scan?`${cvIn.drop.length?`<div class="verdict warn"><strong>${T("Leave these out. Salons can’t ask for them:","À enlever. Un salon n’a pas à les demander :")}</strong> ${cvIn.drop.map(t).join(", ")}</div>`:""}
  ${cvIn.found.length?`<h3>${cvIn.ai?T("Suggested. Keep only what’s true.","Proposé. Garde seulement ce qui est vrai."):T("Found. Tap to keep or skip.","Trouvé. Touche pour garder ou non.")}</h3>${cvIn.found.map((x,i)=>`<button class="card took ${x.on?"on":""}" data-a="cvtake" data-v="${i}" aria-pressed="${x.on}"><b>${x.on?"✅":"⬜"}</b><span><small>${t(x.n)}</small>${esc(x.v)}${x.sub?`<small>${esc(x.sub)}</small>`:""}${x.old&&x.on?`<small class="was">${T("replaces","remplace")} : ${esc(x.old)}</small>`:""}</span></button>`).join("")}<button class="btn wide" data-a="cvuse" ${n?"":"disabled"}>${T("Put in my CV","Mettre dans mon CV")} (${n})</button>`:`<div class="card empty">${T("Nothing new in there.","Rien de nouveau là-dedans.")}</div>`}`:""}
  <div class="card"><label class="fld">${T("Or paste your CV, or an AI’s answer","Ou colle ton CV, ou la réponse d’une IA")}<textarea id="cvPaste" rows="4"></textarea></label><div class="acts"><button class="btn small" data-a="cvpaste">${T("Read it","Lire")}</button><label class="btn small ghost">📂 ${T("Choose a file","Choisir un fichier")}<input class="sr" type="file" data-cvfile accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"></label></div><p class="muted">🔒 ${T("Read on your phone. Nothing is sent.","Lu sur ton téléphone. Rien n’est envoyé.")}</p></div>`;
}

/* ---------- CV helper: what to fix next, French check, AI ---------- */
function cvTips(){
  const c=S.cv,J=c.jobs.filter(j=>j.t||j.p),tip=(ok,w,p)=>({ok,w,p});
  return[
    tip(!!S.name.trim().includes(" "),1,["Add your first and last name","Ajoute ton prénom et ton nom"]),
    tip(!!(c.phone&&c.mail),2,["Add both phone and email","Ajoute téléphone et courriel"]),
    tip(!c.mail||!/\d{3,}|sexy|babe|bitch|420|xx/i.test(c.mail.split("@")[0]),1,["Use a simple email: first.last","Prends un courriel simple : prenom.nom"]),
    tip(c.can.length>=2,2,["Pick two hair skills you’ve really done","Choisis deux gestes de coiffure déjà faits"]),
    tip(c.soft.length>=3,1,["Pick three strengths","Choisis trois forces"]),
    tip(J.length>0,2,["Add one job, even babysitting","Ajoute un emploi, même du gardiennage"]),
    tip(!J.length||J.every(j=>j.w),2,["Say one thing you did in each job","Dis une chose que tu faisais à chaque emploi"]),
    tip(!J.length||J.some(j=>/\d/.test(j.w)),1,["Put a number in: clients a day, years, people trained","Mets un chiffre : clients par jour, années, gens formés"]),
    tip(!J.length||J.every(j=>j.d),1,["Add the years of each job","Ajoute les années de chaque emploi"]),
    tip(!!c.avail,2,["Say when you can work. Thursday to Saturday wins","Dis quand tu peux travailler. Jeudi à samedi, c’est gagnant"]),
    tip(/fran/i.test(c.langs),1,["List your languages, French first","Nomme tes langues, le français d’abord"]),
    tip(!!S.link,2,["Link your Instagram or photo album","Ajoute ton Instagram ou ton album photo"])];
}
const ENGLISH=/\b(the|and|with|of|for|in|at|my|years?|served|worked|helped|trained|customers?|high school|diploma|weekends?|evenings?|mornings?|(mon|tues|wednes|thurs|fri|satur|sun)days?|english|french|cleaned|managed)\b/i;
const proofFields=()=>[...S.cv.jobs.flatMap((j,i)=>[["jobs."+i+".t",j.t],["jobs."+i+".w",j.w]]),...["langs","avail","edu","why"].map(k=>[k,S.cv[k]])].filter(x=>x[1].trim());
let proof=null; // {busy} or {list:[{k,from,to}]} or {err}
const fixWith=(s,ms,at)=>ms.filter(m=>m.offset>=at&&m.offset+m.length<=at+s.length&&m.replacements?.[0]&&!/STYLE|REDUND|REGIONAL/.test(m.rule?.category?.id||"")&&!(/MORFOLOGIK|TYPOS/.test((m.rule?.id||"")+(m.rule?.category?.id||""))&&/^\p{Lu}/u.test(s.slice(m.offset-at))&&m.offset>at)).sort((a,b)=>b.offset-a.offset).reduce((o,m)=>o.slice(0,m.offset-at)+m.replacements[0].value+o.slice(m.offset-at+m.length),s);
async function proofread(){
  const fields=proofFields();
  if(!fields.length){toast(T("Write something first","Écris d’abord quelque chose"));return}
  proof={busy:true};render();
  try{
    const wait=()=>AbortSignal.timeout?.(20000),ask=async(u,o)=>{const r=await fetch(u,{...o,signal:wait(),referrerPolicy:"no-referrer"});if(!r.ok)throw Error(r.status);return r.json()};
    let part=false;const fr=[];
    for(const [k,v] of fields){ // one at a time: the free translator refuses bursts
      let o=v;
      if(k.endsWith(".t"))o=frTitle(v);
      else if(ENGLISH.test(v)&&!part)try{
        const r=await ask("https://api.mymemory.translated.net/get?langpair=en%7Cfr-CA&q="+encodeURIComponent(v)),x=r.responseData?.translatedText;
        if(+r.responseStatus===200&&x&&!/MYMEMORY|QUERY LENGTH/.test(x))o=x.replace(/&#39;/g,"’").replace(/&quot;/g,'"').replace(/&amp;/g,"&").replace(/\u00a0/g," ");else part=true;
      }catch{part=true}
      fr.push(o);
    }
    const lt=await ask("https://api.languagetool.org/v2/check",{method:"POST",body:new URLSearchParams({language:"fr-CA",text:fr.join("\n\n")})});
    let at=0;const list=[];
    fr.forEach((s,i)=>{const to=fields[i][0].endsWith(".t")||part&&ENGLISH.test(s)?s:fixWith(s,lt.matches||[],at);at+=s.length+2;if(to!==fields[i][1])list.push({k:fields[i][0],from:fields[i][1],to})});
    proof={list,part};
  }catch(e){proof={err:true};console.warn("proofread:",e?.message)}
  if(!run&&tab==="job")render();
}
// her own free Gemini key, kept out of backups
const AI_KEY="salon30_ai",aiKey=()=>{try{return localStorage.getItem(AI_KEY)||""}catch{return""}};
async function gemini(system,turns){
  const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent",{method:"POST",referrerPolicy:"no-referrer",signal:AbortSignal.timeout?.(60000),headers:{"content-type":"application/json","x-goog-api-key":aiKey()},body:JSON.stringify({systemInstruction:{parts:[{text:system}]},contents:turns.map(([who,text])=>({role:who,parts:[{text}]}))})});
  if(!r.ok)throw Error(r.status===429?T("Free limit reached. Try again later.","Limite gratuite atteinte. Réessaie plus tard."):[400,401,403].includes(r.status)?T("The key was refused. Check it.","La clé est refusée. Vérifie-la."):T("The AI didn’t answer. Try again.","L’IA n’a pas répondu. Réessaie."));
  const p=await r.json(),out=(p.candidates?.[0]?.content?.parts||[]).filter(x=>!x.thought).map(x=>x.text||"").join("").trim();
  if(!out)throw Error(T("The AI didn’t answer. Try again.","L’IA n’a pas répondu. Réessaie."));
  return out;
}
// no name, phone, email or town in here
const cvPrompt=()=>`Tu aides une débutante à améliorer son CV pour un poste d’assistante ou d’apprentie en coiffure (PAMT) au Québec. Réécris en français québécois professionnel, simple et vrai. N’invente aucun emploi, chiffre, diplôme ni compétence. Garde les lieux et les années tels quels. Chaque « w » : une à trois réalisations séparées par « ; », chacune de moins de 90 caractères, qui commencent par un nom d’action (Accueil, Gestion, Formation…) et montrent ce qui sert en salon. Réponds seulement avec ce JSON, mêmes clés : ${JSON.stringify({jobs:S.cv.jobs.filter(j=>j.t||j.p),edu:S.cv.edu,langs:S.cv.langs,avail:S.cv.avail,why:S.cv.why})}`;
let aiBusy=false;
const aiErr=e=>toast(e?.name==="TypeError"||/abort|timeout/i.test(e?.name||"")?T("No connection. Try again.","Pas de connexion. Réessaie."):e.message);
async function aiCv(){
  if(!S.cv.jobs.some(j=>j.t)&&!S.cv.edu){toast(T("Add a job or your studies first","Ajoute d’abord un emploi ou tes études"));return}
  if(!aiKey()){await copy(cvPrompt());cvIn=null;jobOpen="cvread";render();scrollTo(0,0);toast(T("Prompt copied. Paste it in your AI app, then bring the answer back here.","Consigne copiée. Colle-la dans ton appli d’IA, puis rapporte la réponse ici."));return}
  if(aiBusy)return;aiBusy=true;render();
  try{const a=await gemini("Tu réponds seulement en JSON valide.",[["user",cvPrompt()]]);if(!parseAi(a))throw Error(T("The AI’s answer was unclear. Try again.","Réponse de l’IA pas claire. Réessaie."));takeCvText(a);beep("win")}catch(e){aiErr(e)}
  aiBusy=false;if(!run)render();
}
let chat=[];
async function coachSay(text){
  if(aiBusy)return;const from=chat.length;chat.push(["user",text]);aiBusy=true;render();
  try{chat.push(["model",await gemini(aiPrompt()+" Réponds en moins de 90 mots, sans mise en forme.",chat)])}catch(e){chat.length=from;aiErr(e)}
  aiBusy=false;if(!run&&jobOpen==="coach"){render();$("#coachIn")?.scrollIntoView({block:"end"})}
}
const aiCard=()=>`<form id="aikey" class="card"><strong>🤖 ${T("AI inside the app, free","L’IA dans l’appli, gratuite")}</strong><p class="muted">${T("Get a free key from Google, paste it once. Google may keep what’s sent, so your name, phone, email and town are left out.","Prends une clé gratuite chez Google, colle-la une fois. Google peut garder ce qui est envoyé : ton nom, téléphone, courriel et ville n’y sont pas.")}</p><div class="acts"><a class="btn small ghost" href="https://aistudio.google.com/apikey" data-ext>${T("Get my key","Obtenir ma clé")} ↗</a></div><input name="k" type="password" autocomplete="off" value="${esc(aiKey())}" placeholder="${T("Paste the key","Colle la clé")}" aria-label="${T("AI key","Clé d’IA")}"><button class="btn small">${T("Save","Enregistrer")}</button></form>`;
function coachView(){
  return `${back(T("Interview with AI","Entrevue avec l’IA"))}${aiKey()?`${chat.slice(1).map(([w,x])=>`<p class="say ${w==="user"?"me":""}" lang="fr">${esc(x)}</p>`).join("")}${aiBusy?`<p class="say">…</p>`:""}${chat.length?`<form id="coach" class="card"><textarea id="coachIn" name="m" rows="2" required maxlength="1200" aria-label="${T("My answer","Ma réponse")}" placeholder="${T("My answer, in French. The mic on your keyboard works too.","Ma réponse. Le micro du clavier marche aussi.")}"></textarea><button class="btn small" ${aiBusy?"disabled":""}>${T("Answer","Répondre")}</button></form>`:`<button class="btn wide" data-a="coachgo" ${aiBusy?"disabled":""}>🎤 ${T("Start","Commencer")}</button>`}`:aiCard()+`<button class="link" data-a="ai">${T("Or copy the prompt for another AI app","Ou copier la consigne pour une autre appli d’IA")}</button>`}`;
}
function cvHelp(){
  const tips=cvTips(),pct=Math.round(tips.filter(x=>x.ok).reduce((a,x)=>a+x.w,0)/tips.reduce((a,x)=>a+x.w,0)*100),todo=tips.filter(x=>!x.ok).sort((a,b)=>b.w-a.w);
  return `<div class="card helper"><div class="row-sb"><strong>${todo.length?T("Next to fix","À améliorer"):"🎉 "+T("Ready to send","Prêt à envoyer")}</strong><em>${pct}%</em></div><i class="mini"><i style="width:${pct}%"></i></i>${todo.length?`<ul class="lines">${todo.slice(0,3).map(x=>`<li>${t(x.p)}</li>`).join("")}</ul>`:""}${helpBtns()}</div>`;
}
const helpBtns=()=>`<div class="acts"><button class="btn small ghost" data-a="proof" ${proof?.busy?"disabled":""}>✨ ${proof?.busy?T("Checking…","Vérification…"):T("Fix my French","Corriger mon français")}</button><button class="btn small ghost" data-a="aicv" ${aiBusy?"disabled":""}>🤖 ${aiBusy?T("Writing…","Rédaction…"):T("Improve with AI","Améliorer avec l’IA")}</button></div>
  ${proof?.err?`<p class="verdict warn">${T("No answer. Check your connection and try again.","Pas de réponse. Vérifie ta connexion et réessaie.")}</p>`:proof?.list?(proof.part?`<p class="verdict warn">${T("The free translator is full for now. English lines stay as they are: try later, or use AI.","Le traducteur gratuit est plein pour l’instant. Les lignes en anglais restent : réessaie plus tard, ou prends l’IA.")}</p>`:"")+(proof.list.length?`${proof.list.map((x,i)=>`<div class="fix"><s>${esc(x.from)}</s><b lang="fr">${esc(x.to)}</b><button class="btn small" data-a="fixuse" data-v="${i}">${T("Use","Prendre")}</button></div>`).join("")}<small class="muted">${T("Automatic: read it before you take it.","Automatique : lis avant de prendre.")}</small>`:proof.part?"":`<p class="verdict ok">${T("No mistakes found.","Aucune faute trouvée.")}</p>`):`<small class="muted">${T("The French check sends these lines, never your name or contacts, to LanguageTool and MyMemory (free).","La correction envoie ces lignes, jamais ton nom ni tes coordonnées, à LanguageTool et MyMemory (gratuits).")}</small>`}`;
// ready lines for a job, from its title
const dutyChips=i=>{const j=S.cv.jobs[i],k=j.t&&jobKind(j.t);return k?`<p class="muted" style="margin:0 0 6px">${T("True for you? Tap to add.","Vrai pour toi ? Touche pour ajouter.")}</p><div class="chips">${k[2].map((x,n)=>{const on=j.w.includes(x);return `<button class="chip ${on?"on":""}" data-a="duty" data-v="${i}:${n}" aria-pressed="${on}" lang="fr">${x}</button>`}).join("")}</div>`:""};

/* ---------- shared from Maps, Instagram, Indeed, Files… ---------- */
function takeShare(text){
  text=String(text||"").trim();if(!text)return;
  if(parseAi(text)||text.length>500&&/exp[ée]rience|formation|education/i.test(text)){takeCvText(text);return}
  const url=(text.match(/https?:\/\/\S+/)||[])[0]||"",ig=(url.match(/instagram\.com\/([\w.]+)/i)||[])[1],c=reach({note:text.replace(url,"")});
  let name=(text.replace(/https?:\/\/\S+/g,"").split("\n").map(l=>l.trim()).find(l=>l&&!/^[\d\s().+-]+$/.test(l))||"").replace(/^(?:check out|voici|découvrez|regarde[zs]?)\s+/i,"").replace(/\s+(?:sur|on) (?:instagram|google maps|indeed).*$/i,"").slice(0,120);
  if(ig&&!/^(p|reel|explore|stories)$/.test(ig)&&(!name||/instagram|profile?/i.test(name)))name="@"+ig;
  const known=NEAR.salons.find(s=>name&&norm(s[0])===norm(name)),ph=c.ph||known?.[5]||"";
  draft={n:name,c:[ph,c.mail,ig&&!/^(p|reel|explore|stories)$/.test(ig)?"@"+ig:"",/indeed/.test(url)?"Indeed":"",known?`📍 ${[known[4],known[3]].filter(Boolean).join(", ")}`:""].filter(Boolean).join(", ")};
  tab="job";jobTab="plan";jobOpen="";lot=true;
}
async function checkShare(){
  const P=window.Capacitor?.Plugins?.ShareIn;let got=null;
  if(P)got=await P.take().catch(()=>{toast(T("Couldn’t read what was shared","Impossible de lire ce partage"));return null});
  else{const q=new URLSearchParams(location.search);if(q.has("text")||q.has("url")||q.has("title")){got={text:[q.get("title"),q.get("text"),q.get("url")].filter(Boolean).join("\n")};history.replaceState(history.state,"",location.pathname)}}
  if(!got||!got.text&&!got.data)return;
  if(run){if(run.kind==="boss"||run.kind==="hello"){toast(T("Finish this first, then share again","Finis d’abord ceci, puis partage encore"));return}history.back();await new Promise(r=>setTimeout(r,300))}
  if(got.data)await readCv(new File([Uint8Array.from(atob(got.data),c=>c.charCodeAt(0))],got.name||"cv",{type:got.type||""}));
  else{takeShare(got.text);render();scrollTo(0,0)}
}

Object.assign(globalThis.JOB_ACT,{
  fkind:v=>{finder.kind=v;finder.pin="";finder.more=12;if(v==="ads"){if(finder.km<40)finder.km=80;if(!ADS.at||Date.now()-ADS.at>6*HOUR)loadAds();setTimeout(()=>{ADS.seen=[...new Set([...ADS.seen,...ADS.jobs.map(j=>j.id)])].slice(-400);saveAds()},0)}else if(finder.km>80)finder.km=15},
  fkm:v=>{finder.km=+v;finder.pin="";finder.more=12},
  fmore:()=>{finder.more+=24},
  pin:v=>{finder.pin=finder.pin===v?"":v;beep("tap")},
  keep:v=>{const [n,,,c,st,ph,mail,ig]=NEAR.salons[v];addToStreet(n,[ph,mail,ig&&"@"+ig,"📍 "+[st,c].filter(Boolean).join(", ")].filter(Boolean).join(", "))},
  keepad:v=>{const j=ADS.jobs.find(x=>x.id===v);if(j)addToStreet(j.e,`Guichet-Emplois #${j.id}, 📍 ${j.c}`)},
  visit1:v=>{sel=+v;jobTab="plan";jobOpen="";lot=false;scrollTo(0,0)},
  adletter:v=>{const j=ADS.jobs.find(x=>x.id===v);if(!j)return;S.cv.salon=j.e.slice(0,120);save();jobTab="kit";jobOpen="letter";scrollTo(0,0)},
  byhand:()=>{jobTab="plan";jobOpen="";lot=true;scrollTo(0,0)},
  cvtake:v=>{const x=cvIn.found[v];x.on=!x.on;beep("tap")},
  cvuse:()=>{useCv();scrollTo(0,0)},
  cvpaste:()=>{const v=$("#cvPaste").value.trim();if(v.length<20){toast(T("Paste the text first","Colle d’abord le texte"));return}takeCvText(v);render();scrollTo(0,0)},
  proof:proofread,aicv:aiCv,
  fixuse:v=>{const x=proof.list[v];saveField(x.k,x.to.slice(0,300));S.cv=cleanCv(S.cv);proof.list.splice(v,1);save();beep("good")},
  duty:v=>{const [i,n]=v.split(":"),j=S.cv.jobs[i],x=jobKind(j.t)[2][n],l=j.w.split(/\s*;\s*/).filter(Boolean);j.w=(l.includes(x)?l.filter(y=>y!==x):[...l,x]).join("; ").slice(0,300);save();beep("tap")},
  coachgo:()=>{chat=[];coachSay("Bonjour, je suis prête pour l’entrevue.")}
});
document.addEventListener("click",e=>{
  const m=e.target.closest(".area svg");if(!m)return;
  // nearest pin to the finger: the dots are small
  let best=null,d=30;for(const p of m.querySelectorAll(".pin")){const r=p.getBoundingClientRect(),q=Math.hypot(r.x+r.width/2-e.clientX,r.y+r.height/2-e.clientY);if(q<d){d=q;best=p.dataset.pin}}
  if(best){finder.pin=best;beep("tap");render();$("#hit-"+best)?.scrollIntoView({block:"nearest",behavior:"smooth"})}
});
document.addEventListener("input",e=>{if(e.target.id==="fq"){finder.q=e.target.value;finder.more=12;render();const q=$("#fq");q.focus();q.setSelectionRange(q.value.length,q.value.length)}});
document.addEventListener("change",e=>{
  if(e.target.id==="fTown"){S.cv.town=e.target.value.trim().slice(0,60);finder.pin="";save();e.target.blur();render()}
  if(e.target.dataset.cvfile!==undefined){const f=e.target.files?.[0];if(f)readCv(f)}
});
document.addEventListener("submit",e=>{
  if(e.target.id==="aikey"){e.preventDefault();e.stopPropagation();const k=e.target.elements.k.value.trim();try{k?localStorage.setItem(AI_KEY,k):localStorage.removeItem(AI_KEY)}catch{}toast(T("Saved","Enregistré"));render()}
  if(e.target.id==="coach"){e.preventDefault();e.stopPropagation();const m=e.target.elements.m.value.trim();if(m)coachSay(m)}
},true);
