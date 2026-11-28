import {DOMAINS, PARTS, type State, type Question} from './types';
type Obj = Record<string, unknown>;
function fail(p:string,m:string):never {throw new Error(p+'：'+m);}
function object(v:unknown,p:string):Obj {if(!v||typeof v!=='object'||Array.isArray(v))fail(p,'必須是物件');return v as Obj;}
function text(v:unknown,p:string,max=12000,empty=false):string {if(typeof v!=='string'||(!empty&&!v.trim())||v.length>max)fail(p,'文字格式或長度錯誤');return v;}
function number(v:unknown,p:string,min=0,max=1000000):number {if(typeof v!=='number'||!Number.isInteger(v)||v<min||v>max)fail(p,'數字超出範圍或不是整數');return v;}
function boolean(v:unknown,p:string):boolean {if(typeof v!=='boolean')fail(p,'必須是布林值');return v;}
function array(v:unknown,p:string,min=0,max=30):unknown[] {if(!Array.isArray(v)||v.length<min||v.length>max)fail(p,'陣列長度或格式錯誤');return v;}
function strings(v:unknown,p:string,min=1,max=30):string[]{return array(v,p,min,max).map((x,i)=>text(x,p+'['+i+']'));}
function member(v:unknown,choices:readonly unknown[],p:string){if(!choices.includes(v))fail(p,'不在允許選項中');}
function unique(v:unknown[],p:string){if(new Set(v).size!==v.length)fail(p,'不可重複');}
function timestamp(v:unknown,p:string):string {
 const s=text(v,p,40);
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(s)||!Number.isFinite(Date.parse(s)))fail(p,'必須是有效ISO日期時間');
 const y=Number(s.slice(0,4)),m=Number(s.slice(5,7)),d=Number(s.slice(8,10));
 if(m<1||m>12||d<1||d>new Date(Date.UTC(y,m,0)).getUTCDate())fail(p,'日期不存在');return s;
}
function question(value:unknown):Question {
 const q=object(value,'題目'),id=text(q.id,'id',80);if(!/^[a-zA-Z0-9_-]+$/.test(id))fail('id','只可使用英文、數字、底線與連字號');
 number(q.revision,'revision',1,100000);member(q.domain,DOMAINS,'domain');member(q.source,['原創模擬題'],'source');
 for(const k of ['title','prompt','mnemonic','referenceAnswer','recallPrompt'])text(q[k],k);
 const sections=object(q.sections,'sections');for(const p of PARTS)text(sections[p],'sections.'+p);
 strings(q.keywords,'keywords');strings(q.checklist,'checklist',1,10);
 const outline=strings(q.outline,'outline',2,10),chunks=strings(q.introChunks,'introChunks',2,10);unique(outline,'outline');unique(chunks,'introChunks');
 const concept=object(q.concept,'concept');text(concept.prompt,'concept.prompt');text(concept.explanation,'concept.explanation');
 const options=strings(concept.options,'concept.options',2,8);unique(options,'concept.options');number(concept.answer,'concept.answer',0,options.length-1);
 const cloze=object(q.cloze,'cloze');text(cloze.prompt,'cloze.prompt');text(cloze.answer,'cloze.answer');const opts=strings(cloze.options,'cloze.options',2,8);unique(opts,'cloze.options');member(cloze.answer,opts,'cloze.answer');
 array(q.match,'match',3,9).forEach((v,i)=>{const a=object(v,'match['+i+']');text(a.text,'match.text');member(a.kind,['理念','策略','執行'],'match.kind');});
 const total=array(q.rubric,'rubric',1,10).reduce<number>((sum,v)=>{const a=object(v,'rubric');text(a.label,'rubric.label');text(a.description,'rubric.description');return sum+number(a.points,'rubric.points',1,100);},0);
 if(total!==100)fail('rubric','評分規準總和必須為100');return q as unknown as Question;
}
function questionList(v:unknown):Question[]{const qs=array(v,'questions',1,500).map(question);unique(qs.map(q=>q.id),'questions.id');return qs;}
export const questionSchema={parse:question};
export function validateState(value:unknown):State {
 const s=object(value,'state');member(s.schemaVersion,[1],'schemaVersion');const qs=questionList(s.questions),byId=new Map(qs.map(q=>[q.id,q]));
 const favorites=strings(s.favorites,'favorites',0,500);unique(favorites,'favorites');favorites.forEach(id=>{if(!byId.has(id))fail('favorites','引用不存在的題目');});
 const attempts=array(s.attempts,'attempts',0,100000);
 const ids=attempts.map((v,i)=>{const p='attempts['+i+']',a=object(v,p),id=text(a.id,p+'.id');text(a.sessionId,p+'.sessionId');const q=byId.get(text(a.questionId,p+'.questionId'));if(!q)fail(p,'引用不存在的題目');
 number(a.revision,p+'.revision',1,q.revision);number(a.stage,p+'.stage',0,7);number(a.hints,p+'.hints');boolean(a.correct,p+'.correct');boolean(a.recallPassed,p+'.recallPassed');number(a.recallHints,p+'.recallHints');timestamp(a.at,p+'.at');text(a.response,p+'.response',50000,true);return id;});unique(ids,'attempts.id');
 if(s.draft!==null){const d=object(s.draft,'draft'),q=byId.get(text(d.questionId,'draft.questionId'));if(!q)fail('draft','引用不存在的題目');const stage=number(d.stage,'draft.stage',0,7);number(d.hints,'draft.hints');number(d.recallHints,'draft.recallHints');
 const order=array(d.order,'draft.order',0,10),length=stage===4?q.introChunks.length:q.outline.length;order.forEach(v=>number(v,'draft.order',0,length-1));unique(order,'draft.order');
 if(d.choice!==null)number(d.choice,'draft.choice',0,(stage===2?q.cloze.options.length:q.concept.options.length)-1);
 array(d.pairs,'draft.pairs',0,q.match.length).forEach(v=>member(v,['','理念','策略','執行'],'draft.pairs'));
 array(d.checks,'draft.checks',0,Math.max(q.checklist.length,1)).forEach(v=>boolean(v,'draft.checks'));
 text(d.recall,'draft.recall',12000,true);text(d.feedback,'draft.feedback',12000,true);text(d.sessionId,'draft.sessionId');number(d.fade,'draft.fade',0,3);member(d.result,[null,true,false],'draft.result');
 for(const k of ['recallPassed','revealed','oral'])boolean(d[k],'draft.'+k);timestamp(d.startedAt,'draft.startedAt');}
 return s as unknown as State;
}
export function parseBank(raw:string):Question[]{const bank=object(JSON.parse(raw),'題庫');member(bank.kind,['principal-quest-bank'],'kind');member(bank.version,[1],'version');return questionList(bank.questions);}
export function parseBackup(raw:string):State{const b=object(JSON.parse(raw),'備份');member(b.kind,['principal-quest-backup'],'kind');member(b.version,[1],'version');timestamp(b.exportedAt,'exportedAt');return validateState(b.state);}
export function friendlyError(error:unknown):string{return error instanceof Error?error.message:'格式錯誤，未變更資料';}
