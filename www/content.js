// All text is [english, french]. Quiz: the FIRST answer is the right one (the app shuffles).
const mc=(q,a,why)=>({type:"mc",q,a,why}), tf=(q,v,why)=>({type:"tf",q,v,why}),
  order=(q,items,why)=>({type:"order",q,items,why}), match=(q,pairs,why)=>({type:"match",q,pairs,why}),
  client=(q,a,why)=>({type:"client",q,a,why}), lab=(id)=>({type:"lab",lab:id});
const L=(icon,t,cards,games,mission)=>({icon,t,cards,games,mission});
const c=(icon,h,...b)=>({icon,h,b});

const WORLDS=[
{icon:"🧼",color:"#22d3ee",t:["Safe Hands","Mains sûres"],lessons:[
L("🗺️",["Your way in","Ta porte d’entrée"],[
 c("🔓",["No licence needed","Aucun permis requis"],["Quebec doesn’t regulate hairdressing.","Le Québec ne réglemente pas la coiffure."],["You can legally be hired without a diploma.","On peut t’embaucher sans diplôme."]),
 c("🎓",["The route: PAMT","La voie : PAMT"],["A paid salon job where a mentor trains you.","Un emploi payé en salon avec une mentore."],["About 24 months → government certificate (CQP).","Environ 24 mois → certificat du gouvernement (CQP)."]),
 c("💪",["Your part","Ton rôle"],["This app = the knowledge.","Cette appli = le savoir."],["A mannequin head and real hours = the skill.","Une tête d’exercice et des heures = l’habileté."])],
 [tf(["In Quebec you need a diploma to cut hair for pay.","Au Québec, il faut un diplôme pour coiffer contre rémunération."],false,["It’s a non-regulated trade.","C’est un métier non réglementé."]),
  mc(["What is PAMT?","C’est quoi le PAMT ?"],[["Paid on-the-job apprenticeship","Apprentissage payé en milieu de travail"],["A school loan","Un prêt étudiant"],["A salon licence","Un permis de salon"]],["You earn while you learn.","Tu gagnes pendant que tu apprends."]),
  mc(["What do you get at the end?","Qu’obtiens-tu à la fin ?"],[["A CQP certificate","Un certificat CQP"],["A DEP diploma","Un diplôme DEP"],["Nothing official","Rien d’officiel"]],["CQP = certificat de qualification professionnelle.","CQP = certificat de qualification professionnelle."]),
  tf(["Watching videos is enough to be ready for clients.","Regarder des vidéos suffit pour recevoir des clientes."],false,["Hands need hundreds of practice reps.","Les mains ont besoin de centaines de répétitions."])],
 ["Order a mannequin head (human hair) and a table clamp.","Commande une tête d’exercice (cheveux naturels) et un support."]),
L("🧽",["Clean vs. disinfect","Nettoyer ou désinfecter"],[
 c("1️⃣",["Clean first","Nettoie d’abord"],["Remove hair and residue with soap and water.","Retire cheveux et résidus à l’eau savonneuse."],["Disinfectant fails on dirty tools.","Un désinfectant échoue sur un outil sale."]),
 c("2️⃣",["Then disinfect","Puis désinfecte"],["Salon disinfectant with a DIN from Health Canada.","Désinfectant de salon avec un DIN de Santé Canada."],["Leave it wet for the FULL time on the label.","Laisse agir TOUT le temps inscrit sur l’étiquette."]),
 c("🩸",["Nick or cut?","Coupure ?"],["Stop. Gloves. Clean and cover the wound.","Stop. Gants. Nettoie et couvre la plaie."],["Disinfect every tool it touched.","Désinfecte chaque outil touché."])],
 [order(["Tool hygiene, in order:","Hygiène des outils, en ordre :"],[["Remove hair","Retirer les cheveux"],["Wash with soap","Laver au savon"],["Soak in disinfectant","Tremper dans le désinfectant"],["Dry and store closed","Sécher et ranger à l’abri"]]),
  tf(["A quick dip in disinfectant is enough.","Une trempette rapide suffit."],false,["Respect the contact time on the label.","Respecte le temps de contact."]),
  mc(["A comb falls on the floor. You…","Un peigne tombe par terre. Tu…"],[["Take a clean one, disinfect the fallen one","En prends un propre et désinfectes l’autre"],["Wipe it on your apron","L’essuies sur ton tablier"],["Blow on it","Souffles dessus"]],["Always have spares.","Aie toujours des doubles."]),
  mc(["Between two clients you disinfect…","Entre deux clientes, tu désinfectes…"],[["Every tool that touched the first one","Tout outil qui a touché la première"],["Only the shears","Seulement les ciseaux"],["Tools at end of day","Les outils en fin de journée"]],["Every client, every time.","Chaque cliente, chaque fois."])],
 ["Do the full 4-step routine on your own combs and brushes.","Fais la routine en 4 étapes sur tes peignes et brosses."]),
L("🧘",["Save your body","Protège ton corps"],[
 c("✂️",["Only the thumb moves","Seul le pouce bouge"],["Ring finger in one hole, thumb barely in the other.","Annulaire dans un anneau, pouce à peine dans l’autre."],["The lower blade stays still.","La lame du bas reste immobile."]),
 c("📏",["Move the chair, not your back","Bouge la chaise, pas ton dos"],["Pump the client to elbow height.","Monte la cliente à hauteur de tes coudes."],["Elbows low, wrists straight, weight on both feet.","Coudes bas, poignets droits, poids sur les deux pieds."])],
 [mc(["Which finger goes in the still ring of the shears?","Quel doigt va dans l’anneau immobile ?"],[["Ring finger","L’annulaire"],["Index","L’index"],["Middle finger","Le majeur"]],["Ring finger in, pinky on the rest.","Annulaire dedans, petit doigt sur l’appui."]),
  tf(["Both blades should move when you cut.","Les deux lames bougent quand on coupe."],false,["Thumb blade only: straighter lines.","Seulement la lame du pouce : lignes droites."]),
  mc(["Cutting the nape, your back hurts. You…","Tu coupes la nuque et ton dos force. Tu…"],[["Raise the chair or sit on a stool","Montes la chaise ou prends un tabouret"],["Bend more","Te penches plus"],["Lift your elbows high","Montes les coudes"]],["Your career depends on your body.","Ta carrière dépend de ton corps."])],
 ["Open and close your shears 100 times moving only the thumb.","Ouvre et ferme tes ciseaux 100 fois, pouce seulement."]),
L("🔍",["Scalp detective","Détective du cuir chevelu"],[
 c("👀",["Look before you touch","Regarde avant de toucher"],["Part the hair in a few places every time.","Sépare les cheveux à quelques endroits, toujours."]),
 c("🛑",["Do not serve","Ne pas servir"],["Lice or nits, ringworm, oozing or infected skin.","Poux ou lentes, teigne, peau infectée ou suintante."],["Kindly send them to a pharmacist or doctor.","Réfère gentiment au pharmacien ou médecin."]),
 c("⚠️",["No chemicals","Aucun produit chimique"],["On cuts, sores, burns or an irritated scalp.","Sur coupures, plaies, brûlures ou cuir irrité."])],
 [client(["My scalp’s been itchy… what are those little white dots stuck to my hair?","Ça me pique… c’est quoi les petits points blancs collés ?"],[["“Those may be nits. Let’s reschedule once a pharmacist clears it.”","« Ça pourrait être des lentes. On reporte après avis du pharmacien. »"],["“Just dandruff, sit down!”","« Juste des pellicules, assieds-toi ! »"],["“Ew! You have lice!”","« Ouache ! Tu as des poux ! »"]],["Flakes slide off; nits are glued. Be discreet and kind.","Les pellicules glissent ; les lentes collent. Sois discrète."]),
  mc(["A round, scaly patch with broken hairs could be…","Une plaque ronde squameuse avec cheveux cassés, c’est peut-être…"],[["Ringworm: don’t serve","La teigne : ne pas servir"],["Normal","Normal"],["A cowlick","Un épi"]],["It’s contagious. You don’t diagnose, you refer.","C’est contagieux. Tu ne diagnostiques pas, tu réfères."]),
  tf(["A small scratch on the scalp is fine under bleach.","Une petite égratignure, ça va sous la décoloration."],false,["It will burn. Reschedule.","Ça va brûler. Reporte."])],
 ["Practise a 30-second scalp check on someone at home.","Pratique une inspection de 30 s sur un proche."]),
L("🧤",["Chemical safety","Sécurité chimique"],[
 c("🧪",["Read two things","Lis deux choses"],["The label and the safety data sheet (WHMIS / SIMDUT).","L’étiquette et la fiche de données (SIMDUT)."]),
 c("🧤",["Every mix","Chaque mélange"],["Nitrile gloves, ventilation, cape, barrier cream.","Gants en nitrile, aération, cape, crème barrière."],["Never a metal bowl.","Jamais de bol en métal."]),
 c("💉",["Patch test","Test d’allergie"],["Follow the maker: usually 48 h before EVERY colour.","Selon le fabricant : souvent 48 h avant CHAQUE couleur."],["Hair dye (PPD) can cause severe reactions, even in regulars.","La teinture (PPD) peut causer de graves réactions, même chez une habituée."])],
 [tf(["A client who coloured before never needs another patch test.","Une cliente déjà colorée n’a plus besoin de test."],false,["Allergies can appear any time.","Une allergie peut apparaître n’importe quand."]),
  mc(["Swelling and trouble breathing during colour. First?","Enflure et difficulté à respirer pendant la couleur. D’abord ?"],[["Call 911","Appeler le 911"],["Finish the timer","Finir le temps de pose"],["Offer water and wait","Offrir de l’eau et attendre"]],["Call 911, then rinse if you safely can.","911, puis rincer si possible sans danger."]),
  match(["Match the habit to the risk it prevents","Associe l’habitude au risque"],[[["Gloves","Gants"],["Skin allergy","Allergie cutanée"]],[["Open window / fan","Aération"],["Breathing fumes","Vapeurs inhalées"]],[["Plastic bowl","Bol en plastique"],["Metal reaction","Réaction au métal"]],[["Barrier cream","Crème barrière"],["Stained hairline","Contour taché"]]])],
 ["Find and read one real safety data sheet for a hair colour.","Trouve et lis une vraie fiche SIMDUT d’une coloration."]),
L("🔬",["Inside a hair","Dans le cheveu"],[
 c("🐟",["Cuticle","Cuticule"],["Outer scales. Flat = shiny. Raised = dull, tangly.","Écailles externes. Fermées = brillance. Ouvertes = terne."]),
 c("💪",["Cortex","Cortex"],["Strength, stretch and natural colour (melanin).","Force, élasticité et couleur naturelle (mélanine)."],["The medulla in the centre matters little.","La moelle au centre compte peu."]),
 c("⚖️",["pH","pH"],["Hair likes 4.5–5.5 (slightly acid).","Le cheveu aime 4,5–5,5 (légèrement acide)."],["Alkaline opens the cuticle. Acid closes it.","Alcalin ouvre la cuticule. Acide la referme."])],
 [match(["Match layer to job","Associe couche et rôle"],[[["Cuticle","Cuticule"],["Protects, gives shine","Protège, fait briller"]],[["Cortex","Cortex"],["Colour and strength","Couleur et force"]],[["Medulla","Moelle"],["Central core","Noyau central"]]]),
  mc(["What opens the cuticle?","Qu’est-ce qui ouvre la cuticule ?"],[["Alkaline products","Les produits alcalins"],["Acidic rinses","Les rinçages acides"],["Cold air","L’air froid"]],["That’s how colour gets in.","C’est ainsi que la couleur entre."]),
  mc(["Where does permanent colour work?","Où agit la couleur permanente ?"],[["In the cortex","Dans le cortex"],["On the cuticle only","Sur la cuticule seulement"],["In the follicle","Dans le follicule"]],["It passes the cuticle into the cortex.","Elle traverse la cuticule jusqu’au cortex."])],
 ["Slide your fingers up then down one strand: feel the scales.","Glisse tes doigts vers le haut puis le bas d’une mèche : sens les écailles."])]},

{icon:"🫧",color:"#60a5fa",t:["Wash & Style","Laver et coiffer"],lessons:[
L("🧶",["Read the hair","Lire le cheveu"],[
 c("📐",["Three checks","Trois vérifications"],["Texture: fine, medium, coarse strand.","Texture : fil fin, moyen, épais."],["Density: how many strands on the head.","Densité : combien de cheveux sur la tête."],["Curl: straight, wavy, curly, coily.","Boucle : raide, ondulé, bouclé, crépu."]),
 c("💧",["Porosity","Porosité"],["High porosity drinks and loses water fast (often damaged).","Très poreux : absorbe et perd vite (souvent abîmé)."],["It grabs colour unevenly.","La couleur prend de façon inégale."]),
 c("〰️",["Elasticity","Élasticité"],["Healthy wet hair stretches and springs back.","Un cheveu mouillé sain s’étire et revient."],["Gummy or snaps = no chemicals.","Gommeux ou cassant = aucun chimique."])],
 [mc(["Wet strand stretches like gum and stays long. You…","La mèche mouillée s’étire comme une gomme. Tu…"],[["Refuse chemicals, suggest repair","Refuses le chimique, proposes un soin"],["Bleach quickly","Décolores vite"],["Use 40 volume","Prends du 40 volumes"]],["It will break off.","Ça va casser."]),
  tf(["Fine hair and low density mean the same thing.","Cheveux fins et faible densité, c’est pareil."],false,["Fine = thin strand. Density = how many.","Fin = fil mince. Densité = le nombre."]),
  match(["Match","Associe"],[[["Texture","Texture"],["Thickness of one strand","Épaisseur d’un cheveu"]],[["Density","Densité"],["Hairs per area","Cheveux par surface"]],[["Porosity","Porosité"],["Water absorption","Absorption d’eau"]],[["Elasticity","Élasticité"],["Stretch and return","Étirer et revenir"]]])],
 ["Assess 2 people: texture, density, porosity, elasticity.","Analyse 2 personnes : texture, densité, porosité, élasticité."]),
L("💬",["The consultation","La consultation"],[
 c("❓",["Ask open questions","Questions ouvertes"],["“What bugs you about it?” “How long do you style each morning?”","« Qu’est-ce qui t’agace ? » « Combien de temps le matin ? »"]),
 c("📸",["Show, don’t guess","Montre, ne devine pas"],["Ask for photos. “Short” means nothing without one.","Demande des photos. « Court » ne veut rien dire sans ça."]),
 c("🔁",["Repeat it back","Reformule"],["Say the plan, length, price and time. Get a yes.","Dis le plan, la longueur, le prix, la durée. Obtiens un oui."],["Ask about box dye, henna, keratin, allergies.","Demande : teinture maison, henné, kératine, allergies."])],
 [client(["Just a trim, not too much.","Juste une petite coupe, pas trop."],[["“Show me with your fingers how much comes off.”","« Montre-moi avec tes doigts combien on coupe. »"],["“Got it!” and start cutting","« Parfait ! » et tu coupes"],["“I’ll do what suits you.”","« Je fais ce qui te va. »"]],["Your “trim” and hers differ.","Ta « petite coupe » et la sienne diffèrent."]),
  client(["I want this platinum photo. Oh, and I used black box dye last month.","Je veux ce blond platine. J’ai mis une teinture noire maison le mois passé."],[["“That takes several sessions. Let’s strand test first.”","« Ça prendra plusieurs séances. Faisons un test sur mèche. »"],["“Sure, today!”","« Certainement, aujourd’hui ! »"],["“Just use stronger developer.”","« On prend un révélateur plus fort. »"]],["Honesty keeps her hair on her head.","L’honnêteté sauve ses cheveux."]),
  order(["A great consultation:","Une bonne consultation :"],[["Greet and listen","Accueillir et écouter"],["Check hair and scalp","Vérifier cheveux et cuir"],["Propose a plan and price","Proposer plan et prix"],["Confirm before starting","Confirmer avant de commencer"]])],
 ["Role-play a consultation with a friend, then write their answers down.","Simule une consultation avec une amie et note ses réponses."]),
L("🧴",["The perfect wash","Le shampoing parfait"],[
 c("🌡️",["Set up","Préparation"],["Towel, cape, neck comfortable. Test water on your wrist.","Serviette, cape, nuque confortable. Teste l’eau sur ton poignet."]),
 c("🤲",["Finger pads","Pulpe des doigts"],["Never nails. Twice: first lifts dirt, second cleans.","Jamais les ongles. Deux fois : déloger, puis nettoyer."]),
 c("✨",["Condition","Revitaliser"],["Mid-lengths to ends. Rinse until it squeaks clean at the roots.","Longueurs et pointes. Rince bien aux racines."],["Squeeze and pat. No rough rubbing.","Presse et éponge. Ne frotte pas."])],
 [order(["The shampoo service:","Le service shampoing :"],[["Drape and detangle","Protéger et démêler"],["Test water temperature","Tester la température"],["Shampoo twice","Deux shampoings"],["Condition the ends","Revitaliser les pointes"],["Towel-blot","Éponger"]]),
  tf(["Scrub with your nails to feel thorough.","Frotte avec les ongles pour bien nettoyer."],false,["Finger pads only.","La pulpe des doigts seulement."]),
  mc(["Fine, oily roots. Conditioner goes…","Cheveux fins, racines grasses. Le revitalisant va…"],[["Ends only","Sur les pointes"],["All over the scalp","Sur tout le cuir"],["Roots first","Aux racines"]],["Roots stay light and full.","Les racines restent légères."])],
 ["Give 2 full salon-style washes and ask for honest feedback.","Fais 2 shampoings « salon » et demande un avis honnête."]),
L("💨",["Blow-dry like a pro","Brushing de pro"],[
 c("🛡️",["Protect, rough-dry","Protéger, pré-sécher"],["Heat protectant, then dry to about 70%.","Protecteur, puis sécher à environ 70 %."]),
 c("🧩",["Small sections","Petites sections"],["No wider than your brush. Bottom first.","Pas plus larges que la brosse. Le bas d’abord."]),
 c("⬇️",["Nozzle down the hair","Embout vers les pointes"],["Air follows the brush, root to tip: shine.","L’air suit la brosse, racine → pointe : brillance."],["Finish with cool air to set.","Termine à l’air froid pour fixer."])],
 [order(["Blow-dry order:","Ordre du brushing :"],[["Heat protectant","Protecteur thermique"],["Rough-dry to 70%","Pré-sécher à 70 %"],["Section","Sectionner"],["Brush and dry each section","Brosser chaque section"],["Cool shot","Jet froid"]]),
  mc(["Why aim the air downward?","Pourquoi diriger l’air vers le bas ?"],[["It flattens the cuticle: shine","Ça lisse la cuticule : brillance"],["It dries slower","Ça sèche moins vite"],["It adds frizz","Ça fait friser"]],["Follow the scales.","Suis les écailles."]),
  mc(["She wants root volume. You…","Elle veut du volume. Tu…"],[["Lift the roots and dry them upward first","Soulèves et sèches les racines d’abord"],["Pull flat to the head","Tires à plat"],["Skip the roots","Ignores les racines"]],["Volume is set at the root.","Le volume se fait à la racine."])],
 ["Blow-dry your mannequin smooth 3 times. Time each try.","Fais 3 brushings lisses sur ta tête d’exercice, chrono."]),
L("🔥",["Heat tools","Outils chauffants"],[
 c("🌵",["Dry hair only","Cheveux secs seulement"],["Sizzle = water boiling inside the hair.","Un grésillement = l’eau bout dans le cheveu."]),
 c("🎚️",["Start low","Commence bas"],["Fine or coloured: about 150–180 °C. Coarse may need more.","Fins ou colorés : environ 150–180 °C. Épais : parfois plus."]),
 c("🔄",["One clean pass","Une passe propre"],["Thin sections, steady motion, never park the iron.","Sections minces, mouvement constant, jamais à l’arrêt."])],
 [mc(["Bleached fine hair. Start at…","Cheveux fins décolorés. Commence à…"],[["About 150 °C","Environ 150 °C"],["230 °C","230 °C"],["Max, then fewer passes","Au maximum"]],["Raise only if needed.","Monte seulement au besoin."]),
  tf(["You can flat-iron slightly damp hair.","On peut aplatir un cheveu un peu humide."],false,["It cooks from inside.","Il cuit de l’intérieur."]),
  match(["Tool to result","Outil et résultat"],[[["Flat iron","Fer plat"],["Sleek, straight","Lisse, droit"]],[["Curling wand","Baguette"],["Curls","Boucles"]],[["Diffuser","Diffuseur"],["Natural curls, less frizz","Boucles naturelles"]],[["Rollers","Rouleaux"],["Volume and set","Volume et tenue"]]])],
 ["Curl and straighten one side each on your mannequin.","Boucle un côté et lisse l’autre sur ta tête d’exercice."]),
L("🎀",["Braids & updos","Tresses et chignons"],[
 c("3️⃣",["Three braids","Trois tresses"],["Classic, French (cross over), Dutch (cross under).","Classique, française (dessus), hollandaise (dessous)."]),
 c("🌀",["Set first","Mise en plis"],["Rollers or waves give an updo its grip.","Rouleaux ou ondulations donnent la tenue."],["Fully dry before removing rollers.","Bien sec avant de retirer."]),
 c("📍",["Hidden pins","Pinces cachées"],["Anchor to a teased or braided base; cross two pins.","Ancre sur une base crêpée ; croise deux pinces."])],
 [mc(["In a Dutch braid the strands cross…","Dans la tresse hollandaise, les mèches passent…"],[["Under","Dessous"],["Over","Dessus"],["Never","Jamais"]],["Under makes it pop out.","Dessous = relief."]),
  tf(["Remove rollers while the hair is still damp.","On retire les rouleaux encore humides."],false,["The set only locks once dry.","La mise en plis fixe en séchant."]),
  mc(["An updo keeps sliding on silky hair. Best fix?","Le chignon glisse sur des cheveux soyeux. Solution ?"],[["Texture product and teasing at the base","Texturisant et crêpage à la base"],["Just more hairspray on top","Plus de fixatif dessus"],["Bigger elastic","Plus gros élastique"]],["Grip starts underneath.","La tenue vient d’en dessous."])],
 ["Braid: 1 classic, 1 French, 1 Dutch. Photograph the best.","Tresse : classique, française, hollandaise. Photo de la meilleure."])]},

{icon:"✂️",color:"#f472b6",t:["The Cut","La coupe"],lessons:[
L("🧰",["Your tool kit","Tes outils"],[
 c("✂️",["Hair shears only","Ciseaux à cheveux seulement"],["Never paper or fabric: it kills the edge.","Jamais papier ni tissu : ça émousse."],["Start decent and affordable. Upgrade once hired.","Commence abordable. Améliore après l’embauche."]),
 c("🪮",["The rest","Le reste"],["Cutting comb, clips, spray bottle, cape, neck strip, clippers.","Peigne, pinces, vaporisateur, cape, bande de cou, tondeuse."]),
 c("🛢️",["Care","Entretien"],["Wipe, oil the pivot, close, store. Sharpen professionally.","Essuie, huile le pivot, ferme, range. Affûtage pro."])],
 [mc(["Thinning shears are for…","Les ciseaux à effiler servent à…"],[["Removing bulk, blending","Enlever du volume, fondre"],["Cutting the perimeter","Couper le contour"],["Cutting foil","Couper le papier alu"]],["Teeth remove only part of the hair.","Les dents n’enlèvent qu’une partie."]),
  tf(["Fabric scissors are fine for practice.","Des ciseaux à tissu, ça va pour pratiquer."],false,["Dull or wrong blades teach bad habits.","De mauvaises lames, de mauvaises habitudes."]),
  order(["End-of-day shear care:","Entretien du soir :"],[["Wipe off hair","Essuyer"],["Disinfect","Désinfecter"],["Dry","Sécher"],["Oil the pivot","Huiler le pivot"]])],
 ["Set up your kit and photograph it laid out.","Monte ta trousse et prends-la en photo."]),
L("🧭",["Head map","Carte de la tête"],[
 c("📍",["Landmarks","Repères"],["Fringe, crown, occipital bone (back bump), nape, sides.","Frange, sommet, os occipital (bosse), nuque, côtés."]),
 c("🍰",["Four sections","Quatre sections"],["Forehead to nape, then ear to ear. Clip each.","Front → nuque, puis oreille → oreille. Pince chacune."]),
 c("📏",["Subsections","Sous-sections"],["Thin enough to see your guide through.","Assez minces pour voir le guide à travers."],["Even moisture, even tension.","Humidité et tension égales."])],
 [mc(["The occipital bone is…","L’os occipital est…"],[["The bump at the back of the head","La bosse à l’arrière"],["The temple","La tempe"],["The top point","Le sommet"]],["Shapes change around it.","La forme change autour."]),
  order(["Start a cut:","Commencer une coupe :"],[["Detangle","Démêler"],["Find natural part and growth","Repérer raie et implantation"],["Make 4 sections","4 sections"],["Cut a guide at the nape","Couper un guide à la nuque"]]),
  tf(["Thick subsections save time safely.","De grosses sous-sections font gagner du temps."],false,["You lose the guide and cut blind.","Tu perds le guide."])],
 ["Section your mannequin into 4 in under 2 minutes.","Sectionne ta tête en 4 en moins de 2 minutes."]),
L("📐",["Elevation","L’élévation"],[
 c("0️⃣",["0°: one length","0° : longueur égale"],["Hair falls naturally. Builds weight (blunt bob).","Le cheveu tombe. Poids maximal (carré net)."]),
 c("🔺",["45°: graduation","45° : gradué"],["Stacks weight low, adds shape.","Empile le poids en bas, donne du galbe."]),
 c("🔝",["90° and up: layers","90° et plus : dégradé"],["90° even layers. 180° long layers, keeps length.","90° dégradé uniforme. 180° longues couches."])],
 [lab("elev"),mc(["More elevation means…","Plus d’élévation veut dire…"],[["More layering, less weight","Plus de dégradé, moins de poids"],["More weight","Plus de poids"],["No change","Aucun changement"]],["Lift removes weight.","Lever enlève du poids."]),lab("elev"),lab("elev")],
 ["Cut a 0° one-length line on your mannequin.","Coupe une ligne à 0° sur ta tête d’exercice."]),
L("🧵",["Guides & direction","Guide et direction"],[
 c("🚶",["Travelling guide","Guide mobile"],["A bit of the last cut moves with you (layers).","Une mèche déjà coupée te suit (dégradé)."]),
 c("⚓",["Stationary guide","Guide fixe"],["Everything comes to one spot (one length).","Tout revient au même point (longueur égale)."]),
 c("↔️",["Over-direction","Surdirection"],["Pulling hair away from where it falls leaves it longer there.","Tirer le cheveu hors de sa chute le laisse plus long."],["Pull back to keep length around the face.","Tire vers l’arrière pour garder les mèches devant."])],
 [mc(["A blunt bob mostly uses…","Un carré net utilise surtout…"],[["A stationary guide","Un guide fixe"],["No guide","Aucun guide"],["Random direction","Une direction au hasard"]],["All to one line.","Tout sur une ligne."]),
  mc(["Keep length at the front while cutting the back: you…","Garder la longueur devant : tu…"],[["Over-direct the front toward the back","Tires l’avant vers l’arrière"],["Cut the front first and short","Coupes devant court d’abord"],["Elevate to 0°","Restes à 0°"]],["Farther to travel = longer.","Plus loin à voyager = plus long."]),
  tf(["If you can’t see your guide, take a thinner section.","Si tu ne vois plus le guide, prends une section plus mince."],true,["Never cut without it.","Ne coupe jamais sans lui."])],
 ["Cut long layers with a travelling guide.","Coupe des longues couches avec guide mobile."]),
L("💇",["Three money cuts","Trois coupes payantes"],[
 c("📏",["Bob","Carré"],["0°, nape guide, head slightly forward, no tension near ears.","0°, guide à la nuque, tête penchée, sans tension aux oreilles."]),
 c("🌊",["Long layers","Longues couches"],["Over-direct up to the top guide (180°), check the ends.","Ramène vers le guide du dessus (180°)."]),
 c("💈",["Short men’s cut","Coupe homme courte"],["Clipper guards short to long upward, blend, then top with shears.","Tondeuse : court en bas, fondu, puis dessus aux ciseaux."])],
 [order(["Men’s short cut:","Coupe courte homme :"],[["Ask guard length and neckline","Demander longueur et nuque"],["Clipper the sides","Tondre les côtés"],["Blend the transition","Fondre la transition"],["Cut the top","Couper le dessus"],["Clean the outline","Nettoyer le contour"]]),
  mc(["Why no tension around the ears?","Pourquoi sans tension aux oreilles ?"],[["Hair springs up and leaves a gap","Le cheveu remonte et fait un trou"],["It hurts the comb","Ça abîme le peigne"],["It’s faster","C’est plus rapide"]],["Let the ear push it naturally.","Laisse l’oreille faire."]),
  mc(["Blending a clipper line: you…","Pour fondre une ligne de tondeuse : tu…"],[["Flick out with a longer guard","Ressors avec un sabot plus long"],["Press harder","Appuies plus fort"],["Use no guard","Enlèves le sabot"]],["Scoop away from the head.","Un mouvement de cuillère."])],
 ["Cut a bob start to finish on your mannequin.","Coupe un carré complet sur ta tête d’exercice."]),
L("🔎",["Finish like a pro","Finition de pro"],[
 c("✂️",["Point cutting","Pointage"],["Snip into the ends with tips up: softer line.","Coupe dans les pointes, ciseaux verticaux : ligne douce."]),
 c("😶",["Fringe","Frange"],["Cut longer than wanted; it jumps up when dry.","Coupe plus long ; elle remonte en séchant."]),
 c("✅",["Cross-check","Vérification croisée"],["Comb the opposite way to your sections and compare.","Peigne à l’inverse de tes sections et compare."],["Check both sides in the mirror, dry.","Vérifie les deux côtés au miroir, à sec."])],
 [client(["Ooh, my bangs… a bit shorter?","Hum, ma frange… un peu plus courte ?"],[["“Let’s dry it first, then take a little.”","« On sèche d’abord, puis j’enlève un peu. »"],["Chop 2 cm wet","Couper 2 cm mouillé"],["“No, it’s perfect.”","« Non, c’est parfait. »"]],["You can’t glue it back.","On ne peut pas la recoller."]),
  tf(["Cross-checking means cutting everything twice.","Vérifier, c’est tout recouper deux fois."],false,["It’s looking for uneven bits and fixing only those.","On cherche les inégalités seulement."]),
  mc(["To soften a heavy blunt end you…","Pour adoucir une pointe lourde, tu…"],[["Point cut","Pointes"],["Clip it","Pinces"],["Bleach it","Décolores"]],["Point cutting breaks the line.","Le pointage casse la ligne."])],
 ["Cut and cross-check a fringe. Photo front view.","Coupe et vérifie une frange. Photo de face."])]},

{icon:"🎨",color:"#a78bfa",t:["Colour Lab","Labo couleur"],lessons:[
L("🔢",["Levels & tones","Hauteurs et reflets"],[
 c("🔢",["Level 1–10","Hauteur 1–10"],["1 = black, 5 = light brown, 10 = lightest blond.","1 = noir, 5 = châtain clair, 10 = blond très très clair."]),
 c("🌈",["Tone","Reflet"],["The colour family: ash, gold, copper, red, violet, natural.","La famille : cendré, doré, cuivré, rouge, violet, naturel."]),
 c("🕐",["Three types","Trois types"],["Semi: coats, fades. Demi: tones, no lift. Permanent: lifts and covers grey.","Semi : enrobe. Ton sur ton : nuance. Permanente : éclaircit, couvre."])],
 [mc(["Level 10 is…","La hauteur 10, c’est…"],[["Lightest blond","Blond très très clair"],["Black","Noir"],["Medium brown","Châtain"]],["Higher = lighter.","Plus haut = plus clair."]),
  match(["Colour type to use","Type et usage"],[[["Semi-permanent","Semi-permanente"],["Fun, fades out","Temporaire, s’estompe"]],[["Demi-permanent","Ton sur ton"],["Gloss and toner","Gloss et patine"]],[["Permanent","Permanente"],["Lift and grey cover","Éclaircir, couvrir"]]]),
  tf(["Permanent colour can lighten previously dyed hair well.","Une permanente éclaircit bien un cheveu déjà teint."],false,["Colour doesn’t lift colour.","La couleur n’éclaircit pas la couleur."])],
 ["Guess the natural level of 3 people in daylight.","Estime la hauteur naturelle de 3 personnes à la lumière du jour."]),
L("🎡",["The colour wheel","Le cercle chromatique"],[
 c("⚔️",["Opposites cancel","Les opposés s’annulent"],["Violet ↔ yellow. Blue ↔ orange. Green ↔ red.","Violet ↔ jaune. Bleu ↔ orange. Vert ↔ rouge."]),
 c("🟠",["What lifting reveals","Ce que l’éclaircissement révèle"],["Dark: red. Medium: orange. Light: yellow. Pale: banana-peel inside.","Foncé : rouge. Moyen : orange. Clair : jaune. Très clair : jaune pâle."])],
 [lab("wheel"),mc(["Lifting dark brown, the warmth you meet first is…","En éclaircissant un brun foncé, on voit d’abord…"],[["Red","Du rouge"],["Green","Du vert"],["Pale yellow","Du jaune pâle"]],["Red → orange → yellow.","Rouge → orange → jaune."]),lab("wheel"),lab("wheel")],
 ["Mix food colouring: prove orange + blue goes muddy brown.","Mélange du colorant alimentaire : orange + bleu = brun."]),
L("🧪",["Developer","Révélateur"],[
 c("💧",["Peroxide strength","Force du peroxyde"],["10 vol: deposit. 20: up to 2 levels, grey.","10 vol : dépose. 20 : jusqu’à 2 tons, cheveux blancs."],["30: about 3. 40: about 4, high-lift only.","30 : environ 3. 40 : environ 4, super éclaircissants."]),
 c("⚠️",["More is not better","Plus n’est pas mieux"],["Use the lowest that does the job.","Prends le plus bas qui suffit."],["Ratio and time: follow the brand’s chart.","Ratio et temps : suis la charte de la marque."])],
 [lab("lift"),lab("lift"),tf(["40 volume on the scalp is normal practice.","Du 40 volumes sur le cuir chevelu, c’est normal."],false,["Burn risk.","Risque de brûlure."]),lab("lift")],
 ["Read one brand’s shade chart and mixing ratio.","Lis la charte et le ratio d’une marque."]),
L("👵",["Grey & formulas","Cheveux blancs et formules"],[
 c("🤍",["Grey is stubborn","Le blanc résiste"],["Add a natural (N) shade; usually 20 vol, full time.","Ajoute une teinte naturelle (N) ; 20 vol, temps complet."]),
 c("🧫",["Strand test","Test sur mèche"],["Hidden strand first: shows colour, timing and damage.","Une mèche cachée d’abord : couleur, temps, dommage."]),
 c("📝",["Write every formula","Note chaque formule"],["Brand, shade, grams, volume, minutes, result.","Marque, teinte, grammes, volume, minutes, résultat."])],
 [mc(["70% grey, wants brown that covers. You…","70 % de blancs, veut un brun couvrant. Tu…"],[["Mix in natural (N) with 20 vol","Ajoutes du naturel (N) avec 20 vol"],["Use a fashion shade alone","Prends une teinte mode seule"],["Use a semi","Prends une semi"]],["Fashion shades alone look see-through on grey.","Seule, la teinte mode est transparente."]),
  order(["Root touch-up:","Retouche racines :"],[["Patch test (48 h before)","Test d’allergie (48 h avant)"],["Section in 4","4 sections"],["Apply to regrowth","Appliquer à la repousse"],["Time it","Minuter"],["Emulsify and rinse","Émulsionner et rincer"]],["Don’t drag over old colour: it gets darker.","N’étire pas sur l’ancienne couleur : elle fonce."]),
  tf(["A formula card helps you redo the same result.","La fiche formule permet de refaire le même résultat."],true,["And clients feel looked after.","Et la cliente se sent suivie."])],
 ["Make your formula card template on your phone.","Crée ton modèle de fiche formule."]),
L("⚡",["Bleach, safely","Décoloration sécuritaire"],[
 c("👁️",["Watch it","Surveille"],["Check every few minutes. Never leave.","Vérifie aux quelques minutes. Ne quitte jamais."]),
 c("🧠",["Scalp rules","Règles du cuir"],["On scalp: only products made for it, 20 vol max.","Sur le cuir : produit prévu pour ça, 20 vol max."],["Never overlap on already bleached hair.","Jamais de chevauchement sur du déjà décoloré."]),
 c("☠️",["Hidden traps","Pièges cachés"],["Henna or box dye with metal salts can heat and smoke. Strand test!","Henné ou teinture à sels métalliques : chaleur, fumée. Test !"])],
 [client(["It’s burning a lot!","Ça brûle beaucoup !"],[["Rinse immediately","Rincer immédiatement"],["“Five more minutes.”","« Encore cinq minutes. »"],["Blow cool air and wait","Souffler de l’air froid"]],["Hair grows back; scalp burns scar.","La santé avant le résultat."]),
  mc(["Regrowth touch-up: bleach goes…","Retouche : le décolorant va…"],[["On new growth only","Sur la repousse seulement"],["Root to ends","Racines aux pointes"],["On the ends first","Aux pointes d’abord"]],["Overlap = breakage.","Chevaucher = casser."]),
  tf(["A hidden henna history is harmless.","Un henné passé est sans conséquence."],false,["Strand test before anything.","Test sur mèche avant tout."])],
 ["Bleach swatches of cut hair: note level every 5 minutes.","Décolore des mèches coupées : note la hauteur aux 5 min."]),
L("➰",["Perm & relax","Permanente et défrisage"],[
 c("🔗",["Bonds","Liaisons"],["Chemicals break disulfide bonds, then lock a new shape.","Le chimique brise les ponts disulfures puis fixe la forme."]),
 c("➰",["Perm (thio)","Permanente (thio)"],["Wrap, lotion, test curl, rinse well, neutralize.","Enrouler, lotion, test, bien rincer, neutraliser."]),
 c("🚫",["Never mix","Jamais mélanger"],["Hydroxide relaxer and thio products destroy hair together.","Défrisant à l’hydroxyde + thio = cheveu détruit."],["Relax new growth only, protect the skin.","Défrise la repousse seulement, protège la peau."])],
 [order(["A perm:","Une permanente :"],[["Test elasticity and porosity","Tester élasticité et porosité"],["Wrap on rods","Enrouler"],["Apply lotion and test curl","Lotion et test de boucle"],["Rinse thoroughly","Rincer à fond"],["Neutralize","Neutraliser"]]),
  mc(["Her hair has a hydroxide relaxer. She wants a thio perm.","Cheveux défrisés à l’hydroxyde. Elle veut une permanente thio."],[["Refuse","Refuser"],["Do it gently","La faire doucement"],["Shorter timing","Raccourcir le temps"]],["Severe breakage.","Casse sévère."]),
  tf(["Rinsing the perm lotion well matters.","Bien rincer la lotion est important."],true,["Leftover lotion wrecks the curl and the hair.","Les résidus ruinent boucle et cheveu."])],
 ["Wrap a full head of rods on your mannequin (no chemicals).","Enroule une tête complète de bigoudis (sans produit)."])]},

{icon:"👑",color:"#fbbf24",t:["Get Hired","Embauche"],lessons:[
L("💖",["Clients come back","Fidéliser"],[
 c("👋",["First 30 seconds","30 premières secondes"],["Smile, name, eye contact, offer to take the coat.","Sourire, prénom, regard, prendre le manteau."]),
 c("🛍️",["Recommend, don’t push","Conseille sans forcer"],["One product that solves her problem, and how to use it.","Un produit qui règle son problème, et son mode d’emploi."]),
 c("📅",["Rebook","Reprendre rendez-vous"],["“Six weeks? Same time?” before she leaves.","« Dans six semaines, même heure ? » avant qu’elle parte."])],
 [client(["Honestly… I don’t love it.","Honnêtement… je n’aime pas vraiment."],[["“Thanks for telling me. Show me what’s off and I’ll fix it.”","« Merci de le dire. Montre-moi et j’arrange ça. »"],["“But it’s exactly what you asked.”","« C’est ce que tu as demandé. »"],["Cry a little","Pleurer un peu"]],["Calm and fixing wins loyalty.","Calme et solution = fidélité."]),
  mc(["Best time to rebook?","Meilleur moment pour reprendre rendez-vous ?"],[["Before she leaves","Avant qu’elle parte"],["In three months","Dans trois mois"],["Never ask","Jamais"]],["She’s happiest right now.","Elle est au sommet de sa joie."]),
  tf(["Gossiping about other clients builds trust.","Potiner sur d’autres clientes crée un lien."],false,["She’ll assume you talk about her too.","Elle pensera que tu parles d’elle aussi."])],
 ["Practise your greeting and goodbye out loud 3 times.","Pratique accueil et au revoir à voix haute 3 fois."]),
L("📒",["Desk skills","Comptoir"],[
 c("📞",["Booking","Rendez-vous"],["“Salon X, bonjour !” Repeat name, service, day, time.","« Salon X, bonjour ! » Répète nom, service, jour, heure."],["Estimate duration honestly.","Estime la durée honnêtement."]),
 c("📦",["Stock & cash","Stock et caisse"],["Check deliveries against the order. Count change back.","Compare livraison et commande. Recompte la monnaie."])],
 [mc(["Colour + cut + blow-dry booked in 30 minutes is…","Couleur + coupe + brushing en 30 minutes, c’est…"],[["Far too short","Beaucoup trop court"],["Perfect","Parfait"],["Too long","Trop long"]],["Plan hours, not minutes.","Prévois des heures."]),
  order(["Answering the phone:","Répondre au téléphone :"],[["Greet with salon name","Saluer avec le nom du salon"],["Ask what service","Demander le service"],["Offer times","Proposer des heures"],["Repeat to confirm","Répéter pour confirmer"]]),
  tf(["Client files are part of the job.","Les dossiers clients font partie du métier."],true,["Required competency in the PAMT booklet.","Compétence du carnet PAMT."])],
 ["Role-play two booking calls.","Simule deux appels de réservation."]),
L("⚖️",["Stay legal","Rester en règle"],[
 c("🏢",["Business name","Nom d’entreprise"],["Working for yourself under a name other than your own? Register it (NEQ, clicSÉQUR).","À ton compte sous un autre nom que le tien ? Immatricule-toi (NEQ, clicSÉQUR)."]),
 c("🧾",["Tax","Impôts"],["Declare all income, tips too. GST/QST starts past $30,000.","Déclare tout, pourboires inclus. TPS/TVQ au-delà de 30 000 $."]),
 c("🛡️",["Home or private clients","Clientes à la maison"],["Liability insurance covering chemicals. Check city zoning.","Assurance responsabilité incluant le chimique. Vérifie le zonage."],["Ask before posting anyone’s photo (Law 25).","Demande avant de publier une photo (Loi 25)."])],
 [mc(["You take clients as “Studio Mèche”. You must…","Tu reçois sous « Studio Mèche ». Tu dois…"],[["Register the business (NEQ)","Immatriculer l’entreprise (NEQ)"],["Do nothing","Rien faire"],["Get a hairdressing licence","Obtenir un permis de coiffure"]],["No licence exists, but the name is registered.","Aucun permis, mais le nom s’enregistre."]),
  tf(["Home insurance automatically covers paying clients.","L’assurance habitation couvre les clientes payantes."],false,["Ask your insurer for business liability.","Demande une assurance professionnelle."]),
  tf(["You can post a great before/after without asking.","On peut publier un avant/après sans demander."],false,["Get consent first.","Obtiens son accord d’abord."]),
  tf(["Cash tips don’t need declaring.","Les pourboires comptants ne se déclarent pas."],false,["All income counts.","Tout revenu compte."])],
 ["Start a receipts folder on your phone.","Crée un dossier de reçus sur ton téléphone."]),
L("🤝",["PAMT inside out","Le PAMT à fond"],[
 c("👩‍🏫",["Your mentor needs one","Ta mentore a besoin de l’un"],["8 years’ experience, or 5 + DEP, or the CQP, or an “A” card.","8 ans d’expérience, ou 5 + DEP, ou le CQP, ou carte « A »."],["Plus a short Services Québec training.","Plus une courte formation de Services Québec."]),
 c("💵",["Why owners say yes","Pourquoi le salon dit oui"],["Tax credit on wages: 24% basic (corporation), 12% (individual).","Crédit d’impôt sur le salaire : 24 % (société), 12 % (particulier)."]),
 c("📗",["The booklet","Le carnet"],["8 required skills, signed off one by one.","8 compétences obligatoires, attestées une à une."],["Without a DEP: about 24 months.","Sans DEP : environ 24 mois."])],
 [tf(["Renting a chair counts as a PAMT apprenticeship.","Louer une chaise compte comme apprentissage PAMT."],false,["You must be the salon’s employee.","Tu dois être salariée."]),
  mc(["A stylist with 9 years and no diploma can mentor you?","Une coiffeuse de 9 ans sans diplôme peut te former ?"],[["Yes","Oui"],["No, never","Non, jamais"],["Only with a DEP","Seulement avec un DEP"]],["8 years qualifies.","8 ans suffisent."]),
  mc(["Who do you call to start?","Qui appeler pour commencer ?"],[["Services Québec","Services Québec"],["The police","La police"],["A school","Une école"]],["The agreement is free.","L’entente est gratuite."])],
 ["Explain PAMT to someone in 30 seconds.","Explique le PAMT à quelqu’un en 30 secondes."]),
L("🚪",["Land the salon","Décrocher le salon"],[
 c("📸",["Proof","Preuve"],["6–8 sharp photos in daylight, some before/after.","6 à 8 photos nettes au jour, dont des avant/après."]),
 c("🕙",["Walk in","Entre en personne"],["Tuesday–Thursday quiet hours, one-page CV.","Mardi à jeudi, heures calmes, CV d’une page."]),
 c("🔁",["Follow up","Relance"],["Three days later, short and warm.","Trois jours après, court et chaleureux."])],
 [client(["Why should I hire you with no diploma?","Pourquoi t’embaucher sans diplôme ?"],[["“Here’s my work. I’m PAMT-eligible and I’ll sweep, wash and learn.”","« Voici mon travail. Je suis admissible au PAMT, prête à balayer, laver, apprendre. »"],["“Diplomas are useless.”","« Les diplômes, c’est inutile. »"],["“I watched lots of videos.”","« J’ai regardé plein de vidéos. »"]],["Proof + attitude + the tax credit.","Preuve + attitude + crédit d’impôt."]),
  mc(["Best time to walk in?","Meilleur moment pour passer ?"],[["Wednesday 10:30","Mercredi 10 h 30"],["Saturday noon","Samedi midi"],["Closing time","À la fermeture"]],["Owners are free to talk.","La patronne a le temps."]),
  tf(["No reply means no.","Pas de réponse = non."],false,["Follow up once or twice, politely.","Relance poliment."])],
 ["Do the Portfolio and CV quests in the Job tab.","Fais les quêtes Portfolio et CV dans l’onglet Emploi."]),
L("🏆",["Graduation day","La graduation"],[
 c("🌟",["Put it together","Tout ensemble"],["Real clients mix everything you learned.","Les vraies clientes mélangent tout."],["When unsure: test, ask your mentor, or say no.","Dans le doute : teste, demande à ta mentore, ou refuse."])],
 [client(["Root colour today please! No time for that patch test.","Ma repousse aujourd’hui ! Pas le temps pour le test."],[["“I can cut and style today; colour after the test.”","« Coupe et coiffure aujourd’hui ; couleur après le test. »"],["“Okay, just this once.”","« Bon, juste cette fois. »"],["Do a smaller amount","En mettre moins"]],["Safety isn’t negotiable.","La sécurité ne se négocie pas."]),
  client(["My orange highlights—fix them?","Mes mèches orange, tu peux corriger ?"],[["“A blue-based toner, after a strand test.”","« Une patine à base bleue, après un test sur mèche. »"],["“More bleach all over.”","« On redécolore partout. »"],["“A red toner.”","« Une patine rouge. »"]],["Blue cancels orange.","Le bleu annule l’orange."]),
  client(["Cut my curly hair like this straight-hair photo.","Coupe mes boucles comme sur cette photo de cheveux raides."],[["“It will sit differently on curls. Here’s what we can do.”","« Ça tombera autrement sur des boucles. Voici ce qu’on peut faire. »"],["“Easy!”","« Facile ! »"],["“Curly hair can’t be cut.”","« Des boucles, ça ne se coupe pas. »"]],["Set expectations first.","Clarifie les attentes."]),
  lab("elev"),lab("wheel"),lab("lift")],
 ["Do a full service on a willing friend: consult, wash, cut, style.","Service complet sur une amie : consultation, shampoing, coupe, coiffage."])]}
];

const QUESTS=[
["📸",["Make a “Portfolio” photo album","Créer un album « Portfolio »"]],
["🖼️",["Add 6–8 great photos (2 before/after)","Ajouter 6 à 8 belles photos (2 avant/après)"]],
["🔗",["Put them on an Instagram or shared album","Les publier (Instagram ou album partagé)"]],
["📄",["Write a 1-page French CV","Rédiger un CV d’une page en français"]],
["📗",["Read the PAMT booklet (link below)","Lire le carnet PAMT (lien plus bas)"]],
["📞",["Call Services Québec about PAMT","Appeler Services Québec pour le PAMT"]],
["📍",["List 10 salons in the tracker","Inscrire 10 salons au suivi"]],
["💌",["Contact 3 salons","Contacter 3 salons"]],
["🚶",["Visit 2 salons in person","Visiter 2 salons en personne"]],
["🔁",["Follow up after 3 days","Relancer après 3 jours"]],
["✅",["Check the offer: employee, qualified mentor, insurance","Vérifier l’offre : salariée, mentore admissible, assurance"]],
["🎉",["Sign the PAMT agreement","Signer l’entente PAMT"]]];
// {name} and {link} come from her profile.
const SCRIPTS=[
[["💌 First message","💌 Premier message"],["Bonjour ! Je m’appelle {name}. J’apprends la coiffure et je cherche un salon où travailler. Je suis admissible au PAMT (crédit d’impôt pour l’employeur). Mon portfolio : {link}. Auriez-vous 5 minutes pour me rencontrer ? Merci !"]],
[["📞 Services Québec","📞 Services Québec"],["Bonjour, je veux faire le PAMT « coiffeuse ou coiffeur ». Comment inscrire une entente, et avez-vous des salons participants près de chez moi ?"]],
[["🔁 Follow-up","🔁 Relance"],["Bonjour ! Petit suivi : j’aimerais beaucoup vous montrer mon travail ou faire un court essai. Bonne journée ! {name}"]]];
const LINKS=[
[["PAMT hairdressing (Québec.ca)","PAMT coiffure (Québec.ca)"],"https://www.quebec.ca/emploi/perfectionner/gagner-experience/obtenir-certificat-metier-non-reglemente/certificat-qualification-professionnelle/coiffeuse-coiffeur"],
[["PAMT booklet (PDF)","Carnet d’apprentissage (PDF)"],"https://cdn-contenu.quebec.ca/cdn-contenu/emploi/Qualification_professionnelle/CARAPP_coiffure.pdf"],
[["Salons near me (Maps)","Salons près de moi (Maps)"],"https://www.google.com/maps/search/salon+de+coiffure+Lachute+QC"],
[["Business registry (REQ)","Registraire des entreprises"],"https://www.registreentreprises.gouv.qc.ca/"]];
if(typeof module!=="undefined")module.exports={WORLDS,QUESTS,SCRIPTS,LINKS};
