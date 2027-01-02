// Extra practice questions, worked examples and number generators, merged into WORLDS.
// Append only: practice history is stored by position. Lists use "|"; the first choice is right.
if(typeof module!=="undefined")Object.assign(globalThis,require("./content.js"));
const zip=(en,fr)=>{const b=fr.split("|");return en.split("|").map((v,i)=>[v,b[i]])};
const flag=(en,fr)=>zip(en,fr).map(([a,b])=>[[a.slice(1),b.slice(1)],a[0]]); // each item starts with its marker
const M=(en,fr,a,b,w,x)=>mc([en,fr],zip(a,b),[w,x]);                    // choose one
const C=(en,fr,a,b,w,x)=>client([en,fr],zip(a,b),[w,x]);                // what do you say
const F=(en,fr,v,w,x)=>tf([en,fr],v,[w,x]);                             // true or false
const O=(en,fr,a,b,w,x)=>order([en,fr],zip(a,b),w&&[w,x]);              // put in order
const P=(en,fr,a,b,w,x)=>spot([en,fr],flag(a,b).map(([t,k])=>[t,k==="+"]),[w,x]); // tap all: + yes, - no
const B=(en,fr,bins,cases,a,b)=>sort([en,fr],zip(bins,cases),flag(a,b).map(([t,k])=>[t,+k]));    // 0 or 1 = box
const J=(en,fr,l,lf,r,rf)=>{const R=zip(r,rf);return match([en,fr],zip(l,lf).map((x,i)=>[x,R[i]]))}; // pairs

/* ---------- questions with fresh numbers every time ---------- */
const any=a=>a[Math.random()*a.length|0];
const usd=n=>["$"+n.toFixed(2),n.toFixed(2).replace(".",",")+" $"];
const WAGE=16.6; // Quebec general minimum since 2026-05-01; update each May
const DAYS=[["Monday","lundi"],["Tuesday","mardi"],["Wednesday","mercredi"],["Thursday","jeudi"],["Friday","vendredi"],["Saturday","samedi"]];
const GEN={
  commission(){
    const h=any([25,28,30,32,35]),min=h*WAGE,gap=any([-90,-60,-35,40,75]),c=Math.round(min+gap),right=Math.max(min,c);
    return{q:[`Commission only: ${h} h worked, $${c} earned. Minimum wage is $16.60. The least you’re owed?`,`Commission seulement : ${h} h travaillées, ${c} $ gagnés. Salaire minimum : 16,60 $. On te doit au moins…`],
      a:[right,Math.min(min,c),min+c,min/2].map(usd),why:[`${h} × $16.60 = ${usd(min)[0]}. You get whichever is higher.`,`${h} × 16,60 $ = ${usd(min)[1]}. Tu reçois le plus élevé des deux.`],src:"Commission is fine only if you still get at least that"};
  },
  overtime(){
    const h=any([41,42,43,45,46,48]),r=any([17,18,19,20]);
    return{q:[`${h} h this week at ${usd(r)[0]}. Gross pay?`,`${h} h cette semaine à ${usd(r)[1]}. Paie brute ?`],a:[40*r+(h-40)*r*1.5,h*r,40*r,h*r*1.5].map(usd),
      why:[`40 h regular + ${h-40} h at 1.5×.`,`40 h normales + ${h-40} h à 1,5×.`],src:"Time and a half after 40 hours"};
  },
  shift(){
    const m=any([30,45,90]),r=any([17,18,20]);
    return{q:[`Booked for the day at ${usd(r)[0]}/h, sent home after ${m} minutes. Usually owed?`,`Prévue pour la journée à ${usd(r)[1]}/h, renvoyée après ${m} minutes. En général, on te doit…`],a:[3*r,r*m/60,8*r,2*r].map(usd),
      why:["3 hours at your rate.","3 heures à ton taux."],src:"usually 3 hours’ pay"};
  },
  hours(){
    const w=([d,h])=>[`${d} days of ${h} h`,`${d} jours de ${h} h`],bad=any([[[2,8],[3,6],[5,4]],[[2,10],[4,5],[3,5]],[[2,9],[5,4],[3,6]]]);
    return{q:["Which week has enough PAMT tasks for the programme?","Quelle semaine compte assez de tâches PAMT pour le programme ?"],a:[any([[3,7],[3,8],[4,6],[5,5],[4,7]]),...bad].map(w),
      why:["Multiply: it takes at least 21 h.","Multiplie : il faut au moins 21 h."],src:"at least 21 h of PAMT tasks a week"};
  },
  mentor(){
    const y=any([8,9,11]),z=any([5,6,7]),l=any([4,5,6,7]),d=any([2,3,4]);
    return{q:["Who can mentor you?","Qui peut être ta compagne ?"],a:[any([[`${y} years, no diploma, 1 apprentice`,`${y} ans, sans diplôme, 1 apprentie`],[`${z} years and a DEP, no apprentice`,`${z} ans et un DEP, aucune apprentie`],["3 years and the CQP, 1 apprentice","3 ans et le CQP, 1 apprentie"]]),
      [`${l} years, no diploma, no apprentice`,`${l} ans, sans diplôme, aucune apprentie`],[`${d} years and a DEP, 1 apprentice`,`${d} ans et un DEP, 1 apprentie`],[`${y+3} years, already 2 apprentices`,`${y+3} ans, déjà 2 apprenties`]],
      why:["8 years, or 5 + DEP, or the CQP. Two apprentices at most.","8 ans, ou 5 + DEP, ou le CQP. Deux apprenties au plus."],src:"8 years in the trade"};
  },
  notice(){
    const [m,k]=any([[1,0],[2,0],[4,1],[7,1],[10,1],[14,2],[18,2],[23,2]]),o=[["None","Aucun"],["1 week","1 semaine"],["2 weeks","2 semaines"],["4 weeks","4 semaines"]];
    return{q:[`Let go after ${m} month${m>1?"s":""}, for lack of clients. Minimum notice?`,`Renvoyée après ${m} mois, faute de clientes. Préavis minimal ?`],a:[o[k],...o.filter((_,i)=>i!==k)],
      why:["Under 3 months: none. Under 1 year: 1 week. 1 to 5 years: 2 weeks.","Moins de 3 mois : aucun. Moins d’un an : 1 semaine. De 1 à 5 ans : 2 semaines."],src:"1 to 5 years of service: 2 weeks"};
  },
  patch(){
    const d=any([2,3,4,5]),h=any([10,11,13,14]),at=(day,x)=>[`${DAYS[day][0]} ${x}:00`,`${DAYS[day][1]} ${x} h`];
    return{q:[`Colour booked ${at(d,h).at(0)}. The maker says 48 h. Latest patch test?`,`Couleur prévue ${at(d,h)[1]}. Le fabricant dit 48 h. Test au plus tard ?`],a:[at(d-2,h),at(d-2,h+4),at(d-1,h),at(d,9)],
      why:["Count back two full days.","Recule de deux jours complets."],src:"Before EVERY colour, as the label says"};
  },
  ratio(){
    const g=any([30,40,60,80]),r=any([1,1.5,2]),n=x=>[`${x} g`,`${x} g`];
    return{q:[`${g} g of colour, brand ratio 1:${r}. How much developer?`,`${g} g de couleur, ratio de la marque 1:${String(r).replace(".",",")}. Combien de révélateur ?`],a:[r,...[.5,1,1.5,2].filter(x=>x!==r)].map(x=>n(g*x)),
      why:[`${g} × ${r} = ${g*r} g.`,`${g} × ${String(r).replace(".",",")} = ${g*r} g.`],src:"multiply the colour by the second number"};
  },
  tax(){
    const p=any([35,40,65,80,95,110,120,150]);
    return{q:[`Service at $${p}, salon registered for tax. Total?`,`Service à ${p} $, salon inscrit aux taxes. Total ?`],a:[p*1.14975,p*1.05,p*1.09975,p*1.2].map(usd),
      why:[`$${p} + 5% + 9.975%.`,`${p} $ + 5 % + 9,975 %.`],src:"GST 5% + QST 9.975%"};
  }
};

/* ---------- worked examples, shown after the lesson’s cards ---------- */
const EXAMPLES={
pamt_mentor:c("🧮",["Try it: who qualifies?","Exemple : qui se qualifie ?"],["Rosa: 6 years, no DEP. No: she needs 8.","Rosa : 6 ans, sans DEP. Non : il lui en faut 8."],["Lina: 6 years and a DEP. Yes, if she has fewer than 2 apprentices.","Lina : 6 ans et un DEP. Oui, si elle a moins de 2 apprenties."]),
pamt_pay:c("🧮",["Worked example","Exemple de calcul"],["25 h on commission, $380 earned. Minimum: 25 × $16.60 = $415. The salon adds $35.","25 h à commission, 380 $ gagnés. Minimum : 25 × 16,60 $ = 415 $. Le salon ajoute 35 $."],["42 h at $18: 40 × $18 = $720, then 2 × $27 = $54. Total $774.","42 h à 18 $ : 40 × 18 $ = 720 $, puis 2 × 27 $ = 54 $. Total 774 $."]),
pamt_rights:c("🧮",["Compare two clauses","Compare deux clauses"],["“No salon work in Quebec for 3 years”: far too wide.","« Aucun salon au Québec pendant 3 ans » : bien trop large."],["“4 months, within 3 km, hairdressing only”: limited on all three points.","« 4 mois, à moins de 3 km, coiffure seulement » : limitée sur les trois points."]),
pamt_exit:c("🧮",["Longer service","Plus d’ancienneté"],["1 to 5 years of service: 2 weeks’ notice.","De 1 à 5 ans de service : 2 semaines de préavis."],["Example: let go after 14 months, no notice given? You’re owed 2 weeks’ pay.","Exemple : renvoyée après 14 mois, sans préavis ? On te doit 2 semaines de paie."]),
law:c("🧮",["Worked example","Exemple"],["Ana works for herself and passes $30,000 in sales: time to register for GST/QST.","Ana travaille à son compte et dépasse 30 000 $ de ventes : elle s’inscrit à la TPS/TVQ."]),
chem:c("🧮",["If the label says 48 h","Si l’étiquette dit 48 h"],["Colour Saturday at 3 p.m.: patch test by Thursday, 3 p.m.","Couleur samedi à 15 h : test au plus tard jeudi, 15 h."],["No test done? Offer a cut today, colour later.","Pas de test ? Offre une coupe aujourd’hui, la couleur plus tard."]),
consult:c("🗒️",["What good sounds like","Un bon exemple"],["“Two fingers off, soft layers, 45 minutes, $65. Shall we?”","« Deux doigts de moins, dégradé doux, 45 minutes, 65 $. On y va ? »"]),
elev:c("🧮",["From wish to angle","Du souhait à l’angle"],["“One solid line” → 0°. “Movement everywhere” → 90°.","« Une ligne pleine » → 0°. « Du mouvement partout » → 90°."],["“Keep my length, lighten the top” → 180°.","« Garde ma longueur, allège le dessus » → 180°."]),
wheel:c("🧮",["Worked example","Exemple"],["Highlights came out orange. Opposite of orange: blue. So: a blue-based toner.","Les mèches sont orange. L’opposé de l’orange : le bleu. Donc : une patine à base bleue."]),
dev:c("🧮",["Mixing maths","Calcul du mélange"],["Ratio 1:1.5: multiply the colour by the second number.","Ratio 1:1,5 : multiplie la couleur par le deuxième chiffre."],["50 g of colour × 1.5 = 75 g of developer.","50 g de couleur × 1,5 = 75 g de révélateur."]),
bleach:c("🧮",["Read the strand test","Lire le test sur mèche"],["Lifts evenly, stays springy: go ahead.","Éclaircit également, reste élastique : vas-y."],["Gummy, hot or smoking: rinse, stop, no bleach.","Gommeux, chaud ou fumant : rince, arrête, pas de décoloration."]),
fix:c("🗒️",["What good sounds like","Un bon exemple"],["“About three visits. Strand test first, then I’ll give you a price per visit.”","« Environ trois visites. Test sur mèche d’abord, puis je te donne un prix par visite. »"]),
manage:c("🧮",["Worked example","Exemple de calcul"],["$70 cut: GST $3.50, QST $6.98. Total $80.48.","Coupe à 70 $ : TPS 3,50 $, TVQ 6,98 $. Total 80,48 $."])
};

/* ---------- more practice per lesson ---------- */
const MORE={
react:[
 O("Her scalp burns under the foils:","Ça brûle sous les papiers :","Take the foils out|Rinse with lukewarm water|Look at the scalp|Tell your mentor|Write it in her file","Retirer les papiers|Rincer à l’eau tiède|Examiner le cuir chevelu|Aviser ta compagne|Noter au dossier"),
 B("911 or pharmacist?","911 ou pharmacien ?","911 now|Pharmacist today","911 tout de suite|Pharmacien aujourd’hui","0Her tongue swells|0She wheezes|0She faints|1Mild itch at the hairline|1A little redness, nothing else","0Sa langue enfle|0Elle respire en sifflant|0Elle s’évanouit|1Légère démangeaison au contour|1Un peu de rougeur, rien d’autre"),
 O("You nick her ear:","Tu lui coupes l’oreille :","Stop cutting|Clean hands, put on gloves|Press with clean gauze|Cover it|Wash and disinfect the shears","Arrêter de couper|Mains propres, gants|Presser avec une gaze propre|Mettre un pansement|Laver et désinfecter les ciseaux"),
 M("Minute 20 of 35: her scalp is red and stings. You…","Minute 20 sur 35 : cuir chevelu rouge, ça pique. Tu…","Rinse now and stop the service|Rinse, then apply a weaker mix|Check again at minute 25","Rinces et arrêtes le service|Rinces, puis remets un mélange plus faible|Revérifies à la minute 25","The rest of the time isn’t worth a burn.","Le temps restant ne vaut pas une brûlure."),
 F("If nothing shows at the salon, no reaction can come later.","Si rien ne paraît au salon, aucune réaction ne viendra après.",false,"It can take up to 72 hours.","Ça peut prendre jusqu’à 72 heures."),
 M("Which water for an irritated scalp?","Quelle eau pour un cuir chevelu irrité ?","Lukewarm, low pressure|Hot, strong jet|Ice-cold, strong jet","Tiède, faible pression|Chaude, jet fort|Glacée, jet fort","Gentle on skin that already hurts.","Doux pour une peau déjà irritée."),
 P("Tap what goes in the incident note.","Touche ce qui va dans la note d’incident.","+Product used|+Minutes it was on|+What you saw|+What you did|-Who you think is to blame","+Produit utilisé|+Minutes de pose|+Ce que tu as vu|+Ce que tu as fait|-Qui est le coupable, selon toi","Facts only.","Des faits seulement."),
 M("A small nick is bleeding. You stop it with…","Une petite coupure saigne. Tu l’arrêtes avec…","Clean gauze and pressure|The salon’s styptic pencil|A spray of hairspray","Une gaze propre et de la pression|Le crayon hémostatique du salon|Un jet de fixatif","A shared pencil can carry blood to the next client.","Un crayon partagé peut porter le sang à la cliente suivante.")],
calls:[
 B("Test first, or no today?","Tester, ou refuser ?","Test first|No today","Tester|Refuser","0No patch test for this colour|0Home henna last year|0A box dye she can’t name|1Sunburned scalp|1Gummy wet strand|1Perm over a hydroxide relaxer","0Aucun test pour cette couleur|0Henné maison l’an passé|0Une teinture dont elle ignore le nom|1Coup de soleil au cuir chevelu|1Mèche mouillée gommeuse|1Permanente sur défrisant à l’hydroxyde"),
 B("No today, or refer?","Refuser, ou référer ?","No today|Refer","Refuser|Référer","0Raw scratches from her own nails|0Hair snaps when pulled wet|1White ovals glued to the hair|1Yellow crusts and pus|1Round scaly patch, broken hairs","0Égratignures à vif de ses propres ongles|0Le cheveu mouillé casse net|1Ovales blancs collés aux cheveux|1Croûtes jaunes et pus|1Plaque ronde squameuse, cheveux cassés"),
 M("Highlights last week, now orange. Healthy scalp, strand springs back, patch test done. A toner today?","Mèches la semaine passée, orange. Cuir chevelu sain, mèche élastique, test fait. Une patine aujourd’hui ?","Yes: it adds colour, it doesn’t bleach|No: wait four weeks after any bleach|No: send her to a pharmacist","Oui : elle ajoute du reflet, sans décolorer|Non : attendre quatre semaines après une décoloration|Non : l’envoyer au pharmacien","The strand decides, not the calendar.","C’est la mèche qui décide, pas le calendrier."),
 M("Same orange highlights, but the wet strand stays stretched. You…","Mêmes mèches orange, mais la mèche mouillée reste étirée. Tu…","Say no, offer a protein treatment|Tone for half the time|Tone with a stronger developer","Refuses, offres un soin protéiné|Poses la patine la moitié du temps|Prends un révélateur plus fort","Gummy hair: no chemicals at all.","Cheveu gommeux : aucun chimique."),
 C("(You found nits. She asks why you stopped.)","(Tu as vu des lentes. Elle demande pourquoi tu arrêtes.)","“I see white dots stuck to the hair. A pharmacist should look first.”|“You have lice, I can’t touch you.”|“I’m running late, we’ll do it another day.”","« Je vois des points blancs collés. Un pharmacien devrait regarder d’abord. »|« Vous avez des poux, je ne peux pas vous toucher. »|« Je suis en retard, on fera ça un autre jour. »","Say what you see, no disease name, and where to go.","Dis ce que tu vois, sans nom de maladie, et où aller."),
 O("You stop because of nits:","Tu arrêtes à cause de lentes :","Tell her aside, low voice|Bag the cape and towel|Wash the comb and clips|Disinfect them, full time","Lui parler à l’écart, à voix basse|Mettre cape et serviette dans un sac|Laver peigne et pinces|Les désinfecter, temps complet"),
 F("Psoriasis with unbroken skin means refusing a haircut.","Psoriasis, peau intacte : il faut refuser la coupe.",false,"It isn’t contagious. Cut gently; chemicals wait.","Ce n’est pas contagieux. Coupe doucement ; les chimiques attendent."),
 M("Her face swelled after a dye two years ago. She wants colour. You…","Son visage a enflé après une teinture il y a deux ans. Elle veut une couleur. Tu…","Offer no dye; a doctor can test her|Do a patch test behind the ear|Use a dye with no ammonia","Ne fais pas de teinture ; un médecin peut la tester|Fais un test derrière l’oreille|Prends une teinture sans ammoniaque","Even a test dab can set it off, and ammonia-free dye can still hold PPD.","Même une goutte peut déclencher une réaction, et le sans-ammoniaque peut contenir du PPD.")],
cutfix:[
 M("The left looks 1 cm longer. First?","La gauche semble 1 cm plus longue. D’abord ?","Straighten her head and recomb|Trim the left right away|Trim the right to match","Redresser sa tête et repeigner|Couper la gauche aussitôt|Couper la droite pareil","A tilted head fakes a long side.","Une tête penchée simule un côté long."),
 J("Fault → fix","Défaut → réparation","One side longer|A hole in the layers|Steps in a bob|Fringe too short","Un côté plus long|Un trou dans le dégradé|Marches dans un carré|Frange trop courte","Trim the long side|Blend the hair around it|Trim the longest tips at 0°|Soften the edge, sweep it aside","Couper le côté long|Fondre les cheveux autour|Couper les bouts longs à 0°|Adoucir le bord, placer de côté"),
 O("Even out a bob:","Égaliser un carré :","Head straight, same moisture|Compare both sides at the chin|Trim the long side a little|Comb and compare again","Tête droite, même humidité|Comparer les côtés au menton|Couper un peu le côté long|Repeigner et recomparer"),
 F("A hole gets better if you cut it again.","Un trou s’améliore si tu le recoupes.",false,"It gets deeper. Work on the hair around it.","Il se creuse. Travaille les cheveux autour."),
 M("A corner sticks out where two layers meet. You…","Un coin dépasse entre deux couches. Tu…","Lift it and cut off only the corner|Shorten the whole length|Thin it at the roots","Lèves la mèche et coupes seulement le coin|Raccourcis toute la longueur|Amincis aux racines","Remove the corner, keep both lengths.","Enlève le coin, garde les deux longueurs."),
 M("Her blunt bob dried with little steps. Your fix?","Son carré droit a séché avec des marches. Ta réparation ?","Comb flat at 0°, trim the longest tips|Lift to 90° and recut|Razor the ends, dry","Peigner à plat à 0°, couper les bouts longs|Lever à 90° et recouper|Rasoir sur les pointes, à sec","Lifting made the steps. Flat removes them.","Lever a créé les marches. À plat, elles partent."),
 P("Tap what you check before recutting.","Touche ce que tu vérifies avant de recouper.","+Head straight|+Same moisture|+Same tension|-Her next appointment","+Tête droite|+Même humidité|+Même tension|-Son prochain rendez-vous","Three things can fake a mistake.","Trois choses peuvent simuler une erreur."),
 M("The fringe is 2 cm too short. When could it be back?","La frange est 2 cm trop courte. Quand sera-t-elle revenue ?","In about two months|In about two weeks|In about six months","Dans environ deux mois|Dans environ deux semaines|Dans environ six mois","About 1 cm a month.","Environ 1 cm par mois.")],
rescue:[
 J("Colour fault → first step","Défaut → premier geste","Orange highlights|Brown gone khaki|Green from the pool|Ends too dark","Mèches orange|Brun devenu kaki|Vert de piscine|Pointes trop foncées","Blue-based toner|Red-based tone|Chelating shampoo|Clarifying wash","Patine à base bleue|Reflet à base rouge|Shampoing chélateur|Lavage clarifiant"),
 M("Copper roots, brown lengths. You…","Racines cuivrées, longueurs brunes. Tu…","Put a cooler tone on the roots only|Put a cooler tone root to ends|Bleach the lengths to match","Mets un reflet froid aux racines seulement|Mets un reflet froid partout|Décolores les longueurs","Treat only the wrong zone.","Traite seulement la zone ratée."),
 M("Orange level 7. She wants pale blond. Toner alone?","Orange, hauteur 7. Elle veut blond pâle. La patine suffit ?","No: a toner can’t lighten|Yes, with a violet base|Yes, left on twice as long","Non : une patine n’éclaircit pas|Oui, à base violette|Oui, deux fois plus longtemps","More bleach, and only if the strand springs back.","Redécolorer, et seulement si la mèche est élastique."),
 O("Repair a colour:","Réparer une couleur :","Look at it in daylight|Ask what was used|Strand test|Treat only the wrong zone|Write the formula","La regarder à la lumière du jour|Demander ce qui a été mis|Test sur mèche|Traiter seulement la zone ratée|Noter la formule"),
 M("Why did the roots turn brighter than the lengths?","Pourquoi les racines sont-elles plus vives que les longueurs ?","Scalp heat speeds them up|Root hair is the oldest|The shampoo was too mild","La chaleur du cuir chevelu accélère|Le cheveu y est le plus vieux|Le shampoing était trop doux","Heat speeds colour.","La chaleur accélère la couleur."),
 F("Two shades too dark: a lighter tint on top fixes it.","Deux tons trop foncé : une teinture plus pâle par-dessus règle ça.",false,"Tint doesn’t lift tint. Use a colour remover.","La teinture n’éclaircit pas la teinture. Prends un décapant."),
 B("Toner, or something else first?","Patine, ou autre chose d’abord ?","Toner is enough|Something else first","La patine suffit|Autre chose d’abord","0Orange, and she likes the depth|0Yellow on healthy pale hair|1Green from the pool|1Orange, and she wants it paler","0Orange, mais la hauteur lui plaît|0Jaune sur cheveu pâle et sain|1Vert de piscine|1Orange, et elle veut plus pâle")],
redo:[
 C("(You spot it first: the left is 1 cm longer.)","(Tu le vois en premier : la gauche est 1 cm plus longue.)","“The left is 1 cm longer. I’ll even it out now, five minutes.”|“All done! What do you think?”|“Your hair grows faster on this side.”","« La gauche est 1 cm plus longue. Je l’égalise, cinq minutes. »|« C’est fini ! Qu’en pensez-vous ? »|« Vos cheveux poussent plus vite de ce côté. »","Fault, fix, time.","Défaut, solution, délai."),
 O("Handle a complaint:","Gérer une plainte :","Ask what’s wrong|Check the hair yourself|Offer a fix|Agree on it|Set when it’s done","Demander ce qui ne va pas|Vérifier toi-même|Proposer une solution|S’entendre|Fixer le moment"),
 M("A colour fault you’ve never fixed. You…","Un défaut de couleur que tu n’as jamais réparé. Tu…","Get your mentor before touching it|Try a toner, then get her|Finish, and mention it at the till","Vas chercher ta compagne avant d’y toucher|Essaies une patine, puis vas la chercher|Termines et en parles à la caisse","A second mistake costs more than a pause.","Une deuxième erreur coûte plus qu’une pause."),
 C("My fringe is way too short!","Ma frange est bien trop courte !","“It is. I’ll soften the edge now and book you to reshape it in a month.”|“It’ll look longer once it’s washed.”|“You have to understand, hair shrinks.”","« C’est vrai. J’adoucis le bord maintenant et on la refait dans un mois. »|« Elle paraîtra plus longue une fois lavée. »|« Vous devez comprendre, ça rétrécit. »","Agree, one fix now, one date.","Reconnais, une solution, une date."),
 M("She wants her money back. You…","Elle veut être remboursée. Tu…","Get the owner: it’s her decision|Refund her from the till|Tell her the salon never refunds","Vas chercher la patronne : c’est à elle de décider|Rembourses avec la caisse|Dis que le salon ne rembourse jamais","Money decisions aren’t yours.","Les décisions d’argent ne sont pas à toi."),
 B("Calms or inflames?","Calme ou enflamme ?","Calms|Inflames","Calme|Enflamme","0“Here’s what I can do.”|0“Show me where.”|1“You have to understand.”|1“Nobody else complains.”","0« Voici ce que je peux faire. »|0« Montrez-moi où. »|1« Vous devez comprendre. »|1« Personne d’autre ne se plaint. »"),
 P("Tap what goes in her file.","Touche ce qui va au dossier.","+What was wrong|+What you did|+The next date|-“Difficult client”","+Ce qui n’allait pas|+Ce que tu as fait|+La prochaine date|-« Cliente difficile »","Facts, no labels.","Des faits, pas d’étiquette."),
 F("She hasn’t noticed the uneven side, so say nothing.","Elle n’a pas vu le côté inégal, donc ne dis rien.",false,"She’ll see it at home. Fix it now.","Elle le verra chez elle. Corrige maintenant.")],
pamt_how:[
 lab("hours"),
 J("Who does what?","Qui fait quoi ?","Employer|Agent|Mentor|You","Employeur|Agent|Compagne|Toi","Sends the request|Checks the salon|Evaluates your skills|Learn and keep the booklet","Fait la demande|Vérifie le salon|Évalue tes compétences|Apprends et gardes le carnet"),
 C("(Salon owner) What would this program cost me for the agent?","(Patronne) L’agent du programme, ça me coûterait combien ?","“Nothing: the support is free.”|“About $500 a year.”|“You’d split it with me.”","« Rien : l’accompagnement est gratuit. »|« Environ 500 $ par an. »|« On partagerait les frais. »","Services Québec’s support is free.","L’accompagnement de Services Québec est gratuit."),
 P("Tap what must be true before PAMT can start.","Touche ce qu’il faut pour commencer le PAMT.","+You’re 16 or older|+A salon employs you|+The salon agrees to join|-You hold a DEP|-You bring your own clients","+Tu as 16 ans ou plus|+Un salon t’emploie|+Le salon embarque|-Tu as un DEP|-Tu amènes tes clientes","Age, job, willing salon. No diploma needed.","Âge, emploi, salon partant. Aucun diplôme exigé."),
 F("You must finish “haircut” before you may start “colour”.","Il faut finir « coupe » avant de commencer « couleur ».",false,"Skills have no fixed order.","Les compétences n’ont pas d’ordre fixe.")],
pamt_mentor:[
 lab("mentor"),
 M("Your booklet gets lost. What saves you?","Ton carnet est perdu. Qu’est-ce qui te sauve ?","Photos of every page|Your pay stubs|Your mentor’s memory","Des photos de chaque page|Tes relevés de paie|La mémoire de ta compagne","It’s the only record.","C’est la seule trace."),
 O("From practice to sign-off:","De la pratique à la signature :","Learn the skill|Do it on real clients|Mentor evaluates you|Three people sign","Apprendre la compétence|La faire sur de vraies clientes|La compagne t’évalue|Trois personnes signent"),
 C("(Boss) Skip colour. We never do it here.","(Patronne) Laisse faire la couleur, on n’en fait jamais ici.","“Colour is required. How can I practise it?”|“Great, I’ll do beard and shave instead.”|“Then please just sign it for me.”","« La couleur est obligatoire. Comment la pratiquer ? »|« Super, je ferai barbe et rasage à la place. »|« Alors, signe-la quand même. »","No colour, no CQP. Raise it early.","Pas de couleur, pas de CQP. Parles-en tôt."),
 B("Certificate or attestations?","Certificat ou attestations ?","CQP|Attestations","CQP|Attestations","0All 8 required skills|18 skills minus colour|1Only shampoo and haircut|0All 8, without beard or management","0Les 8 compétences obligatoires|18 compétences moins la couleur|1Shampoing et coupe seulement|0Les 8, sans barbe ni gestion")],
pamt_pay:[
 lab("commission"),lab("shift"),lab("overtime"),
 C("(Boss) Tips go in my pot, I share them on Fridays.","(Patronne) Les pourboires vont dans mon pot, je les partage le vendredi.","“Sharing tips is up to the staff.”|“Okay, you’re the boss.”|“Only my cash ones, then.”","« Partager, c’est au choix des employées. »|« D’accord, c’est toi la patronne. »|« Juste mes comptants, alors. »","It’s never the boss’s decision.","Ce n’est jamais à la patronne de décider."),
 P("Tap everything that must be paid.","Touche tout ce qui doit être payé.","+Sweeping before opening, on request|+A required product class|+Lunch spent watching the desk|-A walk outside on your lunch break|-The bus ride to work","+Balayer avant l’ouverture, à la demande|+Une formation produit exigée|+Un dîner à surveiller le comptoir|-Une marche dehors pendant ton dîner|-Le trajet d’autobus","If the salon needs you there, it’s work.","Si le salon a besoin de toi, c’est du travail.")],
pamt_rights:[
 C("(Boss) Everyone here rents a chair. You’ll do PAMT like that.","(Patronne) Ici, tout le monde loue sa chaise. Tu feras le PAMT comme ça.","“PAMT needs me on payroll.”|“How much is the rent?”|“Fine, if I keep my tips.”","« Le PAMT exige que je sois salariée. »|« C’est combien, le loyer ? »|« Correct, si je garde mes pourboires. »","Renting = self-employed = no PAMT.","Louer = autonome = pas de PAMT."),
 B("Who pays? You earn minimum wage.","Qui paie ? Tu es au salaire minimum.","The salon|You","Le salon|Toi","0Required shears|0Required uniform|0Course the boss demands|1A course you chose for fun|1Your bus pass","0Ciseaux exigés|0Uniforme exigé|0Cours exigé par la patronne|1Cours choisi pour le plaisir|1Ta passe d’autobus"),
 M("A colleague keeps commenting on your body. The employer must…","Un collègue commente sans cesse ton corps. L’employeur doit…","Act to stop it|Wait for a third complaint|Move you to nights","Agir pour que ça cesse|Attendre une troisième plainte|Te mettre de soir","Harassment is illegal. The CNESST takes complaints.","Le harcèlement est interdit. La CNESST reçoit les plaintes."),
 P("Tap what makes a non-compete reasonable.","Touche ce qui rend une clause raisonnable.","+A short time limit|+A small area|+Hairdressing only|-All of Canada|-No end date","+Une durée courte|+Un petit territoire|+La coiffure seulement|-Tout le Canada|-Aucune date de fin","Limited in time, place and type of work.","Limitée : durée, lieu, travail."),
 F("Taxes can come off your pay without your written OK.","L’impôt peut être retenu sans ton accord écrit.",true,"Legal deductions are the exception.","Les retenues légales sont l’exception.")],
pamt_health:[
 O("You cut yourself at work:","Tu te coupes au travail :","Stop and give first aid|Tell the boss the same day|See a doctor if needed|Deal with the CNESST claim","Arrêter et donner les premiers soins|Aviser la patronne le jour même|Consulter au besoin|Faire la réclamation à la CNESST"),
 J("Risk → protection","Risque → protection","Skin rash|Fumes|Sore back|Unsafe order","Peau irritée|Vapeurs|Mal de dos|Consigne dangereuse","Gloves|Ventilation|Chair at the right height|Refuse and explain","Gants|Aération|Chaise à la bonne hauteur|Refuser et expliquer"),
 C("(Boss) Gloves slow you down. Shampoo without.","(Patronne) Les gants te ralentissent. Lave sans gants.","“I need them: my skin has to last.”|“Okay, only on busy days.”|“I’ll use hotter water.”","« J’en ai besoin : ma peau doit durer. »|« D’accord, les jours occupés. »|« Je prendrai l’eau plus chaude. »","Dermatitis ends careers.","La dermatite met fin à des carrières."),
 M("You refuse to use a sparking dryer. What do you owe your supervisor?","Tu refuses un séchoir qui fait des étincelles. Que dois-tu à ta supérieure ?","The reason, right away|A written apology|A replacement worker","La raison, tout de suite|Des excuses écrites|Une remplaçante","Refuse and say why.","Refuse et dis pourquoi."),
 F("Pregnant, you hand the certificate to your employer.","Enceinte, tu remets le certificat à ton employeur.",true,"Then come safer tasks or paid withdrawal.","Ensuite : tâches sûres ou retrait indemnisé.")],
pamt_exit:[
 lab("notice"),
 B("If you change salons…","Si tu changes de salon…","Stays with you|Must be redone","Tu gardes|À refaire","0Signed skills|0Your booklet|1Finding an eligible mentor|1The employer’s PAMT request","0Compétences signées|0Ton carnet|1Trouver une compagne admissible|1La demande PAMT de l’employeur"),
 O("Your salon closes:","Ton salon ferme :","Call your agent|Find another eligible salon|Continue with a new mentor","Appeler ton agent|Trouver un autre salon admissible|Continuer avec une nouvelle compagne"),
 J("Paper → what it does","Papier → ce qu’il fait","CQP|Red Seal|Attestation","CQP|Sceau rouge|Attestation","Proves your skill in Quebec|Recognized across Canada|Covers only some skills","Prouve ta compétence au Québec|Reconnu partout au Canada|Couvre certaines compétences"),
 F("If you quit the salon, the skills already signed are erased.","Si tu quittes le salon, les compétences signées sont effacées.",false,"Signed skills stay signed.","Ce qui est signé reste signé.")],
pamt_fit:[
 B("PAMT gives you…","Le PAMT te donne…","Yes|No","Oui|Non","0A wage while learning|0A mentor|1Job security|1A tax credit for you|1A high starting salary","0Un salaire en apprenant|0Une compagne|1La sécurité d’emploi|1Un crédit d’impôt pour toi|1Un gros salaire au départ"),
 C("(Friend) It’s a two-year contract, they can’t fire you.","(Amie) C’est un contrat de deux ans, on ne peut pas te renvoyer.","“They can: PAMT is training.”|“Exactly, that’s why I’m signing.”|“Only the agent can fire me.”","« Oui, on peut : le PAMT, c’est de la formation. »|« Exact, c’est pour ça que je signe. »|« Seul l’agent peut me renvoyer. »","No job guarantee.","Aucune garantie d’emploi."),
 M("The owner says “I mentor you, but I’m only here on Mondays.” The risk?","La patronne dit : « Je te forme, mais je suis là seulement le lundi. » Le risque ?","Very slow progress|Losing your wage|Paying the agent","Une progression très lente|Perdre ton salaire|Payer l’agent","Your progress depends on her time.","Ta progression dépend de son temps."),
 lab("offer"),
 F("Salon pays you late because its tax credit is late: that’s acceptable.","Le salon te paie en retard parce que son crédit tarde : c’est acceptable.",false,"Your pay never depends on it.","Ta paie n’en dépend jamais.")],

law:[
 B("Allowed or not?","Permis ou non ?","Fine|Not fine","Correct|Pas correct","0Doing hair without a licence|0Cutting under your own full name|1Hiding cash income|1Posting a face without asking|1Clients at home, no insurance check","0Coiffer sans permis|0Coiffer sous ton propre nom complet|1Cacher un revenu comptant|1Publier un visage sans demander|1Clientes à la maison, sans vérifier l’assurance"),
 C("(Client at home) No receipt, I’ll pay cash. No taxes, right?","(Cliente à la maison) Pas de reçu, je paie comptant. Pas d’impôt, hein ?","“Cash is fine, but I declare it.”|“Right, it’s our secret.”|“Only if it’s under $100.”","« Comptant, ça va, mais je le déclare. »|« Oui, c’est notre secret. »|« Seulement sous 100 $. »","All income counts.","Tout revenu compte."),
 P("Clients at home, under a business name. Tap what to settle first.","Clientes à la maison, sous un nom d’entreprise. Touche ce qu’il faut régler avant.","+City zoning|+Registering the name|+Liability insurance|-A hairdressing licence","+Le zonage|+L’immatriculation|+L’assurance responsabilité|-Un permis de coiffure","No licence exists for hair.","Aucun permis n’existe en coiffure."),
 F("GST/QST registration starts the day you take your first client.","L’inscription à la TPS/TVQ commence dès la première cliente.",false,"It starts past $30,000.","C’est au-delà de 30 000 $.")],
clean:[
 J("Step → why","Étape → pourquoi","Wash|Soak the full time|Dry and store closed","Laver|Tremper tout le temps|Sécher, ranger à l’abri","Dirt blocks disinfectant|Germs need time to die|Keeps tools clean until use","La saleté bloque le désinfectant|Les microbes meurent avec le temps|Garde l’outil propre"),
 P("Tap every hygiene mistake.","Touche chaque erreur d’hygiène.","+Spraying a hairy brush and reusing it|+Soaking for half the label time|-Changing the solution as labelled|-A clean comb per client|+Wiping blood off with a towel only","+Vaporiser une brosse pleine et la réutiliser|+Tremper la moitié du temps|-Changer la solution selon l’étiquette|-Un peigne propre par cliente|+Essuyer du sang à la serviette, sans plus","Clean first, full time, every client.","Nettoyer d’abord, temps complet, chaque cliente."),
 M("Which product disinfects salon tools?","Quel produit désinfecte les outils ?","One with a DIN, for tools|Any strong antibacterial soap|White vinegar, undiluted","Un produit avec DIN, pour outils|Un bon savon antibactérien|Du vinaigre blanc, non dilué","Look for the DIN from Health Canada.","Cherche le DIN de Santé Canada."),
 O("You nick a client’s ear:","Tu coupes l’oreille d’une cliente :","Stop|Put on gloves|Clean and cover the wound|Disinfect every tool touched","Arrêter|Mettre des gants|Nettoyer et couvrir la plaie|Désinfecter chaque outil touché")],
chem:[
 lab("patch"),
 P("Tap what you need before mixing.","Touche ce qu’il faut avant de mélanger.","+Nitrile gloves|+Fresh air|+Plastic bowl|-Metal bowl|-Bare hands","+Gants en nitrile|+Aération|+Bol en plastique|-Bol en métal|-Mains nues","Gloves, air, no metal.","Gants, air, aucun métal."),
 C("My arm got red and itchy where you tested the colour.","Mon bras est rouge et ça pique où tu as testé la couleur.","“Then we don’t colour. See a doctor if it gets worse.”|“A bit of redness is normal. We’ll rinse sooner.”|“I’ll use half the amount and a barrier cream.”","« Alors, pas de couleur. Consulte si ça empire. »|« Un peu de rougeur, c’est normal. On rincera plus tôt. »|« J’en mets la moitié, avec une crème barrière. »","A reaction means no.","Une réaction veut dire non."),
 M("You don’t know if a product gives off harmful fumes. Check…","Tu ignores si un produit dégage des vapeurs nocives. Vérifie…","The safety data sheet|The online reviews|The colour of the bottle","La fiche de données de sécurité|Les avis en ligne|La couleur de la bouteille","Label and data sheet.","L’étiquette et la fiche.")],
safe:[
 O("Product splashes in an eye:","Produit dans un œil :","Rinse at once|Keep rinsing about 15 minutes|Get medical help|Write down what happened","Rincer aussitôt|Continuer environ 15 minutes|Consulter|Noter l’incident"),
 M("A client slips on cut hair. What would have prevented it?","Une cliente glisse sur des cheveux coupés. Qu’est-ce qui l’aurait évité ?","Sweeping right away|A warning by the door|Brighter lights","Balayer aussitôt|Un avis à la porte|Un meilleur éclairage","Sweep and wipe right away.","Balaie et essuie aussitôt."),
 F("Butter or cream is good first aid on an iron burn.","Du beurre ou de la crème, c’est bon sur une brûlure de fer.",false,"Cool running water, no cream.","Eau fraîche courante, pas de crème."),
 B("Where does it go?","Où ça va ?","Fine|Fix it now","Correct|À corriger","0Bleach powder closed, stored apart|1Dryer cord in the sink|1Iron left on over lunch|0Extinguisher you can reach","0Poudre décolorante fermée, à part|1Fil du séchoir dans le lavabo|1Fer allumé pendant le dîner|0Extincteur accessible")],
scalp:[
 B("Chemical service today?","Service chimique aujourd’hui ?","Possible|No","Possible|Non","0Healthy scalp|1Open scratch|1Sunburned scalp|1Oozing skin","0Cuir chevelu sain|1Égratignure ouverte|1Coup de soleil|1Peau suintante"),
 M("How do you tell a nit from a flake?","Comment distinguer une lente d’une pellicule ?","A nit is glued on|A nit is always moving|A flake is always black","La lente est collée|La lente bouge toujours|La pellicule est toujours noire","Flakes slide off.","Les pellicules glissent."),
 C("Is it ringworm? Tell me honestly.","C’est la teigne ? Dis-moi franchement.","“I can’t diagnose. A doctor or pharmacist can.”|“It looks like it. Use an antifungal cream.”|“No, ringworm is always redder than that.”","« Je ne peux pas diagnostiquer. Un médecin ou pharmacien, oui. »|« On dirait bien. Mets une crème antifongique. »|« Non, la teigne est toujours plus rouge. »","You refer, you don’t diagnose.","Tu réfères, sans diagnostiquer."),
 F("You only need a scalp check for a new client.","L’inspection du cuir chevelu, c’est juste pour les nouvelles.",false,"Part the hair every time.","Regarde chaque fois.")],
tricho:[
 J("Match sign and name","Associe signe et nom","Smooth round bald patch|Thick silvery plaques|Oily yellowish flakes|Red and itchy","Rond chauve et lisse|Plaques épaisses argentées|Squames grasses jaunâtres|Rouge, ça pique","Alopecia areata|Psoriasis|Seborrhea|Eczema","Pelade|Psoriasis|Séborrhée|Eczéma"),
 P("Tap what to ask before a chemical service.","Touche ce qu’il faut demander avant un service chimique.","+Allergies|+Medication|+Recent treatments|-Her salary|-Her age, out loud","+Allergies|+Médicaments|+Traitements récents|-Son salaire|-Son âge, à voix haute","Only what affects the service.","Seulement ce qui touche le service."),
 M("Best line for the client’s file?","Meilleure note au dossier ?","“Red patch, left side; advised to consult”|“Eczema, left side; sold her a soothing lotion”|“Scalp problem; client was told to be careful”","« Plaque rouge à gauche ; conseillé de consulter »|« Eczéma à gauche ; lotion apaisante vendue »|« Problème de peau ; cliente avertie »","Facts and follow-up, no diagnosis.","Des faits et un suivi, sans diagnostic."),
 F("Psoriasis spreads from client to client.","Le psoriasis se transmet d’une cliente à l’autre.",false,"It isn’t contagious.","Ce n’est pas contagieux.")],
body:[
 P("Tap every habit that will hurt you.","Touche chaque habitude qui va te blesser.","+Elbows up at the shoulders|+Bent wrists all day|-Chair raised to elbow height|-Small breaks|+Weight on one leg","+Coudes à hauteur d’épaules|+Poignets pliés toute la journée|-Chaise à hauteur de coudes|-Micropauses|+Poids sur une seule jambe","Elbows low, wrists straight, both feet.","Coudes bas, poignets droits, deux pieds."),
 J("Area → fix","Zone → solution","Back|Wrists|Feet|Thumb","Dos|Poignets|Pieds|Pouce","Move the chair|Keep them straight|Closed non-slip shoes|Barely in the ring","Bouger la chaise|Les garder droits|Souliers fermés antidérapants|À peine dans l’anneau"),
 F("The thumb goes deep into its ring for control.","Le pouce entre profondément dans l’anneau.",false,"Barely in: the blade moves freely.","À peine : la lame bouge librement."),
 M("A child sits very low in the chair. You…","Un enfant est très bas dans la chaise. Tu…","Raise the chair or use a booster|Bend at the waist|Kneel for the whole cut","Montes la chaise ou mets un rehausseur|Te penches|Restes à genoux toute la coupe","Bring the head to you.","Amène la tête vers toi.")],
pro:[
 C("(Client whispers) Is it true Julie is getting divorced?","(Cliente, tout bas) C’est vrai que Julie divorce ?","“I’d rather leave that to her.”|“You didn’t hear it from me…”|“Ask her sister!”","« Je préfère laisser ça à elle. »|« Je ne t’ai rien dit, mais… »|« Demande à sa sœur ! »","What clients share stays in the chair.","Les confidences restent à la chaise."),
 B("In the client file?","Dans le dossier client ?","Keep|Leave out","Garder|Exclure","0Colour formula|0Allergies|1Gossip she told you|1Her politics","0Formule de couleur|0Allergies|1Un potin qu’elle a raconté|1Ses opinions politiques"),
 O("You’re running 20 minutes late:","Tu as 20 minutes de retard :","Tell the next client early|Give a realistic time|Offer to wait or rebook|Thank her for her patience","Avertir tôt la suivante|Donner un délai réaliste|Offrir d’attendre ou de reporter|La remercier de sa patience"),
 M("You’re with a client and someone walks in. You…","Tu es avec une cliente et quelqu’un entre. Tu…","Greet them and say you’ll be right there|Ignore them until you’re done|Leave your client’s bleach","Salues et dis que tu arrives|L’ignores jusqu’à la fin|Laisses ta décoloration","Acknowledge everyone.","Salue tout le monde.")],

hair:[
 B("Opens or closes the cuticle?","Ouvre ou ferme la cuticule ?","Opens|Closes","Ouvre|Ferme","0Permanent colour|0Alkaline product|1Acidic rinse|1Product at pH 5","0Couleur permanente|0Produit alcalin|1Rinçage acide|1Produit à pH 5"),
 M("Bleached hair lost its strength. Which layer suffered?","Le cheveu décoloré a perdu sa force. Quelle couche a souffert ?","The cortex|The medulla|The scalp","Le cortex|La moelle|Le cuir chevelu","Strength lives in the cortex.","La force est dans le cortex."),
 F("Shiny hair usually has a flat cuticle.","Un cheveu brillant a souvent la cuticule fermée.",true,"Flat scales reflect light.","Des écailles fermées reflètent la lumière."),
 O("From outside to centre:","De l’extérieur vers le centre :","Cuticle|Cortex|Medulla","Cuticule|Cortex|Moelle")],
read:[
 B("Healthy or warning sign?","Sain ou signal d’alerte ?","Healthy|Warning","Sain|Alerte","0Stretches and springs back|1Gummy when wet|1Snaps at once|1Drinks water instantly","0S’étire et revient|1Gommeux mouillé|1Casse aussitôt|1Boit l’eau aussitôt"),
 M("Her hair is coarse but you can see her scalp. You note…","Ses cheveux sont épais, mais on voit le cuir chevelu. Tu notes…","Coarse texture, low density|Fine texture, high density|High porosity","Texture épaisse, faible densité|Texture fine, forte densité|Forte porosité","Strand size and number are two things.","Grosseur et nombre : deux choses."),
 C("Why does my colour always come out patchy?","Pourquoi ma couleur est toujours inégale ?","“Porous areas grab more. Let’s check yours.”|“The brand is weak. Let’s switch to another.”|“Leave it on longer next time, it’ll even out.”","« Les zones poreuses absorbent plus. Vérifions. »|« La marque est faible. On en change. »|« Laisse-la plus longtemps, ça s’égalisera. »","High porosity takes colour unevenly.","Très poreux : la couleur prend inégalement."),
 F("You look for cowlicks after the cut.","On cherche les rosettes après la coupe.",false,"Before you plan.","Avant de planifier.")],
morph:[
 B("Which face does it help?","Quel visage est-ce que ça aide ?","Round|Long","Rond|Long","0Height on top|0Length below the chin|1A fringe|1Width at the sides","0Hauteur sur le dessus|0Longueur sous le menton|1Une frange|1Largeur aux côtés"),
 M("Pointed chin, wide forehead. You add fullness…","Menton pointu, front large. Tu ajoutes du volume…","At the jaw|At the forehead|On the crown","À la mâchoire|Au front|Au sommet","Heart shape: fullness at the jaw.","Cœur : volume à la mâchoire."),
 C("Will this shade suit me?","Cette teinte va-t-elle me convenir ?","“Let’s look at your skin tone and eyes first.”|“This one sells best, so it’s a safe choice.”|“Warm shades suit everyone in winter.”","« Regardons d’abord ton teint et tes yeux. »|« C’est la plus vendue, donc un choix sûr. »|« Les tons chauds vont à tous l’hiver. »","They guide warm or cool.","Ils guident chaud ou froid."),
 F("The profile and the neck matter as much as the face.","Le profil et le cou comptent autant que le visage.",true,"Read the whole silhouette.","Lis toute la silhouette.")],
consult:[
 B("Open or closed question?","Question ouverte ou fermée ?","Open|Closed","Ouverte|Fermée","0What bugs you about it?|0How do you style it each morning?|1Do you like it short?|1Same as last time?","0Qu’est-ce qui t’agace ?|0Comment le coiffes-tu le matin ?|1Tu l’aimes court ?|1Comme la dernière fois ?"),
 P("Tap the history you need before colour.","Touche l’historique utile avant une couleur.","+Box dye|+Henna|+Allergies|+Keratin treatment|-Favourite film","+Teinture maison|+Henné|+Allergies|+Traitement à la kératine|-Film préféré","Hidden history ruins colour.","Un passé caché ruine la couleur."),
 M("She nods but looks unsure. You…","Elle hoche la tête, mais semble hésiter. Tu…","Repeat the plan and ask again|Start before she changes her mind|Offer a bigger change","Répètes le plan et redemandes|Commences avant qu’elle change d’idée|Proposes plus gros","Get a clear yes.","Obtiens un oui clair."),
 F("The price can wait until the till.","Le prix peut attendre à la caisse.",false,"Plan, length, price, time: before.","Plan, longueur, prix, durée : avant.")],
wash:[
 P("Tap every mistake.","Touche chaque erreur.","+Scrubbing with nails|+Water never tested|-Detangling first|+Conditioner on oily roots|-Shampooing twice","+Frotter avec les ongles|+Eau jamais testée|-Démêler d’abord|+Revitalisant sur racines grasses|-Deux shampoings","Pads, tested water, ends only.","Pulpe, eau testée, pointes seulement."),
 M("Oily scalp, dry ends. Pick the shampoo for…","Racines grasses, pointes sèches. Choisis le shampoing selon…","The scalp first|The ends first|The scent","Le cuir chevelu d’abord|Les pointes d’abord|L’odeur","Then conditioner helps the ends.","Le revitalisant aide ensuite les pointes."),
 M("Her neck hurts on the basin. Fix it:","Elle a mal au cou au lavabo. Corrige :","Lift her head, fold a towel under her neck|Ask her to slide lower|Rinse faster","Soulever sa tête, plier une serviette sous le cou|Lui demander de glisser plus bas|Rincer plus vite","Support fills the gap between neck and basin.","L’appui comble l’espace entre le cou et le lavabo."),
 F("Rinse conditioner until nothing feels slippery.","Rince le revitalisant jusqu’à ce que rien ne glisse.",true,"Residue weighs hair down.","Les résidus alourdissent.")],
care:[
 J("Hair says → you use","Le cheveu dit → tu utilises","Dry|Damaged|Coated","Sec|Abîmé|Enrobé","Moisture mask|Protein|Clarifying wash","Masque hydratant|Protéines|Shampoing clarifiant"),
 C("Is it natural? Then I can’t react, right?","C’est naturel ? Alors aucune réaction possible ?","“Essential oils can. Any allergies?”|“Right, only synthetic products do.”|“Only if your skin is very dry.”","« Les huiles essentielles, oui. Des allergies ? »|« Oui, seul le synthétique fait réagir. »|« Seulement si ta peau est très sèche. »","Natural can still be strong.","Naturel ne veut pas dire doux."),
 O("A treatment:","Un soin :","Say the price, get a yes|Clarify if coated|Apply and massage|Respect the timing|Rinse well","Dire le prix, obtenir un oui|Clarifier si enrobé|Appliquer et masser|Respecter le temps|Bien rincer"),
 F("More protein is always better for damaged hair.","Plus de protéines, c’est toujours mieux.",false,"Too much feels stiff.","Trop = raide et cassant.")],
sell:[
 J("Product fact → example","Fait → exemple","Effect|Contraindication|Guarantee|Cost","Effet|Contre-indication|Garantie|Coût","Less frizz|Contains nuts|30-day return|$24","Moins de frisottis|Contient des noix|Retour 30 jours|24 $"),
 C("My friend loves that oil. Should I get it?","Mon amie adore cette huile. Je la prends ?","“Your hair is fine: a light mist suits it better.”|“Good idea: if it works for her, it’ll work for you.”|“Yes, and use a lot, your hair is dry.”","« Tes cheveux sont fins : une brume légère ira mieux. »|« Bonne idée : si ça marche pour elle, ça ira pour toi. »|« Oui, et mets-en beaucoup. »","Match her hair, not her friend’s.","Selon ses cheveux, pas ceux de l’amie."),
 F("A trend is reason enough to recommend a product.","Une tendance suffit pour recommander un produit.",false,"Only if it suits her.","Seulement si ça lui va."),
 M("She seems interested. Next?","Elle semble intéressée. Ensuite ?","Close the sale simply|Show five more|Change the subject","Conclure simplement|En montrer cinq autres|Changer de sujet","Close when interest shows.","Conclus quand l’intérêt est là.")],

tools:[
 J("Tool → job","Outil → tâche","Straight shears|Thinning shears|Clippers|Clips","Ciseaux droits|Ciseaux à amincir|Tondeuse|Pinces","Cut a line|Remove bulk|Short sides|Hold sections","Couper une ligne|Enlever du volume|Côtés courts|Tenir les sections"),
 F("Oil goes on the pivot.","L’huile va sur le pivot.",true,"After wiping and drying.","Après essuyage et séchage."),
 M("You cut wrapping paper with your shears. Damage?","Tu coupes du papier cadeau avec tes ciseaux. Dommage ?","The edge goes dull|The pivot rusts|None","La lame s’émousse|Le pivot rouille|Aucun","Hair only.","Cheveux seulement."),
 P("Tap what belongs in a starter kit.","Touche ce qui va dans une première trousse.","+Cutting comb|+Clips|+Spray bottle|+Cape|-Fabric scissors","+Peigne de coupe|+Pinces|+Vaporisateur|+Cape|-Ciseaux à tissu","Simple and affordable.","Simple et abordable.")],
map:[
 J("Match area and place","Associe zone et endroit","Nape|Crown|Occipital bone|Fringe","Nuque|Sommet|Os occipital|Frange","Bottom of the back|Top of the head|Bump at the back|Front, over the forehead","Bas de l’arrière|Dessus de la tête|Bosse à l’arrière|Devant, sur le front"),
 M("One side dried while you cut the other. Why does it matter?","Un côté a séché pendant que tu coupais l’autre. Pourquoi c’est important ?","Uneven moisture, uneven cut|It changes the colour|It doesn’t matter","Humidité inégale, coupe inégale|Ça change la couleur|Ça ne change rien","Even moisture, even tension.","Humidité et tension égales."),
 O("Four sections:","Quatre sections :","Comb through|Part forehead to nape|Part ear to ear|Clip each section","Peigner|Séparer front → nuque|Séparer oreille → oreille|Pincer chaque section"),
 F("The guide should show through your subsection.","Le guide doit se voir à travers la sous-section.",true,"If not, go thinner.","Sinon, plus mince.")],
elev:[
 J("Angle → result","Angle → résultat","0°|45°|90°|180°","0°|45°|90°|180°","Blunt line|Weight stacked low|Even layers|Long layers, length kept","Ligne pleine|Poids en bas|Dégradé uniforme|Longues couches, longueur gardée"),
 C("I want it full and heavy at the bottom.","Je le veux plein et lourd en bas.","“Then I won’t lift it: 0°.”|“Then I’ll lift it to 90°.”|“Then I’ll thin the ends.”","« Alors je ne lève pas : 0°. »|« Alors je lève à 90°. »|« Alors j’amincis les pointes. »","0° builds weight.","0° garde le poids."),
 F("45° removes more weight than 90°.","45° enlève plus de poids que 90°.",false,"More lift, less weight.","Plus on lève, moins il y a de poids.")],
guide:[
 B("Which guide?","Quel guide ?","Travelling|Stationary","Mobile|Fixe","0Even layers|1Blunt bob|0A bit of the last cut moves along|1Everything to one spot","0Dégradé uniforme|1Carré net|0Une mèche déjà coupée suit|1Tout au même point"),
 M("You pulled the left side farther back than the right. Result?","Tu as tiré la gauche plus loin en arrière que la droite. Résultat ?","Left is longer in front|Left is shorter in front|No difference","La gauche est plus longue devant|La gauche est plus courte devant|Aucune différence","Farther to travel = longer.","Plus loin à voyager = plus long."),
 O("Each new section:","Chaque nouvelle section :","Take a thin section|Find the guide|Comb to the right direction|Cut to the guide","Prendre une section mince|Trouver le guide|Peigner dans la bonne direction|Couper au guide"),
 F("With a stationary guide, your hand returns to the same spot.","Avec un guide fixe, ta main revient au même point.",true,"Everything comes to one place.","Tout revient au même endroit.")],
cuts:[
 J("Cut → key move","Coupe → geste clé","Bob|Long layers|Short men’s","Carré|Longues couches|Homme court","0°, guide at the nape|Up to the top guide|Guards short to long","0°, guide à la nuque|Vers le guide du dessus|Sabots, court vers long"),
 C("(Client) A 2 on the sides… I think?","(Client) Un 2 sur les côtés… je pense ?","“Let’s start longer and see.”|“A 1 will be cleaner.”|“No guard, then.”","« On commence plus long, puis on voit. »|« Un 1 sera plus net. »|« Sans sabot, alors. »","You can always go shorter.","On peut toujours raccourcir."),
 M("For a bob, the head is…","Pour un carré, la tête est…","Slightly forward|Tilted back|Turned sideways","Un peu penchée en avant|Penchée en arrière|Tournée de côté","So the nape line stays true.","Pour une ligne juste à la nuque."),
 F("Clippers go from longer guards at the bottom to shorter on top.","À la tondeuse, on va du long en bas au court en haut.",false,"Short at the bottom, longer going up.","Court en bas, plus long en montant.")],
texture:[
 P("Tap every mistake.","Touche chaque erreur.","+Razor on dry hair|+Thinning at the roots|+Thinning the hairline|-Shaking the hair and looking again","+Rasoir sur cheveux secs|+Amincir aux racines|+Amincir le contour|-Secouer et regarder","Wet for the razor, away from roots.","Mouillé pour le rasoir, loin des racines."),
 C("Could you do my eyebrows too?","Peux-tu faire mes sourcils aussi ?","“Yes. How much would you like off?”|Start trimming at once|“That’s a doctor’s job.”","« Oui. Combien veux-tu enlever ? »|Couper tout de suite|« C’est le travail d’un médecin. »","Ask first, safe angle.","Demande d’abord, angle sécuritaire."),
 F("Texturizing is best done a little at a time.","On texture un peu à la fois.",true,"Shake, look, then decide.","Secoue, regarde, décide."),
 M("Too much bulk inside, perfect outline. You…","Trop de volume à l’intérieur, contour parfait. Tu…","Thin inside the shape|Recut the outline|Razor the hairline","Amincis à l’intérieur|Recoupes le contour|Passes le rasoir au contour","Leave the outline alone.","Ne touche pas au contour.")],
finish:[
 O("Finishing a cut:","Finir une coupe :","Dry the hair|Cross-check|Fix uneven bits|Brush off hair, show the back","Sécher|Vérification croisée|Corriger les inégalités|Retirer les cheveux, montrer l’arrière"),
 M("The two sides look equal wet. When do you confirm?","Les côtés semblent égaux mouillés. Quand confirmes-tu ?","Once dry, in the mirror|Right away|At her next visit","À sec, au miroir|Tout de suite|À la prochaine visite","Wet hair hides differences.","Le mouillé cache les écarts."),
 F("You show her the back before she stands up.","Tu montres l’arrière avant qu’elle se lève.",true,"Then ask if she’s happy.","Puis demande si ça lui plaît."),
 B("Soft or blunt?","Doux ou net ?","Softens the line|Keeps it blunt","Adoucit la ligne|La garde nette","0Tips up, into the ends|0Point cutting|1Straight across at 0°","0Ciseaux verticaux dans les pointes|0Pointage|1Droit, à 0°")],
beard:[
 P("Tap when you must not shave.","Touche quand il ne faut pas raser.","+Open sores|+Infected bumps|-Three-day stubble|-Dry skin after a warm towel","+Plaies ouvertes|+Boutons infectés|-Barbe de trois jours|-Peau sèche après la serviette chaude","No shave on lesions.","Pas de rasage sur une lésion."),
 O("A beard trim:","Tailler une barbe :","Wash|Dry|Set neckline and cheek lines|Check symmetry","Laver|Sécher|Tracer cou et joues|Vérifier la symétrie"),
 M("The first pass of the razor goes…","La première passe du rasoir va…","With the grain|Against the grain|In circles","Dans le sens du poil|À contre-poil|En cercles","Map growth, stretch the skin.","Lis la pousse, tends la peau."),
 F("Used blades go in the regular trash if wrapped.","Une lame usée va à la poubelle si elle est emballée.",false,"Sharps box.","Contenant à lames.")],
dry:[
 J("Goal → move","But → geste","Shine|Root volume|Natural curls|Hold","Brillance|Volume racine|Boucles naturelles|Tenue","Air down the hair|Lift and dry roots first|Diffuser|Cool shot","Air vers les pointes|Soulever, racines d’abord|Diffuseur|Jet froid"),
 M("Your sections are twice the brush’s width. What happens?","Tes sections font deux fois la brosse. Résultat ?","The edges stay damp and frizzy|It dries more evenly|More shine","Les bords restent humides et frisent|Ça sèche mieux|Plus de brillance","No wider than the brush.","Pas plus large que la brosse."),
 M("The dryer burns her scalp. Fix it:","Le séchoir lui brûle le cuir chevelu. Corrige :","Move it back, keep it moving, less heat|Hold it still, a bit farther|Pull the brush faster","L’éloigner, le garder en mouvement, moins chaud|Le tenir immobile, un peu plus loin|Tirer la brosse plus vite","Heat builds up where the air stays still.","La chaleur s’accumule là où l’air reste immobile."),
 F("You start brushing with soaking wet hair.","On commence le brushing sur cheveux détrempés.",false,"Rough-dry to about 70% first.","Pré-sèche à environ 70 %.")],
heat:[
 B("Lower or higher heat?","Moins ou plus de chaleur ?","Stay low|May need more","Reste bas|Parfois plus","0Fine hair|0Bleached hair|1Coarse virgin hair|0Coloured hair","0Cheveux fins|0Cheveux décolorés|1Cheveux épais et vierges|0Cheveux colorés"),
 P("Tap every mistake.","Touche chaque erreur.","+Iron on damp hair|+Pausing mid-strand|-Heat protectant|-Thin sections|+Starting at maximum","+Fer sur cheveux humides|+S’arrêter en pleine mèche|-Protecteur thermique|-Sections minces|+Commencer au maximum","Dry, moving, low first.","Sec, en mouvement, bas d’abord."),
 M("Five quick passes or one slow, steady one?","Cinq passes rapides ou une lente et constante ?","One clean pass|Five quick ones|It makes no difference","Une passe propre|Cinq rapides|Aucune différence","Less heat in total.","Moins de chaleur au total."),
 F("Heat protectant is only for bleached hair.","Le protecteur, c’est juste pour les cheveux décolorés.",false,"Every time.","Toujours.")],
set:[
 J("Technique → effect","Technique → effet","Small roller|Big roller|Finger waves|Teasing","Petit rouleau|Gros rouleau|Vagues aux doigts|Crêpage","Tight curl|Volume|S shapes|Hold at the base","Boucle serrée|Volume|Formes en S|Tenue à la base"),
 M("Bent, crinkled ends after a roller set. Why?","Pointes pliées après la mise en plis. Pourquoi ?","Ends weren’t wrapped smooth|Rollers were too big|It cooled too long","Pointes mal enroulées|Rouleaux trop gros|Trop refroidi","Wrap ends smooth.","Enroule bien les pointes."),
 F("Finger waves are moulded on wet hair.","Les vagues se moulent sur cheveux mouillés.",true,"With gel, comb and fingers.","Avec gel, peigne et doigts."),
 C("Can you take the rollers out now? I’m in a hurry.","Peux-tu retirer les rouleaux ? Je suis pressée.","“Let it cool first or it won’t hold.”|“Sure, still warm is fine.”|“I’ll spray it wet.”","« Il faut que ça refroidisse pour tenir. »|« Oui, encore chaud, ça va. »|« Je vais le mouiller. »","Dry and cool, then unroll.","Sec et froid, puis dérouler.")],
updo:[
 J("Braid → crossing","Tresse → croisement","French|Dutch","Française|Hollandaise","Over|Under","Dessus|Dessous"),
 O("Build an updo:","Monter un chignon :","Set waves for grip|Tease or braid a base|Pin, crossing two pins|Add flowers, hide fixings","Onduler pour la tenue|Crêper ou tresser une base|Fixer, deux pinces croisées|Ajouter des fleurs, cacher les attaches"),
 M("One pin keeps slipping. You…","Une pince glisse toujours. Tu…","Cross a second over it|Use a bigger flower|Pull the hair tighter","En croises une deuxième|Mets une plus grosse fleur|Tires plus fort","Crossed pins lock.","Croisées, elles se bloquent."),
 F("Freshly washed silky hair grips best.","Des cheveux soyeux fraîchement lavés tiennent le mieux.",false,"Add texture and a set first.","Texture et ondulation d’abord.")],
ext:[
 P("Tap every reason to say no to heavy extensions.","Touche chaque raison de refuser des rallonges lourdes.","+Very fine hair|+Thinning temples|+Fragile, breaking hair|-Thick healthy hair","+Cheveux très fins|+Tempes clairsemées|+Cheveux fragiles qui cassent|-Cheveux épais et sains","Weight pulls.","Le poids tire."),
 M("The extensions look like a step at shoulder length. You…","Les rallonges font une marche aux épaules. Tu…","Cut to blend|Add more|Tie it back","Coupes pour fondre|En ajoutes|Attaches le tout","Cut to blend.","Couper pour fondre."),
 F("You can curl any synthetic wig with a hot iron.","On peut friser toute perruque synthétique au fer.",false,"Only if the label allows heat.","Seulement si l’étiquette le permet."),
 C("How do I look after them?","Comment en prendre soin ?","“Brush from the ends, and come back for maintenance.”|“Brush from the roots, and sleep with your hair wet.”|“Oil the roots every day so they stay soft.”","« Brosse à partir des pointes et reviens pour l’entretien. »|« Brosse depuis la racine et dors les cheveux mouillés. »|« Huile les racines chaque jour pour les garder souples. »","Less pulling, regular checks.","Moins de traction, un suivi.")],

levels:[
 O("Darkest to lightest:","Du plus foncé au plus clair :","Level 1|Level 5|Level 8|Level 10","Hauteur 1|Hauteur 5|Hauteur 8|Hauteur 10"),
 B("Level or tone?","Hauteur ou reflet ?","Level|Tone","Hauteur|Reflet","0How light it is|0Black to blond|1Copper|1Ash","0À quel point c’est clair|0Du noir au blond|1Cuivré|1Cendré"),
 M("She wants to try pink for a month. You suggest…","Elle veut essayer le rose un mois. Tu suggères…","Semi-permanent|Permanent|40 volume","Semi-permanente|Permanente|40 volumes","It coats and fades.","Elle enrobe et s’estompe."),
 F("Demi-permanent lifts two levels.","Le ton sur ton éclaircit de deux tons.",false,"It tones, with little or no lift.","Il nuance, sans vraiment éclaircir.")],
wheel:[
 J("Problem → toner base","Problème → base de patine","Yellow|Orange|Red","Jaune|Orange|Rouge","Violet|Blue|Green","Violet|Bleu|Vert"),
 O("Warmth you meet while lifting dark hair:","Chaleur révélée en éclaircissant du foncé :","Red|Orange|Yellow|Pale yellow","Rouge|Orange|Jaune|Jaune pâle"),
 F("A gold toner cancels yellow.","Une patine dorée annule le jaune.",false,"Violet does. Gold adds warmth.","C’est le violet. Le doré réchauffe.")],
dev:[
 lab("ratio"),lab("ratio"),
 C("Use the 40, it’ll be quicker!","Prends le 40, ça ira plus vite !","“I use the lowest that works. It protects your hair.”|“Okay, but only for half the usual time.”|“I’ll mix some 40 into the 20 to speed it up.”","« Je prends le plus bas qui suffit. Ça protège tes cheveux. »|« D’accord, mais la moitié du temps seulement. »|« J’ajoute du 40 au 20 pour aller plus vite. »","More is not better.","Plus n’est pas mieux."),
 M("Two brands, two mixing ratios. You follow…","Deux marques, deux ratios. Tu suis…","The brand you’re using|The one you know best|An average","La marque utilisée|Celle que tu connais|Une moyenne","Follow the brand’s chart.","Suis la charte de la marque.")],
grey:[
 P("Tap what goes on a formula card.","Touche ce qui va sur une fiche formule.","+Brand and shade|+Grams|+Developer volume|+Minutes|-What you ate","+Marque et teinte|+Grammes|+Volume du révélateur|+Minutes|-Ton dîner","So anyone can redo it.","Pour que n’importe qui le refasse."),
 M("What does a hidden strand test show?","Que montre un test sur mèche cachée ?","Colour, timing and damage|Allergies|Her natural level only","Couleur, temps et dommage|Les allergies|Sa hauteur naturelle seulement","The patch test is the one for allergies.","Pour les allergies, c’est l’autre test."),
 F("Pulling permanent colour through old colour keeps it even.","Étirer la permanente sur l’ancienne couleur l’uniformise.",false,"Old lengths get darker.","Les longueurs foncent."),
 P("Colour done. Tap what you check before she leaves.","Couleur finie. Touche ce que tu vérifies avant son départ.","+Even colour|+No stains on the skin|+No residue|-Her opinion of the last client","+Couleur égale|+Aucune tache sur la peau|+Aucun résidu|-Son avis sur l’autre cliente","And write the formula down.","Et note la formule.")],
foils:[
 C("I want bold, visible stripes.","Je veux des bandes bien visibles.","“Then slices, not a fine weave.”|“Then a very fine weave, close together.”|“Then balayage, painted by hand.”","« Alors des tranches, pas un tissage fin. »|« Alors un tissage très fin et serré. »|« Alors un balayage à main levée. »","Sliced: bold ribbon.","Tranche : ruban marqué."),
 M("Why does the top foil sometimes lift faster?","Pourquoi un papier du dessus va-t-il parfois plus vite ?","Heat differs across the head|Foil is thicker there|Hair is older there","La chaleur varie sur la tête|Le papier est plus épais|Le cheveu y est plus vieux","So check several.","Alors vérifie-en plusieurs."),
 B("Foil or balayage?","Papier ou balayage ?","Foil|Balayage","Papier|Balayage","0Isolates each strand|0More lift|1Painted by hand|1Soft root","0Isole chaque mèche|0Éclaircit plus|1Peint à main levée|1Racine douce"),
 F("You skip the strand test if she’s had highlights before.","On saute le test si elle a déjà eu des mèches.",false,"Hair changes. Test first.","Le cheveu change. Teste d’abord.")],
bleach:[
 P("Tap every reason to stop or refuse.","Touche chaque raison d’arrêter ou de refuser.","+Strand is gummy|+Client says it burns|+Test strand smokes|-Hair lifts evenly","+La mèche est gommeuse|+La cliente dit que ça brûle|+La mèche test fume|-Le cheveu éclaircit également","Rinse first, talk after.","Rince d’abord, parle après."),
 C("Go grab a coffee, I’ll be fine under here.","Va prendre un café, je suis bien ici.","“I stay: I check every few minutes.”|“Thanks! Your timer will ring in 30 minutes.”|“Okay, just call me if it stings.”","« Je reste : je vérifie aux quelques minutes. »|« Merci ! La minuterie sonnera dans 30 minutes. »|« D’accord, appelle-moi si ça pique. »","Never leave bleach.","Ne quitte jamais une décoloration."),
 M("Regrowth touch-up: bleach lands on pale lengths. Risk?","Retouche : le décolorant touche les longueurs pâles. Risque ?","Breakage at the overlap|A darker, warmer band|Nothing, if it’s brief","Casse au chevauchement|Une bande plus foncée|Rien, si c’est bref","New growth only.","La repousse seulement."),
 F("On the scalp, any bleach powder will do.","Sur le cuir chevelu, toute poudre convient.",false,"Only products made for it, 20 vol max.","Produit prévu pour ça, 20 vol max.")],
fix:[
 O("A colour correction:","Une correction :","Ask the full history|Strand test|Quote visits and cost|Remove old colour|Tone or recolour","Demander tout l’historique|Test sur mèche|Annoncer visites et coût|Retirer l’ancienne couleur|Patiner ou recolorer"),
 M("Too-dark artificial colour. What do you try before bleach?","Couleur artificielle trop foncée. Avant le décolorant ?","A colour remover|A darker tint|A protein mask","Un décapant à couleur|Une teinte plus foncée|Un masque aux protéines","Bleach only if needed.","Décolorant au besoin seulement."),
 C("I never put anything on my hair. Well… henna, once.","Je n’ai rien mis. Bon… du henné, une fois.","“Good to know. Strand test before anything.”|“Once is nothing. We can bleach as planned.”|“Henna is natural, so it’s safe to colour over.”","« Bon à savoir. Test sur mèche avant tout. »|« Une fois, ce n’est rien. On décolore comme prévu. »|« Le henné est naturel, donc aucun souci. »","Henna can react.","Le henné peut réagir."),
 F("On platinum hair, brown tint alone can turn khaki.","Sur du platine, un brun seul peut virer au kaki.",true,"Refill warmth first.","Repigmente en chaud d’abord.")],
perm:[
 J("Step → what it does","Étape → effet","Lotion|Rod|Rinse|Neutralizer","Lotion|Bigoudi|Rinçage|Neutralisant","Breaks bonds|Sets the curl size|Removes the lotion|Locks the shape","Brise les ponts|Donne la grosseur|Enlève la lotion|Fixe la forme"),
 M("The perm went limp the next day. Likely skipped?","La permanente est retombée le lendemain. Étape bâclée ?","Full neutralizer time|The cape|The appointment reminder","Le temps complet du neutralisant|La cape|Le rappel de rendez-vous","The neutralizer locks it.","Le neutralisant fixe."),
 B("Perm: go or no?","Permanente : oui ou non ?","Can go ahead|No","On peut|Non","0Healthy virgin hair|1Lye relaxer|1Sore scalp|1Fragile bleached hair","0Cheveu vierge et sain|1Défrisage à la soude|1Cuir chevelu irrité|1Cheveu décoloré et fragile"),
 F("A big rod gives a tight curl.","Un gros bigoudi donne une boucle serrée.",false,"Rod size = curl size.","Grosseur du bigoudi = boucle.")],
relax:[
 P("Tap every reason not to relax.","Touche chaque raison de ne pas défriser.","+Metallic dye history|+Plant dye history|+Irritated scalp|-New growth on healthy hair","+Colorant métallique passé|+Colorant végétal passé|+Cuir chevelu irrité|-Repousse sur cheveu sain","Check before choosing strength.","Vérifie avant de choisir la force."),
 M("The timer hits the maker’s maximum; it isn’t fully straight. You…","Le temps maximum est atteint, pas tout à fait lisse. Tu…","Rinse now|Leave it 5 more minutes|Add heat","Rinces maintenant|Laisses 5 minutes de plus|Ajoutes de la chaleur","Never past the time.","Jamais au-delà du temps."),
 C("My salon’s smoothing makes everyone cough. Is that normal?","Le lissage de mon salon fait tousser tout le monde. Normal ?","“No. It may release formaldehyde: check the data sheet.”|“Yes, all smoothing does that. It fades in an hour.”|“It’s fine as long as the product smells good.”","« Non. Il dégage peut-être du formaldéhyde : lis la fiche. »|« Oui, tous les lissages font ça. Ça passe en une heure. »|« Aucun souci tant que le produit sent bon. »","Read it, ventilate, or say no.","Lis-la, aère, ou refuse."),
 F("Protective cream goes on the hairline, ears and nape.","La crème va au contour, aux oreilles et à la nuque.",true,"Relaxer stays off the skin.","Le défrisant ne touche pas la peau.")],

desk:[
 P("Tap what you repeat before hanging up.","Touche ce que tu répètes avant de raccrocher.","+Name|+Service|+Day and time|-The last client’s name","+Nom|+Service|+Jour et heure|-Le nom de la dernière cliente","Repeat to confirm.","Répète pour confirmer."),
 M("Saturday is full; she’ll take any opening. What do you write on the waiting list?","Samedi est plein ; elle prendrait n’importe quelle place. Qu’écris-tu sur la liste d’attente ?","Name, number, service, free times|Her first name only|Name and “Saturday”","Nom, numéro, service, disponibilités|Son prénom seulement|Nom et « samedi »","With those four, one call fills a cancellation.","Avec ces quatre infos, un seul appel comble une annulation."),
 O("Receiving a delivery:","Recevoir une livraison :","Compare with the order|Look for damage|Note any problem|Sign","Comparer à la commande|Vérifier les dommages|Noter tout problème|Signer"),
 F("You can leave the till open while you shampoo.","On peut laisser la caisse ouverte pendant un shampoing.",false,"Never open or alone.","Jamais ouverte ou seule.")],
manage:[
 lab("tax"),
 B("Which shelf spot?","Quelle place en tablette ?","Front|Back","Devant|Derrière","0Expires in March|1Expires next year|0Opened first|1Arrived today","0Expire en mars|1Expire l’an prochain|0Ouvert en premier|1Arrivé aujourd’hui"),
 M("Your target clients are students. Best promo?","Ta clientèle cible : des étudiantes. Meilleure promo ?","Weekday student price, on social media|Senior Tuesday, in the paper|No promo, ever","Prix étudiant en semaine, sur les réseaux|Mardi des aînés, au journal|Jamais de promo","Target first, then platform.","La cible d’abord, puis la plateforme."),
 F("Counting the float once a month is enough.","Compter le fonds de caisse une fois par mois suffit.",false,"Every day.","Chaque jour.")],
clients:[
 O("An unhappy client:","Une cliente déçue :","Thank her for telling you|Listen|Bring her back|Fix it","La remercier de le dire|Écouter|La faire revenir|Corriger"),
 B("Recommend or push?","Conseiller ou forcer ?","Recommend|Push","Conseiller|Forcer","0One spray for her flat roots|0Showing how to use it|1Five products at the till|1“You really need this”","0Un vaporisateur pour ses racines plates|0Montrer comment l’utiliser|1Cinq produits à la caisse|1« Il te faut absolument ça »"),
 C("See you… whenever!","À un de ces jours !","“Six weeks from now, same time?”|“Bye!”|“You should come more.”","« Dans six semaines, même heure ? »|« Bye ! »|« Tu devrais venir plus. »","Rebook before she leaves.","Reprends rendez-vous avant qu’elle parte."),
 F("Fixing a cut she dislikes loses you money in the long run.","Corriger une coupe te fait perdre de l’argent à la longue.",false,"It keeps the client.","Ça garde la cliente.")],
hired:[
 P("Tap what goes in your portfolio.","Touche ce qui va dans ton portfolio.","+Sharp daylight photos|+Before/after shots|-Blurry night photos|-Photos from the internet","+Photos nettes au jour|+Des avant/après|-Photos floues de nuit|-Photos prises sur Internet","6–8 of your own, sharp.","6 à 8, à toi, nettes."),
 O("Landing a salon:","Décrocher un salon :","Build your portfolio|Walk in at a quiet hour|Follow up three days later|Check the offer before saying yes","Monter ton portfolio|Passer à une heure calme|Relancer trois jours après|Vérifier l’offre avant de dire oui"),
 C("(Owner) We’re not hiring right now.","(Patronne) On n’embauche pas en ce moment.","“May I leave my CV and check back?”|“When will you be? I need an answer.”|“Then could you train me for free?”","« Puis-je laisser mon CV et repasser ? »|« Quand, alors ? Il me faut une réponse. »|« Pourriez-vous me former gratuitement ? »","Warm and short.","Court et chaleureux."),
 F("Saturday noon is the best time to meet an owner.","Samedi midi, c’est le meilleur moment pour voir la patronne.",false,"Tuesday to Thursday, quiet hours.","Mardi à jeudi, heures calmes.")],
look:[
 B("Shows you’re ready, or hurts you?","Ça t’aide, ou ça te nuit ?","Helps|Hurts","Aide|Nuit","0Roots done last week|0Black top, lint-free|1Chipped nail polish|1Strong perfume","0Repousse faite la semaine passée|0Haut noir sans peluches|1Vernis écaillé|1Parfum fort"),
 M("You can’t tell how the team dresses. Safest choice?","Impossible de voir comment l’équipe s’habille. Choix le plus sûr ?","Clean black basics|Something bright|A party dress","Des basiques noirs propres|Une couleur vive|Une robe de soirée","Then adjust once you’ve seen them.","Ajuste après les avoir vus."),
 F("Just dropping off a CV? How you look doesn’t matter.","Tu déposes seulement un CV ? Ton apparence ne compte pas.",false,"The front desk tells the owner what they saw.","L’accueil raconte à la patronne ce qu’il a vu.")],
trial:[
 P("Tap what goes in your bag.","Touche ce qui va dans ton sac.","+Comb and clips|+Notebook|+Water and a snack|-Your own bleach","+Peigne et pinces|+Carnet de notes|+Eau et collation|-Ton propre décolorant","Salon products stay the salon’s call.","Les produits, c’est le salon qui décide."),
 C("(Client) Can you just rinse me? My stylist is busy.","(Cliente) Peux-tu me rincer ? Ma coiffeuse est occupée.","“Let me ask her right now.”|“Sure, come with me.”|“Sorry, I only sweep.”","« Je lui demande tout de suite. »|« Bien sûr, venez. »|« Désolée, moi je balaie. »","Helpful, and still safe.","Serviable, et prudent."),
 M("Nothing to do for ten minutes. You…","Rien à faire pendant dix minutes. Tu…","Look for towels, bottles, floor|Sit and check your phone|Wait by the door","Regardes serviettes, flacons, plancher|T’assois avec ton téléphone|Attends près de la porte","There is always a next useful thing.","Il y a toujours une chose utile à faire.")],
papers:[
 J("Paper to purpose","Papier et utilité","TD1|TP-1015.3|PAMT booklet|Pay slip","TD1|TP-1015.3|Carnet du PAMT|Bulletin de paie","Federal tax withheld|Quebec tax withheld|Proof of signed skills|Check hours and rate","Impôt fédéral retenu|Impôt du Québec retenu|Preuve des compétences signées|Vérifier heures et taux"),
 M("An online ad asks for your SIN “to apply”. You…","Une annonce demande ton NAS « pour postuler ». Tu…","Don’t send it: only once hired|Send it, it speeds things up|Send only the last digits","Ne l’envoies pas : seulement une fois embauchée|L’envoies, ça accélère|Envoies les derniers chiffres","It’s a common identity-theft trick.","C’est une ruse courante de vol d’identité."),
 F("You can already shampoo well. It’s worth telling the PAMT agent.","Tu fais déjà de bons shampoings. Ça vaut la peine de le dire à l’agent du PAMT.",true,"The plan lists skills to learn and skills to verify.","Le plan distingue les compétences à acquérir et à vérifier.")],
redseal:[
 O("The hair’s cycle:","Le cycle du cheveu :","Anagen|Catagen|Telogen","Anagène|Catagène|Télogène"),
 C("I find hairs in my brush every day. Am I going bald?","Il y a des cheveux dans ma brosse chaque jour. Je deviens chauve ?","“Some daily loss is normal.”|“It’s a sign of alopecia.”|“Yes, brush less often.”","« Un peu chaque jour, c’est normal. »|« C’est un signe d’alopécie. »|« Oui, brosse-toi moins souvent. »","Sudden patches are another story: refer.","Des plaques soudaines : réfère."),
 P("Tap what dries and dulls hair.","Touche ce qui assèche et ternit.","+Sun|+Hard water|+Wind|-Cool rinse","+Soleil|+Eau dure|+Vent|-Rinçage frais","Outside damage adds up.","Les dommages s’accumulent."),
 M("Before colouring a beard, you…","Avant de colorer une barbe, tu…","Patch test and use the right product|Use leftover hair colour|Leave it on longer","Fais un test et prends le bon produit|Prends un reste de coloration|Laisses poser plus longtemps","Short watch, strand check.","Surveillance, mèche témoin."),
 M("Red Seal written exam: 120 questions. How many right to pass?","Examen écrit du Sceau rouge : 120 questions. Combien de bonnes réponses ?","84|60|108","84|60|108","70% of 120.","70 % de 120."),
 F("The Red Seal is required to work in Quebec.","Le Sceau rouge est obligatoire pour travailler au Québec.",false,"It’s an extra, handy if you move province.","C’est un plus, utile si tu changes de province.")],
grad:[
 C("Bleach me today. My scalp is a bit raw from scratching.","Décolore-moi aujourd’hui. Mon cuir chevelu est un peu à vif.","“Not on broken skin. Let’s book when it heals.”|“I’ll put cream on the raw spots first.”|“I’ll use 10 volume, it’s gentler.”","« Pas sur une peau abîmée. On reporte après guérison. »|« Je mets d’abord de la crème sur les plaies. »|« Je prends du 10 volumes, c’est plus doux. »","No chemicals on a sore scalp.","Aucun chimique sur une peau irritée."),
 B("Do it, or ask your mentor first?","Y aller, ou demander d’abord ?","Go|Ask first","Vas-y|Demande","0Usual trim|1First colour correction|1Unknown chemical history|0Wash and blow-dry","0Petite coupe habituelle|1Première correction de couleur|1Passé chimique inconnu|0Shampoing et brushing"),
 O("Any new client:","Toute nouvelle cliente :","Greet|Consult|Check hair and scalp|Confirm plan and price|Start","Accueillir|Consulter|Vérifier cheveux et cuir chevelu|Confirmer plan et prix|Commencer"),
 lab("patch"),lab("ratio")]
};
for(const w of WORLDS)for(const l of w.lessons){
  if(EXAMPLES[l.id])l.cards.push(EXAMPLES[l.id]);
  l.ask=Math.max(4,l.games.length); // questions per visit; the first visit asks the original ones
  l.games.push(...MORE[l.id]);
}
if(typeof module!=="undefined")module.exports={WORLDS,GEN,MORE};
