// Drawings, hands-on labs and the "open the salon" game. Loaded before app.js, whose helpers it uses at run time.

/* ---------- drawings ---------- */
const UNDER={3:"#3a1410",4:"#5b1d12",5:"#8a2f16",6:"#c4521b",7:"#e07f25",8:"#f0a83a",9:"#f7d560",10:"#fbf0ba",11:"#fff"}; // warmth uncovered while lifting
const SKINS=["#f6d3b8","#eab98f","#c98d62","#8d5a3b","#7b4d32"];
let gid=0;
function person(k={},mood="happy",w=150){
  const {skin=SKINS[1],hair="#5c3820",root=hair,style="long",curly=false,beard=false,cape="#7c3aed"}=k,id="g"+(++gid);
  const end={long:196,layers:192,bob:142,stack:134,even:156,short:104}[style];
  const back={long:"L156 196Q128 206 100 200Q72 206 44 196Z",layers:"L160 180L142 198L128 182L114 200L100 184L86 200L72 182L58 198L40 180Z",bob:"L152 142Q100 154 48 142Z",stack:"L148 118Q132 148 100 138Q68 148 52 118Z",even:"L154 148L138 158L120 146L100 158L80 146L62 158L46 148Z",short:"L142 106H58Z"}[style];
  let puffs="";
  if(curly){for(let y=56;y<end;y+=17)puffs+=`<circle cx="${50-(y%3)}" cy="${y}" r="14"/><circle cx="${150+(y%3)}" cy="${y}" r="14"/>`;for(let a=20;a<=160;a+=20)puffs+=`<circle cx="${100-50*Math.cos(a*Math.PI/180)}" cy="${78-44*Math.sin(a*Math.PI/180)}" r="14"/>`}
  const mouth={happy:'<path d="M88 121q12 12 24 0" fill="none"/>',wow:'<path d="M86 119q14 20 28 0Z" fill="#fff"/>',sad:'<path d="M88 126q12-11 24 0" fill="none"/>',calm:'<path d="M90 122h20" fill="none"/>'}[mood];
  const brow=mood==="sad"?"M76 84l14-5M124 84l-14-5":"M76 81q7-5 14 0M110 81q7-5 14 0";
  return `<svg class="person" width="${w}" viewBox="20 14 160 206" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="26" x2="0" y2="200" gradientUnits="userSpaceOnUse"><stop offset=".2" stop-color="${root}"/><stop offset=".32" stop-color="${hair}"/></linearGradient></defs>
  <g fill="url(#${id})" stroke="#0004" stroke-width="2"><path d="M52 92C46 22 154 22 148 92${back}"/>${puffs}</g>
  <path d="M86 130h28v26q-14 12-28 0Z" fill="${skin}" style="filter:brightness(.88)"/><path d="M26 220Q30 164 84 156Q100 172 116 156Q170 164 174 220Z" fill="${cape}"/>
  <ellipse cx="100" cy="98" rx="38" ry="46" fill="${skin}"/>${beard?'<path d="M63 104Q66 146 100 146Q134 146 137 104Q128 118 100 112Q72 118 63 104Z" fill="'+hair+'"/>':""}
  <path d="M60 96Q58 50 102 50Q142 52 140 96Q130 66 108 64Q78 64 60 96Z" fill="url(#${id})"/>
  <g stroke="#2a1330" stroke-width="3" stroke-linecap="round"><path d="${brow}" fill="none"/><g class="eyes"><circle cx="84" cy="97" r="3"/><circle cx="116" cy="97" r="3"/><g fill="#fff" stroke="none"><circle cx="85.5" cy="95.5" r="1.5"/><circle cx="117.5" cy="95.5" r="1.5"/></g></g>${mouth}</g>
  <g fill="#f43f5e" opacity=".25"><circle cx="75" cy="111" r="7"/><circle cx="125" cy="111" r="7"/></g></svg>`;
}
const LOOKS=()=>({skin:any(SKINS),cape:any(["#7c3aed","#db2777","#0891b2","#059669"])});
let faceN=0;
// a steady face per question, so the same client does not change between taps
const extra=()=>person({skin:SKINS[++faceN%5],hair:LEVEL_HEX[1+faceN*3%9],style:["long","bob","even","short","layers"][faceN%5],curly:faceN%3===0},"calm",96);

// head in profile with one section held at an angle
function profile(deg){
  const a=deg*Math.PI/180,X=194,Y=92,dx=Math.sin(a),dy=Math.cos(a),lines=[-14,-7,0,7,14].map(o=>`<path d="M${X-6+o*.2*dy} ${Y+o}L${(X+dx*96+o*.5*dy).toFixed(1)} ${(Y+dy*96-o*.5*dx).toFixed(1)}"/>`).join("");
  return `<svg viewBox="40 -40 310 260" class="head" role="img" aria-label="${deg}°"><path d="M${X} ${Y+108}A108 108 0 0 0 ${X} ${Y-108}" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 6"/>
  ${[0,45,90,180].map(d=>{const r=d*Math.PI/180;return `<text x="${X+Math.sin(r)*118+(d===180?20:2)}" y="${Y+Math.cos(r)*112+4}" fill="${d===deg?"#fbbf24":"var(--mute)"}" font-size="13" font-weight="800">${d}°</text>`}).join("")}
  <path d="M112 190V150Q92 152 90 136L88 122L76 118Q84 104 86 92Q82 34 142 34Q200 36 200 96Q198 128 172 144V190Z" fill="#eab98f"/><circle cx="103" cy="96" r="4" fill="#2a1330"/><path d="M90 130q8 2 14-2" stroke="#2a1330" stroke-width="3" fill="none"/>
  <path d="M88 82Q84 26 144 26Q208 30 208 98Q206 130 182 144Q170 120 160 112Q150 92 146 72Q118 80 88 82Z" fill="#5b21b6"/>
  <g stroke="#c084fc" stroke-width="5" stroke-linecap="round" class="strand">${lines}</g><g transform="translate(${X+dx*100} ${Y+dy*100})"><circle r="15" fill="#fff"/><text text-anchor="middle" y="6" font-size="17">✂️</text></g></svg>`;
}
// back of a head in three zones: 0 near the scalp, 1 lengths, 2 ends
const ZONE_D=["M52 78Q54 24 110 24T168 78Q140 92 110 92T52 78Z","M51 82Q80 96 110 96T169 82L176 148Q146 160 110 160T44 148Z","M44 152Q74 164 110 164T176 152L180 208Q150 220 110 214T40 208Z"];
const zonesSvg=(fills,labels)=>`<svg viewBox="20 10 180 216" class="head zones"><path d="M92 205h36v20H92Z" fill="#eab98f"/>${ZONE_D.map((d,i)=>`<g data-i="${i}" ${labels?`role="button" tabindex="0" aria-pressed="false" aria-label="${labels[i]}"`:""}><path d="${d}" fill="${fills[i]}"/>${labels?`<text x="110" y="${[66,130,190][i]}" text-anchor="middle">${labels[i]}</text>`:""}</g>`).join("")}</svg>`;
const strip=(list,from)=>`<div class="strip">${list.map((h,i)=>`<i style="background:${h}">${from===undefined?"":i+from}</i>`).join("")}</div>`;
const ring=(r,fill="#c084fc")=>`<svg viewBox="0 0 80 80" width="72"><circle cx="40" cy="40" r="${r}" fill="none" stroke="${fill}" stroke-width="${r>20?7:6}"/><circle cx="40" cy="40" r="${r-7}" fill="var(--line)"/></svg>`;
const hairCut=on=>`<svg viewBox="0 0 160 160" width="150"><circle cx="80" cy="80" r="70" fill="${on===0?"#fbbf24":"#6b4bb0"}"/><g stroke="var(--card)" stroke-width="4" fill="none"><path d="M24 48q22 6 34-16M136 48q-22 6-34-16M20 104q22-4 34 16M140 104q-22-4-34 16"/></g><circle cx="80" cy="80" r="52" fill="${on===1?"#fbbf24":"#9d7be0"}"/><circle cx="80" cy="80" r="14" fill="#d9c7ff"/>${on===2?'<path d="M80 2v24M80 134v24M2 80h24M134 80h24" stroke="#22d3ee" stroke-width="6" stroke-linecap="round"/>':""}</svg>`;
const wheelArt=()=>`<svg viewBox="-105 -105 210 210" width="190">${["#ef4444","#f97316","#facc15","#22c55e","#3b82f6","#8b5cf6"].map((c,i)=>`<path d="M0 0L${100*Math.cos((i*60-120)*Math.PI/180)} ${100*Math.sin((i*60-120)*Math.PI/180)}A100 100 0 0 1 ${100*Math.cos((i*60-60)*Math.PI/180)} ${100*Math.sin((i*60-60)*Math.PI/180)}Z" fill="${c}"/>`).join("")}<g stroke="#fff" stroke-width="5" stroke-dasharray="7 6"><path d="M0 -84V84M-73 -42L73 42M-73 42L73 -42"/></g></svg>`;
const row=(...x)=>`<div class="arts">${x.join("")}</div>`;
// drawings that replace the emoji on a card: "lesson:card number"
const ART={
  "hair:0":()=>hairCut(0),"hair:1":()=>hairCut(1),"hair:2":()=>hairCut(2),
  "elev:0":()=>row(profile(0),person({style:"bob"},"happy",92)),"elev:1":()=>row(profile(45),person({style:"stack"},"happy",92)),"elev:2":()=>row(profile(90),person({style:"even"},"happy",80),person({style:"layers"},"happy",80)),
  "levels:0":()=>strip(LEVEL_HEX.slice(1),1),"wheel:0":wheelArt,"wheel:1":()=>strip([4,5,6,7,8,9,10].map(n=>UNDER[n])),
  "map:1":()=>zonesArt(),"set:0":()=>row(ring(14),ring(32)),
  "bleach:1":()=>zonesSvg(["#fbbf24","#fbf0ba","#fbf0ba"]),"relax:1":()=>zonesSvg(["#fbbf24","#5b21b6","#5b21b6"]),"wash:2":()=>zonesSvg(["#5b21b6","#fbbf24","#fbbf24"])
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
    const kit=[["🪮","Comb","Peigne"],["✂️","Shears","Ciseaux"],["🖌️","Tint brush","Pinceau"],["📎","Clips","Pinces"],["🧴","Spray bottle","Vaporisateur"],["🪥","Hairbrush","Brosse"]];
    const dirty=new Set(shuffle([0,1,2,3,5]).slice(0,3)),took=new Set(),blade=!!o.blade;let slip=false,stage=0;
    HANDS.want=[...dirty];
    $("#stage").innerHTML=`<h2 class="q">${T("Next client in 10 minutes. Take every used tool.","Prochaine cliente dans 10 minutes. Prends chaque outil utilisé.")}</h2><div class="kit">${kit.map(([e,a,b],i)=>`<button data-i="${i}" class="tool" aria-pressed="false" aria-label="${T(a,b)}, ${dirty.has(i)?T("hair on it","avec des cheveux"):T("clean","propre")}"><b>${e}</b>${dirty.has(i)?'<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M8 20q14 14 22 0t22 6M12 44q12-12 20 0t20-8" fill="none" stroke="#a16207" stroke-width="2.5"/></svg>':'<u>✨</u>'}<small>${T(a,b)}</small></button>`).join("")}</div><div id="steps" class="opts"></div>`;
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
    choices(`<h2 class="q">${T("The beard grows this way. First razor pass?","Le poil pousse comme ça. Première passe du rasoir ?")}</h2><svg viewBox="0 0 210 146" class="head" role="img" aria-label="${T("Hair growing: ","Pousse : ")+T(dirs[i][1],dirs[i][2])}"><rect width="210" height="146" rx="26" fill="#eab98f"/><g stroke="#4a2c1a" stroke-width="3" stroke-linecap="round" fill="#4a2c1a">${hairs}</g></svg>`,
      dirs.map((d,k)=>({label:`${d[0]} ${T(d[1],d[2])}`,ok:k===i})),["With the grain, skin stretched.","Dans le sens du poil, peau tendue."]);
    HANDS.want=dirs[i][0];
  },
  nozzle(){
    const pic=(n)=>`<svg viewBox="0 0 90 90" width="74" aria-hidden="true"><path d="M58 6V84" stroke="#c084fc" stroke-width="12" stroke-linecap="round"/><circle cx="58" cy="8" r="7" fill="#eab98f"/><g stroke="#22d3ee" stroke-width="5" fill="none" stroke-linecap="round"><path d="${["M18 16L44 44M44 44l-12-2M44 44l-2-12","M18 74L44 46M44 46l-12 2M44 46l-2 12","M8 45H42M42 45l-9-8M42 45l-9 8"][n]}"/></g></svg>`;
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
  patch:{at:2,see:["She has never had a patch test for this colour.","Aucun test d’allergie pour cette couleur."],plan:1,why:["Patch test first: usually 48 h before every colour.","Test d’abord : souvent 48 h avant chaque couleur."],bad:["That night her scalp swells. Even regulars can react.","Le soir, son cuir chevelu enfle. Même une habituée peut réagir."]},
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
  blond:{icon:"🥈",name:["Highlights","Mèches"],pay:140,need:[0,1,2],risks:["henna","gummy","sore","ring"],teach:["bleach","foils","read"],say:["Make me blond, with foils!","Blonde, avec des papiers !"],past:["Never coloured. Patch test two days ago: no reaction.","Jamais coloré. Test il y a deux jours : rien."],
    look:()=>({hair:L_(5),style:any(["long","layers"])}),work:()=>[["foils"],["wheel",2]],after:k=>({...k,hair:"#f3dfa6",root:"#a9793f"})},
  toner:{icon:"🎡",name:["Tone fix","Corriger le reflet"],pay:60,need:[0,1,2],risks:["patch","sore"],teach:["wheel","chem"],say:["Help, my highlights turned orange.","Au secours, mes mèches sont orange."],past:["Highlights last week. Patch test two days ago: no reaction.","Mèches la semaine passée. Test il y a deux jours : rien."],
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
const roomView=()=>`<div class="room">${DECOR.map((d,i)=>S.salon.items.includes(i)?`<span class="d${i}">${d[0]}</span>`:"").join("")}<svg viewBox="0 0 120 130" aria-hidden="true"><rect x="30" y="4" width="60" height="70" rx="30" fill="#a5f3fc" stroke="#fbbf24" stroke-width="5"/><path d="M42 40L62 16M52 56L78 24" stroke="#fff" stroke-width="4" opacity=".7"/><path d="M36 78h48v22H36Z" fill="#ec4899"/><path d="M28 74h10v24H28ZM82 74h10v24H82Z" fill="#be185d"/><path d="M57 100h6v18h-6ZM42 118h36v7H42Z" fill="#cbd5e1"/></svg><b>${S.name?esc(S.name)+" · ":""}Salon</b></div>`;
const shopView=()=>{
  const left=DECOR.map((d,i)=>[d,i]).filter(([,i])=>!S.salon.items.includes(i)).slice(0,3);
  return left.length?`<div class="shop">${left.map(([d,i])=>`<button data-a="buy" data-v="${i}" ${S.salon.cash<d[1]?"disabled":""} aria-label="${T(d[2],d[3])}, ${d[1]}"><b>${d[0]}</b>💵 ${d[1]}</button>`).join("")}</div>`:"";
};
