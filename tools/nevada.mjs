// node tools/nevada.mjs: układ Nevady i Księżyca (nic się nie nakłada, wolny start, wolna droga, dojście do każdego obiektu), misje i finał.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const part=(a,b)=>{const s=html.indexOf(a),e=html.indexOf(b,s);assert(s>=0&&e>s,a);return html.slice(s,e);};
const c={S:.5,Math};
runInNewContext(part('const KN_START=','const knKit=')+part('const KN_OBJ=[','function buildKanion')+part('const KN_SHOTS=','const kns=')+part('const MISSIONS_NEV=','const MISSIONS_MOON=')+part('const MISSIONS_MOON=','\n];')+'\n];this.t={O:KN_OBJ,L:KN_MOON,A:KN_START,R:KN_ROAD,M:MISSIONS_NEV,K:MISSIONS_MOON,F:[KN_MONUMENT,KN_PARK,KN_STAND,KN_FILM]};',c);
const {O,L,A,R,M,K,F}=c.t,bad=[];
function plan(T,start,road){const cells=new Map(),all=[],num={};
 for(const [name,,,,,[w,,d],spots,rot=[]] of T)for(let n=0;n<spots.length;n+=2){
  const q=rot[n/2]||0,W=q?d:w,D=q?w:d,x0=Math.round((spots[n]-W/4)*2),z0=Math.round((spots[n+1]-D/4)*2),t=name+' '+n/2,me=[],say=m=>bad.includes(t+m)||bad.push(t+m);num[name]=(num[name]||0)+1;
  for(let i=0;i<W;i++)for(let k=0;k<D;k++){if(name==='Łuk skalny'&&i>7&&i<w-8)continue;const key=(x0+i)+','+(z0+k),x=(x0+i)/2+.25,z=(z0+k)/2+.25;me.push([x,z]);
   if(cells.has(key))say(' nachodzi na '+cells.get(key));cells.set(key,t);if(Math.abs(x)>48||Math.abs(z)>48)say(' poza mapą');if(Math.hypot(x-start.x,z-start.z)<2.4)say(' na starcie');if(road&&Math.abs(z-R(x))<2)say(' na drodze');}
  all.push([t,me]);}
 // Mały dzik (promień 0,9) dochodzi do każdego obiektu bez rozbijania czegokolwiek.
 const free=(x,z)=>{if(Math.abs(x)>47.2||Math.abs(z)>47.2)return false;for(let i=-2;i<2;i++)for(let k=-2;k<2;k++)if(cells.has((Math.round(x*2)+i)+','+(Math.round(z*2)+k)))return false;return true;},seen=new Set(),q=[[start.x,start.z]];
 while(q.length){const [x,z]=q.pop(),k=x+','+z;if(seen.has(k)||!free(x,z))continue;seen.add(k);q.push([x+.5,z],[x-.5,z],[x,z+.5],[x,z-.5]);}
 assert(seen.size>4000,'za mało miejsca: '+seen.size);const P=[...seen].map(k=>k.split(',').map(Number));for(const [t,me] of all)if(!me.some(([x,z])=>P.some(([a,b])=>Math.abs(a-x)<2.2&&Math.abs(b-z)<2.2)))bad.push(t+' bez dojścia');
 return num;}
const chk=(T,num,m)=>{if(m.name==='UFO-matka')return;if((num[m.name]||0)<m.need)bad.push('za mało: '+m.name);const l=T.find(o=>o[0]===m.name)?.[1];if(!(l<=m.lvl))bad.push(m.name+' wymaga poziomu '+l);};
const n1=plan(O,A,true),n2=plan(L,{x:9,z:42},false);for(const m of M)chk(O,n1,m);for(const m of K)chk(L,n2,m);
assert.equal(M.length,11);assert.equal(M.at(-1).name,'Wieża startowa');assert.equal(K.length,5);assert.equal(K.at(-1).name,'UFO-matka');
assert(F[0].z<F[1].z&&F[1].z<F[2].z&&F[3]>8,'ustawienie finału');
assert.deepEqual(bad,[]);console.log('Nevada: Kanion, Księżyc, misje i finał OK');
