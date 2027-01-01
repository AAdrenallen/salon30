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
// where the app helps with each step: page, section
const QUEST_HELP=[["kit","folio"],["kit","folio"],["kit","folio"],["kit","cv"],["papers","links"],["kit","msg"],["plan","mine"],["kit","letter"],["meet","look"],["kit","msg"],["plan","mine"],["papers","pamt"]];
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
const STS=()=>({to_contact:T("To contact","À contacter"),messaged:T("Messaged","Écrit"),visited:T("Visited","Visité"),trial:T("Trial","Essai"),offer:T("Offer! 🎉","Offre ! 🎉")});
const followDue=s=>["messaged","visited","trial"].includes(s.status)&&Date.now()-s.at>=FOLLOW_DAYS*24*HOUR;
function salonCard(s){
  const sts=STS(),ph=s.note.match(/\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/),due=followDue(s),miss=MUSTS.filter(m=>!s.ok.includes(m[0])),late=s.status==="trial"||s.status==="offer";
  const chips=l=>`<div class="chips">${l.map(([k,n])=>`<button class="chip ${s.ok.includes(k)?"on":""}" data-a="sok" data-v="${s.id}:${k}" aria-pressed="${s.ok.includes(k)}">${s.ok.includes(k)?"✅ ":""}${t(n)}</button>`).join("")}</div>`;
  return fold("s"+s.id,`${esc(s.name)} <em class="micro-badge ${due?"warn":s.status==="offer"?"ok":""}">${due?T("Follow up","À relancer"):sts[s.status]}</em>`,`
  ${s.note?`<p class="muted note">${esc(s.note)}</p>`:""}
  <div class="salon"><select data-sid="${s.id}" aria-label="${T("Status","Statut")}">${STATUSES.map(k=>`<option value="${k}" ${k===s.status?"selected":""}>${sts[k]}</option>`).join("")}</select><div></div>${ph?`<a href="tel:${ph[0].replace(/\D/g,"")}" aria-label="${T("Call","Appeler")}">📞</a>`:""}<button data-a="del" data-v="${s.id}" aria-label="${T("Remove","Retirer")}">✕</button></div>
  ${due?`<button class="btn small" data-a="msg" data-v="${s.id}:2">📋 ${T("Copy a follow-up","Copier une relance")}</button> <button class="btn small ghost" data-a="sdone" data-v="${s.id}">${T("Sent","Envoyée")}</button>`:s.status==="to_contact"?`<button class="btn small" data-a="msg" data-v="${s.id}:0">📋 ${T("Copy a first message","Copier un premier message")}</button>`:""}
  <p class="grp-lbl">${T("What you saw","Ce que tu as vu")}</p>${chips(SIGNS)}
  <p class="grp-lbl">${T("The offer","L’offre")} ${MUSTS.length-miss.length}/${MUSTS.length}</p>${chips(MUSTS)}
  ${miss.length?late?`<div class="verdict warn"><strong>${T("Don’t say yes yet. Ask:","Ne dis pas oui tout de suite. Demande :")}</strong><p id="ask${s.id}">${miss.map(m=>m[2]).join("<br>")}</p><button class="btn small" data-a="copy" data-v="ask${s.id}">📋 ${T("Copy","Copier")}</button></div>`:"":`<div class="verdict ok"><strong>${T("Everything PAMT needs is there.","Tout ce que le PAMT exige est là.")}</strong></div>`}`,"card");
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
[["📗 Asking for a sign-off","📗 Demander une signature"],"J’ai pratiqué cette compétence plusieurs fois et je me sens prête. Quand pourriez-vous m’évaluer sur une vraie cliente, avec les critères du carnet ? J’aimerais savoir ce qu’il me manque."]];
const say=(i,salon)=>SCRIPTS[i][1].replace("{name}",S.name||"[prénom]").replace("{link}",S.link||"[lien]").replace("{salon}",salon||"[salon]");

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
const JOB_FIELDS=[["t",["Job title (in French)","Poste"],80],["p",["Where","Où"],80],["d",["Years","Années"],30],["w",["One thing you did well (in French)","Une chose que tu faisais bien"],160]];
const cleanCv=p=>{
  const o=p&&typeof p==="object"?p:{},str=(v,n)=>typeof v==="string"?v.slice(0,n):"",pick=(v,l)=>l.map(x=>x[0]).filter(k=>Array.isArray(v)&&v.includes(k)),r={};
  for(const [k,,n] of CV_FIELDS)r[k]=str(o[k],n);
  r.jobs=[0,1,2].map(i=>{const j=Array.isArray(o.jobs)&&o.jobs[i]||{};return Object.fromEntries(JOB_FIELDS.map(([k,,n])=>[k,str(j[k],n)]))});
  r.can=pick(o.can,CAN);r.soft=pick(o.soft,SOFT);r.salon=str(o.salon,120);r.why=str(o.why,300);return r;
};
const picked=(ids,l)=>l.filter(x=>ids.includes(x[0])).map(x=>x[2]);
const listFr=a=>a.length>1?a.slice(0,-1).join(", ")+(a.some(x=>x.includes(" et "))?", ainsi que ":" et ")+a[a.length-1]:a[0]||"";
const low=s=>s.charAt(0).toLowerCase()+s.slice(1);

/* ---------- documents: lines of [style, text], turned into a PDF on the phone ---------- */
const DOCS={
  cv(){
    const c=S.cv,jobs=c.jobs.filter(j=>j.t||j.p),can=picked(c.can,CAN),soft=picked(c.soft,SOFT);
    return[["h1",S.name],["sub",[c.phone,c.mail,c.town].filter(Boolean).join("  •  ")],...(S.link?[["sub","Portfolio : "+S.link]]:[]),
      ["h2","Objectif"],["p","Poste d’assistante ou d’apprentie en coiffure, avec inscription au Programme d’apprentissage en milieu de travail (PAMT)."],
      ...(can.length?[["h2","Coiffure"],...(can.length>6?[["p",can.join("  •  ")]]:can.map(x=>["li",x]))]:[]),
      ...(soft.length?[["h2","Forces"],["p",soft.join("  •  ")]]:[]),
      ...(jobs.length?[["h2","Expérience"],...jobs.flatMap(j=>[["b",[j.t,j.p,j.d].filter(Boolean).join(", ")],...(j.w?[["li",j.w]]:[])])]:[]),
      ["h2","Formation"],...(c.edu?[["p",c.edu]]:[]),["p","Autoformation en coiffure : hygiène, sécurité chimique, coupe, couleur et normes du travail (en cours)."],
      ...(c.langs?[["h2","Langues"],["p",c.langs]]:[]),...(c.avail?[["h2","Disponibilités"],["p",c.avail]]:[])];
  },
  letter(){
    const c=S.cv,can=picked(c.can,CAN).slice(0,3).map(low),soft=picked(c.soft,SOFT).slice(0,3).map(low);
    return[["b",S.name],["sub",[c.phone,c.mail].filter(Boolean).join("  •  ")],["gap"],["b","Objet : poste d’assistante ou d’apprentie en coiffure"+(c.salon?", "+c.salon:"")],["gap"],["p","Bonjour,"],
      ["p",(c.why?c.why.trim().replace(/([^.!?])$/,"$1.")+" ":"")+"J’aimerais me joindre à votre équipe et apprendre le métier chez vous."],
      ...(can.length?[["p",`Je peux déjà vous aider dans ces tâches : ${listFr(can)}.`]]:[]),...(soft.length?[["p",`Mes autres expériences m’ont ${can.length?"aussi ":""}appris ceci : ${listFr(soft)}.`]]:[]),
      ["p","Je souhaite suivre le Programme d’apprentissage en milieu de travail (PAMT) : je serais votre salariée, formée par une personne d’expérience de votre équipe, avec l’accompagnement gratuit d’un agent de Services Québec. Un crédit d’impôt peut couvrir une partie des dépenses. Je joins une page qui résume le programme."],
      ["p",(c.avail?`Mes disponibilités : ${c.avail.replace(/[.\s]+$/,"")}. `:"")+(S.link?`Mon portfolio : ${S.link}. `:"")+"Auriez-vous dix minutes pour me rencontrer ?"],["p","Merci de votre temps,"],["gap"],["p",S.name]];
  },
  pitch:()=>[["h1","Former votre relève avec le PAMT"],["sub","Programme d’apprentissage en milieu de travail, coiffeuse ou coiffeur"],
    ["h2","En bref"],["li","L’apprentie est votre salariée. Elle apprend en travaillant, dans votre salon, à votre façon."],["li","Une personne d’expérience de votre équipe la forme : c’est la compagne ou le compagnon."],["li","Un agent de Services Québec vous accompagne gratuitement."],["li","Durée prévue : environ 24 mois sans diplôme, 12 mois avec un DEP."],
    ["h2","Qui peut former ?"],["p","Une de ces conditions suffit : 8 ans de métier; 5 ans de métier et un DEP en coiffure; le certificat de qualification professionnelle; la carte de qualification « A » en coiffure pour dames. Maximum de deux apprenties à la fois. Une courte séance d’information est prévue."],
    ["h2","Aide financière"],["p","Crédit d’impôt pour stage en milieu de travail : taux de base de 24 % des dépenses admissibles pour une société, 12 % pour un particulier en affaires. Des plafonds s’appliquent : validez votre cas avec votre comptable ou Revenu Québec."],
    ["h2","Comment commencer"],["p","1. Choisir la personne qui formera."],["p","2. Appeler le bureau de Services Québec de votre région et demander l’inscription au PAMT."],["p","3. Recevoir l’agent, qui vérifie les installations et l’équipement."],["p","4. Signer l’entente. L’apprentie reçoit son carnet d’apprentissage."],
    ["h2","Ce qui est demandé au salon"],["li","Des techniques et un équipement adéquats, et le respect des règles de santé et de sécurité."],["li","Offrir au moins 21 heures par semaine de tâches liées au PAMT."],["li","Évaluer l’apprentie sur du vrai travail et signer chaque compétence maîtrisée."],["li","Aviser l’agent si le jumelage change. L’inscription du salon vaut cinq ans."],
    ["h2","Information"],["p","Québec.ca : cherchez « Former des apprentis »."],...(S.name?[["p",["Candidate : "+S.name,S.cv.phone,S.cv.mail].filter(Boolean).join("  •  ")]]:[])],
  consent:()=>[["h1","Autorisation de photos"],["sub","Photos de coiffure"],["gap"],["p",`J’autorise ${S.name||"_______________________________"} à prendre des photos de ma coiffure et à les utiliser seulement pour les usages que je coche :`],["gap"],
    ["box","Portfolio montré en personne à des employeurs"],["box","Portfolio en ligne accessible par un lien"],["box","Page Instagram ou autre réseau social : ____________________"],["box","Site ou page du salon : ____________________"],["gap"],
    ["p","Mon visage :"],["box","peut être visible"],["box","ne doit pas être visible"],["gap"],
    ["p","Je suis libre d’accepter ou de refuser chaque usage. Je peux retirer mon accord en tout temps, en écrivant à la personne nommée ci-dessus. Cette personne retirera alors les photos des pages qu’elle contrôle. Les copies faites par d’autres pourraient rester en ligne."],["gap"],
    ["line","Pour retirer mon accord, écrire à"],["line","Nom"],["line","Téléphone ou courriel"],["line","Signature"],["line","Date"],["line","Parent ou tuteur : obligatoire avant 14 ans, recommandé avant 18 ans (nom et signature)"]],
  client:()=>[["h1","Fiche cliente"],["sub","Confidentiel : seulement le nécessaire, rangé à l’abri"],["line","Nom et téléphone"],["h2","Avant de commencer"],["line","Allergies, peau ou cuir chevelu sensible"],["line","Médicaments ou grossesse, si elle veut le dire et si c’est utile au service"],["line","Passé chimique : couleur maison, henné, défrisant, kératine (dates)"],["line","Test d’allergie : produit, date, heure, résultat"],["line","Test sur mèche : produit, minutes, résultat"],
    ["h2","Cheveux"],["line","Hauteur naturelle, % de blancs, texture, densité"],["line","Porosité, élasticité, état du cuir chevelu"],["h2","Service"],["line","Demande et prix convenu"],["line","Formule : marque, teinte, grammes, volume, ratio"],["line","Minutes de pose et résultat"],["line","Conseils maison, prochain rendez-vous"]]
};
const DOC_NAMES={cv:"CV",letter:"Lettre",pitch:"PAMT-resume-pour-le-salon",consent:"Autorisation-photos",client:"Fiche-cliente"};
// Helvetica widths for characters 32 to 126, in thousandths
const HELV="278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584".split(" ").map(Number);
// shortcut: built-in PDF fonts cover Latin text only, other alphabets are dropped (makeDoc stops if the name is); embed a font if she ever needs them
const WIN={"’":146,"‘":145,"“":147,"”":148,"–":150,"—":151,"•":149,"œ":156,"Œ":140,"…":133,"€":128,"Š":138,"š":154,"Ž":142,"ž":158,"Ÿ":159,"‐":45,"‑":45};
const toWin=s=>[...String(s).normalize("NFC").replace(/\s/g," ").replace(/Ł/g,"L").replace(/ł/g,"l")].map(ch=>{const code=c=>WIN[c]||c.codePointAt(0),n=code(ch)<256?code(ch):code(ch.normalize("NFD")[0]);return n<256&&n>31?String.fromCharCode(n):""}).join("");
const widthOf=(s,size,bold)=>[...s].reduce((w,ch)=>{const b=ch.normalize("NFD").charCodeAt(0);return w+(HELV[b-32]||556)},0)*size/1000*(bold?1.08:1);
const PDF_STYLE={h1:[24,1,6],h2:[12.5,1,4],sub:[10.5,0,3],b:[11,1,3],p:[11,0,5],li:[11,0,3],box:[11,0,6],line:[10,0,13]};
function makePdf(lines){
  const W=612,H=792,X=56,R=W-X,pages=[[]];let y=H-60,out=pages[0];
  const put=(s,x,yy,size,bold,col)=>out.push(`BT /F${bold?2:1} ${size} Tf ${col} rg ${x} ${yy.toFixed(1)} Td (${s.replace(/[\\()]/g,"\\$&")}) Tj ET`);
  const need=h=>{if(y-h<48){pages.push(out=[]);y=H-60}};
  for(const [st,raw=""] of lines){
    if(st==="gap"){y-=9;continue}
    const [size,bold,after]=PDF_STYLE[st],lead=size*1.34,x=X+(st==="li"?12:st==="box"?18:0),rows=[""];
    for(let w of toWin(raw).split(/\s+/)){
      while(widthOf(w,size,bold)>R-x){let n=w.length;while(widthOf(w.slice(0,n),size,bold)>R-x)n--;if(rows[rows.length-1])rows.push("");rows[rows.length-1]=w.slice(0,n);rows.push("");w=w.slice(n)} // a long link
      const cur=rows[rows.length-1],next=cur?cur+" "+w:w;widthOf(next,size,bold)>R-x?rows.push(w):rows[rows.length-1]=next;
    }
    need(rows.length*lead+(st==="h2"?40:st==="line"?14:0));
    if(st==="h2")y-=8;
    rows.forEach((r,i)=>{
      y-=lead;
      if(!i&&st==="li")put("\x95",X,y,size,0,"0.72 0.15 0.37");
      if(!i&&st==="box")out.push(`0.3 0.2 0.35 RG 1 w ${X} ${(y-1).toFixed(1)} 10 10 re S`);
      put(r,x,y,size,bold,st==="h1"||st==="h2"?"0.72 0.15 0.37":st==="sub"?"0.35 0.3 0.38":"0.13 0.09 0.16");
    });
    if(st==="h2")out.push(`0.9 0.75 0.82 RG 0.8 w ${X} ${(y-4).toFixed(1)} m ${R} ${(y-4).toFixed(1)} l S`);
    if(st==="line"){y-=15;out.push(`0.6 0.55 0.62 RG 0.7 w ${X} ${y.toFixed(1)} m ${R} ${y.toFixed(1)} l S`);y+=5}
    y-=after;
  }
  const obj=["<</Type/Catalog/Pages 2 0 R>>",`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_,i)=>`${5+i*2} 0 R`).join(" ")}]>>`,
    ...["Helvetica","Helvetica-Bold"].map(f=>`<</Type/Font/Subtype/Type1/BaseFont/${f}/Encoding/WinAnsiEncoding>>`),
    ...pages.flatMap((p,i)=>{const s=p.join("\n");return[`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${6+i*2} 0 R>>`,`<</Length ${s.length}>>stream\n${s}\nendstream`]})];
  let pdf="%PDF-1.4\n";const at=obj.map((o,i)=>{const n=pdf.length;pdf+=`${i+1} 0 obj\n${o}\nendobj\n`;return n}),xref=pdf.length;
  return pdf+`xref\n0 ${obj.length+1}\n0000000000 65535 f \n${at.map(n=>String(n).padStart(10,"0")+" 00000 n \n").join("")}trailer<</Size ${obj.length+1}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`;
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
function makeDoc(k){
  if(k==="cv"||k==="letter"){
    const miss=[!S.name&&T("first and last name","prénom et nom"),!S.cv.phone&&!S.cv.mail&&T("phone or email","téléphone ou courriel"),k==="cv"&&!S.cv.can.length&&!S.cv.soft.length&&T("your skills","tes forces")].filter(Boolean);
    if(miss.length){toast(T("Still missing: ","Il manque : ")+miss.join(", "));return}
  }
  if([...toWin(S.name)].length<[...S.name.normalize("NFC")].length){toast(T("Write your name in Latin letters","Écris ton nom en lettres latines"));return}
  return saveFile(`${DOC_NAMES[k]}${["cv","letter"].includes(k)?"-"+(plain(S.name).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"salon30"):""}.pdf`,"application/pdf",makePdf(DOCS[k]()));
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
IV("Show me what you can do on this mannequin.","Montrez-moi ce que vous savez faire sur cette tête d’exercice.","“Of course. Which finish would you like? I’ll section first.”|“Now? I didn’t bring my tools.”|“I’m better on real people.”","« Bien sûr. Quel résultat voulez-vous ? Je sectionne d’abord. »|« Maintenant ? Je n’ai pas mes outils. »|« Je suis meilleure sur de vraies personnes. »","Always carry a comb and clips. Clean sections show training.","Aie toujours peigne et pinces. Des sections nettes montrent ta formation.")];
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
["Hours × rate, overtime after 40 h, then deductions. Vacation pay comes in one payment, at vacation time.","Heures × taux, heures supplémentaires après 40 h, puis retenues. L’indemnité de vacances est versée en une fois, au moment des vacances."],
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

/* ---------- views ---------- */
let jobTab="plan",draft={n:"",c:""}; // draft: a salon being typed, kept across re-renders
const tick=(k,n,a="tick")=>{const on=a==="leave"?leaving.has(k):!!S.ticks[k];return `<button class="chip ${on?"on":""}" data-a="${a}" data-v="${k}" aria-pressed="${on}">${on?"✅ ":""}${t(n)}</button>`};
const pick=(a,k,n,on)=>`<button class="chip ${on?"on":""}" data-a="${a}" data-v="${k}" aria-pressed="${on}">${n}</button>`;
const facts=l=>`<ul class="lines">${l.map(x=>`<li>${t(x)}</li>`).join("")}</ul>`;
const field=(k,n,max,type,v)=>`<label class="fld">${t(n)}<input data-cv="${k}" type="${type||"text"}" maxlength="${max}" value="${esc(v)}"></label>`;
const docBtn=(k,n)=>`<button class="btn small" data-a="doc" data-v="${k}">📄 ${n}</button>`;
function planView(){
  if(S.salons.length<5||!S.salons.some(s=>s.status===sFilter))sFilter="all"; // the filter bar is hidden then
  const n=QUESTS.filter((_,i)=>S.quests[i]).length;
  const quest=k=>{const [i,q]=QUESTS[k],lock=!S.ready&&NEEDS_READY.includes(k);return `<div class="qrow"><button class="card quest ${S.quests[k]?"ok":""}" data-a="quest" data-v="${k}" aria-pressed="${!!S.quests[k]}" ${lock?"disabled":""}><b>${lock?"🔒":S.quests[k]?"✅":i}</b>${t(q)}</button><button class="pill" data-a="help" data-v="${k}" aria-label="${T("Help with this","Aide pour ceci")} : ${t(q)}">→</button></div>`};
  const soon=QUESTS.map((_,k)=>k).filter(k=>!S.quests[k]).slice(0,3),sts=STS();
  const counts=STATUSES.map(k=>[k,S.salons.filter(s=>s.status===k).length]).filter(([,c])=>c>0);
  const list=(sFilter==="all"?S.salons:S.salons.filter(s=>s.status===sFilter)).slice().sort((a,b)=>followDue(b)-followDue(a));
  return `<div class="bar" role="img" aria-label="${n}/${QUESTS.length}"><i style="width:${n/QUESTS.length*100}%"></i></div>
  ${S.ready?"":`<p class="muted">🔒 ${T("Calling, offers and signing unlock after the PAMT briefing and exam.","Appel, offre et signature : après le survol et l’examen PAMT.")}</p>`}
  ${soon.map(quest).join("")}
  ${fold("quests",`${T("All steps","Toutes les étapes")} ${n}/${QUESTS.length}`,QUESTS.map((_,k)=>k).filter(k=>!soon.includes(k)).map(quest).join(""))}
  <h3 id="mine">${T("My salons","Mes salons")}</h3>
  ${S.salons.length>4?`<div class="filters">${[["all",`${T("All","Tous")} (${S.salons.length})`],...counts.map(([k,c])=>[k,`${sts[k]} (${c})`])].map(([k,l])=>`<button class="pill ${sFilter===k?"on":""}" data-a="sfilter" data-v="${k}">${l}</button>`).join("")}</div>`:""}
  ${list.map(salonCard).join("")}
  <form id="addSalon" class="card"><input name="n" value="${esc(draft.n)}" required maxlength="120" placeholder="${T("Salon name","Nom du salon")}" aria-label="${T("Salon name","Nom du salon")}"><input name="c" value="${esc(draft.c)}" maxlength="180" placeholder="${T("Phone or note","Téléphone ou note")}" aria-label="${T("Phone or note","Téléphone ou note")}"><button class="btn small">+ ${T("Add","Ajouter")}</button></form>`;
}
function kitView(){
  const c=S.cv;
  return fold("cv","📄 "+T("My CV","Mon CV"),`<p class="muted">${T("Comes out in French, one page. No photo, age or SIN.","Une page, en français. Sans photo, âge ni NAS.")}</p>
    ${field("name",["First and last name","Prénom et nom"],60,"text",S.name)}
    ${CV_FIELDS.map(([k,n,m,ty])=>field(k,n,m,ty,c[k])).join("")}
    <p class="grp-lbl">${T("Tick only what you’ve really done","Coche seulement ce que tu as vraiment fait")}</p><div class="chips">${CAN.map(([k,n])=>pick("cvpick","can:"+k,t(n),c.can.includes(k))).join("")}</div>
    <p class="grp-lbl">${T("From any job or from life","De tes emplois ou de la vie")}</p><div class="chips">${SOFT.map(([k,n])=>pick("cvpick","soft:"+k,t(n),c.soft.includes(k))).join("")}</div>
    ${c.jobs.map((j,i)=>fold("job"+i,`${T("Job","Emploi")} ${i+1}${j.t?" · "+esc(j.t):""}`,JOB_FIELDS.map(([k,n,m])=>field(`jobs.${i}.${k}`,n,m,"text",j[k])).join(""))).join("")}
    ${docBtn("cv",T("Make my CV","Créer mon CV"))}`,"card")
  +fold("letter","💌 "+T("Cover letter","Lettre de présentation"),`${field("salon",["Salon name","Nom du salon"],120,"text",c.salon)}${field("why",["What you like about it (in French)","Ce que tu aimes chez eux"],300,"text",c.why)}<p class="muted">${T("The rest is filled in from your CV.","Le reste vient de ton CV.")}</p>${docBtn("letter",T("Make the letter","Créer la lettre"))}`,"card")
  +fold("sheet","🤝 "+T("PAMT page for the owner","Page PAMT pour la patronne"),`<p class="muted">${T("Many owners don’t know the programme. This page explains it: who can mentor, the tax credit, how to start.","Bien des salons ne connaissent pas le programme. Cette page l’explique : qui peut former, le crédit d’impôt, comment commencer.")}</p>${docBtn("pitch",T("Get the page","Obtenir la page"))}`,"card")
  +fold("folio","📸 Portfolio "+SHOTS.filter((_,i)=>S.ticks["shot"+i]).length+"/"+SHOTS.length,`<div class="chips">${SHOTS.map((n,i)=>tick("shot"+i,n)).join("")}</div>${facts([["By a window, lights off: bulbs change the colour.","Près d’une fenêtre, lampes éteintes : les ampoules changent la couleur."],["Plain wall. Same spot, angle and light for before and after.","Mur uni. Même endroit, même angle, même lumière avant et après."],["Wipe the lens, tap the hair to focus, take ten, keep one.","Essuie l’objectif, touche les cheveux pour la mise au point, prends-en dix, gardes-en une."],["Three strong photos first. The last one should be strong too.","Tes trois meilleures d’abord. Et finis en force."]])}${docBtn("consent",T("Photo consent form","Autorisation de photos"))}`,"card")
  +fold("msg","💬 "+T("What to write and say","Quoi écrire et dire"),SCRIPTS.map(([h],i)=>fold("sc"+i,t(h),`<p id="sc${i}">${esc(say(i))}</p><button class="btn small" data-a="copy" data-v="sc${i}">📋 ${T("Copy","Copier")}</button>${i===7?` <a class="btn small ghost" href="tel:4505628533">📞 Lachute 450 562-8533</a>`:""}`)).join(""),"card")
  +fold("file","📋 "+T("Client file to print","Fiche cliente à imprimer"),`<p class="muted">${T("Allergies, patch test, chemical history, formula. Use it on friends now.","Allergies, test, passé chimique, formule. Utilise-la déjà avec tes amies.")}</p>${docBtn("client",T("Get the file","Obtenir la fiche"))}`,"card");
}
function meetView(){
  const w=WEAR[vibe],v=VISITS.find(x=>x[0]===visit),can=picked(S.cv.can,CAN).slice(0,2).map(low),soft=picked(S.cv.soft,SOFT).slice(0,2).map(low);
  return `<button class="btn wide" data-a="interview">🎤 ${T("Practise an interview","Pratiquer une entrevue")}</button>
  <div class="card" id="look"><div class="chips">${VIBES.map(([k,i,n])=>pick("vibe",k,i+" "+t(n),vibe===k)).join("")}</div><div class="chips" style="margin-top:8px">${VISITS.map(([k,n])=>pick("visit",k,t(n),visit===k)).join("")}</div>
  ${[["👗",w[0]],["💇",w[1]],["👜",v[2]]].map(([i,x])=>`<p class="picrow"><b>${i}</b>${t(x)}</p>`).join("")}<p class="muted">${T("Seen their team’s photos? Copy their style, one notch neater.","Tu as vu leur équipe en photo ? Suis leur style, un cran plus soigné.")}</p></div>
  <h3>${T("Before you leave home","Avant de partir")} ${leaving.size}/${LEAVE.length}</h3><div class="chips">${LEAVE.map((n,i)=>tick(String(i),n,"leave")).join("")}</div>
  ${fold("intro","🎤 "+T("My 20-second intro","Ma présentation de 20 secondes"),`<p id="intro">Bonjour ! Je m’appelle ${esc(S.name||"[prénom]")}. J’apprends la coiffure tous les jours${can.length?`, et je suis déjà à l’aise avec ceci : ${esc(listFr(can))}`:""}. ${soft.length?`J’apporte aussi : ${esc(listFr(soft))}. `:""}Je cherche un salon où apprendre et rester, avec le PAMT.</p><p class="muted">${T("Say it out loud five times. Film one: check your eyes, smile, hands.","Dis-la cinq fois à voix haute. Filme-toi : regard, sourire, mains.")}</p><button class="btn small" data-a="copy" data-v="intro">📋 ${T("Copy","Copier")}</button>`,"card")}
  ${fold("body","🙂 "+T("In the room","Sur place"),facts([["Greet everyone, front desk first. They report what they saw.","Salue tout le monde, l’accueil d’abord. On racontera ce qu’on a vu."],["Say vous until invited otherwise.","Dis « vous » jusqu’à ce qu’on t’invite à dire tu."],["Smile, shoulders down, hands visible, short answers.","Souris, épaules basses, mains visibles, réponses courtes."],["Show three photos, and say what you did in each.","Montre trois photos, et dis ce que tu as fait sur chacune."],["Don’t know? “I haven’t done that yet. I’d love to learn it.”","Tu ne sais pas ? « Je ne l’ai pas encore fait. J’aimerais l’apprendre. »"]]),"card")}
  <div class="tiles" style="margin-top:12px">${["look","trial","hired"].map(id=>`<button data-a="lesson" data-v="${id}"><b>${LESSON_MAP[id].l.icon}</b>${title(id)}</button>`).join("")}</div>`;
}
const papersView=()=>PAPERS.map(([k,i,n,l,u])=>fold(k,i+" "+t(n),facts(l)+(u?`<a class="btn small ghost" href="${u}" data-ext>${T("Official page","Page officielle")} ↗</a>`:""),"card")).join("")
  +fold("links","🔗 "+T("Official links","Liens officiels"),LINKS.map(([n,u])=>`<a class="link" style="text-align:left;margin:0" href="${u}" data-ext>${t(n)} ↗</a>`).join(""),"card");
const WAGE_UNTIL=Date.UTC(2027,4,1,4); // the rate in the lessons changes each May 1
function jobView(){
  const tabs=[["plan","📍",T("Plan","Plan")],["kit","📄",T("My kit","Ma trousse")],["meet","🤝",T("Meet","Rencontre")],["papers","🧾",T("Papers","Papiers")]];
  return `<div class="subtabs">${tabs.map(([k,i,n])=>`<button data-a="jtab" data-v="${k}" class="${jobTab===k?"on":""}" aria-pressed="${jobTab===k}">${i}${n}</button>`).join("")}</div>
  ${Date.now()>WAGE_UNTIL?`<a class="card link" href="https://www.cnesst.gouv.qc.ca/fr/conditions-travail/salaire-paye/salaire/salaire-minimum" data-ext>💵 ${T("Minimum wage goes up each May 1. Check today’s rate ↗","Le salaire minimum change chaque 1er mai. Vérifie le taux actuel ↗")}</a>`:""}
  ${{plan:planView,kit:kitView,meet:meetView,papers:papersView}[jobTab]()}`;
}
// her real booklet: a skill counts once its three signatures are in
const bookletFold=()=>{const hrs=S.pamtHours||0,n=SKILLS.slice(0,8).filter((_,i)=>S.ticks["sig"+i]).length;return fold("hours",`📗 ${T("My PAMT booklet","Mon carnet PAMT")} · ${n}/8`,`<div class="card"><small class="muted">${T("Tick a skill once all three signatures are in. The required eight give you the CQP.","Coche une compétence quand les trois signatures y sont. Les huit obligatoires donnent le CQP.")}</small><div class="chips" style="margin:10px 0">${SKILLS.map((k,i)=>tick("sig"+i,i>7?[k[1][0]+" (optional)",k[1][1]+" (facultative)"]:k[1])).join("")}</div>
  <strong>${hrs} h</strong> <small class="muted">${T("No set total. At least 21 h a week.","Aucun total fixe. Au moins 21 h par semaine.")}</small><div class="hrs-btns">${[1,4,8].map(n=>`<button class="pill" data-a="addhrs" data-v="${n}">+${n} h</button>`).join("")}${hrs>0?`<button class="pill" data-a="addhrs" data-v="-1">−1 h</button>`:""}</div></div>`)};
Object.assign(globalThis.JOB_ACT={},{
  jtab:v=>{jobTab=v;scrollTo(0,0)},
  help:v=>{const [p,f]=QUEST_HELP[v];jobTab=p;opened.add(f);render();($(`[data-fold="${f}"]`)||$("#"+f))?.scrollIntoView({block:"start"})},
  interview,
  doc:makeDoc,
  tick:v=>{S.ticks[v]?delete S.ticks[v]:S.ticks[v]=true;save();beep("tap")},
  leave:v=>{leaving.has(v)?leaving.delete(v):leaving.add(v);beep("tap")},
  vibe:v=>{vibe=v},visit:v=>{visit=v},
  cvpick:v=>{const [l,k]=v.split(":"),a=S.cv[l];a.includes(k)?a.splice(a.indexOf(k),1):a.push(k);save();beep("tap")},
  sok:v=>{const [id,k]=v.split(":"),s=S.salons.find(x=>x.id===+id);if(!s)return;s.ok.includes(k)?s.ok.splice(s.ok.indexOf(k),1):s.ok.push(k);save();beep("tap")},
  sdone:v=>{const s=S.salons.find(x=>x.id===+v);if(s){s.at=Date.now();save();beep("good")}},
  msg:v=>{const [id,i]=v.split(":"),s=S.salons.find(x=>x.id===+id);copy(say(+i,s?.name))}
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
    add("🧮",`${n?`${g-n} g shade + ${n} g natural (N)`:`${g} g shade`} + ${g*ratio} g developer = ${g+g*ratio} g.`,`${n?`${g-n} g de teinte + ${n} g de naturel (N)`:`${g} g de teinte`} + ${g*ratio} g de révélateur = ${g+g*ratio} g.`);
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
