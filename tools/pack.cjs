// node tools/pack.cjs   将所有资源写入可离线双击打开的 HTML，不需要 npm 依赖。
const fs=require('node:fs');
const read=path=>fs.readFileSync(path,'utf8');
const images=Object.fromEntries(['isles','crew','sky','lab'].map(name=>[name,fs.readFileSync('assets/'+name+'.png').toString('base64')]));
const inline=read('index.html')
 .replace(/<link rel="stylesheet" href="(.*?)">/,(_,file)=>'<style>\n'+read(file)+'\n</style>')
 .replace(/<script src="(.*?)"><\/script>/g,(_,file)=>{
  let js=read(file);
  if(file==='src/art.js'){
   js='const embedded='+JSON.stringify(images)+';\n'+
    'function localImage(name){const bytes=atob(embedded[name]);const buffer=new Uint8Array(bytes.length);for(let i=0;i<bytes.length;i++)buffer[i]=bytes.charCodeAt(i);return URL.createObjectURL(new Blob([buffer],{type:"image/png"}))}\n'+
    js.replace("'assets/'+file+'.png'","localImage(file)");
  }
  if(js.includes('</script>'))throw Error('嵌入代码中含有脚本结束标签 '+file);
  return '<script>\n'+js+'\n</script>';
 });
if(inline.includes('src="src/')||inline.includes("'assets/'+file"))throw Error('有资源未打包');
fs.writeFileSync('化学奇航.html',inline);
console.log('化学奇航.html  '+(Buffer.byteLength(inline)/1024/1024).toFixed(2)+' MiB');
