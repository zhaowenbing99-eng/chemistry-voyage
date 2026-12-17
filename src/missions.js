'use strict';
function experiment(id,version=0){
 const k=version%3,pick=(...items)=>items[k],c=slider,m=choose,quantity=numberGoal;
 if(id>=32&&id!==39)return organic(id,version);
 if(id>=16&&![25,39].includes(id))return elements(id,version);
 switch(id){
 case 1:{
  const names=['蓝晶瓶','绿晶瓶','金晶瓶'],types=['单质','化合物','混合物'];
  const samples=[['O₂','单质','每个粒子都是氧分子，只有氧元素。'],['H₂O','化合物','所有粒子都是水分子，每个分子含氢、氧两种元素。'],['O₂ + N₂','混合物','瓶中同时有氧分子和氮分子，这是两种物质。']];
  const seq=pick([1,2,0],[2,0,1],[0,1,2]),goal=pick(0,2,1),answer=seq.indexOf(goal);
  return model('classify',`送一瓶「${types[goal]}」到晶露港。观察三瓶里的微粒，选中正确样品。相同颜色的球代表同种元素，连在一起的是一个分子。`,
   [m('领取样品',names,(answer+1)%3)],names[answer]+'装的是 '+samples[goal][0]+'。'+samples[goal][2],i=>{
    const [formula,type,note]=samples[seq[i]];
    return outcome(seq[i]===goal,[['样品',names[i]],['组成',formula],['类别',type]],note,{seq,i,names,type,formula},[names[i],'待鉴别']);
   });
 }
 case 2:{
  const sizes=[.4,40,3600],types=['溶液','胶体','浊液'],light=['无明显光路','明亮光路','浑浊遮光'];
  const goal=pick(1,2,0);
  return model('light',`让侧面的探测器记录到「${light[goal]}」。调节分散质粒径，在三种理想分散系中找出对应的样品。`,
   [m('粒子直径',sizes.map(x=>x+' nm'),(goal+2)%3)],`选择 ${sizes[goal]} nm，属于${types[goal]}。本模型用明显的侧向光路识别胶体，大颗粒浊液则会遮挡光束。`,i=>
    outcome(i===goal,[['粒径',sizes[i]+' nm'],['类别',types[i]],['侧面观察',light[i]]],['粒子很小，侧面难以观察到光路。','胶体散射入射光，侧面出现一条亮带。','大颗粒使样品浑浊，光束难以穿透。'][i],{i},[sizes[i]+' nm','待鉴别']));
 }
 case 3:{
  const [name,a,b,na,nb]=pick(['CaCl₂','Ca²⁺','Cl⁻',1,2],['Na₂SO₄','Na⁺','SO₄²⁻',2,1],['AlCl₃','Al³⁺','Cl⁻',1,3]);
  return ratio(`让一份 ${name} 在水中完全电离。调好每个化学式单位对应的两种离子数，保证原子守恒、电荷守恒。`,'净电荷',[[a,nb],[b,-na]],[na,nb],`${name} 对应 ${na} 个 ${a} 和 ${nb} 个 ${b}。正负电荷总量都为 ${na*nb} 个单位。`);
 }
 case 4:case 25:{
  const [start,anion,desc,solid,ions,colors]=id===4?
    pick(['Ag⁺','Cl⁻','白色','AgCl',['Cl⁻','NO₃⁻','F⁻'],'white'],['Cu²⁺','OH⁻','蓝色','Cu(OH)₂',['NO₃⁻','OH⁻','Cl⁻'],'blue'],['Ba²⁺','SO₄²⁻','白色','BaSO₄',['Cl⁻','NO₃⁻','SO₄²⁻'],'white']):
    pick(['Mg²⁺','OH⁻','白色','Mg(OH)₂',['NO₃⁻','OH⁻','Cl⁻'],'white'],['Ca²⁺','CO₃²⁻','白色','CaCO₃',['CO₃²⁻','NO₃⁻','Cl⁻'],'white'],['SO₄²⁻','Ba²⁺','白色','BaSO₄',['Na⁺','K⁺','Ba²⁺'],'white']);
  const coeff=anion==='OH⁻'?2:1;
  return model('precip',`${id===4?'反应瓶中含有':'模拟盐水中待除的杂质为'} ${start}。选择可以生成${desc}沉淀的离子，并调到每 1 份 ${start} 恰好反应的用量。只考虑指定离子。`,
   [m('加入的离子',ions,0),c('每份配比','份',1,4,1,3)],`${start} + ${coeff===2?'2':''}${anion} → ${solid}↓。离子数之比为 1∶${coeff}，沉淀可与溶液分离。`,(i,n)=>{
    const reacts=ions[i]===anion,ok=reacts&&n===coeff;
    const a=4,b=4*n,made=reacts?Math.min(a,b/coeff):0;
    const note=!reacts?'这两种离子在本模型中可以共存，换一种搭档。':ok?'生成 '+solid+'，没有剩余的目标离子。':n>coeff?'沉淀已形成，但加入的离子有剩余。':'沉淀已形成，原来的离子还没反应完。';
    return outcome(ok,[['初始离子',start+' × 4'],['形成沉淀',made?solid+' '+made+' 份':'无'],['原离子剩余',a-made+' 份']],note,{a,b,start,other:ions[i],coeff,made,solid,colors},[start+' × 4','待观察']);
   });
 }
 case 5:{
  const [a,b,x,y]=pick(['Al','Cu²⁺',3,2],['Zn','Ag⁺',2,1],['Fe²⁺','Ag⁺',1,1]);
  return ratio(`电子桥两边必须平衡。${a} 每个失 ${x} 个电子，${b} 每个得 ${y} 个。找出反应粒子数的最简正整数比。`,'失去 − 得到',[[a,x],[b,-y]],[y,x],`最小公倍数是 ${x*y}。要有 ${y} 个 ${a} 供电子、${x} 个 ${b} 接收，转移 ${x*y} 个电子。`,'electron');
 }
 case 6:{
  const target=pick(2,1,3);
  return quantity({kind:'oxygen',task:`虚拟供氧站有充足的 CO₂。调节 Na₂O₂ 的物质的量，使模型恰好释放 ${target} mol O₂。`,knobs:[c('Na₂O₂','mol',1,8,1,3)],label:'氧气',target,u:'mol',calculate:x=>x/2,
   solution:`2Na₂O₂ + 2CO₂ → 2Na₂CO₃ + O₂。生成 ${target} mol 氧气要消耗 ${2*target} mol Na₂O₂，同时消耗 ${2*target} mol CO₂。`,
   detail:(r,x)=>({metrics:[['消耗 CO₂',x+' mol'],['Na₂CO₃',x+' mol'],['供氧量',unit(r,'mol')]],visual:{x},live:['待反应','待反应']})});
 }
 case 7:{
  const a=pick(2,1,3),b=pick(1,2,2),target=2*a+b;
  return quantity({kind:'gas',task:`离子池含 ${a} 份 CO₃²⁻ 和 ${b} 份 HCO₃⁻。调入恰好足量的 H⁺，让它们全部转化成 CO₂ 和水。按充分混合的分步模型计算。`,
   knobs:[c('H⁺','份',0,10,1,2)],label:'氢离子数',target,u:'份',calculate:x=>x,
   solution:`先用 ${a} 份 H⁺ 把所有 CO₃²⁻ 变成 HCO₃⁻。再用 ${a+b} 份 H⁺ 放出 ${a+b} 份 CO₂。合计 ${target} 份 H⁺。`,
   detail:(r,x)=>{const gas=clamp(x-a,0,a+b);return {metrics:[['碳酸根余量',Math.max(0,a-x)+' 份'],['产生 CO₂',gas+' 份'],['H⁺ 余量',Math.max(0,x-target)+' 份']],visual:{a,b,x,gas},live:['待反应','待反应']}}});
 }
 case 8:{
  const sample=pick('含 Cl⁻，无 CO₃²⁻','只含 CO₃²⁻，无 Cl⁻','同时含两种离子');
  return model('chloride',`档案样本${sample}。先排除可能的碳酸根干扰且不引入 Cl⁻，再用银离子检测。选预处理方式，预测最后的现象。`,
   [m('模拟预处理',['加水','稀硝酸','盐酸']),m('加入银离子后',['白色沉淀','无沉淀'])],
   `选稀硝酸排除碳酸根，且不引入新的氯离子。${k===1?'本样品不含 Cl⁻，所以没有沉淀。':'样品含 Cl⁻，有 AgCl 白色沉淀。'}`,(i,j)=>{
    const chloride=k!==1||i===2,carbonate=i===0&&k!==0;
    const look=carbonate?'有干扰':chloride?'白色沉淀':'无沉淀';
    return outcome(i===1&&j===(k===1?1:0),[['预处理',['加水','稀硝酸','盐酸'][i]],['银离子检验',look],['证据',i===1?'有效':'需排查']],i===2?'盐酸引入了氯离子，会干扰判断。':!i?'加水不能排除可能存在的碳酸根。':look===['白色沉淀','无沉淀'][j]?'排除了干扰，预测与结果一致。':'处理方式正确，再看看样品里有没有 Cl⁻。',{sample,chloride,carbonate,look,i},[null,'待检验']);
   });
 }
 case 9:{
  const [species,M,target]=pick(['H₂O',18,2],['CO₂',44,.5],['O₂',32,1.5]);
  return quantity({kind:'scale',task:`摩尔货栈要装入 ${target} mol ${species}。摩尔质量是 ${M} g/mol。调节天平上的样品质量。`,knobs:[c('样品质量','g',2,64,2,16)],target,u:'mol',label:'物质的量',calculate:x=>x/M,
   solution:`由 m = nM，称取 ${target} × ${M} = ${target*M} g。它包含约 ${fmt(target*6.02)}×10²³ 个 ${species} 分子。`,detail:(r,x)=>({metrics:[['质量',x+' g'],['摩尔质量',M+' g/mol'],['物质的量',unit(r,'mol')]],visual:{x,species,M}})});
 }
 case 10:{
  const target=pick(33.6,11.2,44.8);
  return quantity({kind:'volume',task:`标准状况下，理想气体舱容积要达到 ${target} L。调整气体物质的量，取 Vₘ = 22.4 L/mol。`,knobs:[c('气体物质的量','mol',.25,2.5,.25,1)],target,u:'L',label:'体积',calculate:x=>x*22.4,
   solution:`n = V/Vₘ = ${target} ÷ 22.4 = ${fmt(target/22.4)} mol。此处温度和压强保持不变。`,detail:(r,x)=>({metrics:[['物质的量',x+' mol'],['温度','0 ℃'],['体积',unit(r,'L')]],visual:{x}})});
 }
 case 11:{
  const vol=pick(250,500,100),target=pick(.4,.2,2);
  return quantity({kind:'flask',task:`要配 ${vol} mL、${target} mol/L 的 NaCl 溶液，M = 58.5 g/mol。调节称取质量和最终溶液体积，两个条件都要满足。`,knobs:[c('NaCl 质量','g',.585,14.625,.585,2.925),m('定容体积',['100 mL','250 mL','500 mL'],1)],target,u:'mol/L',label:'浓度',calculate:(x,i)=>x/58.5*1000/[100,250,500][i],
   solution:`目标体积 ${vol/1000} L。n = cV = ${fmt(vol*target/1000)} mol，需要质量 ${fmt(vol*target*58.5/1000)} g。模拟定容到 ${vol} mL，体积包括溶质和溶剂。`,
   detail:(r,x,i)=>{const V=[100,250,500][i];return {metrics:[['溶质',unit(x/58.5,'mol')],['体积',V+' mL'],['浓度',unit(r,'mol/L')]],visual:{V,x},pass:V===vol&&Math.abs(r-target)<1e-6,fail:V!==vol?'先把容量瓶规格调整到 '+vol+' mL。':''}}});
 }
 case 12:{
  const n=pick(4,6,8);
  return quantity({kind:'iron',task:`反应舱内有 ${n} 份 Fe³⁺。加入恰好的 Fe，全部变成 Fe²⁺，不要剩下铁粉。`,knobs:[c('铁原子','份',0,6,1,1)],target:n/2,u:'份',label:'铁粉用量',calculate:x=>x,
   solution:`Fe + 2Fe³⁺ → 3Fe²⁺。消耗 ${n/2} 份 Fe 可将 ${n} 份 Fe³⁺ 全部转化，最终有 ${1.5*n} 份 Fe²⁺。`,
   detail:(r,x)=>{const used=Math.min(x,n/2);return {metrics:[['剩余 Fe³⁺',n-used*2+' 份'],['剩余 Fe',x-used+' 份'],['生成 Fe²⁺',3*used+' 份']],visual:{x,n,used},live:[n+' 份',x+' 份']}}});
 }
 case 13:case 39:{
  const alloy=id===13,total=pick(200,100,250),target=pick(8,15,4);
  const label=alloy?'铜':'组分 A';
  return quantity({kind:'mass',task:`${alloy?'合金工坊':'产品标签'}要求总质量为 ${total} g，${label}占 ${target}%。系统会自动补足其余组分。选择${label}的质量。`,knobs:[c(label+' 的质量','g',0,40,1,5)],target,label:'质量分数',u:'%',calculate:x=>x/total*100,
   solution:`组分质量 = 总质量 × 质量分数，即 ${total} × ${target}% = ${total*target/100} g。其余组分合计 ${total-total*target/100} g。`,
   detail:(r,x)=>({metrics:[[label,x+' g'],['其余组分',total-x+' g'],['质量分数',unit(r,'%')]],visual:{x,total,label,alloy}})});
 }
 case 14:{
  const n=pick(2,3,1);
  return quantity({kind:'alumina',task:`只考虑氧化膜。让 ${n} 份 Al₂O₃ 与 H⁺ 恰好反应，取走整个氧化层并避免 H⁺ 剩余。`,knobs:[c('H⁺','份',0,20,1,5)],target:6*n,label:'氢离子数',u:'份',calculate:x=>x,
   solution:`Al₂O₃ + 6H⁺ → 2Al³⁺ + 3H₂O。每份 Al₂O₃ 需要 6 份 H⁺，共 ${6*n} 份，将生成 ${2*n} 份 Al³⁺。`,
   detail:(r,x)=>{const used=Math.min(x,6*n);return {metrics:[['剩余氧化膜',unit(n-used/6,'份')],['Al³⁺',unit(used/3,'份')],['H⁺ 剩余',x-used+' 份']],visual:{n,x,used},live:[n+' 份','0 份']}}});
 }
 case 15:{
  const tests=[['Fe³⁺ + SCN⁻','溶液变红','红色来自显色反应，未生成固体。','红色溶液','red'],['Fe³⁺ + OH⁻','红褐色沉淀','生成了红褐色 Fe(OH)₃。','Fe(OH)₃','rust'],['Fe²⁺ + OH⁻','浅色沉淀转深','初生的 Fe(OH)₂ 逐渐被氧化。','Fe(OH)₂','fade']];
  return observed('从模拟反应中选出能观察到「'+tests[k][1]+'」的那一组。注意区分沉淀与溶液显色。',tests,k,tests[k][0]+' 的现象符合。'+tests[k][2],'test','离子组合');
 }
 default:throw Error('关卡不存在 '+id);
 }
}
