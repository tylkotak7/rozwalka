// node tools/wigilia.mjs: układ mapy „Wigilia w salonie”, statyka brył, misje i kolejka-zabawka.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function part(a,b){const s=html.indexOf(a),e=html.indexOf(b,s);assert(s>=0&&e>s,a);return html.slice(s,e);}
const noop=()=>{},calls=[];
const c={wreckLeft:()=>false,addWreck:noop,S:.5,MAXV:150000,objs:[],vx:[],vy:[],vz:[],vcol:[],vmat:[],vobj:[],alive:[],NV:0,nightSrc:[],mapId:'wigilia',pick:a=>a[0],nightLight:noop,
 mode:'dzik',P:{x:0,z:42,scale:1,level:1,dash:0,spd:5},NET:{on:false},cine:0,scatterT:0,slowT:0,shake:0,score:0,combo:0,maxCombo:0,comboT:0,hitStop:0,xp:0,clock:0,state:'play',quality:0,
 destroyedBy:{},toast:t=>calls.push(t),gainPoints:noop,earnGrowth(n){c.xp+=n},haptic:noop,thump:noop,materialSound:noop,playFx:noop,spawnRaw:noop,dustBurst:noop,ring:noop,noise:noop,query:noop,breakV:noop,
 roundFree:false,finishT:0,nightT:0,careerT:a=>a,THREE:{Vector4:class{constructor(){this.w=0}}}};
runInNewContext([part('const PLASTER=0,','\n'),part('const paint=(color,material)','\n'),part('function obj(name,minLevel','function box('),
 part('// ===== Wigilia: dane i klocki =====','// ===== Wigilia: modele ====='),'const wigParts={train:null};',part('const MISSIONS_WIG=','const MAPS='),'let MISSIONS=MISSIONS_WIG,mi=0;',
 part('var wigHole;','function wigSee('),part('// ===== Wigilia: mechanika =====','function wigUpdate('),
 'buildWigilia();this.t={wig,wigReset,wigTrainStep,wigTarget,wigCalm,wigNoChase,wigPortal,M:MISSIONS_WIG,setMi:n=>mi=n};'].join('\n'),c);
const {wig,wigReset,wigTrainStep,wigTarget,wigCalm,wigNoChase,M}=c.t;
// Układ: 116 obiektów, zapas do limitu, żadnych wspólnych komórek, wolny start, tor i kominek.
assert.equal(c.objs.length,116);assert(c.NV<45000,'klocki '+c.NV);
const cells=new Map(),key=i=>[c.vx[i]*2-.5,c.vy[i]*2-.5,c.vz[i]*2-.5].join();
for(let i=0;i<c.NV;i++){const k=key(i);assert(!cells.has(k),'zachodzi '+c.objs[c.vobj[i]].name+' na '+c.objs[c.vobj[cells.get(k)]]?.name);cells.set(k,i);
 const x=c.vx[i],z=c.vz[i],n=c.objs[c.vobj[i]].name;
 assert(Math.max(Math.abs(x),Math.abs(z))<48,n);assert(Math.hypot(x,z-42)>3.2,'start: '+n);
 assert(Math.abs(Math.hypot(x,z-8)-12)>1.6,'tor: '+n);assert(!(x>-23&&x<-13&&z<-39),'kominek: '+n);}
// Każda bryła jest w jednym kawałku i stoi na podłodze.
for(const o of c.objs){const left=new Set(o.ids),todo=[o.ids.find(i=>c.vy[i]<.5)];assert(todo[0]!==undefined,o.name+' wisi');left.delete(todo[0]);
 while(todo.length){const [x,y,z]=key(todo.pop()).split(',').map(Number);
  for(const [a,b,d] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const i=cells.get([x+a,y+b,z+d].join());if(left.has(i)){left.delete(i);todo.push(i);}}}
 assert.equal(left.size,0,o.name+' w kawałkach');}
// Misje da się wykonać: jest dość obiektów, finał na końcu.
for(const m of M)if(m.name!=='Kolejka')assert(c.objs.filter(o=>o.name===m.name).length>=m.need,m.name);
assert.equal(M.length,8);assert(c.objs.find(o=>o.name===M[7].name).finale);
// Kolejka: Dzik poz. 1 odbija się, szarża wykoleja, potem odrodzenie daleko od gracza.
wigReset();const T=()=>wig.train;
const step=(n,dt=.05)=>{for(let i=0;i<n;i++)wigTrainStep(dt);};
step(20);assert(Math.abs(Math.hypot(T().x,T().z-8)-12)<1e-6);
const meet=()=>{c.P.x=T().x;c.P.z=T().z+.3;};
meet();step(1);assert.equal(T().mode,'jazda');assert.equal(calls.at(-1),'Użyj szarży!');assert(Math.hypot(c.P.x-T().x,c.P.z-T().z)>1.5);
c.P.x=c.P.z=40;step(20);meet();c.P.dash=1;step(1);assert.equal(T().mode,'slizg');assert.equal(c.score,2000);assert.equal(c.xp,150);assert.equal(c.destroyedBy.Kolejka,1);
const x0=T().x,z0=T().z;step(40);const slide=Math.hypot(T().x-x0,T().z-z0);assert(slide>7&&slide<10,'poślizg '+slide);
c.P.x=c.P.z=0;step(245);assert.equal(T().mode,'jazda');assert(Math.hypot(T().x-c.P.x,T().z-c.P.z)>12);
meet();step(1);assert.equal(c.score,3000,'druga nagroda mniejsza');
wigReset();c.NET.on=true;meet();step(5);assert.equal(T().count,0,'online kolejka stoi');assert(Math.hypot(T().x,T().z+4)<1e-6);assert(wigNoChase());
c.NET.on=false;assert(!wigNoChase());c.t.setMi(3);assert.equal(wigTarget()[0],T().x);assert(!wigCalm());
c.t.setMi(7);assert(wigCalm());c.t.setMi(8);assert.equal(wigTarget(),null);c.t.wigPortal.open();assert.equal(wigTarget()[0],-18);
console.log('OK: '+c.objs.length+' obiektów, '+c.NV+' klocków, tor, kominek, misje, kolejka');
