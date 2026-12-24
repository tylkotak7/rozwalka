// node tools/krakow.mjs: układ mapy „Kraków”, statyka brył i misje. Z „-v” wypisuje tabelę typów i plan mapy.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function part(a,b){const s=html.indexOf(a),e=html.indexOf(b,s);assert(s>=0&&e>s,a);return html.slice(s,e);}
const line=n=>{const s=html.indexOf('\nfunction '+n+'(')+1;assert(s>0,n);return html.slice(s,html.indexOf('\n}',s)<0?undefined:Math.min(...['\nfunction ','\nconst ','\n//'].map(q=>html.indexOf(q,s)).filter(q=>q>0)));};
const noop=()=>{};
const c={S:.5,MAXV:150000,objs:[],vx:[],vy:[],vz:[],vcol:[],vmat:[],vobj:[],alive:[],NV:0,nightSrc:[],mapId:'krakow',pick:a=>a[0],nightLight:noop};
runInNewContext([part('const PLASTER=0,','\n'),part('const paint=(color,material)','\n'),part('function obj(name,minLevel','function box('),line('car'),line('lamp'),line('bench'),line('latarniaNoc'),
 part('const wigIn=','\n'),part('// ===== Kraków: dane i klocki =====','// ===== Kraków: teren ====='),
 part('const MISSIONS_KRK=','const MISSIONS_POZ='),'buildKrakow2();this.t={M:MISSIONS_KRK,KRK_OBJ,KRK_START,KRK_LANES,KRK_LAIR,KRK_RAMS,KRK_ARENA_I,KRK_CARTS,KRK_RIVER,krkBed};'].join('\n'),c);
const {M,KRK_OBJ,KRK_START,KRK_LANES,KRK_LAIR,KRK_RAMS,KRK_ARENA_I,KRK_CARTS,KRK_RIVER,krkBed}=c.t,bad=[];
const cells=new Map(),plan=new Map(),key=i=>[c.vx[i]*2-.5,c.vy[i]*2-.5,c.vz[i]*2-.5].join();
const say=t=>{if(!bad.includes(t))bad.push(t);};
for(let i=0;i<c.NV;i++){const o=c.objs[c.vobj[i]],n=o.name+' '+o.id,k=key(i),x=c.vx[i],y=c.vy[i],z=c.vz[i];
 if(cells.has(k))say(n+' zachodzi na '+c.objs[c.vobj[cells.get(k)]].name+'');cells.set(k,i);
 if(Math.max(Math.abs(x),Math.abs(z))>=48)say(n+' poza mapą');
 if(Math.hypot(x-KRK_START.x,z-KRK_START.z)<=3.2)say(n+' na starcie');
 for(const l of KRK_LANES)if(Math.abs(z-l.c)<1.1)say(n+' na jezdni');
 if(krkBed(x,z)<-.12)say(n+' wisi nad dnem Wisły');
 if(y<4){KRK_RAMS.forEach(([a,b],m)=>{if(Math.hypot(x-a,z-b)<1.7)say(n+' na baranie '+m+'');});KRK_CARTS.forEach(([a,b,d],m)=>{const u=x-a,v=z-b,f=u*Math.sin(d)+v*Math.cos(d),s=u*Math.cos(d)-v*Math.sin(d);if(f>-1.6&&f<4.6&&Math.abs(s)<1.2)say(n+' na dorożce '+m+'');});}
 if(y<4)plan.set(Math.floor(x*2)+','+Math.floor(z*2),o);
}
// Każda bryła jest w jednym kawałku i stoi na ziemi.
for(const o of c.objs){const left=new Set(o.ids),todo=[o.ids.find(i=>c.vy[i]<.5)];if(todo[0]===undefined){say(o.name+' wisi');continue;}left.delete(todo[0]);
 while(todo.length){const [x,y,z]=key(todo.pop()).split(',').map(Number);
  for(const [a,b,d] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const i=cells.get([x+a,y+b,z+d].join());if(left.has(i)){left.delete(i);todo.push(i);}}}
 if(left.size)say(o.name+' w kawałkach: '+left.size+' luźnych, np. '+[...left].slice(0,4).map(i=>key(i)).join(' | ')+' | środek '+(()=>{const q=o.ids;return Math.min(...q.map(i=>c.vx[i]*2-.5))+','+Math.min(...q.map(i=>c.vz[i]*2-.5));})());}
// Przejścia: od startu dzik (promień 1 j.) dochodzi do każdego obiektu i na każde miejsce barana, nie rozbijając niczego.
{const wall=(x,z,r)=>{for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(a*a+b*b<=r*r+.5&&plan.has((x+a)+','+(z+b)))return true;return false;};
 const s=[KRK_START.x*2,Math.round(KRK_START.z*2)],seen=new Set([s+'']),q=[s];while(q.length){const [x,z]=q.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Z=z+b,k=X+','+Z;if(Math.abs(X)>92||Math.abs(Z)>92||seen.has(k)||wall(X,Z,2))continue;seen.add(k);q.push([X,Z]);}}
 KRK_RAMS.forEach(([x,z],n)=>{if(!seen.has(Math.round(x*2)+','+Math.round(z*2)))say('baran '+n+' bez dojścia');});
 for(const o of c.objs){const xs=o.ids.map(i=>c.vx[i]),zs=o.ids.map(i=>c.vz[i]),a=Math.floor(Math.min(...xs)*2)-3,b=Math.floor(Math.max(...xs)*2)+3,d=Math.floor(Math.min(...zs)*2)-3,e=Math.floor(Math.max(...zs)*2)+3;let ok=false;
  for(let x=a;x<=b&&!ok;x++)for(let z=d;z<=e;z++)if(seen.has(x+','+z)){ok=true;break;}if(!ok)say(o.name+' '+o.id+' bez dojścia');}}
const count=n=>c.objs.filter(o=>o.name===n).length;
for(const m of M)if(!['Dorożka','Baran z siarką','Smok Wawelski'].includes(m.name)&&count(m.name)<m.need)say('za mało: '+m.name);
if(process.argv.includes('-v')){
 for(const n of new Set(c.objs.map(o=>o.name))){const all=c.objs.filter(o=>o.name===n),q=KRK_OBJ.find(q=>q[0]===n),t=all.reduce((a,o)=>a+o.total,0),o=all[0];
  const mid=o=>{const x=o.ids.map(i=>c.vx[i]),z=o.ids.map(i=>c.vz[i]);return '('+(Math.min(...x)+Math.max(...x))/2+','+(Math.min(...z)+Math.max(...z))/2+')';};
  console.log('| '+[n,all.length,o.minLevel,o.val,o.collapseAt,o.toppleAt||'–',q?q[5].join('×'):'stary model',Math.round(t/all.length),t,q?KRK_OBJ.filter(q=>q[0]===n).map(q=>q[6].reduce((s,p,i)=>s+(i%2?','+p+') ':'('+p),'')).join(''):all.map(mid).join(' ')].join(' | ')+' |');}
 for(let z=-48;z<48;z+=1.5){let s='';for(let x=-48;x<48;x+=1){const o=plan.get(Math.floor(x*2)+','+Math.floor(z*2))||plan.get(Math.floor(x*2+1)+','+Math.floor(z*2+1));s+=o?o.name[0]:KRK_RAMS.some(([a,b])=>Math.hypot(a-x,b-z)<.8)?'*':KRK_LANES.some(l=>Math.abs(z-l.c)<1)?'=':z>KRK_RIVER.z0?'~':'.';}console.log(s);}
}
console.log(c.objs.length+' obiektów, '+c.NV+' klocków');
if(bad.length)console.log('BŁĘDY:\n'+bad.join('\n'));
assert.equal(bad.length,0);assert(c.NV<=45000,'klocki '+c.NV);assert(c.objs.length>=130&&c.objs.length<=160,'obiekty '+c.objs.length);assert.equal(M.length,10);

// ===== Mechanika na atrapach =====
const calls=[],ev=[];class V{set(){return this;}lerp(){return this;}copy(){return this;}setHex(){return this;}setScalar(){return this;}multiplyScalar(){return this;}}
class Box{constructor(){this.position=new V();this.rotation=new V();this.scale=new V();this.visible=true;}}
const el={classList:{add:noop,remove:noop},hidden:true,textContent:''},u=()=>({value:new V()}),light=()=>({color:new V(),groundColor:new V()});
const P={x:0,z:-8.5,y:0,dir:Math.PI,spd:0,scale:1,level:2,dash:0,cd:0,jump:null};
Object.assign(c,{P,mode:'dzik',NET:{on:false},roundFree:false,MISSIONS:M,mi:0,mDone:0,score:0,clock:0,cine:0,scatterT:0,slowT:0,slowMotion:0,shake:0,hitStop:0,quality:0,combo:0,comboT:0,maxCombo:0,destroyed:0,qualityGlow:0,
 finishT:0,timeLeft:60,state:'play',destroyedBy:{},chaseOn:false,reducedMotion:{matches:false},innerWidth:400,innerHeight:800,camera:{position:new V(),lookAt:noop},camPos:new V(),camLook:new V(),careerT:a=>a,krkLand:{add:noop},krkParts:{},krkLandReady:true,groundTarget:null,
 THREE:{Vector3:V,Vector4:V,Color:V,Matrix4:V,Quaternion:V,Mesh:Box,RingGeometry:V,CircleGeometry:V,MeshBasicMaterial:V},skyUniforms:{horizon:u(),zenith:u(),sunTint:u(),night:u()},scene:{background:new V(),fog:{color:new V()}},hemi:light(),sun:light(),renderer:{},voxelGlow:{},skyColors:{krakow:{},krakow_zmierzch:{}},
 $:()=>el,destructionLevel:()=>P.level,worldHalf:()=>48,toast:t=>calls.push(t),krkEvent:(n,d)=>ev.push(d?.co?n+':'+d.co:n),krkSound:noop,popup:noop,wigPeek:noop,krkSky:noop,shieldBrake:noop,cityKit:noop,STYLE3_KITS:{},
 gainPoints:noop,earnGrowth:noop,haptic:noop,thump:noop,materialSound:noop,playFx:noop,spawnRaw:noop,dustBurst:noop,topple:o=>{o.collapsed=true;},ciy:c.vy.map(y=>Math.round((y-.25)*2)),queryRubble:noop,deb:{count:0},kraNoise:()=>.5,
 query(x,z,r,f){for(let i=0;i<c.NV;i++)if(c.alive[i]&&Math.abs(c.vx[i]-x)<r&&Math.abs(c.vz[i]-z)<r)f(i);},
 breakV(i){if(!c.alive[i])return;const o=c.objs[c.vobj[i]];if(c.t.krkShield(o,false))return;c.alive[i]=0;o.broken++;c.t.krkHit(o,i);if(!o.done&&o.broken>=o.total*o.collapseAt){o.done=true;c.destroyedBy[o.name]=(c.destroyedBy[o.name]||0)+1;}}});
for(const o of c.objs){const n=o.ids.length,xs=o.ids.map(i=>c.vx[i]),zs=o.ids.map(i=>c.vz[i]);o.cx=xs.reduce((a,b)=>a+b,0)/n;o.cz=zs.reduce((a,b)=>a+b,0)/n;o.x0=Math.min(...xs)-.25;o.x1=Math.max(...xs)+.25;o.z0=Math.min(...zs)-.25;o.z1=Math.max(...zs)+.25;}
runInNewContext([part('function boxOut(','function kraBounce('),part('function rollMark(','const KRA_ROLL='),part('// ===== Kraków: mechanika =====','STYLE3_KITS.krakow='),
 'this.t={krk,krkReset,krkHit,krkShield,krkUpdate,krkTarget,krkCalm,krkMouthAt,krkPopPos,KRK_POP,KRK_POP_T,krkWet,krkSink};'].join('\n'),c);
const T=c.t,{krk}=T,has=n=>ev.filter(e=>e===n).length,step=(n,dt=.05)=>{for(let i=0;i<n;i++){c.clock+=dt;c.cine=Math.max(0,c.cine-dt);T.krkUpdate(dt,dt);}};
T.krkReset();assert.equal(krk.rams.length,5);assert.equal(krk.carts.length,4);assert(!T.krkCalm());
// Dorożka: koń odbiega, powóz się toczy i zalicza misję.
{c.mi=2;const q=krk.carts[2];P.x=q.x;P.z=q.z-1.4;P.dir=0;P.spd=9;P.dash=1;step(1);assert.equal(q.mode,'toczy');assert.equal(q.horse.mode,'biegnie');assert.equal(c.destroyedBy['Dorożka'],1);P.spd=P.dash=0;P.x=0;P.z=-8.5;step(150);assert(q.mode==='brak'&&q.horse.mode==='brak');}
// Baran: leci, miażdży, do misji liczy się dopiero w misji z baranem; potem wraca świeży.
{const shoot=()=>{const b=krk.rams[2];Object.assign(b,{x:-1,z:-17.5,mode:'lezy'});P.x=-1;P.z=-15.8;P.dir=Math.PI*1.1;P.spd=12;step(1);assert.equal(b.mode,'leci');P.x=0;P.z=-8.5;P.spd=0;step(75);assert.equal(b.mode,'brak');return b;};
 shoot();assert.equal(c.destroyedBy['Baran z siarką']||0,0);c.mi=3;const b=krk.rams[0];Object.assign(b,{x:4,z:-9,mode:'lezy'});P.x=4;P.z=-7.4;P.dir=Math.PI;P.spd=12;step(1);P.x=0;P.z=-8.5;P.spd=0;step(160);assert(c.destroyedBy['Baran z siarką']>=1,'baran');assert(krk.rams.every(b=>b.mode==='lezy'));assert(T.krkTarget());}
// Lot: hejnał, start, dwa ognie z zapowiedzią, kradzież, powrót. Jama jest nietykalna.
{step(520);assert(has('hejnal')>=1&&has('smokStart')>=1&&has('smokLot')>=1&&has('smokOgien:cien')>=2&&has('smokOgien:ogien')>=2&&has('smokKradnie')>=1&&has('smokSiada')>=1,ev.join());for(let q=0;q<8;q++){c.mi=q;assert(T.krkShield(krk.lair,true));}c.mi=8;assert(!T.krkShield(krk.lair,true));}
// Jama otwarta: zmierzch, smok siada; trzy karmienia obniżają Wisłę, film i mały smok zawsze.
{const o=krk.lair;for(const i of o.ids.slice(0,Math.ceil(o.total*.8)))c.breakV(i);assert(o.done);c.mi=9;step(40);assert.equal(krk.dragon.mode,'siedzi');assert(T.krkCalm()&&krk.dusk>0);let w=krk.water.level;assert(T.krkWet(0,46)&&!T.krkWet(0,30));
 for(let n=1;n<=3;n++){let tries=0;while(krk.fed<n&&tries++<6){const b=krk.rams.find(b=>b.mode==='lezy'&&b.z>12);if(!b){step(10);continue;}const [mx,,mz]=T.krkMouthAt(),a=Math.atan2(mx-b.x,mz-b.z);P.x=b.x-Math.sin(a)*1.5;P.z=b.z-Math.cos(a)*1.5;P.dir=a;P.spd=9;step(1);P.spd=0;step(50);}
  assert.equal(krk.fed,n,'karmienie '+n);assert(tries<=3,'próby '+tries);step(40);assert(krk.water.level<w-.3,'woda');w=krk.water.level;}
 assert.equal(c.destroyedBy['Smok Wawelski'],3);assert(krk.film);c.timeLeft=1;step(200);assert.equal(krk.film,2);assert(has('smokBalon')===1&&has('odbicie')===5&&has('smokMaly')===1&&has('woda')===3);assert(c.timeLeft>=1);assert(!T.krkWet(0,46)&&T.krkSink()>=-1.6);}
for(const [t,x,,z] of T.KRK_POP){const p=T.krkPopPos(t);assert(Math.hypot(p[0]-x,p[2]-z)<.01);}
// Restart przywraca wszystko; online nie ma smoka, baranów ani dorożek.
T.krkReset();assert(!krk.film&&!krk.fed&&!krk.dusk&&krk.water.level===.3&&krk.dragon.mode==='spi'&&krk.carts.every(c=>c.mode==='stoi'));
c.NET.on=true;T.krkReset();const n0=ev.length;step(700);assert(!krk.rams.length&&!krk.carts.length&&krk.dragon.mode==='spi');assert(ev.slice(n0).every(e=>e==='golebie'));
console.log('OK: przejścia, statyka, misje, dorożki, barany, lot, karmienie, Wisła, film, restart, online');
