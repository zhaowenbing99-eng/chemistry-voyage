'use strict';
const paths={
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16',
 book:'M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1v14',
 play:'M6 4l13 8-13 8z', pause:'M7 5v14m10-14v14',
 teacher:'M3 4h18v13H3z M8 21l4-4 4 4 M7 12l3-3 3 3 4-5',
 volume:'M11 4L6 8H3v8h3l5 4z M15 9q3 3 0 6 M18 5q7 7 0 14',
 mute:'M11 4L6 8H3v8h3l5 4z M16 9l6 6m0-6-6 6',
 full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
 shrink:'M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6',
 trophy:'M6 3h12v5q0 8-6 8T6 8zM6 5H2q0 8 5 7m11-7h4q0 8-5 7m-5 4v5m-5 0h10',
 arrow:'M4 12h16m-7-7 7 7-7 7', back:'M20 12H4m7-7-7 7 7 7', next:'M9 5l7 7-7 7',
 close:'M5 5l14 14M5 19 19 5', check:'M4 13l5 5L20 6', plus:'M4 12h16M12 4v16', minus:'M4 12h16',
 plane:'M2 14L22 3l-6 18-5-6-5 3 1-5z M11 15L22 3',
 flag:'M5 22V3m0 1q4-3 7-1t8 0v11q-4 2-8 0t-7 1',
 clock:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20m0 4v6l4 2',
 bulb:'M9 18v-1q0-1-2-3a7 7 0 1 1 10 0q-2 2-2 3v1zm1 3h4',
 replay:'M3 11a9 9 0 1 1 1 6M3 4v7h7',
 search:'M10 3a7 7 0 1 1 0 14 7 7 0 1 1 0-14m5 12 6 6',
 list:'M8 5h13M3 5h.1M8 12h13M3 12h.1M8 19h13M3 19h.1',
 flask:'M8 3h8m-6 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3 M8 14h8',
 eye:'M2 12q10-16 20 0-10 16-20 0M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 step:'M5 5l10 7-10 7zM19 5v14',
 star:'M12 2l3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5 1.2-7-5-5 7-1z',
 help:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3h.01',
 medal:'M6 3h12v10H6zM9 13l-2 8 5-3 5 3-2-8',
 pen:'M4 16L16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4'
};
function icon(name,size=21){
 return '<svg class="ico" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(['play','star'].includes(name)?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(name==='pause'?4:2.25)+'" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[name]+'"/></svg>';
}
// 在原图集上选择各自的矩形；不需要运行时裁图或联网。
const cells={
  isle1:[13,5,413,388],isle2:[439,0,402,394],isle3:[852,0,435,393],
  isle4:[0,395,430,401],isle5:[437,397,418,402],isle6:[856,391,436,406],
  isle7:[0,799,420,418],isle8:[423,801,412,416],panda:[849,799,443,418],
  plane:[10,60,407,338],crate:[484,76,281,294],ship:[835,35,417,357],
  car:[17,470,393,337],boat:[427,476,396,285],sat:[829,476,420,281],
  gold:[42,880,338,333],earth:[445,873,342,347],compass:[827,862,420,344]
};
function atlas(name){ return name.startsWith('isle')||name==='panda'?'isles':'crew' }
const textures={};
for(const file of ['sky','isles','crew','lab']){
 const img=new Image();
 img.src='assets/'+file+'.png';
 textures[file]=img;
 document.documentElement.style.setProperty('--asset-'+file,'url("'+img.src+'")');
}
function art(name,cls=''){
 const [x,y,w,h]=cells[name], [W,H]=atlas(name)==='isles'?[1292,1217]:[1254,1254];
 return '<i class="art '+cls+'" aria-hidden="true" style="aspect-ratio:'+w+'/'+h+';background-image:var(--asset-'+atlas(name)+');background-size:'+W*100/w+'% '+H*100/h+'%;background-position:'+x*100/(W-w)+'% '+y*100/(H-h)+'%"></i>';
}
function stars(n=0){
 return '<span class="stars" role="img" aria-label="获得 '+n+' 颗星">'+[0,1,2].map(i=>i<n?art('gold'):icon('star',18)).join('')+'</span>';
}
