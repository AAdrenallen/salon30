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
function blank(){return{lang:"en",sound:true,name:"",link:"",xp:0,stars:{},boss:{},quests:{},missions:{},weak:[],days:[],salons:[],ready:false,exam:{},seen:{},review:{},hi:false,salon:{cash:0,days:0,best:0,items:[]},log:{},ticks:{},cv:cleanCv(),pamtHours:0,micro:cleanMicro()}}
function clean(p){
  const d=blank(); if(!p||typeof p!=="object")return d;
  const obj=v=>v&&typeof v==="object"&&!Array.isArray(v)?v:{};
  const str=(v,n)=>typeof v==="string"?v.slice(0,n):"";
  d.lang=p.lang==="fr"?"fr":"en"; d.sound=p.sound!==false;
  const sa=obj(p.salon),lo=obj(p.log);
  d.salon={cash:Math.max(0,sa.cash|0),days:Math.max(0,sa.days|0),best:Math.max(0,sa.best|0),items:DECOR.map((_,i)=>i).filter(i=>Array.isArray(sa.items)&&sa.items.includes(i))};
  d.log={d:str(lo.d,10),lesson:!!lo.lesson,client:!!lo.client,review:!!lo.review};
  d.name=str(p.name,60); d.link=str(p.link,220); d.xp=Math.max(0,p.xp|0);
  d.pamtHours=Math.min(5000,Math.max(0,Math.round((+p.pamtHours||0)*10)/10));
  d.micro=cleanMicro(p.micro);d.cv=cleanCv(p.cv);
  for(const k in obj(p.ticks))if(p.ticks[k]===true)d.ticks[k]=true;
  for(const k of ["stars","boss","quests","missions"])d[k]=obj(p[k]);
  d.hi=p.hi===true||Object.keys(d.stars).length>0||!!d.name;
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
  d.salons=(Array.isArray(p.salons)?p.salons:[]).filter(s=>s&&typeof s.name==="string").map((s,i)=>({id:Number(s.id)||i+1,name:str(s.name,120),note:str(s.note,180),status:STATUSES.includes(s.status)?s.status:"to_contact",at:Math.min(Math.max(0,+s.at||0),Date.now()),ok:[...MUSTS,...SIGNS].map(m=>m[0]).filter(k=>Array.isArray(s.ok)&&s.ok.includes(k)),when:/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(s.when)&&!isNaN(new Date(s.when))?s.when:""}));
  return d;
}
// First launch of v4: keep her profile, streak and own salons from the old app (its pre-filled salons are dropped).
function migrate(o){
  const seeded=/^(Services Québec Lachute \(PAMT\)|Coiffure Georges \(Lachute\)|Coiffure XO \/ Lila \/ Boutik Nicole)$/;
  return clean({lang:o.lang,sound:o.soundOn,name:o.stylistName,link:o.portfolioUrl,days:o.streakDates,
    salons:(Array.isArray(o.salons)?o.salons:[]).filter(s=>s&&!seeded.test(s.name)).map(s=>({id:s.id,name:s.name,note:s.contact,status:{demo:"trial",to_call:"to_contact"}[s.status]||s.status}))});
}
let lastSaveBytes=0;
function load(){
  try{const v=localStorage.getItem(KEY);if(v){lastSaveBytes=v.length;return clean(JSON.parse(v))}const o=localStorage.getItem(OLD);if(o)return migrate(JSON.parse(o))}catch(e){}
  return blank();
}
let S=load(), tab="learn", run=null;
const save=()=>{try{const raw=JSON.stringify(S);localStorage.setItem(KEY,raw);lastSaveBytes=raw.length}catch(e){toast(T("Couldn’t save: storage is full","Sauvegarde impossible : mémoire pleine"))}};
const first=()=>S.name.trim().split(/\s+/)[0];
// French spaces before ? ! : ; » never break the line
const nb=s=>typeof s==="string"?s.replace(/ (?=[?!:;»])/g,"\u00a0").replace(/« /g,"«\u00a0"):s;
const T=(en,fr)=>S.lang==="fr"?nb(fr):en;
const t=p=>S.lang==="fr"?nb(p[1]??p[0]):p[0];

function streak(){
  const set=new Set(S.days),d=new Date();d.setHours(12);let n=0;
  if(!set.has(dayKey(d)))d.setDate(d.getDate()-1);
  while(set.has(dayKey(d))){n++;d.setDate(d.getDate()-1)}
  return n;
}
const syncWidget=()=>window.Capacitor?.Plugins?.Preferences?.set({key:"streakDates",value:S.days.slice(-400).join(",")}).catch(()=>{});
// what she has done today: lesson, client, review
const today=()=>S.log.d===dayKey()?S.log:(S.log={d:dayKey()});
function touchDay(part){
  if(part)today()[part]=true;
  if(!S.days.includes(dayKey()))S.days.push(dayKey());
  save();syncWidget();
}

for(const k in ART){const [id,i]=k.split(":");WORLDS.flatMap(w=>w.lessons).find(l=>l.id===id).cards[i].art=ART[k]}

/* ---------- progress ---------- */
const ALL=WORLDS.flatMap((w,wi)=>w.lessons.map(l=>({wi,id:l.id,l})));
const LESSON_MAP=Object.fromEntries(ALL.map(x=>[x.id,x]));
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
const title=id=>t(LESSON_MAP[id].l.t);
const RANKS=[[0,"Shampoo Rookie","Recrue du shampoing"],[300,"Blowout Apprentice","Apprentie brushing"],[900,"Shear Talent","Talent des ciseaux"],[1800,"Colour Alchemist","Alchimiste couleur"],[3000,"Salon Queen","Reine du salon"]];
const rank=()=>RANKS.filter(r=>S.xp>=r[0]).pop();

/* ---------- juice ---------- */
let ac;
function beep(kind){
  if(!S.sound)return;
  try{ac=ac||new AudioContext();ac.resume();const n=ac.currentTime;
    const f={good:[660,880].map(f=>f*(1+Math.min(run?.combo||0,8)*.06)),bad:[220,180],win:[523,659,784,1047],tap:[520]}[kind];
    f.forEach((hz,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=hz;o.type=kind==="bad"?"triangle":"sine";
      g.gain.setValueAtTime(.09,n+i*.08);g.gain.exponentialRampToValueAtTime(.001,n+i*.08+.2);o.connect(g).connect(ac.destination);o.start(n+i*.08);o.stop(n+i*.08+.21)});
  }catch(e){}
  navigator.vibrate?.({tap:8,good:16,win:[20,50,20],bad:60}[kind]);
}
const still=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const slide=(el,x,y=0)=>{if(!still())el.animate([{opacity:x||y?0:1,transform:`translate(${x}px,${y}px)`},{}],{duration:220,easing:"cubic-bezier(.2,.8,.3,1)"})};
function confetti(n=50){
  if(still())return;
  for(let i=0;i<n;i++){const e=document.createElement("i");e.className="cf";e.style.cssText=`left:${Math.random()*100}vw;background:${["#ff8fb8","#b79bff","#ffcf5c","#7fd8f0","#8be3c4"][i%5]};animation-delay:${Math.random()*.3}s;--x:${Math.random()*120-60}px`;document.body.appendChild(e);setTimeout(()=>e.remove(),2200)}
}
let tt;
function toast(m){const e=$("#toast");e.textContent=m;e.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>e.classList.remove("on"),2000)}

// the app's own yes/no sheet; Back, Escape or a tap outside all mean "no"
function ask(q,yes,no){return new Promise(done=>{
  const d=$("#sheet");d.returnValue="";
  d.innerHTML=`<div>${mascot("calm",84,true)}<h2>${q}</h2><button class="btn wide" data-r="">${no}</button><button class="btn wide ghost" data-r="1">${yes}</button></div>`;
  d.onclose=()=>done(d.returnValue==="1");
  d.onclick=e=>{const b=e.target.closest("[data-r]");if(b)d.close(b.dataset.r);else if(e.target===d)d.close("")};
  d.showModal();
})}

/* ---------- back ---------- */
// Android asks goBack() first (MainActivity); a browser gets one history entry per layer she can go back through.
const NATIVE=!!window.Capacitor?.isNativePlatform?.(),spots={};
let depth=history.state?.d||0,mute=false,from="learn"; // from: the tab that opened the handbook or the side module
const side=()=>["book","micro"].includes(tab),place=()=>tab+(tab==="job"?jobTab+jobOpen:"");
const layers=()=>(tab!=="learn")+(side()&&from!=="learn")+(tab==="job"&&!!jobOpen)+(run?1+Math.min(run.i,run.cards):0);
function sync(){
  if(NATIVE||mute)return;const n=layers();
  while(depth<n)history.pushState({d:++depth},"");
  if(depth>n){mute=true;history.go(n-depth);depth=n}
}
// true when there was something to go back from
function goBack(){
  if($("#sheet").open){$("#sheet").close("");return true}
  if(run){if(!run.over&&run.i&&run.steps[run.i].card){run.i--;step(-1)}else leaveRun();return true}
  if(tab==="learn")return false;
  spots[place()]=scrollY;
  if(tab==="job"&&jobOpen)jobOpen="";else tab=side()?from:"learn";
  render();scrollTo(0,spots[place()]||0);slide($view,-26);return true;
}
async function leaveRun(){
  const exam=run.kind==="boss";
  if(run.over||!run.i&&!exam)return quit();
  const r=run;if(await ask(exam?T("Leave the exam? It counts as a failed attempt.","Quitter l’examen ? Ça compte comme un échec."):T("Stop here? This round won’t count.","On arrête ici ? Cette partie ne comptera pas."),T("Leave","Quitter"),T("Keep going","Je continue"))&&run===r)quit();
}

/* ---------- screens ---------- */
const $top=$("#top"),$view=$("#view"),$nav=$("#nav"),$play=$("#play");
function render(){
  document.documentElement.lang=S.lang;
  $top.innerHTML=`<span class="logo">Salon30</span><span class="pill" aria-label="${T("Day streak","Jours de suite")} ${streak()}">🔥${streak()}</span><span class="pill">✨${S.xp}</span><button class="pill" data-a="tab" data-v="book" aria-label="${T("Handbook","Aide-mémoire")}">🔎</button>`;
  const tabs=[["learn","🗺️",T("Learn","Apprendre")],["practice","💇",T("Salon","Salon")],["job","💼",T("Job","Emploi")],["me","👑",T("Me","Moi")]];
  $nav.innerHTML=tabs.map(([k,i,n])=>`<button data-a="tab" data-v="${k}" class="${tab===k?"on":""}" ${tab===k?'aria-current="page"':""}><b>${i}</b>${n}</button>`).join("");
  beforeJob();
  $view.innerHTML={learn:learnView,practice:practiceView,job:jobView,me:meView,book:bookView,micro:microView}[tab]();
  if(tab==="book")search();
  afterJob();
  sync();
}
// The one lesson, exam or confirmation that moves her forward now.
function nextUp(){
  const redo=examState(0).redo,l=ALL.find(x=>!done(x.id));
  if(!S.ready){
    if(redo.length)return["lesson",redo[0],"🔁 "+title(redo[0])];
    if(S.boss.pamt)return["pledge","","📝 "+T("Confirm you’re ready","Confirme que tu es prête")];
    if(examOpen(0))return["boss",0,"📝 "+T("PAMT exam","Examen PAMT")];
  }
  return l?["lesson",l.id,l.l.icon+" "+t(l.l.t)]:null;
}
// Today = review what is due, one step forward, one client.
function plan(){
  const n=dueReviews().length,log=today(),up=nextUp();
  return[n||log.review?["review","","🧠 "+T("Quick review","Révision rapide"),!n]:null,up?[...up,!!log.lesson]:null,["client","","💇 "+T("One client","Une cliente"),!!log.client]].filter(Boolean);
}
const todo=()=>plan().find(x=>!x[3]);
let openW=null; // worlds unfolded on the map; null = just the current one
function learnView(){
  const next=ALL.find(x=>!done(x.id)),steps=plan(),now=todo();
  const at=next?next.wi:-1,open=openW||new Set([at,S.ready?-1:0].filter(i=>i>=0&&(i===at||at<0)));
  const ms=microSummary();
  let h=`<div class="hero today">${heroArt()}<span class="herobox" aria-hidden="true">${shopArt(S.name?"Chez "+first():"Salon30",0,now?"open":"offer",140)}${mascot(now?"happy":"wow",86,false,now?"✂️":"💖")}</span><h1>${now?T("Today","Aujourd’hui"):T("Done for today!","C’est fait pour aujourd’hui !")}${S.name?", "+esc(first()):""}</h1>
  ${steps.map(x=>`<button class="todo ${x[3]?"ok":x===now?"now":""}" data-a="${x[0]}" data-v="${x[1]}"><i>${x[3]?"✓":""}</i>${x[2]}</button>`).join("")}
  ${now?`<button class="btn wide" data-a="${now[0]}" data-v="${now[1]}">${S.log.lesson||S.log.review||S.log.client?T("Continue","Continuer"):T("Start","Commencer")}</button>`:`<button class="btn wide" data-a="salon">💇 ${T("Play a full salon day","Jouer une journée au salon")}</button>`}</div>
  <div class="card ready ${S.ready?"ok":""}"><strong>${S.ready?"✅ "+T("Cleared to sign up for PAMT","Prête à t’inscrire au PAMT"):"🔒 "+T("PAMT sign-up","Inscription au PAMT")}</strong>${S.ready?"":`<div class="trail">${[[worldDone(0),T("Briefing","Survol")],[S.boss.pamt,T("Exam","Examen")],[S.ready,T("Confirm","Confirmer")]].map(([ok,n])=>`<span class="${ok?"ok":""}">${n}</span>`).join("")}</div>`}${!S.boss.pamt&&waitMs(0)?`<small>⏳ ${T("Next exam in","Prochain examen dans")} ${hm(waitMs(0))}</small>`:""}</div>`;
  const due=S.salons.filter(followDue),up=upcoming();
  if(up)h+=`<button class="card quest" data-a="tojob" data-v="meet"><b>📅</b>${esc(up.name)} · ${whenText(up)}</button>`;
  const fresh=freshAds();if(fresh.length)h+=`<button class="card quest" data-a="toads"><b>💼</b>${fresh.length} ${T(fresh.length>1?"new job ads":"new job ad",fresh.length>1?"nouvelles offres":"nouvelle offre")} · ${esc(fresh[0].c)}</button>`;
  if(due.length)h+=`<button class="card quest" data-a="tojob"><b>🔁</b>${T("Follow up:","À relancer :")} ${esc(due[0].name)}${due.length>1?` +${due.length-1}`:""}</button>`;
  WORLDS.forEach((w,wi)=>{
    const n=w.lessons.filter(l=>done(l.id)).length;
    h+=`<section style="--w:${w.color}"><h2><button class="world" data-a="world" data-v="${wi}" aria-expanded="${open.has(wi)}">${bannerArt(w.id,w.color)}<span class="ico">${S.boss[w.id]?"🏅":w.icon}</span><b>${t(w.t)}<i class="mini"><i style="width:${n/w.lessons.length*100}%"></i></i></b><em>${n}/${w.lessons.length}</em></button></h2>`;
    if(!open.has(wi)){h+="</section>";return}
    const R=w.lessons.length,H=mapH(R);
    h+=`<div class="path" style="aspect-ratio:360/${H}">${mapArt(w,R,w.lessons.filter(l=>done(l.id)).length,w.lessons.findIndex(l=>next&&l.id===next.id))}`;
    w.lessons.forEach((l,li)=>{
      const st=S.stars[l.id]||0,now=next&&next.id===l.id,[x,y]=mapAt(li);
      h+=`<button class="node ${x<180?"l":"r"} ${st?"done":now?"open now":"open"}" style="left:${x/3.6}%;top:${y/H*100}%" data-a="lesson" data-v="${l.id}"><span class="dot">${l.icon}</span><span class="lbl">${t(l.t)}${st?`<span class="st">${"★".repeat(st)}${"☆".repeat(3-st)}</span>`:now?`<em>${T("Next","Suivante")}</em>`:""}</span></button>`;
    });
    const won=S.boss[w.id],can=examOpen(wi),left=toStudy(wi).length,note=won||can?"":left?`🔁 ${left}`:`⏳ ${hm(waitMs(wi))}`;
    h+=`<button class="node boss ${won?"done":can?"open":"locked"}" style="left:50%;top:${(H-66)/H*100}%" data-a="boss" data-v="${wi}"><span class="dot">${won?"🏅":can?"🎓":"🔒"}</span><span class="lbl">${wi?T("Test out","Passer le test"):T("PAMT exam","Examen PAMT")}</span>${note?`<span class="st">${note}</span>`:""}</button></div></section>`;
  });
  return h+`<button class="card side-track" data-a="tab" data-v="micro"><b>💉</b><span><strong>${T("Microneedling QC","Micro-aiguillage QC")}</strong><small>${T("Optional side track","Module facultatif")}</small></span><em class="micro-badge ${ms.tone}">${ms.checked}/${ms.total}</em></button>`;
}
const LAB_TILES=[["look","🔎","What’s this?","C’est quoi ?"],["foils","🌟","Foils","Papiers"],["elev","📐","Angles","Angles"],["zones","🖌️","Where it goes","Où ça va"],["wheel","🌈","Tone fixer","Reflets"],["lift","🧪","Developer","Révélateur"],["mix","⚖️","Colour scale","Balance"],["head","🧭","Head map","Repères"],["snip","✂️","Centimetres","Centimètres"],["suds","🫧","Shampoo","Shampoing"],["till","💵","Cash change","Monnaie"],["repair","🩹","Fix-it bench","Réparations"],["reset","🧼","Station reset","Poste propre"],["rods","➰","Rods","Bigoudis"],["grain","🪒","Shave","Rasage"],["offer","🕵️","Job offers","Offres d’emploi"],["pay","💵","Pay check","Paie"]];
function practiceView(){
  const n=S.weak.filter(findGame).length, any=ALL.some(x=>done(x.id)), due=dueReviews().length;
  const nudge=due?`<button class="card ready" data-a="review"><div class="row-sb"><strong>🧠 ${due} ${T("review due","à réviser")}</strong><em>→</em></div></button>`:n?`<button class="card ready" data-a="weak"><div class="row-sb"><strong>🩹 ${n} ${T("to sharpen","à revoir")}</strong><em>→</em></div></button>`:"";
  return `${roomView()}
  <div class="till"><strong>💵 ${S.salon.cash}</strong><span>${T("Days","Journées")} ${S.salon.days}</span><span>${T("Best","Record")} ${S.salon.best}</span></div>
  <button class="btn wide" data-a="salon">💇 ${T("Open the salon","Ouvrir le salon")}</button>${bookView3()}${nudge}${shopView()}${plannerFold()}
  <h3>${T("Hands-on","Avec les mains")}</h3><div class="tiles labs">${LAB_TILES.map(([v,i,a,b])=>`<button data-a="lab" data-v="${v}">${LAB_ART[v]?`<span class="pic">${LAB_ART[v]()}</span>`:`<b>${i}</b>`}${T(a,b)}</button>`).join("")}</div>
  <h3>${T("Questions","Questions")}</h3><div class="tiles">
  <button data-a="numbers"><b>🧮</b>${T("Numbers","Chiffres")}</button>${any?`<button data-a="mix"><b>🎲</b>${T("Random 10","10 au hasard")}</button>`:""}${due?`<button data-a="review"><b>🧠</b>${T("Review","Révision")} (${due})</button>`:""}${n?`<button data-a="weak"><b>🩹</b>${T("My mistakes","Mes erreurs")} (${n})</button>`:""}</div>`;
}
/* Handbook: pre-indexed accent-insensitive instant search across learned PAMT + Microneedling cards. */
const SEARCH_INDEX=ALL.map(x=>({x,hay:[plain([x.l.t[0],...x.l.cards.flatMap(c=>[c.h[0],...c.b.map(b=>b[0])])].join(" ")),plain([x.l.t[1],...x.l.cards.flatMap(c=>[c.h[1],...c.b.map(b=>b[1])])].join(" "))],cards:x.l.cards.map(c=>({c,hay:[plain([x.l.t[0],c.h[0],...c.b.map(b=>b[0])].join(" ")),plain([x.l.t[1],c.h[1],...c.b.map(b=>b[1])].join(" "))]}))}));
let bFilter="all";
function bookView(){
  return `<div class="row-sb"><h1>🔎 ${T("Handbook","Aide-mémoire")}</h1><button class="pill" data-a="back" aria-label="${T("Back","Retour")}">←</button></div>
  <input id="find" type="search" autocomplete="off" placeholder="${T("bleach, notice, grey…","décolorant, préavis, blancs…")}" aria-label="${T("Search what you learned","Chercher dans ce que tu as appris")}">
  <div class="filters">${[["all",T("All","Tout")],...WORLDS.map((w,i)=>[String(i),w.icon]),["micro","💉"]].map(([k,l])=>`<button class="pill ${bFilter===k?"on":""}" data-a="bfilter" data-v="${k}">${l}</button>`).join("")}</div>
  <div id="res" aria-live="polite"></div>`;
}
function search(){
  const inp=$("#find");if(!inp)return;
  const li=S.lang==="fr"?1:0,words=plain(inp.value.trim()).split(/\s+/).filter(Boolean),hit=h=>words.every(w=>h.includes(w));
  const out=[],inF=x=>bFilter==="all"||String(x.wi)===bFilter;
  for(const {x,cards} of SEARCH_INDEX)if(inF(x)&&done(x.id))for(const cc of cards)if(hit(cc.hay[li]))out.push({icon:x.l.icon,title:t(x.l.t),card:cc.c,a:"lesson",id:x.id});
  if(bFilter==="all"||bFilter==="micro")for(const m of microSearchCards())if(hit(plain([m.title,t(m.card.h),...m.card.b.map(t)].join(" "))))out.push({...m,a:"mlesson"});
  const more=words.length?SEARCH_INDEX.filter(({x,hay})=>inF(x)&&!done(x.id)&&hit(hay[li])).slice(0,4):[];
  // browsing folds each lesson; searching shows the matching cards at once
  const facts=c=>`<strong>${c.icon} ${t(c.h)}</strong>${c.b.map(b=>`<p>${t(b)}</p>`).join("")}`,first=out.filter((r,i)=>out.findIndex(o=>o.id===r.id)===i);
  $("#res").innerHTML=((words.length?out.slice(0,40).map(r=>`<div class="card"><small>${r.icon} ${r.title}</small>${facts(r.card)}</div>`)
    :first.map(r=>`<details class="card"><summary>${r.icon} ${r.title}</summary>${out.filter(o=>o.id===r.id).map(o=>`<div class="fact">${facts(o.card)}</div>`).join("")}${r.a==="lesson"?srcFold(r.id):""}<button class="btn small ghost" data-a="${r.a}" data-v="${r.id}">${T("Practise","Pratiquer")}</button></details>`)).join("")
    ||`<p class="muted">${words.length||bFilter!=="all"?T("Nothing learned on that yet.","Rien d’appris là-dessus encore."):T("Finish a lesson and its key points land here.","Termine une leçon : ses points clés arrivent ici.")}</p>`)
    +(more.length?`<h3>${T("In lessons to come","Dans les leçons à venir")}</h3>${more.map(({x})=>`<button class="card quest" data-a="lesson" data-v="${x.id}"><b>${x.l.icon}</b>${title(x.id)}</button>`).join("")}`:"");
}
function saveField(k,v){const [a,i,f]=k.split(".");if(k==="name"||k==="link")S[k]=v;else if(f)S.cv[a][i][f]=v;else S.cv[a]=v;save()}
document.addEventListener("input",e=>{
  if(e.target.id==="find")search();
  if(e.target.dataset.cv){saveField(e.target.dataset.cv,e.target.value);const d=$("#docPrev");if(d)d.innerHTML=docSvg(DOCS[jobOpen]())} // the app may be closed before the field loses focus
  if(e.target.dataset.zoom){BA.z[e.target.dataset.zoom]=+e.target.value;drawBA()}
  if(e.target.dataset.note){const s=S.salons.find(x=>x.id===+e.target.dataset.note);if(s){s.note=e.target.value;save()}}
  if(e.target.form?.id==="addSalon")draft[e.target.name]=e.target.value;
  if(e.target.id==="mdrng"){microState().depth=+e.target.value;save();render()}
});
// long sections stay folded; the set remembers what she opened across re-renders
const opened=new Set();
const fold=(id,title,body,cls="fold")=>`<details class="${cls}" data-fold="${id}" ${opened.has(id)?"open":""}><summary>${title}</summary>${body}</details>`;
document.addEventListener("toggle",e=>{const k=e.target.dataset?.fold;if(k)e.target.open?opened.add(k):opened.delete(k)},true);
// the 10 competencies of the professional standard, in its order; COVERS links each to its lessons
const SKILLS=[["🤝",["Work with people","Interagir au travail"]],["💬",["Advise clients","Conseiller la clientèle"]],["🧴",["Shampoo & treatments","Shampoing et soins"]],["✂️",["Cut","Couper"]],["💨",["Style","Coiffer"]],["➰",["Change texture","Modifier la texture"]],["🎨",["Change colour","Modifier la couleur"]],["📒",["Admin tasks","Tâches administratives"]],["🧔",["Beard & shave","Barbe et rasage"]],["📊",["Management","Gestion"]]];
const SKILL_IDS=SKILLS.map((_,i)=>[...new Set(Object.keys(COVERS).filter(k=>k.startsWith((i+1)+".")).flatMap(k=>COVERS[k].split(" ")))]);
// done = 40%, then 20% more for each review she passes in a row
const mastery=id=>done(id)?40+20*(S.review[id]?.step||0):0;
function skill(n){
  const ids=SKILL_IDS[n-1];
  return[Math.round(ids.reduce((a,id)=>a+mastery(id),0)/ids.length),ids.reduce((m,id)=>mastery(id)<mastery(m)?id:m)];
}
// the last seven days, today at the end
const weekView=()=>{const set=new Set(S.days);return `<div class="card week">${[6,5,4,3,2,1,0].map(n=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()-n);const ok=set.has(dayKey(d));return `<span class="${ok?"ok":""} ${n?"":"is"}"><i>${ok?"🔥":""}</i>${d.toLocaleDateString(S.lang==="fr"?"fr-CA":"en-CA",{weekday:"short"}).replace(".","")}</span>`}).join("")}</div>`};
function meView(){
  const skips=Object.values(S.exam).reduce((a,e)=>a+(e.skips||0),0), n=ALL.filter(x=>done(x.id)).length, stars=Object.values(S.stars).reduce((a,b)=>a+b,0);
  const badges=[...WORLDS.map(w=>[w.icon,t(w.t),!!S.boss[w.id]]),["🔥",T("7-day streak","7 jours de suite"),streak()>=7],["⭐",T("30 stars","30 étoiles"),stars>=30],["💌",T("Reached out","Premier contact"),!!S.quests[7]],["🎉",T("Hired!","Embauchée !"),!!S.quests[11]],["⏱️",T("100+ PAMT h","100+ h PAMT"),(S.pamtHours||0)>=100],["💉",T("Needling ready","Micro-aiguillage"),microSummary().lessons===MICRO_LESSONS.length]];
  const missions=ALL.filter(x=>done(x.id));
  const curR=rank(),nextR=RANKS.find(r=>r[0]>S.xp);
  const rankPct=nextR?Math.round((S.xp-curR[0])/(nextR[0]-curR[0])*100):100;
  const hrs=S.pamtHours||0,kb=((lastSaveBytes||JSON.stringify(S).length)/1024).toFixed(1);
  return `<div class="hero">${mascot("happy",92,true)}<div style="flex:1;min-width:0"><h1>${t([curR[1],curR[2]])}</h1><p>${n}/${ALL.length} ${T("lessons","leçons")} · ${stars} ⭐${skips?` · 🔓 ${T("Exam lock skipped","Blocage d’examen levé")} : ${skips}`:""}</p><i class="mini"><i style="width:${rankPct}%"></i></i>${nextR?`<small class="muted">${nextR[0]-S.xp} XP → ${t([nextR[1],nextR[2]])}</small>`:`<small class="muted">👑 ${T("Max rank!","Rang maximal !")}</small>`}</div></div>
  ${weekView()}
  <h3>${T("Badges","Badges")}</h3><div class="badges">${badges.map(([i,l,ok])=>`<div class="${ok?"ok":""}"><b>${i}</b>${l}</div>`).join("")}</div>
  ${bookletFold()}
  ${fold("skills",T("PAMT skills","Compétences du PAMT"),`<p class="muted">${T("Bars fill up when you still know it at review time.","Les barres montent quand tu t’en souviens en révision.")}</p>
  ${SKILLS.map((k,i)=>{const [pct,low]=skill(i+1);return `<button class="card skill" data-a="lesson" data-v="${low}" aria-label="${t(k[1])}, ${pct} %"><b>${k[0]}</b><span>${t(k[1])}${i>7?` <small>${T("optional","facultative")}</small>`:""}<i class="mini"><i style="width:${pct}%"></i></i></span><em>${pct}%</em></button>`}).join("")}`)}
  ${fold("missions",`${T("Hands-on missions","Missions pratiques")} ${missions.filter(x=>S.missions[x.id]).length}/${missions.length}`,
    missions.length?missions.map(x=>`<button class="card quest ${S.missions[x.id]?"ok":""}" data-a="mission" data-v="${x.id}" aria-pressed="${!!S.missions[x.id]}"><b>${S.missions[x.id]?"✅":x.l.icon}</b>${t(x.l.mission)}</button>`).join(""):`<p class="muted">${T("Finish a lesson to unlock one.","Termine une leçon pour en débloquer.")}</p>`)}
  ${fold("profile",T("Profile","Profil"),`<form id="profile" class="card"><input name="n" maxlength="60" value="${esc(S.name)}" placeholder="${T("First name","Prénom")}" aria-label="${T("First name","Prénom")}"><input name="l" maxlength="220" value="${esc(S.link)}" placeholder="${T("Portfolio link","Lien portfolio")}" aria-label="${T("Portfolio link","Lien portfolio")}"><button class="btn small">${T("Save","Enregistrer")}</button></form>`)}
  <h3>${T("Settings","Réglages")}</h3><div class="set"><button class="btn ghost small" data-a="lang">💬 ${S.lang==="fr"?"English":"Français"}</button><button class="btn ghost small" data-a="sound" aria-pressed="${S.sound}">${S.sound?"🔊":"🔇"} ${T("Sound","Son")}</button></div>
  ${fold("ai","🤖 "+T("AI helper","Aide IA"),aiCard())}
  ${fold("backup",T("Backup","Sauvegarde"),`<div class="card"><p class="muted" style="margin:0 0 8px">💾 ${T("Local storage","Stockage local")} : ${kb} KB</p><textarea id="bk" rows="3" aria-label="${T("Backup","Sauvegarde")}" placeholder="${T("Paste a backup here to restore","Colle une sauvegarde ici")}"></textarea><div class="row-gap"><button class="btn small" data-a="export">${T("Copy","Copier")}</button><button class="btn small ghost" data-a="dlbk">↓ .json</button><label class="btn small ghost" style="cursor:pointer">↑ .json<input id="bkfile" type="file" accept=".json,application/json" hidden></label><button class="btn small ghost" data-a="import">${T("Restore","Restaurer")}</button><button class="btn small ghost" data-a="share">${T("Share summary","Partager résumé")}</button></div></div>`)}`;
}

/* ---------- lesson player ---------- */
const gameId=(x,i)=>x.id+":"+i;
function findGame(id){const [lesson,i]=id.split(":");return lesson==="iv"?INTERVIEW[i]:LESSON_MAP[lesson]?.l.games[i]}
const quizzable=list=>list.flatMap(x=>x.l.games.map((g,i)=>({g,id:gameId(x,i)})));
// One question per concept, always the variant she has not seen, or saw longest ago.
const lastSeen=list=>list.sort((a,b)=>(S.seen[a.id]||0)-(S.seen[b.id]||0));
const drawExam=wi=>shuffle(WORLDS[wi].lessons.flatMap(l=>EXAM[l.id].map((vs,c)=>lastSeen(shuffle(vs.map((x,v)=>({x,id:`${l.id}:${c}:${v}`,lesson:l.id}))))[0]))).map(s=>typeof s.x==="function"?{...s,x:s.x()}:s);
function start(kind,steps,extra={}){
  run={kind,steps,i:0,mistakes:0,combo:0,xp:0,total:steps.length,cards:Math.max(0,steps.findIndex(x=>!x.card)-1),open:new Set(),far:0,...extra};
  play(true);$("#play").innerHTML="";
  step();
}
function play(on){
  document.querySelectorAll(".cf").forEach(e=>e.remove()); // no confetti left over on the next screen
  $("#play").hidden=!on;document.body.classList.toggle("playing",on);
  for(const id of ["top","view","nav"])$("#"+id).inert=on;
}
function startLesson(id){
  const x=LESSON_MAP[id];if(!x)return;
  start("lesson",[...x.l.cards.map(c=>({card:c})),...lastSeen(quizzable([x])).slice(0,x.l.ask),...handsStep(id)],{x});
}
function quit(){
  const r=run;run=null;
  if(r?.kind==="boss"&&!r.over)tab="learn";
  if(!S.hi){S.hi=true;save()}
  play(false);render();if(!r)return;
  slide($view,0,18);
  if(r.kind==="lesson"&&r.over&&tab==="learn")$(".node.now")?.scrollIntoView({block:"center",behavior:still()?"auto":"smooth"}); // the ribbon moved on: show where to
  if(stale)location.reload();
}
function openExam(wi){start("lobby",[{lobby:wi}])}
// The attempt is recorded as failed up front, so closing the app or going back can never reroll the questions.
// shortcut: local data and the phone clock can be edited to skip the wait, use a server if that ever matters.
function startReview(){
  const due=dueReviews().slice(0,5).map(id=>LESSON_MAP[id]).filter(Boolean);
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
// Bouclette asks: a question that opens the screen goes in her speech bubble
function asks(){
  const q=$("#stage>.q:first-child");if(!q)return;
  const d=document.createElement("div");d.className="asks";d.innerHTML=mascot("calm",70,true);q.before(d);d.append(q);
}
function progress(n){
  run.far=Math.max(run.far,n/run.steps.length*100);$(".phead .bar i").style.width=run.far+"%";
  $(".phead span").textContent=run.kind!=="boss"&&run.combo>1?"⚡"+run.combo:`${Math.min(run.i+1,run.steps.length)}/${run.steps.length}`;
}
function step(dir=1){
  const s=run.steps[run.i];if(!s)return finish();
  if(s.id)S.seen[s.id]=Date.now();
  // the header stays, so the bar glides instead of jumping
  if(!$(".phead"))$("#play").innerHTML=`<div class="phead"><button data-a="quit" aria-label="${T("Close","Fermer")}">✕</button><div class="bar"><i style="width:0"></i></div><span></span></div><div id="stage"></div><div id="foot"></div>`;
  $("#stage").outerHTML=`<div id="stage" class="${s.card||s.g?.type==="tf"?"mid":""} ${dir<0?"rev":""}" tabindex="-1"></div>`;
  $("#foot").outerHTML='<div id="foot" aria-live="polite"></div>';
  progress(run.i);sync();
  $("#play").scrollTop=0;
  if(s.after&&!s.after.served)return next();
  if(s.card)showCard(s.card);else if(s.hello)hello();else if(s.play)s.play();else if(s.after)HANDS.reset({blade:s.after.key==="shave"});else if(s.pledge)showPledge();else if(s.lobby!==undefined)showLobby(s.lobby);else if(s.bypass!==undefined)showBypass(s.bypass);else if(s.x)showExam(s);else GAMES[s.g.type](s.g);
  asks();
  $("#stage").focus({preventScroll:true});
}
function next(){run.i++;step()}
const studyList=ids=>ids.map(id=>`<button class="card quest" data-a="lesson" data-v="${id}"><b>🔁</b>${title(id)}</button>`).join("");
function showLobby(wi){
  const won=S.boss[WORLDS[wi].id],n=WORLDS[wi].lessons.reduce((a,l)=>a+EXAM[l.id].length,0),ids=toStudy(wi),wait=waitMs(wi);
  $("#stage").innerHTML=`<div class="lcard"><div class="icon">${won?"🏅":"🎓"}</div><h2>${wi?t(WORLDS[wi].t):T("PAMT exam","Examen PAMT")}</h2>${won?`<p>${T("Passed!","Réussi !")}</p>`:`<ul class="rules">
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
// drag a card aside: left is the first choice, right the second; a quick flick counts too
function swipe(el,names,cb){
  let x0=null,dx=0,at=0;el.style.touchAction="pan-y";
  const say=()=>{const d=Math.abs(dx)>24?dx>0?1:0:-1;el.classList.toggle("to0",d===0);el.classList.toggle("to1",d===1);el.dataset.say=names[d]||""};
  el.onpointerdown=e=>{if(!e.isPrimary)return;x0=e.clientX;dx=0;at=e.timeStamp;el.setPointerCapture(e.pointerId);el.style.transition="none"};
  el.onpointermove=e=>{if(x0===null)return;dx=e.clientX-x0;el.style.transform=`translateX(${dx}px) rotate(${dx/22}deg)`;say()};
  el.onpointerup=el.onpointercancel=e=>{
    if(x0===null)return;x0=null;const d=dx,quick=Math.abs(d)/Math.max(1,e.timeStamp-at)>.5;
    dx=0;say();el.style.transition="";el.style.transform="";
    if(e.type==="pointerup"&&(Math.abs(d)>80||quick&&Math.abs(d)>30))cb(d>0?1:0);
  };
}
function showCard(card){
  const id=ALL.find(x=>x.l.cards.includes(card))?.id,gap=GUESS[id+":"+(id?LESSON_MAP[id].l.cards.indexOf(card):"")],hole=gap&&!run.open.has(card)&&card.b.find(b=>b[0].includes(gap[0][0])&&b[1].includes(gap[0][1]));
  $("#stage").innerHTML=`<div class="lcard learn">${mascot("happy",72,true)}${card.art?`<div class="art">${card.art()}</div>`:`<div class="icon">${card.icon}</div>`}<h2>${t(card.h)}</h2>${card.b.map(b=>`<p>${b===hole?t(b).replace(t(gap[0]),()=>`<b class="gap">?</b>`):t(b)}</p>`).join("")}</div>${hole?`<div class="chips">${shuffle([0,1,2]).map(i=>`<button data-g="${i}">${t(gap[i])}</button>`).join("")}</div>`:""}`;
  footer(`<button class="btn wide" id="go" ${hole?"disabled":""}>${hole?T("Fill the gap","Complète"):T("Got it","Compris")}</button>`);
  $("#go").onclick=()=>{beep("tap");next()};
  // she can go straight to the questions, except on the first PAMT briefing: that one must be read
  if(run.kind==="lesson"&&(run.x.wi||done(run.x.id))&&run.i===0){$("#foot").insertAdjacentHTML("beforeend",`<button class="link" id="quiz">${T("I know this: quiz me","Je connais ça : questions")}</button>`);$("#quiz").onclick=()=>{run.i=run.steps.findIndex(s=>!s.card);step()}}
  // guess first: a wrong guess costs nothing, the first right one earns a little
  let first=true;
  if(hole)$("#stage").querySelectorAll("[data-g]").forEach(b=>b.onclick=e=>{
    e.stopPropagation();
    if(+b.dataset.g){first=false;beep("bad");b.disabled=true;b.classList.add("shake");return}
    $(".gap").textContent=t(gap[0]);$(".gap").classList.add("full");$(".chips").remove();run.open.add(card);beep("good");if(first){run.xp+=4;S.xp+=4}
    $(".learn .mascot").outerHTML=mascot(first?"wow":"happy",72,true);$("#go").disabled=false;$("#go").textContent=T("Got it","Compris");$("#go").focus({preventScroll:true});
  });
  $("#stage").onclick=()=>$("#go").click(); // the whole card is the button, not just the bottom bar
}
// Every game ends here. A miss is re-queued so she sees it again before finishing.
function answer(ok,why){
  const s=run.steps[run.i];
  if(ok){run.combo++;const gain=10+Math.min(run.combo,5)*2;run.xp+=gain;S.xp+=gain;beep("good");
    if(s.id&&run.kind==="weak")S.weak=S.weak.filter(x=>x!==s.id);
  }else{run.combo=0;run.mistakes++;beep("bad");run.missed?.add(s.lesson);
    if(s.id&&!S.weak.includes(s.id))S.weak.push(s.id);
    if(s.c&&s.g)s.c.slips++; // salon: craft slips cost stars
    if(run.kind!=="salon"&&!s.retry)run.steps.push({...s,retry:true});
  }
  save();
  const about=!ok&&ALL.find(x=>x.id===(s.id?.split(":")[0]||(run.kind==="lesson"&&run.x.id))),keys=about?about.l.cards.map(c=>`<strong>${t(c.h)}</strong>${c.b.map(b=>`<p>${t(b)}</p>`).join("")}`).join(""):"";
  const st=$("#stage");st.style.minHeight=st.offsetHeight+"px";st.classList.add("answered");progress(run.i+1);
  const kit=st.querySelector(".asks .mascot"),seen=kit?.getClientRects().length;if(kit)kit.outerHTML=mascot(ok?"wow":"sad",70,true);
  footer(`<div class="fb ${ok?"good":"bad"}">${seen?"":mascot(ok?"wow":"sad",56)}<div><strong>${ok?T("Yes!","Oui !"):T("Not quite","Pas tout à fait")}</strong><span>${why?t(why):""}</span></div></div>${keys?`<div class="keys" hidden>${keys}</div>`:""}<button class="btn wide" id="go">${T("Continue","Continuer")}</button>${keys?`<button class="link" id="why">${T("Show me the lesson","Montre-moi la leçon")}</button>`:""}`);
  $("#go").onclick=()=>next();
  if(!s.play){const last=st.querySelector(".opt.right")||st.lastElementChild,over=last.getBoundingClientRect().bottom+12-$("#foot").getBoundingClientRect().top;if(over>0)$("#play").scrollBy({top:over,behavior:still()?"auto":"smooth"})}
  if(keys)$("#why").onclick=e=>{$(".keys").hidden=false;e.currentTarget.remove()};
}
function choices(prompt,options,why,deck){
  $("#stage").innerHTML=prompt+`<div class="opts">${options.map((o,i)=>`<button class="opt" data-i="${i}">${o.label}</button>`).join("")}</div>`;
  $("#stage").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
    if($("#stage").classList.contains("answered"))return;
    $("#stage").querySelectorAll(".opt").forEach(x=>{x.disabled=true;if(options[x.dataset.i].ok)x.classList.add("right")});
    const ok=options[b.dataset.i].ok;if(!ok)b.classList.add("wrong");answer(ok,why);
  });
  // true or false: throw the card right for true, left for false
  if(deck){$("#stage .opts").classList.add("tf");const c=$("#stage .lcard");c.classList.add("toss");swipe(c,[T("False","Faux"),T("True","Vrai")],s=>$(`#stage .opt[data-i="${s?0:1}"]`).click())}
}
const opts=a=>shuffle(a.map((v,i)=>({label:t(v),ok:i===0})));
const GAMES={
  mc:g=>choices(`<h2 class="q">${t(g.q)}</h2>`,opts(g.a),g.why),
  client:g=>choices(`<div class="client">${run.steps[run.i].c?person(run.steps[run.i].c.s.after(run.steps[run.i].c.k),"happy",96):extra()}<p>${t(g.q)}</p></div><h3>${T("You say…","Tu réponds…")}</h3>`,opts(g.a),g.why),
  tf:g=>choices(`<div class="lcard"><div class="icon">🤔</div><h2>${t(g.q)}</h2></div>`,[{label:"👍 "+T("True","Vrai"),ok:g.v},{label:"👎 "+T("False","Faux"),ok:!g.v}],g.why,1),
  order:g=>{
    let pool=shuffle(g.items.map((v,i)=>i));if(pool.every((v,i)=>v===i))pool.reverse();
    const picked=[];let slip=false;
    $("#stage").innerHTML=`<h2 class="q">${t(g.q)}</h2><p class="muted">${T("Tap in order","Touche dans l’ordre")}</p><div class="opts">${pool.map(i=>`<button class="opt" data-i="${i}">${t(g.items[i])}</button>`).join("")}</div>`;
    $("#stage").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
      const i=+b.dataset.i;
      if(i!==picked.length){slip=true;b.classList.add("shake");beep("bad");setTimeout(()=>b.classList.remove("shake"),400);return}
      picked.push(i);b.disabled=true;b.classList.add("right");b.insertAdjacentHTML("afterbegin",`<i class="nth">${i+1}</i>`);beep("tap");
      if(picked.length<g.items.length)return;
      const all=[...$("#stage").querySelectorAll(".opt")],was=all.map(x=>x.getBoundingClientRect().top);
      all.sort((x,y)=>x.dataset.i-y.dataset.i).forEach(x=>x.parentNode.append(x));
      if(!still())pool.forEach((n,k)=>{const x=all[n];x.animate([{transform:`translateY(${was[k]-x.getBoundingClientRect().top}px)`},{}],{duration:320,easing:"ease-out"})});
      answer(!slip,g.why);
    });
  },
  match:g=>{
    const col=side=>shuffle(g.pairs.map((p,i)=>i)).map(i=>`<button class="opt" data-s="${side}" data-i="${i}">${t(g.pairs[i][side])}</button>`).join("");
    let sel=null,left=g.pairs.length,slip=false;
    $("#stage").innerHTML=`<h2 class="q">${t(g.q)}</h2><div class="match"><div>${col(0)}</div><div>${col(1)}</div></div>`;
    $("#stage").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
      if(!sel||sel.dataset.s===b.dataset.s){sel?.classList.remove("sel");sel=b;b.classList.add("sel");beep("tap");return}
      if(sel.dataset.i===b.dataset.i){[sel,b].forEach(x=>{x.classList.remove("sel");x.classList.add("right");x.disabled=true});beep("tap");if(--left===0)answer(!slip,g.why)}
      else{slip=true;beep("bad");[sel,b].forEach(x=>{x.classList.add("shake");setTimeout(()=>x.classList.remove("shake"),400)});sel.classList.remove("sel")}
      sel=null;
    });
  },
  // one card at a time: throw it, or tap its box
  sort:g=>{
    const deck=shuffle(g.items.map((_,i)=>i));let slip=false;
    $("#stage").innerHTML=`<h2 class="q">${t(g.q)}</h2><div class="deck"></div><div class="bins">${g.bins.map((n,i)=>`<button class="bin" data-b="${i}"><b>${g.bins.length===2?["← ",""][i]:""}${t(n)}${g.bins.length===2?[""," →"][i]:""}</b></button>`).join("")}</div>`;
    const put=b=>{
      if(!deck.length)return;const item=g.items[deck[0]],el=$(".deck .opt");
      if(item[1]!==b){slip=true;beep("bad");el.classList.remove("shake");void el.offsetWidth;el.classList.add("shake");return}
      $(`.bin[data-b="${b}"]`).insertAdjacentHTML("beforeend",`<span>${t(item[0])}</span>`);deck.shift();beep("good");
      const gone=document.createElement("div");gone.className="gone";gone.innerHTML=el.innerHTML;top();
      if(!still()){$(".deck").append(gone);gone.animate([{},{transform:`translate(${g.bins.length===2?(b?60:-60):0}%,110%) scale(.3)`,opacity:0}],{duration:260,easing:"ease-in"}).onfinish=()=>gone.remove()}
      if(!deck.length)answer(!slip,null);
    };
    const top=()=>{$(".deck").innerHTML=deck.length?`<i></i><div class="opt toss" data-i="${deck[0]}">${t(g.items[deck[0]][0])}</div><em>${deck.length}</em>`:"";if(deck.length&&g.bins.length===2)swipe($(".deck .opt"),g.bins.map(t),put)};
    top();$("#stage").querySelectorAll(".bin").forEach(b=>b.onclick=()=>put(+b.dataset.b));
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
  lab:g=>GEN[g.lab]?GAMES.mc(GEN[g.lab]()):(HANDS[g.lab]||LABS[g.lab])(g.arg)
};

/* ---------- labs ---------- */
const LEVEL_HEX=["#0d0a09","#1b120e","#2d1c13","#43291a","#5c3820","#7a4a26","#9c6631","#bd8a45","#d8ae66","#ecd093","#f7e8bd"];
// degrees of elevation -> the cut it builds
const CUTS={0:["One-length bob","Carré longueur égale"],45:["Graduated bob (weight stacked low)","Carré gradué (poids en bas)"],90:["Even layers all over","Dégradé uniforme"],180:["Long layers, length kept","Longues couches, longueur gardée"]};
// [fine versions, red flags, the rule]
const OFFER=[
  [[["28 h a week","28 h par semaine"],["35 h a week","35 h par semaine"],["24 h a week","24 h par semaine"]],[["12 h a week","12 h par semaine"],["16 h a week","16 h par semaine"]],["PAMT asks for at least 21 h of its tasks a week.","Le PAMT exige au moins 21 h de ses tâches par semaine."]],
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
  wheel(arg){
    const colors=[["Red","Rouge","#ef4444"],["Orange","Orange","#f97316"],["Yellow","Jaune","#facc15"],["Green","Vert","#22c55e"],["Blue","Bleu","#3b82f6"],["Violet","Violet","#8b5cf6"]];
    const bad=arg??any([0,1,2,3]),good=(bad+3)%6;
    const seg=i=>{const a=(i*60-120)*Math.PI/180,b=(i*60-60)*Math.PI/180;return `M0 0L${100*Math.cos(a)} ${100*Math.sin(a)}A100 100 0 0 1 ${100*Math.cos(b)} ${100*Math.sin(b)}Z`};
    $("#stage").innerHTML=`<h2 class="q">${T("Her hair pulls too","Ses cheveux tirent trop vers le")} <span style="color:${colors[bad][2]}">${t(colors[bad]).toLowerCase()}</span>. ${T("Which tone cancels it?","Quel reflet l’annule ?")}</h2>
    <svg class="wheel" viewBox="-105 -105 210 210">${colors.map((c,i)=>{const a=(i*60-90)*Math.PI/180;return `<g data-i="${i}" role="button" tabindex="0" aria-label="${t(c)}"><path d="${seg(i)}" fill="${c[2]}"/><text x="${66*Math.cos(a)}" y="${66*Math.sin(a)+4}" text-anchor="middle">${t(c)}</text></g>`}).join("")}</svg>`;
    let over=false;
    $("#stage").querySelectorAll("g[data-i]").forEach(el=>el.onclick=el.onkeydown=e=>{
      if(over||(e.type==="keydown"&&e.key!=="Enter"&&e.key!==" "))return;over=true;
      el.classList.add(+el.dataset.i===good?"yes":"no");answer(+el.dataset.i===good,[`${colors[good][0]} cancels ${colors[bad][0].toLowerCase()} (opposites).`,`Le ${colors[good][1].toLowerCase()} annule le ${colors[bad][1].toLowerCase()} (opposés).`]);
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
    touchDay("lesson");
    // a missed exam topic is cleared by doing its lesson properly, not by clicking through
    for(const e of Object.values(S.exam))if(e.redo.includes(x.id)){
      if(mistakes<=1)e.redo=e.redo.filter(id=>id!==x.id);
      else cta=`<p class="card">🔁 ${T("Exam topic: redo it with 1 mistake at most.","Sujet d’examen : refais-la avec 1 erreur au plus.")}</p>`;
    }
    extra=`<div class="stars">${"★".repeat(stars)}${"☆".repeat(3-stars)}</div><div class="card mission"><strong>🖐️ ${T("Hands-on mission","Mission pratique")}</strong><p>${t(x.l.mission)}</p><small>${T("Tick it off in “Me” when done.","Coche-la dans « Moi » une fois faite.")}</small></div>${srcFold(x.id)}`;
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
    touchDay("review");
    head=T("Review done!","Révision terminée !");
    extra=run.missed.size?`<h3>${T("Worth another look","À revoir")}</h3>${studyList([...run.missed])}`:"";
  }else if(kind==="salon"){
    const cash=run.cs.reduce((a,c)=>a+c.pay,0),off=run.cs.filter(c=>c.stars<3);win=run.cs.some(c=>c.stars>1);
    S.salon.cash+=cash;if(run.cs.length>1){S.salon.days++;S.salon.best=Math.max(S.salon.best,cash)}
    touchDay("client");
    head=run.cs.length>1?T("Closing time!","On ferme !"):T("Client done!","Cliente terminée !");
    const learn=[...new Set(off.flatMap(c=>c.s.teach.slice(0,2)))].slice(0,3);
    extra=`<p class="cash">💵 +${cash}</p>${run.cs.map(c=>`<div class="card salon"><span>${c.s.icon}</span><div><strong>${c.name}</strong><small>${t(c.risk?c.risk.why:c.s.name)}</small></div><b class="st">${"★".repeat(c.stars)}${"☆".repeat(3-c.stars)}</b></div>`).join("")}${learn.length?`<h3>${T("Worth another look","À revoir")}</h3>${studyList(learn)}`:""}`;
  }else if(kind==="micro"){
    microState().done[run.ml.id]=true;save();
    head=T("Side lesson done!","Leçon bonus réussie !");
    extra=`<div class="card"><strong>${run.ml.icon} ${t(run.ml.t)}</strong><p class="muted" style="margin:4px 0 0">${T("Added to your Handbook (🔎) and Microneedling tracker.","Ajoutée à ton Aide-mémoire (🔎) et au suivi micro-aiguillage.")}</p></div>`;
  }else head=T("Practice done!","Pratique terminée !");
  run.over=true;touchDay(run.kind==="boss"&&"lesson");
  const now=todo(); // carry straight on with today's plan
  if(!cta&&now&&["lesson","review"].includes(kind)||!cta&&kind==="salon"&&run.cs.length===1&&now)cta=`<button class="btn wide" data-a="${now[0]}" data-v="${now[1]}">${T("Next:","Ensuite :")} ${now[2]}</button>`;
  if(!cta&&run.again)cta=`<button class="btn wide" data-a="${run.again[0]}" data-v="${run.again[1]||""}">🔁 ${T("Play again","Rejouer")}</button>`;
  if(win){beep("win");confetti()}
  $("#play").innerHTML=`<div class="end">${mascot(win?"wow":"sad",150,false,win?"🏆":"")}<h1>${head}</h1><p>${run.xp?`+${run.xp} XP · `:""}🔥 ${streak()}</p>${extra}${cta}<button class="btn wide ${cta?"ghost":""}" data-a="quit">${cta?T("Home","Accueil"):T("Continue","Continuer")}</button></div>`;
}
// first launch: language, name, go
function hello(){
  $("#stage").classList.add("mid");$("#stage").innerHTML=`<div class="after">${mascot("wow",230,false,"✂️")}<h1>Salon30</h1><p class="muted">${T("I’m Bouclette. Let’s get you hired!","Moi, c’est Bouclette. On te fait embaucher !")}</p>
  <div class="lang">${[["en","English"],["fr","Français"]].map(([k,n])=>`<button class="opt ${S.lang===k?"sel":""}" data-l="${k}" aria-pressed="${S.lang===k}">${n}</button>`).join("")}</div><input id="who" maxlength="60" autocomplete="given-name" value="${esc(S.name)}" placeholder="${T("Your first name","Ton prénom")}" aria-label="${T("Your first name","Ton prénom")}"></div>`;
  footer(`<button class="btn wide" id="go">${T("Let’s go","C’est parti")}</button>`);
  const keep=()=>{S.name=$("#who").value.trim()};
  $("#stage").querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{keep();S.lang=b.dataset.l;document.documentElement.lang=S.lang;hello()});
  $("#go").onclick=()=>{keep();S.hi=true;save();quit()};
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
  $("#go").onclick=()=>{S.ready=true;touchDay();beep("win");confetti(80);tab="job";quit()};
}

/* ---------- events ---------- */
function openExt(u){const b=window.Capacitor?.Plugins?.Browser;if(b)b.open({url:u});else window.open(u,"_blank","noopener")}
async function copy(text){try{await navigator.clipboard.writeText(text);toast(T("Copied!","Copié !"))}catch(e){toast(T("Select the text and copy it","Sélectionne le texte et copie-le"))}}
const ACT={...JOB_ACT,
  tab:v=>{if(!side())from=tab;if(v===tab)scrollTo({top:0,behavior:still()?"auto":"smooth"});tab=v},
  tojob:v=>{tab="job";jobTab=v||"plan";jobOpen="";sel=S.salons.find(followDue)?.id||sel;scrollTo(0,0)},
  toads:()=>{tab="job";jobTab="find";jobOpen="";JOB_ACT.fkind("ads")},
  world:v=>{openW=openW||new Set([...document.querySelectorAll(".world[aria-expanded=true]")].map(b=>+b.dataset.v));openW.has(+v)?openW.delete(+v):openW.add(+v)},
  salon:()=>startSalon(3),seat:v=>seatOne(+v),
  client:()=>startSalon(1),
  buy:v=>{const d=DECOR[v];if(S.salon.items.includes(+v)||S.salon.cash<d[0])return;S.salon.cash-=d[0];S.salon.items.push(+v);save();beep("win");confetti(30)},
  lang:()=>{S.lang=S.lang==="fr"?"en":"fr";save()},
  sound:()=>{S.sound=!S.sound;save()},
  lesson:startLesson,
  boss:v=>openExam(+v),
  pledge,
  review:startReview,
  numbers:()=>start("mix",shuffle(Object.keys(GEN)).slice(0,8).map(k=>({g:{type:"lab",lab:k}})),{again:["numbers"]}),
  weak:()=>start("weak",shuffle(S.weak.filter(findGame)).slice(0,10).map(id=>({id,g:findGame(id)}))),
  mix:()=>start("mix",lastSeen(shuffle(quizzable(ALL.filter(x=>done(x.id))))).slice(0,10),{again:["mix"]}),
  lab:v=>start("mix",[1,2,3,4,5].map(()=>({g:{type:"lab",lab:v}})),{again:["lab",v]}),
  quit:leaveRun,back:goBack,
  quest:v=>{if(!S.ready&&NEEDS_READY.includes(+v))return;S.quests[v]=!S.quests[v];if(S.quests[v]){beep("win");confetti(20);touchDay()}save()},
  mission:v=>{S.missions[v]=!S.missions[v];if(S.missions[v]){beep("win");confetti(20);touchDay()}save()},
  del:async v=>{if(await ask(T("Remove this salon?","Retirer ce salon ?"),T("Remove","Retirer"),T("Keep it","Garder"))){S.salons=S.salons.filter(s=>s.id!==+v);save();render()}},
  copy:v=>copy($("#"+v).textContent),
  bfilter:v=>{bFilter=v},
  mtab:v=>{microTab=v;scrollTo(0,0)},
  mset:v=>{const [k,val]=v.split(":");microState()[k]=val;save();beep("tap")},
  mtog:v=>{const m=microState();m[v]=!m[v];save();beep("tap")},
  mchk:v=>{const m=microState();m.checks[v]=!m.checks[v];save();beep(m.checks[v]?"good":"tap")},
  mdepth:v=>{microState().depth=+v;save();beep("tap")},
  mlesson:startMicroLesson,
  mquiz:startMicroQuiz,
  share:()=>{const n=ALL.filter(x=>done(x.id)).length,stars=Object.values(S.stars).reduce((a,b)=>a+b,0),ms=microSummary();copy(`Salon30${S.name?" — "+S.name:""}\n${n}/${ALL.length} lessons · ${stars} ⭐ · 🔥 ${streak()} streak\nPAMT: ${S.ready?"Cleared":"In progress"} · ${S.pamtHours||0} h\nMicroneedling QC: ${ms.checked}/${ms.total} checks · ${ms.lessons}/${MICRO_LESSONS.length} lessons`)},
  addhrs:v=>{S.pamtHours=Math.min(5000,Math.max(0,Math.round(((S.pamtHours||0)+Number(v))*10)/10));save();beep("tap")},
  dlbk:()=>saveFile(`salon30-backup-${dayKey()}.json`,"application/json",[...new TextEncoder().encode(JSON.stringify(S,null,2))].map(b=>String.fromCharCode(b)).join("")),
  export:()=>{$("#bk").value=JSON.stringify(S);copy($("#bk").value)},
  import:async()=>{
    let p;try{p=JSON.parse($("#bk").value)}catch(e){}
    if(!p||!p.stars||typeof p!=="object"){toast(T("That isn’t a Salon30 backup","Ce n’est pas une sauvegarde Salon30"));return}
    if(await ask(T("Replace current progress with this backup?","Remplacer la progression par cette sauvegarde ?"),T("Replace","Remplacer"),T("Cancel","Annuler"))){
      const old=S;S=clean(p);
      // an older backup must not wipe failed attempts, waits or the memory of questions already seen
      for(const k in old.exam){
        const skips=Math.max(old.exam[k].skips||0,S.exam[k]?.skips||0);
        if(old.exam[k].n>=(S.exam[k]?.n||0))S.exam[k]=old.exam[k];
        S.exam[k].skips=skips;
      }
      for(const k in old.seen)S.seen[k]=Math.max(old.seen[k],S.seen[k]||0);
      save();touchDay();render();
    }
  }
};
document.addEventListener("click",e=>{
  const ext=e.target.closest("[data-ext]");if(ext){e.preventDefault();openExt(ext.href);return}
  const el=e.target.closest("[data-a]");if(!el||el.disabled)return;
  const was=place(),y=scrollY;spots[was]=y;
  ACT[el.dataset.a](el.dataset.v);
  if(!run&&!["copy","doc","export","ai","post","dlbk","share","quit","pledge","cvpaste","back"].includes(el.dataset.a)){
    render();
    // a tab opens where she left it, a new page at its top
    if(place()!==was){scrollTo(0,el.dataset.a==="tab"&&!side()?spots[place()]||0:0);slide($view,0,10)}
    if(el.dataset.v!==undefined)document.querySelector(`[data-a="${el.dataset.a}"][data-v="${CSS.escape(el.dataset.v)}"]`)?.focus({preventScroll:true}); // keyboard and TalkBack keep their place
  }
});
// the second tap of a double tap must not skip the screen that just appeared
document.addEventListener("click",e=>{if(e.isTrusted&&e.detail>1&&e.target.closest("#go,#stage.mid")){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener("keydown",e=>{
  if(!run||$("#sheet").open||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))return;
  if(e.key==="Escape"){e.preventDefault();leaveRun();return}
  if(e.key==="Enter"&&$("#go")&&!$("#go").disabled){e.preventDefault();$("#go").click();return}
  const n=+e.key;if(n>=1&&n<=4){const opt=$("#stage")?.querySelectorAll(".opt:not(:disabled)")[n-1];if(opt){e.preventDefault();opt.click()}}
});
document.addEventListener("change",e=>{
  if(e.target.id==="bkfile"){
    const f=e.target.files?.[0];if(!f)return;
    const r=new FileReader();r.onload=()=>{const b=$("#bk");if(b){b.value=String(r.result||"");ACT.import();render()}};r.readAsText(f);return;
  }
  const pk=e.target.dataset.plan;if(pk){plan1[pk]=pk==="hair"?e.target.value:+e.target.value;$("#planOut").innerHTML=planResult();return}
  if(e.target.dataset.cv){saveField(e.target.dataset.cv,e.target.value.trim());return}
  if(e.target.dataset.photo){const f=e.target.files?.[0];if(f)pickPhoto(+e.target.dataset.photo,f);return}
  const s=S.salons.find(x=>x.id===+e.target.dataset.when);
  if(s){s.when=e.target.value;save()}
  // new phone or date: show its buttons, but not in the middle of a tap or while she types in another field
  if(s||e.target.dataset.note)setTimeout(()=>{if(!run&&!document.activeElement?.matches("input,textarea"))render()},350);
});
document.addEventListener("submit",e=>{
  e.preventDefault();const f=e.target.elements;
  if(e.target.id==="addSalon"){const n=f.n.value.trim();if(!n)return;S.salons.unshift({id:Date.now(),name:n,note:f.c.value.trim(),status:"to_contact",at:0,ok:[],when:""});sel=S.salons[0].id;lot=false;streetX=0;draft={n:"",c:""};save()}
  else{S.name=f.n.value.trim();S.link=f.l.value.trim();save();toast(T("Saved","Enregistré"))}
  render();
});
addEventListener("popstate",e=>{
  const d=e.state?.d||0,was=depth;depth=d;
  if(mute)mute=false;else if(d<was)goBack();
  sync();
});
history.scrollRestoration="manual";
// refresh the exam countdown when she comes back to the app
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!run&&tab==="learn")render()});
render();
syncWidget();
if(!S.hi)start("hello",[{hello:true}]);
loadAds();checkShare();
window.Capacitor?.Plugins?.ShareIn?.addListener?.("share",checkShare);
// A new version installs in the background, then shows at the next quiet moment, never in the middle of a lesson.
let stale=false;
if("serviceWorker" in navigator&&!window.Capacitor&&location.protocol!=="file:"){
  const had=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!had)return;if(run)stale=true;else location.reload()});
  addEventListener("load",()=>navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).catch(()=>{}));
}
