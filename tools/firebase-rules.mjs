// node tools/firebase-rules.mjs – sprawdza logikę firebase-rules.json na zapisach, które wykonuje gra.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {rules}=JSON.parse(readFileSync(new URL('../firebase-rules.json',import.meta.url),'utf8'));
String.prototype.matches=function(re){return re.test(this)};String.prototype.contains=String.prototype.includes;
const at=(o,p)=>p.reduce((v,k)=>v==null?null:v[k]??null,o);
const snap=(root,p)=>({val:()=>{const v=at(root,p);return v},exists:()=>at(root,p)!=null,child:k=>snap(root,[...p,...String(k).split('/')]),parent:()=>snap(root,p.slice(0,-1)),
 hasChildren:ks=>ks.every(k=>at(root,[...p,k])!=null),isNumber:()=>typeof at(root,p)==='number',isString:()=>typeof at(root,p)==='string'});
const run=(code,vars)=>{if(typeof code==='boolean')return code;try{return Function(...Object.keys(vars),'return '+code)(...Object.values(vars))===true}catch(e){return false}};
const step=(node,key)=>{if(node==null)return [null,null];if(Object.hasOwn(node,key))return [node[key],null];const v=Object.keys(node).find(k=>k[0]==='$');return v?[node[v],v]:[null,null]};
let db={},now=1e12;
function write(uid,path,value,commit=true){
 const p=path.split('/'),next=structuredClone(db);let o=next;
 for(const k of p.slice(0,-1))o=o[k]??={};if(value===null)delete o[p.at(-1)];else o[p.at(-1)]=structuredClone(value);
 const auth=uid?{uid}:null;let node=rules,vars={},ok=false;
 const env=q=>({auth,now,data:snap(db,q),newData:snap(next,q),...vars});
 for(let i=0;i<=p.length;i++){if(node?.['.write']!==undefined&&run(node['.write'],env(p.slice(0,i))))ok=true;if(i<p.length){const [n,v]=step(node,p[i]);if(v)vars[v]=p[i];node=n}}
 const valid=(n,q,vs)=>{if(at(next,q)==null)return true;if(n?.['.validate']!==undefined&&!run(n['.validate'],{auth,now,data:snap(db,q),newData:snap(next,q),...vs}))return false;
  const v=at(next,q);if(typeof v==='object')for(const k of Object.keys(v)){const [c,x]=step(n,k);if(!valid(c,[...q,k],x?{...vs,[x]:k}:vs))return false}return true};
 if(ok&&value!==null){let n=rules,vs={};p.forEach((k,i)=>{const [c,x]=step(n,k);n=c;if(x)vs[x]=k;if(i<p.length-1&&n?.['.validate']!==undefined&&!run(n['.validate'],{auth,now,data:snap(db,p.slice(0,i+1)),newData:snap(next,p.slice(0,i+1)),...vs}))ok=false});ok&&=valid(n,p,vs)}
 if(ok&&commit)db=next;return ok;
}
const yes=(l,...a)=>assert.equal(write(...a),true,l),no=(l,...a)=>assert.equal(write(...a),false,l);
const row={score:2541000,nick:'Dzik Zenek',at:now};
yes('wynik','a','scores/zakopane/k1',row);yes('tornado','a','scores/tornado_nydemo/k1',row);
no('bez logowania',null,'scores/zakopane/k2',row);no('nadpisanie','b','scores/zakopane/k1',{...row,score:1});no('kasowanie','a','scores/zakopane/k1',null);no('cała tabela','a','scores/zakopane',null);
for(const [l,x] of [['za duży',{...row,score:9e9}],['ujemny',{...row,score:-5}],['ułamek',{...row,score:1.5}],['tekst',{...row,score:'9'}],['nick długi',{...row,nick:'x'.repeat(15)}],['html',{...row,nick:'<b>'}],['dodatek',{...row,x:1}],['bez nicku',{score:5,at:1}]])no(l,'a','scores/zakopane/z',x);
const room={state:'waiting',seed:5,host:'a',created:now,mode:'race',map:'city3',char:'dzik',players:{a:{nick:'A'}}};
no('cudzy host','b','rooms/ABCD',room);yes('pokój','a','rooms/ABCD',room);no('zajęty kod','b','rooms/ABCD',{...room,host:'b',players:{b:{nick:'B'}}});
no('start nie przez hosta','b','rooms/ABCD/state','countdown');yes('dołączenie','b','rooms/ABCD/players/b/nick','B');no('cudzy gracz','b','rooms/ABCD/players/a/sc',0);
yes('start','a','rooms/ABCD/state','countdown');yes('czas','a','rooms/ABCD/startAt',now+4000);no('trzeci po starcie','c','rooms/ABCD/players/c/nick','C');
for(const k of ['x','z','d','s','sc','pc','fin','final','fpc'])yes(k,'b','rooms/ABCD/players/b/'+k,1);
no('obcy klucz','b','rooms/ABCD/players/b/zlo',1);yes('klocki','a','rooms/ABCD/br/a/p1',[1,2,3]);no('klocki za innego','b','rooms/ABCD/br/a/p2',[1]);no('tekst w klockach','a','rooms/ABCD/br/a/p3',['x']);no('klocki z zewnątrz','c','rooms/ABCD/br/c/p1',[1]);
yes('wyjście','b','rooms/ABCD/players/b',null);no('cudze wyjście','b','rooms/ABCD/players/a',null);
now+=4*3600e3;yes('kod wolny po 3 h','b','rooms/ABCD',{...room,host:'b',created:now,players:{b:{nick:'B'}}});no('inne miejsce','a','smieci/x',1);
console.log('OK: tabela wyników i pokoje');
