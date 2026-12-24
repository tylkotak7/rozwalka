// node tools/kraina.mjs: układ mapy „Kraina Mikołaja”, statyka brył i misje. Z „-v” wypisuje tabelę typów i plan mapy.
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
console.log('OK: '+c.objs.length+' obiektów, '+c.NV+' klocków, przejścia, statyka, misje');
