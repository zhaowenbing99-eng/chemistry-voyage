'use strict';
function elements(id,version){
 const k=version%3,pick=(...items)=>items[k],c=slider,m=choose,quantity=numberGoal;
 switch(id){
 case 16:{
  const [atom,Z,A,q]=pick(['¹³C',6,13,0],['³⁵Cl⁻',17,35,-1],['²³Na⁺',11,23,1]);
  return model('atom',`修复 ${atom} 的粒子档案。质子数 ${Z}、质量数 ${A}，净电荷数 ${q}。调好中子和电子数。`,
   [c('中子数','',1,20,1,8),c('电子数','',1,18,1,9)],
   `中子数为 ${A} − ${Z} = ${A-Z}，电子数为质子数减净电荷数，即 ${Z-q}。改变电子数不会改变元素种类。`,
   (n,e)=>outcome(n+Z===A&&Z-e===q,[['质子数',String(Z)],['质量数',String(n+Z)],['净电荷数',String(Z-e)]],
    n+Z!==A?'核内数量不对，先看质量数。':Z-e!==q?'核内已正确，再检查电子和质子相差多少。':'核内和核外都正确。',{atom,Z,n,e}));
 }
 case 17:{
  const [atom,Z]=pick(['镁 Mg',12],['氟 F',9],['氩 Ar',18]);
  return model('shell',`为中性${atom} 原子分配 ${Z} 个电子。第一层已经有 2 个，在第二、三层填入其余电子，使其处于基态。`,
   [c('第二层','个',0,8,1,5),c('第三层','个',0,8,1,1)],
   `共 ${Z} 个电子。第一层有 2 个，第二层排 ${Math.min(8,Z-2)} 个，第三层排 ${Math.max(0,Z-10)} 个。`,
   (b,d)=>outcome(b===Math.min(8,Z-2)&&2+b+d===Z,[['电子总数',2+b+d+' 个'],['排布',[2,b,d].join(' · ')],['目标',Z+' 个']],
    b<8&&d?'第二层还未排满，优先把电子放到能量较低的内层。':b+d===Z-2?'电子排布完成。':'再核对电子总数。',{atom,Z,b,d}));
 }
 case 18:{
  const list=pick(['Na','Mg','Al'],['Cl','Br','I'],['O²⁻','Na⁺','Mg²⁺']);
  return sorting(pick('按原子半径从小到大排列。','按非金属性从弱到强排列。','按离子半径从小到大排列。三者都有 10 个电子。'),list,[2,1,0],
   pick('Al、Mg、Na。同周期从左到右，核电荷增多，原子半径总体减小。','I、Br、Cl。同主族从上到下，非金属性通常减弱。','Mg²⁺、Na⁺、O²⁻。电子层结构相同，核电荷越大，半径越小。'),pick('原子半径','非金属性','离子半径'));
 }
 case 19:{
  const [a,b,x,y,name]=pick(['Al³⁺','O²⁻',3,2,'Al₂O₃'],['Mg²⁺','Cl⁻',2,1,'MgCl₂'],['Na⁺','O²⁻',1,2,'Na₂O']);
  return ratio(`用 ${a} 和 ${b} 组装电中性的离子化合物。求两种离子的最小正整数个数比。`,'净电荷',[[a,x],[b,-y]],[y,x],`每 ${y} 个 ${a} 与 ${x} 个 ${b} 电荷总数为零，写作 ${name}。这是离子数之比，不是独立分子。`);
 }
 case 20:{
  const list=pick(['Na','Mg','Al'],['Cl₂','Br₂','I₂'],['K','Na','Li']);
  return sorting(pick('同周期对比。请按金属性从弱到强排列。','已知 Cl₂ 能氧化 Br⁻，Br₂ 能氧化 I⁻。按单质氧化性从弱到强排列。','同主族对比。请按金属性从弱到强排列。'),list,[2,1,0],
   pick('Al、Mg、Na。可用最高价氧化物对应水化物的碱性作为证据。','I₂、Br₂、Cl₂。能把另一种卤离子氧化为单质的卤素单质氧化性更强。','Li、Na、K。从上向下金属原子通常更容易失去电子。'),k===1?'氧化性':'金属性');
 }
 case 21:return valence('硫',...pick(['SO₂',0,-4,1],['SO₄²⁻',-2,-8,1],['SO₃',0,-6,1]),'S');
 case 22:return valence('氮',...pick(['NO',0,-2,1],['NO₂',0,-4,1],['NO₃⁻',-1,-6,1]),'N');
 case 23:{
  const [species,atoms,target]=pick(['(NH₄)₂SO₄',2,6],['NH₄Cl',1,5],['CO(NH₂)₂',2,8]);
  return quantity({kind:'nitrogen',task:`在${species} 样品中找到恰好 ${target} mol 氮原子。调整样品物质的量。`,
   knobs:[c('样品物质的量','mol',1,7,1,2)],target,label:'氮原子',u:'mol',calculate:x=>x*atoms,
   solution:`每份 ${species} 含 ${atoms} 个 N。需要 ${target} ÷ ${atoms} = ${target/atoms} mol 样品。`,
   detail:(r,x)=>({metrics:[['样品',x+' mol'],['每份含氮',atoms+' 个'],['氮原子',r+' mol']],visual:{species,atoms,x}})});
 }
 case 24:{
  const items=[['高纯硅','半导体','单质硅的电学性质适合制造芯片。','Si','chip'],['高纯石英玻璃','导光','以 SiO₂ 为主的高纯石英玻璃适合制造光纤。','SiO₂','fiber'],['碳化硅','硬度高','SiC 硬度高，可用作磨料。','SiC','crystal']];
  return observed('给工坊选材料。'+pick('要做常见的硅基集成电路芯片，选单质半导体。','要制造通信光纤的玻璃主体。','要制造坚硬的碳化物磨料。'),items,k,items[k][2],'sample','材料架');
 }
 case 26:{
  const [from,a,to,b]=pick(['SO₂',4,'SO₄²⁻',6],['S',0,'SO₂',4],['SO₂',4,'S',0]);
  const want=b>a?0:1;
  return model('transfer',`追踪 ${from} → ${to} 过程中硫元素的价态。判断每个硫原子相当于得到或失去几个电子。`,
  [m('电子方向',['失去','得到']),c('每个硫转移','个',1,6,1,1)],
  `硫从 ${a} 价变为 ${b} 价，化合价${b>a?'升高':'降低'} ${Math.abs(b-a)}，相当于${want?'得到':'失去'} ${Math.abs(b-a)} 个电子。`,
  (dir,n)=>{const val=a+(dir?-n:n);return outcome(val===b,[['起始价态',String(a)],['预测终态',String(val)],['目标价态',String(b)]],dir!==want?'方向反了。失去电子时化合价升高。':val===b?'电子方向和数目都正确。':'方向正确，再看价态差值。',{from,a,to,b,n,dir,val})});
 }
 case 27:{
  const input=pick(380,420,560),target=pick(-120,80,-40);
  return quantity({kind:'energy',task:`断开旧键吸收 ${input} kJ。调节新键形成时放出的能量，让本轮反应净${target<0?'放出':'吸收'} ${Math.abs(target)} kJ。`,knobs:[c('成键放出','kJ',200,700,20,400)],target,u:'kJ',label:'净吸收量',calculate:x=>input-x,
   solution:`净吸收量 = 断键吸收量 − 成键放出量。目标为 ${target} kJ，所以成键需要放出 ${input-target} kJ。`,
   detail:(r,x)=>({metrics:[['断键吸收',input+' kJ'],['成键放出',x+' kJ'],['净变化',r+' kJ']],visual:{input,x},live:[input+' kJ',x+' kJ']})});
 }
 case 28:{
  const end=pick(.4,.2,.5),time=pick(3,2,5),slope=(1-end)/time;
  return quantity({kind:'rate',task:`A 的浓度从 1.00 mol/L 在 ${time} s 内降到 ${end} mol/L。让虚线的下降速率吻合这段数据的平均速率。`,knobs:[c('平均速率','mol/(L·s)',0,.5,.05,.15)],label:'速率',target:slope,u:'mol/(L·s)',calculate:x=>x,
   solution:`v = (1.00 − ${end}) ÷ ${time} = ${fmt(slope)} mol/(L·s)。速率取正值，图中下降直线的斜率为负。`,
   detail:(r,x)=>({metrics:[['浓度差',unit(1-end,'mol/L')],['时间',time+' s'],['速率设定',fmt(x)+' mol/(L·s)']],visual:{x,end,time}})});
 }
 case 29:{
  const a=pick(2,3,4),b=pick(4,3,2);
  return quantity({kind:'exchange',task:`A ⇌ B 池共 12 份。每轮有 A 的 1/${a} 转为 B，同时有 B 的 1/${b} 转为 A。分配两池，使净变化为零。`,
   knobs:[c('A 池初始量','份',0,12,1,3)],target:0,u:'份',label:'B 净增量',calculate:x=>x/a-(12-x)/b,
   solution:`设 A 有 x 份。x/${a} = (12 − x)/${b}，得到 A 为 ${a*2} 份，B 为 ${b*2} 份。每轮各转移 2 份，宏观数量不变。`,
   detail:(r,x)=>({metrics:[['A → B',unit(x/a,'份')],['B → A',unit((12-x)/b,'份')],['B 净增量',unit(r,'份')]],visual:{a,b,x},live:['待交换','待交换']})});
 }
 case 30:{
  const [neg,pos]=pick(['Zn','Cu'],['Mg','Cu'],['Fe','Cu']);
  return model('cell',`模型电池的两极分别是 ${neg} 和 ${pos}，各浸在含本身二价离子的溶液中，离子通道已连通。接通导线，并指出电子流向。`,
   [m('外电路',['断开','接通']),m('电子流向',[neg+' → '+pos,pos+' → '+neg],1)],
   `${neg} 比 ${pos} 活泼，在负极失电子。导线接通后电子从 ${neg} 极流向 ${pos} 极，铜离子在正极得到电子。`,
   (on,dir)=>outcome(on===1&&dir===0,[['负极',neg],['正极',pos],['电流表',on?'有偏转':'无偏转']],!on?'导线断开，不能持续供电。':dir?'电路已通，但你选的方向是外电路电流方向。':'电子从负极经过导线流向正极。',{neg,pos,on,dir},['待判断','待判断']));
 }
 case 31:{
  const names=['升温','增大浓度','加催化剂'],factors=['温度','浓度','催化剂'];
  const records=[[20,1,0,60],[40,1,0,35],[20,2,0,30],[20,1,1,15],[40,2,1,5]];
  return model('compare',`研究${factors[k]}的影响。参照组为 20 ℃、1 mol/L、无催化剂。选一组只改变指定因素的数据，预测相同转化量的耗时变化。`,
   [m('与参照组相比',[...names,'三项全变'],3),m('预测耗时',['缩短','不变','延长'],1)],
   `只${names[k]}。给定数据中达到同一转化量用时从 60 s 变为 ${records[k+1][3]} s，平均速率提高。此结论针对所给数据。`,
   (i,j)=>outcome(i===k&&j===0,[['参照组','60 s'],['对照组',records[i+1][3]+' s'],['改变因素',i===3?'三项':factors[i]]],i!==k?'没有单独改变指定因素，不能把差异归因于它。':j?'控制变量正确，注意时间与速率的关系。':'只改变一个因素，所需时间缩短。',{a:records[0],b:records[i+1],i},['60 s','待观察']));
 }
 default:throw Error('关卡不存在 '+id);
 }
}
