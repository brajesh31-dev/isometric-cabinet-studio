import{SCENES,initial,layout,toggle,createHistory}from "./model.mjs";
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search).get("study");
const history=createHistory(initial(query));
const scene=$("scene"),layer=$("layer"),cells=$("cells"),ns="http://www.w3.org/2000/svg";
let draft=history.current;
function node(tag,attrs){
  const e=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
  return e;
}
function reportDraft(){
  $("draft-count").textContent=String(draft.blocks.length);
  $("draft-orientation").textContent=String(draft.orientation*90)+"°";
  $("draft-status").textContent=JSON.stringify(draft)===JSON.stringify(history.current)?
    "Applied settings":"Draft differs from applied settings";
}
function drawDraft(){
  cells.replaceChildren();
  const z=Number(layer.value);
  for(let y=0;y<3;y++)for(let x=0;x<3;x++){
    const button=document.createElement("button");button.type="button";
    const point=[x,y,z],on=()=>draft.blocks.some(p=>p.join(",")===point.join(","));
    button.dataset.x=String(x);button.dataset.y=String(y);button.dataset.z=String(z);
    button.setAttribute("aria-label","X "+x+", Y "+y+", layer "+z);
    button.setAttribute("aria-pressed",String(on()));button.textContent=on()?"■":"·";
    button.addEventListener("click",()=>{
      draft=toggle(draft,point);button.setAttribute("aria-pressed",String(on()));
      button.textContent=on()?"■":"·";reportDraft();
    });
    cells.append(button);
  }
  reportDraft();
}
function paint(){
  const m=layout(history.current),out=$("faces");out.replaceChildren();
  for(const f of m.faces){
    out.append(node("polygon",{points:f.points.map(p=>p.join(",")).join(" "),
      "data-cube":f.cube.join(","),"data-kind":f.kind,class:"face-"+f.kind}));
  }
  $("applied").textContent=m.state.scene+" / "+m.state.orientation*90+"°";
  $("count").textContent=String(m.count);$("face-count").textContent=String(m.faceCount);
  $("empty").textContent=m.count===0?"No occupied cells":"";
  $("coordinates").textContent=m.state.blocks.map(p=>"("+p.join(",")+")").join(" · ")||"None";
  $("undo").disabled=!history.canUndo;
}
function sync(){
  draft=history.current;scene.value=draft.scene;drawDraft();paint();
}
scene.addEventListener("change",()=>{draft=layout(initial(scene.value)).state;drawDraft();});
layer.addEventListener("change",drawDraft);
$("rotate").addEventListener("click",()=>{
  draft={...draft,orientation:(draft.orientation+1)%4};reportDraft();
});
$("apply").addEventListener("click",()=>{history.apply(draft);sync();});
$("undo").addEventListener("click",()=>{history.undo();sync();});
$("reset").addEventListener("click",()=>{history.reset();layer.value="0";sync();});
sync();
