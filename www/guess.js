// "Guess first": one gap per lesson card, filled by tapping. Line = card;right|wrong|wrong in English;the same in French.
// The right words must stand in the same bullet of that card in both languages (tools/check.js enforces it).
const GUESS_TXT=`
#pamt_how
0;free|$500 a year|paid by you;gratuit|500 $ par an|à tes frais
1;The employer|You|Your mentor;L’employeur|Toi|Ta compagne
2;24 months|6 months|5 years;24 mois|6 mois|5 ans
#pamt_mentor
0;8 years|2 years|15 years;8 ans|2 ans|15 ans
1;It’s yours|It’s the salon’s|It’s the agent’s;Il est à toi|Il est au salon|Il est à l’agent
2;All 8|Any 4|All 12;Les 8|4 des|Les 12
3;Yes, if she has fewer than 2 apprentices|No, she needs 8|Yes, in every case;Oui, si elle a moins de 2 apprenties|Non, il lui faut 8 ans|Oui, dans tous les cas
#pamt_book
0;shampoo and hair care|colour and bleach|cutting;shampoing et soin|couleur et décoloration|les coupes
1;Quality|Speed|Your till;la qualité|la vitesse|ta caisse
3;virgin and coloured hair|virgin hair only|white hair only;vierges et colorés|vierges seulement|blancs seulement
4;three signatures|one signature|no signature;trois signatures|une signature|aucune signature
#pamt_pay
0;Tips don’t count|Tips count|Half the tips count;sans compter les pourboires|en comptant les pourboires|avec la moitié des pourboires
1;3 hours’ pay|nothing|the full day;3 h payées|rien|toute la journée
2;40 hours|30 hours|45 hours;40 h|30 h|45 h
3;4%|2%|10%;4 %|2 %|10 %
4;The salon adds $35|You get $380|The salon adds $15;Le salon ajoute 35 $|Tu reçois 380 $|Le salon ajoute 15 $
#pamt_rights
0;your written OK|a phone call|a day’s notice;ton accord écrit|un appel|un jour d’avis
1;no wage, no PAMT|a wage and PAMT|PAMT but no wage;pas de salaire, pas de PAMT|un salaire et le PAMT|le PAMT sans salaire
2;in writing|spoken|on a sign;écrite|verbale|affichée
4;far too wide|perfectly normal|too short;bien trop large|tout à fait normale|trop courte
#pamt_law
0;45 days|1 week|5 years;45 jours|1 semaine|5 ans
2;2 days|10 days|no days;2 jours|10 jours|aucun jour
3;2 hours|10 minutes|4 hours;2 heures|10 minutes|4 heures
4;$13.30|$16.60|$20;13,30 $|16,60 $|20 $
#pamt_health
0;90%|50%|100%;90 %|50 %|100 %
1;Gloves|Hot water|Bare hands;Gants|Eau chaude|Mains nues
2;Rinse a client’s product first|Leave at once|Call the newspaper;Rince d’abord le produit de la cliente|Pars aussitôt|Appelle le journal
3;safer tasks|a raise|a new mentor;tâches sûres|augmentation|nouvelle compagne
#pamt_exit
0;Signed skills stay signed|You start over|Skills expire in a month;Ce qui est signé reste signé|Tu recommences à zéro|Tout expire dans un mois
1;1 week’s|1 day’s|2 months’;1 semaine|1 jour|2 mois
2;it’s not a permit|you need it to work|it expires yearly;pas un permis|obligatoire pour travailler|à refaire chaque année
3;2 weeks’ notice|no notice|2 months’ notice;2 semaines de préavis|aucun préavis|2 mois de préavis
#pamt_fit
2;goes to them, not you|goes to you|is split in two;va au salon, pas à toi|va à toi|se partage en deux
3;not job security|a job for life|a two-year contract;il ne garantit pas l’emploi|il garantit un emploi à vie|il garantit un contrat de deux ans
#law
0;60 days|5 days|a year;60 jours|5 jours|un an
1;$30,000|$5,000|$100,000;30 000 $|5 000 $|100 000 $
2;isn’t a yes for Instagram|covers everything|lasts one day;ne veut pas dire oui à Instagram|couvre tout|dure un jour
#homesalon
0;the city|the CQP committee|your bank;la ville|le comité du CQP|ta banque
1;25%|75%|10%;25 %|75 %|10 %
2;not lit|lit at night|flashing;non éclairée|éclairée le soir|clignotante
#clean
0;soap and water|a dry cloth|hairspray;l’eau savonneuse|sec|l’air comprimé
1;8 digits|3 digits|12 digits;8 chiffres|3 chiffres|12 chiffres
2;every tool it touched|only the blade|nothing else;chaque outil touché|seulement la lame|rien d’autre
#chem
1;metal|plastic|glass;métal|plastique|verre
2;even in regulars|only in new clients|only in children;même chez une habituée|seulement chez une nouvelle|seulement chez un enfant
3;Thursday|Friday|Saturday morning;jeudi|vendredi|samedi matin
#safe
0;on day one|after a year|when it happens;le premier jour|après un an|quand ça arrive
1;lukewarm|very hot|icy;tiède|très chaude|glacée
2;unplug|tape it|keep going;débranche|mets du ruban|continue
3;Fresh towel|Same towel|No towel;Serviette propre|Même serviette|Aucune serviette
#react
0;lukewarm|ice-cold|very hot;tiède|glacée|très chaude
1;trouble breathing|a yawn|a pink ear;difficulté à respirer|un bâillement|une oreille rose
2;72 hours|5 minutes|2 weeks;72 heures|5 minutes|2 semaines
3;styptic pencil|gauze|glove;crayon hémostatique|pansement|gant
#firstaid
0;while you rinse|the next day|after work;pendant le rinçage|le lendemain|après le travail
1;9 parts water|1 part water|100 parts water;9 parts d’eau|1 part d’eau|100 parts d’eau
2;2 hours|2 weeks|2 days;2 heures|2 semaines|2 jours
3;hard, puncture-proof box|paper bag|recycling bin;contenant rigide qui ne se perce pas|sac de papier|bac bleu
4;accident register|client’s file|tip jar;registre des accidents|dossier de la cliente|pot à pourboires
#scalp
0;a few places|one place|no place;quelques endroits|un seul endroit|la raie seulement
1;pharmacist or doctor|another salon|the front desk;pharmacien ou médecin|salon voisin|comptoir
2;irritated scalp|clean scalp|dry hair;cuir chevelu irrité|cuir chevelu propre|cheveu sec
#tricho
1;smooth round patches|silvery plaques|loose flakes;ronds lisses|plaques argentées|squames libres
2;health professional|stronger shampoo|lighter colour;professionnel de la santé|shampoing plus fort|couleur plus pâle
#calls
0;it adds colour, it doesn’t bleach|it bleaches again|it strips colour;elle ajoute du reflet, elle ne décolore pas|elle redécolore|elle décape
1;henna|a trim|a ponytail;henné|une coupe|une queue de cheval
2;gummy|shiny|curly;gommeuse|brillante|bouclée
3;no service at all|cut only|colour only;aucun service|coupe seulement|couleur seulement
4;2002|1975|2020;2002|1975|2020
5;never a disease name|then name the disease|then ask the waiting room;jamais un nom de maladie|puis nomme la maladie|puis demande à la salle
#prices
0;The lower price|The higher price|The average;plus bas prix|plus haut prix|dernier prix
1;before tax|after tax|with the tip;avant taxes|après taxes|avec le pourboire
2;restaurants|salons|everyone;les restaurants|les salons|tout le monde
3;$5|$50|$1;5 $|50 $|1 $
4;always applies, free|lasts one day|costs extra;s’applique toujours, sans frais|dure un jour|coûte plus cher
#rights
0;in French|in any language|in writing only;en français|dans n’importe quelle langue|par écrit seulement
1;length or time|gender|age;la longueur ou le temps|le genre|l’âge
2;a clear yes|a deposit|her card number;un oui clair|un dépôt|son numéro de carte
3;14|10|18;14 ans|10 ans|18 ans
4;every time|once a year|only if she complains;chaque fois|une fois par an|si elle se plaint
#body
0;stays still|moves too|stays open;reste immobile|bouge aussi|reste ouverte
1;elbow height|knee height|chin height;hauteur de tes coudes|hauteur de tes genoux|hauteur de ton menton
#pro
0;“vous”|“tu”|“hey”;« vous »|« tu »|« allo toi »
1;stays in the chair|goes in the group chat|goes to the boss;restent à la chaise|vont dans le groupe|vont à la patronne
2;10 minutes|1 hour|1 minute;10 minutes|1 heure|1 minute
#hair
0;shiny|dull|brittle;brillance|cheveu terne|cheveu cassant
1;Strength, stretch and natural colour|Only shine|Only oil;Force, élasticité et couleur naturelle|Seulement la brillance|Seulement le sébum
2;4.5–5.5|7–8|9–10;4,5–5,5|7–8|9–10
#read
0;how many strands|how thick each strand is|how long it is;combien de cheveux|quelle grosseur de fil|quelle longueur
1;unevenly|perfectly|never;inégale|parfaite|très lente
2;springs back|stays long|snaps;revient|reste long|casse
#morph
1;height and length|width|a heavy fringe;hauteur|largeur|frange lourde
2;undertone|nail colour|height;Sous-ton|Vernis|Grandeur
#consult
1;photos|a deposit|her age;photos|un dépôt|son âge
2;Get a yes|Skip the price|Start right away;Obtiens un oui|Saute le prix|Commence aussitôt
3;$65 plus tax|“we’ll see”|cheap;65 $ plus taxes|« on verra »|pas cher
#wash
0;from the ends up|from the roots down|from the middle;en partant des pointes|en partant des racines|en partant du milieu
1;Never nails|Nails, gently|Nails at the nape;Jamais les ongles|Les ongles, doucement|Les ongles à la nuque
2;off the roots|roots first|scalp only;pas aux racines|racines d’abord|cuir chevelu surtout
#care
0;Clarify first|Add oil|Use more mask;Clarifie d’abord|Ajoute de l’huile|Mets plus de masque
1;stiff|silky|wavy;raide et cassant|doux et souple|plus foncé
2;pregnancy|her job|her haircut;grossesse|emploi|coupe
3;a yes first|a tip first|a receipt first;un oui avant|un pourboire avant|un reçu avant
#sell
0;contraindications|celebrity fans|the colour of the jar;contre-indications|vedettes|couleur du pot
1;Show it while you use it|Hide the price|Push twice;Montre-le en l’utilisant|Cache le prix|Insiste deux fois
#tools
0;paper or fabric|wet hair|thick hair;papier ni tissu|cheveux mouillés|cheveux épais
2;Check the screw first|Sharpen at once|Buy new ones;Vérifie d’abord la vis|Affûte aussitôt|Achètes-en d’autres
#map
0;back bump|hairline|ear tip;bosse|contour|oreille
1;ear to ear|nose to chin|eye to eye;oreille → oreille|nez → menton|œil → œil
2;see your guide through|hold with two hands|stand on their own;voir le guide à travers|tenir à deux mains|tenir debout
#elev
0;weight|layers|curls;Poids|Dégradé|Boucle
1;low|at the crown|on the fringe;en bas|au sommet|sur la frange
2;180°|0°|45°;180°|0°|45°
3;→ 0°|→ 90°|→ 180°;→ 0°|→ 90°|→ 180°
#clipper
0;Too loose|Too tight|Too oily;Trop lâche|Trop serrée|Trop huilée
1;dry hair|wet hair|soapy hair;cheveux secs|cheveux mouillés|cheveux savonneux
2;makes it show|hides it|shrinks it;la fait ressortir|la cache|la réduit
3;longer|thinner|curlier;plus long|plus mince|plus frisé
#guide
0;moves with you|stays put|is thrown away;te suit|reste en place|est jetée
1;It doesn’t move|It travels|It gets shorter;Il ne bouge pas|Il se déplace|Il raccourcit
2;longer|shorter|blunter;plus long|plus court|plus carré
#cuts
0;nape guide|crown guide|fringe guide;guide à la nuque|guide au sommet|guide à la frange
1;180°|0°|45°;180°|0°|45°
2;longer guard|shorter guard|bare blade;sabot plus long|sabot plus court|lame nue
#texture
0;Stay off the roots|Start at the roots|Cut the hairline;Loin des racines|Près des racines|Sur les racines
1;wet|dry|oily;mouillés|secs|gras
2;look again|keep going|start at the root;regarde|continue|recommence
3;leave it longer|shave it|cut it against the growth;laisse plus long|rase-la|coupe à contresens
#finish
0;softer line|harder line|longer line;ligne douce|ligne dure|ligne plus longue
1;jumps up|drops down|stays put;remonte|descend|reste en place
2;dry|wet|half-wet;à sec|mouillé|à moitié sec
#cutfix
0;same moisture|wet on one side|bone dry on top;même humidité|mouillé d’un côté|sec sur le dessus
1;Trim the long side|Cut both sides|Cut the short side;Coupe le côté long|Coupe les deux côtés|Coupe le côté court
2;short spot|long side|lengths;trop court|trop long|mouillé
3;the longest tips|the top layer|the roots;les bouts les plus longs|la couche du dessus|les racines
4;1 cm|5 cm|3 mm;1 cm|5 cm|3 mm
#beard
0;no shave on lesions|shave gently on lesions|shave lesions first;pas de rasage sur une lésion|rase doucement une lésion|commence par la lésion
1;with the grain|against the grain|across the grain;dans le sens du poil|à rebrousse-poil|de travers
#dry
0;70%|20%|100%;70 %|20 %|100 %
1;your brush|your hand|her ear;la brosse|ta main|son oreille
2;root to tip|tip to root|side to side;racine → pointe|pointe → racine|de côté
#heat
0;water boiling inside|the protectant working|perfect heat;l’eau bout dedans|le protecteur agit|chaleur parfaite
1;150–180 °C|60–80 °C|220–240 °C;150–180 °C|60–80 °C|220–240 °C
2;steady motion|long stops|tiny jumps;mouvement constant|longs arrêts|petits sauts
#set
0;tight curl|loose wave|straight hair;boucle serrée|grande vague|cheveu raide
1;let cool|unroll hot|spray water;refroidir|dérouler chaud|mouiller
2;toward the root|toward the tip|sideways;vers la racine|vers la pointe|de côté
3;Dry before touching|Touch while wet|Brush at once;Sec avant d’y toucher|Touche-le mouillé|Brosse aussitôt
#updo
0;(cross under)|(no crossing)|(four strands);(dessous)|(sans croiser)|(à quatre)
1;dry and cool|warm|damp;sec et refroidi|tiède|humide
2;cross two pins|use one long pin|glue it;croise deux pinces|mets une seule pince|colle le tout
#products
0;body before the dryer|a wet look|shiny ends;du corps avant le séchoir|effet mouillé|pointes brillantes
1;a little|a handful|half the jar;un peu|une poignée|la moitié
2;wet|dry|cold;mouillée|sèche|froide
3;most volume|flat roots|no curl;volume maximal|racines plates|aucune boucle
4;no conditioner|extra conditioner|oil;sans revitalisant|avec revitalisant|avec de l’huile
#ext
0;no dye|dye freely|bleach first;pas de teinture|teinture permise|décolore d’abord
1;weight|colour|shampoo;poids|reflet|shampoing
2;from ends|from roots|only when wet;des pointes|des racines|mouillées
#levels
0;5 = light brown|5 = black|5 = platinum;5 = châtain clair|5 = noir|5 = platine
1;colour family|strength|brand;famille|force|marque
2;lifts and covers grey|only coats|washes out tonight;éclaircit et couvre les blancs|enrobe seulement|part ce soir
#wheel
0;Blue|Green|Violet;Bleu|Vert|Violet
1;red|green|blue;rouge|vert|bleu
2;blue-based|gold-based|red-based;base bleue|base dorée|base rouge
#dev
0;1 to 2 levels|4 to 5 levels|no lift at all;1 à 2 tons|4 à 5 tons|aucun ton
1;the lowest|the strongest|40 vol;le plus bas|le plus fort|du 40 vol
2;75 g|50 g|100 g;75 g|50 g|100 g
#colourplan
0;percentage of white hair|length of her nails|brand of shampoo;pourcentage de cheveux blancs|prix du shampoing|nom du produit
1;Roots last|Roots first|Roots never;Les racines en dernier|Les racines en premier|Jamais les racines
2;dry bleach stops lifting|dry bleach lifts faster|dry bleach turns violet;un décolorant sec n’éclaircit plus|un décolorant sec va plus vite|un décolorant sec devient violet
3;level 9|level 5|level 3;autour de 9|autour de 5|autour de 3
4;hairline|nape only|ends;contour|sommet|bout
#grey
0;natural (N) shade|fashion shade alone|violet toner;teinte naturelle (N)|teinte mode seule|patine violette
1;Hidden strand|Whole fringe|Front strand;mèche cachée|frange entière|mèche du devant
2;minutes|her age|the weather;minutes|âge|météo
#foils
0;soft blend|bold ribbon|solid block;fondu|ruban marqué|bloc uni
1;lifts more|lifts less|doesn’t lift;éclaircit plus|éclaircit moins|n’éclaircit pas
2;several foils|one foil|the clock only;plusieurs papiers|un seul papier|l’heure seulement
#bleach
0;Never leave|Leave at 10 min|Come back at the end;Ne quitte jamais|Pars 10 min|Reviens à la fin
1;20 vol max|30 vol max|40 vol max;20 vol max|30 vol max|40 vol max
2;metal salts|lemon|vitamins;sels métalliques|citron|vitamines
3;rinse, stop|add heat|wait longer;rince, arrête|ajoute de la chaleur|attends encore
#fix
1;artificial pigment|natural pigment|grey hair;pigment artificiel|pigment naturel|cheveux blancs
2;khaki|platinum|copper;kaki|platine|cuivré
4;three visits|one hour|today;trois visites|une heure|aujourd’hui
#rescue
0;Cooler tone|Warmer tone|Bleach;Reflet plus froid|Reflet plus chaud|Décolorant
1;It can’t make hair lighter|It lifts 2 levels|It removes dye;Elle n’éclaircit pas|Elle éclaircit de 2 tons|Elle décape
2;drink colour|repel colour|need no care;boivent la couleur|repoussent la couleur|ne prennent rien
3;chelating shampoo|violet toner|more bleach;shampoing chélateur|patine violette|encore du décolorant
4;daylight|candlelight|a dark room;lumière du jour|lumière jaune|noirceur
#perm
0;disulfide|sugar|water;disulfures|sucrés|d’eau
1;neutralizer|shampoo|conditioner;neutralisant|shampoing|revitalisant
2;thio|water|conditioner;thio|eau|revitalisant
#permpro
0;past the tips|at the root|in the middle;dépasse les bouts|s’arrête avant les bouts|reste à la racine
1;Brick pattern|Straight rows|One big row;En briques|En lignes droites|En une seule rangée
2;twisted elastic|flat elastic|cool towel;élastique tordu|élastique à plat|linge frais
3;no heat|high heat|a flat iron;sans chaleur|chaleur forte|fer plat
4;Blot each rod first|Remove the rods|Add more lotion;Éponge chaque bigoudi d’abord|Retire les bigoudis|Remets de la lotion
#relax
1;New growth only|Root to tip|Ends only;Repousse seulement|De la racine à la pointe|Pointes seulement
2;neutralize|bleach|dry;neutralise|décolore|sèche
3;0.01%|1%|10%;0,01 %|1 %|10 %
#desk
1;before signing|a week later|never;Avant de signer|Une semaine plus tard|Après la vente
#manage
1;9.975%|5%|15%;9,975 %|5 %|15 %
2;target clients|competitors’ dogs|lucky number;clientèle cible|voisins|chance
3;$80.48|$73.50|$75;80,48 $|73,50 $|75 $
#clients
1;One product|Five products|The dearest product;Un produit|Cinq produits|Le produit le plus cher
2;before she leaves|a year later|if she asks;avant qu’elle parte|un an plus tard|si elle demande
3;bring her back and fix it|block her number|argue;fais-la revenir et corrige|bloque son numéro|argumente
#redo
0;even if she hasn’t noticed|only if she notices|after she pays;même si elle n’a rien vu|seulement si elle le voit|après le paiement
1;before you touch it|after you try|only if it’s worse;avant d’y toucher|après un essai|si c’est pire
3;the owner decides|you decide|nobody decides;la patronne décide|tu décides|personne ne décide
#hired
0;6–8|1|40;6 à 8|1|40
1;Tuesday–Thursday|Saturday noon|Friday evening;Mardi à jeudi|Samedi midi|Vendredi soir
2;Three days later|The same night|A month later;Trois jours après|Le soir même|Un mois après
#look
0;one notch neater|one notch louder|one size bigger;un cran plus soigné|un cran plus voyant|une taille de plus
1;No fragrance|Strong fragrance|Two fragrances;Pas de parfum|Beaucoup de parfum|Deux parfums
2;only your own work|celebrity photos|other salons’ work;seulement ton travail|des photos de vedettes|le travail des autres
#trial
0;paid work|a favour|a class;du travail payé|un service|un cours
1;Ask before you touch|Touch, then ask|Wait for a client to ask;Demande avant de toucher|Touche, puis demande|Attends avant de parler
2;Write it down|Argue|Forget it;Note-le|Discute|Oublie
#papers
0;3 days|3 months|1 hour;3 jours|3 mois|1 heure
1;one only|both|neither;un seul|tous les deux|aucun
3;Keep them all|Shred them|Keep the last one;Garde-les tous|Déchiquette-les|Garde le dernier
4;Off limits|Fine|Required;Interdit|Permis|Obligatoire
#redseal
0;growth (anagen)|growth (telogen)|growth (catagen);croissance (anagène)|croissance (télogène)|croissance (catagène)
3;blindness risk|brighter brows|dry skin;risque de cécité|sourcils plus vifs|peau sèche
4;70%|50%|95%;70 %|50 %|95 %
#grad
0;test, ask your mentor, or say no|guess|start anyway;teste, demande à ta compagne, ou refuse|devine|commence quand même
`;
const GUESS={};
{let id="";for(const r of GUESS_TXT.trim().split("\n"))if(r[0]==="#")id=r.slice(1);else{const [i,en,fr]=r.split(";"),f=fr.split("|");GUESS[id+":"+i]=en.split("|").map((x,k)=>[x,f[k]])}}
if(typeof module!=="undefined")module.exports={GUESS};
