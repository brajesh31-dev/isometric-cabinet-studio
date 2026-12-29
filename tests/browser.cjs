const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/isometric-cabinet-studio/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const cell=(x,y)=>l("cells").locator('button[data-x="'+x+'"][data-y="'+y+'"]');
  const geom=async(n,first,last)=>{
    const a=await l("faces").locator("polygon").evaluateAll(es=>es.map(e=>({
      cube:e.dataset.cube,kind:e.dataset.kind,
      points:Array.from({length:e.points.numberOfItems},(_,i)=>{
        const p=e.points.getItem(i);return [p.x,p.y];
      }),fill:getComputedStyle(e).fill,stroke:getComputedStyle(e).stroke
    })));
    assert.equal(a.length,n);
    for(const p of a){
      assert.equal(p.points.length,4);assert.notEqual(p.fill,"none");
      assert.notEqual(p.stroke,"none");
    }
    assert.deepEqual({cube:a[0].cube,kind:a[0].kind,points:a[0].points},first);
    assert.deepEqual({cube:a.at(-1).cube,kind:a.at(-1).kind,points:a.at(-1).points},last);
    const depths=a.map(p=>p.cube.split(",").map(Number).reduce((x,y)=>x+y));
    assert.deepEqual(depths,[...depths].sort((x,y)=>x-y));
  };
  await text("applied","stair / 0°");await text("count",6);await text("face-count",12);
  await geom(12,{cube:"0,0,0",kind:"v",points:[[162,239],[200,258],[200,220],[162,201]]},
    {cube:"2,0,2",kind:"top",points:[[276,144],[314,163],[276,182],[238,163]]});
  assert.equal(await l("cells").locator("button").count(),9);
  await cell(0,0).focus();await page.keyboard.press("Space");
  assert.equal(await cell(0,0).getAttribute("aria-pressed"),"false");
  assert.equal(await cell(0,0).evaluate(e=>e===document.activeElement),true);
  await text("draft-count",5);await text("count",6);
  await l("rotate").click();await text("draft-orientation","90°");
  if(width<=390)await l("apply").tap();else await l("apply").click();
  await text("applied","stair / 90°");await text("count",5);await text("face-count",10);
  await geom(10,{cube:"2,1,0",kind:"u",points:[[276,296],[238,315],[238,277],[276,258]]},
    {cube:"2,2,2",kind:"top",points:[[200,182],[238,201],[200,220],[162,201]]});
  await l("undo").click();await text("count",6);await text("applied","stair / 0°");
  await l("layer").focus();await page.keyboard.press("End");
  assert.equal(await l("layer").inputValue(),"2");
  assert.equal(await cell(2,0).getAttribute("aria-pressed"),"true");
  await cell(2,0).click();await text("draft-count",5);await l("apply").click();
  await text("count",5);await l("reset").click();await text("count",6);
  assert.equal(await l("layer").inputValue(),"0");
  assert.equal(await l("undo").isDisabled(),true);await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=arch"]').click();
  await text("applied","arch / 0°");await text("count",7);await text("face-count",15);
  await geom(15,{cube:"0,1,0",kind:"u",points:[[200,258],[162,277],[162,239],[200,220]]},
    {cube:"2,1,2",kind:"top",points:[[238,163],[276,182],[238,201],[200,182]]});
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1440])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted cabinet journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
