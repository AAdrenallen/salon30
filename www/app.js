/* Salon30: path of lessons, mini-games, job quests. Vanilla JS, state in localStorage. */
const KEY="salon30_v4", OLD="salon30_govori_v1";
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const dayKey=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const STATUSES=["to_contact","messaged","visited","trial","offer"];

const HOUR=36e5, WAIT_H=[4,20]; // wait after the first failed exam attempt, then after each later one
const REVIEW_DAYS=[1,3,7,21]; // a finished lesson comes back after these gaps while she gets it right
function blank(){return{lang:"en",sound:true,name:"",link:"",xp:0,stars:{},boss:{},quests:{},missions:{},weak:[],days:[],salons:[],ready:false,exam:{},seen:{},review:{}}}
function clean(p){
  const d=blank(); if(!p||typeof p!=="object")return d;
  const obj=v=>v&&typeof v==="object"&&!Array.isArray(v)?v:{};
  const str=(v,n)=>typeof v==="string"?v.slice(0,n):"";
  d.lang=p.lang==="fr"?"fr":"en"; d.sound=p.sound!==false;
  d.name=str(p.name,60); d.link=str(p.link,220); d.xp=Math.max(0,p.xp|0);
  for(const k of ["stars","boss","quests","missions"])d[k]=obj(p[k]);
  d.ready=p.ready===true&&d.boss.pamt===true;
  for(const w of WORLDS){
    const e=obj(p.exam)[w.id];if(!e||typeof e!=="object")continue;
    // the cap keeps a changed phone clock from locking her out for years
    d.exam[w.id]={n:Math.max(0,e.n|0),until:Math.min(Math.max(0,+e.until||0),Date.now()+WAIT_H[1]*HOUR),redo:w.lessons.map(l=>l.id).filter(id=>Array.isArray(e.redo)&&e.redo.includes(id)),skips:Math.max(0,e.skips|0)};
  }
  for(const [k,v] of Object.entries(obj(p.seen)))if(+v>0)d.seen[k]=+v;
  for(const [k,v] of Object.entries(obj(p.review)))if(v&&typeof v==="object"&&WORLDS.some(w=>w.lessons.some(l=>l.id===k)))d.review[k]={step:Math.min(3,Math.max(0,v.step|0)),due:Math.min(+v.due||0,Date.now()+21*24*HOUR)};
  for(const k in d.stars)d.stars[k]=Math.min(3,Math.max(0,d.stars[k]|0));
  d.weak=Array.isArray(p.weak)?p.weak.filter(x=>typeof x==="string").slice(-60):[];
  d.days=Array.isArray(p.days)?[...new Set(p.days.filter(x=>/^\d{4}-\d\d-\d\d$/.test(x)))].sort():[];
  d.salons=(Array.isArray(p.salons)?p.salons:[]).filter(s=>s&&typeof s.name==="string").map((s,i)=>({id:Number(s.id)||i+1,name:str(s.name,120),note:str(s.note,180),status:STATUSES.includes(s.status)?s.status:"to_contact"}));
  return d;
}
// First launch of v4: keep her profile, streak and own salons from the old app (its pre-filled salons are dropped).
function migrate(o){
  const seeded=/^(Services Québec Lachute \(PAMT\)|Coiffure Georges \(Lachute\)|Coiffure XO \/ Lila \/ Boutik Nicole)$/;
  return clean({lang:o.lang,sound:o.soundOn,name:o.stylistName,link:o.portfolioUrl,days:o.streakDates,
    salons:(Array.isArray(o.salons)?o.salons:[]).filter(s=>s&&!seeded.test(s.name)).map(s=>({id:s.id,name:s.name,note:s.contact,status:{demo:"trial",to_call:"to_contact"}[s.status]||s.status}))});
}
function load(){
  try{const v=localStorage.getItem(KEY);if(v)return clean(JSON.parse(v));const o=localStorage.getItem(OLD);if(o)return migrate(JSON.parse(o))}catch(e){}
  return blank();
}
let S=load(), tab="learn", run=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast(T("Couldn’t save: storage is full","Sauvegarde impossible : mémoire pleine"))}};
const T=(en,fr)=>S.lang==="fr"?fr:en;
const t=p=>p[S.lang==="fr"?1:0]??p[0];

function streak(){
  const set=new Set(S.days),d=new Date();d.setHours(12);let n=0;
  if(!set.has(dayKey(d)))d.setDate(d.getDate()-1);
  while(set.has(dayKey(d))){n++;d.setDate(d.getDate()-1)}
  return n;
}
const syncWidget=()=>window.Capacitor?.Plugins?.Preferences?.set({key:"streakDates",value:S.days.slice(-400).join(",")}).catch(()=>{});
function touchDay(){
  if(!S.days.includes(dayKey()))S.days.push(dayKey());
  save();syncWidget();
}

/* ---------- progress ---------- */
const ALL=WORLDS.flatMap((w,wi)=>w.lessons.map(l=>({wi,id:l.id,l})));
const done=id=>S.stars[id]>0;
const worldDone=wi=>WORLDS[wi].lessons.every(l=>done(l.id));
// Everything is open so she can skip what she knows. Only the PAMT exam needs every briefing lesson read.
const examState=wi=>S.exam[WORLDS[wi].id]||{n:0,until:0,redo:[]};
// lessons to do before the next attempt: missed topics, or the unread briefing
const toStudy=wi=>wi===0&&!worldDone(0)?WORLDS[0].lessons.filter(l=>!done(l.id)).map(l=>l.id):examState(wi).redo;
const waitMs=wi=>Math.max(0,examState(wi).until-Date.now());
const examOpen=wi=>!S.boss[WORLDS[wi].id]&&!toStudy(wi).length&&!waitMs(wi);
// Skipping the lock is offered only after a failed attempt, never instead of the first reading or of the exam itself.
const canSkip=wi=>!S.boss[WORLDS[wi].id]&&!examOpen(wi)&&examState(wi).n>0&&(wi>0||worldDone(0));
const dueReviews=()=>Object.keys(S.review).filter(id=>S.review[id].due<=Date.now()).sort((a,b)=>S.review[a].due-S.review[b].due);
const planReview=(id,step,days=REVIEW_DAYS[step])=>{S.review[id]={step,due:Date.now()+days*24*HOUR}};
const needed=(wi,n)=>Math.ceil(n*(wi?.8:.9));
const hm=ms=>{const m=Math.ceil(ms/6e4);return `${m/60|0} h ${pad(m%60)}`};
const title=id=>t(ALL.find(x=>x.id===id).l.t);
const RANKS=[[0,"Shampoo Rookie","Recrue du shampoing"],[300,"Blowout Apprentice","Apprentie brushing"],[900,"Shear Talent","Talent des ciseaux"],[1800,"Colour Alchemist","Alchimiste couleur"],[3000,"Salon Queen","Reine du salon"]];
const rank=()=>RANKS.filter(r=>S.xp>=r[0]).pop();

/* ---------- juice ---------- */
let ac;
function beep(kind){
  if(!S.sound)return;
  try{ac=ac||new AudioContext();ac.resume();const n=ac.currentTime;
    const f={good:[660,880],bad:[220,180],win:[523,659,784,1047],tap:[520]}[kind];
    f.forEach((hz,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=hz;o.type=kind==="bad"?"triangle":"sine";
      g.gain.setValueAtTime(.09,n+i*.08);g.gain.exponentialRampToValueAtTime(.001,n+i*.08+.2);o.connect(g).connect(ac.destination);o.start(n+i*.08);o.stop(n+i*.08+.21)});
  }catch(e){}
  if(kind==="bad")navigator.vibrate?.(60);
}
function confetti(n=50){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  for(let i=0;i<n;i++){const e=document.createElement("i");e.className="cf";e.style.cssText=`left:${Math.random()*100}vw;background:${["#f472b6","#a78bfa","#fbbf24","#22d3ee","#34d399"][i%5]};animation-delay:${Math.random()*.3}s;--x:${Math.random()*120-60}px`;document.body.appendChild(e);setTimeout(()=>e.remove(),2200)}
}
let tt;
function toast(m){const e=$("#toast");e.textContent=m;e.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>e.classList.remove("on"),2000)}

/* Bouclette, the mascot: a curl with a face. */
function mascot(mood="happy",size=96){
  const mouth={happy:'<path d="M42 66q8 9 16 0" fill="none"/>',wow:'<ellipse cx="50" cy="69" rx="6" ry="7" fill="#4c1d95"/>',sad:'<path d="M42 71q8-8 16 0" fill="none"/>'}[mood];
  return `<svg class="mascot" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#4c1d95" stroke-width="3" stroke-linecap="round">
  <path d="M50 18C50 2 74 2 72 15C71 23 61 21 63 15" fill="none" stroke="#c084fc" stroke-width="8"/>
  <path d="M50 16C76 16 90 36 88 58C86 82 70 92 50 92S14 82 12 58C10 36 24 16 50 16Z" fill="#c084fc"/>
  <path d="M22 40Q34 22 56 28Q44 30 42 40Q34 32 22 40Z" fill="#e9d5ff" stroke="none"/>
  <circle cx="36" cy="54" r="5" fill="#4c1d95"/><circle cx="64" cy="54" r="5" fill="#4c1d95"/><circle cx="38" cy="52" r="1.5" fill="#fff" stroke="none"/><circle cx="66" cy="52" r="1.5" fill="#fff" stroke="none"/>
  <ellipse cx="26" cy="65" rx="6" ry="4" fill="#f472b6" stroke="none"/><ellipse cx="74" cy="65" rx="6" ry="4" fill="#f472b6" stroke="none"/>${mouth}</g></svg>`;
}

/* ---------- screens ---------- */
function render(){
  document.documentElement.lang=S.lang;
  $("#top").innerHTML=`<span class="pill">🔥 ${streak()}</span><span class="pill">✨ ${S.xp} XP</span><button class="pill" data-a="lang">${S.lang==="fr"?"EN":"FR"}</button><button class="pill" data-a="sound" aria-label="${T("Sound","Son")}">${S.sound?"🔊":"🔇"}</button>`;
  const tabs=[["learn","🗺️",T("Learn","Apprendre")],["practice","🎯",T("Practice","Pratique")],["job","💼",T("Job","Emploi")],["me","👑",T("Me","Moi")]];
  $("#nav").innerHTML=tabs.map(([k,i,n])=>`<button data-a="tab" data-v="${k}" class="${tab===k?"on":""}" ${tab===k?'aria-current="page"':""}><b>${i}</b>${n}</button>`).join("");
  $("#view").innerHTML={learn:learnView,practice:practiceView,job:jobView,me:meView}[tab]();
}
function learnView(){
  const next=ALL.find(x=>!done(x.id));
  const hi=esc(S.name);
  const redo=examState(0).redo;
  const cta=!S.ready&&redo.length?`<button class="btn" data-a="lesson" data-v="${redo[0]}">🔁 ${title(redo[0])}</button>`
    :!S.ready&&S.boss.pamt?`<button class="btn" data-a="pledge">📝 ${T("Confirm you’re ready","Confirme que tu es prête")}</button>`
    :!S.ready&&examOpen(0)?`<button class="btn" data-a="boss" data-v="0">📝 ${T("PAMT exam","Examen PAMT")}</button>`
    :next?`<button class="btn" data-a="lesson" data-v="${next.id}">▶ ${t(next.l.t)}</button>`:`<p>🏆 ${T("All lessons done. Keep sharp in Practice.","Toutes les leçons sont faites. Garde la main.")}</p>`;
  let h=`<div class="hero">${mascot(S.days.includes(dayKey())?"happy":"wow",80)}<div><h1>${S.name?T("Ready, ","Prête, ")+hi:T("Ready","Prête")}${S.lang==="fr"?" ?":"?"}</h1>${cta}${dueReviews().length?`<button class="btn small ghost" data-a="review">🧠 ${T("Review","Révision")} (${dueReviews().length})</button>`:""}</div></div>
  <div class="card ready ${S.ready?"ok":""}"><strong>${S.ready?"✅ "+T("Cleared to sign up for PAMT","Prête à t’inscrire au PAMT"):"🔒 "+T("PAMT sign-up","Inscription au PAMT")}</strong>
  <small>${[[worldDone(0),T("Briefing","Survol")],[S.boss.pamt,T("Exam","Examen")],[S.ready,T("Confirm","Confirmer")]].map(([ok,n])=>(ok?"●":"○")+" "+n).join(" → ")}</small>${!S.boss.pamt&&waitMs(0)?`<small>⏳ ${T("Next exam in","Prochain examen dans")} ${hm(waitMs(0))}</small>`:""}</div>`;
  WORLDS.forEach((w,wi)=>{
    const n=w.lessons.filter(l=>done(l.id)).length;
    h+=`<section style="--w:${w.color}"><header class="world"><span>${w.icon}</span><h2>${t(w.t)}</h2><em>${n}/${w.lessons.length}</em></header><div class="path">`;
    w.lessons.forEach((l,li)=>{
      const st=S.stars[l.id]||0;
      h+=`<button class="node ${st?"done":next&&next.id===l.id?"open now":"open"}" style="--o:${Math.round(Math.sin(li*1.25)*76)}px" data-a="lesson" data-v="${l.id}"><span class="dot">${l.icon}</span><span class="lbl">${t(l.t)}</span>${st?`<span class="st">${"★".repeat(st)}${"☆".repeat(3-st)}</span>`:""}</button>`;
    });
    const won=S.boss[w.id],open=examOpen(wi),left=toStudy(wi).length,note=won||open?"":left?`🔁 ${left}`:`⏳ ${hm(waitMs(wi))}`;
    h+=`<button class="node boss ${won?"done":open?"open":"locked"}" data-a="boss" data-v="${wi}"><span class="dot">${won?"🏅":open?"👾":"🔒"}</span><span class="lbl">${wi?T("Test out","Passer le test"):T("PAMT exam","Examen PAMT")}</span>${note?`<span class="st">${note}</span>`:""}</button></div></section>`;
  });
  return h;
}
function practiceView(){
  const n=S.weak.filter(findGame).length, any=ALL.some(x=>done(x.id));
  return `<div class="hero">${mascot("happy",72)}<div><h1>${T("Practice","Pratique")}</h1></div></div>
  <button class="card big" data-a="review" ${dueReviews().length?"":"disabled"}>🧠 ${T("Today’s review","Révision du jour")}<em>${dueReviews().length}</em></button>
  <button class="card big" data-a="weak" ${n?"":"disabled"}>🩹 ${T("Fix my mistakes","Revoir mes erreurs")}<em>${n}</em></button>
  <button class="card big" data-a="mix" ${any?"":"disabled"}>🎲 ${T("Random 10","10 au hasard")}</button>
  <h3>${T("Labs","Labos")}</h3>
  <button class="card big" data-a="numbers">🧮 ${T("Numbers drill","Défi des chiffres")}</button>
  <button class="card big" data-a="lab" data-v="offer">🕵️ ${T("Offer inspector","Inspecteur d’offres")}</button>
  <button class="card big" data-a="lab" data-v="pay">💵 ${T("Pay check","Calcul de paie")}</button>
  <button class="card big" data-a="lab" data-v="elev">📐 ${T("Cutting angles","Angles de coupe")}</button>
  <button class="card big" data-a="lab" data-v="wheel">🎡 ${T("Tone fixer","Correction de reflet")}</button>
  <button class="card big" data-a="lab" data-v="lift">🧪 ${T("Developer mixer","Choix du révélateur")}</button>`;
}
const NEEDS_READY=[5,10,11]; // call about PAMT, check the offer, sign
function jobView(){
  const n=QUESTS.filter((_,i)=>S.quests[i]).length;
  const sts={to_contact:T("To contact","À contacter"),messaged:T("Messaged","Écrit"),visited:T("Visited","Visité"),trial:T("Trial","Essai"),offer:T("Offer! 🎉","Offre ! 🎉")};
  return `<h1>${T("Job quests","Quêtes d’emploi")} <em>${n}/${QUESTS.length}</em></h1><div class="bar"><i style="width:${n/QUESTS.length*100}%"></i></div>
  ${S.ready?"":`<p class="muted">🔒 ${T("Calling, offers and signing unlock after the PAMT briefing and exam.","Appel, offre et signature : après le survol et l’examen PAMT.")}</p>`}
  ${QUESTS.map(([i,q],k)=>{const lock=!S.ready&&NEEDS_READY.includes(k);return `<button class="card quest ${S.quests[k]?"ok":""}" data-a="quest" data-v="${k}" aria-pressed="${!!S.quests[k]}" ${lock?"disabled":""}><b>${lock?"🔒":S.quests[k]?"✅":i}</b>${t(q)}</button>`}).join("")}
  <h3>${T("Scripts (tap to copy)","Scripts (touche pour copier)")}</h3>
  ${SCRIPTS.map(([h,b],i)=>`<details class="card"><summary>${t(h)}</summary><p id="sc${i}">${esc(b[0].replace("{name}",S.name||"[prénom]").replace("{link}",S.link||"[lien]"))}</p><button class="btn small" data-a="copy" data-v="sc${i}">📋 ${T("Copy","Copier")}</button></details>`).join("")}
  <a class="btn ghost" href="tel:4505628533">📞 Services Québec Lachute 450 562-8533</a>
  <h3>${T("My salons","Mes salons")}</h3>
  <form id="addSalon" class="card"><input name="n" required maxlength="120" placeholder="${T("Salon name","Nom du salon")}" aria-label="${T("Salon name","Nom du salon")}"><input name="c" maxlength="180" placeholder="${T("Phone or note","Téléphone ou note")}" aria-label="${T("Phone or note","Téléphone ou note")}"><button class="btn small">+ ${T("Add","Ajouter")}</button></form>
  ${S.salons.map(s=>{const ph=s.note.match(/\d{3}[\s.-]?\d{3}[\s.-]?\d{4}/);return `<div class="card salon"><div><strong>${esc(s.name)}</strong><small>${esc(s.note)}</small></div>${ph?`<a href="tel:${ph[0].replace(/\D/g,"")}" aria-label="${T("Call","Appeler")}">📞</a>`:""}<select data-sid="${s.id}" aria-label="${T("Status","Statut")}">${STATUSES.map(k=>`<option value="${k}" ${k===s.status?"selected":""}>${sts[k]}</option>`).join("")}</select><button data-a="del" data-v="${s.id}" aria-label="${T("Remove","Retirer")}">✕</button></div>`}).join("")}
  <h3>${T("Official links","Liens officiels")}</h3>${LINKS.map(([n,u])=>`<a class="card link" href="${u}" data-ext>${t(n)} ↗</a>`).join("")}`;
}
function meView(){
  const skips=Object.values(S.exam).reduce((a,e)=>a+(e.skips||0),0), n=ALL.filter(x=>done(x.id)).length, stars=Object.values(S.stars).reduce((a,b)=>a+b,0);
  const badges=[...WORLDS.map(w=>[w.icon,t(w.t),!!S.boss[w.id]]),["🔥",T("7-day streak","7 jours de suite"),streak()>=7],["⭐",T("30 stars","30 étoiles"),stars>=30],["💌",T("Reached out","Premier contact"),!!S.quests[7]],["🎉",T("Hired!","Embauchée !"),!!S.quests[11]]];
  const missions=ALL.filter(x=>done(x.id));
  return `<div class="hero">${mascot("happy",88)}<div><h1>${t([rank()[1],rank()[2]])}</h1><p>${n}/${ALL.length} ${T("lessons","leçons")} · ${stars} ⭐</p>${skips?`<small class="muted">🔓 ${T("Exam lock skipped","Blocage d’examen levé")} : ${skips}</small>`:""}</div></div>
  <div class="badges">${badges.map(([i,l,ok])=>`<div class="${ok?"ok":""}"><b>${i}</b>${l}</div>`).join("")}</div>
  <h3>${T("Hands-on missions","Missions pratiques")}</h3>
  ${missions.length?missions.map(x=>`<button class="card quest ${S.missions[x.id]?"ok":""}" data-a="mission" data-v="${x.id}" aria-pressed="${!!S.missions[x.id]}"><b>${S.missions[x.id]?"✅":x.l.icon}</b>${t(x.l.mission)}</button>`).join(""):`<p class="muted">${T("Finish a lesson to unlock one.","Termine une leçon pour en débloquer.")}</p>`}
  <h3>${T("Profile","Profil")}</h3>
  <form id="profile" class="card"><input name="n" maxlength="60" value="${esc(S.name)}" placeholder="${T("First name","Prénom")}" aria-label="${T("First name","Prénom")}"><input name="l" maxlength="220" value="${esc(S.link)}" placeholder="${T("Portfolio link","Lien portfolio")}" aria-label="${T("Portfolio link","Lien portfolio")}"><button class="btn small">${T("Save","Enregistrer")}</button></form>
  <h3>${T("Backup","Sauvegarde")}</h3><div class="card"><textarea id="bk" rows="3" aria-label="${T("Backup","Sauvegarde")}" placeholder="${T("Paste a backup here to restore","Colle une sauvegarde ici")}"></textarea><button class="btn small" data-a="export">${T("Copy my backup","Copier ma sauvegarde")}</button> <button class="btn small ghost" data-a="import">${T("Restore","Restaurer")}</button></div>`;
}

/* ---------- lesson player ---------- */
const gameId=(x,i)=>x.id+":"+i;
function findGame(id){const [lesson,i]=id.split(":");return ALL.find(x=>x.id===lesson)?.l.games[i]}
const quizzable=list=>list.flatMap(x=>x.l.games.map((g,i)=>({g,id:gameId(x,i)})));
// One question per concept, always the variant she has not seen, or saw longest ago.
const lastSeen=list=>list.sort((a,b)=>(S.seen[a.id]||0)-(S.seen[b.id]||0));
const drawExam=wi=>shuffle(WORLDS[wi].lessons.flatMap(l=>EXAM[l.id].map((vs,c)=>lastSeen(shuffle(vs.map((x,v)=>({x,id:`${l.id}:${c}:${v}`,lesson:l.id}))))[0]))).map(s=>typeof s.x==="function"?{...s,x:s.x()}:s);
function start(kind,steps,extra={}){
  run={kind,steps,i:0,mistakes:0,combo:0,xp:0,total:steps.length,...extra};
  if($("#play").hidden){history.pushState({run:1},"");play(true)}
  step();
}
function play(on){
  $("#play").hidden=!on;document.body.classList.toggle("playing",on);
  for(const id of ["top","view","nav"])$("#"+id).inert=on;
}
function startLesson(id){
  const x=ALL.find(a=>a.id===id);if(!x)return;
  start("lesson",[...x.l.cards.map(c=>({card:c})),...lastSeen(quizzable([x])).slice(0,x.l.ask)],{x});
}
function quit(){run=null;play(false);render()}
function openExam(wi){start("lobby",[{lobby:wi}])}
// The attempt is recorded as failed up front, so closing the app or going back can never reroll the questions.
// shortcut: local data and the phone clock can be edited to skip the wait, use a server if that ever matters.
function startReview(){
  const due=dueReviews().slice(0,5).map(id=>ALL.find(x=>x.id===id));
  if(due.length)start("review",shuffle(due.flatMap(x=>lastSeen(shuffle(quizzable([x]))).slice(0,2).map(s=>({...s,lesson:x.id})))),{ids:due.map(x=>x.id),missed:new Set()});
}
function startExam(wi){
  if(!examOpen(wi))return openExam(wi);
  const steps=drawExam(wi),{n:tries,skips=0}=examState(wi),n=tries+1;
  S.exam[WORLDS[wi].id]={n,until:Date.now()+WAIT_H[n>1?1:0]*HOUR,redo:[],skips};
  start("boss",steps,{world:wi});markExam();
}
// topics with a wrong or unanswered question must be studied again
function markExam(){
  const missed=new Set(run.steps.filter(s=>!s.ok).map(s=>s.lesson));
  S.exam[WORLDS[run.world].id].redo=[...missed];save();
}
function step(){
  const s=run.steps[run.i];if(!s)return finish();
  if(s.id)S.seen[s.id]=Date.now();
  const pct=run.i/run.steps.length*100;
  $("#play").innerHTML=`<div class="phead"><button data-a="quit" aria-label="${T("Close","Fermer")}">✕</button><div class="bar"><i style="width:${pct}%"></i></div><span>${run.kind==="boss"?`${run.i+1}/${run.total}`:run.combo>1?"⚡"+run.combo:""}</span></div><div id="stage" tabindex="-1"></div><div id="foot" aria-live="polite"></div>`;
  $("#play").scrollTop=0;
  if(s.card)showCard(s.card);else if(s.pledge)showPledge();else if(s.lobby!==undefined)showLobby(s.lobby);else if(s.bypass!==undefined)showBypass(s.bypass);else if(s.x)showExam(s);else GAMES[s.g.type](s.g);
  $("#stage").focus({preventScroll:true});
}
function next(){run.i++;step()}
const studyList=ids=>ids.map(id=>`<button class="card quest" data-a="lesson" data-v="${id}"><b>🔁</b>${title(id)}</button>`).join("");
function showLobby(wi){
  const won=S.boss[WORLDS[wi].id],n=WORLDS[wi].lessons.reduce((a,l)=>a+EXAM[l.id].length,0),ids=toStudy(wi),wait=waitMs(wi);
  $("#stage").innerHTML=`<div class="lcard"><div class="icon">${won?"🏅":"👾"}</div><h2>${wi?t(WORLDS[wi].t):T("PAMT exam","Examen PAMT")}</h2>${won?`<p>${T("Passed!","Réussi !")}</p>`:`<ul class="rules">
    <li>📝 ${n} questions, ${needed(wi,n)} ${T("to pass","pour réussir")}</li><li>🤐 ${T("Unseen questions first, no answers shown","Questions inédites d’abord, aucune réponse montrée")}</li>
    <li>🚪 ${T("Leaving counts as a fail","Quitter = échec")}</li><li>⏳ ${T("Fail: redo missed topics, wait","Échec : revoir les sujets manqués, attendre")} ${WAIT_H[examState(wi).n?1:0]} h</li></ul>`}</div>
    ${ids.length?`<h3>${T("Study first","À revoir d’abord")}</h3>${studyList(ids)}`:""}${!won&&wait?`<p class="muted">⏳ ${T("Next try in","Prochain essai dans")} ${hm(wait)}</p>`:""}`;
  footer(won?`<button class="btn wide" data-a="quit">${T("Continue","Continuer")}</button>`:`<button class="btn wide" id="go" ${examOpen(wi)?"":"disabled"}>${T("Start","Commencer")}</button>`);
  if(won)return;
  $("#go").onclick=()=>startExam(wi);
  if(canSkip(wi)){$("#foot").insertAdjacentHTML("beforeend",`<button class="btn wide ghost" id="skip">🔓 ${T("Skip the lock…","Lever le blocage…")}</button>`);$("#skip").onclick=()=>start("lobby",[{bypass:wi}])}
}
// Lifts the restudy and the wait only: pass mark, unseen questions and the attempt count stay.
function showBypass(wi){
  $("#stage").innerHTML=`<div class="lcard"><div class="icon">🔓</div><h2>${T("Skip the lock?","Lever le blocage ?")}</h2><p>${T("This is not how the app is meant to be used. You may not have learned the material.","L’appli n’est pas prévue pour ça. Tu n’as peut-être pas appris la matière.")}</p><p>${T("You must still pass the exam. The skip is noted in “Me”, and missed topics go to Review.","Il faut quand même réussir l’examen. C’est noté dans « Moi », et les sujets manqués vont en révision.")}</p></div>
  <button class="opt" id="own" aria-pressed="false">${T("I understand and accept this.","Je comprends et j’accepte.")}</button>`;
  footer(`<button class="btn wide" id="back">${T("Keep studying","Continuer à étudier")}</button><button class="btn wide ghost" id="go" disabled>${T("Skip the lock","Lever le blocage")}</button>`);
  $("#own").onclick=e=>{const on=e.currentTarget.classList.toggle("sel");e.currentTarget.setAttribute("aria-pressed",on);$("#go").disabled=!on};
  $("#back").onclick=()=>openExam(wi);
  $("#go").onclick=()=>{
    if(!canSkip(wi))return openExam(wi);
    const e=S.exam[WORLDS[wi].id];e.redo.forEach(id=>planReview(id,0,0));
    e.redo=[];e.until=0;e.skips=(e.skips||0)+1;save();openExam(wi);
  };
}
// no right/wrong feedback here: a retake must test what she learned, not what she was shown
function showExam(s){
  save();
  const many=!!s.x.items,list=many?shuffle(s.x.items.map(([v,ok])=>({label:t(v),ok}))):opts(s.x.a);
  $("#stage").innerHTML=`<h2 class="q">${t(s.x.q)}</h2>${many?`<p class="muted">${T("One or more","Une ou plusieurs réponses")}</p>`:""}<div class="opts">${list.map((o,i)=>`<button class="opt" data-i="${i}" aria-pressed="false">${o.label}</button>`).join("")}</div>`;
  footer(`<button class="btn wide" id="go" disabled>${T("Next","Suivant")}</button>`);
  const all=[...$("#stage").querySelectorAll(".opt")];
  const on=b=>b.classList.contains("sel");
  all.forEach(b=>b.onclick=()=>{
    all.forEach(x=>{const sel=x===b?!many||!on(b):many&&on(x);x.classList.toggle("sel",sel);x.setAttribute("aria-pressed",sel)});
    $("#go").disabled=!all.some(on);beep("tap");
  });
  $("#go").onclick=()=>{s.ok=all.every((b,i)=>on(b)===list[i].ok);markExam();next()};
}
function footer(html){$("#foot").innerHTML=html}
function showCard(card){
  let n=1;
  const draw=()=>{
    $("#stage").innerHTML=`<div class="lcard"><div class="icon">${card.icon}</div><h2>${t(card.h)}</h2>${card.b.slice(0,n).map(b=>`<p>${t(b)}</p>`).join("")}</div>`;
    footer(`<button class="btn wide" id="go">${n<card.b.length?T("Show more","La suite"):T("Got it","Compris")}</button>`);
    $("#go").onclick=()=>{beep("tap");if(n<card.b.length){n++;draw()}else next()};
  };
  draw();
}
// Every game ends here. A miss is re-queued so she sees it again before finishing.
function answer(ok,why){
  const s=run.steps[run.i];
  if(ok){run.combo++;const gain=10+Math.min(run.combo,5)*2;run.xp+=gain;S.xp+=gain;beep("good");
    if(s.id&&run.kind==="weak")S.weak=S.weak.filter(x=>x!==s.id);
  }else{run.combo=0;run.mistakes++;beep("bad");run.missed?.add(s.lesson);
    if(s.id&&!S.weak.includes(s.id))S.weak.push(s.id);
    if(!s.retry)run.steps.push({...s,retry:true});
  }
  save();
  $("#stage").classList.add("answered");
  footer(`<div class="fb ${ok?"good":"bad"}">${mascot(ok?"happy":"sad",52)}<div><strong>${ok?T("Yes!","Oui !"):T("Not quite","Pas tout à fait")}</strong><span>${why?t(why):""}</span></div></div><button class="btn wide" id="go">${T("Continue","Continuer")}</button>`);
  $("#go").onclick=next;
}
function choices(prompt,options,why,correct){
  $("#stage").innerHTML=prompt+`<div class="opts">${options.map((o,i)=>`<button class="opt" data-i="${i}">${o.label}</button>`).join("")}</div>`;
  $("#stage").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
    if($("#stage").classList.contains("answered"))return;
    $("#stage").querySelectorAll(".opt").forEach(x=>{x.disabled=true;if(options[x.dataset.i].ok)x.classList.add("right")});
    const ok=options[b.dataset.i].ok;if(!ok)b.classList.add("wrong");answer(ok,why);
  });
}
const opts=a=>shuffle(a.map((v,i)=>({label:t(v),ok:i===0})));
const GAMES={
  mc:g=>choices(`<h2 class="q">${t(g.q)}</h2>`,opts(g.a),g.why),
  client:g=>choices(`<div class="client"><span>👩🏽‍🦱</span><p>${t(g.q)}</p></div><h3>${T("You say…","Tu réponds…")}</h3>`,opts(g.a),g.why),
  tf:g=>choices(`<div class="lcard"><div class="icon">🤔</div><h2>${t(g.q)}</h2></div>`,[{label:"👍 "+T("True","Vrai"),ok:g.v},{label:"👎 "+T("False","Faux"),ok:!g.v}],g.why),
  order:g=>{
    let pool=shuffle(g.items.map((v,i)=>i));if(pool.every((v,i)=>v===i))pool.reverse();
    const picked=[];let slip=false;
    $("#stage").innerHTML=`<h2 class="q">${t(g.q)}</h2><p class="muted">${T("Tap in order","Touche dans l’ordre")}</p><ol id="seq"></ol><div class="opts">${pool.map(i=>`<button class="opt" data-i="${i}">${t(g.items[i])}</button>`).join("")}</div>`;
    $("#stage").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
      const i=+b.dataset.i;
      if(i!==picked.length){slip=true;b.classList.add("shake");beep("bad");setTimeout(()=>b.classList.remove("shake"),400);return}
      picked.push(i);b.remove();beep("tap");$("#seq").insertAdjacentHTML("beforeend",`<li>${t(g.items[i])}</li>`);
      if(picked.length===g.items.length)answer(!slip,g.why);
    });
  },
  match:g=>{
    const col=side=>shuffle(g.pairs.map((p,i)=>i)).map(i=>`<button class="opt" data-s="${side}" data-i="${i}">${t(g.pairs[i][side])}</button>`).join("");
    let sel=null,left=g.pairs.length,slip=false;
    $("#stage").innerHTML=`<h2 class="q">${t(g.q)}</h2><div class="match"><div>${col(0)}</div><div>${col(1)}</div></div>`;
    $("#stage").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
      if(!sel||sel.dataset.s===b.dataset.s){sel?.classList.remove("sel");sel=b;b.classList.add("sel");return}
      if(sel.dataset.i===b.dataset.i){[sel,b].forEach(x=>{x.classList.remove("sel");x.classList.add("right");x.disabled=true});beep("tap");if(--left===0)answer(!slip,g.why)}
      else{slip=true;beep("bad");[sel,b].forEach(x=>{x.classList.add("shake");setTimeout(()=>x.classList.remove("shake"),400)});sel.classList.remove("sel")}
      sel=null;
    });
  },
  // tap an item, then the bin it belongs in
  sort:g=>{
    let sel=null,left=g.items.length,slip=false;
    $("#stage").innerHTML=`<h2 class="q">${t(g.q)}</h2><p class="muted">${T("Tap a card, then its box","Touche une carte, puis sa boîte")}</p><div class="opts">${shuffle(g.items.map((_,i)=>i)).map(i=>`<button class="opt" data-i="${i}">${t(g.items[i][0])}</button>`).join("")}</div><div class="bins">${g.bins.map((n,i)=>`<button class="bin" data-b="${i}"><b>${t(n)}</b></button>`).join("")}</div>`;
    $("#stage").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{sel?.classList.remove("sel");sel=b;b.classList.add("sel");beep("tap")});
    $("#stage").querySelectorAll(".bin").forEach(bin=>bin.onclick=()=>{
      if(!sel)return;
      const item=g.items[sel.dataset.i];
      if(item[1]!==+bin.dataset.b){slip=true;beep("bad");const el=sel;el.classList.add("shake");setTimeout(()=>el.classList.remove("shake"),400);return}
      bin.insertAdjacentHTML("beforeend",`<span>${t(item[0])}</span>`);sel.remove();sel=null;beep("good");
      if(--left===0)answer(!slip,null);
    });
  },
  // select every item that applies, then check
  spot:g=>{
    const order=shuffle(g.items.map((_,i)=>i));
    $("#stage").innerHTML=`<h2 class="q">${t(g.q)}</h2><div class="opts">${order.map(i=>`<button class="opt" data-i="${i}" aria-pressed="false">${t(g.items[i][0])}</button>`).join("")}</div>`;
    const all=[...$("#stage").querySelectorAll(".opt")];
    all.forEach(b=>b.onclick=()=>{b.setAttribute("aria-pressed",b.classList.toggle("sel"));beep("tap")});
    footer(`<button class="btn wide" id="go">${T("Check","Vérifier")}</button>`);
    $("#go").onclick=()=>{
      let ok=true;
      all.forEach(b=>{const want=g.items[b.dataset.i][1],got=b.classList.contains("sel");b.disabled=true;b.classList.remove("sel");if(want)b.classList.add("right");else if(got)b.classList.add("wrong");if(want!==got)ok=false});
      answer(ok,g.why);
    };
  },
  lab:g=>GEN[g.lab]?GAMES.mc(GEN[g.lab]()):LABS[g.lab]()
};

/* ---------- labs ---------- */
const LEVEL_HEX=["#0d0a09","#1b120e","#2d1c13","#43291a","#5c3820","#7a4a26","#9c6631","#bd8a45","#d8ae66","#ecd093","#f7e8bd"];
// degrees of elevation -> the cut it builds
const CUTS={0:["One-length bob","Carré longueur égale"],45:["Graduated bob (weight stacked low)","Carré gradué (poids en bas)"],90:["Even layers all over","Dégradé uniforme"],180:["Long layers, length kept","Longues couches, longueur gardée"]};
const headSvg=deg=>{
  const rad=(deg-90)*Math.PI/180;
  const strands=[[82,37],[92,60],[82,83]].map(([x,y])=>`<path d="M${x} ${y}l${(Math.cos(-rad)*55).toFixed(1)} ${(Math.sin(-rad)*55).toFixed(1)}"/>`).join("");
  const shape={0:"M45 60Q40 20 90 20T135 60V120H112V70H68V120H45Z",45:"M45 60Q40 20 90 20T135 60Q140 100 118 108L108 72H72L62 108Q40 100 45 60Z",90:"M50 60Q45 25 90 22T130 60Q136 82 124 96L108 70H72L56 96Q44 82 50 60Z",180:"M48 60Q44 20 90 20T132 60L146 165L112 140L108 72H72L68 140L34 165Z"}[deg];
  return `<svg viewBox="0 0 320 180" class="head" role="img" aria-label="${deg}°"><path d="${shape}" fill="#7c3aed"/><ellipse cx="90" cy="70" rx="26" ry="32" fill="#f3c7a6"/><circle cx="81" cy="66" r="3"/><circle cx="99" cy="66" r="3"/><path d="M82 84q8 6 16 0" stroke="#000" fill="none" stroke-width="2"/>
  <g transform="translate(130 25)"><circle cx="60" cy="60" r="32" fill="#f3c7a6"/><g stroke="#c084fc" stroke-width="4" stroke-linecap="round">${strands}</g><text x="60" y="150" text-anchor="middle" fill="currentColor" font-size="20">${deg}°</text></g></svg>`;
};
// [fine versions, red flags, the rule]
const OFFER=[
  [[["28 h a week","28 h par semaine"],["35 h a week","35 h par semaine"],["24 h a week","24 h par semaine"]],[["12 h a week","12 h par semaine"],["16 h a week","16 h par semaine"]],["Under 21 h of PAMT tasks: no tax credit.","Sous 21 h de tâches PAMT : pas de crédit d’impôt."]],
  [[["$16.60/h","16,60 $/h"],["$17.25/h","17,25 $/h"],["$18/h","18 $/h"]],[["$14/h plus tips","14 $/h plus pourboires"],["Commission only, no minimum","Commission seulement, sans minimum"],["First two weeks unpaid","Deux premières semaines non payées"]],["Every hour pays at least minimum wage, before tips.","Chaque heure paie au moins le minimum, avant pourboires."]],
  [[["Mentor: 9 years’ experience","Compagne : 9 ans d’expérience"],["Mentor: 5 years and a DEP","Compagne : 5 ans et un DEP"],["Mentor: has the CQP","Compagne : a le CQP"]],[["Mentor: 4 years, no diploma","Compagne : 4 ans, sans diplôme"],["Mentor already has 2 apprentices","La compagne a déjà 2 apprenties"]],["Mentor: 8 years, or 5 + DEP, or CQP; 2 apprentices at most.","Compagne : 8 ans, ou 5 + DEP, ou CQP ; 2 apprenties au plus."]],
  [[["Employee, on payroll","Salariée, avec relevé de paie"]],[["Chair rental, $100 a week","Location de chaise, 100 $ par semaine"],["Self-employed, you invoice us","Travailleuse autonome, tu nous factures"]],["PAMT needs a real job, not self-employment.","Le PAMT exige un vrai emploi, pas le travail autonome."]],
  [[["You keep your tips","Tu gardes tes pourboires"]],[["The owner divides the tips","La patronne partage les pourboires"],["Tips pay for products","Les pourboires paient les produits"]],["Tips are yours.","Les pourboires sont à toi."]],
  [[["The salon supplies the tools","Le salon fournit les outils"]],[["Tools come off your pay, nothing in writing","Outils retenus sur la paie, rien d’écrit"]],["Pay deductions need your written OK.","Une retenue exige ton accord écrit."]]];
const LABS={
  offer(){
    const bad=shuffle(OFFER).slice(0,1+(Math.random()*3|0)),why=l=>bad.map(o=>o[2][l]).join(" ");
    GAMES.spot({q:["New offer! Tap every red flag.","Nouvelle offre ! Touche chaque drapeau rouge."],items:OFFER.map(o=>[any(o[bad.includes(o)?1:0]),bad.includes(o)]),why:[why(0),why(1)]});
  },
  pay(){
    const hours=any([24,32,38,42,45]),rate=any([WAGE,17,18]);
    const gross=Math.min(hours,40)*rate+Math.max(0,hours-40)*rate*1.5;
    const wrong=hours>40?[hours*rate,40*rate]:[gross*1.5,gross-rate*4];
    const money=n=>S.lang==="fr"?n.toFixed(2).replace(".",",")+" $":"$"+n.toFixed(2);
    choices(`<h2 class="q">${T(`Your week: ${hours} h at ${money(rate)}. Gross pay before tips?`,`Ta semaine : ${hours} h à ${money(rate)}. Paie brute avant pourboires ?`)}</h2>`,
      shuffle([gross,...wrong].map((n,i)=>({label:money(n),ok:i===0}))),[hours>40?`40 h regular + ${hours-40} h at 1.5×.`:`${hours} × ${money(rate)}.`,hours>40?`40 h normales + ${hours-40} h à 1,5×.`:`${hours} × ${money(rate)}.`]);
  },
  elev(){
    const degs=[0,45,90,180],target=any(degs);let cur=target===0?90:0;
    $("#stage").innerHTML=`<h2 class="q">${T("Client wants:","La cliente veut :")} ${t(CUTS[target])}</h2><div id="viz"></div><input type="range" id="rng" min="0" max="3" step="1" value="${degs.indexOf(cur)}" aria-label="${T("Elevation","Élévation")}"><p id="cap" class="muted"></p>`;
    // the caption would give the answer away, so it only appears once she commits
    const paint=()=>{$("#viz").innerHTML=headSvg(cur)};paint();
    $("#rng").oninput=e=>{cur=degs[e.target.value];paint();beep("tap")};
    footer(`<button class="btn wide" id="go">${T("Cut!","Coupe !")}</button>`);
    $("#go").onclick=()=>{$("#cap").textContent=t(CUTS[cur]);$("#rng").disabled=true;answer(cur===target,[`${target}° → ${CUTS[target][0]}`,`${target}° → ${CUTS[target][1]}`])};
  },
  wheel(){
    const colors=[["Red","Rouge","#ef4444"],["Orange","Orange","#f97316"],["Yellow","Jaune","#facc15"],["Green","Vert","#22c55e"],["Blue","Bleu","#3b82f6"],["Violet","Violet","#8b5cf6"]];
    const bad=any([0,1,2,3]),good=(bad+3)%6;
    const seg=i=>{const a=(i*60-120)*Math.PI/180,b=(i*60-60)*Math.PI/180;return `M0 0L${100*Math.cos(a)} ${100*Math.sin(a)}A100 100 0 0 1 ${100*Math.cos(b)} ${100*Math.sin(b)}Z`};
    $("#stage").innerHTML=`<h2 class="q">${T("Her hair pulls too","Ses cheveux tirent trop vers le")} <span style="color:${colors[bad][2]}">${t(colors[bad]).toLowerCase()}</span>. ${T("Which tone cancels it?","Quel reflet l’annule ?")}</h2>
    <svg class="wheel" viewBox="-105 -105 210 210">${colors.map((c,i)=>{const a=(i*60-90)*Math.PI/180;return `<g data-i="${i}" role="button" tabindex="0" aria-label="${t(c)}"><path d="${seg(i)}" fill="${c[2]}"/><text x="${66*Math.cos(a)}" y="${66*Math.sin(a)+4}" text-anchor="middle">${t(c)}</text></g>`}).join("")}</svg>`;
    let over=false;
    $("#stage").querySelectorAll("g[data-i]").forEach(el=>el.onclick=el.onkeydown=e=>{
      if(over||(e.type==="keydown"&&e.key!=="Enter"&&e.key!==" "))return;over=true;
      answer(+el.dataset.i===good,[`${colors[good][0]} cancels ${colors[bad][0].toLowerCase()} (opposites).`,`Le ${colors[good][1].toLowerCase()} annule le ${colors[bad][1].toLowerCase()} (opposés).`]);
    });
  },
  lift(){
    const [lift,vol]=any([[0,10],[2,20],[3,30],[4,40]]),from=3+(Math.random()*4|0),to=from+lift;
    const sw=n=>`<div class="swatch" style="background:${LEVEL_HEX[n]}"><b>${n}</b></div>`;
    $("#stage").innerHTML=`<h2 class="q">${lift?T(`Permanent tint, virgin hair: lift ${lift} levels.`,`Permanente, cheveux vierges : éclaircir de ${lift} tons.`):T("Same level, just add tone. Developer?","Même hauteur, juste un reflet. Révélateur ?")}</h2><div class="swatches">${sw(from)}<span>→</span>${sw(to)}</div><div class="opts">${[10,20,30,40].map(v=>`<button class="opt" data-v="${v}">${v} vol</button>`).join("")}</div>`;
    $("#stage").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
      $("#stage").querySelectorAll(".opt").forEach(x=>{x.disabled=true;if(+x.dataset.v===vol)x.classList.add("right")});
      const ok=+b.dataset.v===vol;if(!ok)b.classList.add("wrong");
      answer(ok,[`Rule of thumb: ${vol} vol. Always check the brand chart.`,`Règle générale : ${vol} vol. Vérifie toujours la charte.`]);
    });
  }
};

function finish(){
  const {kind,x,mistakes,total}=run;let head,extra="",win=true,cta="";
  if(kind==="lesson"){
    const stars=mistakes===0?3:mistakes<=2?2:1;S.stars[x.id]=Math.max(stars,S.stars[x.id]||0);
    head=T("Lesson complete!","Leçon réussie !");
    if(!S.review[x.id])planReview(x.id,0);
    // a missed exam topic is cleared by doing its lesson properly, not by clicking through
    for(const e of Object.values(S.exam))if(e.redo.includes(x.id)){
      if(mistakes<=1)e.redo=e.redo.filter(id=>id!==x.id);
      else cta=`<p class="card">🔁 ${T("Exam topic: redo it with 1 mistake at most.","Sujet d’examen : refais-la avec 1 erreur au plus.")}</p>`;
    }
    extra=`<div class="stars">${"★".repeat(stars)}${"☆".repeat(3-stars)}</div><div class="card mission"><strong>🖐️ ${T("Hands-on mission","Mission pratique")}</strong><p>${t(x.l.mission)}</p><small>${T("Tick it off in “Me” when done.","Coche-la dans « Moi » une fois faite.")}</small></div>`;
  }else if(kind==="boss"){
    const w=WORLDS[run.world],e=S.exam[w.id],right=run.steps.filter(s=>s.ok).length,need=needed(run.world,total);win=right>=need;
    const missed=w.lessons.filter(l=>e.redo.includes(l.id));
    if(win){
      S.boss[w.id]=true;e.until=0;run.xp=right*10;S.xp+=run.xp;
      for(const l of w.lessons)S.stars[l.id]=S.stars[l.id]||1;
      if(run.world)e.redo=[]; // for PAMT she still studies what she missed before confirming
      else cta=missed.length?"":`<button class="btn wide" data-a="pledge">${T("One last step","Dernière étape")}</button>`;
    }
    head=win?run.world?T("World cleared!","Monde réussi !"):T("Exam passed!","Examen réussi !"):T("Not yet","Pas encore");
    extra=`<p>${right}/${total} · ${need} ${T("to pass","pour réussir")}</p><div class="topics">${w.lessons.map(l=>`<span>${missed.includes(l)?"🔁":"✅"} ${t(l.t)}</span>`).join("")}</div>${win?"":`<p class="muted">⏳ ${T("Next try in","Prochain essai dans")} ${hm(waitMs(run.world))}</p>`}${missed.length&&(!win||!run.world)?`<h3>${win?T("Study before the last step","À revoir avant la dernière étape"):T("Study first","À revoir d’abord")}</h3>${studyList(missed.map(l=>l.id))}`:""}`;
  }else if(kind==="review"){
    // right: a longer gap; wrong: back tomorrow
    for(const id of run.ids)run.missed.has(id)?planReview(id,0):planReview(id,Math.min(3,S.review[id].step+1));
    head=T("Review done!","Révision terminée !");
    extra=run.missed.size?`<h3>${T("Worth another look","À revoir")}</h3>${studyList([...run.missed])}`:"";
  }else head=T("Practice done!","Pratique terminée !");
  run.over=true;touchDay();
  if(win){beep("win");confetti()}
  $("#play").innerHTML=`<div class="end">${mascot(win?"wow":"sad",140)}<h1>${head}</h1><p>${run.xp?`+${run.xp} XP · `:""}🔥 ${streak()}</p>${extra}${cta}<button class="btn wide ${cta?"ghost":""}" data-a="quit">${T("Continue","Continuer")}</button></div>`;
}
function pledge(){
  if(!S.boss.pamt||examState(0).redo.length)return openExam(0);
  start("pledge",[{pledge:true}]);
}
function showPledge(){
  const ok=new Set();
  $("#stage").innerHTML=`<h2 class="q">${T("Tap each one you understand and accept.","Touche chaque point compris et accepté.")}</h2><div class="opts">${PLEDGES.map((p,i)=>`<button class="opt" data-i="${i}" aria-pressed="false">${t(p)}</button>`).join("")}</div>`;
  footer(`<button class="btn wide" id="go" disabled>${T("I’m ready for PAMT","Je suis prête pour le PAMT")}</button>`);
  $("#stage").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
    const on=!ok.has(b.dataset.i);on?ok.add(b.dataset.i):ok.delete(b.dataset.i);
    b.classList.toggle("right",on);b.setAttribute("aria-pressed",on);beep("tap");$("#go").disabled=ok.size<PLEDGES.length;
  });
  $("#go").onclick=()=>{S.ready=true;touchDay();beep("win");confetti(80);tab="job";history.back()};
}

/* ---------- events ---------- */
function openExt(u){const b=window.Capacitor?.Plugins?.Browser;if(b)b.open({url:u});else window.open(u,"_blank","noopener")}
async function copy(text){try{await navigator.clipboard.writeText(text);toast(T("Copied!","Copié !"))}catch(e){toast(T("Select the text and copy it","Sélectionne le texte et copie-le"))}}
const ACT={
  tab:v=>{tab=v;scrollTo(0,0)},
  lang:()=>{S.lang=S.lang==="fr"?"en":"fr";save()},
  sound:()=>{S.sound=!S.sound;save()},
  lesson:startLesson,
  boss:v=>openExam(+v),
  pledge,
  review:startReview,
  numbers:()=>start("mix",shuffle(Object.keys(GEN)).slice(0,8).map(k=>({g:{type:"lab",lab:k}}))),
  weak:()=>start("weak",shuffle(S.weak.filter(findGame)).slice(0,10).map(id=>({id,g:findGame(id)}))),
  mix:()=>start("mix",lastSeen(shuffle(quizzable(ALL.filter(x=>done(x.id))))).slice(0,10)),
  lab:v=>start("mix",[1,2,3,4,5].map(()=>({g:{type:"lab",lab:v}}))),
  quit:()=>history.back(),
  quest:v=>{if(!S.ready&&NEEDS_READY.includes(+v))return;S.quests[v]=!S.quests[v];if(S.quests[v]){beep("win");confetti(20);touchDay()}save()},
  mission:v=>{S.missions[v]=!S.missions[v];if(S.missions[v]){beep("win");confetti(20);touchDay()}save()},
  del:v=>{if(confirm(T("Remove this salon?","Retirer ce salon ?"))){S.salons=S.salons.filter(s=>s.id!==+v);save()}},
  copy:v=>copy($("#"+v).textContent),
  export:()=>{$("#bk").value=JSON.stringify(S);copy($("#bk").value)},
  import:()=>{
    let p;try{p=JSON.parse($("#bk").value)}catch(e){}
    if(!p||!p.stars||typeof p!=="object"){toast(T("That isn’t a Salon30 backup","Ce n’est pas une sauvegarde Salon30"));return}
    if(confirm(T("Replace current progress with this backup?","Remplacer la progression par cette sauvegarde ?"))){
      const old=S;S=clean(p);
      // an older backup must not wipe failed attempts, waits or the memory of questions already seen
      for(const k in old.exam){
        const skips=Math.max(old.exam[k].skips||0,S.exam[k]?.skips||0);
        if(old.exam[k].n>=(S.exam[k]?.n||0))S.exam[k]=old.exam[k];
        S.exam[k].skips=skips;
      }
      for(const k in old.seen)S.seen[k]=Math.max(old.seen[k],S.seen[k]||0);
      save();touchDay();
    }
  }
};
document.addEventListener("click",e=>{
  const ext=e.target.closest("[data-ext]");if(ext){e.preventDefault();openExt(ext.href);return}
  const el=e.target.closest("[data-a]");if(!el||el.disabled)return;
  ACT[el.dataset.a](el.dataset.v);
  if(!run&&!["copy","export","quit","pledge"].includes(el.dataset.a))render();
});
document.addEventListener("change",e=>{
  const s=S.salons.find(x=>x.id===+e.target.dataset.sid);
  if(s){s.status=e.target.value;save();if(s.status==="offer"){confetti();beep("win")}}
});
document.addEventListener("submit",e=>{
  e.preventDefault();const f=e.target.elements;
  if(e.target.id==="addSalon"){const n=f.n.value.trim();if(!n)return;S.salons.unshift({id:Date.now(),name:n,note:f.c.value.trim(),status:"to_contact"});save()}
  else{S.name=f.n.value.trim();S.link=f.l.value.trim();save();toast(T("Saved","Enregistré"))}
  render();
});
// Android back button closes the lesson instead of the app.
addEventListener("popstate",()=>{
  if(!run)return;
  if(run.kind==="boss"&&!run.over){
    if(!confirm(T("Leave the exam? It counts as a failed attempt.","Quitter l’examen ? Ça compte comme un échec."))){history.pushState({run:1},"");return}
    tab="learn";
  }
  quit();
});
// refresh the exam countdown when she comes back to the app
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!run&&tab==="learn")render()});
render();
syncWidget();
if("serviceWorker" in navigator&&!window.Capacitor)addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
