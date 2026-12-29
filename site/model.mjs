const freeze=a=>Object.freeze(a.map(p=>Object.freeze(p)));
export const SCENES=Object.freeze({
  stair:freeze([[0,0,0],[1,0,0],[2,0,0],[1,0,1],[2,0,1],[2,0,2]]),
  arch:freeze([[0,1,0],[2,1,0],[0,1,1],[2,1,1],[0,1,2],[1,1,2],[2,1,2]]),
  stack:freeze([[1,1,0],[0,1,0],[2,1,0],[1,0,0],[1,2,0],[1,1,1],[1,1,2]]),
  shelf:freeze([[0,0,0],[1,0,0],[2,0,0],[0,1,0],[1,1,0],[2,1,0],[0,0,1],[2,1,1]])
});
const key=p=>p.join(",");
export function initial(scene="stair"){
  const name=Object.hasOwn(SCENES,scene)?scene:"stair";
  return {scene:name,orientation:0,blocks:SCENES[name].map(p=>[...p])};
}
export function normalize(s){
  const base=initial(s.scene),n=Number(s.orientation),seen=new Set();
  const blocks=Array.isArray(s.blocks)?s.blocks.filter(p=>{
    if(!Array.isArray(p)||p.length!==3||!p.every(v=>Number.isInteger(v)&&v>=0&&v<=2))
      return false;
    if(seen.has(key(p)))return false;
    seen.add(key(p));return true;
  }).map(p=>[...p]):base.blocks;
  blocks.sort((a,b)=>key(a).localeCompare(key(b)));
  return {scene:base.scene,orientation:Number.isFinite(n)?((Math.round(n)%4)+4)%4:0,blocks};
}
export function turn([x,y,z],orientation){
  return [[x,y,z],[2-y,x,z],[2-x,2-y,z],[y,2-x,z]][orientation];
}
export function project([u,v,z]){return [200+38*(u-v),220+19*(u+v)-38*z];}
const SIDES=Object.freeze([
  {kind:"u",step:[1,0,0],corners:[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]},
  {kind:"v",step:[0,1,0],corners:[[0,1,0],[1,1,0],[1,1,1],[0,1,1]]},
  {kind:"top",step:[0,0,1],corners:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]}
]);
export function layout(state){
  const s=normalize(state),view=s.blocks.map(p=>turn(p,s.orientation));
  const occupied=new Set(view.map(key));
  view.sort((a,b)=>a.reduce((x,y)=>x+y)-b.reduce((x,y)=>x+y)||key(a).localeCompare(key(b)));
  const faces=[];
  for(const p of view)for(const side of SIDES){
    if(occupied.has(key(p.map((v,i)=>v+side.step[i]))))continue;
    faces.push({cube:[...p],kind:side.kind,
      points:side.corners.map(c=>project(p.map((v,i)=>v+c[i])))});
  }
  return {state:s,view,faces,count:view.length,faceCount:faces.length};
}
export function toggle(state,point){
  const s=normalize(state);
  if(!Array.isArray(point)||point.length!==3||!point.every(v=>Number.isInteger(v)&&v>=0&&v<=2))
    return s;
  const i=s.blocks.findIndex(p=>key(p)===key(point));
  if(i<0)s.blocks.push([...point]);else s.blocks.splice(i,1);
  return normalize(s);
}
export function createHistory(base=initial()){
  let current=normalize(base),past=[];
  return{
    get current(){return normalize(current);},
    get canUndo(){return past.length>0;},
    apply(next){
      next=normalize(next);
      if(JSON.stringify(next)===JSON.stringify(current))return false;
      past=[...past,current].slice(-30);current=next;return true;
    },
    undo(){if(!past.length)return false;current=past.pop();return true;},
    reset(){past=[];current=normalize(initial());}
  };
}
