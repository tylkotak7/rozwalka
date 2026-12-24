// node tools/poznan.mjs: układ mapy „Poznań nocą”, statyka brył i misje. Z „-v” wypisuje tabelę typów i plan mapy.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function part(a,b){const s=html.indexOf(a),e=html.indexOf(b,s);assert(s>=0&&e>s,a);return html.slice(s,e);}
const line=n=>{const s=html.indexOf('\nfunction '+n+'(')+1;assert(s>0,n);return html.slice(s,html.indexOf('\n}',s)<0?undefined:Math.min(...['\nfunction ','\nconst ','\n//'].map(q=>html.indexOf(q,s)).filter(q=>q>0)));};
const noop=()=>{};
const c={wreckLeft:()=>false,addWreck:noop,POZ_RATUSZ_T:{hits:[1.5,2.25,3.2]},S:.5,MAXV:150000,objs:[],vx:[],vy:[],vz:[],vcol:[],vmat:[],vobj:[],alive:[],NV:0,nightSrc:[],mapId:'poznan',pick:a=>a[0],nightLight:noop};
runInNewContext([part('const PLASTER=0,','\n'),part('const paint=(color,material)','\n'),part('function obj(name,minLevel','function box('),line('car'),line('lamp'),line('bench'),line('latarniaNoc'),
 part('const wigIn=','\n'),part('const kraSpruce=','const kraStable='),part('// ===== Poznań: dane i klocki =====','// ===== Poznań: teren ====='),
 part('const MISSIONS_POZ=','const MISSIONS_PORT='),'buildPoznan();this.t={M:MISSIONS_POZ,POZ_OBJ,POZ_START,POZ_RAIL,POZ_LANES,POZ_WHEEL,POZ_CLOCK,POZ_DOORS};'].join('\n'),c);
const {M,POZ_OBJ,POZ_START,POZ_RAIL,POZ_LANES,POZ_WHEEL,POZ_CLOCK,POZ_DOORS}=c.t,bad=[];
const cells=new Map(),plan=new Map(),key=i=>[c.vx[i]*2-.5,c.vy[i]*2-.5,c.vz[i]*2-.5].join();
const say=t=>{if(!bad.includes(t))bad.push(t);};
for(let i=0;i<c.NV;i++){const o=c.objs[c.vobj[i]],n=o.name+' '+o.id,k=key(i),x=c.vx[i],y=c.vy[i],z=c.vz[i];
 if(cells.has(k))say(n+' zachodzi na '+c.objs[c.vobj[cells.get(k)]].name+' '+[x,z]);cells.set(k,i);
 if(Math.max(Math.abs(x),Math.abs(z))>=48)say(n+' poza mapą');
 if(Math.hypot(x-POZ_START.x,z-POZ_START.z)<=3.2)say(n+' na starcie');
 if(Math.abs(z-POZ_RAIL.z)<1.75)say(n+' na torach');
 for(const l of POZ_LANES)if(Math.abs(z-l.c)<1.1)say(n+' na jezdni');
 if(Math.abs(z-POZ_WHEEL.z)<.8&&Math.hypot(x-POZ_WHEEL.x,y-POZ_WHEEL.y)<POZ_WHEEL.r+.9&&y>1&&o.name!=='Diabelski młyn')say(n+' w kole młyna');
 if(y<4)plan.set(Math.floor(x*2)+','+Math.floor(z*2),o);
}
// Każda bryła jest w jednym kawałku i stoi na ziemi.
for(const o of c.objs){const left=new Set(o.ids),todo=[o.ids.find(i=>c.vy[i]<.5)];if(todo[0]===undefined){say(o.name+' wisi');continue;}left.delete(todo[0]);
 while(todo.length){const [x,y,z]=key(todo.pop()).split(',').map(Number);
  for(const [a,b,d] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const i=cells.get([x+a,y+b,z+d].join());if(left.has(i)){left.delete(i);todo.push(i);}}}
 if(left.size)say(o.name+' '+(o.wigC?.kind||'')+' w kawałkach: '+left.size+' luźnych, np. '+key([...left][0]));}
// Przejścia: od startu dzik (promień 1 j.) dochodzi do każdego obiektu, nie rozbijając niczego.
{const wall=(x,z,r)=>{for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(a*a+b*b<=r*r+.5&&plan.has((x+a)+','+(z+b)))return true;return false;};
 const s=[POZ_START.x*2,POZ_START.z*2],seen=new Set([s+'']),q=[s];while(q.length){const [x,z]=q.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Z=z+b,k=X+','+Z;if(Math.abs(X)>92||Math.abs(Z)>92||seen.has(k)||wall(X,Z,2))continue;seen.add(k);q.push([X,Z]);}}
 for(const o of c.objs){const xs=o.ids.map(i=>c.vx[i]),zs=o.ids.map(i=>c.vz[i]),a=Math.floor(Math.min(...xs)*2)-3,b=Math.floor(Math.max(...xs)*2)+3,d=Math.floor(Math.min(...zs)*2)-3,e=Math.floor(Math.max(...zs)*2)+3;let ok=false;
  for(let x=a;x<=b&&!ok;x++)for(let z=d;z<=e;z++)if(seen.has(x+','+z)){ok=true;break;}if(!ok)say(o.name+' '+o.id+' bez dojścia');}}
// Zegar i drzwiczki koziołków są tam, gdzie mówią stałe.
{const at=(x,y,z)=>cells.get([Math.round(x*2-.5),Math.round(y*2-.5),Math.round(z*2-.5)].join());const f=at(POZ_CLOCK.x+.25,POZ_CLOCK.y,POZ_CLOCK.z-.25),d=at(POZ_DOORS.x+.25,POZ_DOORS.y,POZ_DOORS.z-.25);
 if(c.vmat[f]!==8)say('zegar nie na miejscu');if(c.vmat[d]!==3)say('drzwiczki nie na miejscu');}
const count=n=>c.objs.filter(o=>o.name===n||n==='Kram'&&o.name==='Kram z herbatą').length;
for(const m of M)if(!['Koziołek','Bimba'].includes(m.name)&&count(m.name)<m.need)say('za mało: '+m.name);
if(process.argv.includes('-v')){
 for(const n of new Set(c.objs.map(o=>o.name))){const all=c.objs.filter(o=>o.name===n),q=POZ_OBJ.find(q=>q[0]===n),t=all.reduce((a,o)=>a+o.total,0),o=all[0];
  const mid=o=>{const x=o.ids.map(i=>c.vx[i]),z=o.ids.map(i=>c.vz[i]);return '('+(Math.min(...x)+Math.max(...x))/2+','+(Math.min(...z)+Math.max(...z))/2+')';};
  console.log('| '+[n,all.length,o.minLevel,o.val,o.collapseAt,o.toppleAt||'–',q?q[5].join('×'):'stary model',Math.round(t/all.length),t,q?POZ_OBJ.filter(q=>q[0]===n).map(q=>q[6].reduce((s,p,i)=>s+(i%2?','+p+') ':'('+p),'')).join(''):all.map(mid).join(' ')].join(' | ')+' |');}
 for(let z=-48;z<48;z+=1.5){let s='';for(let x=-48;x<48;x+=1){const o=plan.get(Math.floor(x*2)+','+Math.floor(z*2))||plan.get(Math.floor(x*2+1)+','+Math.floor(z*2+1));s+=o?o.name[0]:Math.abs(z-POZ_RAIL.z)<1?'=':'.';}console.log(s);}
 console.log(c.objs.length+' obiektów, '+c.NV+' klocków');
}
if(bad.length)console.log('BŁĘDY:\n'+bad.join('\n'));
assert.equal(bad.length,0);assert(c.NV<45000,'klocki '+c.NV);assert(c.objs.length>=120&&c.objs.length<=160,'obiekty '+c.objs.length);assert.equal(M.length,10);assert(c.objs.find(o=>o.name===M[9].name).finale);

// ===== Mechanika na atrapach =====
const calls=[],ev=[];class V{set(){return this;}lerp(){return this;}copy(){return this;}}
const el={classList:{add:noop,remove:noop},hidden:true,textContent:''};
const P={x:0,z:43,y:0,dir:Math.PI,spd:0,scale:1,level:2,dash:0,cd:0};
Object.assign(c,{P,mode:'dzik',NET:{on:false},roundFree:false,MISSIONS:M,mi:0,mDone:0,score:0,clock:0,cine:0,cineX:0,cineZ:0,cineDX:0,cineDZ:0,cineSide:1,scatterT:0,slowT:0,slowMotion:0,shake:0,hitStop:0,quality:0,combo:0,comboT:0,maxCombo:0,destroyed:0,
 finishT:0,timeLeft:60,state:'play',destroyedBy:{},chaseOn:false,reducedMotion:{matches:false},innerWidth:400,innerHeight:800,camera:{},camPos:new V(),camLook:new V(),careerT:a=>a,pozLand:{add:noop},pozParts:{},dirtyObjs:new Set(),
 THREE:{Vector3:V,Vector4:V},addEventListener:noop,$:()=>el,destructionLevel:()=>P.level,worldHalf:()=>48,toast:t=>calls.push(t),pozEvent:(n,d)=>ev.push(d.co?n+':'+d.co:n),pozSound:noop,popup:noop,
 gainPoints:noop,earnGrowth:noop,haptic:noop,thump:noop,creak:noop,materialSound:noop,playFx:noop,spawnRaw:noop,dustBurst:noop,topple:o=>{o.collapsed=true;},ciy:c.vy.map(y=>Math.round((y-.25)*2)),
 query(x,z,r,f){for(let i=0;i<c.NV;i++)if(c.alive[i]&&Math.abs(c.vx[i]-x)<r&&Math.abs(c.vz[i]-z)<r)f(i);},
 breakV(i){if(!c.alive[i])return;const o=c.objs[c.vobj[i]];if(c.t.pozShield(o,false))return;c.alive[i]=0;o.broken++;c.t.pozHit(o,i);if(!o.done&&o.broken>=o.total*.5){o.done=true;c.destroyedBy[o.name]=(c.destroyedBy[o.name]||0)+1;}}});
for(const o of c.objs){const n=o.ids.length,xs=o.ids.map(i=>c.vx[i]),zs=o.ids.map(i=>c.vz[i]);o.cx=xs.reduce((a,b)=>a+b,0)/n;o.cz=zs.reduce((a,b)=>a+b,0)/n;o.x0=Math.min(...xs)-.25;o.x1=Math.max(...xs)+.25;o.z0=Math.min(...zs)-.25;o.z1=Math.max(...zs)+.25;o.ground0=o.ids.filter(i=>c.ciy[i]===0).length;}
runInNewContext([part('function trainPlace(T,R)','const WIG_ROUTE='),part('function boxOut(','function kraBounce('),part('function rollMark(','const KRA_ROLL='),part('const filmReady=','function kraFinale('),part('// ===== Poznań: mechanika =====','function pozUpdate('),
 'this.t={poz,pozReset,pozHit,pozShield,pozBellStep,pozGoatStep,pozWheelStep,pozMillCheck,pozFinale,pozTarget,pozCalm,tram:dt=>trainStep(poz.tram,POZ_ROUTE,dt)};'].join('\n'),c);
const T=c.t,{poz}=T,step=(f,n,dt=.05)=>{for(let i=0;i<n;i++){c.clock+=dt;f(dt,dt);}},has=n=>ev.filter(e=>e===n).length;
const goats=(dt)=>{T.pozBellStep(dt);T.pozGoatStep(dt);};
// Zegar bije po kilkunastu sekundach, dwa koziołki schodzą na dół, dobiegają i lekko trykają; Straż Miejska ma wtedy wolne.
T.pozReset();assert(!T.pozCalm());step(goats,280);assert.equal(has('zegar'),1);assert.equal(has('koziolekStart'),2);assert(T.pozCalm());
P.x=2;P.z=-14;step(goats,60);assert(has('koziolekUderz:gracz')>=1);step(goats,240);assert.equal(has('koziolekKoniec'),2);assert(!T.pozCalm());
// W misji z koziołkami następne wychodzą od razu; trafiony leci, miażdży do poziomu gracza+1 i zalicza misję.
c.mi=2;step(goats,75);{const g=poz.goats[0];assert.equal(g.mode,'biegnie');Object.assign(g,{x:-13,z:27,t:1,hold:0});P.x=-13;P.z=28.2;P.dir=Math.PI;P.dash=.4;P.spd=12;step(goats,1);assert.equal(g.mode,'leci');P.x=44;P.z=2;P.dash=P.spd=0;step(goats,60);assert.equal(g.mode,'brak');}
assert(has('koziolekUderz:strzal')===1&&has('koziolekUderz:pocisk')>0);assert(c.destroyedBy['Koziołek']>=1);assert(T.pozTarget());
// Osłona Ratusza: do ostatniej misji, nie w swobodnym i online.
{const o=poz.town;for(let q=0;q<9;q++){c.mi=q;assert(T.pozShield(o,true),'misja '+q);}c.mi=9;assert(!T.pozShield(o,true));c.mi=2;c.roundFree=true;assert(!T.pozShield(o,true));c.roundFree=false;c.NET.on=true;assert(!T.pozShield(o,true));c.NET.on=false;}
// Bimba: poziom 1 odbija się, szarża wykoleja, po 14 s jedzie następny kurs. Online jeździ, ale nie reaguje.
c.mi=0;for(const g of poz.goats)g.mode='brak';P.level=1;P.x=0;P.z=-3;for(let i=0;i<400&&!calls.includes('Użyj szarży!');i++)step(T.tram,1);assert(calls.includes('Użyj szarży!'));assert.equal(poz.tram.mode,'jazda');
poz.tram.bump=0;P.x=poz.tram.x;P.z=-3;P.dash=1;step(T.tram,1);assert.equal(poz.tram.mode,'slizg');assert.equal(c.destroyedBy.Bimba,1);P.dash=0;step(T.tram,290);assert.equal(poz.tram.mode,'jazda');assert(has('bimba')===1&&has('bimbaPowrot')===1);
c.NET.on=true;{const x=poz.tram.x;P.x=x;P.z=-4;P.dash=1;step(T.tram,3);assert.equal(poz.tram.mode,'jazda');assert.notEqual(poz.tram.x,x);}c.NET.on=false;P.dash=0;
// Młyn: podcięty urywa się, w 3-5 s toczy się do końca placu, miażdży kramy, nie rusza Ratusza i nie zabiera czasu.
{const o=poz.mill,k0=c.destroyedBy.Kram||0;T.pozMillCheck(o);assert.equal(poz.wheel.mode,'stoi');for(const i of o.ids)if(c.ciy[i]>1&&c.ciy[i]<7&&c.vx[i]<36)c.breakV(i);T.pozMillCheck(o);assert.equal(poz.wheel.mode,'rusza');assert(T.pozCalm());assert.equal(c.destroyedBy['Diabelski młyn'],1);
 const t0=c.timeLeft;let n=0;while(poz.wheel.mode!=='brak'&&n++<200)step(T.pozWheelStep,1);assert(n>50&&n<100,'młyn '+n);assert(c.timeLeft>t0+2);assert((c.destroyedBy.Kram||0)-k0>=2,'zgniecione kramy');assert(has('mlynStart')===1&&has('mlynToczy')>3&&has('mlynKoniec')===1);assert(!poz.town.broken);}
// Finał: pęknięcie rusza zegar, potem film zawsze, także gdy Ratusz sypie się kawałkami.
c.mi=9;c.cine=0;c.timeLeft=30;const o=poz.town;o.cracking=true;step(T.pozFinale,2);assert(poz.strike&&poz.goats.every(g=>g.mode==='gzyms')&&c.cine>0);step(T.pozFinale,32);assert.equal(poz.clock,0);assert(has('koziolekUderz:koziolek')>=1);
o.cracking=false;for(const i of o.ids.slice(0,Math.ceil(o.total*.4)))c.breakV(i);step(T.pozFinale,1);assert(poz.film&&o.collapsed&&c.cine>=6);c.timeLeft=1;step(T.pozFinale,1);assert.equal(c.timeLeft,6);step(T.pozFinale,130);assert(o.done);assert.equal(has('ratusz'),1);
// Restart czyści wszystko; online nie ma koziołków.
T.pozReset();assert(!poz.film&&!poz.strike&&poz.clock===1&&poz.wheel.mode==='stoi'&&poz.goats.every(g=>g.mode==='brak'));c.NET.on=true;step(goats,400);assert(poz.goats.every(g=>g.mode==='brak'));
console.log('OK: '+c.objs.length+' obiektów, '+c.NV+' klocków, przejścia, statyka, misje, koziołki, bimba, młyn, osłona, finał');
