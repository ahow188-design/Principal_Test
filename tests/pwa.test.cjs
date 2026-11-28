const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
const {normalizeBase,createWorker}=require('../scripts/pwa.cjs');const {problems}=require('../scripts/check-content.cjs');
function setup(base){
 const handlers={},deleted=[],added=[],storage=new Map();let claimed=0,skipped=0;
 const cache={addAll:async urls=>added.push(...urls),match:async req=>storage.get(typeof req==='string'?req:new URL(req.url).pathname)};
 const prefix='principal-quest:'+encodeURIComponent(base)+':';
 const caches={open:async()=>cache,keys:async()=>[prefix+'old',prefix+'new','other-app-cache','principal-quest:'+encodeURIComponent('/another/')+':old'],delete:async key=>{deleted.push(key);return true;}};
 const self={location:{origin:'https://example.github.io'},addEventListener:(name,fn)=>handlers[name]=fn,clients:{claim:async()=>claimed++},skipWaiting:()=>skipped++};
 vm.runInNewContext(createWorker(base,['index.html','manifest.webmanifest','assets/app.js','icon-192.png'],'new'),{self,caches,URL,Response,fetch:async()=>{throw new Error('offline');}});
 return {handlers,deleted,added,storage,get claimed(){return claimed},get skipped(){return skipped}};
}
test('部署路徑正規化支援根目錄及GitHub儲存庫',()=>{assert.equal(normalizeBase(),'/');assert.equal(normalizeBase(''),'/');assert.equal(normalizeBase('/'),'/');assert.equal(normalizeBase('/Principal'),'/Principal/');assert.equal(normalizeBase('Principal/'),'/Principal/');});
test('部署路徑拒絕外部URL與父層目錄',()=>{for(const value of ['https://evil.example/','/../','/a/./','/a?x=1/'])assert.throws(()=>normalizeBase(value));});
for(const base of ['/','/Principal/']){
 test(base+'預快取資源全數位於正確路徑',async()=>{const s=setup(base);let pending;s.handlers.install({waitUntil:p=>pending=p});await pending;assert.ok(s.added.includes(base+'index.html'));assert.ok(s.added.includes(base+'assets/app.js'));assert.ok(s.added.every(url=>url.startsWith(base)));});
 test(base+'離線導覽回傳快取首頁',async()=>{const s=setup(base);s.storage.set(base+'index.html',new Response('<html>校長勇者之路</html>'));let pending;s.handlers.fetch({request:{method:'GET',url:'https://example.github.io'+base+'?from=shortcut',mode:'navigate'},respondWith:p=>pending=p});const response=await pending;assert.match(await response.text(),/校長勇者之路/);});
 test(base+'更新只刪除相同網站自己的舊快取',async()=>{const s=setup(base);let pending;s.handlers.activate({waitUntil:p=>pending=p});await pending;assert.equal(s.deleted.length,1);assert.equal(s.deleted[0],'principal-quest:'+encodeURIComponent(base)+':old');assert.equal(s.claimed,1);});
}
test('Service Worker不攔截其他網站路徑或外部請求',()=>{const s=setup('/Principal/');for(const req of [{method:'GET',url:'https://example.github.io/another/app.js'},{method:'GET',url:'https://other.example/Principal/app.js'},{method:'POST',url:'https://example.github.io/Principal/'}]){s.handlers.fetch({request:req,respondWith:()=>assert.fail('Must not intercept')});}});
test('離線缺少的非HTML資源回傳網路錯誤而不是HTML',async()=>{const s=setup('/Principal/');let pending;s.handlers.fetch({request:{method:'GET',url:'https://example.github.io/Principal/missing.js',mode:'cors'},respondWith:p=>pending=p});assert.equal((await pending).type,'error');});
test('更新需使用者明確要求才skipWaiting',()=>{const s=setup('/Principal/');assert.equal(s.skipped,0);s.handlers.message({data:'unknown'});assert.equal(s.skipped,0);s.handlers.message({data:'SKIP_WAITING'});assert.equal(s.skipped,1);});
test('manifest啟動範圍與圖示在任意部署子路徑正確解析',()=>{const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../public/manifest.webmanifest'),'utf8'));for(const base of ['/','/Principal/']){const url='https://example.github.io'+base+'manifest.webmanifest';for(const key of ['id','scope','start_url'])assert.equal(new URL(manifest[key],url).pathname,base);for(const icon of manifest.icons)assert.ok(new URL(icon.src,url).pathname.startsWith(base));}assert.equal(manifest.display,'standalone');assert.equal(manifest.short_name,'校長勇者');});
test('內容檢查辨識ASCII問號、全形問號及替代字元',()=>{assert.equal(problems({title:'???'}).length,1);assert.equal(problems({title:'？？？'}).length,1);assert.equal(problems({title:'�'}).length,1);assert.equal(problems({title:'學校願景',prompt:'如何建立共識？'}).length,0);});
