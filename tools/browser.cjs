// 以独立、断网的浏览器上下文测试离线包。使用已安装的 Chrome 和 Playwright。
const {chromium}=require('playwright'),url=require('node:url'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const ctx=await browser.newContext({offline:true,viewport:{width:1440,height:900},reducedMotion:'reduce'});
 const page=await ctx.newPage(),issues=[];
 const out='output/playwright/';
 fs.mkdirSync(out,{recursive:true});
 page.setDefaultTimeout(5500);
 const shot=name=>page.screenshot({path:out+name+'.png',fullPage:true});
 const get=name=>page.getByRole('button',{name,exact:true});
 page.on('pageerror',e=>issues.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url())});
 try{
  await page.goto(url.pathToFileURL(process.cwd()+'/化学奇航.html').href);
  await page.waitForFunction(()=>Object.values(textures).every(i=>i.naturalWidth>0));
  assert(await page.evaluate(()=>[getComputedStyle(document.body,'::before').backgroundImage,...['.captain','.island .art','.brand .art'].map(s=>getComputedStyle(document.querySelector(s)).backgroundImage)].every(str=>str.includes('blob:'))));
  await shot('home');
  await get('开始冒险').click();
  const b=await page.locator('#scene').boundingBox();
  await page.mouse.click(b.x+b.width*.77,b.y+b.height*.5);
  assert.equal(await get('金晶瓶').getAttribute('aria-pressed'),'true');
  await page.locator('#speed').selectOption('2');await get('开始试验').click();
  await page.locator('#toggleRun').click();assert.equal(await page.locator('#toggleRun').getAttribute('aria-label'),'播放');
  await get('前进一帧').click();await page.locator('#launch').click();
  await get('去答题').waitFor();
  await get('去答题').click();
  await page.getByRole('button',{name:/澄清石灰水/}).click();
  await get('地图').click();
  await page.getByRole('button',{name:/航行记录/}).filter({visible:true}).first().click();
  assert.match(await page.getByRole('dialog').innerText(),/待复习 · 1 关/);
  await page.keyboard.press('Escape');await page.reload();
  assert.equal(await page.evaluate(()=>count()),1);
  await get('继续冒险').click();await get('挑战一').click();
  await page.getByRole('button',{name:/冰和水共存/}).click();assert.equal(await page.evaluate(()=>state.wrong[1]),0);
  await get('地图').click();await get('知识图鉴').click();await page.getByRole('searchbox').fill('na2o2');
  assert(await page.locator('.entry').count()>0);
  await get('化学工具箱').click();await page.locator('[data-element="17"]').click();
  assert.match(await page.locator('#elementInfo').innerText(),/2，8，7/);
  assert.equal(await page.locator('.activity').count(),9);await shot('elements');
  await get('冒险地图').click();
  const results=await page.evaluate(()=>{
   const el=s=>document.querySelector(s),click=s=>el(s).click();
   const input=(sel,x)=>{const e=el(sel);e.value=x;e.dispatchEvent(new Event('input',{bubbles:true}))};
   const finish=()=>{input('#seek',999);click('#step')};
   function options(knobs){
    if(!knobs.length)return [[]];
    const [first,...rest]=knobs,tail=options(rest);
    const vals=first.permute?['012','021','102','120','201','210']:Array.from({length:Math.round((first.max-first.min)/first.step)+1},(_,i)=>+(first.min+i*first.step).toFixed(6));
    return vals.flatMap(a=>tail.map(b=>[a,...b]));
   }
   const problems=[];let simulations=0,quizzes=0;
   for(const l of levels){
    const id=l.id;
    try{
     click('[data-ch="'+l.ch+'"]');click('dialog [data-level="'+id+'"]');
     if(el('h1').textContent!==l.name)throw Error('关卡标题');
     for(let v=0;v<3;v++){
      const m=experiment(id,v);
      click('#hint');click('#worked');if(/NaN|undefined/.test(el('dialog').innerText))throw Error('讲解');click('dialog [data-act="close"]');
      click('#details');input('#seek',630);click('#details');
      if(el('#micro')){click('#micro');input('#seek',420);click('#micro')}
      finish();simulations++;
      if(!el('#feedback .no'))throw Error('起始值应失败');
      const solution=options(m.knobs).find(val=>checkTrial(id,v,val).ok);
      m.knobs.forEach((k,i)=>{
       const press=j=>click('[data-choose="'+i+'"][data-idx="'+j+'"]');
       if(k.permute){
        const arr=k.value.split('');
        for(let j=0;j<3;j++){const to=arr.indexOf(solution[i][j]);if(to!==j){press(j);press(to);[arr[j],arr[to]]=[arr[to],arr[j]]}}
       }else if(k.options)press(solution[i]);else input('#value'+i,solution[i]);
      });
      finish();simulations++;
      if(!el('#feedback .yes'))throw Error('解未通过 '+v+' '+el('#feedback').innerText);
      if(v<2)click('#variant');
     }
     click('#launch');
     for(const q of l.questions){
      [...document.querySelectorAll('.answer')].find(b=>b.textContent.slice(1)===q.choices[0]).click();
      if(!el('.explain.yes'))throw Error('答案不通过');
      quizzes++;click('#advance');
     }
     if(!el('.victory'))throw Error('未结算');
     click('.victory [data-go="map"]');
    }catch(e){problems.push([id,e.message]);go('map')}
   }
   return {simulations,quizzes,problems,stars:count(),badges:document.querySelectorAll('.complete').length}
  });
  console.log(results);
  assert.deepEqual(results,{simulations:240,quizzes:80,problems:[],stars:120,badges:8});
  await page.reload();
  assert.equal(await page.evaluate(()=>count()),120);
  const before=await page.evaluate(()=>localStorage.getItem(saveKey));
  await get('课堂模式').click();await page.getByRole('searchbox').fill('离子反应与共存');await get('演示').click();
  await page.setViewportSize({width:1280,height:720});
  await get('预测一').click();await page.locator('.answer').first().click();assert.equal(await page.locator('.explain').count(),0);
  await get('揭晓答案').click();assert.equal(await page.locator('.explain').count(),1);
  await get('动手实验').click();await get('红队加分').click();await get('蓝队加分').click();
  await get('开始讨论').click();
  await page.locator('#value1').focus();await page.keyboard.press('Home');await get('看离子').click();
  await get('开始演示').click();await page.locator('#feedback .yes').waitFor();
  assert.notEqual(await page.locator('#timer').innerText(),'01:00');
  await get('暂停讨论').click();await shot('ions-class');
  await get('试验记录 1').click();const download=page.waitForEvent('download');
  await get('导出 CSV').click();const file=await download;
  assert.match(fs.readFileSync(await file.path(),'utf8'),/AgCl/);await page.keyboard.press('Escape');
  await get('实验单').click();assert.doesNotMatch(await page.locator('.worksheet').innerText(),/教师参考/);
  await page.locator('#withKeys').check();assert.match(await page.locator('.worksheet').innerText(),/教师参考/);await page.keyboard.press('Escape');
  await get('选课').click();await get('元素挑战').click();
  const games=await page.evaluate(()=>{
   const el=s=>document.querySelector(s),click=s=>el(s).click();
   const totals=[];
   for(let mode=0;mode<3;mode++){
    if(mode)click('[data-game="'+mode+'"]');
    for(let i=0;i<(mode===0?6:5);i++){
     if(mode===0){
      const item=ionGoals.find(t=>t[2]===el('.ion-target b').textContent);
      for(const ion of item.slice(0,2))[...document.querySelectorAll('[data-ion]')].find(b=>b.textContent===ion).click();
     }else if(mode===1){
      const item=balances.find(t=>t[3]===el('#callout').textContent);
      item[2].forEach((n,j)=>{for(let i=1;i<n;i++)click('[data-change="1"][data-pos="'+j+'"]')});
     }else{
      const item=moleculeGoals.find(t=>el('#callout').textContent.startsWith(t.name+' ·'));
      el('#rotate').value=54;el('#rotate').dispatchEvent(new Event('input'));
      item.atoms.forEach(a=>click('[data-atom="'+a+'"]'));
     }
     click('#advanceGame');
     if(!el('#gameFeedback .yes'))throw Error('小游戏 '+mode+' '+i+' '+el('#gameFeedback').innerText);
     if(el('#advanceGame').innerText.includes('再玩一轮'))totals.push(+el('#points').textContent);
     click('#advanceGame');
    }
   }
   return totals
  });
  console.log('三种挑战得分',games);
  assert.deepEqual(games,[740,600,600]);
  assert.equal(before,await page.evaluate(()=>localStorage.getItem(saveKey)));
  await get('退出课堂').click();
  for(const [width,height] of [[320,660],[390,844],[768,1024],[1024,768],[1280,720],[1440,900]]){
   await page.setViewportSize({width,height});
   await page.evaluate(()=>go('map'));if(width===390)await shot('phone');
   const err=await page.evaluate(()=>{
    const errs=[];
    function check(label){if(document.documentElement.scrollWidth>innerWidth+1)errs.push([label,innerWidth,document.documentElement.scrollWidth])}
    check('map');go('book');check('book');document.querySelector('[data-filter="9"]').click();check('reference');
    for(let i=1;i<=40;i++){
     go('lab-'+i);check('lab-'+i);
     document.querySelector('[data-phase="0"]').click();check('question-'+i);
    }
    for(let i=0;i<3;i++){activeGame=i;go('flight');check('game-'+i)}
    return errs;
   });
   issues.push(...err);
  }
  console.log('断网、错题复习、存档、课堂、数据导出、6 种窗口尺寸和小游戏检查',issues);
  assert.deepEqual(issues,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
