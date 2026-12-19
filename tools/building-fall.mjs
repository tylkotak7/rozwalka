// node tools/building-fall.mjs /tmp/three.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {runInNewContext} from 'node:vm';
const THREE=await import(process.argv[2]?pathToFileURL(process.argv[2]).href:'three');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const noop=()=>{};
for(const fps of [15,30,60])for(const side of [-1,0,1]){
 const scored=new Set(),contacts=[];
 const c={isNY:()=>false,mapId:'warszawa',THREE,S:.5,MAXV:150000,objs:[],vx:[],vy:[],vz:[],vcol:[],vmat:[],vobj:[],alive:[],NV:0,
  gravMul:1,fieldDirty:false,statDirty:false,style3:()=>false,stat:{setMatrixAt:noop},chunks:[],
  M:new THREE.Matrix4(),ONE:new THREE.Vector3(1,1,1),vT:new THREE.Vector3(),vT2:new THREE.Vector3(),
  qT:new THREE.Quaternion(),ZERO:new THREE.Matrix4(),occ:new Map(),occKey:noop,
  dustBurst:noop,materialSound:noop,rebound8:()=>false,movingPane:noop,spawn:noop,inWater:()=>false,
  groundWave:noop,thump:noop,haptic:noop,noise:noop,shake:0,isDemo:()=>true,
  scoreVoxel(i){assert(!scored.has(i));scored.add(i)},dentChunk(b){if(!b.hit)contacts.push(b.band)}};
 runInNewContext([part('const PLASTER=0,','\n'),part('const paint=(color,material)','\n'),
  part('function obj(name,minLevel','function house(x0,z0)'),
  part('function wiezowiecWaw(','function kioskRuchu('),
  part('function buildingFall(','// Efekt domina:'),part('function shatter(c,n)','function creak(big)'),
  'wiezowiecWaw(-2.5,-2.5,60,"Wieżowiec")'].join('\n'),c);
 const o=c.objs[0],ids=o.ids.filter(i=>c.vy[i]>.5||(side?side*c.vx[i]>1.4:Math.abs(c.vx[i])<1.1));
 const base=ids.filter(i=>c.vy[i]<.5),sx=base.reduce((s,i)=>s+c.vx[i],0)/base.length;
 assert(c.buildingFall(o,ids,sx,0));
 assert(c.chunks.length>=3&&c.chunks.length<=8);
 const top=c.chunks.at(-1),lower=c.chunks[0];
 c.updChunks(1/fps);
 assert(lower.pos.y<lower.com0.y&&top.pos.y===top.com0.y);
 for(let f=1;f<fps*8&&c.chunks.length;f++){
  c.updChunks(1/fps);
  if(f===fps){
   const drift=top.pos.x-top.com0.x;
   if(side)assert(drift*side<-.1);else assert(Math.abs(drift)<.01);
   assert(top.pos.y<top.com0.y);
  }
  for(const b of c.chunks)assert(Number.isFinite(b.pos.y)&&b.theta<.3);
 }
 assert.equal(c.chunks.length,0);assert.equal(scored.size,ids.length);
 assert(contacts.length>=3);assert.deepEqual(contacts,[...contacts].sort((a,b)=>a-b));
}
console.log('OK: Warsaw tower, mirrored and symmetric support loss, floor order, no duplicate scores at 15/30/60 FPS');
