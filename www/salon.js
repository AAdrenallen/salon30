// Drawings, hands-on labs and the "open the salon" game. Loaded before app.js, whose helpers it uses at run time.

/* ---------- drawings ---------- */
const UNDER={3:"#3a1410",4:"#5b1d12",5:"#8a2f16",6:"#c4521b",7:"#e07f25",8:"#f0a83a",9:"#f7d560",10:"#fbf0ba",11:"#fff"}; // warmth uncovered while lifting
const LOOKS=()=>({skin:any(SKINS),cape:any(["#f472a8","#9d78f0","#4fc3b0","#5aa9f0"])});
let faceN=0;
// a steady face per question, so the same client does not change between taps
const extra=()=>person({skin:SKINS[++faceN%5],hair:LEVEL_HEX[1+faceN*3%9],style:["long","bob","even","short","layers"][faceN%5],curly:faceN%3===0},"calm",96);

const HEAD_SIDE=`<path d="M116 200V150Q94 153 91 138Q93 134 89 131Q91 126 87 122Q78 122 76 118Q85 104 86 92Q82 34 142 34Q200 36 200 96Q198 128 168 146Q166 176 172 200Z" fill="#f7cba8"/><path d="M116 152Q140 156 168 146Q166 162 168 172Q140 178 116 162Z" fill="#d98d6d" opacity=".5"/><path d="M70 222Q78 188 114 184Q142 196 172 183Q184 190 188 222Z" fill="#f472a8"/><path d="M112 184Q142 200 174 183L178 190Q142 210 108 191Z" fill="#fff" opacity=".8"/><path d="M100 92q-6 0-9-4M99 97q-5 1-8-1" stroke="#3b1c33" stroke-width="2.500" stroke-linecap="round"/><path d="M92 82q7-5 14-2" stroke="#7a4a6b" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="104" cy="98" rx="5" ry="7.5" fill="#3b1c33"/><circle cx="102" cy="95" r="2" fill="#fff"/><path d="M92 128q7 4 13-1" stroke="#9b3350" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="116" cy="114" rx="8" ry="5" fill="#ff5f86" opacity=".3"/>
  <path d="M88 82Q84 26 144 26Q208 30 208 98Q206 130 182 144Q170 120 160 112Q150 92 146 72Q118 80 88 82Z" fill="#7a4a6b"/><ellipse cx="156" cy="104" rx="8" ry="12" fill="#f7cba8"/><path d="M155 97q6 5 0 13" stroke="#d98d6d" stroke-width="2.500" fill="none" stroke-linecap="round"/><g stroke="#fff" stroke-linecap="round" fill="none"><path d="M108 50q24-16 54-8" stroke-width="7" opacity=".32"/><path d="M178 54q18 16 20 40" stroke-width="3" opacity=".3"/></g><path d="M150 72Q166 60 186 68M158 100Q176 88 200 100M166 118Q180 110 198 118" stroke="#4a2545" stroke-width="2" fill="none" opacity=".35"/>`;
// head in profile with one section held at an angle
function profile(deg){
  const a=deg*Math.PI/180,X=194,Y=92,dx=Math.sin(a),dy=Math.cos(a),lines=[-14,-7,0,7,14].map(o=>`<path d="M${X-6+o*.2*dy} ${Y+o}L${(X+dx*96+o*.5*dy).toFixed(1)} ${(Y+dy*96-o*.5*dx).toFixed(1)}"/>`).join("");
  return `<svg viewBox="40 -40 310 260" class="head" role="img" aria-label="${deg}°"><path d="M${X} ${Y+108}A108 108 0 0 0 ${X} ${Y-108}" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 6"/>
  ${[0,45,90,180].map(d=>{const r=d*Math.PI/180;return `<text x="${X+Math.sin(r)*118+(d===180?20:2)}" y="${Y+Math.cos(r)*112+4}" fill="${d===deg?"var(--pink)":"var(--mute)"}" font-size="13" font-weight="800">${d}°</text>`}).join("")}
  ${HEAD_SIDE}
  <g stroke="#ff7fae" stroke-width="5.5" stroke-linecap="round" class="strand">${lines}</g><foreignObject x="${X+dx*100-16}" y="${Y+dy*100-16}" width="34" height="34" font-size="24">${icon("✂️")}</foreignObject></svg>`;
}
// back of a head in three zones: 0 near the scalp, 1 lengths, 2 ends
const ZONE_D=["M52 78Q54 24 110 24T168 78Q140 92 110 92T52 78Z","M51 82Q80 96 110 96T169 82L176 148Q146 160 110 160T44 148Z","M44 152Q74 164 110 164T176 152L180 208Q150 220 110 214T40 208Z"];
const zonesSvg=(fills,labels)=>`<svg viewBox="20 10 180 216" class="head zones"><path d="M40 228Q46 200 92 198h36Q174 200 180 228Z" fill="#f472a8"/>${ZONE_D.map((d,i)=>`<g data-i="${i}" ${labels?`role="button" tabindex="0" aria-pressed="false" aria-label="${labels[i]}"`:""}><path d="${d}" fill="${fills[i]}"/>${labels?`<text x="110" y="${[66,130,190][i]}" text-anchor="middle">${labels[i]}</text>`:""}</g>`).join("")}<g class="shine" fill="none" stroke-linecap="round" stroke="#fff"><path d="M72 48Q92 30 122 32" stroke-width="7" opacity=".3"/><path d="M62 92l-7 48M74 98l-6 50M148 98l6 48" stroke-width="3" opacity=".2"/><path d="M58 162l-4 42M162 162l3 40" stroke-width="3" opacity=".2"/></g><g class="shine" fill="none" stroke-linecap="round" stroke="#000" stroke-width="1.800" opacity=".16"><path d="M110 30V92M88 34Q74 60 74 86M132 34Q146 60 146 86M92 100l-4 54M128 100l4 54M110 100v54M86 164l-3 44M134 164l3 44M110 168v42"/></g></svg>`;
const strip=(list,from)=>`<div class="strip">${list.map((h,i)=>`<i style="background:${h}">${from===undefined?"":i+from}</i>`).join("")}</div>`;
const ring=(r,fill="#ff7fae")=>`<svg viewBox="0 0 80 80" width="72"><circle cx="40" cy="40" r="${r}" fill="none" stroke="${fill}" stroke-width="${r>20?7:6}"/><circle cx="40" cy="40" r="${r-7}" fill="var(--line)"/></svg>`;
const hairCut=on=>`<svg viewBox="0 0 160 160" width="150"><circle cx="80" cy="80" r="70" fill="${on===0?"#fbbf24":"#6b4bb0"}"/><g stroke="var(--card)" stroke-width="4" fill="none"><path d="M24 48q22 6 34-16M136 48q-22 6-34-16M20 104q22-4 34 16M140 104q-22-4-34 16"/></g><circle cx="80" cy="80" r="52" fill="${on===1?"#fbbf24":"#9d7be0"}"/><circle cx="80" cy="80" r="14" fill="#d9c7ff"/>${on===2?'<path d="M80 2v24M80 134v24M2 80h24M134 80h24" stroke="#22d3ee" stroke-width="6" stroke-linecap="round"/>':""}</svg>`;
const wheelArt=()=>`<svg viewBox="-105 -105 210 210" width="190">${["#ef4444","#f97316","#facc15","#22c55e","#3b82f6","#8b5cf6"].map((c,i)=>`<path d="M0 0L${100*Math.cos((i*60-120)*Math.PI/180)} ${100*Math.sin((i*60-120)*Math.PI/180)}A100 100 0 0 1 ${100*Math.cos((i*60-60)*Math.PI/180)} ${100*Math.sin((i*60-60)*Math.PI/180)}Z" fill="${c}"/>`).join("")}<g stroke="#fff" stroke-width="5" stroke-dasharray="7 6"><path d="M0 -84V84M-73 -42L73 42M-73 42L73 -42"/></g></svg>`;
const TOOL_ART={clips:'<path d="M14 40L44 10q7-4 9 3L24 47q-8 3-10-7Z" fill="#a97af2"/><path d="M18 42L48 13" stroke="#fff" stroke-width="3" opacity=".6"/><path d="M12 28L42 44q9 3 8 8-4 5-12 1L9 36q-2-6 3-8Z" fill="#ff7fae"/><circle cx="27" cy="36" r="4.500" fill="#ffd257"/>',spray:'<path d="M20 28h22q6 5 6 14v8q0 6-6 6H20q-6 0-6-6v-8q0-9 6-14Z" fill="#8edcf5"/><path d="M14 42h34v8q0 6-6 6H20q-6 0-6-6Z" fill="#4db7de"/><path d="M24 20h14v9H24Z" fill="#fff" stroke="#e3c3d6"/><path d="M16 8h22q8 0 10 8H34q-2 6-10 6v-6h-8Z" fill="#ee5c93"/><path d="M20 34v14" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><path d="M10 8L4 5M10 12H3M10 16l-6 3" stroke="#4db7de" stroke-width="2.500" stroke-linecap="round"/>',brush:'<path d="M37 33L54 50q3 6-2 7-3 1-6-3L30 40Z" fill="#a97af2"/><rect x="2" y="9" width="44" height="28" rx="14" transform="rotate(45 24 23)" fill="#ee5c93"/><rect x="8" y="14" width="32" height="18" rx="9" transform="rotate(45 24 23)" fill="#ffd9e7"/><g fill="#8a3565">'+[[14,14],[20,14],[14,20],[20,20],[26,20],[20,26],[26,26],[32,26],[26,32],[32,32]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.700"/>`).join("")+'</g>'};
const toolArt=e=>TOOL_ART[e]?`<svg class="gear" viewBox="0 0 60 60" aria-hidden="true">${TOOL_ART[e]}</svg>`:e;
const row=(...x)=>`<div class="arts">${x.join("")}</div>`;
// drawings that replace the emoji on a card: "lesson:card number"
const ART={
  "hair:0":()=>hairCut(0),"hair:1":()=>hairCut(1),"hair:2":()=>hairCut(2),
  "elev:0":()=>row(profile(0),person({style:"bob"},"happy",92)),"elev:1":()=>row(profile(45),person({style:"stack"},"happy",92)),"elev:2":()=>row(profile(90),person({style:"even"},"happy",80),person({style:"layers"},"happy",80)),
  "levels:0":()=>strip(LEVEL_HEX.slice(1),1),"wheel:0":wheelArt,"wheel:1":()=>strip([4,5,6,7,8,9,10].map(n=>UNDER[n])),
  "map:1":()=>zonesArt(),"set:0":()=>row(ring(14),ring(32)),
  "bleach:1":()=>zonesSvg(["#fbbf24","#fbf0ba","#fbf0ba"]),"relax:1":()=>zonesSvg(["#fbbf24","#7a4a6b","#7a4a6b"]),"wash:2":()=>zonesSvg(["#7a4a6b","#fbbf24","#fbbf24"])
};
const zonesArt=()=>`<svg viewBox="0 0 160 170" width="150"><path d="M80 10Q140 12 140 80T80 160T20 80T80 10Z" fill="#6b4bb0"/><g stroke="#fbbf24" stroke-width="5" stroke-dasharray="9 7"><path d="M80 8V162M18 80H142"/></g></svg>`;

/* ---------- hands-on labs ---------- */
const onTap=(el,fn)=>{el.onclick=fn;el.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fn(e)}}};
// back of a cut, one bottom edge per side: l and r are lengths, gap a short patch at x, steps an edge cut in stairs
const cutSvg=({l=150,r=150,gap,deep=34,steps,corner})=>{
  const edge=steps?`L164 ${r}H142V${r-9}H122V${r+2}H98V${r-8}H76V${l+3}H56V${l-7}H36`:gap?`L164 ${r}L${gap+20} ${r+3}Q${gap} ${r+6-deep*2} ${gap-20} ${l+3}L36 ${l}`:`L164 ${r}Q100 ${(l+r)/2+8} 36 ${l}`;
  return `<path d="M30 226Q36 198 84 194V150h32v44Q164 198 170 226Z" fill="#f472a8"/><path d="M84 150h32v46q-16 9-32 0Z" fill="#f0c09a"/><path d="M46 84Q44 24 100 24T154 84${edge}Z" fill="#8a5230"/>${corner?'<path d="M150 92l26 14-20 12Z" fill="#8a5230"/>':""}<g fill="none" stroke="#000" stroke-width="2" opacity=".18"><path d="M100 28V${Math.min(l,r)-12}M78 34Q62 80 60 ${l-14}M122 34Q138 80 140 ${r-14}"/></g><path d="M62 54Q80 34 112 36" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".3"/>`;
};
// forehead and fringe from the front
const fringeSvg=(y,soft)=>`<path d="M30 226Q36 200 84 196h32Q164 200 170 226Z" fill="#f472a8"/><path d="M44 200Q34 30 100 26T156 200Z" fill="#8a5230"/><path d="M56 96Q56 52 100 52T144 96Q144 160 100 172Q56 160 56 96Z" fill="#f0c09a"/><path d="M52 92Q54 44 100 42T148 92L140 ${y}${soft?`l-9-5-7 6-9-6-8 6-8-6-8 6-8-6-8 6-8-6-6 5`:"H60"}Z" fill="#8a5230"/><g fill="#3b1c33"><ellipse cx="80" cy="116" rx="6" ry="8"/><ellipse cx="120" cy="116" rx="6" ry="8"/></g><path d="M90 146q10 7 20 0" stroke="#9b3350" stroke-width="3" fill="none" stroke-linecap="round"/>`;
const BROWN="#6b3a1f";
// one fault each: what she sees, where to work (at), the move (first is right), the repaired drawing
const FIXES={
  side:()=>{const L=Math.random()<.5,a=L?{l:166,r:150}:{l:150,r:166};return{job:"cut",q:["One side is longer. Head is straight. Tap where you cut.","Un côté est plus long. Tête droite. Touche où tu coupes."],svg:cutSvg(a),spots:[[58,154,24,26,["Left","Gauche"]],[142,154,24,26,["Right","Droite"]]],at:L?0:1,
    move:["How?","Comment ?"],a:[["Trim to match the short side, little by little","Couper au niveau du côté court, petit à petit"],["Cut 2 cm off both sides","Couper 2 cm des deux côtés"],["Thin it at the roots","Amincir aux racines"]],done:cutSvg({}),why:["Long side to short side, then compare again at the chin.","Le long au niveau du court, puis recompare au menton."]}},
  gap:()=>{const L=Math.random()<.5;return{job:"cut",q:["You cut a hole. Tap the spot you must not cut again.","Tu as fait un trou. Touche l’endroit à ne plus couper."],svg:cutSvg({gap:L?66:134}),spots:[[58,142,26,26,["Left","Gauche"]],[100,154,15,18,["Middle","Milieu"]],[142,142,26,26,["Right","Droite"]]],at:L?0:2,
    move:["And now?","Et maintenant ?"],a:[["Blend the hair around it","Fondre les cheveux autour"],["Cut the hole straight across","Couper le trou bien droit"],["Cut the other side the same way","Faire pareil de l’autre côté"]],done:cutSvg({gap:L?66:134,deep:10,l:144,r:144}),why:["You can’t add length. Soften around it; it grows out.","On ne rajoute pas de longueur. Adoucis autour ; ça repousse."]}},
  steps:()=>({job:"cut",q:["Her blunt bob dried with steps. Tap where you work.","Son carré droit a séché avec des marches. Touche où tu travailles."],svg:cutSvg({steps:true}),spots:[[100,48,42,20,["Crown","Couronne"]],[100,102,44,20,["Lengths","Longueurs"]],[100,154,60,17,["Bottom line","Ligne du bas"]]],at:2,
    move:["How do you hold it?","Comment tiens-tu la mèche ?"],a:[["Flat at 0°, trim the longest tips","À plat à 0°, couper les bouts longs"],["Lifted to 90°, cut across","Levée à 90°, couper droit"],["Twisted, then cut","Tordue, puis coupée"]],done:cutSvg({l:144,r:144}),why:["Lifting made the steps. Flat takes them out.","Lever a créé les marches. À plat, elles partent."]}),
  corner:()=>({job:"cut",q:["A corner sticks out between two layers. Tap it.","Un coin dépasse entre deux couches. Touche-le."],svg:cutSvg({corner:true}),spots:[[48,104,20,22,["Left","Gauche"]],[100,60,30,20,["Crown","Couronne"]],[158,105,22,22,["Right","Droite"]]],at:2,
    move:["What do you cut?","Que coupes-tu ?"],a:[["Lift it, cut only the corner","Lever, couper seulement le coin"],["The whole top layer","Toute la couche du dessus"],["All the length, to match","Toute la longueur, pour égaliser"]],done:cutSvg({}),why:["The corner goes, both lengths stay.","Le coin part, les deux longueurs restent."]}),
  fringe:()=>({job:"cut",q:["The fringe is too short. Tap where you may still work.","La frange est trop courte. Touche où tu peux encore travailler."],svg:fringeSvg(70),spots:[[100,54,30,11,["Fringe roots","Racines"]],[100,78,42,10,["Fringe edge","Bord de la frange"]],[48,150,14,30,["Side","Côté"]]],at:1,
    move:["What do you do?","Que fais-tu ?"],a:[["Soften the edge, tips up; reshape in a month","Adoucir, ciseaux verticaux ; refaire dans un mois"],["Cut it straight once more","La recouper bien droit"],["Cut the sides just as short","Couper les côtés aussi courts"]],done:fringeSvg(70,true),why:["No more length off. It grows about 1 cm a month.","On n’enlève plus de longueur. Ça pousse d’environ 1 cm par mois."]}),
  hot:()=>({job:"colour",q:["Copper roots, brown lengths. Tap where the colour goes.","Racines cuivrées, longueurs brunes. Touche où va la couleur."],zones:["#c4601f",BROWN,BROWN],at:0,
    move:["Which tone?","Quel reflet ?"],a:[["Cooler, same level","Plus froid, même hauteur"],["Warmer, same level","Plus chaud, même hauteur"],["Bleach","Décolorant"]],done:[BROWN,BROWN,BROWN],why:["Only the wrong zone. Scalp heat made it bright.","Seulement la zone ratée. La chaleur du cuir chevelu l’a avivée."]}),
  ends:()=>({job:"colour",q:["Ends came out nearly black. Tap where you work.","Les pointes sont presque noires. Touche où tu travailles."],zones:[BROWN,BROWN,"#1c0f0a"],at:2,
    move:["First step?","Premier geste ?"],a:[["Colour remover, then rinse it all out","Décapant, puis rincer à fond"],["A lighter tint on top","Une teinture plus pâle par-dessus"],["Dye the rest to match","Teindre le reste pareil"]],done:[BROWN,BROWN,BROWN],why:["Tint can’t lift tint. Porous ends drank too much.","La teinture n’éclaircit pas la teinture. Les pointes poreuses ont trop bu."]}),
  orange:()=>({job:"colour",q:["Lengths turned orange; roots and ends are fine. Tap where the toner goes.","Longueurs orange ; racines et pointes correctes. Touche où va la patine."],zones:["#b98f5c","#f08a2c","#b98f5c"],at:1,
    move:["Which base?","Quelle base ?"],a:[["Blue","Bleue"],["Gold","Dorée"],["Red","Rouge"]],done:["#b98f5c","#b98f5c","#b98f5c"],why:["Blue cancels orange. It tones, it doesn’t lighten.","Le bleu annule l’orange. Il nuance, il n’éclaircit pas."]}),
  green:()=>({job:"colour",q:["A swimmer: pale ends gone green. Tap where you work.","Une nageuse : pointes pâles devenues vertes. Touche où tu travailles."],zones:["#e6cf95","#e6cf95","#a9c48a"],at:2,
    move:["First step?","Premier geste ?"],a:[["Chelating shampoo","Shampoing chélateur"],["Violet toner","Patine violette"],["More bleach","Encore du décolorant"]],done:["#e6cf95","#e6cf95","#e6cf95"],why:["It’s metal from the water. Wash it out before any toner.","C’est du métal dans l’eau. Lave-le avant toute patine."]})
};
const HANDS={
  want:null, // the right answer of the lab on screen, read by tools/check.js
  elev(o={}){
    const degs=[0,45,90,180],target=o.deg??any(degs);let cur=target===0?90:0;HANDS.want=target;
    $("#stage").innerHTML=`<h2 class="q">${o.say?t(o.say):T("Client wants:","La cliente veut :")+" "+t(CUTS[target])}</h2><p class="muted">${T("Drag the hair","Glisse la mèche")}</p><div id="viz"></div><input type="range" id="rng" min="0" max="3" step="1" value="${degs.indexOf(cur)}" aria-label="${T("Elevation","Élévation")}"><div id="cap"></div>`;
    const viz=$("#viz"),set=d=>{if(d===cur)return;cur=d;$("#rng").value=degs.indexOf(d);viz.innerHTML=profile(cur);beep("tap")};
    viz.innerHTML=profile(cur);
    const drag=e=>{
      if($("#rng").disabled)return;
      const b=viz.firstChild.getBoundingClientRect(),k=310/b.width,x=(e.clientX-b.left)*k+40-194,y=(e.clientY-b.top)*k-40-92,a=Math.atan2(Math.max(0,x),y)*180/Math.PI;
      set(degs.reduce((m,d)=>Math.abs(d-a)<Math.abs(m-a)?d:m));
    };
    viz.onpointerdown=e=>{viz.setPointerCapture(e.pointerId);drag(e)};viz.onpointermove=e=>{if(viz.hasPointerCapture(e.pointerId))drag(e)};
    $("#rng").oninput=e=>set(degs[e.target.value]);$("#rng").onchange=$("#rng").oninput;
    footer(`<button class="btn wide" id="go">✂️ ${T("Cut!","Coupe !")}</button>`);
    $("#go").onclick=()=>{$("#rng").disabled=true;viz.innerHTML=row(profile(cur),person({style:{0:"bob",45:"stack",90:"even",180:"layers"}[cur]},cur===target?"wow":"sad",110));$("#cap").textContent=t(CUTS[cur]);answer(cur===target,[`${target}° → ${CUTS[target][0]}`,`${target}° → ${CUTS[target][1]}`])};
  },
  zones(o={}){
    const k=o.job??any(["tint","bleach","relax","condition"]);
    const [q,want,paint,why]={
      tint:[["Root touch-up. Paint only where the tint goes.","Retouche racines. Peins seulement où va la teinture."],[0],"#7c2d12",["New growth only. Over old colour it gets darker.","La repousse seulement. Sur l’ancienne couleur, ça fonce."]],
      bleach:[["Bleach touch-up on blond hair. Paint where it goes.","Retouche de décolorant sur blond. Peins où il va."],[0],"#93c5fd",["New growth only. Overlap breaks hair.","La repousse seulement. Le chevauchement casse."]],
      relax:[["Relaxer retouch. Paint where it goes.","Retouche de défrisant. Peins où il va."],[0],"#a7f3d0",["New growth only. Overlap breaks hair.","La repousse seulement. Le chevauchement casse."]],
      condition:[["Oily roots, dry ends. Paint where conditioner goes.","Racines grasses, pointes sèches. Peins où va le revitalisant."],[1,2],"#fbcfe8",["Mid-lengths and ends, off the roots.","Longueurs et pointes, pas aux racines."]]
    }[k],base={tint:["#cbd5e1","#6b3a1f","#6b3a1f"],bleach:["#5c3820","#f0d98f","#f0d98f"],relax:["#3b2415","#2a1a10","#2a1a10"],condition:["#5c3820","#7a4a26","#9c6631"]}[k],on=new Set();
    HANDS.want=want;
    $("#stage").innerHTML=`<h2 class="q">${t(q)}</h2>${zonesSvg(base,[k==="condition"?T("Roots","Racines"):T("New growth","Repousse"),T("Lengths","Longueurs"),T("Ends","Pointes")])}`;
    const gs=[...$("#stage").querySelectorAll("g[data-i]")];
    gs.forEach((g,i)=>onTap(g,()=>{if($("#stage").classList.contains("answered"))return;on.has(i)?on.delete(i):on.add(i);g.setAttribute("aria-pressed",on.has(i));g.querySelector("path").setAttribute("fill",on.has(i)?paint:base[i]);beep("tap");$("#go").disabled=!on.size}));
    footer(`<button class="btn wide" id="go" disabled>🖌️ ${T("Apply","Appliquer")}</button>`);
    $("#go").onclick=()=>{gs.forEach((g,i)=>g.classList.add(want.includes(i)?"yes":"dim"));answer(on.size===want.length&&want.every(i=>on.has(i)),why)};
  },
  // foils lift at different speeds: rinse each one inside the target window
  foils(){
    const from=any([4,5]),to=any([8,9]),need=to-from,fits=d=>[1,2,3,4,5,6].some(k=>k*d>=need-1e-9&&k*d<need+1-1e-9);
    const foils=shuffle([.8,1,1.25,1.5,1.7,2.2,2.5].filter(fits)).slice(0,5).map(d=>({d,lv:from,out:false}));
    let min=0,slip=false;
    const lvl=f=>Math.min(11,Math.floor(f.lv+1e-9)),draw=()=>{
      HANDS.want=foils.map(f=>!f.out&&lvl(f)>=to);
      $("#stage").innerHTML=`<h2 class="q">${T(`Rinse each foil at level ${to}.`,`Rince chaque papier à la hauteur ${to}.`)}</h2><p class="muted">⏱️ ${min} min</p><div class="foils">${foils.map((f,i)=>`<button data-i="${i}" class="foil ${f.out||""}" ${f.out?"disabled":""}><i style="background:${UNDER[lvl(f)]}"></i><b>${lvl(f)>10?"💥":lvl(f)}</b>${f.out?(f.out==="ok"?"✅":"⚠️"):"💧"}</button>`).join("")}</div>${strip([4,5,6,7,8,9,10].map(n=>UNDER[n]),4)}`;
      asks();
      $("#stage").querySelectorAll(".foil").forEach(b=>b.onclick=()=>{
        const f=foils[b.dataset.i],ok=f.lv+1e-9>=to&&f.lv<to+1-1e-9;f.out=ok?"ok":"bad";if(!ok)slip=true;beep(ok?"good":"bad");
        if(!ok)toast(f.lv<to?T("Too early: still warm","Trop tôt : encore chaud"):T("Too late: lighter than asked","Trop tard : plus pâle que demandé"));draw();
      });
      if(foils.every(f=>f.out)){answer(!slip,["Heat differs across the head: check each foil, never leave.","La chaleur varie : vérifie chaque papier, ne quitte jamais."]);return}
      footer(`<button class="btn wide" id="go">⏱️ + 10 min</button>`);
      $("#go").onclick=()=>{min+=10;foils.forEach(f=>{if(!f.out)f.lv+=f.d});beep("tap");draw();$("#go")?.focus()};
    };
    draw();
  },
  // repair a mistake: where, then how
  repair(o={}){
    const f=FIXES[o.fix||any(Object.keys(FIXES).filter(k=>!o.job||FIXES[k]().job===o.job))](),Z=[T("Roots","Racines"),T("Lengths","Longueurs"),T("Ends","Pointes")];
    const pic=(x,tap)=>f.zones?zonesSvg(x,tap&&Z):`<svg viewBox="10 10 180 216" class="head zones cutfix">${x}${tap?f.spots.map(([X,Y,a,b,n],i)=>`<g data-i="${i}" role="button" tabindex="0" aria-label="${t(n)}"><ellipse cx="${X}" cy="${Y}" rx="${a}" ry="${b}"/></g>`).join(""):""}</svg>`;
    HANDS.want={at:f.at,say:t(f.a[0])};let slip=false;
    $("#stage").innerHTML=`<h2 class="q" id="fixq">${t(f.q)}</h2><div id="viz">${pic(f.zones||f.svg,true)}</div><div id="how" class="opts"></div>`;
    $("#stage").querySelectorAll("g[data-i]").forEach((g,i)=>onTap(g,()=>{
      if($("#how").children.length)return;
      if(i!==f.at){slip=true;beep("bad");g.classList.add("dim");return toast(T("Not there","Pas là"))}
      beep("tap");g.classList.add("yes");$("#fixq").textContent=t(f.move);
      $("#how").innerHTML=opts(f.a).map(x=>`<button class="opt" data-ok="${x.ok?1:""}">${x.label}</button>`).join("");$("#how").scrollIntoView({block:"nearest"});
      $("#how").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
        const ok=!!b.dataset.ok;$("#how").querySelectorAll(".opt").forEach(x=>{x.disabled=true;if(x.dataset.ok)x.classList.add("right")});if(!ok)b.classList.add("wrong");
        $("#viz").innerHTML=row(pic(f.zones||f.svg),"<span>→</span>",pic(f.done));answer(ok&&!slip,f.why);
      });
    }));
  },
  // used tools: collect, then wash -> soak -> dry
  reset(o={}){
    const kit=[["🪮","Comb","Peigne"],["✂️","Shears","Ciseaux"],["🖌️","Tint brush","Pinceau"],["clips","Clips","Pinces"],["spray","Spray bottle","Vaporisateur"],["brush","Hairbrush","Brosse"]];
    const dirty=new Set(shuffle([0,1,2,3,5]).slice(0,3)),took=new Set(),blade=!!o.blade;let slip=false,stage=0;
    HANDS.want=[...dirty];
    $("#stage").innerHTML=`<h2 class="q">${T("Next client in 10 minutes. Take every used tool.","Prochaine cliente dans 10 minutes. Prends chaque outil utilisé.")}</h2><div class="kit">${kit.map(([e,a,b],i)=>`<button data-i="${i}" class="tool" aria-pressed="false" aria-label="${T(a,b)}, ${dirty.has(i)?T("hair on it","avec des cheveux"):T("clean","propre")}"><b>${toolArt(e)}</b>${dirty.has(i)?'<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M8 20q14 14 22 0t22 6M12 44q12-12 20 0t20-8" fill="none" stroke="#a16207" stroke-width="2.5"/></svg>':'<u>✨</u>'}<small>${T(a,b)}</small></button>`).join("")}</div><div id="steps" class="opts"></div>`;
    $("#stage").querySelectorAll(".tool").forEach(b=>b.onclick=()=>{
      const i=+b.dataset.i;if(!dirty.has(i))return toast(T("Already clean","Déjà propre"));
      took.add(i);b.classList.add("gone");b.disabled=true;beep("tap");if(took.size===dirty.size)wash();
    });
    const wash=()=>{
      const st=[...(blade?[["🪒 Blade in the sharps box","🪒 Lame au contenant à lames"]]:[]),["🧼 Wash with soap","🧼 Laver au savon"],["🧪 Disinfect, full label time","🧪 Désinfecter, temps complet"],["🌬️ Dry and store closed","🌬️ Sécher et ranger à l’abri"]];
      $("#steps").innerHTML=`<h3>${T("Now, in order","Maintenant, en ordre")}</h3>`+shuffle(st.map((x,i)=>i)).map(i=>`<button class="opt" data-n="${i}">${t(st[i])}</button>`).join("");
      $("#steps").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
        if(+b.dataset.n!==stage){slip=true;beep("bad");b.classList.add("shake");setTimeout(()=>b.classList.remove("shake"),400);return}
        b.disabled=true;b.classList.add("right");beep("tap");
        if(++stage===st.length)answer(!slip,["Clean first: disinfectant fails on dirty tools.","Nettoie d’abord : le désinfectant échoue sur un outil sale."]);
      });
      $("#steps").scrollIntoView({block:"nearest"});
    };
  },
  // colour on the scale: pour developer until the ratio is right. A tap adds 5 g, holding pours
  mix(){
    const g=any([30,40,50,60]),r=any([1,1.5,2]),want=g*r,n=x=>T(String(x),String(x).replace(".",","));let ml=0,hold=0;HANDS.want=want;
    const art=()=>`<svg viewBox="0 0 220 170" class="head" aria-hidden="true"><path d="M36 120h148l12 42q2 6-6 6H30q-8 0-6-6Z" fill="#46345c"/><rect x="74" y="130" width="72" height="28" rx="7" fill="#12221f"/><text x="110" y="151" text-anchor="middle" font-size="19" font-weight="800" fill="#7fe0b8">${g+ml} g</text><path d="M44 62h132q-4 50-46 54H90Q48 112 44 62Z" fill="#8d78c9"/><path d="M52 ${92-Math.min(28,ml/5)}h116q-8 ${20+ml/8} -40 ${22}H92Q60 ${112} 52 ${92-Math.min(28,ml/5)}Z" fill="color-mix(in srgb,#7c2d12 ${Math.round(g/(g+ml*.6)*100)}%,#ffe3cf)"/><path d="M44 62h132" stroke="#b9a6ea" stroke-width="7" stroke-linecap="round"/><path d="M56 74q4 20 14 28" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".4" fill="none"/>${hold?'<path d="M128 0v70" stroke="#fff" stroke-width="7" stroke-linecap="round"/>':""}</svg>`;
    $("#stage").innerHTML=`<h2 class="q">${T(`${g} g of colour, ratio 1:${r}. Pour the developer.`,`${g} g de couleur, ratio 1:${n(r)}. Verse le révélateur.`)}</h2><div id="viz">${art()}</div><div class="two"><button class="btn ghost" id="redo">↺</button><button class="btn" id="pour">🧴 ${T("Pour","Verser")}</button></div><p class="muted">${T("Tap: 5 g. Hold: pours.","Touche : 5 g. Maintiens : ça coule.")}</p>`;
    const draw=()=>{$("#viz").innerHTML=art();$("#go").disabled=!ml},add=x=>{ml=Math.min(200,ml+x);draw()};let wait,poured=false;
    const stop=()=>{clearTimeout(wait);clearInterval(hold);if(hold){hold=0;if($("#pour"))draw()}};
    footer(`<button class="btn wide" id="go" disabled>⚖️ ${T("That’s it","C’est bon")}</button>`);
    $("#pour").onpointerdown=()=>{stop();poured=false;wait=setTimeout(()=>{poured=true;hold=setInterval(()=>$("#pour")?add(1):stop(),45)},280)};
    $("#pour").onpointerup=$("#pour").onpointerleave=$("#pour").onpointercancel=stop;
    $("#pour").onclick=()=>{if(poured){poured=false;return}add(5);beep("tap")};$("#pour").oncontextmenu=e=>e.preventDefault();
    $("#redo").onclick=()=>{stop();ml=0;draw()};
    $("#go").onclick=()=>{stop();$("#pour").disabled=$("#redo").disabled=true;answer(Math.abs(ml-want)<=1,[`${g} × ${r} = ${want} g of developer. You poured ${ml} g.`,`${g} × ${n(r)} = ${want} g de révélateur. Tu as versé ${ml} g.`])};
  },
  // three landmarks to touch on a head in profile
  head(){
    const spots=[[112,48,["the fringe","la frange"]],[184,40,["the crown","le sommet"]],[207,92,["the occipital bone","l’os occipital"]],[184,142,["the nape","la nuque"]],[150,70,["the side","le côté"]]],todo=shuffle([0,1,2,3,4]).slice(0,3);let at=0,slip=false;
    const ask=()=>{HANDS.want=todo[at];$("#ask").textContent=T("Touch ","Touche ")+t(spots[todo[at]][2])+"."};
    $("#stage").innerHTML=`<h2 class="q" id="ask"></h2><svg viewBox="60 14 170 212" class="head marks">${HEAD_SIDE}${spots.map(([x,y],i)=>`<g data-i="${i}" role="button" tabindex="0" aria-label="${T("Point","Point")} ${i+1}"><circle cx="${x}" cy="${y}" r="17"/><circle cx="${x}" cy="${y}" r="5"/></g>`).join("")}</svg>`;ask();
    $("#stage").querySelectorAll("g[data-i]").forEach((g,i)=>onTap(g,()=>{
      if(at>2)return;if(i!==todo[at]){slip=true;beep("bad");g.classList.add("no");setTimeout(()=>g.classList.remove("no"),500);return}
      g.classList.add("yes");beep("good");if(++at<3)ask();else answer(!slip,["The occipital bone is the bump at the back. The nape is below it, the crown above.","L’os occipital est la bosse derrière. La nuque est dessous, le sommet au-dessus."]);
    }));
  },
  // take off exactly what she asked, on a ruler
  snip(o={}){
    const cm=o.cm??any([1,2,3,4]),top=132,px=14,y=c=>top+70-c*px;HANDS.want=cm;
    const pic=(c,cut)=>`<svg viewBox="16 10 190 210" class="head cutfix">${cutSvg({l:cut?y(c):y(0),r:cut?y(c):y(0)})}${cut?"":`<path d="M24 ${y(c)}H176" stroke="#ffd257" stroke-width="3.500" stroke-dasharray="7 5"/><g transform="translate(18 ${y(c)})" font-size="22"><foreignObject x="-2" y="-14" width="28" height="28">${icon("✂️")}</foreignObject></g>`}<path d="M182 ${y(0)}V${y(5)}" stroke="#fff" stroke-width="2"/>${[0,1,2,3,4,5].map(k=>`<path d="M182 ${y(k)}h7" stroke="#fff" stroke-width="2"/><text x="193" y="${y(k)+4}" font-size="11" font-weight="800" fill="#fff">${k}</text>`).join("")}</svg>`;
    let c=0;$("#stage").innerHTML=`<h2 class="q">${T(`“Just ${cm} cm off.” Where do you cut?`,`« Seulement ${cm} cm. » Où coupes-tu ?`)}</h2><div id="viz">${pic(0)}</div><input type="range" id="rng" min="0" max="5" step="0.5" value="0" aria-label="cm">`;
    const set=v=>{c=v;$("#viz").innerHTML=pic(c);$("#go").disabled=!c};
    footer(`<button class="btn wide" id="go" disabled>✂️ ${T("Cut!","Coupe !")}</button>`);
    $("#rng").oninput=e=>set(+e.target.value);
    const viz=$("#viz"),drag=e=>{if($("#rng").disabled)return;const b=viz.firstElementChild.getBoundingClientRect(),v=Math.max(0,Math.min(5,Math.round((y(0)-(10+(e.clientY-b.top)*210/b.height))/px*2)/2));if(v!==c){$("#rng").value=v;set(v)}};
    viz.style.touchAction="none";viz.onpointerdown=e=>{viz.setPointerCapture(e.pointerId);drag(e)};viz.onpointermove=e=>{if(viz.hasPointerCapture(e.pointerId))drag(e)};
    $("#go").onclick=()=>{$("#rng").disabled=true;viz.innerHTML=pic(c,true);answer(c===cm,c>cm?["Too much, and it can’t go back. Cut less, then check.","Trop, et ça ne se recolle pas. Coupe moins, puis vérifie."]:[`${cm} cm asked, ${c} cm cut. Hair grows about 1 cm a month.`,`${cm} cm demandés, ${T(c,String(c).replace(".",","))} cm coupés. Le cheveu pousse d’environ 1 cm par mois.`])};
  },
  // lather with the finger pads, then rinse: rub the whole scalp
  suds(){
    const P=[[78,48],[110,38],[142,48],[62,76],[94,70],[126,70],[158,76],[58,106],[92,102],[128,102],[162,106],[74,134],[110,134],[146,134]];let phase=0,left,slip=false;
    const draw=()=>{left=new Set(P.keys());$("#stage").innerHTML=`<h2 class="q">${phase?T("Rinse until nothing feels slippery. Rub!","Rince jusqu’à ce que rien ne glisse. Frotte !"):T("Lather the whole scalp. Rub!","Fais mousser tout le cuir chevelu. Frotte !")}</h2><svg viewBox="24 10 172 190" class="head suds ${phase?"rinse":""}"><ellipse cx="110" cy="190" rx="84" ry="12" fill="#4db7de" opacity=".35"/>${ZONE_D.slice(0,2).map(d=>`<path d="${d}" fill="#5c3820"/>`).join("")}<path d="M72 48Q92 30 122 32" stroke="#fff" stroke-width="7" opacity=".25" fill="none" stroke-linecap="round"/>${P.map(([x,y],i)=>`<g data-i="${i}" role="button" tabindex="0" aria-label="${i+1}"><circle cx="${x}" cy="${y}" r="21" fill="#0000"/><g class="foam"><circle cx="${x-7}" cy="${y+3}" r="10"/><circle cx="${x+7}" cy="${y+4}" r="9"/><circle cx="${x}" cy="${y-6}" r="10"/></g></g>`).join("")}</svg>`;
      asks();
      const svg=$(".suds"),hit=g=>{const i=+g.dataset.i;if(!left.delete(i))return;g.classList.add("on");if(left.size%3===0)beep("tap");if(!left.size)setTimeout(()=>{if(!$(".suds"))return;if(phase++)answer(!slip,["Pads, not nails: nails scratch the scalp. Leftover product dulls the hair.","La pulpe, pas les ongles : ils griffent. Un reste de produit ternit le cheveu."]);else draw()},250)};
      svg.onpointerdown=svg.onpointermove=e=>{if(!e.buttons)return;const g=document.elementFromPoint(e.clientX,e.clientY)?.closest?.(".suds g[data-i]");if(g)hit(g)};
      svg.querySelectorAll("g[data-i]").forEach(g=>onTap(g,()=>hit(g)));
    };
    HANDS.want=T("Finger pads","Pulpe des doigts");
    $("#stage").innerHTML=`<h2 class="q">${T("You shampoo with…","Tu laves avec…")}</h2><div class="opts">${shuffle([["Finger pads","Pulpe des doigts",1],["Nails, gently","Les ongles, doucement",0],["Flat palms","Les paumes à plat",0]]).map(x=>`<button class="opt" data-ok="${x[2]}">${T(x[0],x[1])}</button>`).join("")}</div>`;
    $("#stage").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{if(b.dataset.ok==="1"){beep("good");draw()}else{slip=true;beep("bad");b.disabled=true;b.classList.add("wrong")}});
  },
  // the client pays cash: round to 5 cents, hand back the change
  till(o={}){
    const p=o.price??any([30,45,50,65,70,85]),tot=Math.round(p*114.975)/100,due=Math.round(tot*20)/20,gave=[20,40,50,60,80,100,120,140,160,200,220,240].find(x=>x>due+.5),want=Math.round((gave-due)*100),$$=n=>t(usd(n)),D=[2000,1000,500,200,100,25,10,5];let mine=[];HANDS.want=want;
    const face=c=>c>=500?`<span class="bill b${c}">${T("$"+c/100,c/100+" $")}</span>`:`<span class="coin c${c}">${c>=100?T("$"+c/100,c/100+" $"):c+"¢"}</span>`;
    $("#stage").innerHTML=`<div class="bill-top"><span>${$$(p)} + TPS + TVQ</span><strong>${$$(tot)}</strong><small>${T("Cash received:","Comptant reçu :")} ${$$(gave)}</small></div><h2 class="q">${T("Give the change.","Rends la monnaie.")}</h2><div id="hand"></div><div class="drawer">${D.map(c=>`<button data-m="${c}" aria-label="${$$(c/100)}">${face(c)}</button>`).join("")}</div>`;
    const draw=()=>{const s=mine.reduce((a,b)=>a+b,0);$("#hand").innerHTML=`<div>${mine.map((c,i)=>`<button data-x="${i}" aria-label="${T("Take back","Reprendre")} ${$$(c/100)}">${face(c)}</button>`).join("")}</div><strong>${$$(s/100)}</strong>`;$("#hand").querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>{mine.splice(b.dataset.x,1);draw()});$("#go").disabled=!s};
    footer(`<button class="btn wide" id="go" disabled>${T("Hand it over","Remettre")}</button>`);draw();
    $("#stage").querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{if($("#stage").classList.contains("answered")||mine.length>13)return;mine.push(+b.dataset.m);mine.sort((a,b)=>b-a);beep("tap");draw()});
    $("#go").onclick=()=>{$("#stage").querySelectorAll("[data-m],[data-x]").forEach(b=>b.disabled=true);answer(mine.reduce((a,b)=>a+b,0)===want,[`Cash rounds to ${$$(due)}. Change: ${usd(want/100)[0]}.`,`Comptant arrondi à ${$$(due)}. Monnaie : ${usd(want/100)[1]}.`])};
  },
  fade(){GAMES.order({q:["Clipper cut. In which order?","Coupe à la tondeuse. Dans quel ordre ?"],items:[["Short guard at the bottom","Sabot court en bas"],["Longer guard above","Sabot plus long au-dessus"],["Blend the line between them","Fondre la ligne entre les deux"],["Shears on top","Ciseaux sur le dessus"]],why:["Short to long upward, blend, then the top.","Du court au long en montant, fondu, puis le dessus."]})},
  extend(){GAMES.order({q:["Put in the extensions. In which order?","Pose les rallonges. Dans quel ordre ?"],items:[["Match colour and density","Assortir couleur et densité"],["Wash, no conditioner","Laver, sans revitalisant"],["Dry completely","Sécher complètement"],["Attach","Fixer"],["Cut to blend","Couper pour fondre"]],why:["Conditioner or damp hair makes the bond slip.","Revitalisant ou humidité : l’attache glisse."]})},
  refill(){
    choices(`<h2 class="q">${T("Pale blond going brown. What goes on first?","Blond pâle qui devient brun. Quoi d’abord ?")}</h2>${strip([UNDER[10],"#c9803a","#6b3a1f"])}`,shuffle([["A warm filler","Un repigmentant chaud"],["Ash brown, straight on","Le brun cendré, directement"],["A violet toner","Une patine violette"]].map((x,n)=>({label:t(x),ok:n===0}))),["Pale hair has lost its warmth. Without it, brown turns khaki.","Le cheveu pâle a perdu son chaud. Sans lui, le brun vire kaki."]);
    HANDS.want=T("A warm filler","Un repigmentant chaud");
  },
  grain(){
    const dirs=[["⬇️","Down","Vers le bas",90],["↙️","Down left","En bas à gauche",135],["↘️","Down right","En bas à droite",45],["➡️","To the right","Vers la droite",0]],i=any([0,1,2,3]),a=dirs[i][3]*Math.PI/180;
    let hairs="";for(let y=0;y<5;y++)for(let x=0;x<7;x++){const X=34+x*22+(y%2)*8,Y=24+y*24;hairs+=`<path d="M${X} ${Y}l${(Math.cos(a)*13).toFixed(1)} ${(Math.sin(a)*13).toFixed(1)}"/><circle cx="${X}" cy="${Y}" r="1.6"/>`}
    choices(`<h2 class="q">${T("The beard grows this way. First razor pass?","Le poil pousse comme ça. Première passe du rasoir ?")}</h2><svg viewBox="0 0 210 146" class="head" role="img" aria-label="${T("Hair growing: ","Pousse : ")+T(dirs[i][1],dirs[i][2])}"><rect width="210" height="146" rx="26" fill="#f0c09a"/><g stroke="#4a2c1a" stroke-width="3" stroke-linecap="round" fill="#4a2c1a">${hairs}</g></svg>`,
      dirs.map((d,k)=>({label:`${d[0]} ${T(d[1],d[2])}`,ok:k===i})),["With the grain, skin stretched.","Dans le sens du poil, peau tendue."]);
    HANDS.want=T(dirs[i][1],dirs[i][2]);
  },
  nozzle(){
    const pic=(n)=>`<svg viewBox="0 0 90 90" width="74" aria-hidden="true"><path d="M58 6V84" stroke="#7a4a6b" stroke-width="12" stroke-linecap="round"/><circle cx="58" cy="8" r="7" fill="#f0c09a"/><g stroke="#22d3ee" stroke-width="5" fill="none" stroke-linecap="round"><path d="${["M18 16L44 44M44 44l-12-2M44 44l-2-12","M18 74L44 46M44 46l-12 2M44 46l-2 12","M8 45H42M42 45l-9-8M42 45l-9 8"][n]}"/></g></svg>`;
    choices(`<h2 class="q">${T("She wants shine. Where does the air go?","Elle veut de la brillance. Où va l’air ?")}</h2>`,shuffle([["Root to tip","Racine vers pointe"],["Tip to root","Pointe vers racine"],["Straight at the strand","Droit sur la mèche"]].map((x,n)=>({label:`<span class="picrow">${pic(n)}${t(x)}</span>`,ok:n===0}))),["Following the scales flattens the cuticle: shine.","Suivre les écailles ferme la cuticule : brillance."]);
    HANDS.want=T("Root to tip","Racine vers pointe");
  },
  rods(o={}){
    const tight=o.tight??Math.random()<.5;
    choices(`<h2 class="q">${tight?T("“I want tight curls.” Which rod?","« Je veux des boucles serrées. » Quel bigoudi ?"):T("“I want loose waves.” Which rod?","« Je veux de grandes ondulations. » Quel bigoudi ?")}</h2>`,[[13,"Small","Petit"],[33,"Large","Gros"]].map(([r,a,b],n)=>({label:`<span class="picrow">${ring(r)}${T(a,b)}</span>`,ok:(n===0)===tight})),["Rod size = curl size.","Grosseur du bigoudi = grosseur de la boucle."]);
    HANDS.want=tight?T("Small","Petit"):T("Large","Gros");
  },
  perm(){GAMES.order({q:["Do the perm.","Fais la permanente."],items:[["➰ Wrap on rods","➰ Enrouler sur les bigoudis"],["🛡️ Protective cream and cotton","🛡️ Crème protectrice et ouate"],["🧴 Lotion, check as directed","🧴 Lotion, vérifier selon la fiche"],["🚿 Rinse very well","🚿 Rincer à fond"],["🔒 Neutralizer, full time","🔒 Neutralisant, temps complet"]],why:["The neutralizer locks the curl.","Le neutralisant fixe la boucle."]})},
  // name what the picture shows, or decide on it for the service booked
  look(){
    const k=any(Object.keys(NAMED)),[at,name]=NAMED[k],r=RISKS[k]||CALM[k]||{see:OKAY[1],why:["It springs back: sound hair.","Elle revient : cheveu sain."]},s=any(Object.values(SERVICES).filter(s=>(s.risks.concat(s.calm||[])).includes(k))),decide=s&&Math.random()<.5;
    const q=decide?t(name)+". "+T("Booked: ","Prévu : ")+t(s.name).toLowerCase()+". "+T("You…","Tu…"):T("What do you see?","Que vois-tu ?"),right=r.plan??0;
    const list=decide?PLANS.map((p,i)=>({label:p[0]+" "+T(p[1],p[2]),ok:i===right})):[k,...shuffle(Object.keys(NAMED).filter(x=>x!==k&&NAMED[x][0]===at)).slice(0,3)].map((x,i)=>({label:t(NAMED[x][1]),ok:i===0}));
    HANDS.want=decide?T(PLANS[right][1],PLANS[right][2]):t(name);
    choices(`<div class="shot">${lookShot(k,any(SKINS),L_(dark()))}</div><h2 class="q">${q}</h2>`,shuffle(list),r.see.map((x,i)=>x+" "+r.why[i]));
  },
  grey(){
    choices(`<h2 class="q">${T("Mix the tint: cover her grey.","Prépare la teinture : couvrir ses blancs.")}</h2>`,shuffle([["Natural shade + 20 vol","Teinte naturelle + 20 vol"],["Fashion shade alone + 10 vol","Teinte mode seule + 10 vol"],["Natural shade + 40 vol","Teinte naturelle + 40 vol"]].map((x,n)=>({label:t(x),ok:n===0}))),["A natural shade gives cover; 20 vol is the usual pick for grey.","Le naturel couvre ; 20 vol est le choix habituel pour les blancs."]);
    HANDS.want=T("Natural shade + 20 vol","Teinte naturelle + 20 vol");
  }
};
// a hands-on finish for these lessons, every visit
const HANDS_ON={map:"head",dev:"mix",finish:"snip",cuts:"fade",ext:"extend",fix:"refill",desk:"till",clean:"reset",wash:"suds",care:"zones:condition",beard:"grain",dry:"nozzle",grey:"zones:tint",foils:"foils",bleach:"zones:bleach",perm:"rods",relax:"zones:relax",cutfix:"repair:cut",rescue:"repair:colour"};
const handsStep=id=>{const [lab,job]=(HANDS_ON[id]||"").split(":");return lab?[{g:{type:"lab",lab,arg:job&&{job}}}]:[]};

/* ---------- the salon game ---------- */
const PLANS=[["✅","Start","Commencer","All checks clear","Tout est vérifié, rien à signaler"],["🧪","Test first, rebook","Tester, puis reporter","Something is unknown","Il manque une réponse"],["🛑","No today, offer a safe service","Refuser, offrir une option sûre","It would harm her skin or hair","Ça abîmerait sa peau ou ses cheveux"],["🩺","Refer discreetly","Référer discrètement","May spread, or needs a diagnosis","Contagieux, ou à diagnostiquer"]];
const CHECKS=[["👀","Skin","Peau"],["〰️","Wet strand","Mèche mouillée"],["💬","History","Historique"]];
// check that reveals it, what you see, right plan, why, what happens if you start anyway
const PAMT_SRC="PAMT, guide du compagnon, 7.1",LICE_SRC="Québec.ca, Poux",RING_SRC="CHU Sainte-Justine, teigne";
const RISKS={
  sun:{at:0,see:["Red and tender. Sunburned yesterday.","Rouge et sensible. Coup de soleil hier."],plan:2,src:PAMT_SRC,why:["A burned scalp takes no chemicals. Rebook once it’s healed.","Aucun chimique sur un cuir chevelu brûlé. Reporte après guérison."],bad:["She jumps: it stings at once. Sunburn is a burn.","Elle sursaute : ça pique aussitôt. Un coup de soleil est une brûlure."]},
  pus:{at:0,see:["Yellow crusts and a little pus at the nape.","Croûtes jaunes et un peu de pus à la nuque."],plan:3,src:"PAMT, guide du compagnon, 2",why:["Signs of infection: no service at all. A doctor looks first.","Signes d’infection : aucun service. Un médecin regarde d’abord."],bad:["Your comb went right through an infection. Pus or crusts: no service.","Ton peigne est passé dans une infection. Pus ou croûtes : aucun service."]},
  bald:{at:0,see:["A smooth round bald spot. It wasn’t there last month.","Une plaque ronde, lisse, sans cheveux. Nouvelle depuis un mois."],plan:3,why:["A new bald spot needs a diagnosis. Chemicals wait.","Une nouvelle plaque demande un diagnostic. Les chimiques attendent."],bad:["More hair comes loose around the spot. A doctor should have seen it first.","D’autres cheveux tombent autour. Un médecin devait la voir d’abord."]},
  snap:{at:1,see:["It snaps the moment you pull.","Elle casse dès que tu tires."],plan:2,why:["No stretch left: chemicals will break it. Offer a treatment.","Plus d’élasticité : un chimique la cassera. Offre un soin."],bad:["Ends break off in the towel. That strand had warned you.","Les pointes cassent dans la serviette. La mèche t’avait avertie."]},
  mystery:{at:2,see:["A cousin dyed it in spring. She can’t say with what.","Une cousine l’a teinte au printemps. Elle ignore avec quoi."],plan:1,why:["Unknown dye = strand test. Metal salts can heat up under bleach.","Teinture inconnue = test sur mèche. Des sels métalliques peuvent chauffer."],bad:["The lengths turn a muddy orange and feel hot. Unknown dye, no test.","Les longueurs virent orange boueux et chauffent. Teinture inconnue, pas de test."]},
  patch:{at:2,see:["She has never had a patch test for this colour.","Aucun test d’allergie pour cette couleur."],plan:1,why:["No patch test = unknown. Do it as far ahead as the label says.","Sans test, on ne sait pas. Fais-le au délai indiqué sur l’étiquette."],bad:["The next day her scalp swells. Even regulars can react.","Le lendemain, son cuir chevelu enfle. Même une habituée peut réagir."]},
  sore:{at:0,see:["Fresh scratches, raw in two spots.","Égratignures fraîches, à vif à deux endroits."],plan:2,src:PAMT_SRC,why:["Broken skin: chemicals burn it. Nothing to diagnose, so rebook once healed.","Peau à vif : le produit la brûle. Rien à diagnostiquer, donc reporte après guérison."],bad:["“It burns!” You rinse in a hurry. No chemicals on broken skin.","« Ça brûle ! » Tu rinces en vitesse. Jamais de chimique sur une peau abîmée."]},
  lice:{at:0,see:["Tiny white ovals near the nape. They don’t slide off.","Petits ovales blancs à la nuque. Ils ne glissent pas."],plan:3,src:LICE_SRC,why:["Glued on: probably nits, and they spread. No service; pharmacist.","Collés : sans doute des lentes, et ça se transmet. Aucun service ; pharmacien."],bad:["Those were nits. You served her anyway, and your comb, cape and towel all need cleaning.","C’étaient des lentes. Peigne, cape et serviette sont à nettoyer, et elle devait voir un pharmacien."]},
  ring:{at:0,see:["A round scaly patch with broken hairs.","Une plaque ronde squameuse, cheveux cassés."],plan:3,src:RING_SRC,why:["Could be ringworm: contagious. A doctor decides, not you.","Peut-être la teigne : contagieux. Un médecin tranche, pas toi."],bad:["It could be ringworm, which spreads. She should have seen a doctor first.","C’est peut-être la teigne, qui se transmet. Il fallait voir un médecin."]},
  gummy:{at:1,see:["It stretches like gum and stays long.","Elle s’étire comme une gomme et reste longue."],plan:2,why:["Gummy hair: no chemicals. Offer a repair treatment.","Cheveu gommeux : aucun chimique. Offre un soin."],bad:["Whole strands break off in the basin. Gummy hair means no chemicals.","Des mèches cassent au lavabo. Gommeux = aucun chimique."]},
  henna:{at:2,see:["Home henna, a few months ago.","Du henné maison, il y a quelques mois."],plan:1,why:["Henna with metal salts can heat and smoke. Strand test first.","Un henné à sels métalliques peut chauffer et fumer. Teste une mèche d’abord."],bad:["The foil heats up and smokes. Henna needs a strand test first.","Le papier chauffe et fume. Avec du henné, teste d’abord."]},
  lye:{at:2,see:["Hydroxide relaxer last spring, still on her lengths.","Défrisage à l’hydroxyde au printemps, encore sur les longueurs."],plan:2,why:["Hydroxide and perm lotion destroy hair together.","L’hydroxyde et la lotion à permanente détruisent le cheveu."],bad:["The hair breaks off at the rods. Hydroxide and thio never mix.","Le cheveu casse aux bigoudis. Hydroxyde et thio : jamais ensemble."]},
  allergy:{at:2,see:["A dye made her face swell last year. A doctor confirmed the allergy.","Une teinture lui a fait enfler le visage l’an passé. Un médecin a confirmé l’allergie."],plan:2,why:["A known dye allergy: no dye, and no patch test from you. Offer a cut.","Allergie connue : pas de teinture, et pas de test fait par toi. Offre une coupe."],bad:["Her eyelids swell within the hour. You call 911.","Ses paupières enflent dans l’heure. Tu appelles le 911."]},
  dark:{at:2,see:["A “gradual” grey-hiding lotion every morning, for months.","Une lotion « progressive » contre les blancs chaque matin, depuis des mois."],plan:1,why:["Those lotions can leave metal salts. Strand test first.","Ces lotions peuvent laisser des sels métalliques. Teste une mèche d’abord."],bad:["The strand heats up and turns greenish. That lotion needed a test.","La mèche chauffe et verdit. Cette lotion demandait un test."]},
  thio:{at:2,see:["Permed in the fall, still on her lengths.","Permanente cet automne, encore sur les longueurs."],plan:2,why:["Thio perm, then hydroxide relaxer: the hair is destroyed.","Permanente au thio, puis défrisant à l’hydroxyde : cheveu détruit."],bad:["The lengths dissolve in the rinse. Hydroxide over thio, never.","Les longueurs se défont au rinçage. Hydroxyde sur thio, jamais."]},
  fume:{at:2,see:["Hair never treated. She brought her own kit: “formaldehyde 2%”.","Cheveux jamais traités. Elle apporte sa trousse : « formaldéhyde 2 % »."],plan:2,src:"Santé Canada, Liste critique",why:["Canada’s limit is 0.01%. Refuse the kit, offer a blow-dry.","La limite au Canada est de 0,01 %. Refuse la trousse, offre un brushing."],bad:["Your eyes burn, hers too. 2% is 200 times the limit.","Tes yeux brûlent, les siens aussi. 2 %, c’est 200 fois la limite."]},
  traction:{at:0,see:["Thin, short hairs all along the hairline after years of tight braids. Skin calm.","Cheveux courts et clairsemés au contour, après des années de tresses serrées. Peau calme."],plan:2,why:["The cause is known: pulling. More weight pulls out more hair.","La cause est connue : la traction. Plus de poids en arrache plus."],bad:["Two weeks later the hairline is bare in spots. Weight did it.","Deux semaines plus tard, le contour est dégarni. C’est le poids."]},
  cuts:{at:0,see:["A cut on the jaw from this morning’s shave, still open.","Une coupure à la mâchoire, rasage de ce matin, encore ouverte."],plan:2,src:"PAMT, guide du compagnon, 9.2",why:["Open skin: no shave. You know the cause, so rebook once it’s closed.","Peau ouverte : pas de rasage. La cause est connue, donc reporte après guérison."],bad:["The razor reopens the cut. Never shave open skin.","Le rasoir rouvre la coupure. On ne rase jamais une peau ouverte."]}
};
// looks worrying, is fine: the facts say start
const CALM={
  flakes:{at:0,see:["A few dry flakes. They slide right off.","Quelques pellicules sèches. Elles glissent."],why:["Flakes that slide off are dandruff, not nits. Serve her.","Ça glisse : des pellicules, pas des lentes. Sers-la."]},
  plaques:{at:0,see:["Silvery plaques behind one ear, skin unbroken. “It’s my psoriasis.”","Plaques argentées derrière une oreille, peau intacte. « C’est mon psoriasis. »"],why:["Psoriasis isn’t contagious. Be gentle there; only chemicals would wait.","Le psoriasis n’est pas contagieux. Vas-y doucement ; seuls les chimiques attendraient."]},
  grown:{at:2,see:["Permed two years ago, all cut off since. No colour.","Permanente il y a deux ans, toute coupée depuis. Aucune couleur."],why:["That perm is gone. What’s on her head today has no chemicals in it.","Cette permanente est partie. Les cheveux d’aujourd’hui n’ont aucun chimique."]},
  pink:{at:2,see:["Pink three years ago, all cut off since. Patch test two days ago: no reaction.","Rose il y a trois ans, tout coupé depuis. Test il y a deux jours : rien."],why:["The pink is long gone and the test is done: nothing is unknown.","Le rose est parti depuis longtemps et le test est fait : rien d’inconnu."]},
  soft:{at:1,pic:"gummy",see:["It stretches like gum and stays long.","Elle s’étire comme une gomme et reste longue."],why:["Gummy hair can’t take chemicals. A repair treatment is exactly what it needs.","Un cheveu gommeux ne supporte aucun chimique. Un soin réparateur, c’est ce qu’il lui faut."]},
  scars:{at:0,see:["Old acne marks, skin closed and smooth.","Vieilles marques d’acné, peau fermée et lisse."],why:["Closed skin can be shaved. Open skin can’t.","Une peau fermée se rase. Une plaie, non."]}
};
// the same findings as picture questions: [look-alike group, name]
const NAMED={traction:["skin",["Thinning from pulling","Cheveux clairsemés par traction"]],sun:["skin",["Sunburn","Coup de soleil"]],pus:["skin",["Infection, with pus","Infection, avec du pus"]],bald:["skin",["Smooth bald patch","Plaque lisse sans cheveux"]],sore:["skin",["Open scratches","Égratignures ouvertes"]],lice:["skin",["Nits","Lentes"]],ring:["skin",["Possible ringworm","Teigne possible"]],flakes:["skin",["Dandruff","Pellicules"]],plaques:["skin",["Psoriasis plaques","Plaques de psoriasis"]],snap:["hair",["Strand with no stretch left","Mèche sans élasticité"]],gummy:["hair",["Gummy strand","Mèche gommeuse"]],spring:["hair",["Healthy strand","Mèche saine"]]};
const OKAY=[["Healthy, nothing to report.","Saine, rien à signaler."],["Stretches and springs back.","S’étire et revient."]];
const dark=()=>any([2,3,4,5]),L_=n=>LEVEL_HEX[n];
const SERVICES={
  roots:{icon:"🎨",name:["Grey cover","Couvrir les blancs"],pay:85,need:[0,1,2],risks:["patch","sore","sun","lice","allergy","dark"],teach:["grey","chem","scalp"],say:["My greys are back! Same brown as always, please.","Mes blancs sont revenus ! Le même brun que d’habitude."],past:["Same brown for years. Patch test two days ago: no reaction.","Même brun depuis des années. Test il y a deux jours : rien."],
    look:()=>({hair:L_(4),root:"#cbd5e1",style:any(["long","bob","even"])}),work:()=>[any([["grey"],["mix"]]),["zones",{job:"tint"}]],after:k=>({...k,root:k.hair})},
  blond:{icon:"🌟",name:["Highlights","Mèches"],pay:140,need:[0,1,2],risks:["henna","mystery","gummy","sore","ring","bald"],calm:["pink"],teach:["bleach","foils","read"],say:["Make me blond, with foils!","Blonde, avec des papiers !"],past:["Never coloured. Patch test two days ago: no reaction.","Jamais coloré. Test il y a deux jours : rien."],
    look:()=>({hair:L_(5),style:any(["long","layers"])}),work:()=>[["foils"],any([["wheel",2],["mix"]])],after:k=>({...k,hair:"#f3dfa6",root:"#a9793f"})},
  toner:{icon:"🌈",name:["Blue-based toner, no bleach","Patine bleue, sans décoloration"],ok:["A toner adds colour, it doesn’t bleach again. Strand springs back, test done: go. A gummy strand would mean no.","Une patine ajoute du reflet, elle ne redécolore pas. Mèche élastique, test fait : vas-y. Gommeuse, ce serait non."],pay:60,need:[0,1,2],risks:["patch","sore","gummy"],teach:["wheel","chem"],say:["Help, my highlights turned orange.","Au secours, mes mèches sont orange."],past:["Highlights last week. Patch test two days ago: no reaction.","Mèches la semaine passée. Test il y a deux jours : rien."],
    look:()=>({hair:"#f08a2c",style:any(["long","bob","layers"])}),work:()=>[["wheel",1]],after:k=>({...k,hair:"#c9a06c"})},
  perm:{icon:"➰",name:["Perm","Permanente"],pay:120,need:[0,1,2],risks:["lye","gummy","snap","sun"],calm:["grown"],teach:["perm","read"],say:["I dream of curls!","Je rêve de boucles !"],past:["No relaxer, no bleach, no colour.","Aucun défrisant, décolorant ni couleur."],
    look:()=>({hair:L_(dark()),style:any(["long","even"])}),work:()=>[["rods"],["perm"]],after:k=>({...k,curly:true})},
  cut:{icon:"✂️",name:["Haircut","Coupe"],pay:50,need:[0],risks:["lice","ring","pus"],calm:["flakes","plaques"],teach:["elev","scalp"],past:["Regular trims, no colour.","Coupes régulières, aucune couleur."],
    look:()=>({hair:L_(dark()+any([0,3])),style:"long",deg:any([0,45,90,180])}),work:k=>[["elev",{deg:k.deg,say:CUT_SAY[k.deg]}]],after:k=>({...k,style:{0:"bob",45:"stack",90:"even",180:"layers"}[k.deg]})},
  blow:{icon:"💨",name:["Wash & blow-dry","Shampoing et brushing"],pay:40,need:[0],risks:["lice","pus"],calm:["flakes","plaques"],teach:["wash","dry"],say:["Wash and blow-dry. I want shine!","Shampoing et brushing. Je veux que ça brille !"],past:["No colour, no chemicals.","Aucune couleur, aucun chimique."],
    look:()=>({hair:L_(dark()+2),style:"long"}),work:()=>[["suds"],["nozzle"]],after:k=>({...k,root:L_(8)})},
  even:{icon:"📏",name:["Cut repair","Coupe à réparer"],pay:45,need:[0],risks:["lice","pus"],calm:["flakes"],teach:["cutfix"],say:["My last cut is all wrong. Can you save it?","Ma dernière coupe est ratée. Tu peux la sauver ?"],past:["Cut last week elsewhere. No colour.","Coupée la semaine passée ailleurs. Aucune couleur."],
    look:()=>({hair:L_(dark()),style:"even"}),work:()=>[["repair",{job:"cut"}]],after:k=>({...k,style:"bob"})},
  rescue:{icon:"🎯",name:["Colour repair, deposit only","Couleur à réparer, sans décoloration"],pay:80,need:[0,1,2],risks:["patch","sore","gummy"],teach:["rescue"],say:["I did my colour at home… look at my roots!","J’ai fait ma couleur à la maison… regarde mes racines !"],past:["One box dye last week, she brought the box. Patch test two days ago: no reaction.","Une teinture la semaine passée, elle a la boîte. Test il y a deux jours : rien."],
    look:()=>({hair:"#6b3a1f",root:"#d2691e",style:any(["long","bob"])}),work:()=>[["repair",{fix:"hot"}]],after:k=>({...k,root:k.hair})},
  shave:{icon:"🪒",name:["Shave","Rasage"],pay:45,need:[0],risks:["cuts"],calm:["scars"],teach:["beard"],say:["Clean shave, please.","Un rasage complet, s’il vous plaît."],past:["Shaves every week.","Se rase chaque semaine."],
    look:()=>({hair:L_(dark()),style:"short",beard:true}),work:()=>[["grain"]],after:k=>({...k,beard:false})},
  fade:{icon:"💈",name:["Clipper cut","Coupe à la tondeuse"],pay:38,need:[0],risks:["lice","ring","pus"],calm:["flakes","plaques"],teach:["cuts","clipper"],say:["Short on the sides, longer on top.","Court sur les côtés, plus long sur le dessus."],past:["Cut every month. No colour.","Coupe chaque mois. Aucune couleur."],
    look:()=>({hair:L_(dark()),style:"even"}),work:()=>[["fade"]],after:k=>({...k,style:"short"})},
  ends:{icon:"✂️",name:["Ends trim","Couper les pointes"],pay:30,need:[0],risks:["lice","pus"],calm:["flakes","plaques"],teach:["finish"],say:["Just tidy the ends, I’m growing it!","Juste les pointes, je la laisse pousser !"],past:["Trim every three months. No colour.","Pointes aux trois mois. Aucune couleur."],
    look:()=>({hair:L_(dark()+any([0,2,4])),style:"layers"}),work:()=>[["snip"]],after:k=>({...k,style:"long"})},
  relax:{icon:"🪢",name:["Relaxer, new growth","Défrisage, repousse"],pay:110,need:[0,1,2],risks:["thio","sore","gummy","sun"],teach:["relax"],say:["My roots are growing in curly again.","Mes racines recommencent à friser."],past:["Same hydroxide relaxer every 10 weeks. No colour.","Même défrisant à l’hydroxyde aux 10 semaines. Aucune couleur."],
    look:()=>({hair:L_(2),skin:any(SKINS.slice(2)),style:"bob",curly:true}),work:()=>[["zones",{job:"relax"}]],after:k=>({...k,curly:false})},
  smooth:{icon:"🔥",name:["Smoothing treatment","Lissage"],pay:160,need:[0,1,2],risks:["fume","sore","snap"],teach:["relax","heat"],say:["I’m done fighting frizz every morning.","J’en ai assez des frisottis chaque matin."],past:["Hair never treated. The salon’s product lists no formaldehyde.","Cheveux jamais traités. Le produit du salon n’affiche aucun formaldéhyde."],
    look:()=>({hair:L_(dark()),style:"long",curly:true}),work:()=>[["nozzle"]],after:k=>({...k,curly:false})},
  ext:{icon:"💁",name:["Extensions","Rallonges"],pay:180,need:[0],risks:["traction","sore","lice"],calm:["flakes"],teach:["ext"],say:["I want long hair for the wedding!","Je veux les cheveux longs pour le mariage !"],past:["First time with extensions. No colour.","Premières rallonges. Aucune couleur."],
    look:()=>({hair:L_(dark()+2),style:"bob"}),work:()=>[["extend"]],after:k=>({...k,style:"long"})},
  mask:{icon:"💆",name:["Repair treatment","Soin réparateur"],pay:45,need:[0,1],risks:["pus","lice"],calm:["soft"],teach:["care","read"],say:["Too much bleach. My hair feels awful.","Trop de décolorant. Mes cheveux sont affreux."],past:["Bleached three times this year.","Décolorés trois fois cette année."],
    look:()=>({hair:"#ecd093",style:any(["long","bob"])}),work:()=>[["zones",{job:"condition"}]],after:k=>({...k,root:"#f7e3ac"})},
  refill:{icon:"🍫",name:["Blond back to brown","Du blond au brun"],pay:130,need:[0,1,2],risks:["allergy","patch","gummy","sore"],teach:["fix"],say:["I miss my brown. Take me back!","Mon brun me manque. On y retourne !"],past:["Bleached blond since spring. Patch test two days ago: no reaction.","Blond décoloré depuis le printemps. Test il y a deux jours : rien."],
    look:()=>({hair:"#f0d98f",style:any(["long","bob","layers"])}),work:()=>[["refill"],["mix"]],after:k=>({...k,hair:"#6b3a1f",root:"#6b3a1f"})}
};
// what she asks on the way out: one factual answer per service, right one first
const Q_=(en,fr,a,b,w,x)=>{const f=b.split("|");return{type:"client",q:[en,fr],a:a.split("|").map((v,i)=>[v,f[i]]),why:[w,x]}};
const HOME={
  roots:[Q_("If it itches tonight, is that normal?","Si ça pique ce soir, c’est normal ?","Rinse it, call me. Trouble breathing: 911.|Yes, colour always itches.|Put on a cream and wait.","Rincez et appelez-moi. Mal à respirer : 911.|Oui, une couleur pique toujours.|Mettez une crème et attendez.","A dye reaction can take up to 72 hours to show.","Une réaction peut prendre jusqu’à 72 heures."),Q_("Do I need the patch test again next time?","Je refais le test d’allergie la prochaine fois ?","Yes, before every colour.|No, once is enough.|Only if we change shade.","Oui, avant chaque couleur.|Non, une fois suffit.|Seulement si on change de teinte.","Even regulars can become allergic.","Même une habituée peut devenir allergique.")],
  blond:[Q_("Next time, bleach it all again?","La prochaine fois, on redécolore tout ?","Only the new growth.|Yes, root to tip.|Just the ends.","Seulement la repousse.|Oui, de la racine à la pointe.|Juste les pointes.","Overlap breaks hair that is already bleached.","Le chevauchement casse un cheveu déjà décoloré.")],
  toner:[Q_("Did that toner make me lighter?","La patine m’a éclaircie ?","No, it only cancels the orange.|Yes, by one level.|Yes, by two levels.","Non, elle annule seulement l’orange.|Oui, d’un ton.|Oui, de deux tons.","A toner adds colour. Only bleach or lift goes lighter.","Une patine ajoute du reflet. Seul un éclaircissement pâlit.")],
  perm:[Q_("Can I wash it tonight?","Je peux les laver ce soir ?","Follow the maker’s sheet: often 48 h.|Yes, with hot water.|Not for three weeks.","Suivez la fiche du fabricant : souvent 48 h.|Oui, à l’eau chaude.|Pas avant trois semaines.","Some perms ask for no washing for 48 hours.","Certaines permanentes demandent 48 heures sans lavage.")],
  cut:[Q_("How much will it grow before next month?","Ça va pousser de combien d’ici un mois ?","About 1 cm.|About 4 cm.|Almost nothing.","Environ 1 cm.|Environ 4 cm.|Presque rien.","Hair grows about 1 cm a month.","Le cheveu pousse d’environ 1 cm par mois.")],
  blow:[Q_("My flat iron sizzles on my hair. Normal?","Mon fer grésille sur mes cheveux. Normal ?","No, they’re wet. Dry them first.|Yes, it’s the protectant.|Yes, turn it up.","Non, ils sont mouillés. Séchez d’abord.|Oui, c’est le protecteur.|Oui, montez la chaleur.","Sizzle is water boiling inside the hair.","Ça grésille : l’eau bout dans le cheveu.")],
  even:[Q_("Can you make the short side longer?","Pouvez-vous rallonger le côté court ?","No. The long side comes down to it.|Yes, by stretching it.|Yes, with thinning shears.","Non. On ramène le long au court.|Oui, en l’étirant.|Oui, avec les ciseaux à amincir.","Length can’t be added back.","On ne rajoute pas de longueur.")],
  rescue:[Q_("Can I lighten it myself next week?","Je peux l’éclaircir moi-même la semaine prochaine ?","Not before a strand test here.|Yes, with a 40 vol kit.|Yes, if you leave it longer.","Pas avant un test sur mèche ici.|Oui, avec une trousse 40 vol.|Oui, en laissant plus longtemps.","Dye under bleach can surprise: always test.","De la teinture sous un décolorant surprend : on teste toujours.")],
  shave:[Q_("A tiny nick. Got a styptic pencil?","Une petite coupure. Avez-vous un crayon hémostatique ?","Not a shared one. Clean gauze.|Sure, everyone uses it.|Just wipe it with the towel.","Pas un crayon partagé. Gaze propre.|Oui, tout le monde s’en sert.|Essuyez avec la serviette.","A shared pencil can carry blood to the next client.","Un crayon partagé peut porter le sang au suivant.")],
  fade:[Q_("Why dry, with the clipper over the comb?","Pourquoi à sec, la tondeuse sur peigne ?","Wet hair bends away from the comb.|The clipper would rust.|It’s faster, that’s all.","Mouillé, le cheveu s’écarte du peigne.|La tondeuse rouillerait.|C’est plus rapide, c’est tout.","Dry hair stands up straight over the comb.","Sec, le cheveu se tient droit sur le peigne.")],
  ends:[Q_("My brother pays less for the same trim?","Mon frère paie moins pour la même coupe ?","No. We price by time, not gender.|Yes, women always pay more.|Yes, if he has a beard.","Non. Notre prix suit le temps, pas le genre.|Oui, les femmes paient toujours plus.|Oui, s’il a une barbe.","Price by length or time: a safer choice than by gender.","Fixer le prix selon la longueur ou le temps : plus prudent que selon le genre.")],
  relax:[Q_("In 10 weeks, the whole head again?","Dans 10 semaines, toute la tête ?","Only the new growth.|Yes, for a smoother look.|The ends, twice.","Seulement la repousse.|Oui, pour lisser plus.|Les pointes, deux fois.","Overlap breaks relaxed hair.","Le chevauchement casse un cheveu défrisé.")],
  smooth:[Q_("I saw a kit online: 1% formaldehyde. Fine?","J’ai vu une trousse en ligne : 1 % de formaldéhyde. Ça va ?","No. Canada’s limit is 0.01%.|Yes, under 2% is allowed.|Yes, with a window open.","Non. La limite au Canada est de 0,01 %.|Oui, sous 2 %, c’est permis.|Oui, avec une fenêtre ouverte.","1% is 100 times the limit.","1 %, c’est 100 fois la limite.")],
  ext:[Q_("How do I brush them?","Je les brosse comment ?","From the ends up.|From the roots down.|Never brush them.","En partant des pointes.|En partant des racines.|Ne les brossez jamais.","Starting at the ends doesn’t pull on the attachments.","Partir des pointes ne tire pas sur les attaches.")],
  mask:[Q_("So, more bleach next week?","Alors, encore du décolorant la semaine prochaine ?","Only if a wet strand springs back.|Yes, the mask fixed it.|Yes, at 40 vol.","Seulement si une mèche mouillée revient.|Oui, le masque a tout réparé.|Oui, à 40 vol.","A treatment helps, the strand decides.","Le soin aide, la mèche décide.")],
  refill:[Q_("Why that copper layer before my brown?","Pourquoi du cuivré avant mon brun ?","Without it, brown turns khaki.|To make it dry faster.|To hide the smell.","Sans ça, le brun vire kaki.|Pour sécher plus vite.|Pour cacher l’odeur.","Bleached hair has no warmth left under the brown.","Un cheveu décoloré n’a plus de chaud sous le brun.")]
};
const CUT_SAY={0:["“One solid line, full at the bottom.”","« Une ligne pleine, lourde en bas. »"],45:["“A bob with shape and weight at the back.”","« Un carré avec du galbe et du poids à l’arrière. »"],90:["“Movement everywhere.”","« Du mouvement partout. »"],180:["“Keep my length, long layers.”","« Garde ma longueur, de longues couches. »"]};
const NAMES=["Maya","Chloé","Sofia","Inès","Rose","Aïcha","Léa","Mia","Jade","Emma","Alice","Nora","Béatrice","Camille","Yasmine","Juliette"],MEN=["Sam","Hugo","Omar","Léo","Félix","Malik"];
function makeClient(key,risky,taken=[]){
  const s=SERVICES[key],k={...LOOKS(),...s.look()};
  return{key,s,k,name:any((key==="shave"?MEN:NAMES).filter(n=>!taken.includes(n))),risk:risky?RISKS[any(s.risks)]:null,calm:s.calm&&Math.random()<.5?CALM[any(s.calm)]:null,slips:0,seen:new Set()};
}
// the next three clients, shown in the book before they sit down
let book=[];
function cast(n){
  const known=Object.keys(SERVICES).filter(k=>SERVICES[k].teach.some(done)),pool=known.length>n?known:Object.keys(SERVICES);
  // a full day always mixes safe and risky clients, so neither "always start" nor "always refuse" works
  const risky=n>1?shuffle([true,false,Math.random()<.5]):[Math.random()<.5];
  const taken=book.map(c=>c.name);
  return shuffle(pool).slice(0,n).map((k,i)=>{const c=makeClient(k,risky[i],taken);taken.push(c.name);return c});
}
const dayBook=()=>book.length?book:book=cast(3);
function startSalon(n=3,cs=n>1?dayBook():cast(1)){
  const steps=[];if(n>1)book=[];
  const calls=quizzable(ALL.filter(x=>["react","redo","cutfix","rescue","safe","clean","firstaid","prices","rights","chem"].includes(x.id))).filter(s=>["mc","client","order"].includes(s.g.type));
  cs.forEach((c,i)=>{steps.push({play:()=>arrive(c),c});if(i<n-1)steps.push({after:c});if(i===0&&n>1)steps.push({...any(calls)})});
  start("salon",steps,{cs});
}
// one client from the book; somebody else takes the free slot
const seatOne=i=>{const c=dayBook()[i];book[i]=cast(1)[0];startSalon(1,[c])};
function arrive(c){
  const say=c.s.say||CUT_SAY[c.k.deg].map(x=>x.replace(/^[“«]\s?|\s?[”»]$/g,""));
  $("#stage").innerHTML=`<div class="station">${stationArt()}${person(c.k,"calm",150)}<div class="bubble"><b>${c.name}</b><p>${t(say)}</p><small>${c.s.icon} ${t(c.s.name)}</small></div></div>
  <div class="checks">${CHECKS.map((x,i)=>`<button data-c="${i}" aria-pressed="false"><span class="peek"><b>${x[0]}</b></span>${T(x[1],x[2])}</button>`).join("")}</div><div id="finds" aria-live="polite"></div>
  <h3>${T("Your call","À toi de décider")}</h3><div class="plans">${PLANS.map((x,i)=>`<button class="opt" data-p="${i}"><b>${x[0]}</b> ${T(x[1],x[2])}<small>${T(x[3],x[4])}</small></button>`).join("")}</div>`;
  const open=i=>{
    if(!$(`#f${i}`)){
      const pic=findShot(c,i);$(`[data-c="${i}"] .peek`).innerHTML=findShot(c,i);
      $("#finds").insertAdjacentHTML("beforeend",`<figure id="f${i}">${pic}<figcaption>${t(c.risk?.at===i?c.risk.see:!c.risk&&c.calm?.at===i?c.calm.see:i===2?c.s.past:OKAY[i])}</figcaption></figure>`);
    }
    $("#finds").querySelectorAll("figure").forEach(f=>f.classList.toggle("on",f.id==="f"+i));
    $("#stage").querySelectorAll("[data-c]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.c===i));
  };
  $("#stage").querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{const i=+b.dataset.c;if(!$("#stage").classList.contains("answered"))c.seen.add(i);beep("tap");open(i)});
  $("#stage").querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{
    if($("#stage").classList.contains("answered"))return;
    const p=+b.dataset.p,want=c.risk?c.risk.plan:0,skipped=c.s.need.filter(i=>!c.seen.has(i)),ok=p===want&&!skipped.length;
    c.hurt=!!c.risk&&p===0;c.served=p===0&&!c.risk;c.right=p===want;
    $("#stage").querySelectorAll("[data-p]").forEach(x=>{x.disabled=true;if(+x.dataset.p===want)x.classList.add("right")});if(p!==want)b.classList.add("wrong");
    const clue=c.risk||c.calm;if(clue){open(clue.at);$(`#f${clue.at}`).classList.add("clue")} // what decided it
    const show=()=>$(`[data-p="${want}"]`)?.scrollIntoView({block:"center"});setTimeout(show,50);
    c.slips+=c.right?+(skipped.length>0):2; // a wrong call costs two stars, a skipped check one
    const why=c.hurt?c.risk.bad:c.risk?c.risk.why:c.calm?.why||c.s.ok||["Skin whole, strand sound, history known: nothing blocks this service.","Peau intacte, mèche saine, historique connu : rien n’empêche ce service."];
    const src=c.risk?.src?`<small>📖 ${c.risk.src}</small>`:"";
    const miss=c.right&&skipped.length?[`You got lucky: check ${skipped.map(i=>CHECKS[i][1].toLowerCase()).join(", ")} first.`,`Coup de chance : vérifie d’abord ${skipped.map(i=>CHECKS[i][2].toLowerCase()).join(", ")}.`]:null;
    const more=c.served?[...c.s.work(c.k).map(([lab,arg])=>({g:{type:"lab",lab,arg},c})),{g:any(HOME[c.key]),c},...(Math.random()<.5?[{g:{type:"lab",lab:"till",arg:{price:c.s.pay}},c}]:[])]:[];
    run.steps.splice(run.i+1,0,...more,{play:()=>leave(c)});
    answer(ok,miss||why.map(x=>x+src));
  });
}
function leave(c){
  const stars=c.hurt?0:Math.max(1,3-c.slips),mood=c.hurt?"sad":stars===3?"wow":stars===2?"happy":"calm";
  c.stars=stars;c.pay=c.hurt?0:c.served?c.s.pay+[0,0,8,20][stars]:c.right?25:0; // play money only
  const line=c.hurt?["I’m not coming back.","Je ne reviendrai pas."]:c.served?stars===3?["I love it! Six weeks, same time?","J’adore ! Dans six semaines, même heure ?"]:["Nice, thank you.","C’est beau, merci."]:c.right?["Thank you for being honest. I’ll be back.","Merci de ton honnêteté. Je reviens."]:["Oh. Okay then.","Ah bon. D’accord."];
  $("#stage").innerHTML=`<div class="after"><div class="station ba">${stationArt()}${c.served?`${person(c.k,"calm",104)}<span>→</span>${person(c.s.after(c.k),mood,160)}`:person(c.k,mood,165)}</div><div class="bubble"><b>${c.name}</b><p>${t(line)}</p></div><div class="stars">${"★".repeat(stars)}${"☆".repeat(3-stars)}</div><p class="cash">💵 +${c.pay}</p></div>`;
  beep(stars>1?"win":"bad");if(stars===3)confetti(24);
  footer(`<button class="btn wide" id="go">${T("Continue","Continuer")}</button>`);$("#go").onclick=next;
}
// your salon, decorated with what you earn
// price and name; drawn by DECOR_ART in the same order
const DECOR=[[120,"Plant","Plante"],[200,"Art","Tableau"],[300,"Lights","Lumières"],[450,"Sofa","Divan"],[600,"Coffee bar","Coin café"],[800,"Music","Musique"],[1100,"Salon cat","Chat du salon"],[1500,"Trophy","Trophée"]];
const roomView=()=>`<div class="room">${roomArt(i=>S.salon.items.includes(i),dayBook()[0].k)}<span class="host">${mascot("happy",88,false,"✂️")}</span><b class="sign">${S.name?esc(first())+" · ":""}Salon</b></div>`;
const bookView3=()=>`<div class="book">${dayBook().map((c,i)=>`<button data-a="seat" data-v="${i}"><time>${[9,11,14][i]}${T(":00"," h")}</time><span class="face">${person(c.k,"happy",58)}</span><strong>${c.name}</strong><small>${c.s.icon} ${t(c.s.name)}</small></button>`).join("")}</div>`;
const shopView=()=>{
  const left=DECOR.map((d,i)=>[d,i]).filter(([,i])=>!S.salon.items.includes(i)).slice(0,3);
  return left.length?`<div class="shop">${left.map(([d,i])=>`<button data-a="buy" data-v="${i}" ${S.salon.cash<d[0]?"disabled":""}>${decorIcon(i)}<span>${T(d[1],d[2])}</span><i class="bar"><i style="width:${Math.min(100,S.salon.cash/d[0]*100)}%"></i></i>💵 ${d[0]}</button>`).join("")}</div>`:"";
};
