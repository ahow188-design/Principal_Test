const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');const path=require('node:path');const {stripTypeScriptTypes}=require('node:module');
const sourceDir=path.join(__dirname,'../src');
const types=stripTypeScriptTypes(fs.readFileSync(path.join(sourceDir,'types.ts'),'utf8').replaceAll('export ',''));
const source=stripTypeScriptTypes(fs.readFileSync(path.join(sourceDir,'validation.ts'),'utf8').replace(/^import .*;\r?\n/,'').replaceAll('export ',''));
const c={module:{exports:{}}};vm.runInNewContext(types+'\n'+source+'\nmodule.exports={parseBank,parseBackup,validateState,questionSchema};',c);const V=c.module.exports;
const questions=JSON.parse(fs.readFileSync(path.join(sourceDir,'data/questions.json'),'utf8'));
const bank=()=>({kind:'principal-quest-bank',version:1,questions:structuredClone(questions)});
const backup=()=>({kind:'principal-quest-backup',version:1,exportedAt:'2026-11-28T04:00:00Z',state:{schemaVersion:1,questions:structuredClone(questions),favorites:[],attempts:[],draft:null}});
const draft=()=>({questionId:questions[0].id,stage:5,hints:0,order:[],choice:null,pairs:['','','執行'],recall:'',checks:[],fade:0,result:null,feedback:'',startedAt:'2026-11-28T04:00:00Z',sessionId:'draft-1',recallPassed:false,recallHints:0,revealed:false,oral:false});
test('十題完整題庫通過執行期驗證並可往返',()=>{const value=V.parseBank(JSON.stringify(bank()));assert.equal(value.length,10);assert.equal(value[0].mnemonic,'盤聚定行檢改');});
test('完整備份還原與未完成配對草稿可往返',()=>{const b=backup();b.state.draft=draft();const value=V.parseBackup(JSON.stringify(b));assert.equal(value.draft.pairs[2],'執行');assert.equal(value.draft.pairs[0],'');});
const bankCases=[
 ['不支援版本',b=>b.version=2],['重複ID',b=>b.questions.push(b.questions[0])],['空題庫',b=>b.questions=[]],
 ['錯誤來源',b=>b.questions[0].source='歷屆真題'],['不存在領域',b=>b.questions[0].domain='虛構領域'],
 ['缺少前言',b=>delete b.questions[0].sections.前言],['非100分規準',b=>b.questions[0].rubric[0].points=1],
 ['答案超出索引',b=>b.questions[0].concept.answer=8],['填空答案不在選項',b=>b.questions[0].cloze.answer='不存在'],
 ['重複排序片段',b=>b.questions[0].outline.push(b.questions[0].outline[0])],['配對類別錯誤',b=>b.questions[0].match[0].kind='前言'],
 ['文字過長',b=>b.questions[0].title='x'.repeat(12001)],['不合法題目ID',b=>b.questions[0].id='../file'],['空白文字',b=>b.questions[0].prompt='   ']
];
for(const [name,mutate] of bankCases)test('題庫拒絕：'+name,()=>{const b=bank();mutate(b);assert.throws(()=>V.parseBank(JSON.stringify(b)));});
test('損毀JSON被拒絕',()=>{assert.throws(()=>V.parseBackup('{bad'));assert.throws(()=>V.parseBank('null'));});
test('拒絕不存在的收藏與草稿題目',()=>{const b=backup();b.state.favorites=['missing'];assert.throws(()=>V.parseBackup(JSON.stringify(b)));b.state.favorites=[];b.state.draft={...draft(),questionId:'missing'};assert.throws(()=>V.parseBackup(JSON.stringify(b)));});
test('拒絕不合理日期及缺漏草稿欄位',()=>{const b=backup();b.exportedAt='2026-02-30T04:00:00Z';assert.throws(()=>V.parseBackup(JSON.stringify(b)));const valid=backup();valid.state.draft=draft();delete valid.state.draft.oral;assert.throws(()=>V.parseBackup(JSON.stringify(valid)));});
test('拒絕重複排序索引、不合法選項與配對',()=>{for(const patch of [{stage:1,order:[0,0]},{stage:4,order:[9]},{stage:0,choice:7},{pairs:['策略',null]}]){const b=backup();b.state.draft={...draft(),...patch};assert.throws(()=>V.parseBackup(JSON.stringify(b)));}});
test('作答紀錄需有合法題目、版本、階段及唯一ID',()=>{const a={id:'a',questionId:questions[0].id,revision:1,sessionId:'s',stage:7,correct:true,hints:0,at:'2026-11-28T04:00:00Z',response:'{}',recallPassed:true,recallHints:0};const b=backup();b.state.attempts=[a];assert.equal(V.parseBackup(JSON.stringify(b)).attempts.length,1);for(const patch of [{questionId:'missing'},{revision:2},{stage:8},{hints:-1},{correct:'true'}]){b.state.attempts=[{...a,...patch}];assert.throws(()=>V.parseBackup(JSON.stringify(b)));}b.state.attempts=[a,a];assert.throws(()=>V.parseBackup(JSON.stringify(b)));});
test('驗證失敗不會修改傳入的原資料',()=>{const b=backup();b.state.favorites=['missing'];const original=JSON.stringify(b);assert.throws(()=>V.validateState(b.state));assert.equal(JSON.stringify(b),original);});
