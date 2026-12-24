// node tools/poznan.mjs: układ mapy „Poznań nocą”, statyka brył i misje. Z „-v” wypisuje tabelę typów i plan mapy.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function part(a,b){const s=html.indexOf(a),e=html.indexOf(b,s);assert(s>=0&&e>s,a);return html.slice(s,e);}
const line=n=>{const s=html.indexOf('\nfunction '+n+'(')+1;assert(s>0,n);return html.slice(s,html.indexOf('\n}',s)<0?undefined:Math.min(...['\nfunction ','\nconst ','\n//'].map(q=>html.indexOf(q,s)).filter(q=>q>0)));};
const noop=()=>{};
const c={S:.5,MAXV:150000,objs:[],vx:[],vy:[],vz:[],vcol:[],vmat:[],vobj:[],alive:[],NV:0,nightSrc:[],mapId:'poznan',pick:a=>a[0],nightLight:noop};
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
console.log('OK: '+c.objs.length+' obiektów, '+c.NV+' klocków, przejścia, statyka, misje');
