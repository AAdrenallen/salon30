/* Writes www/live/jobs.json: hairdressing job ads in Quebec from the federal Job Bank's public search.
   Run by the workflow twice a day; the app reads the file from the website. Job Bank asks robots for 5 s between pages. */
const fs=require("fs"),path=require("path");
require("../www/near.js");
const OUT=path.join(__dirname,"../www/live/jobs.json"),LIVE=process.env.LIVE_URL,BASE="https://www.guichetemplois.gc.ca";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ENT={amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" ",eacute:"é",egrave:"è",agrave:"à",rsquo:"’"};
const text=s=>s.replace(/<[^>]+>/g," ").replace(/&(#x?[\da-f]+|\w+);/gi,(m,e)=>e[0]==="#"?String.fromCodePoint(e[1]==="x"?parseInt(e.slice(2),16):+e.slice(1)):ENT[e]??m).replace(/\s+/g," ").trim();
const plain=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\bste?\b/g,m=>m==="ste"?"sainte":"saint").replace(/[^a-z]+/g," ").trim();
const PLACES=new Map(NEAR.places.map(p=>[plain(p[0]),p]));
const MONTHS=["janvier","fevrier","mars","avril","mai","juin","juillet","aout","septembre","octobre","novembre","decembre"];
function parseList(html){
  return [...html.matchAll(/<article id="article-(\d+)"([^]*?)<\/article>/g)].map(([,id,a])=>{
    const li=c=>text((a.match(new RegExp(`<li class="${c}">([^]*?)</li>`))||[])[1]||"");
    const [,c="",prov]=li("location").match(/^(?:Emplacement\s*)?(.*?)\s*\((\w\w)\)/)||[],[,dd,mm,yy]=li("date").match(/(\d+)\S* (\S+) (\d{4})/)||[];
    const m=MONTHS.indexOf(plain(mm||""))+1,p=PLACES.get(plain(c));
    return{id,t:text((a.match(/class="noctitle">([^]*?)<\/span>/)||[])[1]||""),e:li("business"),c,prov,pay:li("salary").replace(/^Salaire\s*:?\s*/,""),d:m?`${yy}-${String(m).padStart(2,"0")}-${dd.padStart(2,"0")}`:"",...(p?{x:p[1],y:p[2]}:{})};
  }).filter(j=>j.prov==="QC"&&j.t&&j.e);
}
function parseAd(html){
  const prop=n=>{const m=html.match(new RegExp(`<(\\w+)[^>]*property="${n}"[^>]*>([^]*?)</\\1>`));return m?text(m[2]):""};
  const all=prop("description"),pick=(a,z)=>(all.match(new RegExp(a+"\\s*([^]*?)(?=\\s(?:"+z+"):|$)"))||[])[1]||"";
  const heads="[A-ZÉ][^.:]{3,70}";
  const exp=pick("Expérience:",heads).replace(/\.$/,""),edu=pick("Études:",heads).replace(/\.$/,"");
  return{exp:exp.slice(0,80),edu:edu.slice(0,120),duties:pick("Tâches:",heads).slice(0,500),when:prop("specialCommitments").slice(0,120),type:prop("employmentType").slice(0,40),end:(html.match(/property="validThrough"[^>]*>\s*(\d{4}-\d\d-\d\d)/)||[])[1]||""};
}
async function get(u){const r=await fetch(u,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(r.status+" "+u);return r.text()}
async function main(){
  let old={jobs:[]};
  for(const f of [()=>LIVE?get(LIVE):"",()=>fs.readFileSync(OUT,"utf8")])try{const j=JSON.parse(await f());if(Array.isArray(j.jobs)){old=j;break}}catch{}
  const found=new Map();
  for(const q of ["coiffeur","barbier","salon de coiffure"]){
    for(const page of [1,2])try{
      const list=parseList(await get(`${BASE}/jobsearch/rechercheemplois?searchstring=${encodeURIComponent(q)}&fprov=QC&sort=D&page=${page}`));
      for(const j of list)if(/coiff|barb|hair/i.test(j.t+" "+j.e)&&!/toilett|animaux/i.test(j.t))found.set(j.id,j);
      if(list.length<20)break;
      await sleep(5000);
    }catch(e){console.log("list:",e.message);break}
    await sleep(5000);
  }
  if(!found.size){console.log("no ads read, keeping the last list");for(const j of old.jobs)found.set(j.id,j)}
  const was=new Map(old.jobs.map(j=>[j.id,j])),near=j=>j.x===undefined?1e9:Math.hypot(j.x,j.y);
  let n=0;
  // details only for ads she could drive to; ads already read are not fetched again
  for(const j of [...found.values()].sort((a,b)=>near(a)-near(b))){
    const o=was.get(j.id);
    if(o&&o.exp!==undefined){Object.assign(j,Object.fromEntries(["exp","edu","duties","when","type","end"].map(k=>[k,o[k]])));continue}
    if(near(j)>90||n>=(+process.env.MAX||40))continue;
    n++;await sleep(5000);
    try{Object.assign(j,parseAd(await get(`${BASE}/rechercheemplois/offredemploi/${j.id}`)))}catch(e){console.log("ad:",e.message)}
  }
  const today=new Date().toISOString().slice(0,10),jobs=[...found.values()].filter(j=>!j.end||j.end>=today).sort((a,b)=>b.d.localeCompare(a.d));
  fs.mkdirSync(path.dirname(OUT),{recursive:true});fs.writeFileSync(OUT,JSON.stringify({at:Date.now(),jobs}));
  console.log(jobs.length+" ads, "+n+" read in full");
}
module.exports={parseList,parseAd};
if(require.main===module)main();
