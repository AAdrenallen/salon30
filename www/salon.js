// Drawings, hands-on labs and the "open the salon" game. Loaded before app.js, whose helpers it uses at run time.

/* ---------- drawings ---------- */
const UNDER={3:"#3a1410",4:"#5b1d12",5:"#8a2f16",6:"#c4521b",7:"#e07f25",8:"#f0a83a",9:"#f7d560",10:"#fbf0ba",11:"#fff"}; // warmth uncovered while lifting
const LOOKS=()=>({skin:any(SKINS),cape:any(["#f472a8","#9d78f0","#4fc3b0","#5aa9f0"])});
let faceN=0;
// a steady face per question, so the same client does not change between taps
const extra=()=>person({skin:SKINS[++faceN%5],hair:LEVEL_HEX[1+faceN*3%9],style:["long","bob","even","short","layers"][faceN%5],curly:faceN%3===0},"calm",96);

// head in profile with one section held at an angle
function profile(deg){
  const a=deg*Math.PI/180,X=194,Y=92,dx=Math.sin(a),dy=Math.cos(a),lines=[-14,-7,0,7,14].map(o=>`<path d="M${X-6+o*.2*dy} ${Y+o}L${(X+dx*96+o*.5*dy).toFixed(1)} ${(Y+dy*96-o*.5*dx).toFixed(1)}"/>`).join("");
  return `<svg viewBox="40 -40 310 260" class="head" role="img" aria-label="${deg}°"><path d="M${X} ${Y+108}A108 108 0 0 0 ${X} ${Y-108}" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 6"/>
  ${[0,45,90,180].map(d=>{const r=d*Math.PI/180;return `<text x="${X+Math.sin(r)*118+(d===180?20:2)}" y="${Y+Math.cos(r)*112+4}" fill="${d===deg?"var(--pink)":"var(--mute)"}" font-size="13" font-weight="800">${d}°</text>`}).join("")}
  <path d="M116 200V150Q94 153 91 138Q93 134 89 131Q91 126 87 122Q78 122 76 118Q85 104 86 92Q82 34 142 34Q200 36 200 96Q198 128 168 146Q166 176 172 200Z" fill="#f7cba8"/><path d="M116 152Q140 156 168 146Q166 162 168 172Q140 178 116 162Z" fill="#d98d6d" opacity=".5"/><path d="M70 222Q78 188 114 184Q142 196 172 183Q184 190 188 222Z" fill="#f472a8"/><path d="M112 184Q142 200 174 183L178 190Q142 210 108 191Z" fill="#fff" opacity=".8"/><path d="M100 92q-6 0-9-4M99 97q-5 1-8-1" stroke="#3b1c33" stroke-width="2.500" stroke-linecap="round"/><path d="M92 82q7-5 14-2" stroke="#7a4a6b" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="104" cy="98" rx="5" ry="7.5" fill="#3b1c33"/><circle cx="102" cy="95" r="2" fill="#fff"/><path d="M92 128q7 4 13-1" stroke="#9b3350" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="116" cy="114" rx="8" ry="5" fill="#ff5f86" opacity=".3"/>
  <path d="M88 82Q84 26 144 26Q208 30 208 98Q206 130 182 144Q170 120 160 112Q150 92 146 72Q118 80 88 82Z" fill="#7a4a6b"/><ellipse cx="156" cy="104" rx="8" ry="12" fill="#f7cba8"/><path d="M155 97q6 5 0 13" stroke="#d98d6d" stroke-width="2.500" fill="none" stroke-linecap="round"/><g stroke="#fff" stroke-linecap="round" fill="none"><path d="M108 50q24-16 54-8" stroke-width="7" opacity=".32"/><path d="M178 54q18 16 20 40" stroke-width="3" opacity=".3"/></g><path d="M150 72Q166 60 186 68M158 100Q176 88 200 100M166 118Q180 110 198 118" stroke="#4a2545" stroke-width="2" fill="none" opacity=".35"/>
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
      $("#stage").querySelectorAll(".foil").forEach(b=>b.onclick=()=>{
        const f=foils[b.dataset.i],ok=f.lv+1e-9>=to&&f.lv<to+1-1e-9;f.out=ok?"ok":"bad";if(!ok)slip=true;beep(ok?"good":"bad");
        if(!ok)toast(f.lv<to?T("Too early: still warm","Trop tôt : encore chaud"):T("Too late: damaged","Trop tard : abîmé"));draw();
      });
      if(foils.every(f=>f.out)){answer(!slip,["Heat differs across the head: check each foil, never leave.","La chaleur varie : vérifie chaque papier, ne quitte jamais."]);return}
      footer(`<button class="btn wide" id="go">⏱️ + 5 min</button>`);
      $("#go").onclick=()=>{min+=5;foils.forEach(f=>{if(!f.out)f.lv+=f.d});beep("tap");draw();$("#go")?.focus()};
    };
    draw();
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
  perm(){GAMES.order({q:["Do the perm.","Fais la permanente."],items:[["🛡️ Protective cream","🛡️ Crème protectrice"],["➰ Wrap on rods","➰ Enrouler sur les bigoudis"],["🧴 Lotion and test curl","🧴 Lotion et test de boucle"],["🚿 Rinse very well","🚿 Rincer à fond"],["🔒 Neutralizer, full time","🔒 Neutralisant, temps complet"]],why:["The neutralizer locks the curl.","Le neutralisant fixe la boucle."]})},
  grey(){
    choices(`<h2 class="q">${T("Mix the tint: cover her grey.","Prépare la teinture : couvrir ses blancs.")}</h2>`,shuffle([["Natural shade + 20 vol","Teinte naturelle + 20 vol"],["Fashion shade alone + 10 vol","Teinte mode seule + 10 vol"],["Natural shade + 40 vol","Teinte naturelle + 40 vol"]].map((x,n)=>({label:t(x),ok:n===0}))),["A natural shade gives cover; 20 vol is the usual pick for grey.","Le naturel couvre ; 20 vol est le choix habituel pour les blancs."]);
    HANDS.want=T("Natural shade + 20 vol","Teinte naturelle + 20 vol");
  }
};
// a hands-on finish for these lessons, every visit
const HANDS_ON={clean:"reset",wash:"zones:condition",beard:"grain",dry:"nozzle",grey:"zones:tint",foils:"foils",bleach:"zones:bleach",perm:"rods",relax:"zones:relax"};
const handsStep=id=>{const [lab,job]=(HANDS_ON[id]||"").split(":");return lab?[{g:{type:"lab",lab,arg:job&&{job}}}]:[]};

/* ---------- the salon game ---------- */
const PLANS=[["✅","Start now","Commencer"],["🧪","Test first, book again","Tester, puis reporter"],["🛑","Say no today, offer something safe","Refuser, offrir une option sûre"],["🩺","Refer discreetly","Référer discrètement"]];
const CHECKS=[["👀","Skin","Peau"],["〰️","Wet strand","Mèche mouillée"],["💬","History","Historique"]];
// check that reveals it, what you see, right plan, why, what happens if you start anyway
const RISKS={
  patch:{at:2,see:["She has never had a patch test for this colour.","Aucun test d’allergie pour cette couleur."],plan:1,why:["Patch test before every colour, as far ahead as the label says.","Test avant chaque couleur, au délai indiqué sur l’étiquette."],bad:["That night her scalp swells. Even regulars can react.","Le soir, son cuir chevelu enfle. Même une habituée peut réagir."]},
  sore:{at:0,see:["Fresh scratches, raw in two spots.","Égratignures fraîches, à vif à deux endroits."],plan:2,why:["No chemicals on broken or irritated skin.","Aucun produit chimique sur une peau abîmée."],bad:["“It burns!” You rinse in a hurry. No chemicals on broken skin.","« Ça brûle ! » Tu rinces en vitesse. Jamais de chimique sur une peau abîmée."]},
  lice:{at:0,see:["Tiny white ovals near the nape. They don’t slide off.","Petits ovales blancs à la nuque. Ils ne glissent pas."],plan:3,why:["Glued on: probably nits. Send her kindly to a pharmacist.","Collés : sans doute des lentes. Réfère gentiment au pharmacien."],bad:["Those were nits. Now everything they touched must be treated.","C’étaient des lentes. Tout ce qui les a touchées est à traiter."]},
  ring:{at:0,see:["A round scaly patch with broken hairs.","Une plaque ronde squameuse, cheveux cassés."],plan:3,why:["Could be ringworm: contagious. A doctor decides, not you.","Peut-être la teigne : contagieux. Un médecin tranche, pas toi."],bad:["It could be ringworm, which spreads. She should have seen a doctor first.","C’est peut-être la teigne, qui se transmet. Il fallait voir un médecin."]},
  gummy:{at:1,see:["It stretches like gum and stays long.","Elle s’étire comme une gomme et reste longue."],plan:2,why:["Gummy hair: no chemicals. Offer a repair treatment.","Cheveu gommeux : aucun chimique. Offre un soin."],bad:["Whole strands break off in the basin. Gummy hair means no chemicals.","Des mèches cassent au lavabo. Gommeux = aucun chimique."]},
  henna:{at:2,see:["Home henna, a few months ago.","Du henné maison, il y a quelques mois."],plan:1,why:["Henna with metal salts can heat and smoke. Strand test first.","Un henné à sels métalliques peut chauffer et fumer. Teste une mèche d’abord."],bad:["The foil heats up and smokes. Henna needs a strand test first.","Le papier chauffe et fume. Avec du henné, teste d’abord."]},
  lye:{at:2,see:["Hydroxide relaxer last spring, still on her lengths.","Défrisage à l’hydroxyde au printemps, encore sur les longueurs."],plan:2,why:["Hydroxide and perm lotion destroy hair together.","L’hydroxyde et la lotion à permanente détruisent le cheveu."],bad:["The hair breaks off at the rods. Hydroxide and thio never mix.","Le cheveu casse aux bigoudis. Hydroxyde et thio : jamais ensemble."]},
  cuts:{at:0,see:["Open sores along the jaw.","Plaies ouvertes sur la mâchoire."],plan:2,why:["No shave on lesions.","Pas de rasage sur une lésion."],bad:["The razor reopens a sore. No shave on lesions.","Le rasoir rouvre une plaie. Pas de rasage sur une lésion."]}
};
const OKAY=[["Healthy, nothing to report.","Saine, rien à signaler."],["Stretches and springs back.","S’étire et revient."]];
const dark=()=>any([2,3,4,5]),L_=n=>LEVEL_HEX[n];
const SERVICES={
  roots:{icon:"🎨",name:["Grey cover","Couvrir les blancs"],pay:85,need:[0,1,2],risks:["patch","sore","lice"],teach:["grey","chem","scalp"],say:["My greys are back! Same brown as always, please.","Mes blancs sont revenus ! Le même brun que d’habitude."],past:["Same brown for years. Patch test two days ago: no reaction.","Même brun depuis des années. Test il y a deux jours : rien."],
    look:()=>({hair:L_(4),root:"#cbd5e1",style:any(["long","bob","even"])}),work:()=>[["grey"],["zones",{job:"tint"}]],after:k=>({...k,root:k.hair})},
  blond:{icon:"🌟",name:["Highlights","Mèches"],pay:140,need:[0,1,2],risks:["henna","gummy","sore","ring"],teach:["bleach","foils","read"],say:["Make me blond, with foils!","Blonde, avec des papiers !"],past:["Never coloured. Patch test two days ago: no reaction.","Jamais coloré. Test il y a deux jours : rien."],
    look:()=>({hair:L_(5),style:any(["long","layers"])}),work:()=>[["foils"],["wheel",2]],after:k=>({...k,hair:"#f3dfa6",root:"#a9793f"})},
  toner:{icon:"🌈",name:["Tone fix","Corriger le reflet"],pay:60,need:[0,1,2],risks:["patch","sore"],teach:["wheel","chem"],say:["Help, my highlights turned orange.","Au secours, mes mèches sont orange."],past:["Highlights last week. Patch test two days ago: no reaction.","Mèches la semaine passée. Test il y a deux jours : rien."],
    look:()=>({hair:"#f08a2c",style:any(["long","bob","layers"])}),work:()=>[["wheel",1]],after:k=>({...k,hair:"#c9a06c"})},
  perm:{icon:"➰",name:["Perm","Permanente"],pay:120,need:[0,1,2],risks:["lye","gummy","sore"],teach:["perm","read"],say:["I dream of curls!","Je rêve de boucles !"],past:["No relaxer, no bleach, no colour.","Aucun défrisant, décolorant ni couleur."],
    look:()=>({hair:L_(dark()),style:any(["long","even"])}),work:()=>[["rods"],["perm"]],after:k=>({...k,curly:true})},
  cut:{icon:"✂️",name:["Haircut","Coupe"],pay:50,need:[0],risks:["lice","ring"],teach:["elev","scalp"],past:["Regular trims, no colour.","Coupes régulières, aucune couleur."],
    look:()=>({hair:L_(dark()+any([0,3])),style:"long",deg:any([0,45,90,180])}),work:k=>[["elev",{deg:k.deg,say:CUT_SAY[k.deg]}]],after:k=>({...k,style:{0:"bob",45:"stack",90:"even",180:"layers"}[k.deg]})},
  blow:{icon:"💨",name:["Wash & blow-dry","Shampoing et brushing"],pay:40,need:[0],risks:["lice"],teach:["wash","dry"],say:["Wash and blow-dry. I want shine!","Shampoing et brushing. Je veux que ça brille !"],past:["No colour, no chemicals.","Aucune couleur, aucun chimique."],
    look:()=>({hair:L_(dark()+2),style:"long"}),work:()=>[["zones",{job:"condition"}],["nozzle"]],after:k=>({...k,root:L_(8)})},
  shave:{icon:"🪒",name:["Shave","Rasage"],pay:45,need:[0],risks:["cuts"],teach:["beard"],say:["Clean shave, please.","Un rasage complet, s’il vous plaît."],past:["Shaves every week.","Se rase chaque semaine."],
    look:()=>({hair:L_(dark()),style:"short",beard:true}),work:()=>[["grain"]],after:k=>({...k,beard:false})}
};
const CUT_SAY={0:["“One solid line, full at the bottom.”","« Une ligne pleine, lourde en bas. »"],45:["“A bob with shape and weight at the back.”","« Un carré avec du galbe et du poids à l’arrière. »"],90:["“Movement everywhere.”","« Du mouvement partout. »"],180:["“Keep my length, long layers.”","« Garde ma longueur, de longues couches. »"]};
const NAMES=["Maya","Chloé","Sofia","Inès","Rose","Aïcha","Léa","Mia","Jade","Emma"],MEN=["Sam","Hugo","Omar","Léo"];
function makeClient(key,risky){
  const s=SERVICES[key],k={...LOOKS(),...s.look()};
  return{key,s,k,name:any(key==="shave"?MEN:NAMES),risk:risky?RISKS[any(s.risks)]:null,slips:0,seen:new Set()};
}
function startSalon(n=3){
  const known=Object.keys(SERVICES).filter(k=>SERVICES[k].teach.some(done)),pool=known.length>n?known:Object.keys(SERVICES);
  // a full day always mixes safe and risky clients, so neither "always start" nor "always refuse" works
  const risky=n>1?shuffle([true,false,Math.random()<.5]):[Math.random()<.5];
  const cs=shuffle(pool).slice(0,n).map((k,i)=>makeClient(k,risky[i])),steps=[];
  const calls=quizzable(ALL.filter(x=>["pro","desk","clients","safe"].includes(x.id))).filter(s=>s.g.type==="client");
  cs.forEach((c,i)=>{steps.push({play:()=>arrive(c),c});if(i<n-1)steps.push({after:c});if(i===0&&n>1)steps.push({...any(calls)})});
  start("salon",steps,{cs});
}
function arrive(c){
  const say=c.s.say||CUT_SAY[c.k.deg].map(x=>x.replace(/^[“«]\s?|\s?[”»]$/g,""));
  $("#stage").innerHTML=`<div class="seat">${person(c.k,"calm",140)}<div class="bubble"><b>${c.name}</b><p>${t(say)}</p><small>${c.s.icon} ${t(c.s.name)}</small></div></div>
  <div class="checks">${CHECKS.map((x,i)=>`<button data-c="${i}" aria-pressed="false"><b>${x[0]}</b>${T(x[1],x[2])}</button>`).join("")}</div><div id="finds" aria-live="polite"></div>
  <h3>${T("Your call","À toi de décider")}</h3><div class="plans">${PLANS.map((x,i)=>`<button class="opt" data-p="${i}"><b>${x[0]}</b> ${T(x[1],x[2])}</button>`).join("")}</div>`;
  $("#stage").querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{
    const i=+b.dataset.c;if(c.seen.has(i))return;c.seen.add(i);b.setAttribute("aria-pressed","true");beep("tap");
    $("#finds").insertAdjacentHTML("beforeend",`<p>${CHECKS[i][0]} ${t(c.risk?.at===i?c.risk.see:i===2?c.s.past:OKAY[i])}</p>`);
  });
  $("#stage").querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{
    if($("#stage").classList.contains("answered"))return;
    const p=+b.dataset.p,want=c.risk?c.risk.plan:0,skipped=c.s.need.filter(i=>!c.seen.has(i)),ok=p===want&&!skipped.length;
    c.hurt=!!c.risk&&p===0;c.served=p===0&&!c.risk;c.right=p===want;
    $("#stage").querySelectorAll("[data-p],[data-c]").forEach(x=>{x.disabled=true;if(+x.dataset.p===want)x.classList.add("right")});if(p!==want)b.classList.add("wrong");
    const show=()=>$(`[data-p="${want}"]`)?.scrollIntoView({block:"center"});setTimeout(show,50);
    c.slips+=c.right?+(skipped.length>0):2; // a wrong call costs two stars, a skipped check one
    const why=c.hurt?c.risk.bad:c.risk?c.risk.why:p?["She was fine to start. She leaves disappointed.","Rien n’empêchait de commencer. Elle repart déçue."]:["Checked and clear.","Vérifié, tout est beau."];
    const miss=c.right&&skipped.length?[`You got lucky: check ${skipped.map(i=>CHECKS[i][1].toLowerCase()).join(", ")} first.`,`Coup de chance : vérifie d’abord ${skipped.map(i=>CHECKS[i][2].toLowerCase()).join(", ")}.`]:null;
    const more=(c.served?c.s.work(c.k):[]).map(([lab,arg])=>({g:{type:"lab",lab,arg},c}));
    run.steps.splice(run.i+1,0,...more,{play:()=>leave(c)});
    answer(ok,miss||why);
  });
}
function leave(c){
  const stars=c.hurt?0:Math.max(1,3-c.slips),mood=c.hurt?"sad":stars===3?"wow":stars===2?"happy":"calm";
  c.stars=stars;c.pay=c.hurt?0:c.served?c.s.pay+[0,0,8,20][stars]:c.right?25:0; // play money only
  const line=c.hurt?["I’m not coming back.","Je ne reviendrai pas."]:c.served?stars===3?["I love it! Six weeks, same time?","J’adore ! Dans six semaines, même heure ?"]:["Nice, thank you.","C’est beau, merci."]:c.right?["Thank you for being honest. I’ll be back.","Merci de ton honnêteté. Je reviens."]:["Oh. Okay then.","Ah bon. D’accord."];
  $("#stage").innerHTML=`<div class="after">${c.served?`<div class="ba">${person(c.k,"calm",110)}<span>→</span>${person(c.s.after(c.k),mood,160)}</div>`:person(c.k,mood,170)}<div class="bubble"><b>${c.name}</b><p>${t(line)}</p></div><div class="stars">${"★".repeat(stars)}${"☆".repeat(3-stars)}</div><p class="cash">💵 +${c.pay}</p></div>`;
  beep(stars>1?"win":"bad");if(stars===3)confetti(24);
  footer(`<button class="btn wide" id="go">${T("Continue","Continuer")}</button>`);$("#go").onclick=next;
}
// your salon, decorated with what you earn
const DECOR=[["🪴",120,"Plant","Plante"],["🖼️",200,"Art","Tableau"],["💡",300,"Lights","Lumières"],["🛋️",450,"Sofa","Divan"],["☕",600,"Coffee bar","Coin café"],["🎶",800,"Music","Musique"],["🐈",1100,"Salon cat","Chat du salon"],["🏆",1500,"Trophy","Trophée"]];
const roomView=()=>`<div class="room">${roomArt(i=>S.salon.items.includes(i))}<b class="sign">${S.name?esc(first())+" · ":""}Salon</b></div>`;
const shopView=()=>{
  const left=DECOR.map((d,i)=>[d,i]).filter(([,i])=>!S.salon.items.includes(i)).slice(0,3);
  return left.length?`<div class="shop">${left.map(([d,i])=>`<button data-a="buy" data-v="${i}" ${S.salon.cash<d[1]?"disabled":""} aria-label="${T(d[2],d[3])}, ${d[1]}"><b>${d[0]}</b>💵 ${d[1]}</button>`).join("")}</div>`:"";
};
