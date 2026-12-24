// node tools/kraina.mjs: układ mapy „Kraina Mikołaja”, statyka brył, misje, kule śniegowe, lód, paczka i scena odlotu. Z „-v” wypisuje tabelę typów i plan mapy.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function part(a,b){const s=html.indexOf(a),e=html.indexOf(b,s);assert(s>=0&&e>s,a);return html.slice(s,e);}
const noop=()=>{};
const c={S:.5,MAXV:150000,objs:[],vx:[],vy:[],vz:[],vcol:[],vmat:[],vobj:[],alive:[],NV:0,nightSrc:[],mapId:'kraina',pick:a=>a[0],nightLight:noop};
runInNewContext([part('const PLASTER=0,','\n'),part('const paint=(color,material)','\n'),part('function obj(name,minLevel','function box('),
 part('// ===== Wigilia: dane i klocki =====','// ===== Wigilia: modele ====='),part('// ===== Kraina: dane i klocki =====','// ===== Kraina: teren ====='),
 part('const MISSIONS_KRA=','const MAPS='),'buildKraina();this.t={M:MISSIONS_KRA,KRA_OBJ,KRA_BALLS,KRA_LAKE,KRA_SLEIGH,KRA_SANTA};'].join('\n'),c);
const {M,KRA_OBJ,KRA_BALLS,KRA_LAKE,KRA_SLEIGH,KRA_SANTA}=c.t,bad=[];
const cells=new Map(),plan=new Map(),key=i=>[c.vx[i]*2-.5,c.vy[i]*2-.5,c.vz[i]*2-.5].join();
const say=t=>{if(!bad.includes(t))bad.push(t);};
for(let i=0;i<c.NV;i++){const o=c.objs[c.vobj[i]],n=o.name+' '+o.id,k=key(i),x=c.vx[i],z=c.vz[i];
 if(cells.has(k))say(n+' zachodzi na '+c.objs[c.vobj[cells.get(k)]].name);cells.set(k,i);
 if(Math.max(Math.abs(x),Math.abs(z))>=48)say(n+' poza mapą');
 if(Math.hypot(x,z-42)<=3.2)say(n+' na starcie');
 if(c.vy[i]>4)continue;plan.set(Math.floor(x*2)+','+Math.floor(z*2),o);
 if(Math.hypot(x-KRA_LAKE.x,z-KRA_LAKE.z)<KRA_LAKE.r)say(n+' na lodzie');
 for(const q of [KRA_SLEIGH,KRA_SANTA])if(Math.hypot(x-q.x,z-q.z)<q.r+1.5)say(n+' przy saniach');
 for(const [a,b] of KRA_BALLS)if(Math.hypot(x-a,z-b)<2.4)say(n+' na miejscu kuli '+a+','+b);
}
// Każda bryła jest w jednym kawałku i stoi na ziemi.
for(const o of c.objs){const left=new Set(o.ids),todo=[o.ids.find(i=>c.vy[i]<.5)];if(todo[0]===undefined){say(o.name+' wisi');continue;}left.delete(todo[0]);
 while(todo.length){const [x,y,z]=key(todo.pop()).split(',').map(Number);
  for(const [a,b,d] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const i=cells.get([x+a,y+b,z+d].join());if(left.has(i)){left.delete(i);todo.push(i);}}}
 if(left.size)say(o.name+' w kawałkach: '+left.size+' luźnych, np. '+key([...left][0]));}
// Przejścia: od startu dzik (promień 1 j.) dochodzi do każdego obiektu i do sań, nie rozbijając niczego.
{const wall=(x,z,r)=>{for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(a*a+b*b<=r*r+.5&&plan.has((x+a)+','+(z+b)))return true;return false;};
 const seen=new Set(['0,84']),q=[[0,84]];while(q.length){const [x,z]=q.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Z=z+b,k=X+','+Z;if(Math.abs(X)>92||Math.abs(Z)>92||seen.has(k)||wall(X,Z,2))continue;seen.add(k);q.push([X,Z]);}}
 for(const o of c.objs){const xs=o.ids.map(i=>c.vx[i]),zs=o.ids.map(i=>c.vz[i]),a=Math.floor(Math.min(...xs)*2)-3,b=Math.floor(Math.max(...xs)*2)+3,d=Math.floor(Math.min(...zs)*2)-3,e=Math.floor(Math.max(...zs)*2)+3;let ok=false;
  for(let x=a;x<=b&&!ok;x++)for(let z=d;z<=e;z++)if(seen.has(x+','+z)){ok=true;break;}if(!ok)say(o.name+' '+o.id+' bez dojścia');}
 if(!seen.has(KRA_SLEIGH.x*2+','+(KRA_SLEIGH.z+6)*2))say('sanie bez dojścia');}
const count=n=>c.objs.filter(o=>o.name===n).length;
for(const m of M)if(m.name!=='Kula śniegowa'&&count(m.name)<m.need)say('za mało: '+m.name);
if(process.argv.includes('-v')){
 const seen=new Set();for(const [n,l,v,at,top,d,,] of KRA_OBJ){if(seen.has(n))continue;seen.add(n);const all=c.objs.filter(o=>o.name===n);
  console.log('| '+[n,all.length,l,v,at,top||'–',d.join('×'),Math.round(all.reduce((a,o)=>a+o.total,0)/all.length),all.reduce((a,o)=>a+o.total,0),KRA_OBJ.filter(q=>q[0]===n).map(q=>q[6].reduce((s,p,i)=>s+(i%2?','+p+') ':'('+p),'')).join('')].join(' | ')+' |');}
 for(let z=-48;z<48;z+=1.5){let s='';for(let x=-48;x<48;x+=1){const o=plan.get(Math.floor(x*2)+','+Math.floor(z*2))||plan.get(Math.floor(x*2+1)+','+Math.floor(z*2+1));s+=o?o.name[0]:KRA_BALLS.some(b=>Math.hypot(x-b[0],z-b[1])<1)?'o':Math.hypot(x-KRA_LAKE.x,z-KRA_LAKE.z)<KRA_LAKE.r?'~':Math.hypot(x-KRA_SLEIGH.x,z-KRA_SLEIGH.z)<4?'^':Math.hypot(x-KRA_SANTA.x,z-KRA_SANTA.z)<2.2?'M':'.';}console.log(s);}
}
if(bad.length)console.log('BŁĘDY:\n'+bad.join('\n'));
assert.equal(bad.length,0);assert(c.NV<45000,'klocki '+c.NV);assert.equal(M.length,8);assert(c.objs.find(o=>o.name===M[7].name).finale);

// ===== Mechanika na atrapach =====
const calls=[],ev=[];class V{constructor(x=0,y=0,z=0){this.set(x,y,z);}set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}copy(v){return this.set(v.x,v.y,v.z);}}
const el={classList:{add:noop,remove:noop},hidden:true,textContent:''};
const P={x:0,z:42,y:0,px:0,pz:42,dir:Math.PI,spd:0,scale:1,level:2,dash:0,cd:0};
Object.assign(c,{P,mode:'dzik',NET:{on:false},roundFree:false,MISSIONS:M,mi:0,mDone:0,score:0,clock:0,cine:0,cineX:0,cineZ:0,cineDX:0,cineDZ:0,cineSide:1,scatterT:0,slowMotion:0,shake:0,quality:0,combo:0,hitsTaken:0,chaseOn:false,chaseFled:false,chaseBreak:0,destroyed:0,
 finishT:0,timeLeft:60,suckLift:0,state:'play',destroyedBy:{},bits:{count:0},bitP0:[],bitV:[],sweepMesh:{count:0},wasWir:false,reducedMotion:{matches:false},input:{},innerWidth:400,innerHeight:800,camera:{},camPos:new V(),camLook:new V(),careerT:a=>a,
 kraLand:{},STYLE3_KITS:{},cityKit:()=>({}),kraModel:noop,kraRidePose:()=>({}),KRA_RIDE_T:6,camTarget:new V(),depthAt:()=>0,chasers:[],THREE:{Vector3:V,Object3D:class{},Quaternion:class{}},addEventListener:noop,$:()=>el,destructionLevel:()=>P.level,worldHalf:()=>48,growthTarget:()=>1,toast:t=>calls.push(t),kraEvent:(n,d)=>ev.push(n),kraSound:noop,kraShowStubs:noop,
 gainPoints:noop,haptic:noop,thump:noop,spawnRaw:noop,dustBurst:noop,stopInput:noop,wirRelease:noop,clearDebris:noop,topple:o=>{o.collapsed=true;},finishWithTimeBonus(){c.timeLeft=0;},ciy:c.vy.map(y=>Math.round((y-.25)*2)),
 query(x,z,r,f){for(let i=0;i<c.NV;i++)if(c.alive[i]&&Math.abs(c.vx[i]-x)<r&&Math.abs(c.vz[i]-z)<r)f(i);},
 breakV(i){if(!c.alive[i])return;c.alive[i]=0;const o=c.objs[c.vobj[i]];o.broken++;c.t.kraHit(o,i);if(!o.done&&o.broken>=o.total*.5){o.done=true;c.destroyedBy[o.name]=(c.destroyedBy[o.name]||0)+1;}}});
for(const o of c.objs){const n=o.ids.length;o.cx=o.ids.reduce((a,i)=>a+c.vx[i],0)/n;o.cz=o.ids.reduce((a,i)=>a+c.vz[i],0)/n;o.ground0=o.ids.filter(i=>c.ciy[i]===0).length;}
runInNewContext(part('// ===== Kraina: mechanika =====','function kraUpdate(')+'this.t={kra,kraReset,kraHit,kraHop,kraSlide,kraBallStep,kraFinale,kraShowStep,kraRideStep,kraHold,kraShield,kraBounce,kraPace,kraTarget,kraWrap,kraWrapStep};',c);
const K=c.t,{kra}=K,step=(f,n,dt=.05)=>{for(let i=0;i<n;i++){c.clock+=dt;f(dt,dt);}};
// Skok z komina oddaje sterowanie do 0,6 s, dokładnie na starcie.
K.kraReset();assert(K.kraHold());step(K.kraHop,12);assert(!K.kraHold());assert.deepEqual([P.x,P.z,P.y],[0,42,0]);
// Kula: pchnięta na północ toczy się, rośnie, zalicza zburzone rzeczy, rozpada się i wraca w innym miejscu listy.
c.mi=2;P.z=29.5;P.spd=8;assert.deepEqual([...K.kraTarget()].map(Math.round),[0,2,28]);step(K.kraBallStep,1);const b=kra.balls[2];assert.equal(b.mode,'toczy');P.x=40;P.z=44;P.spd=0;step(K.kraBallStep,20);
assert(b.r>2,'kula rośnie');step(K.kraBallStep,110);assert.equal(b.mode,'brak');assert(c.destroyedBy['Kula śniegowa']>=2,'zaliczone: '+c.destroyedBy['Kula śniegowa']);assert(!c.objs.some(o=>o.minLevel>P.level+1&&o.broken));
step(K.kraBallStep,260);assert.equal(b.mode,'spi');assert.equal(b.slot,4);assert(ev.includes('kulaStart')&&ev.includes('kulaUderz')&&ev.includes('kulaKoniec'));
// Lód: szybciej i z opóźnionym skrętem, poza lodem bez zmian.
P.x=0;P.z=10;P.dir=0;P.spd=8;assert(K.kraPace()>1.2);step(K.kraSlide,20);P.dir=Math.PI/2;const z0=P.z;step(K.kraSlide,2);assert(P.z>z0,'zarzuca');P.x=30;assert.equal(K.kraPace(),1);step(K.kraSlide,40);const x1=P.x;step(K.kraSlide,5);assert.equal(P.x,x1);
// Pakowarka: paczka trzyma krótko.
K.kraWrap();K.kraWrap();assert(kra.wrap&&K.kraHold());assert.equal(c.scatterT,0);step(K.kraWrapStep,37);assert(!kra.wrap&&!K.kraHold());assert.equal(ev.filter(n=>n==='zapakowany').length,1);
// Osłona: przed misją finałową Maszyny nie da się ruszyć i odbija gracza; w finale, swobodnym i online osłony nie ma. Strzałka zawsze jest.
{const o=kra.machine,near=()=>{P.x=6;P.z=-27.2;P.spd=9;P.dir=Math.PI;P.jump=null;};c.clock+=9;Object.assign(o,{x0:-1,x1:13,z0:-37,z1:-27});
 for(let q=0;q<7;q++){c.mi=q;assert(K.kraShield(o,true),'misja '+q);}assert.equal(calls.at(-1),'Najpierw paczki!');near();K.kraBounce();assert(P.z>-27+.4&&P.spd<4);
 c.mi=5;c.clock+=5;K.kraShield(o,true);assert.equal(calls.at(-1),'Najpierw taśmy i dźwig!');c.mi=7;assert(!K.kraShield(o,true));near();K.kraBounce();assert.equal(P.z,-27.2);
 c.mi=2;c.roundFree=true;assert(!K.kraShield(o,true));c.roundFree=false;c.NET.on=true;assert(!K.kraShield(o,true));c.NET.on=false;
 for(const b of kra.balls)b.mode='brak';assert(K.kraTarget());}
// Finał: film włącza się także wtedy, gdy Maszyna sypie się kawałkami; potem Mikołaj i odlot, który zawsze się kończy.
const m=kra.machine;c.mi=7;for(const i of m.ids.slice(0,Math.ceil(m.total*.4))){c.alive[i]=0;m.broken++;}K.kraFinale(.05,.05);assert(c.cine>0&&kra.film&&m.collapsed);c.timeLeft=1;K.kraFinale(.05,.05);assert.equal(c.timeLeft,6);
c.cine=0;step(K.kraFinale,130);assert(m.done);c.mi=8;c.finishT=20;step(K.kraFinale,2);assert(kra.show&&kra.santa&&K.kraHold());assert(ev.includes('maszyna')&&ev.includes('mikolaj'));step(d=>{if(kra.show)K.kraShowStep(d);},48);assert(kra.ride&&!kra.show&&ev.includes('sanieStart'));
step(d=>{if(kra.ride)K.kraRideStep(d);},125);assert(!kra.ride&&kra.done&&P.y===0&&c.timeLeft===0);for(const n of ['maszyna','mikolaj','sanieStart'])assert.equal(ev.filter(e=>e===n).length,1,n);
// Restart czyści wszystko; online nie ma kul ani skoku.
K.kraReset();assert(!kra.film&&!kra.santa&&!kra.done);c.NET.on=true;K.kraReset();assert(!kra.balls.length&&!K.kraHold());
console.log('OK: '+c.objs.length+' obiektów, '+c.NV+' klocków, przejścia, statyka, misje, kule, lód, paczka, finał');
