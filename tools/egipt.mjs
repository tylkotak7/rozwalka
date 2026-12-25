// node tools/egipt.mjs: układ mapy „Egipt” (nic się nie nakłada, wolny start, dojście do każdego obiektu) i misje.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const part=(a,b)=>{const s=html.indexOf(a),e=html.indexOf(b,s);assert(s>=0&&e>s,a);return html.slice(s,e);};
const c={S:.5};
runInNewContext(part('const EZ_START=','const ezKit=')+part('const EZ_OBJ=[','function buildEgipt')+part('const EZ_BOSS=','const EZ_BLOWN')+part('const MISSIONS_EGYPT=','const MISSIONS_NY=')+'this.t={O:EZ_OBJ,A:EZ_START,B:EZ_BOSS,N:EZ_HITS,M:MISSIONS_EGYPT};',c);
const {O,A,B,N,M}=c.t,box=[],bad=[];
for(const [name,lvl,,,,[w,h,d],spots,rot=[]] of O)for(let n=0;n<spots.length;n+=2){
 const q=rot[n/2]||0,W=q?d:w,D=q?w:d,x=Math.round((spots[n]-W/4)*2)/2,z=Math.round((spots[n+1]-D/4)*2)/2;box.push({name,lvl,n:n/2,x0:x,z0:z,x1:x+W/2,z1:z+D/2});}
const hit=(a,b,g=0)=>a.x0<b.x1+g&&b.x0<a.x1+g&&a.z0<b.z1+g&&b.z0<a.z1+g;
box.forEach((a,i)=>{const t=a.name+' '+a.n;
 if(a.x0<-48||a.z0<-48||a.z1>48||a.x1>48)bad.push(t+' poza mapą '+[a.x0,a.z0,a.x1,a.z1]);
 if(hit(a,{x0:A.x,x1:A.x,z0:A.z,z1:A.z},2.4))bad.push(t+' na starcie');
 if(a.name!=='Feluka'&&a.x1>26)bad.push(t+' w Nilu');if(a.name==='Feluka'&&a.x0<27)bad.push(t+' na brzegu');
 for(let j=0;j<i;j++)if(hit(a,box[j]))bad.push(t+' nachodzi na '+box[j].name+' '+box[j].n);});
// Zalanie siatki 0,5 j.: mały dzik (promień 0,9) musi dojść do każdego obiektu bez rozbijania czegokolwiek.
{const free=(x,z)=>Math.abs(x)<47.2&&Math.abs(z)<47.2&&!box.some(b=>x>b.x0-.9&&x<b.x1+.9&&z>b.z0-.9&&z<b.z1+.9),seen=new Set(),q=[[A.x,A.z]];
 while(q.length){const [x,z]=q.pop(),k=x+','+z;if(seen.has(k)||!free(x,z))continue;seen.add(k);q.push([x+.5,z],[x-.5,z],[x,z+.5],[x,z-.5]);}
 const P=[...seen].map(k=>k.split(',').map(Number));for(const b of box)if(!P.some(([x,z])=>x>b.x0-2&&x<b.x1+2&&z>b.z0-2&&z<b.z1+2))bad.push(b.name+' '+b.n+' bez dojścia');}
for(const m of M){const n=box.filter(b=>b.name===m.name).length;if(m.name==='Złoty Dzik')assert.equal(m.need,N);else if(n<m.need)bad.push('za mało: '+m.name);
 const lvl=O.find(o=>o[0]===m.name)?.[1];if(lvl>m.lvl)bad.push(m.name+' wymaga poziomu '+lvl);}
{const p=box.find(b=>b.name==='Wielka Piramida');assert(Math.abs((p.x0+p.x1)/2-B.x)<.6&&Math.abs((p.z0+p.z1)/2-B.z)<.6,'Złoty Dzik w środku piramidy');}
assert.deepEqual(bad,[]);console.log('Egipt: układ i misje OK ('+box.length+' obiektów)');
