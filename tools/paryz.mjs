// node tools/paryz.mjs: układ mapy „Paryż” (nic się nie nakłada, wolny start, rzeka, dojście do każdego obiektu) i misje.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const part=(a,b)=>{const s=html.indexOf(a),e=html.indexOf(b,s);assert(s>=0&&e>s,a);return html.slice(s,e);};
const c={S:.5,Math};
runInNewContext(part('const FZ_START=','const fzKit=')+part('const FZ_OBJ=[','function buildParyz')+part('const fzKlin=','const fzShell=')+part('const FZ_SWAY=','const fzs=')+part('const MISSIONS_FRANCE=','const MISSIONS_WIG=')+'this.t={O:FZ_OBJ,A:FZ_START,R:FZ_RIVER,W:fzWet,K:fzKlin,Q:fzSkos,T:FZ_TOWER,N:FZ_NEST,M:MISSIONS_FRANCE,F:[FZ_SWAY,FZ_HIT,FZ_LAND,FZ_CORK,FZ_SHARE,FZ_FILM]};',c);
const {O,A,R,W:wet,K,Q,T,N,M,F}=c.t,cells=new Map(),bad=[],all=[],num={};
for(const [name,lvl,,,,[w,,d],spots,rot=[]] of O)for(let n=0;n<spots.length;n+=2){
 const q=rot[n/2]||0,A1=q?d:w,D=q?w:d,x0=Math.round((spots[n]-A1/4)*2),z0=Math.round((spots[n+1]-D/4)*2),t=name+' '+n/2,me=[];num[name]=(num[name]||0)+1;
 for(let i=0;i<A1;i++)for(let k=0;k<D;k++){if(name==='Kamienica klin'&&!K(i,k)||name==='Kamienica narożna'&&!Q(i,k,n/2%2)||name==='Wieża Eiffla'&&!(Math.abs(i-20.5)>12&&Math.abs(k-20.5)>12))continue;
  const key=(x0+i)+','+(z0+k),x=(x0+i)/2+.25,z=(z0+k)/2+.25;me.push([x,z]);if(cells.has(key)&&!bad.includes(t+' nachodzi na '+cells.get(key)))bad.push(t+' nachodzi na '+cells.get(key));cells.set(key,t);
  if(Math.abs(x)>48||Math.abs(z)>48)bad.push(t+' poza mapą');if(name!=='Barka'&&wet(x,z)&&!bad.includes(t+' w rzece'))bad.push(t+' w rzece');
  if(Math.hypot(x-A.x,z-A.z)<2.4)bad.push(t+' na starcie');}
 all.push([t,me]);}
// Zalanie siatki 0,5 j.: mały dzik (promień 0,9) dochodzi do każdego obiektu bez rozbijania czegokolwiek. Rzeka jest płytka, można przez nią brnąć.
{const free=(x,z)=>{if(Math.abs(x)>47.2||Math.abs(z)>47.2)return false;for(let i=-2;i<2;i++)for(let k=-2;k<2;k++)if(cells.has((Math.round(x*2)+i)+','+(Math.round(z*2)+k)))return false;return true;},seen=new Set(),q=[[A.x,A.z]];
 while(q.length){const [x,z]=q.pop(),k=x+','+z;if(seen.has(k)||!free(x,z))continue;seen.add(k);q.push([x+.5,z],[x-.5,z],[x,z+.5],[x,z-.5]);}
 assert(seen.size>4000,'za mało miejsca: '+seen.size);const P=[...seen].map(k=>k.split(',').map(Number));for(const [t,me] of all)if(!me.some(([x,z])=>P.some(([a,b])=>Math.abs(a-x)<2.2&&Math.abs(b-z)<2.2)))bad.push(t+' bez dojścia');}
for(const m of M){if(!m.eiffel&&(num[m.name]||0)<m.need)bad.push('za mało: '+m.name);const lvl=O.find(o=>o[0]===m.name)?.[1];if(!(lvl<=m.lvl))bad.push(m.name+' wymaga poziomu '+lvl);}
assert.equal(M.length,11);
// Finał: czubek przewróconej Wieży dosięga Sekwany, a Brioszka ląduje w wodzie obok niej.
{const tip=T.pivotZ+Math.hypot(T.h,T.pivotZ-T.z);assert(tip>R(T.x)-4.5,'czubek nie sięga rzeki: '+tip);assert(tip<R(T.x)+7,'czubek za daleko: '+tip);assert(Math.abs(N[1]-R(N[0]))<1.5&&Math.abs(N[0]-T.x)>4,'Brioszka obok czubka, w rzece');}
F.reduce((a,b)=>{assert(b>a,'kolejność finału');return b;});
assert.deepEqual(bad,[]);console.log('Paryż: układ, misje i finał OK ('+all.length+' obiektów)');
