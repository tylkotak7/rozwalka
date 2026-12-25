// node tools/details.mjs [index.html] [ścieżka do three.module.mjs w wersji r160]
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {runInNewContext} from 'node:vm';
const THREE=await import(process.argv[3]?pathToFileURL(process.argv[3]).href:'three');
assert.equal(THREE.REVISION,'160');
const source=readFileSync(process.argv[2]||'index.html','utf8');
function section(a,b){
 const start=source.indexOf(a),end=source.indexOf(b,start);
 assert(start>=0&&end>start,a);return source.slice(start,end);
}
const c={THREE,cityModels:new Map(),cityCutBox:null,tileCount:16,
 cityMaterial:()=>new THREE.MeshLambertMaterial(),vx:[],vy:[],vz:[],objs:[],
 obj(name){const o={name,ids:[]};c.objs.push(o);return o},
 put(o,x,z,i,j,k){o.ids.push(c.vx.length);c.vx.push(x+i*.5+.25);c.vy.push(j*.5+.25);c.vz.push(z+k*.5+.25)},
 paint:x=>x,pick:a=>a[0],S:.5,METAL:1,GLASS:2,WOOD:3,SNOW:4,LIGHT:5,PLASTER:6};
const line=name=>source.split('\n').find(l=>l.startsWith('function '+name+'('));
runInNewContext([section('function cityModel(','// Rozmiar piętra'),section('function bambooDetail(','function basicStreetModel'),
 line('bench'),line('lamp'),section('function kram(','function latarniaNoc('),
 'bench(0,0);lamp(0,0);kram(0,0);',section('for(let n=0;n<44;n++){\n  const x=n<22','for(let i=0;i<8;i++){')].join('\n'),c);
const api={prop(o,mesh,x,z){
 const key=(a,b,d)=>[a,b,d].map(v=>Math.floor(2*v)).join();
 const ids=new Set(o.ids.map(i=>key(c.vx[i]-x,c.vy[i],c.vz[i]-z)));
 const {position,nyAnchor:a}=mesh.geometry.attributes;
 assert(position.array.every(Number.isFinite));
 const seen=new Set();
 for(let i=0;i<a.count;i++)seen.add(key(a.getX(i),a.getY(i),a.getZ(i)));
 assert.deepEqual(seen,ids,o.name);
}};
assert.equal(c.objs.length,47);
for(const o of c.objs)(o.name==='Bambus'?c.bambooDetail:c.poznanDetail)(o,api);
c.paneCuts={image:{width:256,data:new Uint8Array(256*384)}};
// Model nie przeskakuje na surowe klocki: przy 80% zniszczeń reszta sama trafia do kolejki rozsypania.
c.chinaCuts=null;c.revealProp=()=>assert.fail('model przeskoczył na klocki');c.ZERO=0;c.alive=[];c.collapseQ=[];c.clock=0;
runInNewContext(section('function chipPane(','// Zachowaj model'),c);
for(const o of c.objs){
 const s={prop:true,visible:true,ids:o.ids,left:o.ids.length,tile:[6,262,5,0],index:0,pool:{setMatrixAt(){},instanceMatrix:{}},matrix:new THREE.Matrix4()};
 for(const i of o.ids)c.alive[i]=1;
 c.collapseQ.length=0;
 for(const i of o.ids){
  const left=s.left-1,had=!!s.crumbling;c.alive[i]=0;c.chipPane(s,i);
  assert.equal(!!s.crumbling,5*left<=o.ids.length);
  if(s.crumbling&&!had)assert.equal(c.collapseQ.length,left);
  assert.equal(s.visible,left>0);
 }
}
let windows=0;
const ctx=new Proxy({fillRect(x,y,w,h){if(w===3&&h===4)windows++}},{get:(t,k)=>t[k]||(()=>{})});
Object.assign(c,{skyline:{width:4096,height:512,getContext:()=>ctx},backdrop:{},skyColors:{poznan:{},rzym:{},grunwald:{}},horizonMap:null});
runInNewContext(section('function paintHorizon(','const skyUniforms='),c);
c.paintHorizon('rzym');c.paintHorizon('grunwald');assert.equal(windows,0);
c.paintHorizon('poznan');assert(windows>0);
console.log('OK: 47 models, voxel anchors, 80% damage, historical skylines');

// Każdy kawałek lady, dach i wszystkie cztery słupy muszą trafić w maskę własnego klocka.
Object.assign(c,{mapId:'chiny',red:0xd12826,gold:0xffbd36,ZERO:new THREE.Matrix4().makeScale(0,0,0)});
runInNewContext([
 section('function box(o,x0,z0,w,h,d,cf,hollow)', 'const pick='),
 section(' function row(o,x,z,w,h,d,c,mat=WOOD', ' function pagoda('),
 section('function seaFrame(o)', '// Nevada 5.0'),
 section('function chinaStall(', 'function bambooDetail('),
 section('for(const s of [-1,1])for(let n=0;n<6;n++)for(const band of [0,1]){','  for(const dx of [-3,3]){')+'}'
].join('\n'),c);
const stalls=c.objs.filter(o=>o.name==='Stragan');
assert.equal(stalls.length,24);
for(const o of stalls){
 assert.equal(o.ids.length,172);
 assert(c.worldMarket(o,api));
}
const stall=stalls[0],frame=c.seaFrame(stall);
const skin={ids:stall.ids,left:172,prop:true,keepModel:true,visible:true,tile:[6,262,5,0],
 matrix:new THREE.Matrix4().makeTranslation(frame.x,0,frame.z),pool:{setMatrixAt(){},instanceMatrix:{}}};
c.paneCuts.image.data.fill(0);
for(const i of stall.ids){
 const x=Math.floor(2*(c.vx[i]-frame.x)),z=Math.floor(2*(c.vz[i]-frame.z)),row=Math.floor(2*c.vy[i]);
 const offset=256*(262+z+12*Math.floor(row/6))+6+x,bit=1<<(row%6);
 assert.equal(c.paneCuts.image.data[offset]&bit,0);
 c.chipPane(skin,i);assert(c.paneCuts.image.data[offset]&bit);
 assert.equal(skin.visible,skin.left>0);
}
Object.assign(c,{WATER:9,reducedMotion:{matches:false},quality:3});
runInNewContext(section('let shardBudget=0;', 'const DN=')+'shardBudget=3;',c);
assert.equal(c.extraChips(99,c.WOOD),2);
assert.equal(c.extraChips(1,c.WOOD),1);
assert.equal(c.extraChips(99,c.WOOD),0);
console.log('OK: 24 stalls, 172 independent cells and fragment cap');
Object.assign(c,{streetModels:{palette:{}},krakowTree:()=>new THREE.Mesh(),worldMap:()=>false});
runInNewContext(section('function fitStreetTree(', '// Efekty 4.0')+
 section('function cityPiece(', 'function movePanes('),c);
for(const deciduous of [false,true]){
 const o={name:'Drzewo',id:1,deciduous,ids:stall.ids.slice(0,12),cx:1,cz:2};
 c.basicStreetModel(o,{prop(obj,mesh,x,z,tree){
  assert(tree);
  obj.skin={prop:true,visible:true,left:12,pool:{},rotation:mesh.quaternion};
 }});
 c.objs[1]=o;c.vobj=[];for(const i of o.ids)c.vobj[i]=1;
 const chunk={ids:o.ids.slice(1)};
 c.carryPanes(chunk);
 assert.equal(o.skin.moving,chunk);
 assert.equal(chunk.panes[0],o.skin);
}
console.log('OK: both street tree variants retain the moving model');

// Zapełnienie puli, odzyskanie miejsca, ponowne poderwanie i odłożenie gruzu.
const rc={THREE,quality:3,scene:new THREE.Scene(),S:.5,trackInstances(){},nev:{},mapId:'chiny',
 P:{x:0,z:0},BRICK:2,PLASTER:0,tc:new THREE.Color(),dum:new THREE.Object3D(),
 shapeScale(){},deb:{getColorAt(i,col){col.setHex(0x885533)}},ZERO:new THREE.Matrix4().makeScale(0,0,0),
 dpx:[0],dpy:[.2],dpz:[0],dsize:[.5],dmat:[2],drx:[0],dry:[0],
 dHead:1,DN:6000,dkick:[0],clock:1,grabOrbit(){},spawnRaw(){}};
runInNewContext([section('const ck=', '\n'),section('const RB=', 'const caught='),
 `this.rb={rgrid,rba,rbx,rbz,hmap,rubble,hkey,RB,freeRubble};`].join('\n'),rc);
const rb=rc.rb;
for(let i=0;i<rb.RB+2500;i++){
 rc.dpx[0]=i%100;rc.dpz[0]=Math.floor(i/100)%100;rc.dsize[0]=.5;
 rc.toRubble(0);assert.equal(rc.dsize[0],0);
}
assert.equal(rb.rubble.count,rb.RB);
const seenSlots=new Set();
for(const [key,cell] of rb.rgrid)for(const r of cell){
 assert(rb.rba[r]&&!seenSlots.has(r));seenSlots.add(r);
 assert.equal(key,(Math.floor(rb.rbx[r])+500)*1000+Math.floor(rb.rbz[r])+500);
}
assert.equal(seenSlots.size,rb.RB);
rc.queryRubble(0,0,.4,r=>rc.wakeRubble(r,1,1,1));
assert(rb.freeRubble.length>0);assert(!rb.hmap.has(rb.hkey(0,0)));
rc.dpx[0]=-9;rc.dpz[0]=-9;rc.dsize[0]=.5;rc.toRubble(0);
let found=0;rc.queryRubble(-9,-9,.4,()=>{found++});assert.equal(found,1);
console.log('OK: full rubble pool, grid integrity, pile height and reuse');

// Gdańsk: w najwyższym stosie każda z 16 warstw ma osobny bit maski.
Object.assign(c,{PORT_BUILDINGS:[],CITY_TILE:{plain:0},vcol:[],mapId:'port'});
runInNewContext([section('function kontener(x0,z0,h)','function beczka('),
 section('function portStreet(', 'STYLE3_KITS.port='),
 section('function supportLimit(', 'function checkObject(')].join('\n'),c);
c.paneCuts=c.chinaCuts={image:{width:768,data:new Uint8Array(768*384)}};
for(let tiers=1;tiers<=4;tiers++){
 c.kontener(12,-12.5,tiers);
 const o=c.objs.at(-1),f=c.seaFrame(o);
 assert.equal(o.ids.length,104*tiers);
 assert(c.portStreet(o,api,{model:c.cityModel}));
 const mask={...skin,ids:o.ids,visible:true,left:o.ids.length,matrix:new THREE.Matrix4().makeTranslation(f.x,0,f.z)};
 c.paneCuts.image.data.fill(0);
 for(const i of o.ids){
  const row=Math.floor(2*c.vy[i]),x=Math.floor(2*(c.vx[i]-f.x)),z=Math.floor(2*(c.vz[i]-f.z));
  const pos=(262+z+12*Math.floor(row/6))*768+6+x,bit=1<<(row%6);
  assert.equal(c.paneCuts.image.data[pos]&bit,0);
  c.chipPane(mask,i);
  assert(c.paneCuts.image.data[pos]&bit);
 }
 assert.equal(mask.visible,false);
}
assert.equal(c.supportLimit({toppleAt:.55}),.55);
assert(c.supportLimit({toppleAt:.55,finale:true})<.5);
assert(c.supportLimit({split:true,finale:true})<.6);
console.log('OK: 1–4 containers, roof anchors, 16 damage layers and landmark support thresholds');

// Każda mapa z budynkami ciętymi przez wigSector musi mieć szeroką maskę dziur, inaczej zburzone budynki wyglądają na całe.
{
 const wideMaps=source.match(/const tiers=(.*?)\?3:2;/)[1];
 const reset=/wigCut\.x=(?:wigCut\.y=)?wigCut\.h=0/;
 for(const [,map,body] of source.matchAll(/STYLE3_KITS\.(\w+)=cityKit\((.*)/g))
  if(reset.test(body))assert(wideMaps.includes(`'${map}'`),'wąska maska dziur: '+map);
 for(const map of ['morze','warszawa','port','krakow','poznan'])assert(wideMaps.includes(`'${map}'`),map);
}
