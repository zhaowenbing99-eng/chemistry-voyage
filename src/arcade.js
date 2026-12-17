'use strict';
let activeGame=0;
const gameNames=['离子搭档','配平工坊','分子拼装'];
function shuffled(items){
 const copy=[...items];
 for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
 return copy;
}
const ionGoals=[
 ['Ag⁺','Cl⁻','AgCl','氯化银','白色沉淀',1,1],
 ['Ba²⁺','SO₄²⁻','BaSO₄','硫酸钡','白色沉淀',1,1],
 ['Cu²⁺','OH⁻','Cu(OH)₂','氢氧化铜','蓝色沉淀',1,2],
 ['Ca²⁺','CO₃²⁻','CaCO₃','碳酸钙','白色沉淀',1,1],
 ['Fe³⁺','OH⁻','Fe(OH)₃','氢氧化铁','红褐色沉淀',1,3],
 ['Mg²⁺','OH⁻','Mg(OH)₂','氢氧化镁','白色沉淀',1,2],
 ['H⁺','OH⁻','H₂O','水','中和生成水',1,1],
 ['Ag⁺','Br⁻','AgBr','溴化银','浅黄色沉淀',1,1],
 ['Ag⁺','I⁻','AgI','碘化银','黄色沉淀',1,1]
];
// 每条为教学计量模型，核对原子守恒，反应条件随名称单列。
const balances=[
 [['H₂','O₂'],['H₂O'],[2,1,2],'氢气燃烧 · 点燃'],
 [['Mg','O₂'],['MgO'],[2,1,2],'镁燃烧 · 点燃'],
 [['NaHCO₃'],['Na₂CO₃','H₂O','CO₂'],[2,1,1,1],'碳酸氢钠分解 · 受热'],
 [['Fe','O₂'],['Fe₃O₄'],[3,2,1],'铁在氧气中燃烧 · 点燃'],
 [['CH₄','O₂'],['CO₂','H₂O'],[1,2,1,2],'甲烷完全燃烧 · 点燃'],
 [['Fe₂O₃','CO'],['Fe','CO₂'],[1,3,2,3],'铁氧化物的还原 · 高温'],
 [['Al','O₂'],['Al₂O₃'],[4,3,2],'铝的氧化'],
 [['C₂H₄','O₂'],['CO₂','H₂O'],[1,3,2,2],'乙烯完全燃烧 · 点燃'],
 [['Na₂O₂','CO₂'],['Na₂CO₃','O₂'],[2,2,2,1],'供氧模型'],
 [['C₂H₆','O₂'],['CO₂','H₂O'],[2,7,4,6],'乙烷完全燃烧 · 点燃']
];
function atomCounts(f){
 const out={};
 for(const [,name,sub] of f.normalize('NFKC').matchAll(/([A-Z][a-z]?)(\d*)/g))out[name]=(out[name]||0)+Number(sub||1);
 return out;
}
function balanceTable(task,coeff){
 const counts={};
 [...task[0],...task[1]].forEach((f,i)=>{
  for(const [el,n] of Object.entries(atomCounts(f))){
   counts[el]??=[0,0];counts[el][Number(i>=task[0].length)]+=coeff[i]*n;
  }
 });
 return counts;
}
const moleculeColors={C:'#424b65',H:'#f5f6f5',N:'#2379ef',O:'#f34839',Cl:'#10966d'};
const tetra=1/Math.sqrt(3);
const moleculeGoals=[
 {name:'水',formula:'H₂O',atoms:['O','H','H'],xyz:[[0,-.32,0],[-.79,.29,0],[.79,.29,0]],bonds:[[0,1],[0,2]],fact:'水分子呈折线形，两个氢原子分别与氧原子成单键。'},
 {name:'二氧化碳',formula:'CO₂',atoms:['C','O','O'],xyz:[[0,0,0],[-1.16,0,0],[1.16,0,0]],bonds:[[0,1,2],[0,2,2]],fact:'两个碳氧双键沿直线排开，分子呈直线形。'},
 {name:'氨',formula:'NH₃',atoms:['N','H','H','H'],xyz:[[0,-.35,0],[0,.1,.87],[-.76,.1,-.44],[.76,.1,-.44]],bonds:[[0,1],[0,2],[0,3]],fact:'氨分子呈三角锥形，氮原子与三个氢原子形成单键。'},
 {name:'甲烷',formula:'CH₄',atoms:['C','H','H','H','H'],xyz:[[0,0,0],...[[-1,1,1],[1,-1,1],[1,1,-1],[-1,-1,-1]].map(pt=>pt.map(v=>v*tetra))],bonds:[[0,1],[0,2],[0,3],[0,4]],fact:'四个氢原子处在正四面体的顶点，H—C—H 键角约为 109°28′。'},
 {name:'乙烯',formula:'C₂H₄',atoms:['C','C','H','H','H','H'],xyz:[[-.57,0,0],[.57,0,0],[-1.05,-.83,0],[-1.05,.83,0],[1.05,-.83,0],[1.05,.83,0]],bonds:[[0,1,2],[0,2],[0,3],[1,4],[1,5]],fact:'中间是碳碳双键，六个原子都在同一平面上。'},
 {name:'氯化氢',formula:'HCl',atoms:['H','Cl'],xyz:[[-.55,0,0],[.55,0,0]],bonds:[[0,1]],fact:'一个氢原子和一个氯原子共用一对电子。'}
];
function gamePicker(){
 return header()+'<div class="game-picker" role="group" aria-label="切换元素挑战">'+gameNames.map((name,i)=>`<button data-game="${i}" aria-pressed="${i===activeGame}" ${i===activeGame?'disabled':''}>${icon(['flask','list','star'][i],19)}${name}</button>`).join('')+'</div>';
}
function drawMolecule(stage,mol,pieces,angle,focus){
 const d=stage,g=d.ctx;
 d.background();d.panel(66,31,668,360);
 const rad=angle/180*Math.PI,tilt=.37;
 const pts=mol.xyz.map(([x,y,z],i)=>{
  const X=x*Math.cos(rad)-z*Math.sin(rad),Z=x*Math.sin(rad)+z*Math.cos(rad);
  const Y=y*Math.cos(tilt)-Z*Math.sin(tilt),depth=y*Math.sin(tilt)+Z*Math.cos(tilt);
  return {i,x:400+X*144,y:205+Y*139,z:depth,r:pieces[i]==='H'?29:37};
 });
 for(const [a,b,count=1] of mol.bonds){
  const s=pts[a],t=pts[b],theta=Math.atan2(t.y-s.y,t.x-s.x);
  for(let j=0;j<count;j++){
   const w=count===1?0:j?9:-9;
   const dx=-w*Math.sin(theta),dy=w*Math.cos(theta);
   d.line(s.x+dx,s.y+dy,t.x+dx,t.y+dy,'#94b3cc',9);
   d.line(s.x+dx,s.y+dy-2,t.x+dx,t.y+dy-2,'#e8f8ff',3);
  }
 }
 const order=[...pts].sort((a,b)=>a.z-b.z);
 for(const {i,x,y,z,r} of order){
  if(i===focus)d.circle(x,y,r+9,'#ffbf488f',gold,4);
  if(pieces[i])d.bead(x,y,r+z*4,moleculeColors[pieces[i]],pieces[i]);
  else {d.circle(x,y,r+z*4,'#164f75','#a9dff3',3);d.text(i+1,x,y,27)}
 }
 d.text('球棍示意',154,66,20,'#c4eefa');d.text(mol.formula,637,355,26,gold);
 return order.reverse();
}
function initFlight(){
 const mode=activeGame,stageCount=mode===0?6:5;
 const best=()=>mode?state.bests[mode]:state.high;
 let round=0,score=0,miss=0,locked=false,steps=[],task,run=[],selected=[],pieces=[],angle=0,focus=0,handles=[],streak=0;
 const rules=[
  '从离子牌里选出能组成目标产物的两种离子。系统自动补足配比。连续答对会得到额外分数。',
  '调节化学式前的系数，让每种元素左右原子个数相等。用最简正整数比，不能修改化学式里的下标。',
  '观察分子式和骨架，选择空位，再放入原子。注意碳常成四键，氧成两键，氢成一键。转动模型可以看清被挡住的原子。'
 ];
 root.innerHTML=gamePicker()+`<main class="arcade chem-arcade">
  <section class="panel scene"><div class="scene-top"><b>${icon('flask')} ${gameNames[mode]}</b><div class="scene-tabs"><button id="tryAgain">${icon('replay',16)} 重置本题</button></div></div>
   <div id="playField"></div></section>
  <aside class="panel briefing"><div class="board"><div><small>本轮得分</small><b id="points">0</b></div>${art('panda')}<div><small>最高分</small><b id="best">${best()}</b></div></div>
  <div class="brief-body"><div id="turns"></div><h1 id="callout"></h1><p id="advice">${rules[mode]}</p><div id="gameFeedback" role="status"></div>
  <button class="cta wide" id="advanceGame"></button><div class="outcomes" id="outcomes"></div>
  <details class="flight-rules"><summary>得分规则</summary><p>每题 100 分，答错后重试每次少 15 分，最少得 40 分。连续一次答对，每题多得 10 分，最多额外得 40 分。不限时，可以慢慢想。</p></details>
  <button class="text-btn" data-level="${[4,5,36][mode]}">${icon('book',18)} 关联实验</button></div></aside>
 </main>`;
 const field=$('playField'),next=$('advanceGame');
 function start(){
  round=score=streak=0;steps=[];
  run=mode===0?shuffled(ionGoals).slice(0,6):mode===1?
   [balances[0],...shuffled(balances.slice(1,9)).slice(0,3),balances[9]]:
   [moleculeGoals[0],...shuffled(moleculeGoals.slice(1)).slice(0,4)];
  setup();
 }
 function setup(){
  task=run[round];locked=false;miss=0;
  $('tryAgain').disabled=false;$('gameFeedback').innerHTML='';
  $('turns').textContent='第 '+(round+1)+' / '+stageCount+' 关';
  $('points').textContent=score;$('outcomes').innerHTML=steps.map(p=>'<span class="yes">+'+p+'</span>').join('');
  $('callout').textContent=mode===0?'配出'+task[3]:mode===1?task[3]:task.name+' · '+task.formula;
  next.innerHTML=icon('check')+['确认搭档','检验配平','检验分子'][mode];
  reset();
 }
 function reset(){
  if(locked)return;
  $('gameFeedback').innerHTML='';next.disabled=false;
  if(!mode)ionBoard();
  if(mode===1)balanceBoard();
  if(mode===2)moleculeBoard();
 }
 function ionBoard(){
  selected=[];next.disabled=true;
  const options=[0,1].flatMap(j=>{
   const available=[...new Set(ionGoals.map(t=>t[j]))].filter(x=>x!==task[j]);
   return shuffled([task[j],...shuffled(available).slice(0,3)]);
  });
  field.innerHTML=`<div class="ions">
   <div class="ion-target"><span>${task[3]} · ${task[4]}</span><b>${task[2]}</b></div>
   <div class="ion-row">${options.map((v,i)=>`<button data-ion="${i}" class="${i<4?'positive':'negative'}" aria-pressed="false">${v}</button>`).join('')}</div>
   <div class="ion-pair" id="currentPair"></div></div>`;
  function update(){
   field.querySelectorAll('[data-ion]').forEach(b=>b.setAttribute('aria-pressed',String(selected.includes(b.textContent))));
   $('currentPair').textContent=(selected[0]||'阳离子')+'　+　'+(selected[1]||'阴离子');
   next.disabled=!(selected[0]&&selected[1]);
  }
  field.querySelectorAll('[data-ion]').forEach(b=>b.onclick=()=>{
   if(locked)return;selected[+b.dataset.ion<4?0:1]=b.textContent;tone();update();
  });
  update();
 }
 function balanceBoard(){
  const f=[...task[0],...task[1]];
  selected=f.map(()=>1);
  field.innerHTML=`<div class="balance"><div class="reactants">
  ${f.map((item,i)=>`${i?'<b>'+(i===task[0].length?'→':'+')+'</b>':''}<div class="compound">
  <button data-change="1" data-pos="${i}" aria-label="增加 ${item} 系数">${icon('plus',19)}</button>
  <div><strong id="co${i}">1</strong>${item}</div>
  <button data-change="-1" data-pos="${i}" aria-label="减少 ${item} 系数">${icon('minus',19)}</button></div>`).join('')}</div>
  <div id="counts" aria-live="polite"></div></div>`;
  function show(){
   selected.forEach((v,i)=>$('co'+i).textContent=v);
   field.querySelectorAll('[data-change]').forEach(btn=>{const x=selected[+btn.dataset.pos]+Number(btn.dataset.change);btn.disabled=x<1||x>9});
   const rows=balanceTable(task,selected);
   $('counts').innerHTML='<div class="balance-head">反应物<span>原子数</span>生成物</div>'+Object.entries(rows).map(([e,[a,b]])=>
    `<div class="bar-row">${a}<i><em style="width:${100*a/Math.max(a,b)}%"></em></i><b>${e} ${a===b?'✓':'≠'}</b><i><em style="width:${100*b/Math.max(a,b)}%"></em></i>${b}</div>`).join('');
  }
  field.querySelectorAll('[data-change]').forEach(btn=>btn.onclick=()=>{
   if(locked)return;
   selected[+btn.dataset.pos]+=Number(btn.dataset.change);tone();show();
  });
  show();
 }
 function moleculeBoard(){
  pieces=task.atoms.map(()=>null);focus=0;angle=task.name==='甲烷'?24:0;
  field.innerHTML=`<canvas id="molecule" role="img" aria-label="可旋转的分子骨架，也可用下方编号按钮选择位置"></canvas>
   <div class="turn-model"><label for="rotate">旋转模型</label><input type="range" id="rotate" min="-180" max="180" value="${angle}"></div>
   <div class="model-buttons"><b>位置</b>${pieces.map((_,j)=>`<button data-slot="${j}"></button>`).join('')}</div>
   <div class="model-buttons atoms"><b>原子</b>${Object.keys(moleculeColors).map(el=>`<button data-atom="${el}">${el}</button>`).join('')}</div>`;
  const stage=new Stage($('molecule'));
  function paint(){
   handles=drawMolecule(stage,task,pieces,angle,focus);
   field.querySelectorAll('[data-slot]').forEach((b,i)=>{b.textContent=(i+1)+'·'+(pieces[i]||'?');b.setAttribute('aria-pressed',String(focus===i))});
   next.disabled=!locked&&pieces.includes(null);
  }
  $('rotate').oninput=e=>{angle=+e.target.value;paint()};
  $('molecule').onclick=e=>{
   if(locked)return;
   const b=stage.el.getBoundingClientRect(),scale=Math.min(b.width/800,b.height/420);
   const x=(e.clientX-b.left-b.width/2)/scale+400,y=(e.clientY-b.top-b.height/2)/scale+210;
   const near=handles.find(h=>Math.hypot(x-h.x,y-h.y)<44);if(near){focus=near.i;paint()}
  };
  field.querySelectorAll('[data-slot]').forEach(btn=>btn.onclick=()=>{if(!locked){focus=+btn.dataset.slot;paint()}});
  field.querySelectorAll('[data-atom]').forEach(btn=>btn.onclick=()=>{
   if(locked)return;
   pieces[focus]=btn.dataset.atom;tone();const empty=pieces.indexOf(null);
   if(empty>=0)focus=empty;
   paint();
  });
  paint();
 }
 function grade(){
  if(!mode){
   const [a,b,solid,,desc,x,y]=task;
   const ok=selected[0]===a&&selected[1]===b;
   const eq=(x>1?x:'')+a+' + '+(y>1?y:'')+b+' → '+solid+(solid==='H₂O'?'':'↓');
   return [ok,ok?eq+'。'+desc+'。':selected[0]!==a?'先检查阳离子，目标中需要哪种正离子？':'阳离子匹配了，继续看阴离子的组成。'];
  }
  if(mode===1){
   const rows=balanceTable(task,selected);
   const bad=Object.keys(rows).find(e=>rows[e][0]!==rows[e][1]);
   if(bad)return [false,bad+' 的原子数左侧为 '+rows[bad][0]+'，右侧为 '+rows[bad][1]+'。试着改变相关物质的系数。'];
   if(selected.join()!=task[2].join())return [false,'原子数相等了！再把系数约成最简整数比。'];
   return [true,'两侧每一种原子数都相等，化学计量数之比为 '+selected.join('∶')+'。'];
  }
  // 允许同等位置互换。HCl 分子的两端完全等价。
  const ok=task.name==='氯化氢'?pieces.slice().sort().join()==='Cl,H':pieces.every((e,i)=>e===task.atoms[i]);
  const badAtom=pieces.findIndex((e,i)=>e!==task.atoms[i]);
  return [ok,ok?task.fact:task.name==='氯化氢'?'两个位置要分别放入氢和氯。':'检查第 '+(badAtom+1)+' 个位置。线条数提示了这个位置需要的成键数。'];
 }
 next.onclick=()=>{
  if(locked){if(round===stageCount-1)start();else{round++;setup()}return}
  const [ok,msg]=grade();
  $('gameFeedback').innerHTML='<p class="feedback '+(ok?'yes':'no')+'">'+msg+'</p>';
  if(!ok){miss++;streak=0;tone('miss');return}
  const points=Math.max(40,100-15*miss)+(miss?0:10*Math.min(streak,4));
  if(!miss)streak++;
  score+=points;steps.push(points);locked=true;
  $('points').textContent=score;$('tryAgain').disabled=true;
  field.querySelectorAll('button').forEach(b=>b.disabled=true);
  $('outcomes').innerHTML=steps.map(p=>'<span class="yes">+'+p+'</span>').join('');
  const last=round===stageCount-1;
  if(last)$('callout').textContent='全程完成 · '+score+' 分';
  if(!state.teacher&&score>best()){
   if(!mode)state.high=score;else state.bests[mode]=score;
   $('best').textContent=score;save();
  }
  tone(last?'win':'star');burst(last);
  next.innerHTML=(last?'再玩一轮':'下一题')+icon('arrow');
 };
 $('tryAgain').onclick=reset;
 start();
}
