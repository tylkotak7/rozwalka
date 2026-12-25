// node tools/jajo.mjs — każda mapa dająca łup ma swoją bryłkę dla jajka: niepustą, w kostce i nie za ciężką.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const a=html.indexOf(' const ring=(a,b,c,R,r)=>'),b=html.indexOf(' const lootName=',a);
assert(a>0&&b>a);
const LOOT=runInNewContext('(()=>{'+html.slice(a,b)+'return LOOT;})()',{Math});
const maps=[...html.match(/const TORNADO_MAPS=\[(.*?)\]/)[1].matchAll(/'(\w+)'/g),...html.match(/const CAMPAIGN_MAPS=\[\.\.\.TORNADO_MAPS,(.*?),\.\.\./)[1].matchAll(/'(\w+)'/g)].map(m=>m[1]);
for(const id of [...maps,'city3','wigilia','kraina','grunwald']){
 assert(LOOT[id],'brak łupu: '+id);
 const [pl,en,fn]=LOOT[id];assert(pl&&en);let n=0;const colors=new Set();
 for(let x=-.375;x<.4;x+=.05)for(let y=-.375;y<.4;y+=.05)for(let z=-.325;z<.35;z+=.05){const c=fn(x,y,z);if(!c)continue;assert(Number.isInteger(c)&&c>0,id);n++;colors.add(c);}
 assert(n>40&&n<1500,id+' ma '+n+' klocków');assert(id==='dino'||colors.size>1,id);
}
console.log('OK: łupy dla jajka na '+(maps.length+4)+' mapach');
