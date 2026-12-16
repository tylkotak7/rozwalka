// node tools/grunwald.mjs [three.module.mjs]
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
const c={THREE,scene:new THREE.Scene(),groundTarget:null,plane:()=>{},nightLight:()=>{},pick:a=>a[0],
 P:{x:0,z:0,scale:1},reducedMotion:{matches:false},quality:3,playT:0,S:.5,MAXV:150000,
 objs:[],vx:[],vy:[],vz:[],vcol:[],vmat:[],vobj:[],alive:[],NV:0};
runInNewContext([part('const PLASTER=0,','\n'),part('const paint=(color,material)','\n'),
 part('function obj(name,minLevel','function house(x0,z0)'),
 part('function tree(x,z)','function bin('),part('function fence(x0,z0)','\n'),part('function hay(x0,z0)','\n'),
 part('const grLand=', 'function genWorld()'),'buildGrunwald();this.battle=grBattle;'].join('\n'),c);
const mesh=c.scene.children[0].children.at(-1);
for(const quality of [0,1,2,3])for(let n=0;n<80;n++){
 c.quality=quality;c.playT=n*.12;c.battle.frame();
 assert(mesh.count>200&&mesh.count<=mesh.instanceMatrix.count);
 assert(mesh.instanceMatrix.array.every(Number.isFinite));
}
assert.equal(c.battle.fires.length,3);
assert(c.NV<150000);
console.log(c.NV,c.objs.length,mesh.count);
