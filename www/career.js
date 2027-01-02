/* Job tab: plan and salon tracker, document maker (PDF), interview coach, papers guide. Loaded before app.js. */
const QUESTS=[
["📸",["Make a “Portfolio” photo album","Créer un album « Portfolio »"]],
["🖼️",["Add 6–8 great photos (2 before/after)","Ajouter 6 à 8 belles photos (2 avant/après)"]],
["🔗",["Put them on an Instagram or shared album","Les publier (Instagram ou album partagé)"]],
["📄",["Write a 1-page French CV","Rédiger un CV d’une page en français"]],
["📗",["Read the PAMT booklet","Lire le carnet du PAMT"]],
["📞",["Call Services Québec about PAMT","Appeler Services Québec pour le PAMT"]],
["📍",["List 10 salons in the tracker","Inscrire 10 salons au suivi"]],
["💌",["Contact 3 salons","Contacter 3 salons"]],
["🚶",["Visit 2 salons in person","Visiter 2 salons en personne"]],
["🔁",["Follow up after 3 days","Relancer après 3 jours"]],
["✅",["Check the offer: employee, qualified mentor, 21 h, in writing","Vérifier l’offre : salariée, compagne admissible, 21 h, par écrit"]],
["🎉",["Sign the PAMT agreement","Signer l’entente PAMT"]]];
// where the app helps with each step: tab, page inside it
const QUEST_HELP=[["kit","folio"],["kit","folio"],["kit","folio"],["kit","cv"],["papers","links"],["kit","msg"],["find",""],["kit","letter"],["meet",""],["plan",""],["plan",""],["papers","pamt"]];
const NEEDS_READY=[5,10,11]; // call about PAMT, check the offer, sign

/* ---------- salons ---------- */
// what an offer must have before she says yes, with the question to ask when it is missing
const MUSTS=[
["emp",["Employee on payroll","Salariée, avec bulletin de paie"],"Est-ce bien un poste de salariée, et non une location de chaise ?"],
["pay",["Minimum wage or more, before tips","Salaire minimum ou plus, avant pourboires"],"Quel est le taux horaire, sans compter les pourboires ?"],
["hrs",["21 h+ of PAMT tasks a week","21 h et plus de tâches PAMT par semaine"],"Pouvez-vous m’assurer au moins 21 heures par semaine de tâches de coiffure, comme l’exige le PAMT ?"],
["men",["Qualified mentor, with room for me","Compagne admissible, avec une place"],"Qui me formerait ? Cette personne a-t-elle 8 ans de métier, 5 ans et un DEP, ou le CQP, et moins de deux apprenties ?"],
["app",["Owner will apply for PAMT","La patronne fera la demande de PAMT"],"Êtes-vous d’accord pour faire la demande d’inscription au PAMT auprès de Services Québec ?"],
["wri",["Pay, hours and tips in writing","Paie, heures et pourboires par écrit"],"Pourriez-vous me confirmer par courriel le salaire, les heures et le partage des pourboires ?"]];
const SIGNS=[
["test",["They patch-test colour clients","On fait le test d’allergie"]],
["clean",["Tools disinfected between clients","Outils désinfectés entre clientes"]],
["junior",["Juniors are taught, not just sweeping","Les débutantes apprennent, pas juste le balai"]],
["air",["Mixing corner is ventilated","Le coin mélange est aéré"]],
["mood",["Staff talk kindly to each other","L’équipe se parle gentiment"]]];
const FOLLOW_DAYS=3;
const STS=()=>({to_contact:T("To contact","À contacter"),messaged:T("Written","Écrit"),visited:T("Visited","Visité"),trial:T("Trial","Essai"),offer:T("Offer!","Offre !")});
const ST_ICON={to_contact:"📍",messaged:"💌",visited:"🚪",trial:"🧹",offer:"🎉"},ST_SHOP={to_contact:"closed",messaged:"mail",visited:"open",trial:"trial",offer:"offer"};
const followDue=s=>["messaged","visited","trial"].includes(s.status)&&Date.now()-s.at>=FOLLOW_DAYS*24*HOUR;
// what she typed in the note, ready to tap: phone, email, @instagram
const reach=s=>{const mail=(s.note.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/)||[])[0],rest=s.note.replace(mail||"",""),ph=(rest.match(/\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/)||[])[0],ig=(rest.match(/instagram\.com\/([\w.]+)/i)||rest.match(/(?:^|[\s,;(])@([\w.]{2,30})/)||[])[1];return{mail,ph:ph&&ph.replace(/\D/g,""),ig:ig&&ig.replace(/\.$/,"")}};
const town=()=>S.cv.town||"Lachute";
const mapsUrl=q=>"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(q);
// the message that fits where things stand with this salon
const nextMsg=s=>followDue(s)?2:{to_contact:/#\d{6,}/.test(s.note)?9:0,visited:4,trial:4,offer:5}[s.status];
const whenText=s=>new Date(s.when).toLocaleString(S.lang==="fr"?"fr-CA":"en-CA",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",hour12:false});
const calUrl=s=>{const z=d=>`${dayKey(d).replace(/-/g,"")}T${pad(d.getHours())}${pad(d.getMinutes())}00`,a=new Date(s.when),b=new Date(+a+HOUR);return "https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent((s.status==="trial"?"Essai : ":"Rencontre : ")+s.name)+`&dates=${z(a)}/${z(b)}&ctz=America/Toronto&location=`+encodeURIComponent(s.name+", "+town())+"&details="+encodeURIComponent("CV, page PAMT, portfolio, peigne, pinces, deux questions.")};
const upcoming=()=>S.salons.filter(s=>s.when&&new Date(s.when)>Date.now()-HOUR&&new Date(s.when)-Date.now()<3*24*HOUR).sort((a,b)=>a.when<b.when?-1:1)[0];
function salonCard(s){
  const sts=STS(),c=reach(s),due=followDue(s),miss=MUSTS.filter(m=>!s.ok.includes(m[0])),late=s.status==="trial"||s.status==="offer",m=nextMsg(s);
  const chips=l=>`<div class="chips">${l.map(([k,n])=>`<button class="chip ${s.ok.includes(k)?"on":""}" data-a="sok" data-v="${s.id}:${k}" aria-pressed="${s.ok.includes(k)}">${s.ok.includes(k)?"✅ ":""}${t(n)}</button>`).join("")}</div>`;
  const via=(k,i,n)=>`<button class="btn small ${k==="copy"?"ghost":""}" data-a="send" data-v="${s.id}:${m}:${k}">${i} ${n}</button>`;
  return `<section class="card salon-card" aria-label="${esc(s.name)}"><div class="row-sb"><h2>${esc(s.name)}</h2><button class="x" data-a="del" data-v="${s.id}" aria-label="${T("Remove","Retirer")}">✕</button></div>
  <div class="stepper">${STATUSES.map(k=>`<button data-a="sst" data-v="${s.id}:${k}" class="${k===s.status?"on":STATUSES.indexOf(k)<STATUSES.indexOf(s.status)?"past":""}" aria-pressed="${k===s.status}"><b>${ST_ICON[k]}</b>${sts[k]}</button>`).join("")}</div>
  ${m===undefined?"":`<p class="grp-lbl">${due?"⏰ "+T("Time to follow up","C’est le temps de relancer"):t(SCRIPTS[m][0])}</p><p class="say" lang="fr" id="m${s.id}">${esc(say(m,s.name))}</p><div class="acts">${c.ph?via("sms","💬",T("Text","Texto")):""}${c.mail?via("mail","✉️",T("Email","Courriel")):""}${c.ig?via("ig","📸","Instagram"):""}${via("copy","📋",T("Copy","Copier"))}</div>`}
  <div class="acts quick">${c.ph?`<a href="tel:${c.ph}"><b>📞</b>${T("Call","Appeler")}</a>`:""}<a href="${mapsUrl(s.name+" "+((s.note.match(/📍\s*([^📍]+)$/)||[])[1]||town()))}" data-ext><b>🧭</b>${T("Directions","Itinéraire")}</a>${s.when?`<a href="${esc(calUrl(s))}" data-ext><b>📅</b>${T("Calendar","Agenda")}</a>`:""}${(s.note.match(/#(\d{6,})/)||[])[1]?`<a href="${AD_PAGE+s.note.match(/#(\d{6,})/)[1]}" data-ext><b>💼</b>${T("Ad","Offre")}</a>`:""}</div>
  <div class="plan"><label class="fld">${T("Meeting or trial","Rencontre ou essai")}<input type="datetime-local" data-when="${s.id}" value="${s.when}"></label><label class="fld">${T("Phone, email, @instagram, note","Téléphone, courriel, @instagram, note")}<input data-note="${s.id}" maxlength="180" value="${esc(s.note)}"></label></div>
  ${fold("saw"+s.id,`👀 ${T("What you saw","Ce que tu as vu")} ${SIGNS.filter(x=>s.ok.includes(x[0])).length}/${SIGNS.length}`,chips(SIGNS))}
  ${fold("deal"+s.id,`🕵️ ${T("Check the offer","Vérifier l’offre")} ${MUSTS.length-miss.length}/${MUSTS.length}`,chips(MUSTS)+(miss.length?late?`<div class="verdict warn"><strong>${T("Don’t say yes yet. Ask:","Ne dis pas oui tout de suite. Demande :")}</strong><p id="ask${s.id}">${miss.map(m=>m[2]).join("<br>")}</p><button class="btn small" data-a="copy" data-v="ask${s.id}">📋 ${T("Copy","Copier")}</button></div>`:"":`<div class="verdict ok"><strong>${T("Everything PAMT needs is there.","Tout ce que le PAMT exige est là.")}</strong></div>`))}</section>`;
}

/* ---------- words she can send or say; {name} {link} {salon} are filled in ---------- */
const SCRIPTS=[
[["💌 First message","💌 Premier message"],"Bonjour ! Je m’appelle {name}. J’apprends la coiffure et je cherche un poste d’assistante ou d’apprentie. J’aimerais vous montrer mon travail : {link}. Auriez-vous dix minutes cette semaine, à une heure tranquille ? Merci !"],
[["🚶 Walking in","🚶 En personne"],"Bonjour ! Je m’appelle {name}. Je sais que vous travaillez, je serai brève. Je cherche un poste d’assistante en coiffure. Puis-je vous laisser mon CV, et quel serait un bon moment pour parler à la personne responsable ?"],
[["🔁 Follow-up","🔁 Relance"],"Bonjour ! Ici {name}. Je vous ai contactés il y a quelques jours au sujet d’un poste d’assistante. Je suis toujours très intéressée, et je peux passer quand ça vous convient. Bonne journée !"],
[["🤝 Explaining PAMT","🤝 Présenter le PAMT"],"Il existe un programme de Services Québec, le PAMT : je suis votre employée, une personne d’expérience de votre équipe me forme, et un agent nous accompagne gratuitement. Un crédit d’impôt peut couvrir une partie de mon salaire et du temps de formation. Je vous laisse une page qui résume tout."],
[["💖 After the interview or trial","💖 Après l’entrevue ou l’essai"],"Bonjour ! Merci pour votre accueil et votre temps. J’ai beaucoup aimé l’ambiance, et j’ai hâte d’apprendre avec vous. N’hésitez pas si vous avez d’autres questions. {name}"],
[["✍️ Get the offer in writing","✍️ Obtenir l’offre par écrit"],"Merci beaucoup pour votre offre ! Avant de commencer, pourriez-vous me confirmer par courriel : la date de début, le salaire horaire, les heures par semaine, les pourboires, qui me formera, et la demande de PAMT ? Merci, {name}"],
[["👋 Saying no","👋 Refuser"],"Bonjour, merci pour votre offre et votre confiance. Après réflexion, je cherche un poste salarié admissible au PAMT, alors je dois refuser. Au plaisir de se recroiser ! {name}"],
[["📞 Services Québec","📞 Services Québec"],"Bonjour, je veux devenir apprentie au PAMT « coiffeuse ou coiffeur ». Connaissez-vous des salons participants près de chez moi ? Et quand un salon accepte de m’embaucher, qui doit-il appeler, et que doit-il préparer ?"],
[["📗 Asking for a sign-off","📗 Demander une signature"],"J’ai pratiqué cette compétence plusieurs fois et je me sens prête. Quand pourriez-vous m’évaluer sur une vraie cliente, avec les critères du carnet ? J’aimerais savoir ce qu’il me manque."],
[["📣 Answering an ad","📣 Répondre à une offre"],"Bonjour ! J’ai vu votre offre d’emploi en coiffure. Je m’appelle {name}, j’apprends le métier et je cherche à devenir apprentie (PAMT). Voici mon travail : {link}. Le poste est-il ouvert à une débutante motivée ? Merci !"]];
// no portfolio yet: the sentence about it goes
const say=(i,salon)=>(S.link?SCRIPTS[i][1]:SCRIPTS[i][1].replace(/[^.!?]*\{link\}[^.!?]*[.!?]/,"")).replace("{name}",S.name||"[prénom]").replace("{link}",S.link||"[lien]").replace("{salon}",salon||"[salon]");

/* ---------- CV ---------- */
const CAN=[
["wash",["Shampoo & scalp care","Shampoing et soins"],"Shampoings et soins capillaires"],["dry",["Blow-dry","Brushing"],"Brushing et mise en plis"],["iron",["Irons & waves","Fer et ondulations"],"Coiffage au fer et ondulations"],
["braid",["Braids & updos","Tresses et chignons"],"Tresses et chignons"],["cut",["Basic cuts","Coupes de base"],"Coupes de base (longueur égale, dégradé)"],["men",["Clipper cuts","Coupes à la tondeuse"],"Coupes à la tondeuse"],
["tint",["Root colour","Retouche de racines"],"Retouche de racines"],["foil",["Foils","Mèches au papier"],"Mèches au papier d’aluminium"],["ext",["Extensions","Rallonges"],"Pose et entretien de rallonges"],
["clean",["Tool disinfection","Désinfection des outils"],"Nettoyage et désinfection des outils"]];
const SOFT=[
["serv",["Customer service","Service à la clientèle"],"Service à la clientèle"],["cash",["Cash & cards","Caisse"],"Caisse et paiements"],["book",["Phone & bookings","Téléphone et rendez-vous"],"Téléphone et prise de rendez-vous"],["sell",["Sales","Vente"],"Vente et conseil"],
["tidy",["Cleaning","Entretien"],"Entretien et propreté des lieux"],["team",["Teamwork","Travail d’équipe"],"Travail d’équipe"],["rush",["Calm in a rush","Calme sous pression"],"Calme pendant les périodes occupées"],["kids",["Caring for people","Soin des personnes"],"Patience et écoute auprès de tous les âges"]];
const CV_FIELDS=[["phone",["Phone","Téléphone"],30,"tel"],["mail",["Email","Courriel"],80,"email"],["town",["Town","Ville"],60],["langs",["Languages (in French)","Langues parlées"],80],["avail",["Availability (in French)","Disponibilités"],120],["edu",["Education (in French)","Études"],160]];
const JOB_FIELDS=[["t",["Job title (in French)","Poste"],80],["p",["Where","Où"],80],["d",["Years","Années"],30],["w",["What you did well (in French). Split with ;","Ce que tu faisais bien. Sépare avec ;"],300]];
const cleanCv=p=>{
  const o=p&&typeof p==="object"?p:{},str=(v,n)=>typeof v==="string"?v.slice(0,n):"",pick=(v,l)=>l.map(x=>x[0]).filter(k=>Array.isArray(v)&&v.includes(k)),r={};
  for(const [k,,n] of CV_FIELDS)r[k]=str(o[k],n);
  r.jobs=[0,1,2].map(i=>{const j=Array.isArray(o.jobs)&&o.jobs[i]||{};return Object.fromEntries(JOB_FIELDS.map(([k,,n])=>[k,str(j[k],n)]))});
  r.can=pick(o.can,CAN);r.soft=pick(o.soft,SOFT);r.salon=str(o.salon,120);r.why=str(o.why,300);return r;
};
const picked=(ids,l)=>l.filter(x=>ids.includes(x[0])).map(x=>x[2]);
const listFr=a=>a.length>1?a.slice(0,-1).join(", ")+(a.some(x=>x.includes(" et "))?", ainsi que ":" et ")+a[a.length-1]:a[0]||"";
const low=s=>s.charAt(0).toLowerCase()+s.slice(1);

/* ---------- documents: {title, sub, body, side} with lines of [style, text]. One layout feeds the preview and the PDF; Word gets the same lines. ---------- */
const DOCS={
  cv(){
    const c=S.cv,jobs=c.jobs.filter(j=>j.t||j.p),can=picked(c.can,CAN),soft=picked(c.soft,SOFT);
    return{title:S.name||"Prénom Nom",sub:"Apprentie coiffeuse",contact:[c.phone,c.mail,c.town].filter(Boolean).join("   •   "),qr:S.link,
      side:[...(can.length?[["h2","Coiffure"],...can.map(x=>["li",x])]:[]),...(soft.length?[["h2","Forces"],...soft.map(x=>["li",x])]:[]),...(c.langs?[["h2","Langues"],["p",c.langs]]:[]),...(c.avail?[["h2","Disponibilités"],["p",c.avail]]:[])],
      body:[["h2","Objectif"],["p","Poste d’assistante ou d’apprentie en coiffure, avec inscription au Programme d’apprentissage en milieu de travail (PAMT)."],
      ...(jobs.length?[["h2","Expérience"],...jobs.flatMap(j=>[["b",[j.t,j.p].filter(Boolean).join(", ")],...(j.d?[["sub",j.d]]:[]),...j.w.split(/\s*;\s*/).filter(Boolean).map(x=>["li",x]),["gap"]])]:[]),
      ["h2","Formation"],...(c.edu?[["p",c.edu]]:[]),["p","Autoformation en coiffure : hygiène, sécurité chimique, coupe, couleur et normes du travail (en cours)."]]};
  },
  letter(){
    const c=S.cv,can=picked(c.can,CAN).slice(0,3).map(low),soft=picked(c.soft,SOFT).slice(0,3).map(low);
    return{title:S.name||"Prénom Nom",sub:"Apprentie coiffeuse",contact:[c.phone,c.mail].filter(Boolean).join("   •   "),body:[["b","Objet : poste d’assistante ou d’apprentie en coiffure"+(c.salon?", "+c.salon:"")],["gap"],["p","Bonjour,"],
      ["p",(c.why?c.why.trim().replace(/([^.!?])$/,"$1.")+" ":"")+"J’aimerais me joindre à votre équipe et apprendre le métier chez vous."],
      ...(can.length?[["p",`Je peux déjà vous aider dans ces tâches : ${listFr(can)}.`]]:[]),...(soft.length?[["p",`Mes autres expériences m’ont ${can.length?"aussi ":""}appris ceci : ${listFr(soft)}.`]]:[]),
      ["p","Je souhaite suivre le Programme d’apprentissage en milieu de travail (PAMT) : je serais votre salariée, formée par une personne d’expérience de votre équipe, avec l’accompagnement gratuit d’un agent de Services Québec. Un crédit d’impôt peut couvrir une partie des dépenses. Je joins une page qui résume le programme."],
      ["p",(c.avail?`Mes disponibilités : ${c.avail.replace(/[.\s]+$/,"")}. `:"")+(S.link?`Mon portfolio : ${S.link}. `:"")+"Auriez-vous dix minutes pour me rencontrer ?"],["p","Merci de votre temps,"],["gap"],["b",S.name||"Prénom Nom"]]};
  },
  pitch:()=>({title:"Former votre relève avec le PAMT",sub:"Programme d’apprentissage en milieu de travail, coiffeuse ou coiffeur",body:[
    ["h2","En bref"],["li","L’apprentie est votre salariée. Elle apprend en travaillant, dans votre salon, à votre façon."],["li","Une personne d’expérience de votre équipe la forme : c’est la compagne ou le compagnon."],["li","Un agent de Services Québec vous accompagne gratuitement."],["li","Durée prévue : environ 24 mois sans diplôme, 12 mois avec un DEP."],
    ["h2","Qui peut former ?"],["p","Une de ces conditions suffit : 8 ans de métier; 5 ans de métier et un DEP en coiffure; le certificat de qualification professionnelle; la carte de qualification « A » en coiffure pour dames. Maximum de deux apprenties à la fois. Une courte séance d’information est prévue."],
    ["h2","Aide financière"],["p","Crédit d’impôt pour stage en milieu de travail : taux de base de 24 % des dépenses admissibles pour une société, 12 % pour un particulier en affaires. Des plafonds s’appliquent : validez votre cas avec votre comptable ou Revenu Québec."],
    ["h2","Comment commencer"],["p","1. Choisir la personne qui formera."],["p","2. Appeler le bureau de Services Québec de votre région et demander l’inscription au PAMT."],["p","3. Recevoir l’agent, qui vérifie les installations et l’équipement."],["p","4. Signer l’entente. L’apprentie reçoit son carnet d’apprentissage."],
    ["h2","Ce qui est demandé au salon"],["li","Des techniques et un équipement adéquats, et le respect des règles de santé et de sécurité."],["li","Offrir au moins 21 heures par semaine de tâches liées au PAMT."],["li","Évaluer l’apprentie sur du vrai travail et signer chaque compétence maîtrisée."],["li","Aviser l’agent si le jumelage change. L’inscription du salon vaut cinq ans."],
    ["h2","Information"],["p","Québec.ca : cherchez « Former des apprentis »."],...(S.name?[["p",["Candidate : "+S.name,S.cv.phone,S.cv.mail].filter(Boolean).join("  •  ")]]:[])]}),
  consent:()=>({title:"Autorisation de photos",sub:"Photos de coiffure",body:[["p",`J’autorise ${S.name||"_______________________________"} à prendre des photos de ma coiffure et à les utiliser seulement pour les usages que je coche :`],["gap"],
    ["box","Portfolio montré en personne à des employeurs"],["box","Portfolio en ligne accessible par un lien"],["box","Page Instagram ou autre réseau social : ____________________"],["box","Site ou page du salon : ____________________"],["gap"],
    ["p","Mon visage :"],["box","peut être visible"],["box","ne doit pas être visible"],["gap"],
    ["p","Je suis libre d’accepter ou de refuser chaque usage. Je peux retirer mon accord en tout temps, en écrivant à la personne nommée ci-dessus. Cette personne retirera alors les photos des pages qu’elle contrôle. Les copies faites par d’autres pourraient rester en ligne."],["gap"],
    ["line","Pour retirer mon accord, écrire à"],["line","Nom"],["line","Téléphone ou courriel"],["line","Signature"],["line","Date"],["line","Parent ou tuteur : obligatoire avant 14 ans, recommandé avant 18 ans (nom et signature)"]]}),
  client:()=>({title:"Fiche cliente",sub:"Confidentiel : seulement le nécessaire, rangé à l’abri",body:[["line","Nom et téléphone"],["h2","Avant de commencer"],["line","Allergies, peau ou cuir chevelu sensible"],["line","Médicaments ou grossesse, si elle veut le dire et si c’est utile au service"],["line","Passé chimique : couleur maison, henné, défrisant, kératine (dates)"],["line","Test d’allergie : produit, date, heure, résultat"],["line","Test sur mèche : produit, minutes, résultat"],
    ["h2","Cheveux"],["line","Hauteur naturelle, % de blancs, texture, densité"],["line","Porosité, élasticité, état du cuir chevelu"],["h2","Service"],["line","Demande et prix convenu"],["line","Formule : marque, teinte, grammes, volume, ratio"],["line","Minutes de pose et résultat"],["line","Conseils maison, prochain rendez-vous"]]})
};
const DOC_NAMES={cv:"CV",letter:"Lettre",pitch:"PAMT-resume-pour-le-salon",consent:"Autorisation-photos",client:"Fiche-cliente"};
// Helvetica widths for characters 32 to 126, in thousandths
const HELV="278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584".split(" ").map(Number);
// shortcut: built-in PDF fonts cover Latin text only, other alphabets are dropped (makeDoc stops if the name is); embed a font if she ever needs them
const WIN={"’":146,"‘":145,"“":147,"”":148,"–":150,"—":151,"•":149,"œ":156,"Œ":140,"…":133,"€":128,"Š":138,"š":154,"Ž":142,"ž":158,"Ÿ":159,"‐":45,"‑":45};
const toWin=s=>[...String(s).normalize("NFC").replace(/\s/g," ").replace(/Ł/g,"L").replace(/ł/g,"l")].map(ch=>{const code=c=>WIN[c]||c.codePointAt(0),n=code(ch)<256?code(ch):code(ch.normalize("NFD")[0]);return n<256&&n>31?String.fromCharCode(n):""}).join("");
const widthOf=(s,size,bold)=>[...s].reduce((w,ch)=>{const b=ch.normalize("NFD").charCodeAt(0);return w+(HELV[b-32]||556)},0)*size/1000*(bold?1.08:1);
const PDF_STYLE={h2:[12.5,1,4,"#b8265f"],sub:[10,0,3,"#6d5a78"],b:[11.5,1,3,"#2a1733"],p:[11,0,6,"#2a1733"],li:[11,0,4,"#2a1733"],box:[11,0,6,"#2a1733"],line:[10,0,13,"#4a3a55"]};
const PAGE=[612,792],SIDE=196;
// drawing steps per page, y from the top: [kind, x, y, ...]. Shrinks a little when that saves a second page.
function layout(d){
  let pages;for(const k of [1,.94,.88,.82]){pages=flow(d,k);if(pages.length===1)return pages}
  return flow(d,1);
}
function flow(d,k){
  const [W,H]=PAGE,pages=[[]],put=(pg,x,y,t,size,bold,col)=>pg.push(["text",x,y,t,size,bold,col]);
  const wrap=(raw,size,bold,w)=>{
    const rows=[""];
    for(let x of toWin(raw).split(/ +/)){
      while(widthOf(x,size,bold)>w){let n=x.length;while(n>1&&widthOf(x.slice(0,n),size,bold)>w)n--;if(rows[rows.length-1])rows.push("");rows[rows.length-1]=x.slice(0,n);rows.push("");x=x.slice(n)} // a long link
      const cur=rows[rows.length-1],next=cur?cur+" "+x:x;widthOf(next,size,bold)>w?rows.push(x):rows[rows.length-1]=next;
    }
    return rows;
  };
  const column=(lines,x,right,y,one)=>{
    let pi=0;
    for(const [st,raw=""] of lines){
      if(st==="gap"){y+=7*k;continue}
      const [fs,bold,after,col]=PDF_STYLE[st],size=fs*k*(one&&st!=="h2"?.93:1),lead=size*1.34,ind=st==="li"?12:st==="box"?18:0,rows=wrap(raw,size,bold,right-x-ind);
      if(y+rows.length*lead+(st==="h2"?34:st==="line"?14:0)>H-38&&!one){pi++;if(!pages[pi])pages.push([]);y=54}
      const pg=pages[pi];if(st==="h2")y+=9*k;
      rows.forEach((t,n)=>{y+=lead;if(!n&&st==="li")pg.push(["rect",x+1,y-size*.5,3.5,3.5,"#e2417f"]);if(!n&&st==="box")pg.push(["box",x,y-9,10,10,"#6a3a7a"]);put(pg,x+ind,y,t,size,bold,col)});
      if(st==="h2")pg.push(["rect",x,y+4,26,2,"#ff8fbd"]),y+=4;
      if(st==="line"){y+=15;pg.push(["rect",x,y,right-x,.7,"#a796b3"]);y-=5}
      y+=after*k;
    }
    return y;
  };
  const p=pages[0],titles=wrap(d.title,26,1,W-112),band=46+titles.length*30+(d.contact?34:16);
  p.push(["rect",0,0,W,band,"#35193f"],["rect",0,band,W,4,"#ff8fbd"]);
  let y=30;for(const t of titles){y+=28;put(p,48,y,t,26,1,"#ffffff")}
  y+=18;put(p,48,y,toWin(d.sub),12,0,"#ffb3d0");if(d.contact){let size=10.5;const c=toWin(d.contact);while(widthOf(c,size,0)>W-96)size-=.25;y+=20;put(p,48,y,c,size,0,"#e3d5ee")}
  if(d.side){
    p.push(["rect",0,band+4,SIDE,H-band-4,"#fbeef5"]);const end=column(d.side,26,SIDE-16,band+12,1),m=d.qr&&qr(linkUrl(d.qr));
    if(m&&end<H-150){const u=92/m.length,y0=H-130;m.forEach((row,r)=>row.forEach((on,c)=>on&&p.push(["rect",26+c*u,y0+r*u,u+.05,u+.05,"#35193f"])));put(p,26,H-22,"Mon portfolio",10,1,"#b8265f")}
    else if(d.qr)d={...d,body:[...d.body,["h2","Portfolio"],["p",d.qr]]};
  }
  column(d.body,d.side?SIDE+28:48,W-48,band+(d.side?12:20),0);
  return pages;
}
// what she sees on screen is the PDF, drawn as a picture
const fromWin=t=>[...t].map(ch=>{const e=ch.charCodeAt(0)>127&&ch.charCodeAt(0)<160&&Object.entries(WIN).find(x=>x[1]===ch.charCodeAt(0));return e?e[0]:ch}).join("");
const docSvg=(d,n=0)=>`<svg class="paper" viewBox="0 0 ${PAGE.join(" ")}" preserveAspectRatio="xMidYMin slice" role="img" aria-label="${T("Preview","Aperçu")} : ${esc(d.title)}" data-raw font-family="Helvetica,Arial,sans-serif"><path d="M0 0H612V792H0Z" fill="#fff"/>${layout(d)[n].map(([k,x,y,a,b,c,e])=>k==="text"?a&&`<text x="${x}" y="${y.toFixed(1)}" font-size="${b.toFixed(2)}" fill="${e}"${c?' font-weight="700"':""} textLength="${widthOf(a,b,c).toFixed(1)}" lengthAdjust="spacingAndGlyphs">${esc(fromWin(a))}</text>`:k==="box"?`<rect x="${x}" y="${y.toFixed(1)}" width="${a}" height="${b}" fill="none" stroke="${c}"/>`:`<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${a.toFixed(2)}" height="${b.toFixed(2)}" fill="${c}"/>`).join("")}</svg>`;
function makePdf(d){
  const [W,H]=PAGE,pages=layout(d),rgb=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255).toFixed(3)).join(" ");
  const draw=([k,x,y,a,b,c,e])=>k==="text"?`BT /F${c?2:1} ${b.toFixed(2)} Tf ${rgb(e)} rg ${x} ${(H-y).toFixed(1)} Td (${a.replace(/[\\()]/g,"\\$&")}) Tj ET`:k==="box"?`${rgb(c)} RG 1 w ${x} ${(H-y-b).toFixed(1)} ${a} ${b} re S`:`${rgb(c)} rg ${x.toFixed(2)} ${(H-y-b).toFixed(2)} ${a.toFixed(2)} ${b.toFixed(2)} re f`;
  const obj=["<</Type/Catalog/Pages 2 0 R>>",`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_,i)=>`${5+i*2} 0 R`).join(" ")}]>>`,
    ...["Helvetica","Helvetica-Bold"].map(f=>`<</Type/Font/Subtype/Type1/BaseFont/${f}/Encoding/WinAnsiEncoding>>`),
    ...pages.flatMap((p,i)=>{const s=p.map(draw).join("\n");return[`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${6+i*2} 0 R>>`,`<</Length ${s.length}>>stream\n${s}\nendstream`]})];
  let pdf="%PDF-1.4\n";const at=obj.map((o,i)=>{const n=pdf.length;pdf+=`${i+1} 0 obj\n${o}\nendobj\n`;return n}),xref=pdf.length;
  return pdf+`xref\n0 ${obj.length+1}\n0000000000 65535 f \n${at.map(n=>String(n).padStart(10,"0")+" 00000 n \n").join("")}trailer<</Size ${obj.length+1}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`;
}
// portfolio address as a full link; "@name" means Instagram
const linkUrl=l=>{const v=l.trim();return /^@[\w.]+$/.test(v)?"https://instagram.com/"+v.slice(1):/^https?:\/\//i.test(v)?v:"https://"+v};
// QR code, level L, one fixed mask. shortcut: up to 106 characters (versions 1 to 5); longer links are printed as text
function qr(text){
  const data=[...new TextEncoder().encode(text)],v=[19,34,55,80,108].findIndex(n=>data.length+2<=n);if(v<0)return null;
  const cap=[19,34,55,80,108][v],ec=[7,10,15,20,26][v],n=21+v*4,bits=[0,1,0,0],add=(x,l)=>{for(let i=l-1;i>=0;i--)bits.push(x>>i&1)};
  add(data.length,8);data.forEach(b=>add(b,8));for(let i=0;i<4&&bits.length<cap*8;i++)bits.push(0);while(bits.length%8)bits.push(0);for(let p=236;bits.length<cap*8;p=p===236?17:236)add(p,8);
  const cw=[];for(let i=0;i<bits.length;i+=8)cw.push(parseInt(bits.slice(i,i+8).join(""),2));
  const mul=(a,b)=>{let z=0;for(let i=7;i>=0;i--){z=z<<1^(z>>7)*0x11d;z^=(b>>i&1)*a}return z};
  let gen=[1],root=1;for(let i=0;i<ec;i++){gen=[...gen,0].map((c,j)=>c^(j?mul(gen[j-1],root):0));root=mul(root,2)}
  const rem=Array(ec).fill(0);for(const b of cw){const f=b^rem.shift();rem.push(0);for(let i=0;i<ec;i++)rem[i]^=mul(gen[i+1],f)}
  const m=Array.from({length:n},()=>Array(n).fill(null)),set=(x,y,on)=>{if(x>=0&&y>=0&&x<n&&y<n)m[y][x]=!!on};
  for(const [cx,cy] of [[3,3],[n-4,3],[3,n-4]])for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const r=Math.max(Math.abs(x),Math.abs(y));set(cx+x,cy+y,r!==2&&r!==4)}
  if(v)for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)set(n-7+x,n-7+y,Math.max(Math.abs(x),Math.abs(y))!==1);
  for(let i=8;i<n-8;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
  const F=0b111011111000100,b=i=>F>>i&1;
  for(let i=0;i<6;i++)set(8,i,b(i));set(8,7,b(6));set(8,8,b(7));set(7,8,b(8));for(let i=9;i<15;i++)set(14-i,8,b(i));
  for(let i=0;i<8;i++)set(n-1-i,8,b(i));for(let i=8;i<15;i++)set(8,n-15+i,b(i));set(8,n-8,1);
  const all=[...cw,...rem].flatMap(x=>[7,6,5,4,3,2,1,0].map(i=>x>>i&1));let k=0,up=true;
  for(let c=n-1;c>0;c-=2){if(c===6)c--;for(let i=0;i<n;i++)for(const x of [c,c-1]){const y=up?n-1-i:i;if(m[y][x]===null)m[y][x]=!!((all[k++]||0)^((x+y)%2===0))}up=!up}
  return m;
}
// the same lines as a Word file, which Google Docs opens and edits
function makeDocx(d){
  const x=v=>String(v).replace(/[^\t\n\x20-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,"").replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
  const para=(t,size,o={})=>`<w:p><w:pPr>${o.rule?'<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="2" w:color="FF8FBD"/></w:pBdr>':""}<w:spacing w:before="${o.before||0}" w:after="${o.after??80}"/>${o.ind?'<w:ind w:left="284" w:hanging="284"/>':""}</w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>${o.bold?"<w:b/>":""}<w:color w:val="${o.col||"2A1733"}"/><w:sz w:val="${size*2}"/><w:lang w:val="fr-CA"/></w:rPr>${o.ind?`<w:t>${o.ind}</w:t><w:tab/>`:""}<w:t xml:space="preserve">${x(t)}</w:t></w:r></w:p>`;
  const one=([st,t=""])=>({gap:()=>para("",6),h2:()=>para(t,13,{bold:1,col:"B8265F",before:200,rule:1}),b:()=>para(t,11.5,{bold:1,after:20}),sub:()=>para(t,10,{col:"6D5A78",after:40}),li:()=>para(t,11,{ind:"•",after:40}),box:()=>para(t,11,{ind:"☐"}),line:()=>para(t+" : ______________________________________________",11,{after:160}),p:()=>para(t,11)}[st]());
  const body=para(d.title,26,{bold:1,col:"B8265F",after:20})+para(d.sub,12,{col:"6D5A78",after:20})+(d.contact?para(d.contact,10.5,{after:120}):"")+[...d.body,...(d.side||[]),...(d.qr?[["h2","Portfolio"],["p",linkUrl(d.qr)]]:[])].map(one).join("");
  const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',O="application/vnd.openxmlformats-";
  return zipFiles([["[Content_Types].xml",`${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="${O}package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${O}officedocument.wordprocessingml.document.main+xml"/></Types>`],
    ["_rels/.rels",`${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
    ["word/document.xml",`${X}<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`]]);
}
const bytes=u=>{let o="";for(let i=0;i<u.length;i+=32768)o+=String.fromCharCode(...u.subarray(i,i+32768));return o};
const utf8=s=>bytes(new TextEncoder().encode(s));
// uncompressed zip
function zipFiles(files){
  const le=(v,n)=>Array.from({length:n},(_,i)=>String.fromCharCode(v>>>8*i&255)).join(""),crc=s=>{let c=-1;for(let i=0;i<s.length;i++){c^=s.charCodeAt(i);for(let k=0;k<8;k++)c=c>>>1^(c&1?0xEDB88320:0)}return ~c>>>0};
  let out="",dir="";
  for(const [name,text] of files){const b=utf8(text),h=le(20,2)+le(0x800,2)+le(0,2)+le(0,2)+le(0x21,2)+le(crc(b),4)+le(b.length,4)+le(b.length,4)+le(name.length,2)+le(0,2);dir+="PK\x01\x02"+le(20,2)+h+le(0,2)+le(0,2)+le(0,2)+le(0,4)+le(out.length,4)+name;out+="PK\x03\x04"+h+name+b}
  return out+dir+"PK\x05\x06"+le(0,4)+le(files.length,2)+le(files.length,2)+le(dir.length,4)+le(out.length,4)+le(0,2);
}
// data: one character per byte. The phone app opens its share sheet (print, email, save); a browser shares or downloads.
async function saveFile(name,type,data){
  const P=window.Capacitor?.isNativePlatform?.()&&window.Capacitor.Plugins;
  try{
    if(P){const {uri}=await P.Filesystem.writeFile({path:name,data:btoa(data),directory:"CACHE"});await P.Share.share({title:name,files:[uri]});return}
    const file=new File([Uint8Array.from(data,c=>c.charCodeAt(0))],name,{type});
    if(matchMedia("(pointer: coarse)").matches&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:name});return}
    const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast(T("Downloaded","Téléchargé"));
  }catch(e){if(!/abort|cancel/i.test(e?.name+" "+e?.message))toast(T("Couldn’t share the file","Impossible de partager le fichier"))}
}
function makeDoc(v){
  const [k,word]=v.split(":");
  if(k==="cv"||k==="letter"){
    const miss=[!S.name&&T("first and last name","prénom et nom"),!S.cv.phone&&!S.cv.mail&&T("phone or email","téléphone ou courriel"),k==="cv"&&!S.cv.can.length&&!S.cv.soft.length&&T("your skills","tes forces")].filter(Boolean);
    if(miss.length){toast(T("Still missing: ","Il manque : ")+miss.join(", "));return}
  }
  if(!word&&[...toWin(S.name)].length<[...S.name.normalize("NFC")].length){toast(T("Write your name in Latin letters","Écris ton nom en lettres latines"));return}
  const name=DOC_NAMES[k]+(["cv","letter"].includes(k)?"-"+(plain(S.name).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"salon30"):"");
  return word?saveFile(name+".docx","application/vnd.openxmlformats-officedocument.wordprocessingml.document",makeDocx(DOCS[k]())):saveFile(name+".pdf","application/pdf",makePdf(DOCS[k]()));
}

/* ---------- interview ---------- */
// English play still shows the French line: the real interview will be in French
const IV=(q,qf,a,b,w,x)=>{const g=C(q,qf,a,b,w,x);g.why=[w+" 🎤 "+b.split("|")[0],x];g.q[0]+=`<small lang="fr">${qf}</small>`;return g};
const INTERVIEW=[
IV("Tell me about yourself.","Parlez-moi de vous.","“I love hair, I’m reliable, and I want to learn here long term.”|“There’s not much to say, really.”|“I was born in May, I have two cats…”","« J’adore la coiffure, je suis fiable, et je veux apprendre ici à long terme. »|« Il n’y a pas grand-chose à dire. »|« Je suis née en mai, j’ai deux chats… »","Passion, one strength, why here. Twenty seconds.","Passion, une force, pourquoi ici. Vingt secondes."),
IV("Why this salon?","Pourquoi notre salon ?","“Your balayages are beautiful, and your team looks close.”|“It’s the closest one to my place.”|“I’m applying everywhere.”","« Vos balayages sont superbes, et votre équipe a l’air unie. »|« C’est le plus proche de chez moi. »|« Je postule partout. »","Name one true thing you saw on their page.","Nomme une vraie chose vue sur leur page."),
IV("You have no diploma. Why you?","Vous n’avez pas de diplôme. Pourquoi vous ?","“Here’s my work. I study every day, and PAMT would train me your way.”|“Diplomas are useless anyway.”|“I know it’s a problem, sorry.”","« Voici mon travail. J’étudie chaque jour, et le PAMT me formerait à votre façon. »|« Un diplôme, ça ne sert à rien. »|« Je sais que c’est un problème, désolée. »","Proof, effort, and a benefit for them.","Une preuve, un effort, un avantage pour le salon."),
IV("What’s your biggest weakness?","Quelle est votre plus grande faiblesse ?","“I’m slow at foils, so I practise ten every evening.”|“I’m too much of a perfectionist.”|“I hate being told what to do.”","« Je suis lente aux mèches, alors j’en pratique dix chaque soir. »|« Je suis trop perfectionniste. »|« Je déteste recevoir des ordres. »","A real one, plus what you do about it.","Une vraie, et ce que tu fais pour t’améliorer."),
IV("You’d mostly wash and sweep at first. OK?","Au début, vous feriez surtout des shampoings et du ménage. Ça vous va ?","“Yes. And when would I start practising on models?”|“For how many days?”|“I’d rather start with cuts.”","« Oui. Et quand pourrai-je pratiquer sur des modèles ? »|« Pendant combien de jours ? »|« J’aimerais mieux commencer par les coupes. »","Say yes, and ask for the path.","Dis oui, et demande la suite."),
IV("A client hates her cut and it’s your fault. What do you do?","Une cliente déteste sa coupe, et c’est votre faute. Que faites-vous ?","“I listen, apologize, and get my mentor to fix it with me.”|“I explain that it’s the style now.”|“I offer a discount and move on.”","« J’écoute, je m’excuse, et je corrige avec ma compagne. »|« J’explique que c’est la mode. »|« J’offre un rabais et je passe à autre chose. »","Listen, own it, get help.","Écouter, assumer, demander de l’aide."),
IV("Can you work Saturdays?","Pouvez-vous travailler le samedi ?","“Yes, Saturdays and two evenings.”|“Only if it’s really necessary.”|“I’ll see closer to the day.”","« Oui, le samedi et deux soirs. »|« Seulement si c’est vraiment nécessaire. »|« On verra rendu là. »","Saturday is the busiest day. Know your days before you go.","Le samedi est le jour le plus occupé. Connais tes disponibilités avant d’y aller."),
IV("What pay are you hoping for?","Quel salaire espérez-vous ?","“What do you usually offer an apprentice, before tips?”|“Whatever you want.”|“I don’t need to be paid at first.”","« Qu’offrez-vous d’habitude à une apprentie, avant pourboires ? »|« Ce que vous voulez. »|« Pas besoin de me payer au début. »","Let them name it first. Never under minimum wage.","Laisse le salon parler d’abord. Jamais sous le salaire minimum."),
IV("PAMT? Sounds like a lot of paperwork.","Le PAMT ? Ça a l’air de demander beaucoup de paperasse.","“One call to Services Québec; an agent guides you for free.”|“Yes, but it’s the law.”|“Don’t worry, I’ll sign for you.”","« Un appel à Services Québec, et un agent vous guide gratuitement. »|« Oui, mais c’est la loi. »|« Ne vous en faites pas, je signerai pour vous. »","Then hand over your one-page summary.","Puis remets ta page résumé."),
IV("Are you planning to have children soon?","Prévoyez-vous avoir des enfants bientôt ?","“I’m available for the hours we discussed.”|“No, never, I swear.”|“Yes, next year, I hope.”","« Je suis disponible pour les heures prévues. »|« Non, jamais, je le jure. »|« Oui, l’an prochain, j’espère. »","That question isn’t allowed. Bring it back to work.","Cette question est interdite. Ramène au travail."),
IV("We rent chairs. $120 a week and you keep everything.","On loue des chaises. 120 $ par semaine, et vous gardez tout.","“Thank you, but I need an employee position for PAMT.”|“Great, when do I start?”|“Could I pay $80?”","« Merci, mais il me faut un poste de salariée pour le PAMT. »|« Super, je commence quand ? »|« Est-ce que 80 $, ça irait ? »","Chair rental makes you self-employed: no PAMT.","Louer une chaise, c’est être autonome : pas de PAMT."),
IV("Where do you see yourself in five years?","Où vous voyez-vous dans cinq ans ?","“Certified, with my own regulars, in a salon like this one.”|“Running my own salon across the street.”|“I haven’t thought about it.”","« Certifiée, avec mes clientes fidèles, dans un salon comme le vôtre. »|« Patronne de mon salon, en face. »|« Je n’y ai pas pensé. »","Training you costs them time. Show you’ll stay.","Te former prend du temps. Montre que tu veux rester."),
IV("Any questions for me?","Avez-vous des questions ?","“Who would mentor me, and what makes an apprentice succeed here?”|“No, all good.”|“How long are the breaks?”","« Qui me formerait, et qu’est-ce qui fait réussir une apprentie ici ? »|« Non, tout est beau. »|« Les pauses durent combien de temps ? »","Always have two ready.","Prépares-en toujours deux."),
IV("Show me what you can do on this mannequin.","Montrez-moi ce que vous savez faire sur cette marotte.","“Of course. Which finish would you like? I’ll section first.”|“Now? I didn’t bring my tools.”|“I’m better on real people.”","« Bien sûr. Quel résultat voulez-vous ? Je sectionne d’abord. »|« Maintenant ? Je n’ai pas mes outils. »|« Je suis meilleure sur de vraies personnes. »","Always carry a comb and clips. Clean sections show training.","Aie toujours peigne et pinces. Des sections nettes montrent ta formation.")];
const interview=()=>start("mix",lastSeen(shuffle(INTERVIEW.map((g,i)=>({g,id:"iv:"+i})))).slice(0,6));

/* ---------- her look ---------- */
const VIBES=[["local","🏠",["Neighbourhood","De quartier"]],["trend","✨",["Trendy","Tendance"]],["luxe","👑",["High-end","Haut de gamme"]],["barber","💈",["Barbershop","Barbier"]]];
const WEAR={
local:[["Dark jeans or black trousers, a plain fitted top, clean flat shoes.","Jean foncé ou pantalon noir, haut uni ajusté, souliers plats propres."],["A smooth blow-dry or soft waves.","Un brushing lisse ou des ondulations douces."]],
trend:[["All black, or one bold piece with a simple base. Clean sneakers or boots.","Tout en noir, ou une pièce forte sur une base simple. Espadrilles ou bottes propres."],["Show a skill: a braid, a texture, a fresh fringe.","Montre un talent : tresse, texture, frange fraîche."]],
luxe:[["Tailored black trousers, a crisp blouse or blazer, polished shoes.","Pantalon noir bien coupé, chemisier net ou veston, souliers cirés."],["Sleek and glossy, no flyaways. Discreet makeup.","Lisse et brillant, sans mèches folles. Maquillage discret."]],
barber:[["Black or dark denim, a fitted tee or shirt, sturdy clean shoes.","Noir ou jean foncé, t-shirt ou chemise ajustés, souliers solides et propres."],["Sharp and off your face.","Net et dégagé du visage."]]};
const VISITS=[["drop",["Drop off CV","Déposer le CV"],["Tuesday to Thursday, mid-morning or mid-afternoon. Two printed CVs and the PAMT page. Stay three minutes.","Mardi à jeudi, milieu de matinée ou d’après-midi. Deux CV imprimés et la page PAMT. Reste trois minutes."]],
["talk",["Interview","Entrevue"],["Arrive ten minutes early. Bring CV, portfolio open on a charged phone, comb, clips, two questions.","Arrive dix minutes d’avance. Apporte CV, portfolio ouvert sur un téléphone chargé, peigne, pinces, deux questions."]],
["trial",["Trial day","Essai"],["Clothes you can stain, shoes for eight hours, hair tied back. Comb, clips, notebook, water, snack.","Vêtements qui peuvent se tacher, souliers pour huit heures, cheveux attachés. Peigne, pinces, carnet, eau, collation."]]];
const LEAVE=[["Hair freshly done","Cheveux fraîchement coiffés"],["Nails short and clean","Ongles courts et propres"],["No perfume","Pas de parfum"],["Breath mint, no gum","Menthe, pas de gomme"],["Lint and hairs brushed off","Vêtements sans peluches ni cheveux"],["Phone silent, portfolio open","Téléphone en silence, portfolio ouvert"]];
let vibe="local",visit="talk";const leaving=new Set(); // today's choices only, not saved
const SHOTS=[["A smooth blow-dry","Un brushing lisse"],["Waves or curls","Ondulations ou boucles"],["A braid or updo","Une tresse ou un chignon"],["A clean one-length line","Une ligne droite nette"],["Before/after, same spot","Avant/après, même endroit"],["A second before/after","Un deuxième avant/après"],["Close-up of clean sections","Gros plan de sections nettes"],["Your tidy station or kit","Ton poste ou ta trousse en ordre"]];

/* ---------- papers ---------- */
const PAPERS=[
["pamt","🤝",["PAMT sign-up","Inscription au PAMT"],[
["The salon calls its Services Québec office. You can’t apply alone.","Le salon appelle son bureau de Services Québec. Tu ne peux pas t’inscrire seule."],
["An agent checks who will mentor you, the space and the equipment.","Un agent vérifie qui te formera, les lieux et l’équipement."],
["You sign the agreement and get your booklet. Photograph both.","Tu signes l’entente et reçois ton carnet. Prends les deux en photo."],
["In the plan (annex 2), each skill is “to acquire” or “to verify”. Say what you already do well.","Dans le plan (annexe 2), chaque compétence est « à acquérir » ou « à vérifier ». Dis ce que tu maîtrises déjà."],
["Fill in the employer page (annex 3) each time you change salon.","Remplis la page employeur (annexe 3) à chaque changement de salon."]],"https://www.quebec.ca/emploi/perfectionner/gagner-experience/obtenir-certificat-metier-non-reglemente/apprentissage-milieu-travail/devenir-apprenti"],
["hire","🖊️",["First day: what you fill in","Premier jour : quoi remplir"],[
["SIN: give it within 3 days of starting. Never before you’re hired.","NAS : donne-le dans les 3 jours suivant ton début. Jamais avant l’embauche."],
["Federal TD1: name, SIN, line 1 basic amount, total, signature.","TD1 (fédéral) : nom, NAS, montant de base à la ligne 1, total, signature."],
["Quebec TP-1015.3: same idea. Use this year’s version.","TP-1015.3 (Québec) : même principe. Prends la version de cette année."],
["Already claimed it at another job? Put 0 as the total here, on both forms.","Déjà demandé à un autre emploi ? Inscris 0 au total ici, sur les deux formulaires."],
["Bank: your app has a “void cheque” or direct-deposit form.","Banque : ton appli offre un « spécimen de chèque » ou un formulaire de dépôt direct."],
["Both tax forms go to your employer, not the government.","Les deux formulaires d’impôt vont à l’employeur, pas au gouvernement."]],"https://www.revenuquebec.ca/fr/services-en-ligne/formulaires-et-publications/details-courant/tp-1015.3/"],
["slip","💵",["Every pay","À chaque paie"],[
["Hours × rate, overtime after 40 h, then deductions. Vacation pay comes at vacation time.","Heures × taux, heures supplémentaires après 40 h, puis retenues. L’indemnité de vacances est versée au moment des vacances."],
["Normal deductions: both income taxes, QPP, EI, QPIP. Anything else needs your written OK, unless a law, court or union contract requires it.","Retenues normales : deux impôts, RRQ, assurance-emploi, RQAP. Le reste exige ton accord écrit, sauf si une loi, un tribunal ou une convention collective l’impose."],
["Write your hours down yourself. Something off? Ask in writing first, then CNESST.","Note tes heures toi-même. Une erreur ? Demande par écrit d’abord, puis la CNESST."]],"https://www.cnesst.gouv.qc.ca/fr/conditions-travail/salaire-paye/paye/bulletin-paye"],
["tips","💝",["Tips","Pourboires"],[
["Note each day’s tips: cash, card, transfer.","Note tes pourboires chaque jour : comptant, carte, virement."],
["They’re taxable. Those not on your slips go on line 107 of the Quebec return, and on the federal one too.","Ils sont imposables. Ceux absents de tes relevés vont à la ligne 107 de la déclaration du Québec, et aussi au fédéral."],
["The per-pay tip form is for restaurants, bars and hotels. Unsure? Ask Revenu Québec.","Le formulaire à chaque paie vise restaurants, bars et hôtels. Un doute ? Demande à Revenu Québec."]],"https://www.revenuquebec.ca/fr/citoyens/votre-situation/employe-au-pourboire-avantages-et-obligations/"],
["tax","📅",["Tax time","Les impôts"],[
["By the end of February: a T4 and a Relevé 1 from each employer.","D’ici la fin de février : un T4 et un relevé 1 de chaque employeur."],
["Two returns: federal and Quebec. Due April 30.","Deux déclarations : fédérale et québécoise. Date limite : 30 avril."],
["Set aside part of your tips all year for this.","Mets de côté une partie de tes pourboires toute l’année."]]],
["hurt","🩹",["If you get hurt or sick from work","Blessée ou malade à cause du travail"],[
["Tell the salon right away and see a doctor: ask for the CNESST medical certificate.","Avise le salon tout de suite et vois un médecin : demande l’attestation médicale CNESST."],
["Send the worker’s claim on Mon Espace CNESST within 6 months of the injury, or of learning a disease comes from work. Sooner is better.","Envoie la réclamation du travailleur sur Mon Espace CNESST dans les 6 mois suivant la blessure, ou le jour où tu apprends que la maladie vient du travail. Le plus tôt est le mieux."],
["Off work: that day is paid in full, then your employer pays 90% of net for up to 14 days. After that, CNESST.","En arrêt : la journée est payée au complet, puis l’employeur paie 90 % du net jusqu’à 14 jours. Ensuite, la CNESST."],
["Write down what, when, which product, who saw it.","Note quoi, quand, quel produit, qui l’a vu."]],"https://www.cnesst.gouv.qc.ca/"],
["bye","👋",["If you leave","Si tu pars"],[
["Ask for your last pay, vacation pay, and record of employment.","Demande ta dernière paie, tes vacances et ton relevé d’emploi."],
["Get every mastered skill signed before you go, and tell your PAMT agent.","Fais signer chaque compétence maîtrisée avant de partir, et avise ton agent du PAMT."],
["Ask for a work certificate: dates and job, in writing.","Demande un certificat de travail : dates et poste, par écrit."]]]];
const LINKS=[
[["PAMT booklet (PDF)","Carnet d’apprentissage (PDF)"],"https://cdn-contenu.quebec.ca/cdn-contenu/emploi/Qualification_professionnelle/CARAPP_coiffure.pdf"],
[["PAMT hairdressing (Québec.ca)","PAMT coiffure (Québec.ca)"],"https://www.quebec.ca/emploi/perfectionner/gagner-experience/obtenir-certificat-metier-non-reglemente/certificat-qualification-professionnelle/coiffeuse-coiffeur"],
[["For the salon: train an apprentice","Pour le salon : former des apprentis"],"https://www.quebec.ca/emploi/perfectionner/gagner-experience/obtenir-certificat-metier-non-reglemente/apprentissage-milieu-travail/former-apprentis"],
[["Professional standard (PDF)","Norme professionnelle (PDF)"],"https://cdn-contenu.quebec.ca/cdn-contenu/emploi/Qualification_professionnelle/NO_coiffure.pdf"],
[["Mentor’s guide (PDF)","Guide de la compagne (PDF)"],"https://cdn-contenu.quebec.ca/cdn-contenu/emploi/Qualification_professionnelle/GUICOM_coiffure.pdf"],
[["Salons near me (Maps)","Salons près de moi (Maps)"],"https://www.google.com/maps/search/salon+de+coiffure+Lachute+QC"],
[["Business registry (REQ)","Registraire des entreprises"],"https://www.registreentreprises.gouv.qc.ca/"]];

/* ---------- photo studio: a before/after picture sized for Instagram; photos stay on the phone ---------- */
const BA={img:[null,null],x:[0,0],y:[0,0],z:[1,1],stack:false};
const BA_SIZE=[1080,1350];
function drawBA(){
  const cv=$("#ba");if(!cv)return;
  const g=cv.getContext("2d"),[W,H]=BA_SIZE,f="Fredoka,Nunito,sans-serif";g.fillStyle="#241633";g.fillRect(0,0,W,H);
  for(const k of [0,1]){
    const [x,y,w,h]=BA.stack?[0,k*H/2,W,H/2]:[k*W/2,0,W/2,H],im=BA.img[k];
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
    if(im){
      const s=Math.max(w/im.width,h/im.height)*BA.z[k],mx=(im.width*s-w)/2,my=(im.height*s-h)/2;
      BA.x[k]=Math.min(mx,Math.max(-mx,BA.x[k]));BA.y[k]=Math.min(my,Math.max(-my,BA.y[k]));
      g.drawImage(im,x+w/2-im.width*s/2+BA.x[k],y+h/2-im.height*s/2+BA.y[k],im.width*s,im.height*s);
    }else{g.fillStyle=k?"#3d2753":"#2f1f45";g.fillRect(x,y,w,h);g.fillStyle="#ffffff22";g.beginPath();g.arc(x+w/2,y+h/2,110,0,7);g.fill();g.fillStyle="#ffffffb0";g.font="600 110px "+f;g.textAlign="center";g.textBaseline="middle";g.fillText("+",x+w/2,y+h/2)}
    const label=k?"APRÈS":"AVANT";g.font="600 44px "+f;g.textAlign="left";g.textBaseline="middle";const tw=g.measureText(label).width+56;
    g.fillStyle=k?"#e2417f":"#1b1029d9";g.beginPath();g.roundRect(x+32,y+32,tw,76,38);g.fill();g.fillStyle="#fff";g.fillText(label,x+60,y+72);g.restore();
  }
  g.fillStyle="#fff";BA.stack?g.fillRect(0,H/2-4,W,8):g.fillRect(W/2-4,0,8,H);
}
async function pickPhoto(k,file){
  try{
    const im=await createImageBitmap(file,{imageOrientation:"from-image"}),s=Math.min(1,2000/Math.max(im.width,im.height)),c=document.createElement("canvas");
    c.width=im.width*s;c.height=im.height*s;c.getContext("2d").drawImage(im,0,0,c.width,c.height);im.close?.();
    BA.img[k]=c;BA.x[k]=BA.y[k]=0;BA.z[k]=1;render();
  }catch{toast(T("Couldn’t open that photo","Impossible d’ouvrir cette photo"))}
}
document.addEventListener("pointerdown",e=>{
  if(e.target.id!=="ba")return;
  const cv=e.target,r=cv.getBoundingClientRect(),q=BA_SIZE[0]/r.width,k=BA.stack?+(e.clientY-r.top>r.height/2):+(e.clientX-r.left>r.width/2);
  if(!BA.img[k]){document.querySelector(`[data-photo="${k}"]`).click();return}
  let px=e.clientX,py=e.clientY;cv.setPointerCapture(e.pointerId);
  cv.onpointermove=m=>{BA.x[k]+=(m.clientX-px)*q;BA.y[k]+=(m.clientY-py)*q;px=m.clientX;py=m.clientY;drawBA()};
  cv.onpointerup=cv.onpointercancel=()=>{cv.onpointermove=null};
});
const CAP={what:"",on:"head"};
const CAP_ON=[["head",["Mannequin","Tête d’exercice"],"Réalisé sur une marotte."],["model",["Model","Modèle"],"Merci à ma modèle !"],["me",["My own hair","Mes cheveux"],"Réalisé sur mes propres cheveux."]];
const caption=()=>{const w=CAN.find(x=>x[0]===CAP.what);return `${w?w[2]:"Avant et après"} ✨\n${CAP_ON.find(x=>x[0]===CAP.on)[2]}\nEn route vers mon apprentissage en coiffure (PAMT).\n\n#coiffure #apprentiecoiffeuse #coiffurequebec #${plain(town()).replace(/[^a-z0-9]/g,"")}`};

/* ---------- tax forms filled in with her, line by line ---------- */
let second=false; // a second job at the same time?
const formArt=()=>{
  const row=(n,l,v,hot)=>`<div class="frow ${hot?"hot":""}"><i>${n}</i><span>${l}</span><b>${v}</b></div>`,me=esc(S.name||"Prénom Nom"),amt=T("amount printed on the form","montant imprimé sur le formulaire");
  return `<div class="chips">${pick("second","",T("Only job","Seul emploi"),!second)}${pick("second","1",T("Second job","Deuxième emploi"),second)}</div>
  <div class="form-paper"><header><strong>TD1</strong><small>${T("Federal","Fédéral")}</small></header>${row("",T("Name, address, SIN","Nom, adresse, NAS"),me+" · •••")}${row("1",T("Basic personal amount","Montant personnel de base"),second?"":amt,!second)}${second?row("☒",T("More than one employer (page 2)","Plus d’un employeur (page 2)"),"✓",1):""}${row("13",T("Total claim amount","Montant total de la demande"),second?"0":T("same as line 1*","même montant qu’à la ligne 1*"),1)}${row("✍️",T("Sign and date","Signer et dater"),"<em>"+me+"</em>")}</div>
  <div class="form-paper"><header><strong>TP-1015.3</strong><small>Québec</small></header>${row("",T("Name, birth date, SIN","Nom, date de naissance, NAS"),me+" · •••")}${row("1",T("Basic personal amount","Montant personnel de base"),second?"":amt,!second)}${row("10",T("Total","Total"),second?"0":T("same as line 1*","même montant qu’à la ligne 1*"),1)}${row("✍️",T("Sign and date","Signer et dater"),"<em>"+me+"</em>")}</div>
  <p class="muted">${second?T("Keep the full amount at the job that pays the most.","Garde le montant complet à l’emploi le plus payant."):T("* Unless you’re a student, a parent or have another credit: then read those lines too.","* Sauf si tu es étudiante, parent ou as droit à un autre crédit : lis aussi ces lignes.")}</p>
  <svg class="cheque" viewBox="0 0 340 130" role="img" aria-label="${T("Void cheque: transit, bank and account numbers","Spécimen de chèque : numéros de succursale, d’institution et de compte")}" data-raw><rect width="340" height="130" rx="10" fill="#f6f0ff"/><path d="M16 26h120M16 40h80M232 26h90" stroke="#cbb9de" stroke-width="4" stroke-linecap="round"/><text x="170" y="72" font-size="30" font-weight="700" fill="#e2417f" text-anchor="middle" opacity=".75">${T("VOID","ANNULÉ")}</text><g font-size="15" font-family="monospace" font-weight="700" fill="#35193f"><text x="86" y="100">12345</text><text x="146" y="100">678</text><text x="196" y="100">1234567</text></g><g font-size="10.500" font-weight="700" fill="#8a2456"><text x="86" y="118">${T("transit","succursale")}</text><text x="146" y="118">${T("bank","instit.")}</text><text x="196" y="118">${T("account","compte")}</text></g></svg>`;
};

/* ---------- views ---------- */
let jobTab="plan",jobOpen="",sel=0,lot=false,draft={n:"",c:""}; // page opened in a tab; salon shown; draft: a salon being typed, kept across re-renders
const tick=(k,n,a="tick")=>{const on=a==="leave"?leaving.has(k):!!S.ticks[k];return `<button class="chip ${on?"on":""}" data-a="${a}" data-v="${k}" aria-pressed="${on}">${on?"✅ ":""}${t(n)}</button>`};
const pick=(a,k,n,on)=>`<button class="chip ${on?"on":""}" data-a="${a}" data-v="${k}" aria-pressed="${on}">${n}</button>`;
const facts=(l,cls="")=>`<ul class="lines ${cls}">${l.map(x=>`<li>${t(x)}</li>`).join("")}</ul>`;
const field=(k,n,max,type,v)=>`<label class="fld">${t(n)}<input data-cv="${k}" type="${type||"text"}" maxlength="${max}" value="${esc(v)}"></label>`;
const docBtns=k=>`<div class="acts"><button class="btn small" data-a="doc" data-v="${k}">📄 ${T("PDF: print or send","PDF : imprimer ou envoyer")}</button><button class="btn small ghost" data-a="doc" data-v="${k}:word">✍️ Google Docs / Word</button></div><p class="muted">${T("To edit in Google Docs: pick Drive in the list, then open the file.","Pour modifier dans Google Docs : choisis Drive dans la liste, puis ouvre le fichier.")}</p>`;
const back=n=>`<div class="row-sb page-top"><button class="pill" data-a="open" data-v="" aria-label="${T("Back","Retour")}">←</button><h1>${n}</h1><span></span></div>`;
function street(){
  const list=S.salons;
  return `<div class="street" id="street">${skyline()}<div class="lane">${list.length?"":`<div class="walker">${mascot("wow",92,false,"💼")}</div>`}${list.map((s,i)=>`<button class="shop-btn ${s.id===sel?"on":""}" data-a="salonpick" data-v="${s.id}" aria-pressed="${s.id===sel}" aria-label="${esc(s.name)}, ${STS()[s.status]}${followDue(s)?", "+T("follow up","à relancer"):""}">${shopArt(s.name,s.id%4,ST_SHOP[s.status],136)}${followDue(s)?`<em>⏰</em>`:""}${s.id===sel?`<i class="here">${mascot("happy",58,false,"💼")}</i>`:""}</button>${i%2?streetLamp:""}`).join("")}<button class="lot" data-a="lot" aria-expanded="${lot||!list.length}"><b>+</b>${T("Add a salon","Ajouter un salon")}</button></div></div>`;
}
function planView(){
  if(!S.salons.some(s=>s.id===sel))sel=(S.salons.find(followDue)||S.salons[0])?.id||0;
  const n=QUESTS.filter((_,i)=>S.quests[i]).length,cur=S.salons.find(s=>s.id===sel);
  const quest=k=>{const [i,q]=QUESTS[k],lock=!S.ready&&NEEDS_READY.includes(k);return `<div class="qrow"><button class="card quest ${S.quests[k]?"ok":""}" data-a="quest" data-v="${k}" aria-pressed="${!!S.quests[k]}" ${lock?"disabled":""}><b>${lock?"🔒":S.quests[k]?"✅":i}</b>${t(q)}</button><button class="pill" data-a="help" data-v="${k}" aria-label="${T("Help with this","Aide pour ceci")} : ${t(q)}">→</button></div>`};
  const next=QUESTS.findIndex((_,k)=>!S.quests[k]);
  return `${street()}
  ${lot||!S.salons.length?`<form id="addSalon" class="card"><input name="n" value="${esc(draft.n)}" required maxlength="120" placeholder="${T("Salon name","Nom du salon")}" aria-label="${T("Salon name","Nom du salon")}"><input name="c" value="${esc(draft.c)}" maxlength="180" placeholder="${T("Phone, email or @instagram","Téléphone, courriel ou @instagram")}" aria-label="${T("Phone, email or @instagram","Téléphone, courriel ou @instagram")}"><button class="btn small">+ ${T("Put it on my street","L’ajouter à ma rue")}</button><button type="button" class="btn wide find-btn" data-a="jtab" data-v="find">🔎 ${T("Find salons near me","Trouver des salons près de moi")}</button></form>`:""}
  ${cur?salonCard(cur):""}
  <div class="row-sb"><h3>${T("Next step","Prochaine étape")}</h3><em>${n}/${QUESTS.length}</em></div><div class="dots" aria-hidden="true">${QUESTS.map((_,k)=>`<i class="${S.quests[k]?"ok":k===next?"now":""}"></i>`).join("")}</div>
  ${next<0?`<div class="card ready ok"><strong>🎉 ${T("All done. Go be brilliant.","Tout est fait. Va briller.")}</strong></div>`:quest(next)}
  ${!S.ready&&NEEDS_READY.includes(next)?`<p class="muted">🔒 ${T("Unlocks after the PAMT briefing and exam.","S’ouvre après le survol et l’examen PAMT.")}</p>`:""}
  ${fold("quests",T("All steps","Toutes les étapes"),QUESTS.map((_,k)=>k).filter(k=>k!==next).map(quest).join(""))}`;
}
const KIT=()=>[["cv",T("My CV","Mon CV")],["letter",T("Cover letter","Lettre")],["pitch",T("PAMT page for the owner","Page PAMT pour la patronne")],["consent",T("Photo consent","Autorisation de photos")],["client",T("Client file","Fiche cliente")]];
function kitView(){
  const c=S.cv,name=(KIT().find(x=>x[0]===jobOpen)||[])[1];
  if(!jobOpen)return `<button class="studio" data-a="open" data-v="folio"><span class="strip">${[1,0,4,2].map(k=>SHOT_ART(k)).join("")}</span><b>📸 ${T("Photo studio","Studio photo")}</b><small>${T("Before/after for Instagram","Avant/après pour Instagram")} · ${SHOTS.filter((_,i)=>S.ticks["shot"+i]).length}/${SHOTS.length}</small></button>
  <div class="gallery">${KIT().map(([k,n])=>`<button data-a="open" data-v="${k}">${docSvg(DOCS[k]())}<b>${n}</b></button>`).join("")}<button data-a="open" data-v="msg"><span class="paper msgs">${[0,1,2].map(k=>`<i class="${k%2?"me":""}"></i>`).join("")}${mascot("happy",64,true)}</span><b>${T("Ready messages","Messages prêts")}</b></button></div>`;
  if(jobOpen==="folio")return folioView();
  if(jobOpen==="cvread")return cvReadView();
  if(jobOpen==="msg")return back(T("What to write and say","Quoi écrire et dire"))+SCRIPTS.map(([h],i)=>fold("sc"+i,t(h),`<p id="sc${i}" class="say" lang="fr">${esc(say(i))}</p><button class="btn small" data-a="copy" data-v="sc${i}">📋 ${T("Copy","Copier")}</button>${i===7?` <a class="btn small ghost" href="tel:4505628533">📞 Lachute 450 562-8533</a>`:""}`,"card")).join("");
  const form=jobOpen==="cv"?`<div class="card">${field("name",["First and last name","Prénom et nom"],60,"text",S.name)}<div class="plan">${CV_FIELDS.slice(0,3).map(([k,n,m,ty])=>field(k,n,m,ty,c[k])).join("")}${field("link",["Instagram or portfolio","Instagram ou portfolio"],220,"text",S.link)}</div>
    <p class="grp-lbl">${T("Only what you’ve really done","Seulement ce que tu as vraiment fait")}</p><div class="chips">${CAN.map(([k,n])=>pick("cvpick","can:"+k,t(n),c.can.includes(k))).join("")}</div>
    <p class="grp-lbl">${T("From any job or from life","De tes emplois ou de la vie")}</p><div class="chips">${SOFT.map(([k,n])=>pick("cvpick","soft:"+k,t(n),c.soft.includes(k))).join("")}</div>
    ${c.jobs.map((j,i)=>fold("job"+i,`${T("Job","Emploi")} ${i+1}${j.t?" · "+esc(j.t):""}`,JOB_FIELDS.map(([k,n,m])=>field(`jobs.${i}.${k}`,n,m,"text",j[k])).join("")+dutyChips(i))).join("")}
    ${CV_FIELDS.slice(3).map(([k,n,m,ty])=>field(k,n,m,ty,c[k])).join("")}</div>`
    :jobOpen==="letter"?`<div class="card">${field("salon",["Salon name","Nom du salon"],120,"text",c.salon)}${field("why",["What you like about it (in French)","Ce que tu aimes chez eux"],300,"text",c.why)}<p class="muted">${T("The rest comes from your CV.","Le reste vient de ton CV.")}</p></div>`:"";
  return `${back(name)}${jobOpen==="cv"?`<div class="acts top"><label class="btn small">📂 ${T("Open my CV","Ouvrir mon CV")}<input class="sr" type="file" data-cvfile accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"></label><button class="btn small ghost" data-a="open" data-v="cvread">📋 ${T("Paste it","Coller")}</button></div>`:""}<div id="docPrev" class="preview">${docSvg(DOCS[jobOpen]())}</div>${docBtns(jobOpen)}${jobOpen==="cv"?cvHelp():jobOpen==="letter"?`<div class="card helper">${helpBtns()}</div>`:""}${form}`;
}
function folioView(){
  const both=BA.img[0]&&BA.img[1];
  return `${back(T("Photo studio","Studio photo"))}
  <div class="card"><canvas id="ba" width="1080" height="1350" role="img" aria-label="${T("Before and after picture. Drag to adjust.","Photo avant et après. Glisse pour ajuster.")}"></canvas>
  <div class="acts">${[T("Before","Avant"),T("After","Après")].map((n,k)=>`<label class="btn small ${BA.img[k]?"ghost":""}">📸 ${n}<input class="sr" type="file" accept="image/*" data-photo="${k}"></label>`).join("")}<button class="btn small ghost" data-a="stack">${BA.stack?"↔️":"⬇️"} ${T("Layout","Disposition")}</button></div>
  ${BA.img.some(Boolean)?`<div class="plan">${[0,1].map(k=>`<label class="fld">Zoom ${k?T("after","après"):T("before","avant")}<input type="range" min="1" max="3" step=".02" value="${BA.z[k]}" data-zoom="${k}" ${BA.img[k]?"":"disabled"}></label>`).join("")}</div>`:""}
  <p class="grp-lbl">${T("Caption, in French","Légende")}</p><div class="chips">${CAP_ON.map(([k,n])=>pick("capon",k,t(n),CAP.on===k)).join("")}</div><div class="chips" style="margin-top:8px">${CAN.slice(0,9).map(([k,n])=>pick("capwhat",k,t(n),CAP.what===k)).join("")}</div>
  <p class="say" id="capText" lang="fr" style="white-space:pre-line">${esc(caption())}</p>
  <button class="btn wide" data-a="post" ${both?"":"disabled"}>${T("Share to Instagram","Partager sur Instagram")}</button><p class="muted">${both?T("The caption is copied: just paste it there.","La légende est copiée : colle-la là-bas."):T("Add both photos first. They never leave your phone until you share.","Ajoute les deux photos d’abord. Elles restent sur ton téléphone tant que tu ne partages pas.")}</p>
  ${S.link?`<a class="btn small ghost" href="${esc(linkUrl(S.link))}" data-ext>↗ ${T("See my page","Voir ma page")}</a>`:""}</div>
  <h3>${T("8 photos to have","8 photos à avoir")} · ${SHOTS.filter((_,i)=>S.ticks["shot"+i]).length}/8</h3><div class="shots">${SHOTS.map((n,i)=>`<button data-a="tick" data-v="shot${i}" aria-pressed="${!!S.ticks["shot"+i]}">${SHOT_ART(i,S.ticks["shot"+i])}<b>${t(n)}</b></button>`).join("")}</div>
  <div class="card">${facts([["By a window, lights off: bulbs change the colour.","Près d’une fenêtre, lampes éteintes : les ampoules changent la couleur."],["Plain wall. Same spot, angle and light both times.","Mur uni. Même endroit, même angle, même lumière les deux fois."],["Wipe the lens, tap the hair to focus, take ten, keep one.","Essuie l’objectif, touche les cheveux pour la mise au point, prends-en dix, gardes-en une."],["Someone else’s hair? Get the photo consent signed first.","Les cheveux d’une autre ? Fais signer l’autorisation d’abord."]])}</div>`;
}
const aiPrompt=()=>`Joue le rôle d’une propriétaire de salon de coiffure au Québec qui me fait passer une entrevue pour un poste d’assistante et d’apprentie (PAMT). Mon expérience : ${listFr([...picked(S.cv.can,CAN),...picked(S.cv.soft,SOFT)].map(low))||"débutante"}. Pose une seule question à la fois, en français québécois, et attends ma réponse. Après chaque réponse, dis-moi en deux phrases ce qui était bon et comment l’améliorer. Glisse une question difficile et une question interdite par la Charte pour voir comment je réagis. Après huit questions, donne-moi mes trois priorités.`;
function meetView(){
  if(jobOpen==="coach")return coachView();
  const w=WEAR[vibe],v=VISITS.find(x=>x[0]===visit),can=picked(S.cv.can,CAN).slice(0,2).map(low),soft=picked(S.cv.soft,SOFT).slice(0,2).map(low),up=upcoming();
  return `<div class="scene-card">${deskArt()}<div>${up?`<strong>📅 ${esc(up.name)} · ${whenText(up)}</strong>`:""}<button class="btn wide" data-a="interview">🎤 ${T("Practise an interview","Pratiquer une entrevue")}</button></div></div>
  <button class="card quest" data-a="open" data-v="coach"><b>🤖</b>${T("Real talk: an AI plays the owner","En vrai : une IA joue la patronne")}</button>
  <h3>${T("What to wear","Quoi porter")}</h3><div class="card look" id="look"><div class="chips">${VIBES.map(([k,i,n])=>pick("vibe",k,i+" "+t(n),vibe===k)).join("")}</div><div class="chips">${VISITS.map(([k,n])=>pick("visit",k,t(n),visit===k)).join("")}</div>
  <div class="fitting">${outfitArt(vibe,visit)}<div>${[["👗",visit==="trial"?VISITS[2][2]:w[0]],["💇",visit==="trial"?["Tied back, off your face.","Attachés, dégagés du visage."]:w[1]],["👜",visit==="trial"?["Comb, clips, notebook, water, snack.","Peigne, pinces, carnet, eau, collation."]:v[2]]].map(([i,x])=>`<p><b>${i}</b>${t(x)}</p>`).join("")}</div></div></div>
  <h3>${T("Before you leave home","Avant de partir")} ${leaving.size}/${LEAVE.length}</h3><div class="chips">${LEAVE.map((n,i)=>tick(String(i),n,"leave")).join("")}</div>
  ${fold("intro","🎤 "+T("My 20-second intro","Ma présentation de 20 secondes"),`<p id="intro" class="say" lang="fr">Bonjour ! Je m’appelle ${esc(S.name||"[prénom]")}. J’apprends la coiffure tous les jours${can.length?`, et je suis déjà à l’aise avec ceci : ${esc(listFr(can))}`:""}. ${soft.length?`J’apporte aussi : ${esc(listFr(soft))}. `:""}Je cherche un salon où apprendre et rester, avec le PAMT.</p><p class="muted">${T("Say it out loud five times. Film one: check your eyes, smile, hands.","Dis-la cinq fois à voix haute. Filme-toi : regard, sourire, mains.")}</p><button class="btn small" data-a="copy" data-v="intro">📋 ${T("Copy","Copier")}</button>`,"card")}
  ${fold("body","🙂 "+T("In the room","Sur place"),facts([["Greet everyone, front desk first. They report what they saw.","Salue tout le monde, l’accueil d’abord. On racontera ce qu’on a vu."],["Say vous until invited otherwise.","Dis « vous » jusqu’à ce qu’on t’invite à dire tu."],["Smile, shoulders down, hands visible, short answers.","Souris, épaules basses, mains visibles, réponses courtes."],["Show three photos, and say what you did in each.","Montre trois photos, et dis ce que tu as fait sur chacune."],["Don’t know? “I haven’t done that yet. I’d love to learn it.”","Tu ne sais pas ? « Je ne l’ai pas encore fait. J’aimerais l’apprendre. »"]]),"card")}
  <div class="tiles" style="margin-top:12px">${["look","trial","hired"].map(id=>`<button data-a="lesson" data-v="${id}"><b>${LESSON_MAP[id].l.icon}</b>${title(id)}</button>`).join("")}</div>`;
}
function papersView(){
  const p=PAPERS.find(x=>x[0]===jobOpen);
  if(jobOpen==="links")return back(T("Official links","Liens officiels"))+LINKS.map(([n,u])=>`<a class="card link-row" href="${u}" data-ext>${t(n)}<em>↗</em></a>`).join("")+Object.entries(SRC_KIND).map(([k,[i,n]])=>`<details class="card srcs"><summary>${i} ${T("Sources","Sources")} : ${t(n)}</summary>${srcLinks(Object.keys(SRC).filter(x=>SRC[x][0]===k))}</details>`).join("");
  if(!p)return `<div class="tiles two">${[...PAPERS,["links","🔗",["Official links","Liens officiels"]]].map(([k,i,n])=>`<button data-a="open" data-v="${k}"><b>${i}</b>${t(n)}</button>`).join("")}</div>`;
  const [k,i,n,l,u]=p;
  return `${back(t(n))}<div class="big-ico">${i}</div>${k==="hire"?formArt():""}<div class="card">${facts(l,["pamt","hurt","bye"].includes(k)?"num":"")}</div>${u?`<a class="btn small ghost" href="${u}" data-ext>${T("Official page","Page officielle")} ↗</a>`:""}`;
}
const WAGE_UNTIL=Date.UTC(2027,4,1,4); // the rate in the lessons changes each May 1
function jobView(){
  const tabs=[["find","🔎",T("Find","Trouver")],["plan","📍",T("Street","Ma rue")],["kit","💼",T("Kit","Trousse")],["meet","🤝",T("Meet","Rencontre")],["papers","🧾",T("Papers","Papiers")]];
  return `<div class="subtabs">${tabs.map(([k,i,n])=>`<button data-a="jtab" data-v="${k}" class="${jobTab===k?"on":""}" aria-pressed="${jobTab===k}">${i}${n}</button>`).join("")}</div>
  ${Date.now()>WAGE_UNTIL?`<a class="card link" href="https://www.cnesst.gouv.qc.ca/fr/conditions-travail/salaire-paye/salaire/salaire-minimum" data-ext>💵 ${T("Minimum wage goes up each May 1. Check today’s rate ↗","Le salaire minimum change chaque 1er mai. Vérifie le taux actuel ↗")}</a>`:""}
  ${{find:findView,plan:planView,kit:kitView,meet:meetView,papers:papersView}[jobTab]()}`;
}
let streetX=0; // where she had scrolled on the street
const beforeJob=()=>{const e=$("#street .lane");if(e)streetX=e.scrollLeft};
const afterJob=()=>{const e=$("#street .lane");if(e)e.scrollLeft=streetX;drawBA()};
// her real booklet: a skill counts once its three signatures are in
const bookletFold=()=>{const hrs=S.pamtHours||0,n=SKILLS.slice(0,8).filter((_,i)=>S.ticks["sig"+i]).length;return fold("hours",`📗 ${T("My PAMT booklet","Mon carnet PAMT")} · ${n}/8`,`<div class="card"><small class="muted">${T("Tick a skill once all three signatures are in. The required eight give you the CQP.","Coche une compétence quand les trois signatures y sont. Les huit obligatoires donnent le CQP.")}</small><div class="chips" style="margin:10px 0">${SKILLS.map((k,i)=>tick("sig"+i,i>7?[k[1][0]+" (optional)",k[1][1]+" (facultative)"]:k[1])).join("")}</div>
  <strong>${hrs} h</strong> <small class="muted">${T("No set total. At least 21 h a week.","Aucun total fixe. Au moins 21 h par semaine.")}</small><div class="hrs-btns">${[1,4,8].map(n=>`<button class="pill" data-a="addhrs" data-v="${n}">+${n} h</button>`).join("")}${hrs>0?`<button class="pill" data-a="addhrs" data-v="-1">−1 h</button>`:""}</div></div>`)};
function launch(u){/^https/.test(u)?openExt(u):location.assign(u)}
Object.assign(globalThis.JOB_ACT={},{
  jtab:v=>{jobTab=v;jobOpen="";scrollTo(0,0)},
  open:v=>{jobOpen=v;scrollTo(0,0)},
  help:v=>{const [p,f]=QUEST_HELP[v];jobTab=p;jobOpen=f;scrollTo(0,0)},
  salonpick:v=>{sel=+v;lot=false;beep("tap")},
  lot:()=>{lot=!lot},
  sst:v=>{const [id,k]=v.split(":"),s=S.salons.find(x=>x.id===+id);if(!s)return;s.status=k;s.at=Date.now();if(k==="offer"){opened.add("deal"+s.id);confetti();beep("win")}else beep("tap");save()},
  // opens the right app with the message written; the salon then counts as contacted
  send:v=>{
    const [id,i,how]=v.split(":"),s=S.salons.find(x=>x.id===+id);if(!s)return;
    const text=say(+i,s.name),c=reach(s);
    if(how==="copy"||how==="ig")copy(text);
    if(how==="ig")launch("https://www.instagram.com/"+c.ig+"/");
    if(how==="sms")launch("sms:"+c.ph+"?body="+encodeURIComponent(text));
    if(how==="mail")launch("mailto:"+c.mail+"?subject="+encodeURIComponent("Poste d’assistante ou d’apprentie en coiffure")+"&body="+encodeURIComponent(text));
    if(s.status==="to_contact")s.status="messaged";
    s.at=Date.now();save();
  },
  interview,
  ai:()=>copy(aiPrompt()),
  doc:makeDoc,
  stack:()=>{BA.stack=!BA.stack;BA.x=[0,0];BA.y=[0,0]},
  capon:v=>{CAP.on=v},capwhat:v=>{CAP.what=CAP.what===v?"":v},
  post:async()=>{
    const blob=await new Promise(ok=>$("#ba").toBlob(ok,"image/jpeg",.92));
    try{await navigator.clipboard?.writeText(caption())}catch{} // sharing matters more than the caption
    await saveFile("avant-apres.jpg","image/jpeg",bytes(new Uint8Array(await blob.arrayBuffer())));
  },
  second:v=>{second=!!v},
  tick:v=>{S.ticks[v]?delete S.ticks[v]:S.ticks[v]=true;save();beep("tap")},
  leave:v=>{leaving.has(v)?leaving.delete(v):leaving.add(v);beep("tap")},
  vibe:v=>{vibe=v},visit:v=>{visit=v},
  cvpick:v=>{const [l,k]=v.split(":"),a=S.cv[l];a.includes(k)?a.splice(a.indexOf(k),1):a.push(k);save();beep("tap")},
  sok:v=>{const [id,k]=v.split(":"),s=S.salons.find(x=>x.id===+id);if(!s)return;s.ok.includes(k)?s.ok.splice(s.ok.indexOf(k),1):s.ok.push(k);save();beep("tap")}
});

/* ---------- colour planner (Salon tab): rules of thumb from the lessons, worked out for one head ---------- */
// warmth uncovered when lifting to each level, and what cancels it (brands differ by about one level)
const WARMTH=[null,["dark red-brown","brun-rouge foncé","green","vert"],["dark red-brown","brun-rouge foncé","green","vert"],["red-brown","brun-rouge","green","vert"],["red","rouge","green","vert"],["red-orange","rouge-orangé","blue-green","bleu-vert"],["orange","orangé","blue","bleu"],["yellow-orange","jaune-orangé","blue-violet","bleu-violet"],["yellow-gold","jaune doré","violet","violet"],["yellow","jaune","violet","violet"],["pale yellow","jaune pâle","soft violet","violet doux"]];
const plan1={from:5,to:7,hair:"virgin",grey:0,g:60,ratio:1}; // not saved
function colourPlan({from,to,hair,grey,g,ratio}){
  const lift=to-from,steps=[],add=(i,en,fr)=>steps.push([i,[en,fr]]);let vol=0;
  if(hair==="bleached"&&lift<=-3)add("🟫","Refill warmth first (gold, copper), or it turns khaki. Then the target shade.","Repigmente d’abord (doré, cuivré), sinon ça vire au kaki. Puis la teinte voulue.");
  if(hair!=="virgin"&&lift>0)add("🛑","Tint won’t lift coloured hair. Plan a colour remover or a lightener, with your mentor.","Une teinte n’éclaircit pas des cheveux colorés. Prévois un décapant ou un décolorant, avec ta compagne.");
  else if(grey&&lift>2)add("🛑","Grey and a big lift don’t go together in one tint. Plan it with your mentor.","Couvrir les blancs et éclaircir beaucoup ne se fait pas avec une seule teinte. Planifie-le avec ta compagne.");
  else if(lift>4||(lift>3&&from<6))add("🛑","Too far for tint: lightener, maybe over several visits, with your mentor.","Trop haut pour une teinte : décolorant, peut-être en plusieurs visites, avec ta compagne.");
  else{
    vol=lift>3?40:lift>2?30:lift>0||grey?20:10;
    add("🧪",`${vol} vol${vol===40?", high-lift tint only":""}${vol>20?". Only if the brand allows it on the scalp, and with your mentor":""}.`,`${vol} vol${vol===40?", super éclaircissant seulement":""}${vol>20?". Seulement si la marque le permet au cuir chevelu, et avec ta compagne":""}.`);
  }
  if(lift>0){const w=WARMTH[to];add("🌈",`Lifting to ${to} uncovers ${w[0]}. To cool it: ${w[2]}.`,`Éclaircir à ${to} révèle du ${w[1]}. Pour refroidir : ${w[3]}.`)}
  if(vol){
    const n=Math.round(g*[0,1/3,1/2][grey]);
    add("🧮",`${n?`${g-n} g shade + ${n} g natural (N)`:`${g} g shade`} + ${g*ratio} g developer = ${g+g*ratio} g.`,`${n?`${g-n} g de teinte + ${n} g de naturel (N)`:`${g} g de teinte`} + ${g*ratio} g de développeur = ${g+g*ratio} g.`);
    if(grey)add("⏱️","Full time for grey, never more than the leaflet says.","Temps complet pour les blancs, jamais plus que la notice.");
  }
  add("🩹","Patch test and strand test first. The brand’s chart wins over this page.","Test d’allergie et test sur mèche d’abord. La charte de la marque l’emporte sur cette page.");
  return steps;
}
const planResult=()=>colourPlan(plan1).map(([i,x])=>`<p class="picrow"><b>${i}</b>${t(x)}</p>`).join("");
function plannerFold(){
  const num=(k,l,a)=>`<label class="fld">${l}<select data-plan="${k}">${a.map(([v,n])=>`<option value="${v}" ${v===plan1[k]?"selected":""}>${n}</option>`).join("")}</select></label>`,lv=[1,2,3,4,5,6,7,8,9,10].map(n=>[n,n]);
  return fold("planner","🎨 "+T("Colour planner","Planifier une couleur"),`<div class="plan">${num("from",T("Level now","Hauteur actuelle"),lv)}${num("to",T("Level wanted","Hauteur voulue"),lv)}${num("hair",T("Hair is","Cheveux"),[["virgin",T("Natural","Naturels")],["tinted",T("Coloured","Colorés")],["bleached",T("Lightened","Décolorés")]])}${num("grey",T("Grey","Blancs"),[[0,"< 30 %"],[1,"30–50 %"],[2,"50 % +"]])}${num("g",T("Tint","Teinte"),[30,60,90,120].map(n=>[n,n+" g"]))}${num("ratio",T("Mix (see box)","Mélange (voir boîte)"),[1,1.5,2].map(n=>[n,"1 : "+String(n).replace(".",T(".",","))]))}</div><div id="planOut" aria-live="polite">${planResult()}</div>`,"card");
}
