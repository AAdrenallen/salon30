// Plays the whole app in a headless browser, answering correctly. Run: node tools/check.js
const {chromium}=require("playwright"),assert=require("assert"),path=require("path");
const {WORLDS,COVERS,PLEDGES}=require("../www/content.js"),{EXAM}=require("../www/exam.js");
(async()=>{
  const walk=v=>{if(Array.isArray(v)){if(v.length===2&&typeof v[0]==="string"&&typeof v[1]==="string")assert(v[0]&&v[1],"missing translation: "+v);v.forEach(walk)}else if(v&&typeof v==="object")Object.values(v).forEach(walk)};
  walk(WORLDS);walk(PLEDGES);walk(EXAM);
  const lessons=WORLDS.flatMap(w=>w.lessons),ids=lessons.map(l=>l.id);
  assert.strictEqual(new Set(ids).size,ids.length,"duplicate lesson id");
  for(const [el,ls] of Object.entries(COVERS))for(const id of ls.split(" "))assert(ids.includes(id),`${el}: no lesson ${id}`);
  // all elements of the standard's 10 competencies
  [4,5,5,6,8,5,6,4,4,4].forEach((n,c)=>{for(let e=1;e<=n;e++)assert(COVERS[`${c+1}.${e}`],`standard element ${c+1}.${e} not taught`)});
  // exam bank: every lesson examined, every answer taught, nothing copied from practice, no giveaway by length
  assert.deepStrictEqual(Object.keys(EXAM).sort(),[...ids].sort());
  const en=v=>Array.isArray(v)?v.length===2&&typeof v[0]==="string"?v[0]:v.map(en).join("\n"):v&&typeof v==="object"?Object.values(v).map(en).join("\n"):"";
  const practised=new Set(lessons.flatMap(l=>l.games.filter(g=>g.q).map(g=>g.q[0]))),asked=new Set();let long=[0,0];
  for(const l of lessons)for(const vs of EXAM[l.id]){
    assert(vs.length>=(WORLDS[0].lessons.includes(l)?3:2),l.id+": too few variants");
    for(const v of vs){
      assert(v.src&&en([l.cards,l.games]).includes(v.src),`${l.id}: not taught: ${v.q[0]}`);
      assert(!practised.has(v.q[0])&&!asked.has(v.q[0]),"repeated: "+v.q[0]);asked.add(v.q[0]);
      for(const s of [0,1]){const o=v.a.map(a=>a[s]);assert(o.length===4&&new Set(o).size===4,"options: "+v.q[0]);if(o[0].length>Math.max(...o.slice(1).map(x=>x.length)))long[s]++}
    }
  }
  for(const n of long)assert(n/asked.size<.5,"the longest option is right too often");
  const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844}}),errors=[];
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>m.type()==="error"&&errors.push(m.text()));
  p.on("dialog",d=>d.accept());
  const url="file://"+path.join(__dirname,"../www/index.html");
  await p.goto(url);
  // old-app data is migrated, invented seed salons dropped
  await p.evaluate(()=>{localStorage.clear();localStorage.setItem("salon30_govori_v1",JSON.stringify({lang:"fr",stylistName:"Test",streakDates:["2026-01-01"],salons:[{id:2,name:"Coiffure Georges (Lachute)",status:"to_contact"},{id:9,name:"Mine",contact:"450 555-0100",status:"demo"}]}))});
  await p.reload();
  assert.deepStrictEqual(await p.evaluate(()=>[S.lang,S.name,S.days,S.salons.map(s=>[s.name,s.status])]),["fr","Test",["2026-01-01"],[["Mine","trial"]]]);
  // miss: exam question numbers to answer wrong; stop: leave after that many answers
  const solve=({miss=[],stop=1e9}={})=>p.evaluate(({miss,stop})=>{
    let guard=2000;if(!GAMES.spot.real){const real=GAMES.spot;GAMES.spot=g=>{GAMES.spot.g=g;real(g)};GAMES.spot.real=real}
    while(run&&document.querySelector("#stage")&&guard--){
      const s=run.steps[run.i],$=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
      if($("#stage").classList.contains("answered")||s.card){$("#go").click();continue}
      if(s.pledge||s.lobby!==undefined||run.i>=stop&&s.x)break;
      if(s.x){
        const right=t(s.x.a[0]),o=all(".opt").find(o=>(o.textContent===right)!==miss.includes(run.i));o.click();
        if($(".right,.wrong,.fb")||$("#play").textContent.includes(right)!==all(".opt").some(o=>o.textContent===right))throw Error("exam reveals the answer");
        $("#go").click();continue;
      }
      const g=s.g;
      if(g.type==="mc"||g.type==="client")all(".opt").find(o=>o.textContent===t(g.a[0])).click();
      else if(g.type==="tf")all(".opt")[g.v?0:1].click();
      else if(g.type==="order")g.items.forEach((_,i)=>$(`.opt[data-i="${i}"]`).click());
      else if(g.type==="match")g.pairs.forEach((_,i)=>[0,1].forEach(s=>$(`.opt[data-s="${s}"][data-i="${i}"]`).click()));
      else if(g.type==="sort")g.items.forEach((x,i)=>{$(`.opt[data-i="${i}"]`).click();$(`.bin[data-b="${x[1]}"]`).click()});
      else if(g.type==="spot"){g.items.forEach((x,i)=>{if(x[1])$(`.opt[data-i="${i}"]`).click()});$("#go").click()}
      else if(g.lab==="offer"){GAMES.spot.g.items.forEach((x,i)=>{if(x[1])$(`.opt[data-i="${i}"]`).click()});$("#go").click()}
      else if(g.lab==="pay"){const n=$(".q").textContent.replace(/,/g,".").match(/[\d.]*\d/g).map(Number),[h,r]=n,want=(Math.min(h,40)*r+Math.max(0,h-40)*r*1.5).toFixed(2);all(".opt").find(o=>o.textContent.replace(",",".").includes(want)).click()}
      else if(g.lab==="elev"){const want=$(".q").textContent,degs=[0,45,90,180],d=degs.findIndex(d=>want.endsWith(t(CUTS[d])));$("#rng").value=d;$("#rng").dispatchEvent(new Event("input"));$("#go").click()}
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
    await p.reload();e=await ex(w);assert(!e.open&&e.redo.length&&e.wait>3.9*36e5);await locked(w);
    if(!w){
      // an old backup, clean of attempts, does not lift the block
      await p.evaluate(()=>{const x=JSON.parse(JSON.stringify(S));x.exam={};x.seen={};tab="me";render();document.querySelector("#bk").value=JSON.stringify(x);ACT.import();tab="learn";render()});
      e=await ex(0);assert(!e.open&&e.redo.length&&e.n===1);assert(await p.evaluate(()=>Object.keys(S.seen).length)===n);
      // sloppy study does not clear a topic
      await p.click(`.node[data-a=lesson][data-v="${e.redo[0]}"]`);await p.evaluate(()=>{run.mistakes=2});await solve();await close();assert.strictEqual((await ex(0)).redo.length,e.redo.length);
    }
    await redo();e=await ex(w);assert(!e.redo.length&&!e.open);await locked(w); // studied, still has to wait
    await later();
    // leaving mid-exam (Back, or killing the app) counts, with a longer wait; no question comes back
    const second=await exam(w,{stop:2});assert(second.every(id=>!first.includes(id)),"retake repeats questions");
    if(w%2)await p.reload();else{await p.goBack();await p.waitForSelector("#play",{state:"hidden"})}
    e=await ex(w);assert(e.n===2&&!e.won&&!e.open&&e.wait>19.9*36e5&&e.redo.length===WORLDS[w].lessons.filter(l=>second.slice(2).some(id=>id.startsWith(l.id+":"))).length);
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
  // exam questions never leak into practice, and right answers are not always in the same place
  assert(!await p.evaluate(()=>S.weak.some(id=>id.split(":").length>2)));
  const spots=await p.evaluate(()=>{const x=EXAM.pamt_how[0][0];return new Set([...Array(60)].map(()=>opts(x.a).findIndex(o=>o.ok))).size});assert.strictEqual(spots,4);
  // a passed "test out" marks a fresh world done; "ready" cannot come without a passed exam
  assert(!await p.evaluate(()=>clean({ready:true}).ready));
  await p.evaluate(()=>{S.stars={};S.boss={};S.exam={};render()});await exam(3);await close();
  assert.strictEqual(await p.evaluate(()=>Object.keys(S.stars).length),WORLDS[3].lessons.length);
  for(const v of ["offer","pay"]){await p.click("#nav [data-v=practice]");await p.click(`[data-a=lab][data-v=${v}]`);assert.strictEqual((await solve()).mistakes,0,v);await close()}
  for(const tab of ["practice","job","me"])await p.click(`#nav [data-v=${tab}]`);
  await p.click("#nav [data-v=practice]");await p.click("[data-a=mix]");await solve();await close();
  // back button leaves a lesson, not the app
  await p.click("[data-a=mix]");await p.goBack();await p.waitForSelector("#play",{state:"hidden"});
  await p.click("#nav [data-v=job]");await p.fill("#addSalon [name=n]","<img src=x onerror=alert(1)>");await p.click("#addSalon button");
  assert.strictEqual(await p.locator(".salon img").count(),0);
  assert.deepStrictEqual(errors,[]);await b.close();console.log(`ok: ${ids.length} lessons, ${asked.size} exam questions, all taught, standard covered`);
})().catch(e=>{console.error(e);process.exit(1)});
