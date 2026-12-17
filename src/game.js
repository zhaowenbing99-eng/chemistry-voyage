'use strict';
const $=id=>document.getElementById(id);
const root=$('root'), modal=$('modal'), total=levels.length*3;
const saveKey='huaxue.qihang.1';
let saved={}, volatile=false;
try{ saved=JSON.parse(localStorage.getItem(saveKey))||{} }catch{volatile=true}
const progress=Array.from({length:levels.length},(_,i)=>[1,2,3].includes(saved.stars?.[i])?saved.stars[i]:0);
const state={sound:saved.sound!==false,teacher:false,high:saved.high||0,bests:saved.bests||[0,0,0],wrong:saved.wrong||{},last:saved.last||1};
let page='map', chapterFilter=0, filterText='', cleanup=()=>{}, dialogCleanup=()=>{}, timerToast, audioCtx;
function save(){
 try{localStorage.setItem(saveKey,JSON.stringify({stars:progress,sound:state.sound,wrong:state.wrong,high:state.high,bests:state.bests,last:state.last}))}
 catch{volatile=true; toast('浏览器限制储存，本次进度只保留到关闭页面。')}
}
const count=()=>progress.reduce((s,n)=>s+n,0);
const cStars=c=>c.levels.reduce((s,l)=>s+progress[l.id-1],0);
function nextLevel(start=state.last) {
 const n=Math.min(levels.length,Math.max(1,Number(start)||1))-1;
 return [...levels.slice(n),...levels.slice(0,n)].find(l=>progress[l.id-1]<3)||levels[0];
}
function toast(t){
 clearTimeout(timerToast); $('announce').textContent=t;
 timerToast=setTimeout(()=>$('announce').textContent='',3000);
}
function tone(kind='tap'){
 if(!state.sound||!window.AudioContext)return;
 try{
  audioCtx??=new AudioContext();
  if(audioCtx.state==='suspended')audioCtx.resume();
  const notes={tap:[660],win:[523,659,784,1047],star:[784,1047],miss:[392,330],fly:[440,659]}[kind];
  notes.forEach((f,i)=>{
   const osc=audioCtx.createOscillator(), gain=audioCtx.createGain(), start=audioCtx.currentTime+i*.105;
   osc.type='sine';osc.frequency.value=f;osc.connect(gain);gain.connect(audioCtx.destination);
   gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.073,start+.014);
   gain.gain.exponentialRampToValueAtTime(.0001,start+(kind==='tap'?.07:.38));osc.start(start);osc.stop(start+.42);
  });
 }catch{/* 无音频设备时仍可玩 */}
}
function burst(big=false){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 for(let i=0;i<(big?42:15);i++){
  const el=document.createElement('b');
  const angle=Math.random()*Math.PI*2, dist=(big?470:220)*(.4+Math.random());
  el.innerHTML=i%4===0?art('gold'):'';
  el.style.cssText='--x:'+Math.cos(angle)*dist+'px;--y:'+Math.sin(angle)*dist+'px;--r:'+(Math.random()*500)+'deg;background:'+['transparent','#ffbb17','#4be3d5','#ff7261','#fff4b4'][i%4===0?0:1+i%4];
  $('fx').append(el);setTimeout(()=>el.remove(),1300);
 }
}
function modalOpen(body,cls=''){
 dialogCleanup();dialogCleanup=()=>{};
 modal.className=cls;
 modal.innerHTML='<button class="round close" aria-label="关闭" data-act="close">'+icon('close')+'</button>'+body;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function modalClose(){if(modal.open)modal.close();dialogCleanup();dialogCleanup=()=>{}}
modal.addEventListener('cancel',()=>{dialogCleanup();dialogCleanup=()=>{}});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modalClose()}});
function circleButton(act,ic,title,cls=''){
 return '<button class="round '+cls+'" data-act="'+act+'" title="'+title+'" aria-label="'+title+'">'+icon(ic)+'</button>';
}
function toolButtons(){
 return '<div class="tools"><button class="teacher '+(state.teacher?'teaching':'')+'" data-act="teacher">'+icon('teacher')+'<span>'+(state.teacher?'退出课堂':'课堂模式')+'</span></button>'+
 circleButton('sound',state.sound?'volume':'mute',state.sound?'关闭音效':'开启音效','sound')+
 circleButton('full',document.fullscreenElement?'shrink':'full',document.fullscreenElement?'退出全屏':'全屏','fullscreen')+'</div>';
}
function header(){
 return `<header class="top"><button class="brand" data-go="map" aria-label="化学奇航，返回冒险地图">
 ${art('compass')}<span>化学<em>奇航</em></span></button>
 <nav aria-label="导航">${[['map','map','冒险地图'],['book','book','知识图鉴'],['flight','flask','元素挑战']].map(([k,i,s])=>`<button data-go="${k}" ${page===k?'aria-current="page"':''}>${icon(i)}${s}</button>`).join('')}</nav>
 ${toolButtons()}</header>`;
}
function mapScreen(){
 const l=nextLevel(), n=count();
 const positions=[[13,31],[36,23],[60,32],[84,23],[87,72],[63,80],[39,71],[16,79]];
 const mobile=[[23,13],[75,10],[76,36],[24,39],[23,62],[75,60],[75,86],[23,88]];
 const fields=chapters.map((c,i)=>{
  const cur=l.ch===c.id&&n<total&&!state.teacher;
  const completed=cStars(c)===c.levels.length*3;
  const pct=cStars(c);
  return `<button class="isle ${cur?'current':''} ${completed?'complete':''}" data-ch="${c.id}"
  style="--x:${positions[i][0]}%;--y:${positions[i][1]}%;--mx:${mobile[i][0]}%;--my:${mobile[i][1]}%;--d:-${i*1.7}s" aria-label="${c.id} ${c.short}${pct&&!state.teacher?' '+pct+' / '+c.levels.length*3:''}，第${c.id}章 ${c.title}，${c.place}">
   <span class="island">${art('isle'+c.id)}${cur?'<b class="pin">'+icon('play',18)+'</b>':''}</span>
   <span class="ribbon"><b>${c.id}</b>${c.short}${completed?icon('check',17):''}</span>
   ${pct&&!state.teacher?'<small class="isle-count">'+art('gold')+pct+' / '+c.levels.length*3+'</small>':''}</button>`;
 }).join('');
 const line='M13 32 C18 15 27 35 36 23 S53 24 60 34 S73 41 84 23 C96 15 100 62 87 73 C79 82 70 64 63 83 S46 85 39 71 S26 85 16 82';
 const mline='M23 13 Q45 22 75 10 C99 5 98 35 76 36 S52 29 24 39 C1 47 4 62 23 62 S48 69 75 60 C98 56 100 84 75 86 S50 80 23 88';
 return `<section class="world"><h1 class="sr">高一化学冒险地图</h1><div class="atlas">
  <svg class="route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
  <path class="large" d="${line}"/><path class="small" d="${mline}"/></svg>
  ${fields}
  ${art('plane','traveller')}
 </div></section>
 <div class="dock">
 <div class="invite">${art('panda','captain')}<div class="intro">
   <button class="mobile-log" data-act="log" aria-label="航行记录 ${n} / ${total}">${art('gold')}${n} / ${total} ${icon('next',13)}</button><small>${state.teacher?'课堂演示 · 自由选课':n===total?'全星达成 · 航线已点亮':(n?'继续探索':'当前任务')+'　'+l.code}</small>
   <b>${state.teacher?'选择一座岛，开始上课':n===total?'再来一场元素挑战吧！':l.name}</b>
 </div>
 <button class="cta start" ${state.teacher?'data-go="book"':n===total?'data-go="flight"':'data-level="'+l.id+'"'}>${state.teacher?'选课':n===total?'去挑战':n?'继续冒险':'开始冒险'}${icon('play',20)}</button></div>
 <button class="log" data-act="log" aria-label="航行记录 ${n} / ${total}">${art('gold')}<span><b>${n} <small>/ ${total}</small></b><i><i style="width:${100*n/total}%"></i></i></span>${icon('trophy',24)}</button>
 </div>`;
}
function chapterOpen(ch){
 const c=chapters[ch-1];
 modalOpen(`<div class="isle-hero">${art('isle'+ch)}<div><small>${c.book} · 第 ${ch} 章</small><h2 id="dialogTitle">${c.title}</h2><span>${c.place}　·　${c.levels.length} 关</span></div></div>
 <div class="chapter-list">${c.levels.map(l=>levelRow(l)).join('')}</div>
 <button class="text-btn" data-guide="${ch}">${icon('book',18)} 本章知识图鉴 ${icon('next',15)}</button>`,'chapter');
}
function levelRow(l){
 return `<button class="level-row" data-level="${l.id}"><span class="code">${l.code}</span><span class="grow"><b>${l.name}</b><small>${l.source} · ${l.topic}</small></span>
 ${state.teacher?icon('teacher'):stars(progress[l.id-1])}${icon('next',17)}</button>`;
}
function logOpen(){
 const n=count(),missed=levels.filter(l=>state.wrong[l.id]);
 modalOpen(`<div class="sheet"><h2 id="dialogTitle">${icon('trophy',29)} 航行记录</h2>
 <div class="summary"><span><b>${n} / ${total}</b>收集星星</span><span><b>${progress.filter(v=>v===3).length} / 40</b>三星通关</span><span><b>${state.high}</b>离子最高分</span></div>
 <p class="fine">配平最高分　${state.bests[1]}　·　分子最高分　${state.bests[2]}</p>
 <h3>岛屿徽章</h3><p>每关完成实验可得一颗星，答对两题再得两颗。集齐一章的星星，点亮对应的岛屿徽章。</p>
 <div class="badges">${chapters.map(c=>`<button data-ch="${c.id}" class="${cStars(c)===c.levels.length*3?'lit':''}">${art('isle'+c.id)}<b>${c.place}</b><small>${cStars(c)} / ${c.levels.length*3}</small></button>`).join('')}</div>
 <h3>待复习 · ${missed.length} 关</h3>${missed.map(levelRow).join('')||'<p>答错的知识题会记在这里。重新答对对应题目后，它会自动移出。</p>'}
 <p class="fine">${volatile?'浏览器限制储存，进度只在本次打开时有效。':'进度自动保存在当前浏览器。课堂演示不会改动个人进度。'}</p></div>`);
}
function notes(l){
 return `<div class="notes"><strong>${l.formula}</strong><p>${l.idea}</p><p class="trap"><b>易错提醒　</b>${l.pitfall}</p></div>`;
}
function bookScreen(){
 return `<main class="library pane"><div class="library-head"><div><h1>${state.teacher?'课堂选课':'知识图鉴'}</h1><p>${state.teacher?'选择关卡投屏演示，或展开知识点备课。':'人教版 · 高一化学　必修第一、二册　/　40 关'}</p></div>
 <label class="search">${icon('search')}<input type="search" autocomplete="off" placeholder="搜索知识点、公式或关卡" id="search" aria-label="搜索知识点、公式或关卡"></label></div>
 <div class="book-body"><div class="book-nav"><button data-filter="0">全部章节</button>
 ${chapters.map(c=>`<button data-filter="${c.id}">${c.id}　${c.short}</button>`).join('')}
 <button data-filter="9">${icon('flask',17)} 化学工具箱</button></div><div id="results"></div></div></main>`;
}
function updateBook(){
 document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.filter===chapterFilter));
 const word=searchTerm(filterText);
 const list=levels.filter(l=>(!chapterFilter||l.ch===chapterFilter)&&searchTerm([l.name,l.topic,l.formula,l.idea,l.pitfall,l.code,l.source,chapters[l.ch-1].title].join(' ')).includes(word));
 $('results').innerHTML=chapterFilter===9?research():list.map(l=>`<article class="entry"><details><summary><span class="code">${l.code}</span><span>${l.topic}</span><em>${l.source}</em>${icon('next',17)}</summary>${notes(l)}</details><button class="jump" data-level="${l.id}">${icon(state.teacher?'teacher':'play',16)} ${state.teacher?'演示':'去闯关'}</button></article>`).join('')||'<p class="none">这个章节没有匹配项。试试全部章节，或换个关键词。</p>';
}
