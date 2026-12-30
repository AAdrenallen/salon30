// Plays the whole app in a headless browser, answering correctly. Run: node tools/check.js
// Before a release: node tools/check.js --stamp writes the new version into sw.js, or phones keep the old files.
const {chromium}=require("playwright"),assert=require("assert"),path=require("path");
const {COVERS,PLEDGES}=require("../www/content.js"),{WORLDS,GEN}=require("../www/more.js"),{EXAM}=require("../www/exam.js");
const fs=require("fs"),http=require("http"),www=path.join(__dirname,"../www");
(async()=>{
  // the offline cache lists every shipped file and its version matches them
  const sw=fs.readFileSync(www+"/sw.js","utf8"),listed=sw.match(/ASSETS = (\[.*\])/)[1].match(/[\w-]+(\/[\w-]+)*\.\w+/g);
  const shipped=[...fs.readdirSync(www),...["icons","fonts"].flatMap(d=>fs.readdirSync(www+"/"+d).map(f=>d+"/"+f))].filter(f=>/\.\w+$/.test(f)&&!/(^|\/)\.|^sw\.js/.test(f));
  assert.deepStrictEqual([...listed].sort(),shipped.sort(),"sw.js ASSETS");
  const hash=require("crypto").createHash("sha256");for(const f of listed)hash.update(fs.readFileSync(www+"/"+f));
  const version=hash.digest("hex").slice(0,10);
  if(process.argv.includes("--stamp"))fs.writeFileSync(www+"/sw.js",sw.replace(/VERSION = '\w+'/,`VERSION = '${version}'`));
  else assert(sw.includes(`VERSION = '${version}'`),"files changed: run node tools/check.js --stamp");
  // every emoji in the app has its drawing
  const drawn=fs.readFileSync(www+"/emoji.js","utf8");for(const e of require("./emoji.js").used())assert(drawn.includes(`"${e}"`),"no drawing for "+e+": run tools/emoji.js");
  const walk=v=>{if(Array.isArray(v)){if(v.length===2&&typeof v[0]==="string"&&typeof v[1]==="string")assert(v[0]&&v[1],"missing translation: "+v);v.forEach(walk)}else if(v&&typeof v==="object")Object.values(v).forEach(walk)};
  walk(WORLDS);walk(PLEDGES);walk(EXAM);
  const lessons=WORLDS.flatMap(w=>w.lessons),ids=lessons.map(l=>l.id);
  assert.strictEqual(new Set(ids).size,ids.length,"duplicate lesson id");
  for(const [el,ls] of Object.entries(COVERS))for(const id of ls.split(" "))assert(ids.includes(id),`${el}: no lesson ${id}`);
  // all elements of the standard's 10 competencies
  [4,5,5,6,8,5,6,4,4,4].forEach((n,c)=>{for(let e=1;e<=n;e++)assert(COVERS[`${c+1}.${e}`],`standard element ${c+1}.${e} not taught`)});
  // number generators: always four different options, never a broken number, and the pay ones never pay under the law
  const num=x=>+x.replace(/[$,]/g,"");
  for(const [k,g] of Object.entries(GEN))for(let i=0;i<300;i++){
    const x=g();assert(x.src&&x.why.length===2,k);for(const s of [0,1])assert(new Set(x.a.map(a=>a[s])).size===4&&!/NaN|undefined|\$\d+\.\d(\d{2,}|\b)/.test([...x.a,x.q,x.why].map(a=>a[s]).join(" ")),k+JSON.stringify(x));
    if(k==="commission"){const [h,c]=x.q[0].match(/\d+/g).map(Number);assert.strictEqual(num(x.a[0][0]),+Math.max(h*16.6,c).toFixed(2))}
    if(k==="overtime"){const [h,r]=x.q[0].match(/\d+(\.\d+)?/g).map(Number);assert.strictEqual(num(x.a[0][0]),40*r+(h-40)*r*1.5)}
    if(k==="hours")x.a.forEach((a,i)=>{const [d,h]=a[0].match(/\d+/g).map(Number);assert.strictEqual(d*h>=21,i===0)});
    if(k==="tax"){const p=+x.q[0].match(/\d+/)[0];assert.strictEqual(num(x.a[0][0]),+(p+Math.round(p*5)/100+Math.round(p*9.975)/100).toFixed(2))}
    if(k==="notice"){const m=+x.q[0].match(/\d+/)[0];assert.strictEqual(x.a[0][0],m<3?"None":m<12?"1 week":"2 weeks")}
  }
  // every lesson has enough spare questions for a different replay
  for(const l of lessons){assert(l.games.length>=l.ask+2||l.games.some(g=>g.type==="lab"),l.id+": too few practice questions");const q=l.games.filter(g=>g.q).map(g=>g.q[0]+(g.a||""));assert.strictEqual(new Set(q).size,q.length,l.id+": repeated practice question")}
  // exam bank: every lesson examined, every answer taught, nothing copied from practice, no giveaway by length
  assert.deepStrictEqual(Object.keys(EXAM).sort(),[...ids].sort());
  const en=v=>Array.isArray(v)?v.length===2&&typeof v[0]==="string"?v[0]:v.map(en).join("\n"):v&&typeof v==="object"?Object.values(v).map(en).join("\n"):"";
  const practised=new Set(lessons.flatMap(l=>l.games.filter(g=>g.q).map(g=>g.q[0]))),asked=new Set();let long=[0,0],bank=0,gens=0;
  for(const l of lessons)for(const vs of EXAM[l.id]){
    assert(vs.length>=(WORLDS[0].lessons.includes(l)||WORLDS[1].lessons.includes(l)?5:4),l.id+": too few variants");
    // the source must be on a card or in the first visit's questions, so she has surely seen it
    for(const f of vs){
      const v=typeof f==="function"?f():f;if(v===f)bank++;else gens++;
      assert(v.src&&en([l.cards,l.games.slice(0,l.ask)]).includes(v.src),`${l.id}: not taught: ${v.q[0]}`);
      assert((v!==f||!practised.has(v.q[0]))&&!asked.has(v.q[0]),"repeated: "+v.q[0]);asked.add(v.q[0]);
      if(v.items){assert(v.items.some(x=>x[1])&&v.items.some(x=>!x[1])&&v.items.every(x=>x[0][0]&&x[0][1]),"select-all: "+v.q[0]);continue}
      for(const s of [0,1]){const o=v.a.map(a=>a[s]);assert(o.length===4&&new Set(o).size===4,"options: "+v.q[0]);if(o[0].length>Math.max(...o.slice(1).map(x=>x.length)))long[s]++}
    }
  }
  for(const n of long)assert(n/bank<.5,"the longest option is right too often");
  const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"}),errors=[];
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>m.type()==="error"&&errors.push(m.text()));
  p.on("dialog",d=>d.accept());
  const url="file://"+path.join(__dirname,"../www/index.html");
  await p.goto(url);
  // old-app data is migrated, invented seed salons dropped
  await p.evaluate(()=>{localStorage.clear();localStorage.setItem("salon30_govori_v1",JSON.stringify({lang:"fr",stylistName:"Test",streakDates:["2026-01-01"],salons:[{id:2,name:"Coiffure Georges (Lachute)",status:"to_contact"},{id:9,name:"Mine",contact:"450 555-0100",status:"demo"}]}))});
  await p.reload();
  assert.deepStrictEqual(await p.evaluate(()=>[S.lang,S.name,S.days,S.salons.map(s=>[s.name,s.status])]),["fr","Test",["2026-01-01"],[["Mine","trial"]]]);
  const unfold=()=>p.evaluate(()=>{openW=new Set([0,1,2,3,4,5]);render()});await unfold();
  // miss: exam question numbers to answer wrong; stop: leave after that many answers
  const solve=({miss=[],stop=1e9}={})=>p.evaluate(({miss,stop})=>{
    let guard=2000;for(const k of ["spot","mc"])if(!GAMES[k].real){const real=GAMES[k];GAMES[k]=g=>{GAMES[k].g=g;real(g)};GAMES[k].real=real}
    while(run&&document.querySelector("#stage")&&guard--){
      const s=run.steps[run.i],$=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
      if($("#stage").classList.contains("answered")||s.card){$("#go").click();continue}
      if(s.pledge||s.lobby!==undefined||run.i>=stop&&s.x)break;
      if(s.x){
        if(s.x.items){all(".opt").forEach(o=>{if(s.x.items.find(x=>t(x[0])===o.textContent)[1]!==miss.includes(run.i))o.click()});if($(".right,.wrong,.fb"))throw Error("exam reveals the answer");$("#go").click();continue}
        const right=t(s.x.a[0]),o=all(".opt").find(o=>(o.textContent===right)!==miss.includes(run.i));o.click();
        if($(".right,.wrong,.fb")||$("#play").textContent.includes(right)!==all(".opt").some(o=>o.textContent===right))throw Error("exam reveals the answer");
        $("#go").click();continue;
      }
      if(s.play){const c=s.c;if(!$("[data-p]")){$("#go").click();continue}all("[data-c]").forEach(b=>b.click());all("[data-p]")[c.risk?c.risk.plan:0].click();continue}
      const g=s.g||{type:"lab",lab:"reset"},H=HANDS.want;
      if(g.lab==="foils"){const i=H.findIndex(Boolean);if(i<0)$("#go").click();else $(`.foil[data-i="${i}"]`).click();continue}
      if(g.lab==="reset"){for(const i of H)$(`.tool[data-i="${i}"]`).click();for(let n=0;$(`[data-n="${n}"]`);n++)$(`[data-n="${n}"]`).click();continue}
      if(g.lab==="zones"){for(const i of H)$(`g[data-i="${i}"]`).onclick();$("#go").click();continue}
      if(["grain","nozzle","rods","grey"].includes(g.lab)){all(".opt").find(o=>o.textContent.trim().endsWith(H)).click();continue}
      if(g.lab==="perm"){for(let i=0;i<5;i++)$(`.opt[data-i="${i}"]`).click();continue}
      if(g.type==="mc"||g.type==="client")all(".opt").find(o=>o.textContent===t(g.a[0])).click();
      else if(g.type==="tf")all(".opt")[g.v?0:1].click();
      else if(g.type==="order")g.items.forEach((_,i)=>$(`.opt[data-i="${i}"]`).click());
      else if(g.type==="match")g.pairs.forEach((_,i)=>[0,1].forEach(s=>$(`.opt[data-s="${s}"][data-i="${i}"]`).click()));
      else if(g.type==="sort")g.items.forEach((x,i)=>{$(`.opt[data-i="${i}"]`).click();$(`.bin[data-b="${x[1]}"]`).click()});
      else if(g.type==="spot"){g.items.forEach((x,i)=>{if(x[1])$(`.opt[data-i="${i}"]`).click()});$("#go").click()}
      else if(GEN[g.lab])all(".opt").find(o=>o.textContent===t(GAMES.mc.g.a[0])).click();
      else if(g.lab==="offer"){GAMES.spot.g.items.forEach((x,i)=>{if(x[1])$(`.opt[data-i="${i}"]`).click()});$("#go").click()}
      else if(g.lab==="pay"){const n=$(".q").textContent.replace(/,/g,".").match(/[\d.]*\d/g).map(Number),[h,r]=n,want=(Math.min(h,40)*r+Math.max(0,h-40)*r*1.5).toFixed(2);all(".opt").find(o=>o.textContent.replace(",",".").includes(want)).click()}
      else if(g.lab==="elev"){const d=[0,45,90,180].indexOf(H);$("#rng").value=d;$("#rng").dispatchEvent(new Event("input"));$("#go").click()}
      else if(g.lab==="wheel"){const bad=$(".q span").style.color;const cols=all(".wheel path").map(x=>{const d=document.createElement("i");d.style.color=x.getAttribute("fill");return d.style.color});$(`.wheel g[data-i="${(cols.indexOf(bad)+3)%6}"]`).dispatchEvent(new MouseEvent("click",{bubbles:true}))}
      else{const [a,z]=all(".swatch b").map(x=>+x.textContent);$(`.opt[data-v="${{0:10,2:20,3:30,4:40}[z-a]}"]`).click()}
    }
    return {mistakes:run?run.mistakes:-1,open:!!document.querySelector(".end")};
  },{miss,stop});
  const exam=async(w,o)=>{await p.click(`.node.boss[data-v="${w}"]`);await p.click("#go");const ids=await p.evaluate(()=>run.steps.map(s=>s.id));await solve(o);return ids};
  const ex=w=>p.evaluate(w=>({...examState(w),wait:waitMs(w),open:examOpen(w),won:!!S.boss[WORLDS[w].id]}),w);
  const locked=async w=>{await p.click(`.node.boss[data-v="${w}"]`);assert(await p.locator("#go").isDisabled());await p.evaluate(w=>startExam(w),w);assert.strictEqual(await p.evaluate(()=>run.kind),"lobby");await p.click("[data-a=quit]");await p.waitForSelector("#play",{state:"hidden"})};
  const redo=async()=>{for(const id of (await p.evaluate(()=>Object.values(S.exam).flatMap(e=>e.redo)))){await p.click(`.node[data-a=lesson][data-v="${id}"]`);await solve();await close()}};
  const later=()=>p.evaluate(()=>{for(const e of Object.values(S.exam))e.until=0;save();render()});
  const close=async()=>{await p.click(".end [data-a=quit]");await p.waitForSelector("#play",{state:"hidden"})};
  // gate: exam and sign-up quests stay locked until the briefing is done
  await locked(0);
  await p.click('.node.boss[data-v="0"]');assert(!await p.locator("#skip").count(),"no skipping the first reading");await p.click("[data-a=quit]");await p.waitForSelector("#play",{state:"hidden"});
  await p.click("#nav [data-v=job]");assert(await p.locator('[data-a=quest][data-v="11"]').isDisabled());await p.click("#nav [data-v=learn]");
  for(let w=0;w<WORLDS.length;w++){
    for(const l of WORLDS[w].lessons){
      await p.click(`.node[data-a=lesson][data-v="${l.id}"]`);
      assert.deepStrictEqual(await solve(),{mistakes:0,open:true},l.id);await close();
    }
    const n=WORLDS[w].lessons.reduce((a,l)=>a+EXAM[l.id].length,0),need=Math.ceil(n*(w?.8:.9)),wrong=k=>[...Array(k).keys()];
    // one miss too many fails; the wait and the missed topics survive a reload
    const first=await exam(w,{miss:wrong(n-need+1)});assert.strictEqual(first.length,n);
    assert(!await p.locator(".end [data-a=pledge]").count());await close();
    let e=await ex(w);assert(!e.won&&!e.open&&e.n===1&&e.redo.length&&e.wait>3.9*36e5&&e.wait<=4*36e5);
    await p.reload();await unfold();e=await ex(w);assert(!e.open&&e.redo.length&&e.wait>3.9*36e5);await locked(w);
    if(!w){
      // an old backup, clean of attempts, does not lift the block
      await p.evaluate(()=>{const x=JSON.parse(JSON.stringify(S));x.exam={};x.seen={};tab="me";render();document.querySelector("#bk").value=JSON.stringify(x);ACT.import();tab="learn";render()});
      e=await ex(0);assert(!e.open&&e.redo.length&&e.n===1);assert(await p.evaluate(()=>Object.keys(S.seen).filter(k=>k.split(":").length===3).length)===n);
      // sloppy study does not clear a topic
      await p.click(`.node[data-a=lesson][data-v="${e.redo[0]}"]`);await p.evaluate(()=>{run.mistakes=2});await solve();await close();assert.strictEqual((await ex(0)).redo.length,e.redo.length);
    }
    await redo();e=await ex(w);assert(!e.redo.length&&!e.open);await locked(w); // studied, still has to wait
    await later();
    // leaving mid-exam (Back, or killing the app) counts, with a longer wait; no question comes back
    const second=await exam(w,{stop:2});assert(second.every(id=>!first.includes(id)),"retake repeats questions");
    if(w%2){await p.reload();await unfold()}else{await p.goBack();await p.waitForSelector("#play",{state:"hidden"})}
    e=await ex(w);assert(e.n===2&&!e.won&&!e.open&&e.wait>19.9*36e5&&e.redo.length===WORLDS[w].lessons.filter(l=>second.slice(2).some(id=>id.startsWith(l.id+":"))).length);
    if(w%2){
      // skipping the lock: three deliberate taps, noted, attempt count kept, missed topics sent to review
      await p.click(`.node.boss[data-v="${w}"]`);await p.click("#skip");assert(await p.locator("#go").isDisabled());
      await p.click("#back");assert(!(await ex(w)).open);await p.click("#skip");await p.click("#own");await p.click("#go");
      const redoIds=e.redo;e=await ex(w);assert(e.open&&!e.won&&e.n===2&&e.skips===1&&!e.redo.length);
      assert(await p.evaluate(ids=>ids.every(id=>dueReviews().includes(id)),redoIds));
      await p.click("[data-a=quit]");await p.waitForSelector("#play",{state:"hidden"});await p.reload();await unfold();assert.strictEqual((await ex(w)).skips,1);
      // a skipped lock still needs the pass mark, and locks again after a fail
      const again=await exam(w,{miss:wrong(n-need+1)});assert(again.every(id=>!first.includes(id)&&!second.slice(0,3).includes(id)));e=await ex(w);assert(!e.won&&!e.open&&e.n===3&&e.skips===1);await close();
    }
    await redo();await later();
    // the pass mark is enough; PAMT still wants missed topics studied before the last step
    const third=await exam(w,{miss:wrong(n-need)});assert.strictEqual(third.length,n);e=await ex(w);assert(e.won&&!e.wait);
    if(w)await close();else{
      assert(e.redo.length&&!await p.locator(".end [data-a=pledge]").count());await close();
      await p.evaluate(()=>ACT.pledge());assert.strictEqual(await p.evaluate(()=>run.kind),"lobby");await p.click("[data-a=quit]");await p.waitForSelector("#play",{state:"hidden"});
      await redo();await p.click(".hero [data-a=pledge]");const opts=p.locator("#stage .opt");
      for(let i=0;i<PLEDGES.length;i++){assert(await p.locator("#go").isDisabled());await opts.nth(i).click()}
      await p.click("#go");await p.waitForSelector("#play",{state:"hidden"});
      assert(await p.evaluate(()=>S.ready));assert(!await p.locator('[data-a=quest][data-v="11"]').isDisabled());
      await p.click("#nav [data-v=learn]");
    }
  }
  assert.strictEqual(await p.evaluate(()=>Object.values(S.stars).filter(x=>x===3).length),ids.length);
  assert.match(await p.evaluate(()=>meView()),/🔓[^<]*: 3/);
  assert(!await p.evaluate(()=>SKILLS.some((_,i)=>!(skill(i+1)[0]>=40))));
  // a replayed lesson asks other questions
  const draw=()=>p.evaluate(()=>lastSeen(quizzable([ALL[8]])).slice(0,ALL[8].l.ask).map(s=>s.id));
  await p.evaluate(()=>{S.seen={};render()});const d1=await draw();await p.click('.node[data-a=lesson][data-v="clean"]');await solve();await close();const d2=await draw();assert(d2.every(id=>!d1.includes(id)));
  // spaced review: right spaces a lesson out, wrong brings it back tomorrow
  await p.evaluate(()=>{S.review={clean:{step:1,due:1},chem:{step:2,due:2}};render()});
  await p.click(".hero [data-a=review]");await solve();await close();
  assert(await p.evaluate(()=>S.review.clean.step===2&&S.review.chem.step===3&&!dueReviews().length));
  await p.evaluate(()=>{S.review={clean:{step:2,due:1}};render()});await p.click(".hero [data-a=review]");await p.evaluate(()=>answer(false,null));await solve();await close();
  assert(await p.evaluate(()=>S.review.clean.step===0&&clean(JSON.parse(JSON.stringify(S))).review.clean.due>Date.now()));
  // exam questions never leak into practice, and right answers are not always in the same place
  assert(!await p.evaluate(()=>S.weak.some(id=>id.split(":").length>2)));
  const spots=await p.evaluate(()=>{const x=EXAM.pamt_how[0][0];return new Set([...Array(60)].map(()=>opts(x.a).findIndex(o=>o.ok))).size});assert.strictEqual(spots,4);
  // a passed "test out" marks a fresh world done; "ready" cannot come without a passed exam
  assert(!await p.evaluate(()=>clean({ready:true}).ready));
  await p.evaluate(()=>{S.stars={};S.boss={};S.exam={};S.log={};render()});await unfold();await exam(3);await close();
  assert(await p.evaluate(()=>S.log.lesson),"an exam counts as today's step");
  assert.strictEqual(await p.evaluate(()=>Object.keys(S.stars).length),WORLDS[3].lessons.length);
  await p.click("#nav [data-v=practice]");await p.click("[data-a=numbers]");assert.strictEqual((await solve()).mistakes,0);await close();
  // every hands-on lab, several times: it is random
  for(const v of await p.evaluate(()=>LAB_TILES.map(x=>x[0]))){await p.evaluate(v=>{start("mix",Array.from({length:12},()=>({g:{type:"lab",lab:v}})))},v);assert.strictEqual((await solve()).mistakes,0,v);await close()}
  for(const lang of ["en","fr"]){
    // salon days: careful play earns three stars, for every service and every risk
    await p.evaluate(l=>{S.lang=l;render()},lang);const cases=await p.evaluate(()=>Object.keys(SERVICES).flatMap(k=>[null,...SERVICES[k].risks].map(r=>[k,r])));
    for(const [k,r] of cases){
      await p.evaluate(([k,r])=>{const c=makeClient(k,false);c.risk=r&&RISKS[r];start("salon",[{play:()=>arrive(c),c}],{cs:[c]})},[k,r]);
      assert.strictEqual((await solve()).mistakes,0,k+r);assert(await p.evaluate(()=>run.cs[0].stars===3&&run.cs[0].pay>0&&!/undefined|NaN/.test(document.body.innerText)),k+r);await close();
      // starting on a risky client costs everything; skipping the checks costs a star
      await p.evaluate(([k,r])=>{const c=makeClient(k,false);c.risk=r&&RISKS[r];start("salon",[{play:()=>arrive(c),c}],{cs:[c]});document.querySelector('[data-p="0"]').click()},[k,r]);await solve();
      assert.deepStrictEqual(await p.evaluate(()=>run.cs[0].stars),r?0:2,k+r);await close();
    }
  }
  await p.click("#nav [data-v=practice]");await p.click("[data-a=salon]");await solve();
  const earned=await p.evaluate(()=>run.cs.reduce((a,c)=>a+c.pay,0));await close();
  assert(await p.evaluate(n=>S.salon.best===n&&S.salon.days===1&&S.log.client,earned));
  await p.evaluate(()=>{S.salon.cash=130;render()});await p.click("[data-a=buy]:not([disabled])");await p.reload();assert(await p.evaluate(()=>S.salon.cash===10&&S.salon.items.join()==="0"));await solve(); // re-installs the hooks lost in the reload
  // handbook: only learned cards, accents ignored
  await p.evaluate(()=>{S.lang="fr";S.stars={bleach:3};render()});await p.click('[data-v="book"]');await p.fill("#find","DECOLORE");assert(await p.locator("#res .card strong").count());
  await p.fill("#find","preavis");assert.strictEqual(await p.locator("#res .card strong").count(),0);assert(await p.locator('#res [data-v="pamt_exit"]').count());await p.evaluate(()=>{S.stars={law:1};render()});
  // microneedling side module: every page in both languages, every lesson playable, no effect on PAMT progress
  for(const lang of ["en","fr"])for(const v of ["check","depth","learn","scripts"]){await p.evaluate(([l,v])=>{S.lang=l;tab="micro";microTab=v;render()},[lang,v]);assert(!/undefined|NaN|\[object/.test(await p.evaluate(()=>$("#view").innerText)),"micro "+v)}
  await p.evaluate(()=>{S.lang="en";render()});
  for(const id of await p.evaluate(()=>MICRO_LESSONS.map(l=>l.id))){const before=await p.evaluate(()=>JSON.stringify([S.stars,S.boss,S.ready]));await p.evaluate(startMicro=>startMicroLesson(startMicro),id);assert.strictEqual((await solve()).mistakes,0,id);await close();assert(await p.evaluate(([id,b])=>S.micro.done[id]&&JSON.stringify([S.stars,S.boss,S.ready])===b,[id,before]),id)}
  assert(await p.evaluate(()=>{const o=JSON.stringify(clean(JSON.parse(JSON.stringify(S))));return o===JSON.stringify(S)}),"backup round trip");
  for(const v of ["offer","pay"]){await p.click("#nav [data-v=practice]");await p.click(`[data-a=lab][data-v=${v}]`);assert.strictEqual((await solve()).mistakes,0,v);await close()}
  for(const tab of ["practice","job","me"])await p.click(`#nav [data-v=${tab}]`);
  await p.click("#nav [data-v=practice]");await p.click("[data-a=mix]");await solve();await close();
  // back button leaves a lesson, not the app
  await p.click("[data-a=mix]");await p.goBack();await p.waitForSelector("#play",{state:"hidden"});
  await p.click("#nav [data-v=job]");await p.fill("#addSalon [name=n]","<img src=x onerror=alert(1)>");await p.click("#addSalon button");
  assert.strictEqual(await p.locator(".salon img").count(),0);
  // served from a subpath like GitHub Pages: first launch, one-tap session, offline start, clean update
  const files=new Map(shipped.concat("sw.js").map(f=>[f,fs.readFileSync(www+"/"+f)])),type={html:"text/html",js:"text/javascript",json:"application/json",png:"image/png",webp:"image/webp",woff2:"font/woff2"};let outside=[];
  const srv=http.createServer((q,a)=>{const u=q.url.split("?")[0],f=u.startsWith("/salon30/")?u.slice(9)||"index.html":null;if(!files.has(f)){outside.push(u);a.writeHead(404);return a.end()}a.writeHead(200,{"content-type":type[f.split(".").pop()],"cache-control":"max-age=600"});a.end(files.get(f))});
  await new Promise(ok=>srv.listen(0,ok));const site=`http://localhost:${srv.address().port}/salon30/`;
  const cx=await b.newContext({viewport:{width:360,height:640}}),q=await cx.newPage();q.on("pageerror",e=>errors.push(e.message));q.on("console",m=>m.type()==="error"&&errors.push(m.text()));
  await q.goto(site);await q.click('[data-l="fr"]');await q.fill("#who","Zoé");await q.click("#go");await q.waitForSelector("#play",{state:"hidden"});
  assert.match(await q.textContent(".hero h1"),/Zoé/);await q.click(".today .btn.wide");assert.strictEqual(await q.evaluate(()=>run.x.id),"pamt_how");
  await q.evaluate(()=>navigator.serviceWorker.ready);await q.goBack();
  await q.waitForFunction(()=>navigator.serviceWorker.controller);await cx.setOffline(true);await q.reload();assert(await q.locator(".hero").count(),"offline start");
  for(const f of listed)assert(await q.evaluate(f=>fetch("./"+f).then(r=>r.ok),f),"offline: "+f);
  await cx.setOffline(false);files.set("app.js",Buffer.from(files.get("app.js")+"\nwindow.NEW=1;"));files.set("sw.js",Buffer.from(String(files.get("sw.js")).replace(/VERSION = '\w+'/,"VERSION = 'next'")));
  await q.reload();await q.waitForFunction(()=>window.NEW===1);
  assert.strictEqual(await q.evaluate(()=>S.name),"Zoé");assert.deepStrictEqual(await q.evaluate(()=>caches.keys()),["salon30|/salon30/|next"]);
  for(const t of ["learn","practice","job","me"]){await q.click(`#nav [data-v=${t}]`);assert(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"sideways scroll: "+t)}
  srv.close();outside=outside.filter(u=>u!=="/favicon.ico");assert.deepStrictEqual(outside,[]);
  assert.deepStrictEqual(errors,[]);await b.close();console.log(`ok: ${ids.length} lessons, ${lessons.reduce((a,l)=>a+l.games.length,0)} practice questions, ${bank} exam questions + ${gens} number generators, all taught, standard covered, salon and offline play ok`);
})().catch(e=>{console.error(e);process.exit(1)});
