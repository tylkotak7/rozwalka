// node tools/building-fall.mjs /tmp/three.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {runInNewContext} from 'node:vm';
const THREE=await import(process.argv[2]?pathToFileURL(process.argv[2]).href:'three');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const noop=()=>{};
for(const fps of [15,30,60])for(const side of [-1,0,1,2,3]){
 const corner=side===2,cut=side===3;
 const scored=new Set(),contacts=[];
 const c={isNY:()=>false,mapId:'warszawa',THREE,S:.5,MAXV:150000,objs:[],vx:[],vy:[],vz:[],vcol:[],vmat:[],vobj:[],alive:[],NV:0,
  gravMul:1,quality:2,NET:{on:false},reducedMotion:{matches:false},
  dustHead:0,dustVelocity:[],dustLife:[],dustDuration:[],dustSize:[1],fieldDirty:false,statDirty:false,style3:()=>false,stat:{setMatrixAt:noop},chunks:[],
  M:new THREE.Matrix4(),ONE:new THREE.Vector3(1,1,1),vT:new THREE.Vector3(),vT2:new THREE.Vector3(),
  qT:new THREE.Quaternion(),ZERO:new THREE.Matrix4(),occ:new Map(),occKey:noop,
  dustBurst:noop,materialSound:noop,playFx:noop,rebound8:()=>false,movingPane:noop,spawn:noop,inWater:()=>false,
  groundWave:noop,thump:noop,haptic:noop,noise:noop,shake:0,isDemo:()=>true,
  scoreVoxel(i){assert(!scored.has(i));scored.add(i)},dentChunk(b){if(!b.hit)contacts.push(b.band)}};
 runInNewContext([part('const PLASTER=0,','\n'),part('const paint=(color,material)','\n'),
  part('function obj(name,minLevel','function house(x0,z0)'),
  part('function wiezowiecWaw(','function kioskRuchu('),
  part('function buildingFall(','// Efekt domina:'),part('function shatter(c,n)','function creak(big)'),
  'wiezowiecWaw(-2.5,-2.5,60,"Wieżowiec")'].join('\n'),c);
 const o=c.objs[0],ids=o.ids.filter(i=>c.vy[i]>.5||(!cut&&(corner?c.vx[i]+c.vz[i]>2:side?side*c.vx[i]>1.4:Math.abs(c.vx[i])<1.1)));
 const base=ids.filter(i=>c.vy[i]<.5),sx=base.reduce((s,i)=>s+c.vx[i],0)/(base.length||1);
 const sz=base.reduce((s,i)=>s+c.vz[i],0)/(base.length||1);
 o.hx=-1;o.hz=0;
 assert(c.buildingFall(o,ids,cut?undefined:sx,cut?undefined:sz));
 assert.equal(c.chunks.some(b=>b.band<0),corner);
 assert.equal(c.chunks.flatMap(b=>b.ids).length,ids.length);
 if(Math.abs(side)===1)assert(c.chunks.at(-1).angle>.4);
 if(cut)assert(c.chunks.every(b=>b.resistance<.1));
 assert(c.chunks.length>=3&&c.chunks.length<=8);
 const top=c.chunks.at(-1),lower=c.chunks[0];
 c.updChunks(1/fps);
 if(!corner){
  const panel=c.chunks.find(b=>b.looseFacade);
  assert(panel&&panel.ids.length>=5);
  assert.equal(new Set(c.chunks.flatMap(b=>b.ids)).size,ids.length);
 }
 assert(lower.pos.y<lower.com0.y&&top.pos.y===top.com0.y);
 for(let f=1;f<fps*8&&c.chunks.length;f++){
  c.updChunks(1/fps);
  if(f===fps){
   if(corner)assert(top.pos.z<top.com0.z);
   const drift=top.pos.x-top.com0.x;
   if(side)assert(drift*side<-.1);else assert(Math.abs(drift)<.01);
   assert(top.pos.y<top.com0.y);
  }
  for(const b of c.chunks)assert(Number.isFinite(b.pos.y)&&b.theta<.8);
 }
 assert.equal(c.chunks.length,0);assert.equal(scored.size,ids.length);
 assert(contacts.length>=3);if(corner)assert.equal(contacts[0],-1);
 const main=contacts.filter(b=>b>=0);
 assert.deepEqual(main,[...main].sort((a,b)=>a-b));
}
// Latarnia, wieża ratuszowa, katedra: trzon pęka na sekcje, nie leży jak deska i nie zostawia kikuta.
for(const fps of [20,60]){
 const scored=new Set(),contacts=[];
 const c={isNY:()=>false,mapId:'warszawa',THREE,S:.5,MAXV:150000,objs:[],vx:[],vy:[],vz:[],vcol:[],vmat:[],collapseQ:[],creak:noop,clock:0,LEAVES:-9,vobj:[],alive:[],NV:0,
  gravMul:1,quality:2,NET:{on:false},reducedMotion:{matches:false},
  dustHead:0,dustVelocity:[],dustLife:[],dustDuration:[],dustSize:[1],fieldDirty:false,statDirty:false,style3:()=>false,stat:{setMatrixAt:noop},chunks:[],
  M:new THREE.Matrix4(),ONE:new THREE.Vector3(1,1,1),vT:new THREE.Vector3(),vT2:new THREE.Vector3(),
  qT:new THREE.Quaternion(),ZERO:new THREE.Matrix4(),occ:new Map(),occKey:noop,
  dustBurst:noop,materialSound:noop,playFx:noop,rebound8:()=>false,movingPane:noop,spawn:noop,inWater:()=>false,
  groundWave:noop,thump:noop,haptic:noop,noise:noop,shake:0,isDemo:()=>true,
  scoreVoxel(i){assert(!scored.has(i));scored.add(i)},dentChunk(b){if(!b.hit)contacts.push(b.band)}};
 runInNewContext([part('const PLASTER=0,','\n'),part('const paint=(color,material)','\n'),
  part('function obj(name,minLevel','function house(x0,z0)'),
  part('function wiezowiecWaw(','function kioskRuchu('),
  part('const BLOCK_FALL=','\n'),part('function buildingFall(','// Efekt domina:'),part('function shatter(c,n)','function creak(big)'),
  'wiezowiecWaw(-2.5,-2.5,60,"Wieżowiec")'].join('\n'),c);
 const o=c.objs[0];o.name='Latarnia morska';o.facade=null;o.skins=null;o.room=null;
 const ids=o.ids.filter(i=>c.vy[i]>.5||c.vx[i]>1);
 o.hx=1;o.hz=0;o.cx=0;o.cz=0;
 assert(c.landmarkFall(o,ids));
 const all=[...c.collapseQ.map(q=>q[0]),...c.chunks.flatMap(b=>b.ids)];
 assert.equal(new Set(all).size,ids.length);assert.equal(all.length,ids.length);
 assert(c.chunks.length>=3&&c.chunks.every(b=>b.mode==='bend'));
 const top=c.chunks.at(-1),low=c.chunks[0];let bent=0;
 for(let f=0;f<fps*9&&c.chunks.length;f++){c.updChunks(1/fps);
  if(top.mode==='bend')bent=Math.max(bent,low.q.angleTo(top.q));
  for(const b of c.chunks)assert(Number.isFinite(b.pos.y));}
 assert.equal(c.chunks.length,0,'coś zostało w powietrzu');
 assert.equal(scored.size+c.collapseQ.length,ids.length);
 assert(bent>.2,'wieża pada jak sztywna deska');
}
console.log('OK: Warsaw tower, wall fold, corner, shear and symmetric support loss, floor order, no duplicate scores at 15/30/60 FPS');
