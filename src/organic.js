'use strict';
function organic(id,version){
 const k=version%3,pick=(...items)=>items[k],c=slider,m=choose,quantity=numberGoal;
 switch(id){

 case 32:{
  const n=pick(3,4,2);
  return quantity({kind:'chain',task:`为一条由 ${n} 个碳原子组成的直链烷烃补齐氢原子，使每个碳都恰好成四键。`,knobs:[c('氢原子数','个',0,12,1,4)],
   label:'氢原子数',target:2*n+2,u:'个',calculate:x=>x,
   solution:`${n} 个碳共提供 ${4*n} 个连接位置，${n-1} 根碳碳单键占用 ${2*n-2} 个位置，剩下 ${2*n+2} 个接氢。分子式为 C${subscript(n)}H${subscript(2*n+2)}。`,
   detail:(r,x)=>({metrics:[['碳数',n+' 个'],['已选氢',x+' 个'],['未占位',Math.max(0,2*n+2-x)+' 个']],visual:{n,x,bond:1}})});
 }
 case 33:{
  const goal=pick(6,10,8);
  return quantity({kind:'poly',task:`用乙烯拼一段聚乙烯，模型主链需 ${goal} 个碳。选择链节数量，忽略端基。`,knobs:[c('链节数','个',1,6,1,2)],target:goal,u:'个',label:'碳原子数',calculate:x=>x*2,
   solution:`一个链节 —CH₂—CH₂— 含有两个碳。要 ${goal} 个碳，就用 ${goal/2} 个链节，含 ${2*goal} 个氢。`,
   detail:(r,x)=>({metrics:[['链节数',x+' 个'],['H 原子',4*x+' 个'],['C 原子',r+' 个']],visual:{x,n:r}})});
 }
 case 34:{
  const items=[['—OH','醇羟基','与乙基相接形成乙醇。','CH₃CH₂OH','alcohol'],['—COOH','羧基','与甲基相接形成乙酸。','CH₃COOH','acid'],['—COOCH₂CH₃','酯基','与甲基相接形成乙酸乙酯。','CH₃COOCH₂CH₃','ester']];
  return observed('将正确的片段接到'+pick('乙基 CH₃CH₂— 上，得到乙醇。','甲基 CH₃— 上，得到乙酸。','甲基 CH₃— 上，得到乙酸乙酯。'),items.map(([part,group,note,sym,look],j)=>{
   const product=pick('CH₃CH₂','CH₃','CH₃')+part.slice(1);
   return [part,group,product+' 含'+group+'。',product,look];
  }),k,items[k][0]+items[k][2],'functional','末端片段');
 }
 case 35:{
  const items=[['淀粉','碘显蓝','淀粉与碘有特征显色。','多糖','iodine'],['葡萄糖','有还原性','葡萄糖是具有还原性的单糖。','单糖','sugar'],['蛋白质','氨基酸','蛋白质充分水解可得到氨基酸。','肽键','protein']];
  return observed('根据检验档案找到样品。'+pick('碘检验出现蓝色。','属于有还原性的单糖。','充分水解产生氨基酸。'),items,k,items[k][2],'nutrient','候选样品');
 }
 case 36:{
  const n=pick(2,2,1),bond=pick(2,1,0),species=pick('乙烯','乙烷','甲烷'),h=4*n-2*bond;
  return model('chain',`请搭建${species}的球棍模型。已给出 ${n} 个碳原子。选对碳碳连接方式，再补上氢原子。`,
   [m('碳碳键',['无','单键','双键'],1),c('氢原子数','个',0,8,1,3)],
   `${species}有 ${n} 个碳，${bond===0?'没有碳碳键':bond===1?'两个碳之间为单键':'两个碳之间为双键'}。补齐四价需要 ${h} 个氢。模型以二维投影表示。`,
   (b,x)=>outcome(b===bond&&x===h,[['碳原子',n+' 个'],['氢原子',x+' 个'],['结构',b===bond&&x===h?'匹配':'待修正']],b!==bond?'碳原子的连接方式有误，先检查碳的个数和饱和程度。':x===h?'每个碳都满足四价。':'碳骨架正确，再清点空余的成键位置。',{n,x,bond:b}));
 }
 case 37:{
  const [sample,test,obs]=pick(['乙酸','NaHCO₃','出现气泡'],['乙酸','紫色石蕊','变红'],['乙醇','NaHCO₃','无明显变化']);
  return model('organic',`候选样品只有乙醇和乙酸水溶液。复现档案中的检验，使用 ${test} 时应「${obs}」。选出样品和检验方式。`,
   [m('选择样品',['乙醇','乙酸']),m('检验卡',['NaHCO₃','紫色石蕊'],1)],
   `选择${sample}和${test}。${k===2?'乙醇不显酸性，与碳酸氢钠没有明显反应。':'乙酸显酸性，遇紫色石蕊变红，遇碳酸氢钠产生气泡。'}`,
   (i,j)=>{const a=['乙醇','乙酸'][i],b=['NaHCO₃','紫色石蕊'][j],result=i?j?'变红':'出现气泡':'无明显变化';
    return outcome(sample===a&&b===test,[['样品',a],['检验卡',b],['观察',result]],b!==test?'先选档案指定的同一种检验卡。':a===sample?'现象一致，样品判断正确。':'观察结果不同，想想两者中谁有酸性。',{i,j,result,a,b})});
 }
 case 38:{
  const items=[['蒸馏','利用沸点差','海水淡化可用蒸馏，水汽冷凝后得到淡水。','海水 → 淡水','water'],['分馏','按沸程分离','石油分馏按不同沸程分离出多种馏分。','石油 → 多种馏分','oil'],['热还原','铁元素被还原','铁矿石中的铁由化合态转成单质。','铁矿石 → 铁','metal']];
  return observed(pick('海水淡化站只要收集淡水，需把水汽冷凝。','炼油塔要按沸程连续收集不同馏分。','冶炼厂要用还原剂从铁的氧化物中得到铁。')+'选择最匹配的工艺。',items,k,items[k][2],'resource','工艺卡');
 }
 case 40:{
  const total=pick(100,200,150),by=pick(15,60,30),goal=(total-by)/total*100;
  return quantity({kind:'green',task:`一条理论路线共消耗 ${total} g 原料，只得到目标产物和 ${by} g 副产物。设定仪表显示的原子利用率。`,
   knobs:[c('原子利用率','%',0,100,5,50)],label:'目标产物质量',target:total-by,u:'g',calculate:x=>x*total/100,
   solution:`由质量守恒，目标产物为 ${total} − ${by} = ${total-by} g。原子利用率为 ${total-by} ÷ ${total} × 100% = ${goal}%。`,
   detail:(r,x)=>({metrics:[['原料',total+' g'],['估计主产物',unit(r,'g')],['估计副产物',unit(total-r,'g')]],visual:{total,by,x}})});
 }
 default:throw Error('未知关卡 '+id);
 }
}
