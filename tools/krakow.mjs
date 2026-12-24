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
