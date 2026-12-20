// node tools/terrain.mjs [three.module.mjs]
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
const c={THREE,mapId:"miasto",torn:[],smolder:[],ruinMesh:{count:0},scene:new THREE.Scene(),BRICK:1,fxRandom:()=>.5,spawnRaw(){},inWater:()=>false,
 surfaceAt:()=>({kind:'asphalt',y:0}),NV:0,paintField(){},queryRubble(x,z,r,cb){cb(0)},
 rbx:[0],rbz:[0],rby:[1],rubbleDirty:false,rubble:{getMatrixAt(){},setMatrixAt(i,m){c.sent=m.elements[13]}}};
runInNewContext(part('const fieldN=','function stampDamage(')+part('function resetField()','const contactStamp=')+
 part('const settled=','function shadeStreet(')+';this.g={pits,soil,depthAt,fieldData}',c);
const {pits,soil,depthAt,fieldData}=c.g;
c.strikeGround(0,0,10,40);assert.equal(pits.size,0);
c.strikeGround(0,0,400,4);const light=depthAt(0,0);
c.strikeGround(0,0,400,22);const heavy=depthAt(0,0);
assert(heavy>light&&heavy<=1.2);
assert(Math.abs(1-heavy-c.rby[0])<1e-6);assert.equal(c.sent,c.rby[0]);
c.strikeGround(0,0,90,3);assert.equal(depthAt(0,0),heavy);
c.resetField();assert(!pits.size&&!soil.visible&&!fieldData.some(Boolean));
const wall={ids:Array(400),wx:Array.from({length:400},(_,i)=>i%20-9.5),wy:Array(400).fill(.25),
 wz:Array(400).fill(0),vel:{y:-22},w:{x:0,z:0},pos:{x:0,z:0}};
c.dentChunk(wall,0,0,400);
assert(depthAt(4,0)>0&&depthAt(0,4)===0);
c.rebuildPits();assert(soil.visible);
assert(soil.children.length);for(const m of soil.children)for(const a of Object.values(m.geometry.attributes))assert(a.array.every(Number.isFinite));
c.resetField();c.inWater=(x,z)=>z>=1;c.strikeGround(0,0,3000,25);
assert.equal(depthAt(0,1),0);assert(depthAt(0,0)>0);
for(let x=-110;x<110;x+=14)for(let z=-110;z<0;z+=14)c.strikeGround(x,z,4000,25);
assert.equal(pits.size,12000);c.resetField();
console.log('OK: impact speed, footprint, rubble, shoreline, mesh, limit, reset');
