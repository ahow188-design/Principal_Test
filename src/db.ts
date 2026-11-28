import type { State } from './types';
let opening:Promise<IDBDatabase>|undefined;
function database():Promise<IDBDatabase>{return opening??=new Promise((resolve,reject)=>{const r=indexedDB.open('principal-quest-mobile',1);r.onupgradeneeded=()=>r.result.createObjectStore('state');r.onsuccess=()=>resolve(r.result);r.onerror=()=>{opening=undefined;reject(r.error);};});}
export async function load():Promise<State|undefined>{const db=await database();return new Promise((resolve,reject)=>{const tx=db.transaction('state','readonly');const r=tx.objectStore('state').get('main');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
export async function save(state:State):Promise<void>{const db=await database();return new Promise((resolve,reject)=>{const tx=db.transaction('state','readwrite');tx.objectStore('state').put(state,'main');tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error??new Error('儲存取消'));});}
