'use strict';
// 前 20 号为教学常用的短周期和第四周期起始元素，质量采用课堂常见近似值。
const basicElements=[
 ['H','氢',1],['He','氦',4],['Li','锂',7],['Be','铍',9],['B','硼',11],['C','碳',12],['N','氮',14],['O','氧',16],['F','氟',19],['Ne','氖',20],
 ['Na','钠',23],['Mg','镁',24],['Al','铝',27],['Si','硅',28],['P','磷',31],['S','硫',32],['Cl','氯',35.5],['Ar','氩',40],['K','钾',39],['Ca','钙',40]
];
function elementRow(z){
 const [sym,name,mass]=basicElements[z-1];
 const shells=[Math.min(2,z),Math.min(8,z-2),Math.min(8,z-10),z-18].filter(v=>v>0);
 const outer=shells.at(-1),group=z===2?8:outer;
 return {sym,name,mass,z,shells,period:shells.length,group};
}
function elementInfo(z){
 const {sym,name,mass,shells,period,group}=elementRow(z);
 return `<strong>${sym}　${name}</strong>　原子序数 ${z}　·　第 ${period} 周期　·　${['','ⅠA 族','ⅡA 族','ⅢA 族','ⅣA 族','ⅤA 族','ⅥA 族','ⅦA 族','0 族'][group]}<br>核外电子排布　${shells.join('，')}　　　相对原子质量约 ${mass}`;
}
function research(){
 return `<section class="research"><h2>化学工具箱</h2>
 <p>点击前 20 号元素查看排布。此处只列主族和 0 族，略去中间过渡区。</p>
 <div class="elements">${basicElements.map(([sym,name],i)=>{
  const e=elementRow(i+1);
  return `<button aria-pressed="${i===10}" data-element="${i+1}" style="grid-column:${e.group};grid-row:${e.period}"><small>${i+1}</small><b>${sym}</b>${name}</button>`;
 }).join('')}</div>
 <div id="elementInfo" role="status">${elementInfo(11)}</div>
 <button class="jump-lab text-btn" data-level="17">试试给原子排电子 ${icon('arrow',17)}</button>
 <h3>化学式速查</h3>
 <p>物质的量 n = m/M = N/Nₐ。物质的量浓度 c = n/V，体积取最终溶液的升数。标准状况下气体摩尔体积约 22.4 L/mol。</p>
 <p>常用近似相对原子质量还包括 Fe 56、Cu 64、Zn 65、Ag 108、Ba 137。做题以题目给定值为准。</p>
 <h3>怎样读一场反应</h3>
 <p>先描述看得见的现象，再画出发生变化的微粒，最后用符号表示。书写方程式时检查每种原子的个数、两侧电荷总数和反应条件。</p>
 <p>AgCl 和 BaSO₄ 常呈白色，Cu(OH)₂ 呈蓝色，Fe(OH)₃ 呈红褐色。观察颜色后，还要想想有没有其他物质会出现相似现象。</p>
 <h3>实验活动索引</h3>
 ${levels.filter(l=>l.section<0).map(l=>`<button class="activity" data-level="${l.id}"><span class="code">${l.code}</span>${l.source}　${l.topic}${icon('next',16)}</button>`).join('')}
 <h3>虚拟实验说明</h3>
 <p>画面是理想化的微粒、物质和能量示意，播放进度不表示实际反应时间。不要照画面自行混合药品、加热或制取气体。现实实验应由教师按实验室规范组织。</p>
 </section>`;
}
function searchTerm(t){
 return t.normalize('NFKC').toLowerCase().replace(/[\s·　]/g,'').replaceAll('−','-');
}
document.addEventListener('click',e=>{
 const cell=e.target.closest('[data-element]');
 if(!cell)return;
 document.querySelectorAll('[data-element]').forEach(b=>b.setAttribute('aria-pressed',String(b===cell)));
 $('elementInfo').innerHTML=elementInfo(+cell.dataset.element);
});
