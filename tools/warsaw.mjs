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
const c={THREE,scene:new THREE.Scene(),cityModels:new Map(),cityCutBox:null,tileCount:16,
 cityMaterial:()=>new THREE.MeshLambertMaterial(),P:{x:0,z:0,dir:0,scale:3,level:6,spd:0,dash:0},
 state:'play',mapId:'warszawa',mode:'dzik',clock:0,destroyedBy:{},timeLeft:0,shake:0,netRemote:false,
 hitsTaken:0,invulnT:0,hitCd:0,scatterT:0,score:0,hitStop:0,METAL:1,GLASS:2,BRICK:3,
 dragonEntrance:()=>false,sirenSound:noop,addWreck:noop,wreckLeft:()=>false,careerT:a=>a,toast:noop,popup:noop,query:noop,spawnRaw:noop,thump:noop,haptic:noop,queueBoom:noop,noise:noop,heroFx:()=>true,playFx:()=>true,dustBurst:noop};
runInNewContext([part('function box3(', '\n'),part('function cityModel(', '// Rozmiar piętra'),
 part('const dino={pool:', 'const dnStars='),part('function separateDino(', 'function dnPlayerHitsDino('),
 part('const boss={on:', 'function updMetro('),'this.b=boss;'].join('\n'),c);
const tick=n=>{for(let i=0;i<n;i++){c.clock+=1/60;c.updBoss(1/60)}};
for(const mode of ['dzik','tornado']){
 c.mode=mode;c.P.x=0;c.P.dash=0;c.bossStart();
 const T=c.b.tank,[h,h2]=c.b.helis;
 assert(T.panels.every(p=>p.visible));
 T.x=1;T.z=0;
 if(mode==='dzik'){tick(1);assert.equal(c.P.x,0);assert(T.x>5);c.P.dash=1}
 for(let i=0;i<3;i++){
  T.x=T.z=0;T.stun=c.b.hitT=0;tick(1);
  assert.equal(T.hp,2-i);assert.equal(T.panels.filter(p=>p.visible).length,Math.max(0,1-i));
 }
 h.diveT=0;tick(1);const mark=h.mark;
 c.P.x=21;tick(230);assert(!mark.visible&&!h.dead);
 for(const heli of [h,h2]){
  heli.diveT=0;tick(170);assert(heli.dead);
 }
 assert(c.b.won);c.bossReset();
}
c.bossStart();c.b.helis[0].diveT=0;tick(1);
const ring=c.b.helis[0].mark;c.bossReset();assert(!ring.visible);
console.log('OK: separation, phases, dodge, victory and reset');
