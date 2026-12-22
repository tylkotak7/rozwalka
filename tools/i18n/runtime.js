// Demolka · PL/EN. Gra jest pisana po polsku; w trybie EN tłumaczymy tekst w chwili wyświetlania (DOM + canvas).
(function(){
var lang='auto';
try{var s=JSON.parse(localStorage.getItem('rozwalka_settings'));if(s&&(s.lang==='pl'||s.lang==='en'||s.lang==='auto'))lang=s.lang;}catch(e){}
try{var q=new URLSearchParams(location.search).get('lang');if(q==='pl'||q==='en')lang=q;}catch(e){}
var auto=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'']).some(function(l){return /^pl\b/i.test(l||'');})?'pl':'en';
var L=lang==='auto'?auto:lang;
window.GAME_LANG=L;window.GAME_LANG_PREF=lang;
window.tr=function(s){return s;};
if(L!=='en')return;
document.documentElement.lang='en';
var D=__DICT__;
var keys=Object.keys(D).filter(function(k){return k.trim().length>=2;}).sort(function(a,b){return b.length-a.length;});
var esc=function(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');};
var RX=null;
var LET=/[A-Za-zÀ-žĄ-ż]/;
try{RX=new RegExp(keys.map(function(k){return (LET.test(k[0])?'(?<!\\p{L})':'')+esc(k)+(LET.test(k[k.length-1])?'(?!\\p{L})':'');}).join('|'),'gu');}catch(e){RX=new RegExp('(?:'+keys.map(esc).join('|')+')','g');}
var HAS=/[A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż]/;
var cache=new Map();
function money(s){return s.replace(/(\d[\d   ]*\d|\d)\s?zł/g,function(m,n){return '$'+n.replace(/[   ]/g,'').replace(/\B(?=(\d{3})+(?!\d))/g,',');});}
function t(s){
 if(!s||!HAS.test(s))return s;
 var c=cache.get(s);if(c!==undefined)return c;
 var m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),core=m[2],r;
 if(Object.prototype.hasOwnProperty.call(D,core))r=m[1]+D[core]+m[3];
 else if(Object.prototype.hasOwnProperty.call(D,s))r=D[s];
 else r=s.replace(RX,function(x){return D[x];});
 r=money(r).replace(/(\d+) (?:mapa|mapy|map)(?![A-Za-zą-ż])/g,function(x,n){return n+(n==='1'?' map':' maps');});
 if(cache.size>4000)cache.clear();
 cache.set(s,r);return r;
}
window.tr=t;
var ATTR=['aria-label','placeholder','title','alt'];
function skip(n){var e=n.nodeType===1?n:n.parentNode;while(e&&e.nodeType===1){if(e.getAttribute('translate')==='no'||e.tagName==='SCRIPT'||e.tagName==='STYLE')return true;e=e.parentNode;}return false;}
// Wynik bywa kluczem słownika („Neon city” zawiera „Neon”), więc pamiętamy, co już przetłumaczyliśmy w danym miejscu.
var done=new WeakMap();
function doText(n){var v=n.nodeValue;if(done.get(n)===v)return;var r=t(v);if(r!==v&&!skip(n)){done.set(n,r);n.nodeValue=r;}}
function doAttrs(e){for(var i=0;i<ATTR.length;i++){var v=e.getAttribute&&e.getAttribute(ATTR[i]);if(v){var d=done.get(e);if(!d)done.set(e,d={});if(d[i]===v)continue;var r=t(v);if(r!==v){d[i]=r;e.setAttribute(ATTR[i],r);}}}}
function walk(root){
 if(root.nodeType===3){doText(root);return;}
 if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11)return;
 if(root.nodeType===1){if(skip(root))return;doAttrs(root);}
 var w=document.createTreeWalker(root,5,null),n;
 while((n=w.nextNode())){if(n.nodeType===3)doText(n);else doAttrs(n);}
}
var mo=new MutationObserver(function(list){
 for(var i=0;i<list.length;i++){var m=list[i];
  if(m.type==='characterData')doText(m.target);
  else if(m.type==='attributes')doAttrs(m.target);
  else for(var j=0;j<m.addedNodes.length;j++)walk(m.addedNodes[j]);}
});
mo.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR});
document.addEventListener('DOMContentLoaded',function(){walk(document.documentElement);document.title=t(document.title);});
var P=CanvasRenderingContext2D.prototype,ft=P.fillText,st=P.strokeText;
P.fillText=function(x){arguments[0]=t(String(x));return ft.apply(this,arguments);};
P.strokeText=function(x){arguments[0]=t(String(x));return st.apply(this,arguments);};
if(window.OffscreenCanvasRenderingContext2D){var O=OffscreenCanvasRenderingContext2D.prototype,oft=O.fillText,ost=O.strokeText;O.fillText=function(x){arguments[0]=t(String(x));return oft.apply(this,arguments);};O.strokeText=function(x){arguments[0]=t(String(x));return ost.apply(this,arguments);};}
var al=window.alert,cf=window.confirm;window.alert=function(m){return al.call(window,t(String(m)));};window.confirm=function(m){return cf.call(window,t(String(m)));};
if(navigator.share){var sh=navigator.share.bind(navigator);navigator.share=function(o){try{o=Object.assign({},o);if(o.text)o.text=t(o.text);if(o.title)o.title=t(o.title);}catch(e){}return sh(o);};}
})();
