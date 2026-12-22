// node tools/liberty.mjs [three.module.mjs] — Three.js r160
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {runInNewContext} from 'node:vm';
const THREE=await import(process.argv[2]?pathToFileURL(process.argv[2]).href:'three');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function section(a,b){
 const start=html.indexOf(a),end=html.indexOf(b,start);
 assert(start>=0&&end>start,a);return html.slice(start,end);
}
const noop=()=>{};
const code=[
 section('const inAurora=','const materials='),
 section('const paint=(color,material)','\n'),
 section('function obj(name,minLevel','function box('),
 section('let libertyNY=null;', '// Ekipa telewizyjna'),
 section('const MISSIONS_NY=', 'const MISSIONS_CN='),
 section('function missionProg(', '// Za misję'),
 section('function topple(o,comp,','function updChunks(dt)'),
 section('const STAR3=', "$('mapLiner').onclick"),
 'this.MISSIONS=isDemo()?[]:MISSIONS_NY;this.bounds=worldHalf();nyLiberty(36,38);'
].join('\n');
for(const mode of ['dzik','tornado'])for(const mapId of ['nowyjork','nydemo']){
 const c={in2050:()=>false,Y50_STAR3:[1,1],THREE,mode,mapId,S:.5,MAXV:150000,objs:[],vx:[],vy:[],vz:[],ciy:[],vcol:[],vmat:[],vobj:[],alive:[],NV:0,
  nightLight:noop,NET:{on:false},score:1e12,roundFree:false,mi:13,mDone:13,state:'play',P:{x:36,z:44},
  chunks:[],style3:()=>true,carryPanes:noop,creak:noop,popup:noop,toast:noop,collapseEffects:noop,
  reducedMotion:{matches:false},$:()=>({classList:{remove:noop}}),startCrack:o=>o.cracking=true};
 runInNewContext(code,c);
 const o=c.objs[0],base=o.liberty.base;
 assert.equal(c.bounds,62);
 assert(o.total>5000&&base.length>200);
 o.cx=36;o.cy=16;o.cz=38;c.ciy=c.vy.map(y=>Math.floor(y*2));
 const cells=new Set(o.ids.map(i=>Math.floor(2*c.vx[i])+256*c.ciy[i]+65536*Math.floor(2*c.vz[i])));
 assert.equal(cells.size,o.total);
 const q=[cells.values().next().value];cells.delete(q[0]);
 for(const v of q)for(const d of [-1,1,-256,256,-65536,65536])if(cells.delete(v+d))q.push(v+d);
 assert.equal(cells.size,0,'detached voxels');
 if(mapId==='nowyjork'){
  assert.equal(c.MISSIONS[c.mi].name,'Empire State Building');
  assert(c.libertyLocked(o));c.mi++;c.mDone++;
  assert.equal(c.roundStars(),1);
 }else{
  assert.equal(c.MISSIONS.length,0);
  for(const [pc,n] of [[34,0],[35,1],[55,2],[75,3]]){
   c.demoPct=()=>pc;assert.equal(c.roundStars(),n);
  }
 }
 assert(!c.libertyLocked(o));
 const threshold=Math.ceil(base.length*.45);
 for(const i of base.slice(0,threshold-1))c.alive[i]=0;
 c.checkLiberty(o);assert(!o.cracking);
 c.alive[base[threshold-1]]=0;c.checkLiberty(o);assert(o.cracking);
 o.cracking=false;o.crackDone=true;c.checkLiberty(o);c.checkLiberty(o);
 assert.equal(c.chunks.length,1);assert.equal(c.chunks[0].mode,'tip');
 assert.equal(c.chunks[0].ids.length,o.total-threshold);
 if(mapId==='nowyjork'){
  assert.equal(c.missionProg(c.MISSIONS[c.mi]),1);c.mDone++;assert.equal(c.roundStars(),3);
 }
 console.log(mode,mapId,o.total,'voxels,',threshold,'hits, one falling body');
}
const test={clock:0,collapseQ:[],GLASS:1,vmat:Array(100).fill(1),vx:Array(100).fill(1),vy:Array(100).fill(1),vz:Array(100).fill(1),alive:Array(100).fill(1)};
runInNewContext(section('function libertyWater(', 'function inWater(')+section('function nyWindowShock(', 'function domino('),test);
assert(!test.libertyWater(36,38));assert(!test.libertyWater(36,29));assert(test.libertyWater(45,38));
test.vmat[1]=0;test.vx[2]=30;test.alive[3]=0;
test.nyWindowShock({ids:Array.from(test.vx.keys())},0);
assert.equal(test.collapseQ.length,32);assert(test.collapseQ.every(([i])=>![1,2,3].includes(i)));
