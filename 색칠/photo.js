// 색칠 '내 사진': 받은 그림을 이 폰(IndexedDB)에 둔다. 사진을 그림으로 바꾸는 일은 처리 도구(tools/coloring/photo-jobs.mjs)가 재미나이로 한다.
// (2026-12-18 처음엔 폰 안에서 색 묶기로 바꿨는데 품질이 낮아 사용자 결정으로 재미나이 일러스트 방식으로 바꿈)
(function(){
'use strict';
// ---------- 이 폰에만 저장(IndexedDB) ----------
var DB='solsol-color-my',ST='pics';
function db(){return new Promise(function(res,rej){var q=indexedDB.open(DB,1);q.onupgradeneeded=function(){q.result.createObjectStore(ST,{keyPath:'id'});};q.onsuccess=function(){res(q.result);};q.onerror=function(){rej(q.error);};});}
function tx(mode,fn){return db().then(function(d){return new Promise(function(res,rej){var t=d.transaction(ST,mode),s=t.objectStore(ST),out=fn(s);t.oncomplete=function(){res(out&&out.result!==undefined?out.result:out);};t.onerror=function(){rej(t.error);};});});}
function all(){return tx('readonly',function(s){return s.getAll();});}
function put(rec){return tx('readwrite',function(s){s.put(rec);});}
function del(id){return tx('readwrite',function(s){s.delete(id);});}

window.COLOR_PHOTO={all:all,put:put,del:del};
})();
