import { STAGES, type Attempt, type Draft, type Progress, type State, type Question } from './types';
export const INTERVALS = [1,3,7,14,30];
export const TITLES = ['教育初心者','校務探索者','願景築夢者','課程領航者','團隊賦能者','教育守護者','卓越校長'];
export const THRESHOLDS = [0,100,250,500,900,1400,2100];
export function day(at = new Date()):string {return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).format(at);}
export function addDays(date:string,n:number):string {const d=new Date(date+'T12:00:00+08:00');d.setUTCDate(d.getUTCDate()+n);return day(d);}
export function xp(attempts:Attempt[]):number {const seen=new Set<string>();return attempts.reduce((sum,a)=>{const key=`${a.questionId}:${a.stage}:${day(new Date(a.at))}`;if(!a.correct||seen.has(key))return sum;seen.add(key);return sum+(a.hints?5:10);},0);}
export function level(total:number):number {return THRESHOLDS.reduce((l,t,i)=>total>=t?i:l,0);}
export function progress(q:Question,attempts:Attempt[],today=day()):Progress {const p:Progress={stage:0,mastered:false,intervalIndex:-1,due:today,lastReview:null,mistakes:0,hints:0};for(const a of attempts.filter(a=>a.questionId===q.id&&a.revision===q.revision)){const date=day(new Date(a.at));p.hints+=a.hints;p.stage=Math.max(p.stage,a.stage);if(!a.correct){p.mistakes++;p.mastered=false;p.intervalIndex=Math.max(-1,p.intervalIndex-1);p.due=addDays(date,1);}if(a.stage===7&&a.correct){const passed=a.recallPassed&&a.recallHints===0&&a.hints===0;p.mastered=passed;if(p.lastReview!==date&&(p.lastReview===null||date>=p.due)){p.intervalIndex=passed?Math.min(4,p.intervalIndex+1):Math.max(-1,p.intervalIndex-1);p.due=addDays(date,passed?INTERVALS[Math.max(0,p.intervalIndex)]:1);p.lastReview=date;}}}return p;}
export function newDraft(questionId:string):Draft {return {questionId,stage:0,hints:0,order:[],choice:null,pairs:[],recall:'',checks:[],fade:0,result:null,feedback:'',startedAt:new Date().toISOString(),sessionId:crypto.randomUUID(),recallPassed:false,recallHints:0,revealed:false,oral:false};}
export function resetStage(d:Draft,stage:number):Draft{return {...d,stage,hints:0,order:[],choice:null,pairs:[],recall:'',checks:[],fade:0,result:null,feedback:'',revealed:false,oral:false};}
export function grade(q:Question,d:Draft):boolean {switch(d.stage){case 0:return d.choice===q.concept.answer;case 1:return d.order.length===q.outline.length&&d.order.every((v,i)=>v===i);case 2:return d.choice!==null&&q.cloze.options[d.choice]===q.cloze.answer;case 3:return d.fade===3&&d.oral;case 4:return d.order.length===q.introChunks.length&&d.order.every((v,i)=>v===i);case 5:return d.pairs.length===q.match.length&&q.match.every((m,i)=>m.kind===d.pairs[i]);case 6:return d.oral&&(d.recall.trim().length>0||d.checks[0]===true);case 7:return d.checks.length===q.checklist.length&&d.checks.every(Boolean);default:return false;}}
export function record(s:State,q:Question,d:Draft,correct:boolean,at=new Date().toISOString()):State {const id=`${d.sessionId}:${d.stage}`;if(s.attempts.some(a=>a.id===id))return s;const response=JSON.stringify({choice:d.choice,order:d.order,pairs:d.pairs,recall:d.recall,checks:d.checks,oral:d.oral,fade:d.fade});const a:Attempt={id,questionId:q.id,revision:q.revision,sessionId:d.sessionId,stage:d.stage,correct,hints:d.hints,at,response,recallPassed:d.stage===6?correct:d.recallPassed,recallHints:d.stage===6?d.hints:d.recallHints};return {...s,attempts:[...s.attempts,a]};}
export function todayCompleted(s:State,today=day()):string[]{return [...new Set(s.attempts.filter(a=>a.stage===STAGES.length-1&&a.correct&&day(new Date(a.at))===today).map(a=>a.questionId))];}
export function dailyPlan(s:State,today=day()):Question[]{
 const completed=new Set(todayCompleted(s,today));
 const items=s.questions.filter(q=>!completed.has(q.id)).map((q,index)=>{
  const p=progress(q,s.attempts,today),seen=s.attempts.some(a=>a.questionId===q.id&&a.revision===q.revision);
  const due=(p.lastReview!==null||p.mistakes>0)&&p.due<=today;
  return {q,p,index,priority:due?0:!seen?1:p.lastReview===null?2:3};
 });
 items.sort((a,b)=>a.priority-b.priority||(a.priority===0||a.priority===3?a.p.due.localeCompare(b.p.due):0)||a.index-b.index);
 return items.slice(0,Math.max(0,2-completed.size)).map(v=>v.q);
}
