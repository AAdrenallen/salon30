// Plays the whole app in a headless browser, answering correctly. Run: node tools/check.js
const {chromium}=require("playwright"),assert=require("assert"),path=require("path");
const {WORLDS,COVERS,PLEDGES}=require("../www/content.js");
(async()=>{
  const walk=v=>{if(Array.isArray(v)){if(v.length===2&&typeof v[0]==="string"&&typeof v[1]==="string")assert(v[0]&&v[1],"missing translation: "+v);v.forEach(walk)}else if(v&&typeof v==="object")Object.values(v).forEach(walk)};
  walk(WORLDS);walk(PLEDGES);
  const lessons=WORLDS.flatMap(w=>w.lessons),ids=lessons.map(l=>l.id);
  assert.strictEqual(new Set(ids).size,ids.length,"duplicate lesson id");
  for(const [el,ls] of Object.entries(COVERS))for(const id of ls.split(" "))assert(ids.includes(id),`${el}: no lesson ${id}`);
  // all elements of the standard's 10 competencies
  [4,5,5,6,8,5,6,4,4,4].forEach((n,c)=>{for(let e=1;e<=n;e++)assert(COVERS[`${c+1}.${e}`],`standard element ${c+1}.${e} not taught`)});
  const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844}}),errors=[];
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>m.type()==="error"&&errors.push(m.text()));
  p.on("dialog",d=>d.accept());
  const url="file://"+path.join(__dirname,"../www/index.html");
  await p.goto(url);
  // old-app data is migrated, invented seed salons dropped
  await p.evaluate(()=>{localStorage.clear();localStorage.setItem("salon30_govori_v1",JSON.stringify({lang:"fr",stylistName:"Test",streakDates:["2026-01-01"],salons:[{id:2,name:"Coiffure Georges (Lachute)",status:"to_contact"},{id:9,name:"Mine",contact:"450 555-0100",status:"demo"}]}))});
  await p.reload();
  assert.deepStrictEqual(await p.evaluate(()=>[S.lang,S.name,S.days,S.salons.map(s=>[s.name,s.status])]),["fr","Test",["2026-01-01"],[["Mine","trial"]]]);
  const solve=()=>p.evaluate(()=>{
    let guard=2000;
    while(run&&document.querySelector("#stage")&&guard--){
      const s=run.steps[run.i],$=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
      if($("#stage").classList.contains("answered")||s.card){$("#go").click();continue}
      if(s.pledge)break;
      const g=s.g;
      if(g.type==="mc"||g.type==="client")all(".opt").find(o=>o.textContent===t(g.a[0])).click();
      else if(g.type==="tf")all(".opt")[g.v?0:1].click();
      else if(g.type==="order")g.items.forEach((_,i)=>$(`.opt[data-i="${i}"]`).click());
      else if(g.type==="match")g.pairs.forEach((_,i)=>[0,1].forEach(s=>$(`.opt[data-s="${s}"][data-i="${i}"]`).click()));
      else if(g.type==="sort")g.items.forEach((x,i)=>{$(`.opt[data-i="${i}"]`).click();$(`.bin[data-b="${x[1]}"]`).click()});
      else if(g.type==="spot"){g.items.forEach((x,i)=>{if(x[1])$(`.opt[data-i="${i}"]`).click()});$("#go").click()}
      else if(g.lab==="pay"){const n=$(".q").textContent.replace(/,/g,".").match(/[\d.]*\d/g).map(Number),[h,r]=n,want=(Math.min(h,40)*r+Math.max(0,h-40)*r*1.5).toFixed(2);all(".opt").find(o=>o.textContent.replace(",",".").includes(want)).click()}
      else if(g.lab==="elev"){const want=$(".q").textContent,degs=[0,45,90,180],d=degs.findIndex(d=>want.endsWith(t(CUTS[d])));$("#rng").value=d;$("#rng").dispatchEvent(new Event("input"));$("#go").click()}
      else if(g.lab==="wheel"){const bad=$(".q span").style.color;const cols=all(".wheel path").map(x=>{const d=document.createElement("i");d.style.color=x.getAttribute("fill");return d.style.color});$(`.wheel g[data-i="${(cols.indexOf(bad)+3)%6}"]`).dispatchEvent(new MouseEvent("click",{bubbles:true}))}
      else{const [a,z]=all(".swatch b").map(x=>+x.textContent);$(`.opt[data-v="${{0:10,2:20,3:30,4:40}[z-a]}"]`).click()}
    }
    return {mistakes:run?run.mistakes:-1,open:!!document.querySelector(".end")};
  });
  const close=async()=>{await p.click(".end [data-a=quit]");await p.waitForSelector("#play",{state:"hidden"})};
  // gate: exam and sign-up quests stay locked until the briefing is done
  assert(await p.locator('.node.boss[data-v="0"]').isDisabled());
  await p.click("#nav [data-v=job]");assert(await p.locator('[data-a=quest][data-v="11"]').isDisabled());await p.click("#nav [data-v=learn]");
  for(let w=0;w<WORLDS.length;w++){
    for(const l of WORLDS[w].lessons){
      await p.click(`.node[data-a=lesson][data-v="${l.id}"]`);
      assert.deepStrictEqual(await solve(),{mistakes:0,open:true},l.id);await close();
    }
    await p.click(`.node.boss[data-v="${w}"]`);assert.deepStrictEqual(await solve(),{mistakes:0,open:true},"boss "+w);
    if(w)await close();else{
      await p.click(".end [data-a=pledge]");const opts=p.locator("#stage .opt");
      for(let i=0;i<PLEDGES.length;i++){assert(await p.locator("#go").isDisabled());await opts.nth(i).click()}
      await p.click("#go");await p.waitForSelector("#play",{state:"hidden"});
      assert(await p.evaluate(()=>S.ready));assert(!await p.locator('[data-a=quest][data-v="11"]').isDisabled());
      await p.click("#nav [data-v=learn]");
    }
  }
  assert.strictEqual(await p.evaluate(()=>Object.values(S.stars).filter(x=>x===3).length),ids.length);
  // one miss fails the PAMT exam; a passed "test out" marks a fresh world done
  await p.click('.node.boss[data-v="0"]');await p.evaluate(()=>{run.mistakes=1});await solve();assert((await p.textContent(".end h1")).length&&!await p.locator(".end [data-a=pledge]").count());await close();
  await p.evaluate(()=>{S.stars={};S.boss={};render()});await p.click('.node.boss[data-v="3"]');await solve();await close();
  assert.strictEqual(await p.evaluate(()=>Object.keys(S.stars).length),WORLDS[3].lessons.length);
  for(const tab of ["practice","job","me"])await p.click(`#nav [data-v=${tab}]`);
  await p.click("#nav [data-v=practice]");await p.click("[data-a=mix]");await solve();await close();
  // back button leaves a lesson, not the app
  await p.click("[data-a=mix]");await p.goBack();await p.waitForSelector("#play",{state:"hidden"});
  await p.click("#nav [data-v=job]");await p.fill("#addSalon [name=n]","<img src=x onerror=alert(1)>");await p.click("#addSalon button");
  assert.strictEqual(await p.locator(".salon img").count(),0);
  assert.deepStrictEqual(errors,[]);await b.close();console.log(`ok: ${ids.length} lessons, ${WORLDS.length} exams, standard covered`);
})().catch(e=>{console.error(e);process.exit(1)});
