'use strict';
// 所有场景使用 800 × 420 的逻辑坐标，按屏幕像素密度绘制。
class Stage {
 constructor(canvas){
  this.el=canvas;
  canvas.width=1600;canvas.height=840;
  this.ctx=canvas.getContext('2d');
  this.ctx.scale(2,2);
 }
 rect(x,y,w,h,fill,r=0){
  const g=this.ctx;g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();
 }
 line(x1,y1,x2,y2,color='#fff',width=3,dash=[]){
  const g=this.ctx;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.lineWidth=width;g.strokeStyle=color;
  g.setLineDash(dash);g.stroke();g.setLineDash([]);
 }
 circle(x,y,r,fill,stroke='',w=2){
  const g=this.ctx;g.beginPath();g.arc(x,y,r,0,tau);
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
 }
 arrow(x,y,dx,dy,color='#ffcf30',width=5){
  if(Math.hypot(dx,dy)<.1)return;
  const g=this.ctx,length=Math.hypot(dx,dy),tip=Math.min(16,length*.4);
  g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx));g.lineCap='round';
  this.line(0,0,length-tip*.6,0,color,width);
  g.beginPath();g.moveTo(length,0);g.lineTo(length-tip,-tip*.55);g.lineTo(length-tip,tip*.55);g.closePath();g.fillStyle=color;g.fill();g.restore();
 }
 text(txt,x,y,size=22,color='#fff',align='center'){
  const g=this.ctx;g.font='bold '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';g.fillText(txt,x,y);
 }
 tag(label,x,y,fill='#103e66eb',size=21,color='white'){
  const g=this.ctx;g.font='bold '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
  const w=g.measureText(label).width+30,h=size+17;
  x=clamp(x,w/2+8,792-w/2);
  this.rect(x-w/2,y-h/2,w,h,fill,h/2);this.text(label,x,y+1,size,color);
 }
 sprite(name,x,y,w,angle=0,alpha=1,mirror=false){
  const img=textures[atlas(name)],g=this.ctx;
  const [sx,sy,sw,sh]=cells[name];
  if(!img.naturalWidth)return;
  const height=w*sh/sw;
  g.save();g.translate(x,y);g.rotate(angle);if(mirror)g.scale(-1,1);
  g.globalAlpha=alpha;g.drawImage(img,sx,sy,sw,sh,-w/2,-height/2,w,height);g.restore();
 }
 background(){
  this.rect(0,0,800,420,'#47bbee');
  if(textures.lab.naturalWidth)this.ctx.drawImage(textures.lab,0,0,800,420);
 }
 ellipse(x,y,rx,ry,fill,stroke='',width=2){
  const g=this.ctx;g.beginPath();g.ellipse(x,y,rx,ry,0,0,tau);
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
 }
 panel(x,y,w,h,light=false){
  this.rect(x,y+6,w,h,'#10395354',20);
  this.rect(x,y,w,h,light?'#fffdf3f8':'#103d60f2',20);
 }
 bead(x,y,r,color,name=''){
  const g=this.ctx,grad=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);
  grad.addColorStop(0,'#ffffff');grad.addColorStop(.34,color);grad.addColorStop(.8,color);grad.addColorStop(1,'#16334f');
  this.circle(x,y+2,r,'#0c42624a');this.circle(x,y,r,grad,'#174661',1.5);
  if(name)this.text(name,x,y+1,Math.min(r*1.04,r*3/name.length),color==='#f5f6f5'||color==='#ffd254'?'#102e4a':'#fff');
 }
 glass(cx,bottom,w,h,{level=.6,water='#51bfe4',sediment='',amount=0,bubbles=0,p=0,cap=false,flask=false}={}){
  const g=this.ctx,x=cx-w/2,y=bottom-h,yy=bottom-h*level;
  this.ellipse(cx,bottom+5,w*.56,12,'#47352339');
  const shape=new Path2D();
  if(flask){
   shape.moveTo(cx-19,y);shape.lineTo(cx-19,y+h*.41);shape.bezierCurveTo(x-15,y+h*.65,x-15,bottom,cx-45,bottom);
   shape.lineTo(cx+45,bottom);shape.bezierCurveTo(x+w+15,bottom,x+w+15,y+h*.65,cx+19,y+h*.41);shape.lineTo(cx+19,y);shape.closePath();
  }else shape.roundRect(x,y,w,h,[9,9,24,24]);
  g.fillStyle='#e7fdff7d';g.fill(shape);
  g.save();g.clip(shape);
  if(level>0){
   const wg=g.createLinearGradient(0,yy,0,bottom);
   wg.addColorStop(0,water+'aa');wg.addColorStop(1,water+'f0');
   this.rect(x-5,yy,w+10,h,wg);this.ellipse(cx,yy,w/2,7,water,'#e1fcfd',1.5);
  }
  if(amount>0&&sediment){
   const height=amount*40;
   this.rect(x,bottom-height,w,height,sediment);
   for(let j=0;j<32;j++){
    const offset=(j*137)%(w-10),v=(j*3.9)%10;
    this.circle(x+offset+5,bottom-height+v,4+v*.55,sediment);
    if(p<1&&p>.22)this.circle(x+offset+5,yy+(bottom-yy)*((p*2+.31*j)%1),3+j%3,sediment);
   }
  }
  if(bubbles&&p>0)for(let j=0;j<bubbles;j++){
   const u=(j*.38+p*1.6)%1;
   this.circle(x+16+(j*47)%(w-32)+4*Math.sin(j+12*p),bottom-20-u*(bottom-yy-28),4+j%6,'#ffffff62','#fff',1.5);
  }
  const gloss=g.createLinearGradient(x,0,x+w,0);
  for(const [v,col] of [[0,'#0066a349'],[.09,'#ffffff88'],[.19,'#ffffff19'],[.79,'#fff0'],[.93,'#ffffff96'],[1,'#12366650']])gloss.addColorStop(v,col);
  g.fillStyle=gloss;g.fill(shape);g.restore();
  g.strokeStyle='#164c6f';g.lineWidth=3.5;g.stroke(shape);
  const neck=flask?19:w/2;
  this.rect(cx-neck-5,y-5,neck*2+10,14,'#174e69',7);this.rect(cx-neck-2,y-3,neck*2+4,8,'#b6effb',4);
  if(cap){this.rect(cx-neck+4,y-18,2*neck-8,17,'#865236',5);this.rect(cx-neck,y-24,2*neck,14,'#daa15e',5)}
  if(flask)this.line(cx-24,y+h*.25,cx+24,y+h*.25,'#ad2746',3);
  else if(!cap)for(let j=1;j<6;j++)this.line(x+w-10,y+j*h/7,x+w-(j%2?23:35),y+j*h/7,'#1b527994',2);
 }
}
const ink='#113a59',gold='#ffe37c',teal='#2adbca',red='#fc644d',blue='#3687ec',white='#f5f6f5';
const smooth=t=>t*t*(3-2*t);
const progressAt=(p,from,to)=>smooth(clamp((p-from)/(to-from),0,1));
function mole(d,x,y,type,r){
 const o=(xx,yy)=>d.bead(xx,yy,r,red,'O'),n=(xx,yy)=>d.bead(xx,yy,r,blue,'N');
 if(type===0){o(x-r*.8,y);o(x+r*.8,y)}
 if(type===1){o(x,y-r*.35);for(const sign of [-1,1])d.bead(x+sign*r,y+r*.6,r*.69,white,'H')}
 if(type===2){n(x-r*.8,y);n(x+r*.8,y)}
}
function classifyScene(d,v,p){
 d.tag(p===1?v.formula+'　·　'+v.type:'点选晶瓶，鉴别微粒',400,40);
 v.seq.forEach((type,j)=>{
  const x=180+220*j,match=v.i===j,dy=match?-11*Math.sin(p*Math.PI):0;
  const g=d.ctx;g.save();g.translate(0,dy);
  if(match){g.shadowColor='#ffe83c';g.shadowBlur=35;d.rect(x-89,98,178,249,'#fff2a0c0',24);g.shadowBlur=0}
  d.glass(x,345,167,231,{cap:true,level:0});
  d.rect(x-73,95,146,6,['#419af4','#15c99e','#ffc03a'][j],3);
  for(let z=0;z<4;z++){
   const dx=34*(z%2?1:-1)+4*Math.cos(z+9*p),y=172+105*Math.floor(z/2)+7*Math.sin(z+7*p);
   mole(d,x+dx,y,type===2&&z%2===0?0:type,16);
  }
  d.tag((match?'选中 · ':'')+v.names[j],x,384,match?gold:ink,23,match?ink:'white');g.restore();
 });
}
function liquidScene(d,kind,v,p,s){
 const m=progressAt(p,.16,.95),cx=370;
 if(kind==='light'){
  d.glass(400,353,272,250,{level:.79,water:['#c4ecf4','#abddea','#b59770'][v.i]});
  d.tag(p===1?s.metrics[2][1]:'侧面观察散射光',400,48);
  d.rect(73,193,134,40,ink,10);d.rect(194,198,31,30,'#234f6e',4);
  d.circle(103,213,8,p?'#9cff61':'#fda54c');
  if(p){
   const g=d.ctx;g.save();
   d.line(225,213,262,213,'#ff664e',4);
   if(v.i===1){
    g.shadowColor='#ffec73';g.shadowBlur=18;d.line(266,213,534,213,'#fff6ad',9);
    for(let i=0;i<54;i++)d.circle(272+i*4.8,213+Math.sin(71*i+12*p)*10,2.4,'#fff');
   }else if(v.i===2)for(let j=0;j<95;j++)d.circle(281+(j*97)%238,166+(j*83)%167,4+j%3,'#886d49b0');
   if(v.i!==2)d.line(538,213,630,213,'#ff7356',4);
   g.restore();
  }
  d.tag('光源',139,271);d.tag('探测板',652,271);d.rect(631,139,18,109,ink,5);
  return;
 }
 const props={p,level:.68};let label='',side='',event='';
 if(kind==='precip'){
  label=v.start;side=v.other+' × '+v.b;event=v.made?v.solid+' ↓':'没有沉淀';
  props.water=v.start==='Cu²⁺'&&v.made*m<4?'#3ba7e5':'#b2e6f4';
  props.sediment=v.colors==='blue'?'#3475da':'#fffdf2';props.amount=m*v.made/4;
 }else if(kind==='chloride'){
  label='待检样本';side='Ag⁺';event=v.look;props.sediment=v.carbonate?'#fff5bb':'#fffefa';props.amount=v.chloride||v.carbonate?m:0;
 }else if(kind==='gas'){
  label='碳酸盐溶液';side='H⁺ × '+v.x;event='CO₂　'+v.gas+' 份';props.bubbles=Math.ceil(m*v.gas*6);
 }else if(kind==='iron'){
  label='Fe³⁺ × '+v.n;side='Fe × '+v.x;event='Fe²⁺ × '+v.used*3;
  props.water=v.used*2*m>v.n*.88?'#90cc95':v.used>0&&m>.3?'#ccd374':'#e6b238';props.sediment='#586977';props.amount=(v.x-v.used*m)*.14;
 }else if(kind==='test'){
  label=v.name;side='检验记录';event=v.observation;
  props.water=v.look==='red'&&m>.3?'#ce2139':v.look==='fade'?'#c5e1d9':m<.35?'#ffe8ad':'#cee7ee';
  if(v.look!=='red'){props.amount=m;props.sediment=v.look==='rust'||m>.86?'#a84924':m>.42?'#84a89b':'#ffffff'}
 }else if(kind==='organic'){
  label=v.a;side=v.b;event=v.result;props.bubbles=v.i&&!v.j?Math.ceil(22*m):0;
  props.water=v.j&&m>.2?v.i?'#ec3654':'#9263cf':'#b5dfe9';
 }else if(kind==='flask'){
  d.glass(427,354,217,275,{flask:true,level:.75*progressAt(p,.25,1),water:'#b4eafa'});
  d.tag('NaCl  '+v.x+' g',188,110);d.tag('容量瓶 '+v.V+' mL',592,145);
  d.tag(p<.25?'称量 · 溶解':p<.65?'转移 · 洗涤':p<1?'定容至刻度线':'摇匀 · 配制完成',398,39);
  d.line(452,148,498,148,ink,3);d.tag('模拟流程 · 不按比例',398,388);
  return;
 }else if(kind==='nutrient'){
  label=v.name;side='证据卡';event=v.observation;
  props.water=m<.5?'#bceafa':v.look==='iodine'?'#273f96':'#d1e6ec';
  if(v.look!=='iodine'){sampleScene(d,v,p);return}
 }
 d.tag(label,cx,46);d.glass(cx,350,253,229,props);
 d.tag(side,621,112);
 if(['precip','gas','chloride','organic','test','nutrient'].includes(kind)){
  d.line(582,72,458,146,'#1a456b',19);d.line(582,72,458,146,'#daf4fb',12);
  d.line(604,58,566,81,'#c94240',28);
  if(p>.05&&p<.65)d.bead(458,154+(p*6%1)*36,7,teal);
 }
 d.tag(p>.89?event:'虚拟实验 · 观察现象',400,388,p>.89?gold:ink,23,p>.89?ink:'white');
}
function exchangeScene(d,v,p){
 const x=v.x,y=12-x,A=x/v.a,B=y/v.b;
 d.tag('A ⇌ B　·　每轮交换',400,43);
 for(const [idx,label,n,newN,color] of [[0,'A',x,x+(B-A)*p,'#15b7cd'],[1,'B',y,y+(A-B)*p,'#e89446']]){
  const cx=idx?610:190;
  d.glass(cx,352,174,241,{water:color,level:newN/14});
  d.tag(label+'　'+fmt(newN,2)+' 份',cx,386);
 }
 for(const [idx,value,color] of [[0,A,'#1a829c'],[1,B,'#d3732b']]){
  const y=idx?267:174,start=idx?514:286,sign=idx?-1:1;
  d.arrow(start,y,sign*226,0,color,7);d.tag(fmt(value)+' 份',400,y-35);
  if(p>0&&value>0)for(let j=0;j<Math.ceil(value);j++)d.bead(start+sign*212*((3*p+j/value)%1),y,10,color);
 }
}
function electricity(d,v,p){
 const on=v.on&&p>0;
 for(const [x,name,water,metal] of [[196,v.neg,v.neg==='Fe'?'#9dddad':'#c4edfa','#8b9baa'],[604,v.pos,'#46afe1','#db7735']]){
  d.glass(x,352,205,196,{level:.65,water});d.rect(x-21,98,42,214,ink,3);d.rect(x-17,101,34,206,metal,3);
  d.tag(name,x,379);d.line(x,99,x,61,ink,6);d.line(x,61,x===196?345:455,61,ink,6);
 }
 d.line(345,61,455,v.on?61:19,ink,7);
 d.circle(345,61,9,gold,ink);d.circle(455,61,9,gold,ink);
 d.rect(247,167,302,20,'#16466d',10);
 for(const x of [257,539])d.rect(x-9,167,18,90,'#16466d',9);
 d.line(257,177,539,177,'#cdf4f5',11);d.line(257,177,257,251,'#cdf4f5',10);d.line(539,177,539,251,'#cdf4f5',10);
 d.tag('离子通道',400,216);d.tag(on?'外电路电子 →':v.on?'电路已接通':'电路断开',400,119);
 if(on){
  for(let i=0;i<6;i++)d.bead(198+405*((p*2+i/6)%1),61,11,gold,'−');
  d.arrow(343,178,-65,0,'#0d6898');d.arrow(442,178,65,0,'#df7543');
 }
 d.tag('电流表',400,365);d.circle(400,293,43,'#fff7db',ink,4);d.arrow(400,315,on?22:0,-46,'#df5639');
}

function atomsScene(d,kind,v,p){
 d.panel(84,29,632,361);
 d.text(v.atom,192,92,37,gold);
 const x=463,y=207;
 const shells=kind==='atom'?[Math.min(2,v.e),clamp(v.e-2,0,8),Math.max(0,v.e-10)]:[2,v.b,v.d];
 shells.forEach((n,i)=>{
  const r=70+42*i;
  d.circle(x,y,r,'','#7fbabc',2);
  for(let j=0;j<n;j++){
   const a=tau*j/n+i*.6+p*.25;
   d.bead(x+Math.cos(a)*r,y+Math.sin(a)*r,13,teal,'−');
  }
  d.text(['K','L','M'][i]+' 层　'+n+' e⁻',194,173+i*43,22);
 });
 d.circle(x,y,42,'#853639','#ffe2ae',4);d.text('+'+v.Z,x,y,25);
 d.text(kind==='atom'?v.n+' 个中子':'基态排布',194,329,23,gold);
 d.text('电子分层示意',588,366,16,'#bde3fa');
}
function particleGrid(d,name,n,cx,cy,color,p){
 for(let i=0;i<n;i++){
  const row=n>3?Math.floor(i/3):0,count=n<=3?n:row===0?3:n-3;
  d.bead(cx+(i%3-(count-1)/2)*69,cy+(n>3?(row-.5)*71:0)-5*Math.sin(p*tau+i),33,color,name);
 }
}
function chargeScene(d,kind,v,p){
 d.panel(75,44,650,326);
 if(kind==='charge'){
  d.text(v.ion,400,112,51,gold);
  d.text(v.atom+' 的价态',197,194);d.text('其余元素合计',409,194);d.text('代数和',609,194);
  d.text(fmt(v.x),197,268,46,teal);d.text('+',300,268,35);d.text('('+v.others+')',409,268,42);
  d.text('=',514,268,35);d.text(p>.65?fmt(v.r):'?',609,268,46,gold);d.text('目标电荷数 '+v.charge,400,337);
  return;
 }
 if(kind==='transfer'){
  d.text(v.from,193,149,40);d.text(v.to,601,149,40);
  d.text('价态 '+v.a,193,235,26,gold);d.text('目标 '+v.b,601,235,26,gold);
  d.arrow(285,194,223,0,teal,6);
  d.text((v.dir?'得到':'失去')+v.n+' e⁻',400,124,25,gold);
  for(let j=0;j<v.n;j++)d.bead(306+192*(v.dir?1-p:p),184+j*19,10,'#ffd254','−');
  d.text(p===1?'推算终态 '+v.val:'追踪电子转移',400,323,23);
  return;
 }
 const e=kind==='electron',plus=v.x*v.a[1],minus=-v.y*v.b[1];
 particleGrid(d,v.a[0],v.x,239,167,'#d54b3f',p);particleGrid(d,v.b[0],v.y,559,167,'#2373c6',p);
 d.text((e?'失去 ':'正电荷 +')+plus+(e?' e⁻':''),238,264,23);
 d.text((e?'得到 ':'负电荷 −')+minus+(e?' e⁻':''),560,264,23);
 if(e&&p>0)for(let j=0;j<Math.min(6,plus,minus);j++)d.bead(349+95*p,112+j*22,10,'#ffd254','−');
 else d.text('+',397,164,33,gold);
 d.line(400,293,400,345,'#fff',2);d.rect(400-14*plus,306,14*plus,21,red,5);d.rect(400,306,14*minus,21,blue,5);
 d.tag(p===1?v.label+'　'+v.delta:'匹配两侧总数',400,379);
}
function periodicScene(d,v,p){
 d.tag('按'+v.unitName+'递增排列',400,49);
 for(let j=0;j<3;j++){
  const x=180+j*220,y=298-p*v.rank[j]*70;
  d.rect(x-81,112,162,230,'#103758db',20);
  d.rect(x-72,y,144,332-y,['#3ad2bb','#4eabeb','#f4b02f'][j],10);
  d.text(v.seq[j],x,y-34,38);d.tag('第 '+(j+1)+' 位',x,382);
 }
}
function chainScene(d,v,p,poly=false){
 const n=v.n,bond=v.bond??1,x=v.x;
 const spacing=poly?Math.min(88,545/(n-1)):119;
 const carbons=Array.from({length:n},(_,i)=>[400+(i-(n-1)/2)*spacing,213+(poly?(i%2===0?-12:12):0)]);
 d.panel(68,46,664,330);
 const slots=[];
 carbons.forEach(([cx,cy],i)=>{
  if(i>0&&bond>0){
   const left=carbons[i-1];
   for(let k=0;k<bond;k++){const y=(k-(bond-1)/2)*12;d.line(left[0],left[1]+y,cx,cy+y,'#d5e2ed',7)}
  }
  if(!poly){
   const open=4-((i?bond:0)+(i<n-1?bond:0));
   for(let j=0;j<open;j++){
    const a=open===4?Math.PI/4+j*Math.PI/2:i>0&&i<n-1?Math.PI/2+j*Math.PI:(i===0?Math.PI:0)+(j-(open-1)/2)*Math.PI/2;
    slots.push([cx,cy,cx+Math.cos(a)*92,cy+Math.sin(a)*92]);
   }
  }
 });
 if(poly){
  d.line(carbons[0][0]-48,201,carbons[0][0],201,'white',6);d.line(carbons.at(-1)[0],225,carbons.at(-1)[0]+48,225,'white',6);
  d.text('[ —CH₂—CH₂— ]  × '+v.x,400,92,28,gold);
 }else d.text('碳骨架 · 连接示意',400,82,23,gold);
 slots.forEach(([x0,y0,x1,y1],i)=>{
  const u=.82+.18*p,X=x0+(x1-x0)*u,Y=y0+(y1-y0)*u;
  if(i<x){d.line(x0,y0,X,Y,'white',6);d.bead(X,Y,20,white,'H')}
  else{d.line(x0,y0,X,Y,'#6997b0',3,[4,5]);d.circle(X,Y,16,'#295876','#b5deed')}
 });
 carbons.forEach(([cx,cy],i)=>d.bead(cx,cy,poly?Math.min(29,spacing*.47):29,i%4<2?'#405167':'#376783',poly?'CH₂':'C'));
 d.text(poly?'主链 '+n+' 个碳 · 两端继续相连':n===1&&bond?'单个碳原子没有碳碳键':x>slots.length?'还有 '+(x-slots.length)+' 个氢无法连接':'空位 '+(slots.length-x)+' 个',400,348,20);
}
function dataScene(d,kind,v,p){
 d.panel(77,32,646,352);
 if(kind==='rate'){
  d.text('浓度 / (mol/L)',200,68,20);d.text('时间 / s',647,348,19);
  const px=t=>161+t*487,py=z=>312-z*205;
  for(let i=0;i<=4;i++){
   const y=py(i/4);d.line(px(0),y,px(1),y,'#4b7897',1);d.text(fmt(i/4),130,y,18);
  }
  d.line(px(0),95,px(0),312,'#fff',2);d.line(px(0),312,px(1),312,'#fff',2);
  const f=Math.min(1,1/(v.x*v.time));
  d.line(px(0),py(1),px(f),py(1-v.x*v.time*f),gold,4,[8,6]);
  d.circle(px(1),py(v.end),7,teal);d.line(px(0),py(1),px(p),py(1-p*(1-v.end)),teal,5);
  d.text('0',160,336,17);d.text(v.time+' s',654,330,16);d.text('虚线为设定值 · 绿线连接两次读数',466,69,18,gold);
 }else if(kind==='energy'){
  d.text('断键与成键 · 能量收支',400,80,25);
  d.line(143,315,657,315,'white',2);
  for(const [x,vv,col,text] of [[245,v.input,red,'断键吸收'],[541,v.x,teal,'成键放出']]){
   const height=vv*.248*(.22+.78*p);
   d.rect(x-53,315-height,106,height,col,8);d.text(vv+' kJ',x,293-height,23);d.text(text,x,344,23);
  }
  d.tag(p===1?(v.r===0?'收支相抵':v.r<0?'放热':'吸热'):'比较',393,202,gold,23,ink);
 }else if(kind==='compare'){
  d.text('达到同一转化量所需时间',400,76,25,gold);
  for(const [data,j] of [[v.a,0],[v.b,1]]){
   const yy=149+116*j;
   d.text((j?'对照组':'参照组')+'    '+data[0]+' ℃   ·   '+data[1]+' mol/L   ·   '+(data[2]?'有催化剂':'无催化剂'),395,yy,21);
   d.rect(135,yy+27,485,22,'#365e79',11);d.rect(135,yy+27,485*Math.min(data[3]/60,p),22,j?gold:teal,11);d.text(Math.min(data[3],Math.round(60*p))+' s',664,yy+38,21);
  }
 }else if(kind==='mass'||kind==='green'){
  const green=kind==='green',r=green?v.x:v.r;
  d.text(green?'原料去向 · 质量守恒':'总质量 '+v.total+' g',400,78,26,gold);
  const g=d.ctx;g.beginPath();g.arc(266,222,95,0,tau);g.strokeStyle='#2788ac';g.lineWidth=45;g.stroke();
  g.beginPath();g.arc(266,222,95,-Math.PI/2,tau*r/100*(.5+.5*p)-Math.PI/2);g.strokeStyle=gold;g.lineWidth=45;g.stroke();
  d.text(fmt(r)+'%',266,225,30,gold);
  d.text((green?'主产物':v.label)+'　'+fmt(green?v.r:v.x)+' g',535,184,25,gold);
  d.text((green?'副产物':'其余')+'　'+fmt(v.total-(green?v.r:v.x))+' g',535,251,24);
 }
}
function quantityScene(d,kind,v,p){
 if(kind==='volume'){
  d.glass(397,345,245,262,{level:0});
  const y=329-v.r*4*(.25+.75*p);
  d.rect(277,y,240,15,ink,8);d.rect(382,42,30,y-38,'#537182',6);
  d.line(248,329-v.target*4,554,329-v.target*4,'#cf4d31',4,[6,4]);
  d.tag('目标 '+v.target+' L',642,330-v.target*4);
  for(let i=0;i<v.x*8;i++)d.bead(297+200*((i*.618+.15*p)%1),y+20+(323-y-20)*((i*.53+.23*p)%1),6,blue);
  d.tag('标准状况 · 活塞示意',399,383);return;
 }
 if(kind==='scale'){
  d.rect(232,257,336,96,ink,20);d.rect(285,275,230,53,'#b2f3d8',9);
  d.text(v.x+' g',400,303,29,ink);d.rect(193,242,414,17,'#32637e',8);
  d.glass(400,240,148,148,{level:v.species==='H₂O'?v.x/73:0,cap:true,water:'#6dd6fa'});
  d.tag(v.species,400,169);d.tag('目标 '+v.target+' mol',623,132);
  if(p>0)d.tag('n = '+unit(v.r,'mol'),400,387);
  return;
 }
 if(kind==='nitrogen'){
  d.panel(82,49,636,312);d.text(v.species+'　× '+v.x+' mol',400,106,32,gold);
  for(let j=0;j<v.x;j++){
   const x=400+(j-(v.x-1)/2)*84;
   d.rect(x-33,160,66,140,'#356080',12);
   for(let k=0;k<v.atoms;k++)d.bead(x,229+54*(k-(v.atoms-1)/2)*(.5+.5*p),24,blue,'N');
  }
  d.text('每个 N 球代表 1 mol 氮原子',400,331,19);return;
 }
 if(kind==='alumina'){
  d.tag('Al₂O₃ 覆盖层',400,70);
  d.rect(154,252,492,67,'#536677',9);
  d.rect(154,244,492,65,'#aec5d3',9);d.text('铝基底',400,278,23,ink);
  d.rect(154,214,492*(1-p*v.used/(6*v.n)),30,'#fff2c2',5);
  for(let i=0;i<v.x;i++)d.bead(185+(i%10)*47,109+Math.floor(i/10)*43+65*p,18,red,'H⁺');
  d.tag('仅追踪氧化层 · H⁺ × '+v.x,400,366);return;
 }
 if(kind==='oxygen'){
  d.glass(212,340,166,200,{level:0,cap:true});
  d.glass(588,340,166,200,{level:0,cap:true});
  d.tag('Na₂O₂',210,74);d.tag('O₂',588,74);
  d.rect(133,316-18*v.x*(1-p),158,18*v.x*(1-p)+10,'#fff1a2',8);
  d.arrow(318,213,156,0,ink,8);d.tag('+ CO₂',395,163);
  for(let j=0;j<Math.round(p*v.x);j++)mole(d,554+66*(j%2),179+42*Math.floor(j/2),0,12);
  d.tag('每组氧分子图标代表 0.5 mol',400,383);return;
 }
}

function sampleScene(d,v,p){
 const g=d.ctx;
 d.panel(90,59,620,303);
 const x=250,y=210;
 d.text(v.name,535,140,28,gold);
 d.text(v.symbol,535,210,v.symbol.length>9?22:28);
 d.tag(p>.65?v.observation:'分析中',535,287,p>.65?gold:'#266085',24,p>.65?ink:'white');
 if(v.look==='chip'){
  for(let j=0;j<7;j++){
   d.line(148,147+j*21,348,147+j*21,'#c9e2ec',9);
   d.line(184+j*21,109,184+j*21,310,'#c9e2ec',9);
  }
  d.rect(167,128,165,163,'#1b7c88',12);d.rect(186,147,127,125,ink,8);d.text('Si',250,210,42,teal);
 }else if(v.look==='fiber'){
  for(let j=0;j<7;j++){
   const y0=138+j*19;
   g.beginPath();g.moveTo(137,y0);g.bezierCurveTo(224,y0-65,228,y0+76,345,y0+28);
   g.strokeStyle=j%2?teal:gold;g.lineWidth=6;g.stroke();
   d.circle(345,y0+28,6,'#fff');
  }
 }else if(v.look==='crystal'){
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   const X=177+47*j,Y=139+47*i;
   if(j<3)d.line(X,Y,X+47,Y,'white',3);
   if(i<3)d.line(X,Y,X,Y+47,'white',3);
   d.bead(X,Y,20,(j+i)%2?'#596a89':teal,(j+i)%2?'C':'Si');
  }
 }else if(['alcohol','acid','ester'].includes(v.look)){
  const ester=v.look==='ester',alcohol=v.look==='alcohol';
  const nodes=ester?['C','O','C']:['C','O','H'];
  d.line(183,228,319,228,'#fff',10);
  if(!alcohol){
   for(const x of [177,189])d.line(x,156,x,224,'white',5);
   d.bead(183,153,25,red,'O');
  }
  d.text(alcohol?'醇羟基':ester?'酯基':'羧基',x,308,18);d.text('局部结构',x,100,18,gold);
  d.line(133,228,183,228,'white',5);
  d.text(alcohol||!v.symbol.startsWith('CH₃CH₂')?'CH₃':'C₂H₅',120,228,18);
  nodes.forEach((a,i)=>d.bead(183+i*68,228,25,a==='C'?'#405167':a==='O'?red:white,a));
  if(alcohol){
   for(const sign of [-1,1]){d.line(183,228+sign*23,183,228+sign*45,'white',4);d.bead(183,228+sign*49,15,white,'H')}
  }
  if(ester){
   d.line(344,228,359,228,'white',5);d.text('CH₃',378,228,18);
   for(const sign of [-1,1]){d.line(319,228+sign*23,319,228+sign*45,'white',4);d.bead(319,228+sign*49,15,white,'H')}
  }
 }else if(v.look==='sugar'||v.look==='protein'){
  const protein=v.look==='protein';
  for(let i=0;i<(protein?12:6);i++){
   const a=tau*i/6,r=protein?63+p*32:78;
   d.bead(x+Math.cos(a)*r+(protein&&i>5?32:0),y+Math.sin(a)*r+(protein&&i>5?32:0),24,protein?i%2?red:blue:teal,protein?'':'C');
  }
  d.text(protein?'肽链示意':'碳原子计数',250,332,17);
 }else d.sprite(v.look==='metal'?'isle3':v.look==='water'?'isle2':'isle8',242,y+6*Math.sin(tau*p),222);
}
function analysisScene(d,l,model,s,values,p){
 d.panel(54,25,692,370);
 d.text('实验条件',141,73,21,teal,'left');
 d.text(model.knobs.map((v,i)=>display(v,values[i])).join('　·　'),400,121,26);
 d.line(98,163,702,163,'#4b82a4',2);
 s.metrics.forEach(([key,value],i)=>{
  const x=194+206*i;
  d.text(key,x,207,19,'#cae4f3');d.text(value,x,254,Math.min(25,170/Math.max(1,String(value).length)),gold);
 });
 d.rect(93,294,614,3,'#42708b');d.rect(93,294,614*p,3,teal);
 const g=d.ctx;
 g.font='bold 23px "PingFang SC",sans-serif';
 d.text(l.formula,400,345,Math.min(23,23*610/g.measureText(l.formula).width),'#fff');
}
function drawExperiment(d,l,model,p,values,view){
 const s=model.calc(p,...values),v=s.visual,kind=model.kind;d.background();
 if(view.detail)analysisScene(d,l,model,s,values,p);
 else if(view.micro&&kind==='precip')precipitateView(d,v,p);
 else switch(kind){
  case 'classify':classifyScene(d,v,p);break;
  case 'atom':case 'shell':atomsScene(d,kind,v,p);break;
  case 'ionic':case 'electron':case 'transfer':case 'charge':chargeScene(d,kind,v,p);break;
  case 'order':periodicScene(d,v,p);break;
  case 'chain':case 'poly':chainScene(d,v,p,kind==='poly');break;
  case 'sample':case 'resource':case 'functional':sampleScene(d,v,p);break;
  case 'mass':case 'green':case 'rate':case 'compare':case 'energy':dataScene(d,kind,v,p);break;
  case 'cell':electricity(d,v,p);break;
  case 'exchange':exchangeScene(d,v,p);break;
  case 'scale':case 'volume':case 'nitrogen':case 'alumina':case 'oxygen':quantityScene(d,kind,v,p);break;
  case 'precip':case 'iron':case 'light':case 'flask':case 'gas':case 'nutrient':case 'organic':case 'chloride':case 'test':liquidScene(d,kind,v,p,s);break;
  default:throw Error('没有场景 '+kind);
 }
 return s;
}

function precipitateView(d,v,p){
 const move=progressAt(p,.1,.9);
 d.panel(52,20,696,380);
 d.text('指定离子的去向 · 省略旁观离子',400,55,23,gold);
 d.line(88,284,712,284,'#7aafc2',2,[8,8]);
 const target=i=>161+i*158;
 function ion(name,startX,startY,endX,endY,color,reacts){
  const u=reacts?move:0;
  const x=startX*(1-u)+endX*u+Math.sin(4*p+startX)*(1-u)*4;
  const y=startY*(1-u)+endY*u+Math.sin(6*p+startY)*(1-u)*5;
  d.bead(x,y,reacts?27-5*u:27,color,name);
 }
 for(let i=0;i<v.a;i++){
  if(i<v.made&&move>.95){
   d.rect(target(i)-72,291,144,96,'#c0e3f52e',13);
   d.text(v.solid+' ↓',target(i),368,19);
  }
  ion(v.start,164+156*i,108,target(i)-23*(v.coeff),322,v.start.includes('⁺')?'#df5639':blue,i<v.made);
 }
 for(let j=0;j<v.b;j++){
  const group=Math.floor(j/v.coeff),x=target(group)+46*(j%v.coeff+1)-23*v.coeff;
  ion(v.other,125+78*(j%8),173+68*Math.floor(j/8),x,322,v.other.includes('⁺')?'#df5639':blue,group<v.made);
 }
 if(!v.made||move<.94)d.text(p===1?'离子仍分散在溶液中':'沉淀区',400,350,22,'#c4e9f9');
}
