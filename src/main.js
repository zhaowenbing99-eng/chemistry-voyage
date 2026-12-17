'use strict';
function render(){
 cleanup();cleanup=()=>{};modalClose();
 page=location.hash.slice(1)||'map';
 const lessonId=page.startsWith('lab-')?Number(page.slice(4)):0;
 if(!['map','book','flight'].includes(page)&&!levels[lessonId-1])page='map';
 document.body.className=(lessonId&&levels[lessonId-1]?'lab':page)+(state.teacher?' teaching-mode':'');
 if(page==='book'){
  root.innerHTML=header()+bookScreen();
  $('search').value=filterText;
  $('search').oninput=e=>{filterText=e.target.value;if(chapterFilter===9)chapterFilter=0;updateBook()};
  updateBook();
 }else if(page==='map')root.innerHTML=header()+mapScreen();
 else if(page==='flight')initFlight();
 else initLab(levels[lessonId-1]);
 document.title='化学奇航 · '+(page==='map'?'高一化学冒险岛':page==='book'?'知识图鉴':page==='flight'?'元素挑战':levels[lessonId-1].name);
 window.scrollTo(0,0);
}
function go(to){
 if(location.hash!=='#'+to)history.pushState(null,'','#'+to);
 render();
}
function updateTools(){
 const box=document.querySelector('.tools');
 if(box)box.outerHTML=toolButtons();
}
document.addEventListener('fullscreenchange',updateTools);
document.addEventListener('click',async e=>{
 const button=e.target.closest('button');
 if(!button||button.disabled)return;
 const d=button.dataset,act=d.act;
 if(d.go||d.ch||d.level||d.filter||d.guide||act&&act!=='sound')tone();
 if(d.go){if(d.go==='book'){chapterFilter=0;filterText=''}go(d.go)}
 if(d.game!==undefined){activeGame=+d.game;go('flight')}
 if(d.ch)chapterOpen(+d.ch);
 if(d.level)go('lab-'+d.level);
 if(d.guide){chapterFilter=+d.guide;filterText='';go('book')}
 if(d.filter){chapterFilter=+d.filter;filterText='';$('search').value='';updateBook()}
 if(act==='close')modalClose();
 if(act==='log')logOpen();
 if(act==='sound'){state.sound=!state.sound;updateTools();save();tone();toast('音效已'+(state.sound?'开启':'关闭'))}
 if(act==='teacher'){
  state.teacher=!state.teacher;
  chapterFilter=0;filterText='';
  if(page.startsWith('lab-'))render();else go(state.teacher?'book':'map');
  toast(state.teacher?'已进入课堂模式，演示不计入个人进度':'已回到个人冒险');
 }
 if(act==='full'){
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else await document.documentElement.requestFullscreen();
  }catch{toast('此浏览器暂不支持全屏，可使用浏览器菜单进入全屏。')}
 }
});
window.addEventListener('popstate',render);
render();
