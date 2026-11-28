const fs=require('node:fs');const path=require('node:path');
function problems(value,where='root',output=[]) {
 if(typeof value==='string'&&(/[?？]{3,}|\uFFFD/.test(value)))output.push(where);
 else if(Array.isArray(value))value.forEach((v,i)=>problems(v,where+'['+i+']',output));
 else if(value&&typeof value==='object')Object.entries(value).forEach(([k,v])=>problems(v,where+'.'+k,output));
 return output;
}
function check(root=process.cwd()) {
 for(const file of ['src/data/questions.json','public/manifest.webmanifest']){
  const text=new TextDecoder('utf-8',{fatal:true}).decode(fs.readFileSync(path.join(root,file)));
  const data=JSON.parse(text),bad=problems(data);
  if(bad.length)throw new Error(file+' contains damaged text at '+bad.slice(0,5).join(', '));
 }
 const questions=JSON.parse(fs.readFileSync(path.join(root,'src/data/questions.json'),'utf8'));
 if(questions.length!==10||questions[0].mnemonic!=='盤聚定行檢改')throw new Error('Built-in question bank does not match the verified ten-question edition');
 for(const q of questions)if(!/[\u3400-\u9fff]/.test(q.title))throw new Error('Missing Chinese title: '+q.id);
 console.log('UTF-8, Chinese question bank and PWA names verified.');
}
if(require.main===module)check();module.exports={check,problems};
