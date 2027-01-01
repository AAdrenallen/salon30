// Draws every emoji the app uses into one sprite (www/emoji.webp) plus its index (www/emoji.js), so all phones show the same art.
// Art: Microsoft Fluent Emoji, MIT licence. Run after adding an emoji:
//   npm pack @iconify-json/fluent-emoji @iconify-json/fluent-emoji-flat, unpack both, then: node tools/emoji.js <3D folder>/icons.json <flat folder>/chars.json
const fs=require("fs"),path=require("path"),www=path.join(__dirname,"../www/");
const RE=/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*/gu,TEXT=/^[©↔↗★☆▶]$/;
const used=()=>[...new Set(["app","content","more","salon","exam","micro","career","find"].flatMap(f=>fs.readFileSync(www+f+".js","utf8").match(RE)||[]))].filter(e=>!TEXT.test(e)).concat("⭐").filter((e,i,a)=>a.indexOf(e)===i).sort();
module.exports={used};
if(require.main===module)(async()=>{
  const {icons,aliases={}}=JSON.parse(fs.readFileSync(process.argv[2])),chars=JSON.parse(fs.readFileSync(process.argv[3])),list=used(),COL=14,S=160;
  const body=e=>{const cp=[...e].map(c=>c.codePointAt(0).toString(16)),n=chars[cp.join("-")]||chars[cp.filter(c=>c!=="fe0f").join("-")];const b=(icons[n]||icons[aliases[n]?.parent])?.body;if(!b)throw Error("no art for "+e+" "+n);return b};
  // ids are unique per drawing in the source set, so they can share one page
  const {chromium}=require("playwright"),b=await chromium.launch(),rows=Math.ceil(list.length/COL),p=await b.newPage({viewport:{width:COL*S,height:rows*S}});
  await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${COL},${S}px)">`+list.map(e=>`<svg width="${S}" height="${S}" viewBox="-1 -1 34 34">${body(e)}</svg>`).join(""));
  const png=await p.screenshot({omitBackground:true});
  const webp=await p.evaluate(async src=>{const i=new Image;i.src=src;await i.decode();const c=document.createElement("canvas");c.width=i.width;c.height=i.height;c.getContext("2d").drawImage(i,0,0);return c.toDataURL("image/webp",.86).split(",")[1]},"data:image/png;base64,"+png.toString("base64"));
  fs.writeFileSync(www+"emoji.webp",Buffer.from(webp,"base64"));
  fs.writeFileSync(www+"emoji.js","// made by tools/emoji.js: the drawings in emoji.webp, left to right, "+COL+" per row\nconst EMOJI="+JSON.stringify(list)+";\n");
  await b.close();console.log(list.length,"emoji,",(webp.length*.75/1024|0)+" KB");
})();
