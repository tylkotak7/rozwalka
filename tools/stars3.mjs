// node tools/stars3.mjs: mnożnik combo i trzecia gwiazdka za wynik.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function part(a,b){const s=html.indexOf(a),e=html.indexOf(b,s);assert(s>=0&&e>s,a);return html.slice(s,e);}
const c={combo:0};
runInNewContext(part('const COMBO_TIERS=','let xpMul='),c);
for(const [n,m] of [[0,1],[5,1],[6,1.5],[10,1.5],[11,2],[20,2],[21,3],[35,3],[36,4],[50,4],[51,5],[400,5]])
 assert.equal(c.comboMult(n),m,'combo '+n);
const g={mapId:'zakopane',in2050:()=>false,Y50_STAR3:[1500000,1100000],mode:'dzik',mDone:0,score:0,isDemo:()=>false,demoPct:()=>0,linerJobs:[],nev:{},pomp:{},destroyedBy:{},
 MISSIONS:Array.from({length:11},(_,i)=>({name:i===10?'Chata':'x',need:1}))};
runInNewContext(part('const STAR3=',"\$('mapLiner').onclick")+';this.f={roundStars,missionStars,starGoal,STAR3}',g);
const {roundStars,starGoal,STAR3}=g.f;
for(const [id,v] of Object.entries(STAR3))assert(v.length===2&&v.every(n=>n>0),'próg '+id);
const goal=starGoal();assert(goal>0);
assert.equal(roundStars(),0);
g.mDone=3;assert.equal(roundStars(),1);
g.destroyedBy.Chata=1;g.score=goal-1;assert.equal(roundStars(),2,'wszystkie misje bez wyniku');
g.score=goal;assert.equal(roundStars(),3,'wszystkie misje i wynik');
g.destroyedBy.Chata=0;g.score=goal*3;assert.equal(roundStars(),1,'wynik bez misji nie daje gwiazdek');
g.mapId='grunwald';g.mDone=8;g.score=1e9;assert.equal(roundStars(),1);g.mDone=12;assert.equal(roundStars(),3);
g.mode='tornado';assert.equal(starGoal('grunwald'),STAR3.grunwald[1]);
g.isDemo=()=>true;g.demoPct=()=>60;assert.equal(roundStars(),2,'Demolka liczy procenty');
assert(html.includes("$('starHint')")&&html.includes('zabrakło tylko'));
console.log('OK: combo tiers, stars for missions and score, Grunwald, Demolka, thresholds');
