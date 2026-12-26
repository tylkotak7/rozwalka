// node tools/tokio.mjs: układ mapy „Tokio” (nic się nie nakłada, wolny start, wolne tory i jezdnie, dojście do każdego obiektu), misje i finał.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const part=(a,b)=>{const s=html.indexOf(a),e=html.indexOf(b,s);assert(s>=0&&e>s,a);return html.slice(s,e);};
const c={S:.5,Math};
runInNewContext(part('const TK_START=','const tkKit=')+part('const TK_OBJ=[','function buildTokio')+part('const TK_SWAY=','const tks=')+part('const MISSIONS_JP=','const MISSIONS_FRANCE=')+part('function tkBot(','const tkIn=')+'this.t={O:TK_OBJ,A:TK_START,R:TK_RAIL,W:tkWet,L:TK_LEG,B:TK_BOT,M:MISSIONS_JP,K:tkBot,F:[TK_SWAY,TK_HIT,TK_FILM]};',c);
const {O,A,R,W:wet,L,B,M,K,F}=c.t,cells=new Map(),bad=[],all=[],num={};
for(const [name,,,,,[w,,d],spots,rot=[]] of O)for(let n=0;n<spots.length;n+=2){
 const q=rot[n/2]||0,W=q?d:w,D=q?w:d,x0=Math.round((spots[n]-W/4)*2),z0=Math.round((spots[n+1]-D/4)*2),t=name+' '+n/2,me=[],say=m=>bad.includes(t+m)||bad.push(t+m);num[name]=(num[name]||0)+1;
 for(let i=0;i<W;i++)for(let k=0;k<D;k++){if(name==='Robot'&&!K(i,0,k)&&!K(i,5,k)||name==='Brama torii'&&!(i>1&&i<4||i>w-5&&i<w-2)||name==='Brama z lampionem'&&i>5&&i<w-6)continue;
  const key=(x0+i)+','+(z0+k),x=(x0+i)/2+.25,z=(z0+k)/2+.25;me.push([x,z]);if(cells.has(key))say(' nachodzi na '+cells.get(key));cells.set(key,t);
  if(Math.abs(x)>48||Math.abs(z)>48)say(' poza mapą');if(wet(x,z))say(' w stawie');if(Math.abs(z-R)<2)say(' na torach');if(Math.abs(z-6)<3.7)say(' na jezdni');if(Math.hypot(x-A.x,z-A.z)<2.4)say(' na starcie');}
 all.push([t,me]);}
// Zalanie siatki 0,5 j.: mały dzik (promień 0,9) dochodzi do każdego obiektu bez rozbijania czegokolwiek.
{const free=(x,z)=>{if(Math.abs(x)>47.2||Math.abs(z)>47.2)return false;for(let i=-2;i<2;i++)for(let k=-2;k<2;k++)if(cells.has((Math.round(x*2)+i)+','+(Math.round(z*2)+k)))return false;return true;},seen=new Set(),q=[[A.x,A.z]];
 while(q.length){const [x,z]=q.pop(),k=x+','+z;if(seen.has(k)||!free(x,z))continue;seen.add(k);q.push([x+.5,z],[x-.5,z],[x,z+.5],[x,z-.5]);}
 assert(seen.size>4000,'za mało miejsca: '+seen.size);const P=[...seen].map(k=>k.split(',').map(Number));for(const [t,me] of all)if(!me.some(([x,z])=>P.some(([a,b])=>Math.abs(a-x)<2.2&&Math.abs(b-z)<2.2)))bad.push(t+' bez dojścia');}
for(const m of M){if(m.name==='Metro')continue;if(m.name!=='Robot'&&(num[m.name]||0)<m.need)bad.push('za mało: '+m.name);const lvl=O.find(o=>o[0]===m.name)?.[1];if(!(lvl<=m.lvl))bad.push(m.name+' wymaga poziomu '+lvl);}
assert.equal(M.length,11);assert.equal(M.at(-1).name,'Robot');assert.equal(L.length,2);
// Korytarz upadku robota (szer. 15 j.) od placu do skrzyżowania jest wolny od budynków.
for(const [t,me] of all)if(!/^(Robot|Lampa|Lampion)/.test(t)&&me.some(([x,z])=>Math.abs(x-B.x)<7.5&&z>B.pivotZ&&z<9))bad.push(t+' na drodze robota');
F.reduce((a,b)=>{assert(b>a,'kolejność finału');return b;});
assert.deepEqual(bad,[]);console.log('Tokio: układ, misje i finał OK ('+all.length+' obiektów)');
