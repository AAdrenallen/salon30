// Plays the whole app in a headless browser, answering correctly. Run: node tools/check.js
// Before a release: node tools/check.js --stamp writes the new version into sw.js, or phones keep the old files.
const {chromium}=require("playwright"),assert=require("assert"),path=require("path");
const {COVERS,PLEDGES}=require("../www/content.js"),{WORLDS,GEN}=require("../www/more.js"),{EXAM}=require("../www/exam.js"),{GUESS}=require("../www/guess.js");
const fs=require("fs"),http=require("http"),www=path.join(__dirname,"../www");
(async()=>{
  // the offline cache lists every shipped file and its version matches them
  const sw=fs.readFileSync(www+"/sw.js","utf8"),listed=sw.match(/ASSETS = (\[.*\])/)[1].match(/[\w-]+(\/[\w-]+)*(\.\w+)+/g);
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
  const {SRC,LESSON_SRC}=require("../www/sources.js"); // every lesson shows where it comes from; rules never rest on another province
  for(const w of WORLDS)for(const l of w.lessons){const s=LESSON_SRC[l.id];assert(s&&s.length,"no source: "+l.id);if(["pamt","law"].includes(w.id))assert(s.some(k=>SRC[k][0]!=="pro"),"rules need a Quebec or federal source: "+l.id)}
  for(const id of Object.keys(LESSON_SRC))assert(ids.includes(id),"source for no lesson "+id);
  for(const [k,[kind,,u]] of Object.entries(SRC))assert(/^https:/.test(u)&&!/ontario|york\.ca|toronto/i.test(u)&&/^(qc|ca|pro)$/.test(kind)&&Object.values(LESSON_SRC).some(s=>s.includes(k)),"source "+k);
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
  // guess-first gaps: three choices, and the right words stand in the same bullet of that card in both languages
  for(const [k,o] of Object.entries(GUESS)){const [id,i]=k.split(":"),card=lessons.find(l=>l.id===id)?.cards[i];assert(card?.b.some(b=>b[0].includes(o[0][0])&&b[1].includes(o[0][1])),"gap not in its card: "+k);for(const l of [0,1])assert(new Set(o.map(x=>x[l])).size===3&&o.every(x=>x[l]),"gap choices: "+k)}
  for(const l of lessons)assert(Object.keys(GUESS).some(k=>k.startsWith(l.id+":")),"no gap in "+l.id);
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
  let cvPdf="";await p.route("https://**/*",r=>r.fulfill({json:{at:0,jobs:[]},headers:{"access-control-allow-origin":"*"}})); // tests never touch the real services
  p.setDefaultTimeout(8000);p.on("dialog",d=>d.accept());
  const url="file://"+path.join(__dirname,"../www/index.html");
  await p.goto(url);
  // old-app data is migrated, invented seed salons dropped
  await p.evaluate(()=>{localStorage.clear();localStorage.setItem("salon30_govori_v1",JSON.stringify({lang:"fr",stylistName:"Test",streakDates:["2026-01-01"],salons:[{id:2,name:"Coiffure Georges (Lachute)",status:"to_contact"},{id:9,name:"Mine",contact:"450 555-0100",status:"demo"}]}))});
  await p.reload();
  assert.deepStrictEqual(await p.evaluate(()=>[S.lang,S.name,S.days,S.salons.map(s=>[s.name,s.status])]),["fr","Test",["2026-01-01"],[["Mine","trial"]]]);
  const unfold=()=>p.evaluate(()=>{openW=new Set([0,1,2,3,4,5]);render()});await unfold();
  // miss: exam question numbers to answer wrong; stop: leave after that many answers
  const solve=({miss=[],stop=1e9}={},on=p)=>on.evaluate(async({miss,stop})=>{
    let guard=2000;for(const k of ["spot","mc"])if(!GAMES[k].real){const real=GAMES[k];GAMES[k]=g=>{GAMES[k].g=g;real(g)};GAMES[k].real=real}
    while(run&&document.querySelector("#stage")&&guard--){
      const s=run.steps[run.i],$=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
      if($("#stage").classList.contains("answered")||s.card){$('[data-g="0"]')?.click();$("#go").click();continue}
      if(s.pledge||s.lobby!==undefined||run.i>=stop&&s.x)break;
      if(s.x){
        if(s.x.items){all(".opt").forEach(o=>{if(s.x.items.find(x=>t(x[0])===o.textContent)[1]!==miss.includes(run.i))o.click()});if($(".right,.wrong,.fb"))throw Error("exam reveals the answer");$("#go").click();continue}
        const right=t(s.x.a[0]),o=all(".opt").find(o=>(o.textContent===right)!==miss.includes(run.i));o.click();
        if($(".right,.wrong,.fb")||$("#play").textContent.includes(right)!==all(".opt").some(o=>o.textContent===right))throw Error("exam reveals the answer");
        $("#go").click();continue;
      }
      if(s.play){const c=s.c;if(!$("[data-p]")){$("#go").click();continue}all("[data-c]").forEach(b=>b.click());all("[data-p]")[c.risk?c.risk.plan:0].click();continue}
      const g=s.g||{type:"lab",lab:"reset"},H=HANDS.want;
      if(g.lab==="mix"){for(let i=0;i<H/5;i++)$("#pour").click();$("#go").click();continue}
      if(g.lab==="head"){for(let i=0;i<3;i++)$(`#stage g[data-i="${HANDS.want}"]`).onclick();continue}
      if(g.lab==="snip"){$("#rng").value=H;$("#rng").dispatchEvent(new Event("input"));$("#go").click();continue}
      if(g.lab==="suds"){if(!$(".suds"))$('.opt[data-ok="1"]').click();all(".suds g[data-i]").forEach(x=>x.onclick?.());await new Promise(r=>setTimeout(r,300));continue}
      if(g.lab==="till"){let c=H;for(const d of [2000,1000,500,200,100,25,10,5])while(c>=d){c-=d;$(`[data-m="${d}"]`).click()}$("#go").click();continue}
      if(g.lab==="repair"){$(`#viz g[data-i="${H.at}"]`).onclick();all("#how .opt").find(o=>o.textContent===H.say).click();continue}
      if(g.lab==="foils"){const i=H.findIndex(Boolean);if(i<0)$("#go").click();else $(`.foil[data-i="${i}"]`).click();continue}
      if(g.lab==="reset"){for(const i of H)$(`.tool[data-i="${i}"]`).click();for(let n=0;$(`[data-n="${n}"]`);n++)$(`[data-n="${n}"]`).click();continue}
      if(g.lab==="zones"){for(const i of H)$(`#stage g[data-i="${i}"]`).onclick();$("#go").click();continue}
      if(["grain","nozzle","rods","grey","look","refill"].includes(g.lab)){all(".opt").find(o=>o.textContent.trim().endsWith(H)).click();continue}
      if(["perm","fade","extend"].includes(g.lab)){for(let i=0;$(`.opt[data-i="${i}"]`);i++)$(`.opt[data-i="${i}"]`).click();continue}
      if(g.type==="mc"||g.type==="client")all(".opt").find(o=>o.textContent===t(g.a[0])).click();
      else if(g.type==="tf")all(".opt")[g.v?0:1].click();
      else if(g.type==="order")g.items.forEach((_,i)=>$(`.opt[data-i="${i}"]`).click());
      else if(g.type==="match")g.pairs.forEach((_,i)=>[0,1].forEach(s=>$(`.opt[data-s="${s}"][data-i="${i}"]`).click()));
      else if(g.type==="sort")while($(".deck .opt"))$(`.bin[data-b="${g.items[$(".deck .opt").dataset.i][1]}"]`).click();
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
      await p.evaluate(()=>{const x=JSON.parse(JSON.stringify(S));x.exam={};x.seen={};tab="me";render();document.querySelector("#bk").value=JSON.stringify(x);ACT.import()});await p.click('#sheet [data-r="1"]');await p.waitForSelector("#sheet[open]",{state:"hidden"});await p.evaluate(()=>{tab="learn";render()});
      e=await ex(0);assert(!e.open&&e.redo.length&&e.n===1);assert(await p.evaluate(()=>Object.keys(S.seen).filter(k=>k.split(":").length===3).length)===n);
      // sloppy study does not clear a topic
      await p.click(`.node[data-a=lesson][data-v="${e.redo[0]}"]`);await p.evaluate(()=>{run.mistakes=2});await solve();await close();assert.strictEqual((await ex(0)).redo.length,e.redo.length);
    }
    await redo();e=await ex(w);assert(!e.redo.length&&!e.open);await locked(w); // studied, still has to wait
    await later();
    // leaving mid-exam (Back, or killing the app) counts, with a longer wait; no question comes back
    const second=await exam(w,{stop:2});assert(second.every(id=>!first.includes(id)),"retake repeats questions");
    if(w%2){await p.reload();await unfold()}else{await p.goBack();await p.waitForSelector("#sheet[open]");await p.goBack();await p.waitForSelector("#sheet[open]",{state:"hidden"});assert(await p.evaluate(()=>run.kind==="boss"),"Back again means stay");await p.click("[data-a=quit]");await p.click('#sheet [data-r="1"]');await p.waitForSelector("#play",{state:"hidden"})}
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
  const draw=()=>p.evaluate(()=>lastSeen(quizzable([LESSON_MAP.clean])).slice(0,LESSON_MAP.clean.l.ask).map(s=>s.id));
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
  // the bench: every fault can be repaired, and a wrong spot or move counts as a miss
  for(const k of await p.evaluate(()=>Object.keys(FIXES))){
    await p.evaluate(k=>start("mix",[{g:{type:"lab",lab:"repair",arg:{fix:k}}}]),k);assert.strictEqual((await solve()).mistakes,0,k);await close();
    await p.evaluate(k=>{start("mix",[{g:{type:"lab",lab:"repair",arg:{fix:k}}}]);const w=HANDS.want.at,g=[...document.querySelectorAll("#viz g[data-i]")];g[(w+1)%g.length].onclick();g[w].onclick();document.querySelector('#how [data-ok="1"]').click()},k);assert(await p.locator(".fb.bad").count(),k);await p.evaluate(()=>quit());
  }
  // every skin and strand finding has its own picture, and a client picked from the book is the one who sits down
  assert(await p.evaluate(()=>{const ks=[...Object.entries(RISKS),...Object.entries(CALM)].filter(([,r])=>r.at<2&&!r.pic).map(x=>x[0]),pics=ks.map(k=>lookShot(k).replace(/l\d+/g,""));return ks.every(k=>NAMED[k]||["cuts","scars"].includes(k))&&new Set(pics).size===ks.length&&!/undefined|NaN/.test(pics.join()+DECOR_ART.join())&&DECOR_ART.length===DECOR.length}),"finding pictures");
  assert(await p.evaluate(()=>{const c=dayBook()[1];seatOne(1);const ok=run.cs.length===1&&run.cs[0]===c&&book[1]!==c&&new Set(book.map(b=>b.name)).size===3;quit();return ok}),"appointment book");
  // looks worrying but is fine: starting is right, and the reason names the fact she saw
  for(const k of await p.evaluate(()=>Object.keys(CALM))){
    await p.evaluate(k=>{const s=Object.keys(SERVICES).find(x=>SERVICES[x].calm?.includes(k)),c=makeClient(s,false);c.calm=CALM[k];start("salon",[{play:()=>arrive(c),c}],{cs:[c]});document.querySelectorAll("[data-c]").forEach(b=>b.click())},k);
    assert(await p.evaluate(k=>document.querySelector("#finds").textContent.includes(t(CALM[k].see))&&(document.querySelector('[data-p="2"]').click(),document.querySelector(".fb.bad").textContent.includes(t(CALM[k].why))),k),k);await p.evaluate(()=>quit());
  }
  await Promise.all(["en","fr","en","fr"].map(async(lang,part)=>{
    const q=await b.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"});q.on("pageerror",e=>{errors.push(e.message)});await q.goto(p.url());
    // salon days: careful play earns three stars, for every service and every risk
    await q.evaluate(l=>{S.lang=l;render()},lang);const cases=await q.evaluate(()=>Object.keys(SERVICES).flatMap(k=>[null,...SERVICES[k].risks].map(r=>[k,r])));
    for(const [k,r] of cases.filter((_,i)=>i%2===(part>>1))){
      await q.evaluate(([k,r])=>{const c=makeClient(k,false);c.risk=r&&RISKS[r];start("salon",[{play:()=>arrive(c),c}],{cs:[c]})},[k,r]);
      assert.strictEqual((await solve({},q)).mistakes,0,k+r);assert(await q.evaluate(()=>run.cs[0].stars===3&&run.cs[0].pay>0&&!/undefined|NaN/.test(document.body.innerText)),k+r);await q.evaluate(()=>quit());
      // starting on a risky client costs everything; skipping the checks costs a star
      await q.evaluate(([k,r])=>{const c=makeClient(k,false);c.risk=r&&RISKS[r];start("salon",[{play:()=>arrive(c),c}],{cs:[c]});document.querySelector('[data-p="0"]').click()},[k,r]);await solve({},q);
      assert.deepStrictEqual(await q.evaluate(()=>run.cs[0].stars),r?0:2,k+r);await q.evaluate(()=>quit());
    }
    await q.close()}));
  // real gestures: a wrong guess costs nothing, a thrown card answers, holding pours, rubbing lathers
  await p.evaluate(()=>{S.lang="en";ACT.lesson("clean")});assert(await p.locator("#go").isDisabled());await p.click('[data-g="1"]');assert(await p.locator("#go").isDisabled());await p.click('[data-g="0"]');assert(await p.evaluate(()=>!document.querySelector("#go").disabled&&!run.mistakes));await p.evaluate(()=>quit());
  const drag=async(sel,dx)=>{const b=await p.locator(sel).boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y,{steps:4});await p.mouse.up()};
  for(const v of [true,false]){await p.evaluate(v=>start("mix",[{g:{type:"tf",q:["a","b"],v,why:["c","d"]}}]),v);await drag("#stage .lcard",v?140:-140);assert(!await p.evaluate(()=>run.mistakes)&&await p.locator("#stage.answered").count(),"swipe "+v);await p.evaluate(()=>quit())}
  await p.evaluate(()=>start("mix",[{g:{type:"sort",q:["a","b"],bins:[["x","x"],["y","y"]],items:[[["1","1"],0],[["2","2"],1]]}}]));for(let i=0;i<2;i++)await drag(".deck .opt",await p.locator(".deck .opt").getAttribute("data-i")==="1"?140:-140);assert(await p.locator("#stage.answered").count()&&!await p.evaluate(()=>run.mistakes),"swipe sort");await p.evaluate(()=>quit());
  await p.evaluate(()=>start("mix",[{g:{type:"lab",lab:"mix"}}]));await p.locator("#pour").hover();await p.mouse.down();await p.waitForTimeout(700);await p.mouse.up();const poured=await p.textContent("#viz text");await p.waitForTimeout(150);assert(parseInt(poured)>33&&poured===await p.textContent("#viz text"),"pour stops on release");await p.evaluate(()=>quit());
  await p.evaluate(()=>start("mix",[{g:{type:"lab",lab:"suds"}}]));await p.click('.opt[data-ok="1"]');
  for(let n=0;n<2;n++){const b=await p.locator(".suds").boundingBox();await p.mouse.move(b.x+b.width*.15,b.y+20);await p.mouse.down();for(let y=.08;y<.75;y+=.08){await p.mouse.move(b.x+b.width*.12,b.y+b.height*y,{steps:2});await p.mouse.move(b.x+b.width*.88,b.y+b.height*y,{steps:14})}await p.mouse.up();await p.waitForTimeout(300)}
  assert(await p.locator("#stage.answered").count(),"lather and rinse by rubbing");await p.evaluate(()=>quit());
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
  // Back undoes one layer at a time on every screen, keeps her place, and has nothing left to do on the map
  const at=()=>p.evaluate(()=>[place(),run?run.i:-1,history.state?.d||0].join()),backTo=async(want,why)=>{await p.goBack();await p.waitForFunction(w=>!mute&&[place(),run?run.i:-1,history.state?.d||0].join()===w,want,{timeout:3000}).catch(async()=>{throw Error(`${why}: ${await at()} instead of ${want}`)})};
  await p.evaluate(()=>{tab="learn";jobTab="plan";jobOpen="";render()});await p.waitForFunction(()=>!mute&&depth===0);assert.strictEqual(await p.evaluate(()=>goBack()),false);
  await p.click("#nav [data-v=job]");await p.click('[data-a=jtab][data-v=kit]');const y0=await p.evaluate(()=>{scrollTo(0,120);return scrollY});await p.click('[data-a=open][data-v=letter]');assert.strictEqual(await p.evaluate(()=>scrollY),0);
  await backTo("jobkit,-1,1","document to list");assert.strictEqual(await p.evaluate(()=>scrollY),y0,"place kept");
  await p.click('#top [data-v=book]');await p.click('#view [data-a=back]');assert.strictEqual(await p.evaluate(()=>place()),"jobkit");await p.click('#top [data-v=book]');await backTo("jobkit,-1,1","handbook to where it was opened");await backTo("learn,-1,0","tab to map");
  await unfold();
  await p.click('.node[data-a=lesson][data-v="clean"]');for(let i=0;i<2;i++){await p.evaluate(()=>document.querySelector('[data-g="0"]')?.click());await p.click("#go")}
  await backTo("learn,1,2","card to card");assert(!await p.locator("[data-g]").count(),"a filled gap stays filled");await backTo("learn,0,1","first card");await backTo("learn,-1,0","lesson to map");
  await p.click('.node[data-a=lesson][data-v="clean"]');await p.evaluate(()=>{run.i=run.steps.findIndex(s=>!s.card);step()});await p.goBack();await p.click('#sheet [data-r=""]');assert(await p.evaluate(()=>!!run));await p.keyboard.press("Escape");await p.click('#sheet [data-r="1"]');await p.waitForSelector("#play",{state:"hidden"});await p.waitForFunction(()=>!mute&&depth===0);
  await p.evaluate(()=>{ACT.lab("rods");run.i=4;step();answer(true);next()});await p.click('.end [data-a=lab]');assert(await p.evaluate(()=>run.i===0&&!run.over),"play again");await p.evaluate(()=>{quit();jobTab="plan";render()});
  await p.click("#nav [data-v=job]");await p.click("[data-a=lot]");await p.fill("#addSalon [name=n]","<img src=x onerror=alert(1)>");await p.click("#addSalon button");
  assert.strictEqual(await p.locator("#view img[src=x]").count(),0);assert.match(await p.textContent(".salon-card h2"),/<img src=x/);
  // job kit: salon follow-up, offer check, documents and interview
  await p.evaluate(()=>{S.name="Zoé L’Écuyer (test)";S.cv=cleanCv();S.salons=[];S.ticks={};jobTab="plan";jobOpen="";render()});
  const reached=()=>p.evaluate(()=>{window.went=[];launch=u=>went.push(u)}); // no real text or mail from a test
  await reached();
  await p.fill("#addSalon [name=n]","Salon A");await p.fill("#addSalon [name=c]","450 555-0199, a.b@example.com @salon.a");await p.click("#addSalon button");
  assert.deepStrictEqual(await p.evaluate(()=>[S.salons[0],{note:"voir instagram.com/chez_jo, lundi"},{note:"x@y.example"}].map(reach).map(c=>[c.ph||"",c.mail||"",c.ig||""].join("|"))),["4505550199|a.b@example.com|salon.a","||chez_jo","|x@y.example|"]);
  await p.click("[data-a=send][data-v$=sms]");assert.match((await p.evaluate(()=>went.join("|"))),/^sms:4505550199\?body=Bonjour/);assert.strictEqual(await p.evaluate(()=>S.salons[0].status),"messaged");assert(!await p.evaluate(()=>followDue(S.salons[0])));
  await p.evaluate(()=>{S.salons[0].at-=3*864e5;render();went=[]});await p.click("#nav [data-v=learn]");await p.click("[data-a=tojob]");
  await p.click("[data-a=send][data-v$=mail]");assert.match(await p.evaluate(()=>decodeURIComponent(went[0])),/^mailto:a\.b@example\.com\?subject=.*contactés il y a quelques jours/);assert(!await p.evaluate(()=>followDue(S.salons[0])),"sent: not due any more");
  await p.fill("[data-when]",await p.evaluate(()=>dayKey(new Date(Date.now()+864e5))+"T14:00"));await p.locator("[data-when]").blur();await p.waitForSelector('.quick a[href*="calendar.google.com"]');
  assert.match(await p.getAttribute('.quick a[href*="calendar.google.com"]',"href"),/dates=\d{8}T140000\/\d{8}T150000&ctz=America\/Toronto/);
  assert(await p.evaluate(()=>upcoming().id===S.salons[0].id&&/14( h |:)00/.test(learnView())));
  await p.fill("[data-note]","450-555-0111");assert(await p.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).salons[0].note==="450-555-0111"));await p.click("[data-a=sst][data-v$=visited]");assert(await p.locator('a[href="tel:4505550111"]').count(),"a tap right after typing still counts");
  await p.click("[data-a=sst][data-v$=offer]");assert.strictEqual(await p.locator(".verdict.warn").count(),1);
  for(const k of await p.evaluate(()=>MUSTS.map(m=>m[0])))await p.click(`[data-a=sok][data-v$=":${k}"]`);assert.strictEqual(await p.locator(".verdict.ok").count(),1);
  await p.click('[data-a=jtab][data-v=kit]');assert.strictEqual(await p.locator(".gallery svg.paper").count(),5);await p.click('[data-a=open][data-v=cv]');
  const grabs=(k="cv")=>p.evaluate(async k=>{let out=null;const old=saveFile;saveFile=(n,t,d)=>{out=[n,t,d]};await makeDoc(k);saveFile=old;return out},k);
  assert.strictEqual(await grabs(),null,"no CV without contact and skills");
  await p.fill('[data-cv=phone]',"450 555-0100");assert.match(await p.textContent("#docPrev"),/450 555-0100/,"the preview follows the typing");await p.click('[data-v="can:wash"]');await p.click('[data-fold=job0] > summary');await p.fill('[data-cv="jobs.0.t"]',"Caissière");await p.click('[data-v="soft:team"]');
  assert.deepStrictEqual(await p.evaluate(()=>[S.cv.phone,S.cv.can[0],S.cv.jobs[0].t,S.cv.soft[0]]),["450 555-0100","wash","Caissière","team"]);
  const [cvName,,cv]=await grabs();assert.strictEqual(cvName,"CV-zoe-lecuyer-test.pdf");assert(cv.includes("(Zo\xe9 L\x92\xc9cuyer \\(test\\)) Tj")&&cv.includes("Caissi\xe8re"));
  // the Word copy: a real zip whose text is intact
  const [wn,,wd]=await grabs("cv:word"),wz=require("path").join(require("os").tmpdir(),"salon30-"+process.pid+".docx");assert.strictEqual(wn,"CV-zoe-lecuyer-test.docx");
  fs.writeFileSync(wz,Buffer.from(wd,"latin1"));const wx=String(require("child_process").execFileSync("unzip",["-p",wz,"word/document.xml"]));fs.unlinkSync(wz);assert(wx.includes("Caissière")&&wx.includes("Zoé L’Écuyer (test)")&&!/undefined/.test(wx));
  const pages=await p.evaluate(()=>{const long="Un mot très long ".repeat(9),c=S.cv,link="https://example.com/"+"a".repeat(160);S.link=link;S.cv=cleanCv({phone:"1",mail:long,town:long,langs:long,avail:long,edu:long,why:long.repeat(2),can:CAN.map(x=>x[0]),soft:SOFT.map(x=>x[0]),jobs:[1,2,3].map(()=>({t:long,p:long,d:"2020",w:long}))});
    const full=Object.keys(DOCS).map(k=>[k,makePdf(DOCS[k]())]);S.cv=c;S.link="";return full.concat(Object.keys(DOCS).map(k=>[k+"1",makePdf(DOCS[k]())]))});
  for(const [k,d] of pages){ // every object sits where the index says, and the forms hold on one page
    const at=+d.match(/startxref\n(\d+)/)[1];assert(d.startsWith("xref",at),k);d.slice(at).match(/\d{10} 00000 n/g).forEach((x,i)=>assert(d.startsWith(`${i+1} 0 obj`,+x.slice(0,10)),k));
    assert(!/undefined|\[object|NaN/.test(d)&&[...d].every(x=>x.charCodeAt(0)<256),k);if(k.endsWith("1")||k==="pitch")assert(d.includes("/Count 1/"),k+" on one page");
  }
  const [file]=await Promise.all([p.waitForEvent("download"),p.click('[data-a=doc][data-v=cv]')]);assert.strictEqual(file.suggestedFilename(),cvName);
  // the phone app goes through its own share sheet
  assert.deepStrictEqual(await p.evaluate(async()=>{const calls=[];window.Capacitor={isNativePlatform:()=>true,Plugins:{Filesystem:{writeFile:async o=>(calls.push(atob(o.data)),{uri:"file:///x"})},Share:{share:async o=>calls.push(o.files[0])}}};await ACT.dlbk();delete window.Capacitor;calls[0]=JSON.parse(new TextDecoder().decode(Uint8Array.from(calls[0],c=>c.charCodeAt(0)))).name;return calls}),["Zoé L’Écuyer (test)","file:///x"]);
  const JOB_PAGES=[["find",""],["kit","cvread"],["meet","coach"],["plan",""],["kit",""],["kit","cv"],["kit","letter"],["kit","pitch"],["kit","consent"],["kit","client"],["kit","folio"],["kit","msg"],["meet",""],["papers",""],...["pamt","hire","slip","tips","tax","hurt","bye","links"].map(x=>["papers",x])];
  for(const lang of ["en","fr"])for(const [j,o] of JOB_PAGES){await p.evaluate(([l,j,o])=>{S.lang=l;tab="job";jobTab=j;jobOpen=o;render();document.querySelectorAll("details").forEach(d=>d.open=true)},[lang,j,o]);assert(!/undefined|NaN|\[object/.test(await p.evaluate(()=>$("#view").innerText+$("#view").innerHTML.replace(/<input[^>]*>/g,""))),"job "+j+o)}
  for(let i=0;i<12;i++){await p.evaluate(i=>{S.ready=true;tab="job";jobTab="plan";jobOpen="";render();ACT.help(i);render()},i);assert(await p.evaluate(i=>jobTab===QUEST_HELP[i][0]&&(!QUEST_HELP[i][1]||!!$(".page-top")),i),"help "+i)}
  // photo studio: two photos in, one 1080 x 1350 picture out, caption ready
  await p.evaluate(()=>{S.lang="en";jobTab="kit";jobOpen="folio";render()});assert(await p.locator("[data-a=post]").isDisabled());
  for(const k of [0,1])await p.setInputFiles(`[data-photo="${k}"]`,www+"/icons/icon-512.png"),await p.waitForFunction(k=>BA.img[k],k);
  await p.click("[data-a=capwhat][data-v=dry]");
  const shot=await p.evaluate(async()=>{let o;const old=saveFile;saveFile=(n,t,d)=>{o=[n,t,d.slice(0,2)]};await ACT.post();saveFile=old;const c=$("#ba"),px=[...c.getContext("2d").getImageData(270,675,1,1).data],before=c.toDataURL();BA.z[0]=2;drawBA();return[o[0],o[2],px[3],c.width,c.height,before!==c.toDataURL(),caption()]});
  assert.deepStrictEqual(shot.slice(0,6),["avant-apres.jpg","\xff\xd8",255,1080,1350,true]);assert.match(shot[6],/^Brushing[^]*#coiffure/);
  // tax forms: a second job puts 0 on the total line of both
  await p.evaluate(()=>{jobTab="papers";jobOpen="hire";render()});await p.click('[data-a=second][data-v="1"]');assert.strictEqual(await p.evaluate(()=>[...document.querySelectorAll(".form-paper .hot b")].filter(b=>b.textContent==="0").length),2);
  // QR code: right size, three corner squares, every cell decided; longer links fall back to text
  assert(await p.evaluate(()=>{const m=qr("https://instagram.com/mia"),n=m.length,ok=[[0,0],[n-7,0],[0,n-7]].every(([x,y])=>m[y][x]&&m[y+3][x+3]&&!m[y+1][x+1]);return n===25&&ok&&m.flat().every(v=>typeof v==="boolean")&&qr("x".repeat(107))===null}));
  await p.evaluate(()=>{S.lang="en";jobTab="meet";jobOpen="";render()});for(let i=0;i<3;i++){await p.click("[data-a=interview]");assert.strictEqual((await solve()).mistakes,0);await close()}
  assert.deepStrictEqual(...await p.evaluate(()=>{ACT.tick("sig0");S.ready=false;const o=JSON.parse(JSON.stringify(S));return[clean(JSON.parse(JSON.stringify(S))),o]}));
  // names the PDF font lacks, a full CV on one page, no lost typing, no salon hidden by a filter
  assert.strictEqual(await p.evaluate(()=>toWin("Łucja Dvořák Šimková 450\u202f555\u20110199")),"Lucja Dvor\xe1k \x8aimkov\xe1 450 555-0199");
  assert(await p.evaluate(()=>{const c=S.cv,n=S.name;S.cv=cleanCv({phone:"450 555-0100",mail:"a@example.com",town:"Lachute",langs:"Français, anglais",avail:"jeudi au samedi",edu:"DES, 2015",can:CAN.map(x=>x[0]),soft:SOFT.map(x=>x[0]),jobs:[1,2,3].map(()=>({t:"Caissière",p:"Café",d:"2020-2022",w:"Accueil de cent clients par jour"}))});const one=makePdf(DOCS.cv()).includes("/Count 1/");let got=0;const old=saveFile;saveFile=()=>{got=1};S.name="Марія";makeDoc("cv");saveFile=old;S.name=n;S.cv=c;return one&&!got}));
  await p.evaluate(()=>{tab="job";jobTab="kit";jobOpen="cv";render()});await p.locator("[data-cv=edu]").pressSequentially("DES");assert.strictEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).cv.edu),"DES");
  await p.click('[data-v="can:dry"]');assert.strictEqual(await p.evaluate(()=>document.activeElement.dataset.v),"can:dry");
  await p.evaluate(()=>{jobTab="plan";jobOpen="";S.salons=["offer","visited","visited"].map((status,i)=>({id:i+1,name:"S"+i,note:"",status,at:0,ok:[],when:""}));sel=0;render()});assert(await p.evaluate(()=>followDue(S.salons[1])&&!followDue(S.salons[0])&&sel===2),"old salons come due, and open first");
  await p.click("[data-a=lot]");await p.fill("#addSalon [name=n]","Typed");await p.click('[data-a=quest]:not([disabled])');assert.strictEqual(await p.inputValue("#addSalon [name=n]"),"Typed");
  await p.click("#addSalon button");assert.strictEqual(await p.locator(".shop-btn").count(),4);assert.strictEqual(await p.textContent(".salon-card h2"),"Typed");assert.strictEqual(await p.locator("#addSalon").count(),0);
  await p.click('.shop-btn[data-v="1"]');await p.click("[data-a=del]");await p.click('#sheet [data-r="1"]');await p.waitForFunction(()=>document.querySelectorAll(".shop-btn").length===3);assert.strictEqual(await p.locator(".shop-btn").count(),3);assert(await p.locator(".salon-card").count());
  // find: salons from the map data, ads from the feed, one tap to her street
  const AD=(o={})=>({id:"51000001",t:"coiffeuse",e:"Salon <b>Test</b>",c:"Saint-Jérôme",prov:"QC",pay:"20 $",d:"2099-01-01",x:25,y:-14,exp:"Expérience un atout",edu:"Aucun certificat",duties:"Laver. Coiffer.",when:"",type:"",end:"2099-02-01",...o});
  assert(await p.evaluate(()=>NEAR.salons.length>800&&NEAR.salons.every(s=>s.length===10&&s[0]&&isFinite(s[1])&&isFinite(s[2])&&/^(\d{3} \d{3}-\d{4})?$/.test(s[5])&&/^(https?:|$)/.test(s[8]))&&kmTo(...NEAR.salons[0].slice(1,3))<1&&placeOf("st-jérôme")[0]==="Saint-Jérôme"),"salon data");
  await p.evaluate(()=>{S.salons=[];S.cv.town="";Object.assign(finder,{kind:"salons",km:5,pin:"",q:""});tab="job";jobTab="find";jobOpen="";render()});
  const n5=await p.locator(".pin").count();assert(n5>10);await p.click("[data-a=fkm][data-v='15']");assert(await p.locator(".pin").count()>=n5);
  const spot=await p.locator(".pin").first().boundingBox();await p.mouse.click(spot.x+spot.width/2,spot.y+spot.height/2);assert.strictEqual(await p.locator(".hit.on").count(),1,"a tap on the map opens a salon");
  await p.fill("#fq","georges");await p.waitForFunction(()=>document.querySelectorAll(".hit").length===1);assert(await p.evaluate(()=>document.activeElement.id==="fq"),"typing in the filter goes on");
  await p.click("[data-a=keep]");assert.deepStrictEqual(await p.evaluate(()=>[S.salons.length,S.salons[0].name,!!reach(S.salons[0]).ph,S.salons[0].note.includes("📍")]),[1,"Coiffure Georges",true,true]);assert.strictEqual(await p.locator("[data-a=keep]").count(),0,"already on the street");
  await p.fill("#fTown","Laval");await p.locator("#fTown").blur();await p.evaluate(()=>{finder.q="";render()});assert(await p.evaluate(()=>S.cv.town==="Laval"&&home()[0]==="Laval"&&document.querySelectorAll(".hit").length>5));
  await p.evaluate(a=>{S.cv.town="";ADS=cleanAds({at:Date.now(),seen:[],jobs:a});tab="learn";render()},[AD(),AD({id:"51000002",e:"Loin",c:"Gaspé",x:undefined,y:undefined,edu:"DEP"}),AD({id:"51000003",e:"Fini",end:"2020-01-01"}),AD({id:"x\" onload"}),null]);
  await p.click("[data-a=toads]");assert.strictEqual(await p.locator(".hit.ad").count(),1);assert.strictEqual(await p.locator(".hit b").filter({hasText:"Test"}).count(),0,"ad text is never markup");assert.strictEqual(await p.evaluate(()=>freshAds().length),0,"seen once, not new any more");
  await p.click("[data-a=fkm][data-v='999']");assert.strictEqual(await p.locator(".hit.ad").count(),2);await p.click('.who[data-v="51000001"]');assert(await p.locator('.hit a[href$="/51000001"]').count());
  await p.click("[data-a=keepad]");await p.click("[data-a=visit1]");assert.match(await p.textContent(".salon-card .say"),/vu votre offre/);assert.strictEqual(await p.evaluate(()=>{ACT.adletter("51000001");return S.cv.salon+jobOpen}),"Salon <b>Test</b>letter");
  const {parseList,parseAd}=require("./jobs.js");
  assert.deepStrictEqual(parseList('<article id="article-77" class="a"><span class="noctitle"> coiffeur/coiffeuse </span><li class="date">9 août 2026</li><li class="business">Chez L&#039;Ami</li><li class="location"><span>Emplacement</span> St-J&eacute;r&ocirc;me (QC)</li><li class="salary"> Salaire : 18,00 $</li></article><article id="article-78"><span class="noctitle">x</span><li class="business">y</li><li class="location">Surrey (BC)</li></article>').map(j=>[j.id,j.t,j.e,j.pay,j.d,j.prov]),[["77","coiffeur/coiffeuse","Chez L'Ami","18,00 $","2026-08-09","QC"]]);
  assert.deepStrictEqual(Object.values(parseAd('<span property="description">Études: Aucun diplôme. Tâches: Laver. Coiffer. Expérience: Expérience un atout. Autres avantages: x.</span><p property="validThrough"> 2027-01-19</p>')).filter(Boolean),["Expérience un atout","Aucun diplôme","Laver. Coiffer.","2027-01-19"]);
  // read a CV: our own PDF and Word files come back whole, a pasted one is understood, nothing changes before her yes
  const CVTXT="MARIE-ÈVE GAGNON\nSaint-Jérôme (Québec)\n450-555-0142 | marie@example.com\nDate de naissance : 12 mai 2001\nEXPÉRIENCE\nCashier, Marché Dubois      2021 à aujourd'hui\n• Caisse pour 150 clients par jour\nServeuse\nChez Paul\njuin 2019 - août 2021\n- Service aux tables\nFORMATION\nDES, 2019\nDISPONIBILITÉS\nJeudi au dimanche";
  await p.evaluate(()=>{S.name="";S.link="";S.cv=cleanCv();jobTab="kit";jobOpen="cvread";render()});await p.fill("#cvPaste",CVTXT);await p.click("[data-a=cvpaste]");
  assert.strictEqual(await p.evaluate(()=>S.name+S.cv.phone),"");assert.deepStrictEqual(await p.evaluate(()=>cvIn.drop.map(x=>x[0])),["Age or birth date"]);await p.click("[data-a=cvuse]");
  assert.deepStrictEqual(await p.evaluate(()=>[S.name,S.cv.town,S.cv.phone,S.cv.edu,S.cv.avail,S.cv.jobs[0],S.cv.jobs[1]]),["Marie-Ève Gagnon","Saint-Jérôme","450-555-0142","DES, 2019","Jeudi au dimanche",{t:"Caissière",p:"Marché Dubois",d:"2021 à aujourd'hui",w:"Caisse pour 150 clients par jour"},{t:"Serveuse",p:"Chez Paul",d:"juin 2019 - août 2021",w:"Service aux tables"}]);
  for(const k of ["cv","cv:word"]){ // pdf.js needs http: read through the test server further down; Word is read here
    const [n,,d]=await grabs(k);if(k==="cv"){cvPdf=d;continue}
    await p.evaluate(async([n,d])=>{S.name="";S.cv=cleanCv();await readCv(new File([Uint8Array.from(d,c=>c.charCodeAt(0))],n));useCv()},[n,d]);
    assert.deepStrictEqual(await p.evaluate(()=>[S.name,S.cv.town,S.cv.jobs[0].t,S.cv.jobs[1].w]),["Marie-Ève Gagnon","Saint-Jérôme","Caissière","Service aux tables"],k);
  }
  // French check and AI, with stand-ins for the services: no name or contact ever leaves
  const sent=[];await p.unroute("https://**/*");await p.route("https://**/*",r=>{const u=r.request().url(),b=decodeURIComponent(u+(r.request().postData()||""));sent.push(b);
    const json=o=>r.fulfill({json:o,headers:{"access-control-allow-origin":"*"}});
    if(u.includes("mymemory"))return json({responseStatus:200,responseData:{translatedText:"Aide aux client"}});
    if(u.includes("languagetool")){const t=new URLSearchParams(r.request().postData()).get("text"),i=t.indexOf("client\n");return json({matches:i<0?[]:[{offset:i,length:6,replacements:[{value:"clients"}],rule:{id:"X",category:{id:"GRAMMAR"}}}]})}
    if(u.includes("generativelanguage"))return json({candidates:[{content:{parts:[{text:'```json\n{"jobs":[{"t":"Caissière","p":"Marché Dubois","d":"2021","w":["Accueil","Caisse"]}],"edu":"DES, 2019"}\n```'}]}}]});
    return r.abort()});
  await p.evaluate(()=>{S.cv.jobs[1].w="Helped the customers";S.cv.mail="marie@example.com";S.cv.phone="450-555-0142";jobOpen="cv";render()});await p.click("[data-a=proof]");await p.waitForSelector("[data-a=fixuse]");
  assert.deepStrictEqual(await p.evaluate(()=>proof.list.map(x=>x.to)),["Aide aux clients"]);await p.click("[data-a=fixuse]");assert.strictEqual(await p.evaluate(()=>S.cv.jobs[1].w),"Aide aux clients");
  await p.evaluate(()=>{localStorage.setItem(AI_KEY,"k");render()});await p.click("[data-a=aicv]");await p.waitForSelector("[data-a=cvuse]");await p.click("[data-a=cvuse]");assert.deepStrictEqual(await p.evaluate(()=>[S.cv.jobs[0].w,S.cv.phone,S.name]),["Accueil; Caisse","450-555-0142","Marie-Ève Gagnon"]);
  await p.evaluate(()=>{jobTab="meet";jobOpen="coach";render()});await p.click("[data-a=coachgo]");await p.waitForSelector("#coachIn");await p.fill("#coachIn","Bonjour");await p.click("#coach button");await p.waitForFunction(()=>chat.length===4);
  assert(sent.length>4&&!/gagnon|example\.com|555|Saint-Jérôme/i.test(sent.join()),"private details stay on the phone");assert(!(await p.evaluate(()=>JSON.stringify(S))).includes("salon30_ai"));await p.evaluate(()=>{localStorage.removeItem(AI_KEY);chat=[]});
  // shared from other apps
  const share=x=>p.evaluate(x=>{takeShare(x);return[jobTab,jobOpen,draft.n,draft.c]},x);
  assert.deepStrictEqual(await share("Coiffure Anna\nhttps://maps.app.goo.gl/abc"),["plan","","Coiffure Anna","450 566-5483, 📍 491 Rue Court, Lachute"]);
  assert.deepStrictEqual(await share("https://www.instagram.com/chez.jo?igsh=1"),["plan","","@chez.jo","@chez.jo"]);
  assert.strictEqual((await share(CVTXT.repeat(2)))[1],"cvread");await p.evaluate(()=>{cvIn=null;draft={n:"",c:""};lot=false;S.cv=cleanCv();S.name="Zoé";S.salons=[];save()});
  // colour planner: lift rules, grey share, and never a tint over coloured hair to go lighter
  const cp=o=>p.evaluate(o=>colourPlan({from:5,to:7,hair:"virgin",grey:0,g:60,ratio:1,...o}).map(x=>x[1].join(" ")).join("\n"),o);
  for(const [o,yes,no] of [[{},/^20 vol.*\n.*orange/,/natural \(N\)/],[{to:5},/^10 vol/,/uncovers/],[{to:5,grey:2,ratio:1.5},/^20 vol[^]*30 g shade \+ 30 g natural \(N\) \+ 90 g developer = 150 g/,/uncovers/],[{to:7,grey:1},/^20 vol[^]*40 g shade \+ 20 g natural/,/high-lift/],[{to:8},/^30 vol/,/high-lift/],[{to:8,grey:1},/don’t go together/,/ vol|developer/],[{to:9},/lightener/,/ vol|developer/],[{from:6,to:10},/^40 vol, high-lift/,/lightener/],[{to:10},/lightener/,/ vol|developer/],[{hair:"tinted"},/won’t lift/,/ vol|developer/],[{hair:"bleached",from:9,to:5},/^Refill[^]*10 vol/,/uncovers/]]){const r=await cp(o);assert.match(r,yes);assert.doesNotMatch(r,no)}
  await p.evaluate(()=>{S.lang="fr";tab="practice";render()});await p.click("[data-fold=planner] > summary");await p.selectOption('[data-plan=from]',"9");await p.selectOption('[data-plan=hair]',"bleached");assert.match(await p.textContent("#planOut"),/10 vol/);await p.evaluate(()=>{S.lang="en";render()});
  // served from a subpath like GitHub Pages: first launch, one-tap session, offline start, clean update
  const files=new Map(shipped.concat("sw.js").map(f=>[f,fs.readFileSync(www+"/"+f)])),type={html:"text/html",js:"text/javascript",json:"application/json",png:"image/png",webp:"image/webp",woff2:"font/woff2"};let outside=[];
  files.set("live/jobs.json",Buffer.from(JSON.stringify({at:Date.now(),jobs:[AD()]})));
  const srv=http.createServer((q,a)=>{const u=q.url.split("?")[0],f=u.startsWith("/salon30/")?u.slice(9)||"index.html":null;if(!files.has(f)){outside.push(u);a.writeHead(404);return a.end()}a.writeHead(200,{"content-type":type[f.split(".").pop()],"cache-control":"max-age=600"});a.end(files.get(f))});
  await new Promise(ok=>srv.listen(0,ok));const site=`http://localhost:${srv.address().port}/salon30/`;
  const cx=await b.newContext({viewport:{width:360,height:640}}),q=await cx.newPage();q.on("pageerror",e=>errors.push(e.message));q.on("console",m=>m.type()==="error"&&!m.location().url.endsWith("live/jobs.json")&&errors.push(m.text())) /* the ads list may be out of reach */;
  await q.goto(site);await q.click('[data-l="fr"]');await q.fill("#who","Zoé");await q.click("#go");await q.waitForSelector("#play",{state:"hidden"});
  assert.match(await q.textContent(".hero h1"),/Zoé/);await q.click(".today .btn.wide");assert.strictEqual(await q.evaluate(()=>run.x.id),"pamt_how");
  await q.evaluate(()=>navigator.serviceWorker.ready);await q.goBack();
  await q.waitForFunction(()=>navigator.serviceWorker.controller);await cx.setOffline(true);await q.reload();assert(await q.locator(".hero").count(),"offline start");
  for(const f of listed)assert(await q.evaluate(f=>fetch("./"+f).then(r=>r.ok),f),"offline: "+f);
  assert.deepStrictEqual(await q.evaluate(async d=>{S.name="";S.cv=cleanCv();await readCv(new File([Uint8Array.from(d,c=>c.charCodeAt(0))],"cv.pdf"));useCv();const r=[S.name,S.cv.town,S.cv.phone,S.cv.avail,S.cv.jobs[0].t,S.cv.jobs[1].w,ADS.jobs.length];S.name="Zoé";S.cv=cleanCv();save();return r},cvPdf),["Marie-Ève Gagnon","Saint-Jérôme","450-555-0142","Jeudi au dimanche","Caissière","Service aux tables",1],"PDF read offline, last ads kept");
  await cx.setOffline(false);files.set("app.js",Buffer.from(files.get("app.js")+"\nwindow.NEW=1;"));files.set("sw.js",Buffer.from(String(files.get("sw.js")).replace(/VERSION = '\w+'/,"VERSION = 'next'")));
  await q.reload();await q.waitForFunction(()=>window.NEW===1);
  assert.strictEqual(await q.evaluate(()=>S.name),"Zoé");assert.deepStrictEqual(await q.evaluate(()=>caches.keys()),["salon30|/salon30/|next"]);
  await q.goto(site+"?title=Coiffure+Anna&text=https%3A%2F%2Fmaps.app.goo.gl%2Fx");await q.waitForSelector("#addSalon");assert.strictEqual(await q.inputValue("#addSalon [name=n]"),"Coiffure Anna","shared from another app");assert(!q.url().includes("?"));
  for(const t of ["learn","practice","job","me"]){await q.click(`#nav [data-v=${t}]`);await q.evaluate(()=>document.querySelectorAll("details").forEach(d=>d.open=true));assert(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"sideways scroll: "+t)}
  for(const [j,o] of JOB_PAGES)for(const l of ["en","fr"])assert.deepStrictEqual(await q.evaluate(([j,o,l])=>{S.lang=l;tab="job";jobTab=j;jobOpen=o;S.salons=[{id:1,name:"Salon".repeat(20),note:"450 555-0100 a@example.com @"+"n".repeat(29),status:"offer",at:1,ok:[],when:"2030-01-01T10:00"}];render();document.querySelectorAll("details").forEach(d=>d.open=true);return[document.documentElement.scrollWidth<=innerWidth,[...document.querySelectorAll(".card input,.card select,.card .btn,.card .say")].filter(e=>e.type!=="file"&&e.getBoundingClientRect().right>e.closest(".card").getBoundingClientRect().right).length]},[j,o,l]),[true,0],"too wide: "+j+o+l);
  srv.close();outside=outside.filter(u=>u!=="/favicon.ico");assert.deepStrictEqual(outside,[]);
  assert.deepStrictEqual(errors,[]);await b.close();console.log(`ok: ${ids.length} lessons, ${lessons.reduce((a,l)=>a+l.games.length,0)} practice questions, ${bank} exam questions + ${gens} number generators, all taught, standard covered, salon and offline play ok`);
})().catch(e=>{console.error(e);process.exit(1)});
