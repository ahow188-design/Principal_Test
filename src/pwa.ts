// Use the same Vite base for root hosting and repository subdirectories.
export async function registerPwa(onReady:()=>void,onUpdate:(worker:ServiceWorker)=>void):Promise<void>{
 const base=import.meta.env.BASE_URL;
 const registration=await navigator.serviceWorker.register(base+'sw.js',{scope:base,updateViaCache:'none'});
 function watch(worker:ServiceWorker|null){
  if(!worker)return;
  const changed=()=>{
   if(worker.state==='activated')onReady();
   if(worker.state==='installed'&&registration.active&&worker!==registration.active)onUpdate(worker);
  };
  changed();worker.addEventListener('statechange',changed);
 }
 if(registration.active?.state==='activated')onReady();
 if(registration.waiting)onUpdate(registration.waiting);
 watch(registration.installing);
 watch(registration.active);
 registration.addEventListener('updatefound',()=>watch(registration.installing));
}
