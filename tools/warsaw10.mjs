// node tools/warsaw10.mjs [three.module.mjs]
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
const noop=()=>{},c={THREE,cityModels:new Map(),cityCutBox:null,tileCount:16,
 cityMaterial:()=>new THREE.MeshLambertMaterial(),nightLight:noop,cityView:new THREE.Group(),cityBackdrops:new THREE.Group(),
 STYLE3_KITS:{},traffic:[],isNY:()=>false,fxMap:()=>false,zakFx:null,mapId:'warszawa',
 S:.5,MAXV:150000,objs:[],vx:[],vy:[],vz:[],vcol:[],vmat:[],vobj:[],alive:[],NV:0,
 ZERO:new THREE.Matrix4(),stat:{setMatrixAt:noop},chunks:[],fieldDirty:false,style3:()=>true};
runInNewContext([part('const PLASTER=0,','\n'),part('const paint=(color,material)','\n'),
 part('function obj(name,minLevel','function house(x0,z0)'),
 part('function palacKultury(','function stadionNarodowy('),part('function wiezowiecWaw(','function kioskRuchu('),
 part('const CITY_TILE=', '\n'),part('function cityModel(','// ===== Styl 3.0'),
 part('function fitSkins()','STYLE3_KITS.city3='),
 part('const palaceTiers10=', 'STYLE3_KITS.warszawa=')+'STYLE3_KITS.warszawa=cityKit({object:wawStreet});',
 part('function tipWarsaw10(', 'function topple(o,'),part('function buildingFall(','// Efekt domina:'),
 'palacKultury(0,-30);wiezowiecWaw(22,-44,60,"Wieżowiec");wiezowiecWaw(32,-40,48,"Wieżowiec");wiezowiecWaw(-36,-44,40,"Wieżowiec");',
 part('for(const o of objs){let x=0,z=0,yy=0','\n'),'fitSkins();'].join('\n'),c);
const occupied=new Set(),contacts=[];
Object.assign(c,{gravMul:1,quality:2,NET:{on:false},reducedMotion:{matches:false},
  dustHead:0,dustVelocity:[],dustLife:[],dustDuration:[],dustSize:[1],occ:new Map(),occKey:noop,rebound8:()=>false,dustBurst:noop,materialSound:noop,playFx:noop,
 M:new THREE.Matrix4(),ONE:new THREE.Vector3(1,1,1),vT:new THREE.Vector3(),qT:new THREE.Quaternion(),statDirty:false,
 shatter(body,n){assert(body.looseFacade);c.chunks.splice(n,1)},
 crumble(body,n){
  assert(body.wy.some(y=>y<.19));assert(body.age<9);
  assert.equal(body.mode,'settle');
  contacts.push(body.band);c.chunks.splice(n,1);
 }});

for(const [i,o] of c.objs.entries()){
 assert.equal(o.skins.length,[15,10,8,7][i]);
 assert.equal(o.ids.length,o.raw.size+o.skins.reduce((n,s)=>n+s.ids.length,0));
 for(const s of o.skins){
  const [u,v,r]=s.tile;
  assert(s.ids.length&&u>=r&&u+r<=512&&v>=r&&v+r<=256);
  for(let x=u-r;x<u+r;x++)for(let y=v-r;y<v+r;y++){
   assert(!occupied.has(x+y*512));occupied.add(x+y*512);
  }
  const anchors=s.pool.geometry.attributes.nyAnchor;
  assert(anchors.array.every(Number.isFinite));
  const before=s.left;c.chipPane(s,s.ids[0]);assert.equal(s.left,before-1);assert(s.visible);
 }
 if(i){
  const ids=o.ids.filter(j=>!o.skins.some(s=>s.ids[0]===j));
  c.chunks.length=0;
  assert(c.buildingFall(o,ids,o.cx,o.z1));
  assert.equal(c.chunks.length,Math.ceil((Math.max(...ids.map(j=>c.vy[j]))+.25)/6));
  assert.equal(new Set(c.chunks.flatMap(b=>b.ids)).size,ids.length);
  for(const s of o.skins)assert(c.chunks.includes(s.moving)&&s.moving.panes.includes(s));
  contacts.length=0;
  for(let f=0;f<360&&c.chunks.length;f++)c.updChunks(1/30);
  assert.equal(c.chunks.length,0);
  assert.equal(new Set(contacts).size,Math.ceil((Math.max(...ids.map(j=>c.vy[j]))+.25)/6));
  for(const s of o.skins)assert(s.pool.instanceMatrix.array.every(Number.isFinite));
 }
}
console.log('OK: 40 Warsaw floors, masks, anchors and falling sections',c.NV);
