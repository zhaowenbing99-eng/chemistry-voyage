'use strict';
const classroom={teams:[0,0]};
function initLab(l){
 const teacher=state.teacher,chapter=chapters[l.ch-1],id=l.id;
 let version=0,model=experiment(id),values=model.knobs.map(k=>k.value),t=0;
 let frame=0,running=false,rate=1,lastTime=0,question=-1,solved=false,order=[],picked=-1;
 let tries=0,won=false,hint=0,ended=false,feedback='',records=[],seconds=60,clock=null;
 let pickedSlot=-1;
 const view={detail:false,micro:false};
 if(!teacher){state.last=id;save()}
 const starCount=()=>progress[id-1];
 const knobs=()=>model.knobs.map((k,i)=>{
  if(k.options)return `<fieldset class="tokens"><legend>${k.name}${k.permute?' · 依次点两张互换':''}</legend>
  <div>${k.options.map((_,j)=>`<button type="button" data-choose="${i}" data-idx="${j}"></button>`).join('')}</div></fieldset>`;
  return `<div class="knob"><label for="value${i}">${k.name}<output for="value${i}" id="read${i}"></output></label>
  <div class="adjust">${circleButton('dec-'+i,'minus','减小'+k.name)}<input type="range" id="value${i}" aria-label="${k.name}" min="${k.min}" max="${k.max}" step="${k.step}" value="${values[i]}">${circleButton('inc-'+i,'plus','增大'+k.name)}</div></div>`;
 }).join('');
 root.innerHTML=`<header class="mission-head">
 <button class="back" data-go="${teacher?'book':'map'}">${icon('back')} ${teacher?'选课':'地图'}</button>
 <div class="heading"><small>${l.code}　·　${l.source}</small><h1>${l.name}</h1></div>
 <div class="mission-stars" id="missionStars">${teacher?'课堂演示':stars(starCount())}</div>
 ${toolButtons()}</header>
 <main class="work">
 <div class="labcol">
 <section class="panel scene">
 <div class="scene-top"><b>${icon('flask')} ${l.topic}</b><div class="scene-tabs">
 ${model.kind==='precip'?'<button id="micro" aria-pressed="false">看离子</button>':''}<button id="details" aria-pressed="false">分析图</button></div></div>
 <canvas id="scene" role="img" aria-label="${l.topic}动态模型，读数在图下方"></canvas>
 <div id="meters" class="meters"></div>
 <div class="transport">
 <button class="transport-btn" id="toggleRun" aria-label="播放" title="播放或暂停">${icon('play')}</button>
 <button class="transport-btn" id="step" aria-label="前进一帧" title="前进一帧">${icon('step',19)}</button>
 <input aria-label="演示进度" type="range" id="seek" min="0" max="1000" step="1" value="0">
 <span id="elapsed"></span>
 <select id="speed" aria-label="演示播放速度"><option value="0.25">0.25×</option><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select>
 <button class="transport-btn" id="reset" title="回到起点" aria-label="回到起点">${icon('replay',20)}</button></div>
 </section>
 <div class="lab-links"><button data-ch="${l.ch}">${icon('list')} 选关</button>
 <button id="theory">${icon('book')} 知识卡</button><button id="history">${icon('pen',19)} 试验记录 <span id="trialCount">0</span></button>${teacher?'<button id="paper">'+icon('download',18)+' 实验单</button>':''}</div>
 </div>
 <aside class="panel console"><div class="phases" id="phases"></div><div id="mission"></div></aside>
 ${teacher?teacherBar():''}
 </main>`;
 const d=new Stage($('scene'));
 if(['classify','order'].includes(model.kind))d.el.classList.add('pickable');
 const span=()=>2.6;
 function updateMeters(s){
  const el=$('meters');
  if(!el.childElementCount)el.innerHTML=s.metrics.map(([n])=>`<div><small>${n}</small><b></b></div>`).join('');
  s.metrics.forEach(([n,v],i)=>{
   const b=el.children[i].lastElementChild;
   if(b.textContent!==v)b.textContent=v;
  });
 }
 function draw(){
  if(!$('scene')||$('scene')!==d.el)return;
  const s=drawExperiment(d,l,model,t/span(),values,view);
  updateMeters(s);
  $('seek').value=String(Math.round(1000*t/span()));
  $('seek').style.setProperty('--fill',100*t/span()+'%');
  $('elapsed').textContent=Math.round(100*t/span())+'%';
 }
 for(const im of Object.values(textures))if(!im.complete)im.addEventListener('load',draw,{once:true});
 function paintPhases(){
  $('phases').innerHTML=['动手实验',teacher?'预测一':'挑战一',teacher?'预测二':'挑战二'].map((a,i)=>
   `<button data-phase="${i-1}" ${i-1===question?'aria-current="step"':''} ${!teacher&&i>starCount()?'disabled':''}>${!teacher&&i<starCount()?art('gold'):''}${a}</button>`).join('');
  if(!teacher)$('missionStars').innerHTML=stars(starCount());
 }
 function award(n){
  if(teacher)return;
  if(n>starCount()){
   progress[id-1]=n;
   save();burst(n===3);
  }
  paintPhases();
 }
 function showTask(){
  question=-1;pickedSlot=-1;paintPhases();
  $('mission').innerHTML=`<div class="goal"><h2>${icon('flag',22)} ${teacher?'演示任务':'本关任务'}</h2><p>${model.task}</p></div>
  <div class="knobs">${knobs()}</div>
  <div id="feedback" aria-live="polite"></div>
  <div class="run-row"><button class="cta" id="launch"></button><button class="hint" id="hint" aria-label="提示">${icon('bulb',22)} 提示</button></div>
  <div id="hintBox"></div>
  <button id="variant" class="text-btn">${icon('replay',17)} 换一组条件</button>`;
  renderKnobs();showFeedback();showHint();updatePlay();
  model.knobs.forEach((k,i)=>{
   if(k.options){
    document.querySelectorAll('[data-choose="'+i+'"]').forEach(btn=>btn.onclick=()=>chooseValue(i,+btn.dataset.idx));
    return;
   }
   $('value'+i).oninput=e=>setValue(i,+e.target.value);
   for(const [verb,sign] of [['inc',1],['dec',-1]])document.querySelector('[data-act="'+verb+'-'+i+'"]').onclick=()=>setValue(i,values[i]+sign*k.step);
  });
  $('hint').onclick=()=>{hint=hint?0:1;showHint()};
  $('launch').onclick=()=>{if(ended&&won&&!teacher)quiz(0);else toggle()};
  $('variant').onclick=()=>{
   stop();version=(version+1)%3;
   model=experiment(id,version);values=model.knobs.map(k=>k.value);
   t=tries=hint=0;won=ended=false;feedback='';showTask();draw();
  };
 }
 function showHint(){
  if(!$('hintBox'))return;
  $('hint').setAttribute('aria-pressed',String(!!hint));
  $('hintBox').innerHTML=(hint?'<p class="hint-box">'+l.hint+'</p>':'')+
   (teacher||hint||won||tries>=2?'<button class="text-btn solution" id="worked">'+icon('book',18)+' 看解题过程</button>':'');
  if($('worked'))$('worked').onclick=()=>{
   stop();
   modalOpen(`<div class="sheet"><h2 id="dialogTitle">${l.name} · 解题过程</h2><p>${model.task}</p>
    <div class="notes"><strong>${l.formula}</strong><p>${workedExample(id,version,values)}</p><p class="trap">${l.pitfall}</p></div>
    <button class="secondary" data-act="close">${icon('replay',18)} 回去试一试</button></div>`);
  };
 }
 function renderKnobs(){
  model.knobs.forEach((k,i)=>{
   if(k.options){
    document.querySelectorAll('[data-choose="'+i+'"]').forEach((btn,j)=>{
     btn.setAttribute('aria-pressed',String(k.permute?pickedSlot===j:values[i]===j));
     btn.textContent=k.options[k.permute?+values[i][j]:j];
    });
    return;
   }
   $('read'+i).textContent=display(k,values[i]);
   $('value'+i).value=String(values[i]);
   $('value'+i).style.setProperty('--fill',100*(values[i]-k.min)/(k.max-k.min)+'%');
   document.querySelector('[data-act="inc-'+i+'"]').disabled=values[i]>=k.max;
   document.querySelector('[data-act="dec-'+i+'"]').disabled=values[i]<=k.min;
  });
 }
 function chooseValue(i,j){
  if(question!==-1)return;
  const k=model.knobs[i];tone();
  if(k.permute){
   if(pickedSlot===-1){pickedSlot=j;renderKnobs();return}
   const seq=values[i].split('');
   [seq[j],seq[pickedSlot]]=[seq[pickedSlot],seq[j]];
   values[i]=seq.join('');pickedSlot=-1;
  }else values[i]=j;
  restart();renderKnobs();
 }
 $('scene').onclick=e=>{
  if(question!==-1||view.detail||!['classify','order'].includes(model.kind))return;
  const b=d.el.getBoundingClientRect(),scale=Math.min(b.width/800,b.height/420);
  const x=(e.clientX-b.left-b.width/2)/scale+400,y=(e.clientY-b.top-b.height/2)/scale+210;
  if(y>60&&y<399&&x>77&&x<723)chooseValue(0,clamp(Math.round((x-180)/220),0,2));
 };
 function setValue(i,val){
  const k=model.knobs[i];
  values[i]=+clamp(val,k.min,k.max).toFixed(5);
  restart();renderKnobs();
 }
 function updatePlay(){
  $('toggleRun').innerHTML=icon(running?'pause':'play',18);
  $('toggleRun').setAttribute('aria-label',running?'暂停':'播放');
  const launch=$('launch');
  if(launch)launch.innerHTML=running?icon('pause')+'暂停':ended&&won&&!teacher?'去答题 '+icon('arrow'):icon('play')+
   (t>0&&!ended?'继续':ended?'再次试验':teacher?'开始演示':'开始试验');
 }
 function showFeedback(){
  if($('feedback'))$('feedback').innerHTML=feedback?`<div class="feedback ${won?'yes':'no'}">${icon(won?'check':'bulb',22)}<span>${feedback}</span></div>`:'';
 }
 function stop(){running=false;cancelAnimationFrame(frame);updatePlay()}
 function restart(){
  t=0;ended=won=false;feedback='';stop();showFeedback();showHint();draw();
 }
 function finish(){
  if(ended)return;
  t=span();ended=true;tries++;
  const {state:s,ok}=checkTrial(id,version,values);
  won=ok;
  records.unshift({version,values:values.map((v,i)=>display(model.knobs[i],v)),state:s,ok,task:model.task});
  $('trialCount').textContent=String(records.length);
  feedback=(won?(teacher?'达到目标！':'任务成功！'):'')+s.note;
  if(won){
   award(1);tone('star');
  }else{
   tone('miss');
   if(tries>=2&&!teacher){hint=1;showHint()}
  }
  stop();showFeedback();showHint();draw();
 }
 function tick(now){
  if(!running)return;
  const delta=Math.min((now-lastTime)/1000,.08);
  lastTime=now;
  t=Math.min(span(),t+delta*rate);
  if(t>=span())finish();
  else{draw();frame=requestAnimationFrame(tick)}
 }
 function toggle(){
  if(running){stop();return}
  if(ended||t>=span())restart();
  running=true;lastTime=performance.now();tone('fly');updatePlay();frame=requestAnimationFrame(tick);
 }
 function seek(fraction,step=false){
  if(ended&&fraction<1){ended=won=false;feedback='';showFeedback()}
  t=clamp(fraction,0,1)*span();stop();draw();
  if(step&&t>=span()&&!ended)finish();
 }
 $('seek').oninput=e=>seek(+e.target.value/1000);
 $('seek').onchange=()=>{if(t>=span()&&!ended)finish()};
 $('step').onclick=()=>seek(t/span()+1/40,true);
 $('speed').onchange=e=>rate=+e.target.value;
 $('reset').onclick=restart;
 $('toggleRun').onclick=toggle;
 if($('micro'))$('micro').onclick=()=>{
  view.micro=!view.micro;view.detail=false;
  $('details').setAttribute('aria-pressed','false');$('details').textContent='分析图';
  $('micro').setAttribute('aria-pressed',String(view.micro));$('micro').textContent=view.micro?'看烧杯':'看离子';
  draw();
 };
 $('details').onclick=()=>{
  view.detail=!view.detail;
  $('details').setAttribute('aria-pressed',String(view.detail));
  $('details').textContent=view.detail?'回到实验':'分析图';
  draw();
 };
 function quiz(index){
  if(!teacher&&starCount()<index+1)return;
  stop();question=index;solved=false;picked=-1;
  order=[0,1,2];
  for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  paintQuiz();paintPhases();
 }
 function paintQuiz(){
  const q=l.questions[question];
  const right=order.indexOf(0),wrong=picked>=0&&picked!==right;
  const name=teacher?'先预测，再讨论':question?'再拿一颗星':'拿下第二颗星';
  $('mission').innerHTML=`<div class="goal"><h2>${teacher?icon('teacher'):art('gold')} ${name}</h2><p>${q.text}</p></div>
  <div class="choices">${order.map((ix,i)=>`<button class="answer ${solved&&!ix?'correct':picked===i?teacher?'chosen':'incorrect':''}" aria-pressed="${picked===i}" data-choice="${i}" ${solved?'disabled':''}><b>${'ABC'[i]}</b>${q.choices[ix]}${solved&&!ix?icon('check'):''}</button>`).join('')}</div>
  ${!solved&&teacher?'<button class="cta wide" id="reveal">'+icon('eye')+' 揭晓答案</button>':''}
  ${solved||wrong&&!teacher?`<div class="explain ${solved?'yes':'no'}" role="status"><strong>${solved?teacher?'答案 '+ 'ABC'[right]:'答对了！':'再想想，你还能改选。'}</strong><p>${q.why}</p></div>`:''}
  ${solved?`<button class="cta wide" id="advance">${!question?'下一题':teacher?'回到演示':'查看成果'} ${icon('arrow')}</button>`:''}`;
  document.querySelectorAll('[data-choice]').forEach(btn=>btn.onclick=()=>{
   picked=+btn.dataset.choice;
   if(!teacher){
    solved=picked===right;
    const bit=1<<question;
    if(solved){
     state.wrong[id]=(state.wrong[id]||0)&~bit;
     award(question+2);tone('star');
    }else{state.wrong[id]=(state.wrong[id]||0)|bit;tone('miss')}
    save();
   }
   paintQuiz();
   (solved?$('advance'):document.querySelector('[data-choice="'+picked+'"]'))?.focus({preventScroll:true});
  });
  if($('reveal'))$('reveal').onclick=()=>{solved=true;paintQuiz()};
  if($('advance'))$('advance').onclick=()=>{if(!question)quiz(1);else if(teacher)showTask();else summary()};
 }
 function summary(){
  const arcade=l.ch===7||l.ch===4?2:[1,3,5].includes(l.ch)?0:1;
  const next=nextLevel(id%levels.length+1),done=count()===total,mastered=cStars(chapter)===chapter.levels.length*3;
  modalOpen(`<div class="victory">${art(mastered?'isle'+chapter.id:'panda')}
   <div>${stars(3)}</div><h2 id="dialogTitle">${done?'八座岛屿，全部点亮！':mastered?chapter.place+'徽章到手！':l.name+' · 三星通关'}</h2>
   <p>${l.formula}</p>
   <button class="cta" data-go="${done?'flight':'lab-'+next.id}">${done?'挑战元素纪录':'下一关 · '+next.name}${icon('arrow')}</button>
   <div><button class="text-btn" data-go="map">返回地图</button><button class="text-btn" id="repeat">再试一组</button>${!done?'<button class="text-btn" data-game="'+arcade+'">实战 · '+['离子搭档','配平工坊','分子拼装'][arcade]+'</button>':''}</div>
  </div>`,'win');
  tone('win');
  $('repeat').onclick=()=>{modalClose();showTask();$('variant').click()};
 }
 $('phases').onclick=e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  const i=+b.dataset.phase;
  if(i===-1)showTask();else quiz(i);
 };
 $('theory').onclick=()=>{stop();modalOpen(`<div class="sheet"><h2 id="dialogTitle">${l.code}　${l.topic}</h2>${notes(l)}<button class="text-btn" data-guide="${l.ch}">${icon('book')} 查阅本章</button></div>`)};
 $('history').onclick=()=>{stop();trialSheet(l,records,model)};
 function teacherBar(){
  return `<section class="teacher-bar panel"><div class="timing">${icon('clock')}<select id="clockLen" aria-label="讨论时长"><option value="30">30 秒</option><option value="60" selected>1 分钟</option><option value="120">2 分钟</option></select><b id="timer">01:00</b><button id="countdown">开始讨论</button><button id="restartTime" aria-label="重置计时">${icon('replay',17)}</button></div>
  <div class="teams">${[0,1].map(i=>`<span>${i?'蓝':'红'}队 <b id="team${i}">${classroom.teams[i]}</b></span><button data-team="${i}" aria-label="${i?'蓝':'红'}队加分">${icon('plus',16)}</button>`).join('')}<button id="clearScores">清零</button></div></section>`;
 }
 if(teacher){
  $('paper').onclick=()=>{stop();worksheet(l,model,version,values)};
  const refreshTime=()=>{
   $('timer').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
   $('countdown').textContent=clock?'暂停讨论':seconds&&seconds!==+$('clockLen').value?'继续讨论':'开始讨论';
  };
  const resetTime=()=>{clearInterval(clock);clock=null;seconds=+$('clockLen').value;refreshTime()};
  $('clockLen').onchange=resetTime;$('restartTime').onclick=resetTime;
  $('countdown').onclick=()=>{
   if(clock){clearInterval(clock);clock=null}
   else{
    if(!seconds)resetTime();
    const end=Date.now()+seconds*1000;
    clock=setInterval(()=>{
     seconds=Math.max(0,Math.ceil((end-Date.now())/1000));
     if(!seconds){clearInterval(clock);clock=null;tone('win');toast('讨论结束，可以揭晓答案了')}
     refreshTime();
    },250);
   }
   refreshTime();
  };
  document.querySelectorAll('[data-team]').forEach(b=>b.onclick=()=>{
   const i=+b.dataset.team;$('team'+i).textContent=++classroom.teams[i];tone('star');
  });
  $('clearScores').onclick=()=>{classroom.teams=[0,0];$('team0').textContent=$('team1').textContent='0'};
 }
 const pauseOnDialog=new MutationObserver(()=>{if(modal.open)stop()});
 pauseOnDialog.observe(modal,{attributes:true,attributeFilter:['open']});
 const key=e=>{
  if(modal.open||e.target.closest('button,input,select,textarea')||e.repeat)return;
  if(e.code==='Space'){e.preventDefault();toggle()}
  if(e.key==='ArrowRight'){e.preventDefault();seek(t/span()+1/40,true)}
 };
 document.addEventListener('keydown',key);
 cleanup=()=>{cancelAnimationFrame(frame);clearInterval(clock);pauseOnDialog.disconnect();document.removeEventListener('keydown',key)};
 showTask();draw();
}
function trialSheet(l,records,model){
 const rows=records.map((r,i)=>[records.length-i,...r.values,...r.state.metrics.map(x=>x[1]),r.ok?'达成':'再试',r.version+1]);
 const head=['序号',...model.knobs.map(k=>k.name),...(records[0]?.state.metrics||[]).map(x=>x[0]),'结果','条件组'];
 modalOpen(`<div class="sheet"><h2 id="dialogTitle">试验记录 · ${l.name}</h2>
 ${rows.length?`<p>本次关卡内的模拟数据，离开关卡后清空。不同条件组的任务目标可能不同。</p>
 <div class="table-scroll"><table><thead><tr>${head.map(x=>'<th>'+x+'</th>').join('')}</tr></thead>
 <tbody>${rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</tbody></table></div>
 <button class="secondary" id="csv">${icon('download')} 导出 CSV</button>`:'<p>完整跑一次试验，记录就会出现在这里。改变参数再试一次，比较两次的读数。</p>'}</div>`,'record');
 if($('csv'))$('csv').onclick=()=>{
  const data=[head.concat('任务'),...rows.map((row,i)=>row.concat(records[i].task))];
  const text=data.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/csv;charset=utf-8'}));
  a.download='化学奇航-'+l.code+'-'+l.name+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
 };
}

// 题目跟随当前条件组，打印版默认留白，不随课堂答题状态泄露答案。
function worksheet(l,model,version,values){
 const headings=[...model.knobs.map(k=>k.name+(k.unit?' / '+k.unit:'')),...model.calc(0,...values).metrics.map(([n])=>n),'符合预测吗'];
 const abc='ABC';
 const order=l.questions.map((q,i)=>[0,1,2].map(j=>(j+i+l.id+version)%3));
 modalOpen(`<div class="paper-tools"><button class="secondary" id="printPage">${icon('download',18)} 打印实验单</button>
 <label><input type="checkbox" id="withKeys"> 附参考答案</label></div>
 <article class="worksheet">
 <header><b>化学奇航　/　${chapters[l.ch-1].book}　/　${l.code}　/　条件组 ${version+1}</b><span>班级 __________　姓名 __________</span></header>
 <h2 id="dialogTitle">${l.name} · ${l.topic}</h2>
 <h3>一　先预测</h3><p>${model.task}</p>
 <p>${model.knobs.map(k=>k.name+'（'+(k.options?k.options.join('、'):k.min+'～'+k.max+' '+k.unit)+'）').join('　')}</p><p>${model.kind==='classify'?'样品线索　'+model.calc(0,0).visual.seq.map((type,i)=>model.knobs[0].options[i]+'含'+['O₂','H₂O','O₂ 和 N₂'][type]).join('，')+'。':''}写下你的选择及理由，数值请标明单位。</p><div class="ruled"></div>
 <h3>二　动手试验</h3><p>每次改变一个条件。记录三次模拟结果，用文字或数据说明差异。</p>
 <table><thead><tr><th>次</th>${headings.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>
 ${[1,2,3].map(n=>'<tr><td>'+n+'</td>'+'<td></td>'.repeat(headings.length)+'</tr>').join('')}
 </tbody></table>
 <p>哪一次结果最接近目标？用证据说明你的判断。</p><div class="ruled"></div>
 <h3>三　独立练习</h3>
 ${l.questions.map((q,i)=>`<section><b>${i+1}．${q.text}</b>
 <div class="paper-options">${order[i].map((ix,j)=>'<span>'+abc[j]+'．'+q.choices[ix]+'</span>').join('')}</div></section>`).join('')}
 <div class="key" hidden><h3>教师参考</h3>
 <p>${workedExample(l.id,version,values)}</p>
 ${l.questions.map((q,i)=>'<p>'+ (i+1)+'．'+abc[order[i].indexOf(0)]+'　'+q.why+'</p>').join('')}</div>
 <footer>化学奇航　·　${chapters[l.ch-1].title}　　　模拟结果请与真实实验区分。</footer>
 </article>`,'paper');
 $('withKeys').onchange=e=>{modal.querySelector('.key').hidden=!e.target.checked};
 $('printPage').onclick=()=>window.print();
}
