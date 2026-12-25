// node tools/warsaw.mjs [three.module.mjs]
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
const noop=()=>{};
const pen=new Proxy({},{get:(t,k)=>t[k]??noop,set:(t,k,v)=>(t[k]=v,true)}),el={};
const c={THREE,document:{createElement:()=>({getContext:()=>pen})},$:id=>el[id]??={style:{}},showBoss:on=>{c.bar=on;},quality:1,PLASTER:4,LIGHT:5,materialSound:noop,scene:new THREE.Scene(),cityModels:new Map(),cityCutBox:null,tileCount:16,
 cityMaterial:()=>new THREE.MeshLambertMaterial(),P:{x:0,z:0,dir:0,scale:3,level:6,spd:0,dash:0},
 state:'play',mapId:'warszawa',mode:'dzik',clock:0,destroyedBy:{},timeLeft:0,shake:0,netRemote:false,
 hitsTaken:0,invulnT:0,hitCd:0,scatterT:0,score:0,hitStop:0,METAL:1,GLASS:2,BRICK:3,
 dragonEntrance:()=>false,sirenSound:noop,addWreck:noop,wreckLeft:()=>false,careerT:a=>a,toast:noop,popup:noop,query:noop,spawnRaw:noop,thump:noop,haptic:noop,queueBoom:noop,noise:noop,heroFx:()=>true,playFx:()=>true,dustBurst:noop};
runInNewContext([part('function box3(', '\n'),part('function cityModel(', '// Rozmiar piętra'),
 part('const dino={pool:', 'const dnStars='),part('function separateDino(', 'function dnPlayerHitsDino('),
 part('const boss={on:', 'function updMetro('),'this.b=boss;'].join('\n'),c);
const tick=n=>{for(let i=0;i<n;i++){c.clock+=1/60;c.updBoss(1/60)}};
for(const mode of ['dzik','tornado']){
 c.mode=mode;c.P.x=c.P.z=0;c.P.dash=0;c.bossStart();
 const T=c.b.tank,[h,h2]=c.b.helis;h.wait=h2.wait=1e9;
 assert(T.panels.every(p=>p.visible)&&c.bar);
 T.x=1;T.z=0;
 if(mode==='dzik'){tick(1);assert.equal(c.P.x,0);assert(T.x>5);assert.equal(T.hp,3);c.P.dash=1;}
 const seen=new Set();
 for(let i=0;i<3;i++){
  T.x=T.z=0;T.stun=c.b.hitT=0;tick(1);
  assert.equal(T.hp,2-i);assert.equal(T.panels.filter(p=>p.visible).length,Math.max(0,1-i));
  if(i===2)break;
  // Po trafieniu pancerz odbija, dopóki czołg nie odpowie (taran albo seria).
  assert(T.guard);T.x=T.z=0;c.b.hitT=0;T.stun=0;T.mode='rev';T.t=.1;tick(1);assert.equal(T.hp,2-i);
  T.stun=.05;T.mode='drive';c.P.x=20;T.x=0;T.z=0;let n=0;
  while(T.guard&&n++<900){tick(1);seen.add(T.mode);c.P.x=T.x+20;c.P.z=T.z;}
  assert(!T.guard,'pancerz nie puścił');c.P.x=c.P.z=0;
 }
 assert(seen.has('ram')&&seen.has('aim'));assert(T.dead&&!T.g.visible);
 // Nalot, potem zejście nisko: cel zostaje na ziemi i można odejść.
 c.P.x=c.P.z=0;h.next=0;h.wait=0;tick(2);assert.equal(h.mode,'line');assert(c.b.airLane.visible);tick(300);assert.equal(h.shots,8);assert(!c.b.airLane.visible);
 h.wait=0;h.x=h.z=0;tick(1);assert.equal(h.mode,'dive');const mark=h.mark;
 c.P.x=25;tick(290);assert(!mark.visible&&!h.dead);
 for(const heli of [h,h2]){
  heli.next=1;heli.mode='orbit';heli.wait=0;c.b.air=0;c.b.hitT=0;tick(170);assert(heli.dead);
 }
 assert(c.b.won&&!c.bar);c.bossReset();
}
c.bossStart();{const h=c.b.helis[0];h.next=1;h.wait=0;tick(1);const ring=h.mark;c.bossReset();assert(!ring.visible&&!c.b.shells.length);}
console.log('OK: separation, armor and phases, air strike, dodge, victory and reset');
