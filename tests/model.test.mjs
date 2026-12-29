import assert from "node:assert/strict";
import{test}from "node:test";
import{SCENES,initial,layout,toggle,turn,project,normalize,createHistory}from "../site/model.mjs";
// Independent occupancy oracle rotates by repeated 90 degree index moves.
function oracle(blocks,o){
  const view=blocks.map(([x,y,z])=>{
    for(let i=0;i<o;i++)[x,y]=[2-y,x];return [x,y,z];
  });
  const out=[];
  for(const [u,v,z] of view){
    for(const [kind,adj] of [["u",[u+1,v,z]],["v",[u,v+1,z]],["top",[u,v,z+1]]]){
      if(!view.some(p=>p.every((n,i)=>n===adj[i])))out.push([u,v,z,kind].join(","));
    }
  }
  return out.sort();
}
function points(c,k){
  const [u,v,z]=c,base=project(c);
  const r=[base[0],base[1]],add=(a,b)=>[r[0]+a,r[1]+b];
  return k==="u"?[add(38,19),add(0,38),add(0,0),add(38,-19)]:
    k==="v"?[add(-38,19),add(0,38),add(0,0),add(-38,-19)]:
    [add(0,-38),add(38,-19),add(0,0),add(-38,-19)];
}
test("all curated scenes, every single-cell edit and four orientations",()=>{
  for(const scene of Object.keys(SCENES))for(let edit=-1;edit<27;edit++){
    const base=initial(scene),p=[edit%3,Math.floor(edit/3)%3,Math.floor(edit/9)];
    const s=edit<0?base:toggle(base,p);
    for(let orientation=0;orientation<4;orientation++){
      const m=layout({...s,orientation}),exp=oracle(s.blocks,orientation);
      assert.equal(m.count,s.blocks.length);assert.equal(m.faceCount,exp.length);
      assert.deepEqual(m.faces.map(f=>[...f.cube,f.kind].join(",")).sort(),exp);
      for(const f of m.faces)assert.deepEqual(f.points,points(f.cube,f.kind));
      const d=m.view.map(p=>p.reduce((a,b)=>a+b));
      assert.deepEqual(d,[...d].sort((a,b)=>a-b));
    }
  }
});
test("empty/full, normalization and history",()=>{
  const e=layout({...initial(),blocks:[]});assert.equal(e.faceCount,0);
  const blocks=Array.from({length:27},(_,i)=>[i%3,Math.floor(i/3)%3,Math.floor(i/9)]);
  assert.equal(layout({...initial(),blocks}).faceCount,27);
  assert.deepEqual(turn([0,1,2],3),[1,2,2]);
  assert.deepEqual(normalize({...initial(),blocks:[[0,0,0],[0,0,0],[5,0,0]]}).blocks,[[0,0,0]]);
  const h=createHistory(),base=h.current;
  assert.equal(h.apply(base),false);assert.equal(h.apply(toggle(base,[0,0,0])),true);
  assert.equal(h.undo(),true);assert.deepEqual(h.current,base);
  h.apply({...base,orientation:3});h.reset();assert.equal(h.canUndo,false);
});
