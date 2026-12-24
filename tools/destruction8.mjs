// node tools/destruction8.mjs [three.module.mjs]
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {runInNewContext} from 'node:vm';
const THREE=await import(process.argv[2]?pathToFileURL(process.argv[2]).href:'three');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function part(a,b){
 const start=html.indexOf(a),end=html.indexOf(b,start);
 assert(start>=0&&end>start,a);return html.slice(start,end);
}
const scene=new THREE.Scene(),cellMap=new Map(),notes=[],chunks=[];
const c={THREE,scene,cellMap,chunks,S:.5,clock:1,state:'play',NET:{on:false},netRemote:false,P:{dash:1},
 vx:[],vy:[],vz:[],vmat:[],alive:[],cix:[],ciy:[],ciz:[],reducedMotion:{matches:false},
 destructionLevel:()=>4,inWater:()=>false,noise:(v,f)=>notes.push(f),ring:()=>{},
 materialSound:()=>{},playFx:()=>false,dustBurst:()=>{},makeChunk:(o,ids)=>chunks.push(ids)};
runInNewContext([part('const PLASTER=0,','\n'),part('const cellKey=', '\n'),
 part('const fracture8=', 'function collapseEffects('),part('function resultPose8()', 'function updModels('),
 'this.fx=fracture8;this.key=cellKey;'].join('\n'),c);
const wall={id:1,total:121,facade:true,minLevel:2,x0:0,x1:5.5,z0:0,z1:5.5,cz:2.75,ids:[]};
for(let y=0;y<11;y++)for(let x=0;x<11;x++){
 const i=wall.ids.length;wall.ids.push(i);
 c.vx.push(x*.5+.25);c.vy.push(y*.5+.25);c.vz.push(.25);c.cix.push(x);c.ciy.push(y);c.ciz.push(0);
 c.alive.push(1);c.vmat.push(2);cellMap.set(c.key(1,x,y,0),i);
}
c.fx.hit(wall,5);c.fx.update();const lines=scene.children[0];
assert.equal(lines.count,0);c.clock+=.05;c.fx.update();assert.equal(lines.count,2);
c.clock+=.2;c.fx.update();assert(lines.count>2);assert.equal(chunks[0].length,5);
c.NET.on=true;c.fx.hit(wall,5);assert.equal(chunks.length,1);
c.fx.clear();assert.equal(lines.count,0);
for(const id of [1,2,3,4]){c.vmat.fill(id);c.clock++;c.fx.sound(wall)}
assert(notes.includes(4100)&&notes.includes(115)&&notes.includes(620)&&notes.includes(920));
const slab={ids:wall.ids.slice(0,8),mode:'free',pos:new THREE.Vector3(),vel:new THREE.Vector3(1,-12,1),w:new THREE.Vector3(),age:.6};
assert(c.rebound8(slab,.1));assert(slab.vel.y>0);slab.vel.y=-6;assert(!c.rebound8(slab,.1));
c.state='end';c.reportRun={age:560,pose:1};assert.equal(c.resultPose8(),1);
c.reportRun.pose=-1;assert.equal(c.resultPose8(),-1);c.reducedMotion.matches=true;assert.equal(c.resultPose8(),0);
console.log('OK: cracks, panel, multiplayer guard, audio, bounce, reaction and reduced motion');
