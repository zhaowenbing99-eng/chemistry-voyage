const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({});
for(const name of ['course','models','missions','elements','organic'])vm.runInContext(fs.readFileSync('src/'+name+'.js','utf8'),ctx);
const {levels,chapters,experiment,checkTrial,workedExample}=vm.runInContext('({levels,chapters,experiment,checkTrial,workedExample})',ctx);
assert.equal(levels.length,40);
assert.equal(chapters.map(ch=>ch.levels.length).join(','),'5,6,4,5,6,5,6,3');
assert.equal(new Set(levels.filter(l=>l.section>0).map(l=>[l.ch,l.section].join('.'))).size,23);
assert.equal(levels.filter(l=>l.section<0).map(l=>-l.section).join(','),'1,2,3,4,5,6,7,8,9');
const answers=[
 [2],[1],[1,2],[0,1],[2,3],[4],[5],[1,0],[36],[1.5],[5.85,1],[2],[16],[12],[0],[7,6],[8,2],['210'],[2,3],['210'],
 [4],[2],[3],[0],[1,2],[0,2],[500],[.2],[4],[1,0],[0,0],[8],[3],[0],[0],[2,4],[1,0],[0],[16],[85]
];
function combinations(list){
 if(!list.length)return [[]];
 const [v,...rest]=list,tail=combinations(rest);
 const options=v.permute?['012','021','102','120','201','210']:Array.from({length:Math.round((v.max-v.min)/v.step)+1},(_,i)=>+(v.min+i*v.step).toFixed(5));
 return options.flatMap(x=>tail.map(a=>[x,...a]));
}
let n=0;
for(const l of levels){
 const id=l.id;
 assert.equal(l.questions.length,2);
 for(const q of l.questions)assert(q.text&&q.why&&new Set(q.choices).size===3&&q.choices.every(Boolean));
 for(let variant=0;variant<3;variant++){
  const model=experiment(id,variant),init=model.knobs.map(k=>k.value),solutions=[];
  const key=l.name+' '+id+'.'+variant;
  assert(!checkTrial(id,variant,init).ok,'默认值已过关 '+key);
  for(const xs of combinations(model.knobs)){
   const s=checkTrial(id,variant,xs);
   assert(s.state.note&&s.state.metrics.length===3&&s.state.visual&&s.state.metrics.every(m=>m.length===2&&m.every(Boolean)),key);
   assert(!/NaN|Infinity|undefined/.test(JSON.stringify(s.state)+workedExample(id,variant,xs)),key);
   if(s.ok)solutions.push(xs);
   n++;
  }
  assert.equal(solutions.length,1,key+' 解数量异常 '+solutions);
  if(variant===0)assert.deepEqual(solutions[0],answers[id-1],key);
 }
}
console.log('通过 8 章 23 节 9 实验活动、40 关、80 题结构、120 组条件的唯一解及首组参考答案，共 '+n+' 组输入。');

vm.runInContext(fs.readFileSync('src/arcade.js','utf8'),ctx);
const {balances,balanceTable,moleculeGoals,ionGoals}=vm.runInContext('({balances,balanceTable,moleculeGoals,ionGoals})',ctx);
for(const task of balances){
 const counts=balanceTable(task,task[2]);
 assert(Object.values(counts).every(([a,b])=>a===b),task);
 assert(![2,3,5,7].some(i=>task[2].every(n=>n%i===0)));
}
for(const mol of moleculeGoals){
 const valence=mol.atoms.map(()=>0);
 for(const [a,b,n=1] of mol.bonds){valence[a]+=n;valence[b]+=n}
 assert(mol.atoms.every((el,i)=>valence[i]==={C:4,O:2,N:3,H:1,Cl:1}[el]),mol.name);
}
const charge=name=>Number(name.normalize('NFKC').match(/(\d)[+−]$/)?.[1]||1);
for(const [a,b,name,,,x,y] of ionGoals)assert.equal(charge(a)*x,charge(b)*y,name);
console.log('通过 10 个配平方程式、6 个分子键数、9 种离子组合的守恒核对。');
