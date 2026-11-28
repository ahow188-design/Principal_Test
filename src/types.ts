export const DOMAINS = ['學校願景','AI智慧教育','SEL','教師專業發展','少子化與學校特色','校園危機','親師溝通','課程領導','民主參與與分布式領導','融合教育與教育公平','教育法治與行政','資源與校務經營'] as const;
export const STAGES = ['概念辨識','骨架點選排序','關鍵字填空','逐步消失','前言重組','理念策略執行配對','無提示回憶','自我檢核'] as const;
export const PARTS = ['前言','理念','策略','執行','檢核','結語'] as const;
export interface Question { id:string; revision:number; title:string; domain:typeof DOMAINS[number]; source:'原創模擬題'; prompt:string; sections:Record<typeof PARTS[number],string>; keywords:string[]; mnemonic:string; referenceAnswer:string; rubric:{label:string; points:number; description:string}[]; concept:{prompt:string; options:string[]; answer:number; explanation:string}; outline:string[]; cloze:{prompt:string; answer:string; options:string[]}; introChunks:string[]; match:{text:string; kind:'理念'|'策略'|'執行'}[]; recallPrompt:string; checklist:string[] }
export interface Draft {questionId:string; stage:number; hints:number; order:number[]; choice:number|null; pairs:string[]; recall:string; checks:boolean[]; fade:number; result:boolean|null; feedback:string; startedAt:string; sessionId:string; recallPassed:boolean; recallHints:number; revealed:boolean; oral:boolean}
export interface Attempt {id:string; questionId:string; revision:number; sessionId:string; stage:number; correct:boolean; hints:number; at:string; response:string; recallPassed:boolean; recallHints:number}
export interface Progress {stage:number; mastered:boolean; intervalIndex:number; due:string; lastReview:string|null; mistakes:number; hints:number}
export interface State {schemaVersion:1; questions:Question[]; favorites:string[]; attempts:Attempt[]; draft:Draft|null}
export interface Backup {kind:'principal-quest-backup'; version:1; exportedAt:string; state:State}
