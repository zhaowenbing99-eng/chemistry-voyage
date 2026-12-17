// node tools/guide.cjs   将自带的课堂指南生成适合浏览器阅读和打印的版本。
const fs=require('node:fs');
const icon=fs.readFileSync('index.html','utf8').match(/<link rel="icon"[^>]*>/)?.[0]||'';
const source=fs.readFileSync('课堂使用指南.md','utf8');
const inline=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\[(.*?)\]\((.*?)\)/g,'<a href="$2">$1</a>');
const content=source.trim().split(/\n\s*\n/).map(part=>{
 if(part.startsWith('# '))return '<h1>'+inline(part.slice(2))+'</h1>';
 if(part.startsWith('## '))return '<h2>'+inline(part.slice(3))+'</h2>';
 if(part.startsWith('|')){
  const rows=part.trim().split('\n').map(r=>r.split('|').slice(1,-1).map(x=>inline(x.trim())));
  const tr=(r,tag)=>'<tr>'+r.map(s=>'<'+tag+'>'+s+'</'+tag+'>').join('')+'</tr>';
  return '<div class="wrap"><table><thead>'+tr(rows[0],'th')+'</thead><tbody>'+rows.slice(2).map(r=>tr(r,'td')).join('')+'</tbody></table></div>';
 }
 if(part.startsWith('- '))return '<ul>'+part.split('\n').map(s=>'<li>'+inline(s.slice(2))+'</li>').join('')+'</ul>';
 return '<p>'+inline(part)+'</p>';
}).join('\n');
fs.writeFileSync('课堂使用指南.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${icon}<title>化学奇航 · 课堂使用指南</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#ecf7ff;color:#163756;font:16px/1.72 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif}
main{background:#fff;max-width:1000px;margin:28px auto;border-radius:20px;padding:34px 44px;box-shadow:0 8px 24px #163a550e}
h1{margin:0 0 15px;color:#10395c;font-size:30px;line-height:1.4}h2{margin:30px 0 12px;font-size:21px;color:#076593}
a{color:#076090}nav{display:flex;gap:12px;float:right}button,nav a{font:inherit;border-radius:14px;background:#0c6398;color:#fff;padding:7px 16px;cursor:pointer;text-decoration:none;border:0}
button{background:#e5f4ff;color:#163756}li{margin:6px 0}ul{padding-left:22px}
.wrap{overflow:auto}table{min-width:600px;width:100%;border-collapse:collapse;text-align:left;font-size:15px;line-height:1.6}
td,th{vertical-align:top;border:1px solid #cddfea;padding:9px 12px}th{background:#e1f3ff;color:#104b73}td:first-child,th:first-child{width:16%;font-weight:bold}
@media(max-width:760px){main{margin:0;padding:20px}nav{float:none;margin-bottom:18px}h1{font-size:23px}}
@page{size:A4;margin:15mm}
@media print{nav{display:none}body{background:white;font-size:10.5pt}main{width:100%;padding:0;margin:0;box-shadow:none}h1{font-size:19pt}h2{font-size:14pt;margin-top:14px}td,th{padding:6px}table{min-width:0;font-size:10pt;line-height:1.45}tr,li{break-inside:avoid}h2:nth-of-type(2){break-before:page}.wrap{overflow:visible}}
</style><main><nav><a href="./化学奇航.html">打开游戏</a><button onclick="window.print()">打印指南</button></nav>${content}</main></html>`);
