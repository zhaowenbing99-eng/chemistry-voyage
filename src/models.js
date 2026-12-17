'use strict';
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const fmt=(x,n=3)=>String(+Number(x).toFixed(n));
const tau=Math.PI*2;
const slider=(name,unit,min,max,step,value)=>({name,unit,min,max,step,value});
const choose=(name,options,value=0)=>({...slider(name,'',0,options.length-1,1,value),options});
const display=(k,v)=>k.permute?String(v).split('').map(i=>k.options[i]).join(' → '):k.options?k.options[v]:fmt(v)+(k.unit?' '+k.unit:'');
const unit=(x,u='')=>fmt(x)+(u?' '+u:'');
const subscript=n=>String(n).replace(/\d/g,i=>'₀₁₂₃₄₅₆₇₈₉'[i]);
function model(kind,task,knobs,solution,evaluate){
 return {kind,task,knobs,solution,calc(p,...values){
  const result=evaluate(...values);
  // 整数计数和现象均按终态求值，动画仅表示推演进度。时间数据另有坐标。
  if(p<1)result.metrics=result.metrics.map(([k,v],i)=>[k,result.live?.[i]??(i===2?'待验证':v)]);
  return result;
 }};
}
function outcome(ok,metrics,note,visual,live){
 return {ok,metrics,note,visual,live};
}
function checkTrial(id,version,values){
 const m=experiment(id,version),state=m.calc(1,...values);
 return {ok:state.ok,state};
}
function workedExample(id,version,values){
 const m=experiment(id,version);
 return typeof m.solution==='function'?m.solution(...values):m.solution;
}
function observed(task,items,index,explain,kind='sample',label='选择样品'){
 // 每个选项独立保留可观察现象和理由，错误选择也能完成一次模拟。
 const names=items.map(x=>x[0]);
 return model(kind,task,[choose(label,names,(index+1)%items.length)],explain,i=>{
  const [name,observation,reason,symbol,look]=items[i];
  return outcome(i===index,[['选择',name],['观察',observation],['判定',i===index?'符合':'再比较']],reason,
   {name,observation,reason,symbol,look,items,index:i},[name,'待观察']);
 });
}
function ratio(task,label,types,answer,explain,kind='ionic'){
 const [a,b]=types,[u,v]=answer;
 return model(kind,task,[slider(a[0]+' 数量','',1,6,1,u===1&&v===1?2:1),slider(b[0]+' 数量','',1,6,1,1)],explain,(x,y)=>{
  const ok=u===x&&v===y,delta=x*a[1]+y*b[1];
  const msg=delta?(delta>0?'正':'负')+'的一侧还多出 '+Math.abs(delta)+' 个单位。':ok?'两侧正好抵消，比例也是最简的。':'两侧相等了，再约成最小整数比。';
  return outcome(ok,[[a[0],x+' 个'],[b[0],y+' 个'],[label,(delta>0?'+':'')+delta]],msg,{a,b,x,y,delta,label});
 });
}
function sorting(task,list,order,explain,unitName){
 const start=[...order.slice(1),order[0]];
 const k=choose('轻触两张卡片交换位置',list);
 k.permute=true;k.value=start.join('');k.name='排列顺序';
 return model('order',task,[k],explain,word=>{
  const seq=word.split('').map(Number);
  const rank=seq.map(i=>order.indexOf(i)),ok=seq.every((v,i)=>v===order[i]);
  const first=rank.findIndex((n,i)=>n!==i);
  const note=ok?'三个位置全部正确。':'第 '+(first+1)+' 格还不合适，先比较相邻的两张卡。';
  return outcome(ok,[['第 1 位',list[seq[0]]],['第 2 位',list[seq[1]]],['第 3 位',list[seq[2]]]],note,{seq:seq.map(i=>list[i]),rank,unitName});
 });
}
function numberGoal({kind,task,knobs,solution,label,target,u,calculate,detail,tol=.0001}){
 return model(kind,task,knobs,solution,(...v)=>{
  const r=calculate(...v),diff=r-target,ok=Math.abs(diff)<tol;
  const {metrics,visual,live,pass,fail}=detail(r,...v);
  const success=pass===undefined?ok:pass;
  const msg=success?label+'为 '+unit(r,u)+'，正好达标。':fail||('当前'+label+'为 '+unit(r,u)+'，'+(diff>0?'高于':'低于')+'目标 '+unit(Math.abs(diff),u)+'。');
  return outcome(success,metrics,msg,{...visual,r,target,u,label},live);
 });
}
function valence(name,ion,sum,others,count,atom){
 const target=(sum-others)/count;
 const charge=sum===0?'0':(sum>0?'+':'')+sum;
 return numberGoal({kind:'charge',task:`为 ${name} 档案补全价态。在 ${ion} 中，其他元素价态总和为 ${others}，求 ${atom} 的化合价。`,
  knobs:[slider(atom+' 的化合价','',-4,7,1,0)],label:'化合价代数和',target:sum,u:'',
  calculate:x=>others+count*x,solution:`粒子总电荷数是 ${charge}。设 ${atom} 的化合价为 x，则 ${count} × x + (${others}) = ${charge}，解得 x = +${target}。`,
  detail:(r,x)=>({metrics:[['其他部分',String(others)],[atom+' 总价',String(x*count)],['总和',String(r)]],visual:{ion,atom,count,x,others,charge}})});
}
