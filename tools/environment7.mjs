// node tools/environment7.mjs [three.module.mjs] — Three.js r160
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {runInNewContext} from 'node:vm';
const THREE=await import(process.argv[2]?pathToFileURL(process.argv[2]).href:'three');
assert.equal(THREE.REVISION,'160');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function part(a,b){
 const start=html.indexOf(a),end=html.indexOf(b,start);
 assert(start>=0&&end>start,a);
 return html.slice(start,end);
}
const scene=new THREE.Scene();
const skin={visible:true,matrix:new THREE.Matrix4().makeTranslation(3,0,1),pool:new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial(),1),index:0};
const c={THREE,scene,quality:3,clock:1,P:{x:0,z:0,scale:1,dash:1},mode:'dzik',weatherStrength:.7,
 objs:[{name:'Neon'},{name:'Drzewo',skin}],vmat:[8],vobj:[0],vcol:[0xffffff],vx:[1],vy:[2],vz:[3],
 fieldDirty:false,reducedMotion:{matches:false},pullField:{value:new THREE.Vector3()},skyUniforms:{},reflectionDetail:{},
 vMat:{defines:{}},voxelGlow:{},voxelAtlas:{},wigSee(){}};
runInNewContext([part('const PLASTER=0,','\n'),part('let fxSeed=', 'const DN='),part('function bindReflection(', 'function cityReflections('),
 part('const environment7=','voxelSurfaceMaterial=vMat;'),'this.fx=environment7;'].join('\n'),c);
const fx=c.fx,mesh=scene.children[0],dt=1/60;
fx.cacheTrees();fx.update(dt);
const matrix=new THREE.Matrix4();
skin.pool.getMatrixAt(0,matrix);
assert(!matrix.equals(skin.matrix));
assert.deepEqual(new THREE.Vector3().setFromMatrixPosition(matrix).toArray(),[3,0,1]);
fx.hit(0,true);
assert.equal(fx.voltage(1,3),0);
assert.equal(fx.voltage(30,3),1);
assert(c.fieldDirty);
fx.impact(0,0,2000);fx.update(dt);assert(fx.wave.w>.9);
assert(mesh.visible&&mesh.count===5);
for(let f=0;f<120;f++){
 c.vmat[0]=[1,3,4,5,8][f%5];
 for(let i=0;i<100;i++)fx.hit(0,true);
 fx.update(dt);assert(mesh.count<=96);
}
assert(mesh.instanceMatrix.array.every(Number.isFinite));
c.reducedMotion.matches=true;fx.update(dt);
skin.pool.getMatrixAt(0,matrix);assert(matrix.equals(skin.matrix));
assert(!mesh.visible&&!fx.wave.w);
for(let f=0;f<300;f++)fx.update(dt);
assert.equal(fx.voltage(1,3),1);
fx.trip(2,2,12);fx.reset();assert.equal(fx.voltage(2,2),1);assert(!mesh.visible);
for(const detail of [false,true]){
 c.vMat.defines.VOXEL_SURFACE_DETAIL=detail;
 const shader={...THREE.ShaderLib.lambert,uniforms:{}};
 c.vMat.onBeforeCompile(shader);
 assert(shader.vertexShader.includes('voltage7=min'));
 assert(shader.fragmentShader.includes('mix(.22,1.,voltage7)'));
 assert.equal(shader.uniforms.grid7.value,fx.power);
 assert.equal(shader.fragmentShader.includes('windowRadiance('),detail);
}
console.log('OK: power, tree transforms, impact, pool limits, reduced motion, reset, Lambert shader hooks');
// Po obrocie modelu szarża i cień mają identyczne przesunięcie w poziomie.
const contactCode=part('const contact=new THREE.Mesh(new THREE.PlaneGeometry(1.86','scene.add(contact);');
const followCode=part(' p.contact.rotation.set(', ' pose.rotation.x=.07*prep');
for(const yaw of [0,.64,Math.PI/2,Math.PI]){
 const menu={THREE,bfxTex:{soft:new THREE.Texture()},p:{model:{rotation:{y:yaw}}},pose:{position:{z:.49}},dash:1,prep:0,stride:1};
 runInNewContext(contactCode+'p.contact=contact;'+followCode,menu);
 const plane=menu.p.contact;
 assert.equal(plane.material.depthWrite,false);
 assert.equal(plane.material.map,menu.bfxTex.soft);
 const forward=new THREE.Vector3(0,0,1).applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
 assert(plane.position.clone().setY(0).distanceTo(forward.multiplyScalar(.49))<1e-6);
 assert(new THREE.Vector3(0,0,1).applyQuaternion(plane.quaternion).y>.999);
}
console.log('OK: menu shadow orientation and dash');
// Trafienie w podporę na poziomie ziemi, zanim gracz dosięgnie samej lampy.
Object.assign(c,{S:.5,pick:a=>a[0],paint:(_,mat)=>mat,nightLight:()=>{},
 obj:name=>({name}),put:(o,x,z,i,j,k,mat)=>{if(j===0){c.objs[0]=o;c.vmat[0]=mat;}}});
runInNewContext([part('function lamp(x,z)', '\n'),part('function neon(x0,z0)','function wejscieMetra('),
 part('function nyBillboard(','function nySubway(')].join('\n'),c);
for(const [id,build] of [['poznan',c.lamp],['japonia',c.neon],['nowyjork',c.nyBillboard]]){
 fx.reset();c.mapId=id;build(1,3,10);fx.hit(0,true);
 assert.equal(fx.voltage(1,3),0,id);
}
console.log('OK: Poznan lamp, Tokyo neon, New York billboard');
