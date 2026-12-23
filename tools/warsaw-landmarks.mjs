// node tools/warsaw-landmarks.mjs [three.module.mjs]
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
 part('function palacKultury(','function kolumnaZygmunta('),part('function wiezowiecWaw(','function kioskRuchu('),
 part('const CITY_TILE=', '\n'),part('function cityModel(','// ===== Styl 3.0'),
 part('function fitSkins()','STYLE3_KITS.city3='),
 part('const palaceTiers10=', 'STYLE3_KITS.warszawa=')+'STYLE3_KITS.warszawa=cityKit({object:wawStreet});',
 part('function tipWarsaw10(', 'function topple(o,'),part('function makeChunk(o,','// Efekt domina:'),
 part('function samolot(', 'function wozekBagazowy('),
 'palacKultury(0,-30);wiezowiecWaw(22,-44,60,"Wieżowiec");wiezowiecWaw(32,-40,48,"Wieżowiec");wiezowiecWaw(-36,-44,40,"Wieżowiec");zamekKrolewski(-44,-34);terminal(-44,14);wiezaKontroli(-12,16);stadionNarodowy(26,30);samolot(-40,27);samolot(-24,40);',
 part('for(const o of objs){let x=0,z=0,yy=0','\n'),'fitSkins();'].join('\n'),c);
const occupied=new Set();
for(const [i,o] of c.objs.entries()){
 assert.equal(o.skins.length,[15,10,8,7,3,2,6,36,2,2][i]);
 assert.equal(o.ids.length,(o.raw?.size||0)+o.skins.reduce((sum,s)=>sum+s.left,0));
 for(const s of o.skins){
  const [u,v,r]=s.tile;
  assert(s.ids.length&&u>=r&&u+r<=512&&v>=r&&v+r<=256);
  for(let x=u-r;x<u+r;x++)for(let y=v-r;y<v+r;y++){
   assert(!occupied.has(x+y*512));occupied.add(x+y*512);
  }
  const pos=s.matrix.elements, cells=new Set();
  for(const id of s.ids){
   assert.equal(c.cityPiece(o,id),s);
   const x=Math.floor((c.vx[id]-pos[12])*2),y=Math.floor((c.vy[id]-pos[13])*2),z=Math.floor((c.vz[id]-pos[14])*2);
   assert(x>=-r&&x<r&&z>=-r&&z<r&&y>=0&&y<6,o.name+' '+[x,y,z]);
   cells.add([x,y,z].join());
  }
  const geo=s.pool.geometry,a=geo.attributes.nyAnchor;
  assert(a.array.every(Number.isFinite));
  if(i>=4){
   for(let j=0;j<geo.index.count;j+=3){
    const tri=[0,1,2].map(n=>geo.index.getX(j+n));
    const key=['getX','getY','getZ'].map((k,d)=>THREE.MathUtils.clamp(Math.floor(tri.reduce((sum,n)=>sum+a[k](n),0)*2/3),d===1?0:-r,d===1?5:r-1)).join();
    assert(cells.has(key),o.name+' unattached detail '+key);
   }
  }
 }
}
const stadium=c.objs[7];
for(let sector=0;sector<18;sector++){
 const pair=stadium.skins.slice(2*sector,2*sector+2);
 const ids=pair.flatMap(s=>s.ids);
 assert(ids.every(i=>c.ringSector10(stadium.ring,i)===sector));
 const chunk=c.makeChunk(stadium,ids,'free',{});
 assert.equal(chunk.panes.length,2);
 for(const s of pair)assert(s.moving===chunk);
}
console.log('OK: Warsaw landmarks, 18 independent sectors, unique masks and supported triangles');
for(const o of c.objs.slice(4,7)){
 c.chunks.length=0;
 c.tipWarsaw10(o,o.ids,new THREE.Vector3(o.cx,0,o.z1),new THREE.Vector3(1,0,0),o.cy);
 assert.equal(c.chunks.length,2);
 for(const body of c.chunks){
  assert(body.ids.every(id=>(c.vy[id]>=o.facade.roofStart)===Boolean(body.band)));
  assert(body.panes.every(s=>s.ids.every(id=>body.ids.includes(id))));
 }
}
console.log('OK: castle roof, terminal canopy and control cab separate at supported seams');
for(const jet of c.objs.slice(-2)){
 assert.equal(jet.name,'Samolot');
 const skin=jet.skins[0],left=skin.left;
 c.chipPane(skin,skin.ids[0]);assert(skin.visible&&skin.left===left-1);
}
const hud={textContent:'',style:{setProperty(key,value){this[key]=value}}};
const parts={combo:hud,chain:{},factor:{}};
function bar(combo,comboT,extra,lang='pl'){
 runInNewContext(part('const COMBO_TIERS=', 'let xpMul=')+part('const comboEl=', 'comboEl.style.color='),
  {$:id=>parts[id],window:{GAME_LANG:lang},combo,comboT,roundUpgrades:{combo:extra}});
 return hud.style['--remaining'];
}
assert.equal(bar(3,2.5,1),1);assert.equal(bar(3,1.25,0),.5);
assert.equal(bar(3,-1,1),0);assert(bar(3,0,1)>0);
assert.equal(parts.factor.textContent,'');
bar(6,2,0);assert.equal(parts.factor.textContent,'×1,5');
bar(6,2,0,'en');assert.equal(parts.factor.textContent,'×1.5');
bar(96,2,0);assert.equal(String(parts.chain.textContent),'96');assert.equal(parts.factor.textContent,'×5');
bar(0,0,0);assert.equal(hud.hidden,true);
bar(2,2,0);assert.equal(hud.hidden,false);assert.equal(parts.factor.textContent,'');
console.log('OK: both jets, local damage, combo time with and without upgrades');
