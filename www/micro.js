/* Microneedling side module: Quebec license checker, interactive depth guide, bite-sized lessons & verification scripts.
 * Standalone side track — never blocks or alters PAMT progress. Loaded before app.js. */
const MICRO_ROLES=[
  ["esth","🧴",["Esthetician / beginner","Esthéticienne / débutante"]],
  ["nurse","🩺",["Nurse (OIIQ / OIIAQ)","Infirmière (OIIQ / OIIAQ)"]],
  ["md","⚕️",["Physician (CMQ)","Médecin (CMQ)"]],
  ["owner","🏢",["Clinic / salon owner","Propriétaire de salon"]]
];
const MICRO_ACTS=[
  ["cos","✨",["Cosmetic 0.25–0.5 mm","Esthétique 0,25–0,5 mm"]],
  ["mid","🔬",["Moderate 0.5–1.0 mm","Modéré 0,5–1,0 mm"]],
  ["med","🚨",["Deep 1.5 mm+ / PRP / RF / Rx","Profond 1,5 mm+ / PRP / RF / Rx"]]
];
const MICRO_SETUPS=[
  ["emp","💼",["Employee","Employée"]],
  ["solo","🪑",["Self-employed / room","Autonome / local"]],
  ["home","🏠",["Home studio","Studio maison"]]
];

// Each check returns "stop" | "req" | "rec" | null depending on the user's answers.
const MICRO_CHECKS=[
  {id:"order",icon:"⚖️",t:["Written scope confirmation from the professional order","Confirmation écrite du champ d’exercice (ordre)"],
    who:["CMQ / OIIQ / OIIAQ (not the seller)","CMQ / OIIQ / OIIAQ (pas le vendeur)"],
    why:["“Medical aesthetics” is marketing, not a legal category in Quebec. Deep needling, PRP, injectables or prescription numbing can be reserved acts.","« Médico-esthétique » est un terme marketing, pas légal. Profondeur médicale, PRP, injections ou anesthésiant prescrit peuvent être des actes réservés."],
    url:"https://www.cmq.org/en/pratiquer-la-m%C3%A9decine/informations-clinique/medecine-esthetique-2",
    when:m=>m.act==="med"?"stop":m.role==="nurse"||m.role==="owner"||m.act==="mid"&&m.role==="esth"?"req":null},
  {id:"staff",icon:"👩‍⚕️",t:["Qualified licensed practitioner for every reserved act","Professionnelle qualifiée pour chaque acte réservé"],
    who:["Owner / employer responsibility","Responsabilité du propriétaire"],
    why:["Anyone may own a clinic, but a paper “medical director” contract cannot replace legal authority for the act actually performed.","N’importe qui peut posséder une clinique, mais un contrat de « directeur médical » sur papier ne remplace pas l’autorisation légale de l’acte."],
    url:"https://www.cmq.org/en/pratiquer-la-m%C3%A9decine/r%C3%A8glements-et-obligations/reglements",
    when:m=>m.role==="owner"||m.act==="med"?"req":null},
  {id:"mdall",icon:"📋",t:["Active Health Canada MDALL licence (pen + cartridges)","Homologation active Santé Canada MDALL (stylo + cartouches)"],
    who:["Health Canada MDALL database","Base MDALL de Santé Canada"],
    why:["Class II, III or IV medical devices cannot legally be sold or imported in Canada without an active MDL. Check the exact device & cartridge — licences can lapse.","Les instruments médicaux de classe II, III ou IV exigent une homologation active au Canada. Vérifie l’appareil et les cartouches — une licence peut expirer."],
    url:"https://health-products.canada.ca/mdall-limh/",
    when:m=>m.own||m.act!=="cos"||m.role==="owner"?"req":"rec"},
  {id:"train",icon:"🎓",t:["Hands-on certification (proves skill, NOT a legal permit)","Formation pratique certifiée (prouve la technique, PAS un permis)"],
    who:["Recognized training school / insurer requirements","École reconnue / exigences de l’assureur"],
    why:["Quebec has no mandatory esthetician licence. Insurers commonly require documented hands-on microneedling training and bloodborne-pathogen hygiene.","Le Québec n’a pas de permis provincial d’esthéticienne. Les assureurs exigent souvent une formation pratique et l’hygiène liée aux risques sanguins."],
    url:"https://www.quebec.ca/en/employment/learn-trade-occupation/exploring-trades-occupations/63211.005-estheticians",
    when:m=>m.role==="owner"?"rec":"req"},
  {id:"ins",icon:"🛡️",t:["Liability insurance explicitly naming microneedling","Assurance responsabilité nommant le micro-aiguillage"],
    who:["Commercial insurance broker","Courtier en assurance entreprise"],
    why:["Standard salon or home policies often exclude needles, skin penetration, or specific devices. Get written confirmation of covered depth and device.","Les polices standard excluent souvent les aiguilles ou certains appareils. Obtiens une confirmation écrite pour la profondeur et l’appareil."],
    url:"https://lautorite.qc.ca/en/general-public",
    when:m=>m.setup==="emp"?"rec":"req"},
  {id:"sharps",icon:"🩸",t:["Single-use sterile cartridges, DIN disinfectant & sharps box","Cartouches stériles à usage unique, DIN et contenant pour objets pointus"],
    who:["Canadian Biosafety / Public Health hygiene practices","Biosécurité Canada / hygiène santé publique"],
    why:["Never reuse cartridges. Dispose immediately in a puncture-resistant sharps container and use a Health Canada DIN surface disinfectant for the full label time.","Ne réutilise jamais une cartouche. Jette-la aussitôt dans un contenant rigide pour objets pointus et désinfecte avec un produit DIN (temps complet)."],
    url:"https://www.canada.ca/en/public-health/services/canadian-biosafety-standards-guidelines/handbook-second-edition/chapter-16-20.html",
    when:()=>"req"},
  {id:"law25",icon:"📝",t:["Written health intake, consent & separate photo consent (Law 25)","Bilan santé, consentement écrit et accord photo séparé (Loi 25)"],
    who:["Commission d’accès à l’information (CAI)","Commission d’accès à l’information (CAI)"],
    why:["Screen contraindications (infection, cold sores, keloids, blood thinners, recent isotretinoin, pregnancy). Keep file consent separate from marketing/social photos.","Vérifie les contre-indications (infection, feux sauvages, chéloïdes, anticoagulants, isotrétinoïne récente, grossesse). Sépare le dossier de la photo Instagram."],
    url:"https://www.cai.gouv.qc.ca/",
    when:()=>"req"},
  {id:"req",icon:"🏢",t:["Business registration — NEQ (REQ)","Immatriculation d’entreprise — NEQ (REQ)"],
    who:["Registraire des entreprises du Québec","Registraire des entreprises du Québec"],
    why:["Required if operating under a business name other than your exact legal name, or if you incorporate.","Obligatoire si tu exerces sous un nom autre que ton nom légal exact, ou si tu crées une société."],
    url:"https://www.registreentreprises.gouv.qc.ca/",
    when:m=>m.setup==="emp"&&m.role!=="owner"?null:"req"},
  {id:"tax",icon:"🧾",t:["GST / QST registration once revenue passes $30,000","Inscription TPS / TVQ au-delà de 30 000 $"],
    who:["Revenu Québec (4 rolling quarters)","Revenu Québec (4 trimestres consécutifs)"],
    why:["Aesthetic services are generally taxable supplies. Declare all income and tips; register once sales pass $30,000 in a quarter, or over four quarters.","Les services esthétiques sont généralement taxables. Déclare tout revenu et inscris-toi dès que tes ventes dépassent 30 000 $ en un trimestre, ou sur quatre."],
    url:"https://www.revenuquebec.ca/en/",
    when:m=>m.setup==="emp"&&m.role!=="owner"?null:"rec"},
  {id:"zoning",icon:"📍",t:["Municipal zoning & occupancy permit for the exact address","Zonage municipal et permis d’occupation pour l’adresse"],
    who:["Your city / borough permit desk","Service d’urbanisme de ta ville / arrondissement"],
    why:["Rules vary sharply by city and home-business rules often restrict client traffic or skin-penetration services. Verify BEFORE signing a lease.","Les règles varient selon la ville et limitent souvent les services à domicile ou l’achalandage. Vérifie AVANT de signer un bail."],
    url:"https://www.quebec.ca/en/businesses-and-self-employed-workers",
    when:m=>m.setup==="home"||m.setup==="solo"||m.role==="owner"?"req":null},
  {id:"cnesst",icon:"⛑️",t:["CNESST workplace safety, first aid kit & French signage (OQLF)","Sécurité CNESST, trousse de secours et affichage français (OQLF)"],
    who:["CNESST & Office québécois de la langue française","CNESST et Office québécois de la langue française"],
    why:["Workplaces with employees must maintain CNESST safety compliance and first aid equipment. Businesses in Quebec also have French-language obligations.","Les milieux avec employés doivent respecter la CNESST et avoir une trousse de secours. Les entreprises du Québec ont aussi des obligations OQLF."],
    url:"https://www.cnesst.gouv.qc.ca/en",
    when:m=>m.role==="owner"?"req":m.setup==="emp"?"rec":null}
];

function microVerdict(m){
  const items=MICRO_CHECKS.map(c=>({...c,level:c.when(m)})).filter(c=>c.level);
  const req=items.filter(c=>c.level==="req"||c.level==="stop"),rec=items.filter(c=>c.level==="rec");
  if(m.act==="med"&&m.role==="esth"){
    return{tone:"stop",icon:"🛑",
      head:["Stop: reserved-act risk in Quebec","Stop : risque d’acte réservé au Québec"],
      body:["Injections are for doctors and nurses; ask the order about PRP and prescription numbing. Quebec sets no official depth. Protégez-Vous (June 2026) gives 0.5 mm as the recommended maximum in esthetic clinics. Get your insurer’s limit in writing.","Les injections reviennent aux médecins et infirmières ; demande à l’ordre pour le PRP et les anesthésiants prescrits. Le Québec ne fixe aucune profondeur officielle. Protégez-Vous (juin 2026) donne 0,5 mm comme maximum recommandé en clinique d’esthétique. Demande ta limite par écrit."],
      req,rec};
  }
  if(m.act==="mid"&&m.role==="esth"){
    return{tone:"warn",icon:"⚠️",
      head:["No provincial licence — verify scope & device","Aucun permis provincial — vérifie la portée et l’appareil"],
      body:["Estheticians aren’t a regulated order in Quebec, so legality turns on the exact act, device (MDALL), insurance and hygiene. Get written scope & insurer confirmation first.","Les esthéticiennes ne forment pas un ordre au Québec : tout dépend de l’acte exact, de l’appareil (MDALL), de l’assurance et de l’hygiène. Confirme par écrit avant."],
      req,rec};
  }
  if(m.role==="nurse"||m.act==="med"&&m.role==="md"){
    return{tone:"warn",icon:"⚕️",
      head:["Governed by your professional order","Encadré par ton ordre professionnel"],
      body:["A nurse’s esthetic treatment needs an individual prescription and a detailed plan (CMQ-OIIQ notice, 2024). Follow CMQ / OIIQ / OIIAQ guidelines & physician reachability rules (where applicable), Health Canada MDALL device checks and strict sterility.","Le soin esthétique d’une infirmière exige une ordonnance individuelle et un plan détaillé (avis CMQ-OIIQ, 2024). Suis les guides du CMQ / OIIQ / OIIAQ, les règles et de disponibilité médicale, l’homologation MDALL et une asepsie stricte."],
      req,rec};
  }
  return{tone:"ok",icon:"✅",
    head:["No single licence — follow this checklist","Pas de permis unique — suis cette liste"],
    body:["Quebec has no standalone microneedling licence for cosmetic superficial care. You still need sterile single-use gear, Law 25 consent, active device checks and business compliance.","Le Québec n’a pas de permis unique de micro-aiguillage cosmétique superficiel. Il faut quand même matériel stérile, consentement Loi 25, appareil vérifié et conformité d’affaires."],
    req,rec};
}

const MICRO_DEPTHS=[
  {mm:0.25,label:"0.25 mm",layer:["Stratum corneum","Couche cornée"],use:["Glow & gentle serum absorption","Éclat et absorption douce"],gap:["See device manual","Voir le manuel"],down:["Minimal (few hours)","Minime (quelques heures)"],flag:"ok",note:["Superficial cosmetic range. Still use sterile single-use tips on clients.","Zone cosmétique superficielle. Embouts stériles à usage unique quand même."],y:42},
  {mm:0.5,label:"0.5 mm",layer:["Epidermis / upper papillary dermis","Épiderme / derme papillaire sup."],use:["Fine lines, tone & texture","Ridules, teint et texture"],gap:["3+ weeks","3 sem. et plus"],down:["Redness 24–48 h","Rougeur 24–48 h"],flag:"ok",note:["Verify your insurer’s depth limit and the device in MDALL.","Vérifie le plafond de ton assurance et l’appareil dans MDALL."],y:72},
  {mm:1.0,label:"1.0 mm",layer:["Papillary dermis","Derme papillaire"],use:["Acne texture & deeper lines","Texture d’acné et ridules"],gap:["About 4 weeks","Environ 4 sem."],down:["Redness 2–3 days","Rougeur 2–3 jours"],flag:"warn",note:["Past the 0.5 mm recommended in esthetic clinics (Protégez-Vous, June 2026). Higher bleeding and infection risk.","Au-delà du 0,5 mm recommandé en clinique d’esthétique (Protégez-Vous, juin 2026). Plus de risque de saignement et d’infection."],y:106},
  {mm:1.5,label:"1.5 mm",layer:["Mid-reticular dermis","Derme réticulaire moyen"],use:["Deep scars & stretch marks","Cicatrices profondes et vergetures"],gap:["About 4 weeks","Environ 4 sem."],down:["3–5 days + numbing","3–5 jours + anesthésiant"],flag:"stop",note:["Three times the 0.5 mm Protégez-Vous gives as the recommended maximum in esthetic clinics. Leave it to a medical clinic.","Trois fois le 0,5 mm que Protégez-Vous donne comme maximum recommandé en clinique d’esthétique. Laisse ça à une clinique médicale."],y:138},
  {mm:2.0,label:"2.0+ mm",layer:["Deep reticular dermis","Derme réticulaire profond"],use:["Severe scarring (medical)","Cicatrices sévères (médical)"],gap:["Clinic decides","La clinique décide"],down:["5–7+ days","5–7+ jours"],flag:"stop",note:["Far past what’s recommended outside a medical clinic.","Bien au-delà de ce qui est recommandé hors d’une clinique médicale."],y:166}
];

function skinSvg(idx){
  const d=MICRO_DEPTHS[idx],col=d.flag==="ok"?"#34d399":d.flag==="warn"?"#fbbf24":"#fb7185";
  return `<svg viewBox="0 0 320 198" class="skin-svg" role="img" aria-label="${d.label}">
    <rect x="0" y="28" width="320" height="22" fill="#f5d0b5"/>
    <rect x="0" y="50" width="320" height="36" fill="#eab594"/>
    <rect x="0" y="86" width="320" height="46" fill="#d98a7c"/>
    <rect x="0" y="132" width="320" height="66" fill="#b85b66"/>
    <g stroke="#0002" stroke-width="1" stroke-dasharray="4 4"><line x1="0" y1="50" x2="320" y2="50"/><line x1="0" y1="86" x2="320" y2="86"/><line x1="0" y1="132" x2="320" y2="132"/></g>
    <g font-size="10.5" font-weight="800" fill="#2a1330">
      <text x="10" y="43">${T("Stratum corneum","Couche cornée")}</text>
      <text x="10" y="72">${T("Epidermis","Épiderme")}</text>
      <text x="10" y="113">${T("Papillary dermis","Derme papillaire")}</text>
      <text x="10" y="160" fill="#fff">${T("Reticular dermis","Derme réticulaire")}</text>
    </g>
    <rect x="208" y="0" width="44" height="22" rx="6" fill="#ee5c93" stroke="#fff" stroke-width="2"/>
    <rect x="218" y="22" width="24" height="8" rx="2" fill="#e2e8f0"/>
    <g stroke="${col}" stroke-width="3" stroke-linecap="round">
      ${[222,226,230,234,238].map(x=>`<line x1="${x}" y1="30" x2="${x}" y2="${d.y}"/>`).join("")}
    </g>
    <line x1="196" y1="${d.y}" x2="296" y2="${d.y}" stroke="${col}" stroke-width="2" stroke-dasharray="3 3"/>
    <rect x="258" y="${d.y-12}" width="56" height="22" rx="11" fill="${col}"/>
    <text x="286" y="${d.y+3}" text-anchor="middle" font-size="11" font-weight="900" fill="#160d29">${d.label}</text>
  </svg>`;
}

const MICRO_LESSONS=[
  {id:"m_scope",icon:"⚖️",t:["Quebec rules & scope","Règles et portée au Québec"],cards:[
    c("❓",["No single licence","Pas de permis unique"],["Estheticians are not a regulated order in Quebec. That does NOT mean anything goes.","Les esthéticiennes n’ont pas d’ordre au Québec. Ça ne veut PAS dire que tout est permis."],["Regulation focuses on the act itself: depth, energy, substances introduced and who performs it.","La réglementation vise l’acte exact : profondeur, énergie, substances et personne qui l’exécute."]),
    c("📜",["Certificate ≠ permit","Certificat ≠ permis"],["A training certificate proves you studied a technique — it never grants legal authority for reserved acts.","Un certificat prouve que tu as suivi une formation — il ne donne jamais le droit de faire un acte réservé."],["Injectables, PRP, or prescription numbing cross into reserved medical/nursing scope (CMQ / OIIQ).","Injections, PRP ou anesthésiant prescrit relèvent d’actes réservés (CMQ / OIIQ)."]),
    c("✉️",["Who to ask","À qui demander"],["Never rely on a device seller’s promise. Ask your insurer, municipality, and the relevant professional order in writing.","Ne te fie jamais à la promesse d’un vendeur. Demande par écrit à ton assureur, ta ville et l’ordre visé."])],
   games:[
    tf(["A weekend microneedling certificate legally lets you inject PRP in Quebec.","Un certificat de fin de semaine te permet d’injecter du PRP au Québec."],false,["PRP injections are reserved acts.","Les injections de PRP sont des actes réservés."]),
    mc(["What decides if a service needs a licensed medical pro in Quebec?","Qu’est-ce qui décide si un soin exige un pro de la santé au Québec ?"],[["The exact act, depth and substances used","L’acte exact, la profondeur et les substances"],["Calling it “facial glow” instead of “medical”","L’appeler « éclat facial » au lieu de « médical »"],["What the seller’s Instagram says","Ce que dit l’Instagram du vendeur"]],["Marketing labels never change the law.","Un nom marketing ne change jamais la loi."]),
    tf(["“Medical aesthetics” is a protected legal category in Quebec.","« Médico-esthétique » est une catégorie légale protégée au Québec."],false,["It is a marketing label, not a legal class.","C’est une étiquette marketing, pas juridique."])]},
  {id:"m_device",icon:"📋",t:["Devices & sterility","Appareils et stérilité"],cards:[
    c("🇨🇦",["Health Canada MDALL","MDALL de Santé Canada"],["Class II, III and IV medical devices must have an ACTIVE Medical Device Licence in MDALL to be sold or imported in Canada.","Les instruments de classe II, III et IV doivent avoir une homologation ACTIVE dans MDALL pour être vendus ou importés au Canada."],["Look it up yourself: Health Canada warned that popular Dr. Pen devices were not licensed.","Vérifie toi-même : Santé Canada a averti que les populaires Dr. Pen n’étaient pas homologués."]),
    c("🔁",["Always single-use","Toujours à usage unique"],["Needle cartridges are strictly single-use and sterile. Never soak, wipe, or reuse a cartridge on another client — or even on the same client later.","Les cartouches d’aiguilles sont stériles et à usage unique. Ne réutilise jamais une cartouche, même sur la même cliente."]),
    c("🩸",["Sharps & surfaces","Objets pointus et surfaces"],["Drop used cartridges straight into a puncture-resistant sharps container.","Dépose les cartouches usagées directement dans un contenant rigide pour objets pointus."],["Use a Health Canada DIN-registered surface disinfectant for the FULL contact time on the label.","Désinfecte les surfaces avec un produit DIN de Santé Canada pendant TOUT le temps indiqué."])],
   games:[
    mc(["A cartridge is used on one client. What next?","Une cartouche a servi une fois. Ensuite ?"],[["Straight into a puncture-resistant sharps box","Directement dans un contenant à objets pointus"],["Soak in alcohol and reuse next week","Tremper dans l’alcool et réutiliser"],["Wrap in tissue and bin it","Envelopper dans un mouchoir et jeter"]],["Single-use only + sharps container.","Usage unique + contenant rigide."]),
    tf(["If a device is licensed on MDALL, anyone may legally operate it.","Si un appareil est dans MDALL, n’importe qui peut l’utiliser."],false,["Device licensing ≠ permission to perform the act.","Homologation d’appareil ≠ droit de pratiquer l’acte."]),
    order(["Safe room reset order:","Ordre sécuritaire de remise en état :"],[["Cartridge into sharps box","Cartouche au contenant à pointus"],["Clean the surface, gloves still on","Nettoyer la surface, gants encore mis"],["Disinfect (DIN) full label time","Désinfecter (DIN) temps complet"],["Remove gloves & wash hands","Retirer les gants et laver les mains"]])]},
  {id:"m_screen",icon:"📝",t:["Screening & consent","Dépistage et consentement"],cards:[
    c("🛑",["When to pause or refuse","Quand reporter ou refuser"],["Active acne cysts, cold sores (herpes), open wounds, sunburn, infection, eczema/psoriasis flare.","Acné kystique active, feu sauvage, plaie ouverte, coup de soleil, infection, poussée d’eczéma/psoriasis."],["History of keloid scars, blood thinners, uncontrolled diabetes, recent isotretinoin, or pregnancy (consult MD).","Antécédents de chéloïdes, anticoagulants, diabète non contrôlé, isotrétinoïne récente ou grossesse (voir médecin)."]),
    c("🔒",["Law 25 privacy","Loi 25 et vie privée"],["Health intake forms collect personal info — store them securely and only ask what you need.","Les bilans santé recueillent des données personnelles — garde-les en sécurité et ne demande que l’essentiel."],["Get SEPARATE, clear consent (writing proves it) for before/after photos in the file vs posting on social media.","Demande un accord écrit SÉPARÉ pour les photos au dossier vs les réseaux sociaux."])],
   games:[
    spot(["Tap every client who should NOT be treated today.","Touche chaque cliente à NE PAS traiter aujourd’hui."],[[["Active cold sore on the lip","Feu sauvage actif sur la lèvre"],true],[["Healthy skin wanting light glow","Peau saine cherchant un éclat"],false],[["Sunburned cheeks from yesterday","Joues brûlées par le soleil hier"],true],[["Open cystic acne breakout","Poussée d’acné kystique ouverte"],true],[["Signed consent + clear history","Consentement signé + bilan clair"],false]],["Never needle over active lesions, infection or burns.","Jamais sur lésion active, infection ou brûlure."]),
    tf(["Consent for the client file also allows posting her photo on Instagram.","L’accord pour le dossier permet aussi de publier sur Instagram."],false,["Law 25 requires separate consent for marketing.","La Loi 25 exige un accord distinct pour la diffusion."])]},
  {id:"m_after",icon:"☀️",t:["Aftercare & red flags","Suivi et signaux d’alerte"],cards:[
    c("🌿",["First 24–48 hours","Premières 24 à 48 heures"],["Gentle cleanser, plain hydrating serum, clean pillowcase, no makeup for 24 h.","Nettoyant doux, sérum hydratant simple, taie propre, pas de maquillage 24 h."],["Skip acids, retinoids, saunas, intense workouts and direct sun for several days; wear mineral SPF.","Évite acides, rétinoïdes, sauna, sport intense et soleil direct plusieurs jours ; écran minéral."]),
    c("🚨",["When to refer to a doctor","Quand référer au médecin"],["Worsening pain, spreading redness, yellow pus, fever, swelling or streaks = possible infection.","Douleur qui augmente, rougeur qui s’étend, pus jaune, fièvre, enflure = infection possible."],["Don’t diagnose or prescribe — document and send her to a physician or Info-Santé 811.","Ne diagnostique pas — note au dossier et réfère à un médecin ou à Info-Santé 811."])],
   games:[
    mc(["Client texts 48 h later: heat, spreading redness and yellow pus.","Cliente 48 h après : chaleur, rougeur qui s’étend, pus jaune."],[["Document and refer to a physician right away","Noter et référer tout de suite à un médecin"],["Tell her to put stronger serum on it","Lui dire d’appliquer un sérum plus fort"],["Tell her redness is normal for a week","Lui dire que la rougeur est normale une semaine"]],["Signs of infection need medical assessment.","Des signes d’infection exigent un avis médical."]),
    tf(["Clients can go straight to a hot sauna and apply retinoid serum right after.","On peut aller au sauna et mettre du rétinoïde juste après."],false,["Wait several days while the barrier calms.","Attends plusieurs jours que la barrière se calme."])]}
];

const MICRO_SCRIPTS=[
  [["🛡️ Insurance broker","🛡️ Courtier en assurance"],["Bonjour,\n\nJ’envisage d’offrir le micro-aiguillage cosmétique (profondeur maximale de ___ mm) avec un appareil homologué Santé Canada (MDALL #___) et cartouches stériles à usage unique.\n\nPouvez-vous me confirmer PAR ÉCRIT si ma responsabilité civile et professionnelle couvre ce soin exact, cette profondeur et cet appareil, ainsi que les formations requises ?\n\nMerci ! {name}"]],
  [["📍 Municipality / zoning","📍 Municipalité / zonage"],["Bonjour,\n\nJe souhaite vérifier la réglementation et le zonage pour offrir des soins esthétiques (micro-aiguillage cosmétique) à l’adresse suivante : [adresse].\n\nQuels permis d’occupation ou conditions s’appliquent pour un usage [commercial / à domicile] ?\n\nMerci beaucoup, {name}"]],
  [["📋 Supplier MDALL check","📋 Fournisseur (vérif. MDALL)"],["Bonjour,\n\nAvant d’acheter votre stylo de micro-aiguillage et vos cartouches, pouvez-vous me transmettre le numéro d’homologation active Santé Canada (MDALL), la classe de l’instrument et la preuve qu’il est autorisé à la vente au Canada ?\n\nMerci, {name}"]]
];

let microTab="check";
const microState=()=>S.micro||(S.micro={role:"esth",act:"cos",setup:"emp",own:true,checks:{},done:{},depth:1});
function cleanMicro(raw){
  const r=raw&&typeof raw==="object"?raw:{};
  const d={role:"esth",act:"cos",setup:"emp",own:true,checks:{},done:{},depth:1};
  if(["esth","nurse","md","owner"].includes(r.role))d.role=r.role;
  if(["cos","mid","med"].includes(r.act))d.act=r.act;
  if(["emp","solo","home"].includes(r.setup))d.setup=r.setup;
  d.own=r.own!==false;
  d.depth=Math.min(4,Math.max(0,r.depth|0));
  if(r.checks&&typeof r.checks==="object")for(const c of MICRO_CHECKS)if(r.checks[c.id])d.checks[c.id]=true;
  if(r.done&&typeof r.done==="object")for(const l of MICRO_LESSONS)if(r.done[l.id])d.done[l.id]=true;
  return d;
}
function microSummary(){
  const m=microState(),v=microVerdict(m);
  const total=v.req.length+v.rec.length,checked=[...v.req,...v.rec].filter(c=>m.checks[c.id]).length;
  const lessons=MICRO_LESSONS.filter(l=>m.done[l.id]).length;
  return{total,checked,lessons,tone:v.tone};
}
function microSearchCards(){
  const m=microState();
  return MICRO_LESSONS.filter(l=>m.done[l.id]).flatMap(l=>l.cards.map(card=>({id:l.id,icon:l.icon,title:t(l.t),card,micro:true})));
}
function startMicroLesson(id){
  const l=MICRO_LESSONS.find(x=>x.id===id);if(!l)return;
  start("micro",[...l.cards.map(card=>({card})),...l.games.map(g=>({g}))],{ml:l});
}
function startMicroQuiz(){
  const pool=shuffle(MICRO_LESSONS.flatMap(l=>l.games.map(g=>({g}))));
  start("mix",pool.slice(0,Math.min(8,pool.length)));
}
function microView(){
  const m=microState(),v=microVerdict(m),sum=microSummary();
  const subtabs=[["check","📋",T("Checker","Vérif.")],["depth","📏",T("Depth","Prof.")],["learn","🎓",T("Learn","Cours")],["scripts","✉️",T("Scripts","Scripts")]];
  let h=`<div class="micro-head"><button class="pill" data-a="tab" data-v="learn">← ${T("Back","Retour")}</button><span class="pill micro-badge ${sum.tone}">${sum.checked}/${sum.total} ${T("ready","prêt")}</span></div>
  <div class="hero micro-hero"><div class="micro-orb">💉</div><div><h1>${T("Microneedling QC","Micro-aiguillage QC")}</h1><p>${T("Optional side track · License checker","Module à côté · Vérificateur")}</p></div></div>
  <div class="subtabs">${subtabs.map(([k,i,l])=>`<button class="${microTab===k?"on":""}" data-a="mtab" data-v="${k}">${i} ${l}</button>`).join("")}</div>`;

  if(microTab==="check"){
    const renderGroup=(label,key,opts)=>`<p class="grp-lbl">${label}</p><div class="chips">${opts.map(([val,ic,lbl])=>`<button class="chip ${m[key]===val?"on":""}" data-a="mset" data-v="${key}:${val}" aria-pressed="${m[key]===val}">${ic} ${t(lbl)}</button>`).join("")}</div>`;
    const renderItem=c=>{
      const ok=!!m.checks[c.id];
      return `<div class="card mcheck ${ok?"ok":""} ${c.level==="stop"?"stop":""}">
        <div class="mcheck-row"><button class="chk-btn" data-a="mchk" data-v="${c.id}" aria-pressed="${ok}" aria-label="${t(c.t)}"><i>${ok?"✓":""}</i></button>
        <details><summary>${c.icon} ${t(c.t)}</summary><p>${t(c.why)}</p><small>${T("Check with:","À vérifier avec :")} <b>${t(c.who)}</b></small><a class="m-link" href="${c.url}" data-ext>${T("Official source","Source officielle")} ↗</a></details></div>
      </div>`;
    };
    h+=`<div class="card micro-quiz">${renderGroup(T("1. Your role","1. Ton rôle"),"role",MICRO_ROLES)}
    ${renderGroup(T("2. Planned depth / act","2. Profondeur / acte visé"),"act",MICRO_ACTS)}
    ${renderGroup(T("3. Where you work","3. Où tu travailles"),"setup",MICRO_SETUPS)}
    <button class="chip wide-chip ${m.own?"on":""}" data-a="mtog" data-v="own" aria-pressed="${m.own}">${m.own?"☑":"☐"} ${T("Buying my own pen / device","J’achète mon propre stylo / appareil")}</button></div>
    <div class="card verdict ${v.tone}"><strong>${v.icon} ${t(v.head)}</strong><p>${t(v.body)}</p><i class="mini"><i style="width:${sum.total?Math.round(sum.checked/sum.total*100):0}%"></i></i></div>
    <h3>${T("Must check first","À vérifier en premier")} (${v.req.filter(c=>m.checks[c.id]).length}/${v.req.length})</h3>
    ${v.req.map(renderItem).join("")}
    ${v.rec.length?`<h3>${T("Recommended / thresholds","Recommandé / seuils")}</h3>${v.rec.map(renderItem).join("")}`:""}
    <p class="muted micro-note">ℹ️ ${T("Informational checklist only, not legal advice. Rules depend on the exact act, device, and city.","Liste informative seulement, pas un avis juridique. Les règles dépendent de l’acte, de l’appareil et de la ville.")}</p>`;
  }else if(microTab==="depth"){
    const d=MICRO_DEPTHS[m.depth||0];
    const flagText={ok:T("Cosmetic range","Zone cosmétique"),warn:T("Caution — verify scope","Prudence — vérifie la portée"),stop:T("Medical clinic","Clinique médicale")}[d.flag];
    h+=`<div class="card"><div class="row-sb"><strong>${d.label}</strong><span class="badge-pill ${d.flag}">${flagText}</span></div>
    <div id="skin-box">${skinSvg(m.depth||0)}</div>
    <input type="range" id="mdrng" min="0" max="4" step="1" value="${m.depth||0}" aria-label="${T("Needle depth","Profondeur d’aiguille")}">
    <div class="chips depth-btns">${MICRO_DEPTHS.map((x,i)=>`<button class="chip ${i===m.depth?"on":""}" data-a="mdepth" data-v="${i}">${x.label}</button>`).join("")}</div></div>
    <div class="card verdict ${d.flag}"><strong>${t(d.layer)}</strong><p>${t(d.note)}</p>
    <div class="depth-meta"><span><b>${T("Target","Cible")}</b>${t(d.use)}</span><span><b>${T("Spacing","Intervalle")}</b>${t(d.gap)}</span><span><b>${T("Downtime","Récupération")}</b>${t(d.down)}</span></div></div>`;
  }else if(microTab==="learn"){
    h+=`<p class="muted" style="margin-top:4px">${T("Short optional lessons you can start anytime — zero effect on PAMT progress.","Courtes leçons facultatives à faire quand tu veux — aucun impact sur le PAMT.")}</p>
    ${MICRO_LESSONS.map(l=>`<button class="card quest ${m.done[l.id]?"ok":""}" data-a="mlesson" data-v="${l.id}"><b>${m.done[l.id]?"✅":l.icon}</b><span><strong>${t(l.t)}</strong><small class="muted" style="display:block">${l.cards.length} ${T("cards","cartes")} · ${l.games.length} ${T("checks","questions")}</small></span></button>`).join("")}
    <button class="btn wide" data-a="mquiz">🎲 ${T("Quick safety quiz","Quiz sécurité rapide")}</button>`;
  }else{
    h+=`<p class="muted" style="margin-top:4px">${T("Copy and send these in writing — never rely on verbal promises.","Copie et envoie par écrit — ne te fie jamais à une promesse verbale.")}</p>
    ${MICRO_SCRIPTS.map(([hd,bd],i)=>`<details class="card" open><summary>${t(hd)}</summary><p id="msc${i}" data-raw style="white-space:pre-line">${esc(bd[0].replace("{name}",S.name||"[prénom]"))}</p><button class="btn small" data-a="copy" data-v="msc${i}">📋 ${T("Copy","Copier")}</button></details>`).join("")}
    <div class="card"><strong>📝 ${T("Client consent form must include","Le formulaire client doit inclure")}</strong>
    <ul class="clean-list"><li>${T("Health & medication screening (isotretinoin, blood thinners, herpes, keloids)","Bilan santé et médicaments (isotrétinoïne, anticoagulants, herpès, chéloïdes)")}</li><li>${T("Expected redness, downtime & infection signs (811 / MD)","Rougeur attendue, récupération et signes d’infection (811 / médecin)")}</li><li>${T("Separate photo permission (file vs Instagram — Law 25)","Accord photo séparé (dossier vs Instagram — Loi 25)")}</li></ul></div>`;
  }
  return h;
}
if(typeof module!=="undefined")module.exports={MICRO_CHECKS,MICRO_DEPTHS,MICRO_LESSONS,MICRO_SCRIPTS,microVerdict};
