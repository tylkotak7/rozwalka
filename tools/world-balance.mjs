// node tools/world-balance.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function section(start,end){
 const a=html.indexOf(start),b=html.indexOf(end,a);
 assert(a>=0&&b>a,start);
 return html.slice(a,b);
}
const saves={},ctx={in2050:()=>false,Y50_STORY:'',Y50_STAR3:[1,1],MISSIONS_2050:[],LINER_ON:false,DEMO_XL_T:120,location:{search:''},isDemo:()=>false,
 localStorage:{getItem:k=>saves[k],setItem:(k,v)=>saves[k]=v},nev:{},destroyedBy:{},floodCN:{}};
runInNewContext([
 section('const MISSIONS_NEV=', 'function startNevLaunch'),
 section('const TORNADO_MAPS=', 'let MISSIONS='),
 section('const cnGoals=', '\n{'),
 section('function missionProg(', '// Za misję'),
 section('function starsKey(', 'function updateCampaignHome'),
 section('const STAR3=', "$('mapLiner').onclick"),
 'this.maps=MAPS;this.order=CAMPAIGN_MAPS;'
].join('\n'),ctx);
ctx.score=1e12;
const counts={egipt:11,francja:11,japonia:11,chiny:14,nowyjork:15,nevada:16};
for(const mode of ['dzik','tornado']){
 ctx.mode=mode;
 for(const [id,count] of Object.entries(counts)){
  ctx.mapId=id;
  const ms=ctx.MISSIONS=ctx.maps[id].m();
  assert.equal(ms.length,count,id);
  ctx.destroyedBy={[ms.at(-1).name]:99};
  for(let n=0;n<=count;n++){
   ctx.mDone=n;
   ctx.nev.phase=n>=12?'moon':'earth';
   const first=id==='chiny'?5:3;
   // Druga gwiazdka za wszystkie misje, trzecia dodatkowo za wynik (tu zawsze wystarczający).
   assert.equal(ctx.roundStars(),Number(n>=first)+2*Number(n===count),mode+' '+id+' '+n);
  }
 }
 ctx.nev.phase='earth';ctx.mDone=12;
 assert.equal(ctx.roundStars(),1);
 const st={};
 for(const id of ctx.order){if(id==='nevada')break;st[id]=3;}
 ctx.recordStars(st,'nevada',1);
 ctx.saveStars(st,mode);
 assert.equal(ctx.mapUnlocked('rzym',mode),false);
 assert.equal(ctx.campaignTarget(mode),'nevada');
 ctx.recordStars(st,'nevada',2);
 ctx.recordStars(st,'nevada',1);
 ctx.saveStars(st,mode);
 assert.equal(ctx.mapUnlocked('rzym',mode),true);
 assert.equal(ctx.campaignTarget(mode),'rzym');
 ctx.saveStars({...st,nevada:1},mode);
 assert.equal(ctx.mapUnlocked('rzym',mode),true);
 assert.equal(ctx.campaignTarget(mode),'rzym');
}
ctx.mapId='chiny';
const field=ctx.maps.chiny.m().find(m=>m.name==='Pola');
ctx.destroyedBy={Bambus:20,'Snop ryżu':2};
assert.equal(ctx.missionProg(field),6);
assert.equal(ctx.cnMatch({name:'Bambus'},field),false);
assert.equal(ctx.cnMatch({name:'Snop ryżu'},field),true);
ctx.destroyedBy['Snop ryżu']=4;
assert.equal(ctx.missionProg(field),field.need);
const timer=section('timeLeft=mapId===\'rzym\'',';xpBoost=');
for(const [mapId,base] of Object.entries({chiny:180,nowyjork:120,nevada:170,egipt:100,francja:100,japonia:100})){
 for(const time of [0,6])assert.equal(runInNewContext(timer,{mapId,in2050:()=>false,roundUpgrades:{time},GAME_T:100,inAurora:()=>false}),base+time);
}
console.log('OK: world missions, stars, saves, field targets and timers');
