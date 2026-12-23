// Plays the whole app in a headless browser, answering correctly. Run: node tools/check.js
const {chromium}=require("playwright"),assert=require("assert"),path=require("path");
const {WORLDS}=require("../www/content.js");
(async()=>{
  for(const w of WORLDS)for(const l of w.lessons){
    const walk=v=>{if(Array.isArray(v)){if(v.length===2&&typeof v[0]==="string")assert(v[0]&&v[1],"missing translation: "+v);v.forEach(walk)}else if(v&&typeof v==="object")Object.values(v).forEach(walk)};walk(l);
  }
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
      const g=s.g;
      if(g.type==="mc"||g.type==="client")all(".opt").find(o=>o.textContent===t(g.a[0])).click();
      else if(g.type==="tf")all(".opt")[g.v?0:1].click();
      else if(g.type==="order")g.items.forEach((_,i)=>$(`.opt[data-i="${i}"]`).click());
      else if(g.type==="match")g.pairs.forEach((_,i)=>[0,1].forEach(s=>$(`.opt[data-s="${s}"][data-i="${i}"]`).click()));
      else if(g.lab==="elev"){const want=$(".q").textContent,degs=[0,45,90,180],d=degs.findIndex(d=>want.endsWith(t(CUTS[d])));$("#rng").value=d;$("#rng").dispatchEvent(new Event("input"));$("#go").click()}
      else if(g.lab==="wheel"){const bad=$(".q span").style.color;const cols=all(".wheel path").map(x=>{const d=document.createElement("i");d.style.color=x.getAttribute("fill");return d.style.color});$(`.wheel g[data-i="${(cols.indexOf(bad)+3)%6}"]`).dispatchEvent(new MouseEvent("click",{bubbles:true}))}
      else{const [a,z]=all(".swatch b").map(x=>+x.textContent);$(`.opt[data-v="${{0:10,2:20,3:30,4:40}[z-a]}"]`).click()}
    }
    return {mistakes:run?run.mistakes:-1,open:!!document.querySelector(".end")};
  });
  const close=async()=>{await p.click(".end [data-a=quit]");await p.waitForSelector("#play",{state:"hidden"})};
  for(let w=0;w<WORLDS.length;w++){
    for(let l=0;l<WORLDS[w].lessons.length;l++){
      await p.click(`.node[data-a=lesson][data-v="${w}-${l}"]`);
      assert.deepStrictEqual(await solve(),{mistakes:0,open:true},`lesson ${w}-${l}`);await close();
    }
    await p.click(`.node.boss[data-v="${w}"]`);assert.deepStrictEqual(await solve(),{mistakes:0,open:true},"boss "+w);await close();
  }
  assert.strictEqual(await p.evaluate(()=>Object.values(S.stars).filter(x=>x===3).length),30);
  for(const tab of ["practice","job","me"])await p.click(`#nav [data-v=${tab}]`);
  await p.click("#nav [data-v=practice]");await p.click("[data-a=mix]");await solve();await close();
  // back button leaves a lesson, not the app
  await p.click("[data-a=mix]");await p.goBack();await p.waitForSelector("#play",{state:"hidden"});
  await p.click("#nav [data-v=job]");await p.fill("#addSalon [name=n]","<img src=x onerror=alert(1)>");await p.click("#addSalon button");
  assert.strictEqual(await p.locator(".salon img").count(),0);
  assert.deepStrictEqual(errors,[]);await b.close();console.log("ok: 30 lessons + 5 bosses");
})().catch(e=>{console.error(e);process.exit(1)});
