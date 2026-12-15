'use strict';
const $=id=>document.getElementById(id);
const icons={
  heart:'<path d="M12 21 3.5 12.5C-2 6.8 6.1-.7 12 5.6 17.9-.7 26 6.8 20.5 12.5Z"/>',
  pencil:'<path d="m15 5 4 4M4 20l4.8-1 12-12a2.1 2.1 0 0 0 0-3l-.9-.9a2.1 2.1 0 0 0-3 0l-12 12Z"/>',
  undo:'<path d="M9 5 4 10l5 5M4 10h10.5a6.5 6.5 0 0 1 6.5 6.5V19"/>',
  redo:'<path d="m15 5 5 5-5 5m5-5H9.5A6.5 6.5 0 0 0 3 16.5V19"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  bookmark:'<path d="M6 3a1 1 0 0 0-1 1v17l7-4.3 7 4.3V4a1 1 0 0 0-1-1z"/>',
  frame:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h3M6 9v2m12 4h-3m3 0v-2"/>',
  down:'<path d="m6 9 6 6 6-6"/>',left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
  expand:'<path d="M8 3H4a1 1 0 0 0-1 1v4m13-5h4a1 1 0 0 1 1 1v4M3 16v4a1 1 0 0 0 1 1h4m13-5v4a1 1 0 0 1-1 1h-4"/>',
  shrink:'<path d="M8 3v5H3m13-5v5h5M8 21v-5H3m13 5v-5h5"/>',
  play:'<path d="M6.7 4.7c0-1.1 1-1.6 2-1L20 11c.8.5.8 1.5 0 2L8.7 20.3c-1 .6-2 .1-2-1Z"/>',
  pause:'<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  loop:'<path d="m16 2 4 4-4 4m4-4H7a4 4 0 0 0-4 4v1m5 11-4-4 4-4m-4 4h13a4 4 0 0 0 4-4v-1"/>',
  sliders:'<path d="M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  mountain:'<path d="M2 19 9 5l4.3 8L16 8l6 11H2Zm11.3-6L16 18.9M6.5 10l2.2 1.5 2.7-2"/>',
  waves:'<path d="M2 6q2.5 2.5 5 0t5 0 5 0 5 0M2 12q2.5 2.5 5 0t5 0 5 0 5 0M2 18q2.5 2.5 5 0t5 0 5 0 5 0"/>',
  palette:'<path d="M12 2a10 10 0 1 0 0 20c2.4 0 3.2-1.4 2.1-3.5a2 2 0 0 1 1.9-3H18a4.2 4.2 0 0 0 4-4.2C22 6.5 17.5 2 12 2Z"/><g fill="currentColor" stroke="none"><circle cx="6.8" cy="12" r="1.25"/><circle cx="9.3" cy="7.5" r="1.25"/><circle cx="14" cy="6.8" r="1.25"/><circle cx="17.7" cy="10.1" r="1.25"/></g>',
  shapes:'<path d="m12 3 5 8H7Z"/><rect x="3" y="14" width="7" height="7" rx="1"/><circle cx="17.5" cy="17.5" r="3.5"/>',
  layers:'<path d="m12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  shuffle:'<path d="M3 6h2.5c5.5 0 7 12 13 12H21l-3.5-3.5M21 18l-3.5 3.5M3 18h2.5c2.2 0 3.8-2 4.5-3m4-6c1-1.6 2.5-3 4.5-3H21l-3.5-3.5M21 6l-3.5 3.5"/>',
  swap:'<path d="M4 7h16l-4-4m4 14H4l4 4"/>',reset:'<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
  check:'<path d="m5 12 4 4L19 6"/>',x:'<path d="m6 6 12 12M6 18 18 6"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="1.5"/><path d="m21 14-4-4L6 21"/>',
  video:'<rect x="2" y="5" width="14" height="14" rx="2"/><path d="m16 10 6-4v12l-6-4"/>',
  folder:'<path d="M3 18V6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2M4 20l2-8a1 1 0 0 1 1-1h15l-2 8a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2"/>',
  more:'<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></g>'
};
function icon(name,cls=''){return '<svg aria-hidden="true" class="'+cls+'" viewBox="0 0 24 24">'+icons[name]+'</svg>'}
document.querySelectorAll('i[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
document.querySelectorAll('button[title]').forEach(b=>b.setAttribute('aria-label',b.title));
const config={
  smooth:['Сглаживание',0,100,1,'%'], scale:['Масштаб',35,240,1,'%'], detail:['Детализация',0,100,1,'%'], warp:['Искажение',0,100,1,'%'],
  density:['Плотность',5,80,1,''], width:['Толщина',.2,6,.1,' px'], opacity:['Непрозрачность',0,100,1,'%'],
  rotation:['Поворот',-180,180,1,'°'],stretch:['Растяжение',40,250,1,'%'],tone:['Высота',-100,100,1,'%'],
  x:['Сдвиг по X',-300,300,1,'%'],y:['Сдвиг по Y',-300,300,1,'%'],
  major:['Шаг выделения линий',0,12,1,''],accent:['Толщина выделенных',1,4,.05,'×'],
  duration:['Длина цикла',1,60,1,' с'],strength:['Интенсивность',0,100,1,'%'],
  zoom:['Увеличение',50,300,25,'%'],seed:['Номер варианта',0,999999,1,'']
};
const options={type:['hills','waves','crater','ridge'],fill:['flat','gradient','bands'],dash:['solid','dash','dots'],motion:['flow','lift','orbit','drift','pulse'],speed:[.25,.5,.75,1,1.5,2,3],aspect:Array.from($('aspect').options,x=>x.value),size:[720,1080,1280,1920,2560,3840,4096]};
const swatches=[['line','Линии'],['low','Низины'],['high','Вершины']];
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const isHex=s=>typeof s==='string'&&/^#[a-fA-F0-9]{6}$/.test(s);
function normalize(k,v){
  if(config[k]){
    const [,lo,hi,step]=config[k];
    if(!Number.isFinite(+v))return Terrain.defaults[k];
    return clamp(+((Math.round(+v/step)*step).toFixed(2)),lo,hi);
  }
  if(options[k])return options[k].includes(v)?v:Terrain.defaults[k];
  return isHex(v)?v:Terrain.defaults[k]
}
function clean(o){
  const res={};
  for(let k in Terrain.defaults)res[k]=normalize(k,o[k]??Terrain.defaults[k]);
  res.name=(typeof o.name==='string'?o.name.trim().slice(0,55):'')||'Новый узор';
  res.zoom=normalize('zoom',o.zoom??100);
  res.phase=clamp(+o.phase||0,0,1);
  res.preset=Number.isInteger(o.preset)?o.preset:-1;
  return res
}
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('isoline2.'+key))??fallback}catch{return fallback}};
const write=(key,o)=>{try{localStorage.setItem('isoline2.'+key,JSON.stringify(o));return true}catch{return false}};
let s=clean(read('work',{preset:0})), saved=read('collection',[]).map(o=>({...clean(o),id:String(o.id)})), selectedId=null;
let back=[],forward=[],pending=null,autosave,toastTimer,phase=s.phase,playing=false,loop=true,prevFrame=0,zoom=s.zoom;
let galleryMode='presets',viewDirty=true,animFrame=0,interaction=false,settleTimer,canvasScale=1;
function toast(message){clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=message;toastTimer=setTimeout(()=>$('toast').hidden=true,3200)}
function current(){return {...s,phase}}
function remember(){clearTimeout(autosave);autosave=setTimeout(()=>write('work',current()),220)}
window.addEventListener('pagehide',()=>write('work',current()));
function historyUI(){
  $('mobileUndo').disabled=$('undo').disabled=!back.length;
  $('mobileRedo').disabled=$('redo').disabled=!forward.length
}
function start(){if(!pending)pending=current()}
function commit(){
  if(!pending)return;
  if(Object.keys(s).some(k=>k!=='phase'&&pending[k]!==s[k])){
    back.push(pending);if(back.length>100)back.shift();
    forward=[];historyUI();
  }
  pending=null;remember()
}
function restore(o){
  pause();s=clean(o);phase=s.phase;zoom=s.zoom;selectedId=null;
  sync();resize();remember()
}
function historyMove(from,to){
  commit();if(!from.length)return;
  to.push(current());restore(from.pop());historyUI()
}
$('mobileUndo').onclick=$('undo').onclick=()=>historyMove(back,forward);
$('mobileRedo').onclick=$('redo').onclick=()=>historyMove(forward,back);
function change(property,value,quick=false){
  start();
  s[property]=normalize(property,value);
  if(!['aspect','speed','size','duration','strength','motion'].includes(property)){s.preset=-1;selectedId=null;refreshActive()}
  if(property==='aspect'||property==='zoom'){zoom=s.zoom;resize()}
  syncOne(property);requestDraw(quick);remember()
}
function set(property,value){change(property,value);commit()}
function createSliders(parent,keys){
  $(parent).innerHTML=keys.map(k=>{
    const [label,min,max,step,suffix]=config[k];
    return '<div class="control"><label for="r-'+k+'">'+label+'</label><label class="output"><input id="n-'+k+'" aria-label="'+label+', значение" type="number" step="'+step+'" min="'+min+'" max="'+max+'" inputmode="'+(step<1?'decimal':'numeric')+'"><span>'+suffix+'</span></label><input id="r-'+k+'" aria-label="'+label+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'"></div>'
  }).join('');
  keys.forEach(k=>{
    const r=$('r-'+k), n=$('n-'+k);
    r.oninput=()=>change(k,+r.value,true);
    r.onchange=()=>{commit();requestDraw()};
    r.onpointerup=r.onpointercancel=()=>commit();
    r.ondblclick=()=>set(k,Terrain.defaults[k]);
    n.onfocus=()=>n.select();
    n.onchange=()=>{if(n.value)set(k,+n.value);syncOne(k)};
    n.onkeydown=e=>{if(e.key==='Enter')n.blur()};
    n.oninput=()=>{n.style.setProperty('--len',Math.max(3,n.value.length+1));if(n.value&&n.validity.valid)change(k,+n.value,true)};
    n.onblur=()=>{syncOne(k);commit()};
    syncOne(k)
  })
}
function percent(el,value){el.style.setProperty('--pos',value+'%')}
function syncOne(k){
  if($('r-'+k)){
    const [,min,max]=config[k],n=$('n-'+k),r=$('r-'+k);
    r.value=s[k];percent(r,100*(s[k]-min)/(max-min));
    if(document.activeElement!==n){n.value=s[k];n.style.setProperty('--len',String(s[k]).replace('.','').length+(String(s[k]).includes('.')?.55:0)+.16)}
  }
  if($(k)&&$(k).tagName==='SELECT')$(k).value=s[k];
  if(k==='seed')$('seed').value=s.seed;
  if(k==='major'&&$('r-accent'))$('r-accent').parentElement.hidden=s.major===0
  if(k==='speed')$('speedLabel').textContent=String(s.speed).replace('.',',')+'×';
  if(k==='aspect')$('aspectLabel').textContent=s.aspect;
  if(['duration','speed'].includes(k))updateTime();
  if(k==='fill'){
    $('row-high').hidden=s.fill==='flat';$('label-low').textContent=s.fill==='flat'?'Фон':'Низины';
    $('reverse').title=s.fill==='flat'?'Поменять фон и линии местами':'Поменять цвета заливки местами';
    $('reverse').setAttribute('aria-label',$('reverse').title);
  }
  if($('color-'+k)){
    $('color-'+k).value=s[k];$('chip-'+k).style.backgroundColor=s[k];$('hex-'+k).value=s[k].toUpperCase()
  }
}
function sync(){
  $('projectName').textContent=s.name;
  for(let key in s)syncOne(key);
  refreshActive();updateTime();requestDraw()
}
for(const [k,name] of swatches){
  $('colors').insertAdjacentHTML('beforeend','<div class="colorrow" id="row-'+k+'"><label id="label-'+k+'" for="color-'+k+'">'+name+'</label><div class="hex"><label class="colorpicker" id="chip-'+k+'"><input id="color-'+k+'" type="color"></label><input id="hex-'+k+'" class="hextext" aria-label="'+name+', HEX" maxlength="7" spellcheck="false"></div></div>');
  const picker=$('color-'+k),text=$('hex-'+k);
  picker.oninput=()=>change(k,picker.value,true);picker.onchange=picker.onblur=()=>commit();
  text.onfocus=()=>text.select();
  text.oninput=()=>{let code='#'+text.value.replace(/^#/,'');if(isHex(code))change(k,code)};
  text.onchange=text.onblur=()=>{commit();syncOne(k)};
  text.onkeydown=e=>{if(e.key==='Enter')text.blur()}
}
for(const k of ['aspect','speed','type','dash','fill'])$(k).onchange=()=>set(k,k==='speed'?+$(k).value:$(k).value);
$('seed').onchange=()=>{if($('seed').value)set('seed',+$('seed').value);syncOne('seed')};
$('seed').onkeydown=e=>{if(e.key==='Enter')$('seed').blur()};
$('random').onclick=()=>set('seed',Math.floor(Math.random()*99000+1000));
$('changeColors').onclick=()=>{
  const pool=Terrain.presets.filter(o=>o.low!==s.low);
  const choice=pool[Math.floor(Math.random()*pool.length)];
  ['line','low','high'].forEach(k=>change(k,choice[k]));commit()
};
$('reverse').onclick=()=>{let v=s.low,k=s.fill==='flat'?'line':'high';change('low',s[k]);change(k,v);commit()};
$('reset').onclick=()=>{start();restore({name:s.name,preset:0,aspect:s.aspect,size:s.size});commit();$('controls').scrollTop=0};
createSliders('terrainSliders',['scale','smooth','detail','warp']);
createSliders('lineSliders',['density','width','opacity']);
createSliders('shapeSliders',['rotation','stretch','tone','x','y']);
createSliders('styleSliders',['major','accent']);
function ratio(){const [a,b]=s.aspect.split(':');return +a/+b}
function dims(size=s.size,r=ratio()){
  const even=x=>2*Math.round(x/2);
  return r>=1?[size,even(size/r)]:[even(size*r),size]
}
const canvas=$('preview'),ctx=canvas.getContext('2d',{alpha:false});
function resize(){
  const r=ratio();
  $('workspace').style.setProperty('--ratio',r);
  const stage=$('stage'),maxW=stage.clientWidth,maxH=stage.clientHeight;
  const w=Math.min(maxW,maxH*r),h=w/r;
  if(!w||!h)return;
  $('sheet').style.width=w+'px';$('sheet').style.height=h+'px';
  const baseWidth=Math.min(maxW,Math.max(w,maxH*16/9,500));
  $('workspace').style.setProperty('--bar-width',baseWidth+'px');
  $('resolution').textContent=dims().join(' × ');
  canvasScale=Math.min(Math.max(window.devicePixelRatio||1,1.4),2.6,2450/Math.max(w,h));
  const dw=Math.round(w*canvasScale),dh=Math.round(h*canvasScale);
  if(canvas.width!==dw||canvas.height!==dh){canvas.width=dw;canvas.height=dh}
  $('zoomValue').textContent=zoom+'%';$('zoomIn').disabled=zoom>=300;$('zoomOut').disabled=zoom<=50;
  requestDraw()
}
new ResizeObserver(resize).observe($('stage'));
function requestDraw(quick=false){
  viewDirty=true;
  if(quick){interaction=true;clearTimeout(settleTimer);settleTimer=setTimeout(()=>{interaction=false;requestDraw()},140)}
  if(!animFrame)animFrame=requestAnimationFrame(draw)
}
function draw(now){
  animFrame=0;
  if(playing){
    if(prevFrame)phase+=(now-prevFrame)/(1000*s.duration)*s.speed;
    prevFrame=now;
    if(phase>=1){if(loop)phase%=1;else{phase=1;pause()}}
    updateTime();viewDirty=true;
  }
  if(viewDirty&&canvas.width&&canvas.height){
    const moving=playing||interaction;
    const resolution=Math.round((moving?122:250)*clamp(Math.pow(100/s.scale,.6),.95,1.8));
    const state=zoomed(s);
    Terrain.render(ctx,state,phase,resolution);viewDirty=false
  }
  if(playing)requestDraw()
}
function updateTime(){
  const time=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
  $('time').textContent=time(phase*s.duration);$('duration').textContent=time(s.duration);
  $('scrub').value=phase*10000;percent($('scrub'),phase*100)
}
function playUI(){
  const b=$('play'); b.innerHTML=icon(playing?'pause':'play');b.title=playing?'Пауза (Пробел)':'Воспроизвести (Пробел)';b.setAttribute('aria-label',b.title)
}
function pause(){playing=false;prevFrame=0;playUI();remember();requestDraw()}
function togglePlay(){if(playing)return pause();if(phase>=1)phase=0;playing=true;prevFrame=0;playUI();requestDraw()}
$('play').onclick=togglePlay;
$('loop').onclick=()=>{loop=!loop;$('loop').setAttribute('aria-pressed',loop)};
$('scrub').oninput=()=>{if(playing)pause();phase=+$('scrub').value/10000;updateTime();requestDraw(true);remember()};
$('zoomIn').onclick=()=>set('zoom',zoom+25);
$('zoomOut').onclick=()=>set('zoom',zoom-25);
$('zoomValue').onclick=()=>set('zoom',100);
$('expand').onclick=()=>{
  const active=document.body.classList.toggle('focus');
  $('expand').innerHTML=icon(active?'shrink':'expand');$('expand').title=active?'Выйти из просмотра':'На весь экран';$('expand').setAttribute('aria-label',$('expand').title);resize()
};
let pan=null;
canvas.onpointerdown=e=>{
  if(pan||e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);
  pan={id:e.pointerId,x:e.clientX,y:e.clientY,a:s.x,b:s.y}
};
canvas.onpointermove=e=>{
  if(!pan||pan.id!==e.pointerId)return;
  const dx=e.clientX-pan.x,dy=e.clientY-pan.y;
  if(!pan.dragged&&Math.hypot(dx,dy)<2)return;
  pan.dragged=true;
  const k=145.5*100/s.scale*100/zoom/Math.sqrt(canvas.clientWidth*canvas.clientHeight),theta=(s.rotation-18)*Math.PI/180+(s.motion==='orbit'?phase*2*Math.PI:0);
  change('x',pan.a-(dx*Math.cos(theta)+dy*Math.sin(theta))*k*100/s.stretch,true);
  change('y',pan.b-(dy*Math.cos(theta)-dx*Math.sin(theta))*k,true);
};
canvas.onlostpointercapture=()=>{if(pan?.dragged)commit();pan=null};
document.addEventListener('visibilitychange',()=>{prevFrame=0});
function refreshActive(){
  document.querySelectorAll('.tile').forEach((el,i)=>{
    const selected=galleryMode==='presets'?s.preset===i:selectedId===el.dataset.id;
    el.classList.toggle('selected',selected);el.firstElementChild.setAttribute('aria-pressed',selected)
  })
}
function galleryScroll(){
  const box=$('gallery');$('previous').disabled=box.scrollLeft<=1;
  $('next').disabled=box.scrollLeft+box.clientWidth>=box.scrollWidth-1;
}
$('gallery').onscroll=galleryScroll;
new ResizeObserver(galleryScroll).observe($('gallery'));
function slide(dir){const box=$('gallery');box.scrollBy({left:dir*(box.clientWidth+4),behavior:'smooth'})}
$('previous').onclick=()=>slide(-1);$('next').onclick=()=>slide(1);
let galleryVersion=0;
function gallery(mode){
  galleryMode=mode;const built=mode==='presets',items=built?Terrain.presets:saved;
  $('presetsTab').classList.toggle('active',built);$('myTab').classList.toggle('active',!built);
  const box=$('gallery');box.innerHTML='';box.scrollLeft=0;box.classList.toggle('empty',!items.length);
  if(!items.length)box.textContent='Нажмите «Сохранить», чтобы добавить сюда первый узор.';
  const version=++galleryVersion;
  items.forEach((item,i)=>{
    let tile=document.createElement('div');tile.className='tile';tile.dataset.id=item.id||'';
    const b=document.createElement('button');b.innerHTML='<canvas width="336" height="184"></canvas><span></span>'+icon('check','check');
    b.querySelector('span').textContent=item.name;b.title=item.name;
    b.onclick=()=>{
      start();
      if(built)restore({...item,preset:i,aspect:s.aspect,size:s.size,name:s.name});
      else {restore(item);selectedId=item.id;refreshActive()}
      commit();
    };
    tile.append(b);
    if(!built){
      const more=document.createElement('button');more.className='manage';more.title='Управление узором';more.setAttribute('aria-label',more.title);more.innerHTML=icon('more');
      more.onclick=()=>manage(item);tile.append(more)
    }
    box.append(tile);
    const paint=()=>{
      if(version!==galleryVersion)return;
      const thumbnail=b.querySelector('canvas'),ctx=thumbnail.getContext('2d');
      Terrain.render(ctx,zoomed({...item,width:Math.max(item.width,3.8)}),item.phase||0,94)
    };
    if(i<6)paint();else setTimeout(paint,100+30*i);
  });
  refreshActive();galleryScroll()
}
$('presetsTab').onclick=()=>gallery('presets');$('myTab').onclick=()=>gallery('mine');
function mobilePanel(showStyles){
  document.body.classList.toggle('styles',showStyles);
  $('mobileSettings').classList.toggle('active',!showStyles);$('mobileStyles').classList.toggle('active',showStyles);
  galleryScroll()
}
$('mobileSettings').onclick=()=>mobilePanel(false);$('mobileStyles').onclick=()=>mobilePanel(true);
sync();historyUI();resize();gallery('presets');

// Named snapshots are local. A small versioned JSON file lets them travel.
const dialog=$('dialog');
let abortExport=null,previewURL=null;
function modal(title,content){
  $('modal').innerHTML='<div class="modalTitle"><h2 id="modalHeading"></h2><button class="icon" id="close" aria-label="Закрыть">'+icon('x')+'</button></div>'+content;
  $('modalHeading').textContent=title;
  $('close').onclick=()=>dialog.close();
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0
}
$('support').onclick=()=>{
  const address='84KTxqtnF1dVoU5ayU6Fsj9RGDyZ2GRfXQEZduWCBgip4E1TpvuEAE2c3XEPGTPxvsGoFK6SWoPfhTymo4bA3oSjMgPcWvx';
  const native=typeof fileHost!=='undefined' && fileHost;
  modal('Поддержать автора',`
    <p>Спасибо, что пользуетесь «Изолиниями»! Можно отправить любую сумму в Monero (XMR). Все функции бесплатны.</p>
    <img class="xmrQR" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAeoAAAHqAQAAAADjFjCXAAAERUlEQVR4nO2dQY6jOhCGv3og9dJIfYAcxdwsmiPNDfBRcoCRYNkSqN7CLjA9bxVodedRtUgC5pMTqVR2/S47ohyw9M8RGhx33HHHHXfccccdPxeXYi3STyLSA9KzCElEgEVKw2SP9uf17vjV8Da/xQFgeod0U4Cl1dSNCuFPS+obJXXNLNDMAMgpvTt+TRxVVSWOQBwb1YFG8ycdG1XVGaBRomq+V10OL/3bHf8puNx1RgeWMq6KvGm+TB1I/7W9O34NvP10rUnKQCrxNyhTJ8TxfRZYPj/83V/e8RfFzZGCAhNA+CMQRiDMrRAUSV0D8XeLMkGtK7/0b3f8m/EkIiIdyP3xpsRHC0z2KY4ANCp9HnVFTu3d8YvhOdbV4St8COk2o6lryiWAptuHlJh4Wu+OXxOvclgdgJy5DpBTWgjWqqMlt0OY8RzW8QOmqqo6hPye3SzrJVFn7HJ1zFCElIK99G93/Ltwi3WbLJejmfnfwBrmdH/Pvc7xp80inMW1AYAwo6qztWZZeEZ1pGpwr3P8CJ6z1KldVeJGSfKmJGkhjktOKaQPqtJPbyr9ib07fjHcghZl9Ss7XLFmndI1Fg5p1AKexzrHn7VtXmcOt87raMwdt8w1J7J4Duv4EbMcdiYnsvkTVNpw8bU14VjzWvc6x58zc6CZnWhH7XrRhJQcBKO61zl+xGwddurQdJtbiQpbGZ21vmt+iePSKiytntK749fEa21krZurhBTdJRIW9TzWOX7ILJvQShvOLZVAZ2tjObkYvKrT8WNWotZWIzzaclee3O30kkKMeA7r+GFcpINSXxI+qv04cn+06BA+RKQrY630Yd7jB3t3/Gp4lcPutkwARa+DrTYg6yquEjt+Bi49a9KQC+qK68ldNddywiQC05tKv079fsSXd/zlcLY5XHVvyC/bljFq0U7XqZ/HOsefMhs5V/V3BLDFWKvltKfj/mH3OseP4FNLHkPTbSsetjQjdeaEAyD3h++bcPyQfVZJynLrqtLZCKulqq7Ixx7rHD+Ki9xU86awVbTLYS6X1oUZkrSIdI2qjouU6s+f8OUdfzl8H+t2NU9r5lCes8ITr2B3/JTVf4mDIvHRzjB1CCyiSczhyr2G3BrH7qTeHb8mvqrERQIGK+OkKq0bNyEFbJrnsc7xZ624T76wZYnqiKegtf/B2upe5/izZufX2WJDLq1LN0UIM0JYWk29pRRxACHMXl/n+GF8O6vTlJNydJgOU1vi2q8OTNdr9/jB3h2/KF4vS5jFR4vcxyZvT5T7o2Ur9zy1d8cvhv99VmfQanK35RX/tWXR53WOn4KXQ6/DDKmzm3FcRHoW2VYupP+K3h2/KF7mcKaSELbCO9BfHev5sV/Ru+OXwOt9E1qNsPVyfzXri1tpp4+wjj9t2euKWWlnpchVel25V5bK3Oscf9bE/73Occcdd9xxxx13/H+B/wvqN/cLbkbyaAAAAABJRU5ErkJggg==" alt="QR-код для перевода Monero автору">
    <label class="field">Адрес в сети Monero
      <textarea id="xmrAddress" readonly spellcheck="false">${address}</textarea>
    </label>
    <button id="copyXmr" class="btn primary">Скопировать адрес</button>
    <p id="copyStatus" role="status"></p>
    ${native?'':'<a id="openWallet" href="monero:'+address+'">Открыть в кошельке Monero ↗</a>'}
  `);
  const field=$('xmrAddress'),status=$('copyStatus');
  field.onclick=()=>field.select();
  $('copyXmr').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(address);
    }catch{
      field.focus();
      field.select();
      let copied=false;
      try{copied=document.execCommand('copy')}catch{}
      if(!copied){status.textContent='Выделите адрес и выберите «Скопировать» в меню устройства.';return}
    }
    status.textContent='Адрес скопирован. Перед отправкой сверьте его в кошельке.'
  }
};
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>{
  abortExport?.abort();abortExport=null;commit();
  if(previewURL){URL.revokeObjectURL(previewURL);previewURL=null}
  $('modal').replaceChildren()
};
function safeName(name){return name.replace(/[^\p{L}\p{N}\-_. ]+/gu,'').trim()||'Изолинии'}
function download(blob,name){
  const a=document.createElement('a'),url=URL.createObjectURL(blob);
  a.href=url;a.download=safeName(name);document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),120000)
}
function projectFile(o){
  download(new Blob([JSON.stringify({app:'isoline',version:1,pattern:clean(o)},null,2)],{type:'application/json'}),o.name+'.json')
}
$('import').onclick=()=>$('importInput').click();
$('importInput').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    if(file.size>50000)throw new Error();
    const data=JSON.parse(await file.text());
    if(data.app!=='isoline'||data.version!==1||!Number.isFinite(data.pattern?.seed))throw new Error();
    start();restore(data.pattern);commit();toast('Узор открыт. Нажмите «Сохранить», чтобы добавить его в коллекцию.')
  }catch{toast('Выберите файл JSON, сохранённый в «Изолиниях».')}
  e.target.value=''
};
function changeName(saving){
  pause();
  modal(saving?'Сохранить узор':'Название узора',
    '<label class="field">Название<input type="text" id="nameInput" maxlength="55" autocomplete="off"></label>'+
    (saving?'<p>Узор и выбранный кадр останутся в разделе «Мои узоры» в этом браузере.</p>':'')+
    '<button class="btn primary" id="confirmName">'+(saving?icon('bookmark')+'Сохранить':'Готово')+'</button>'+
    (saving?'<button class="btn" id="projectFile">'+icon('download')+'Скачать настройки JSON</button>':''));
  const name=$('nameInput');name.value=s.name==='Новый узор'&&saving?'Узор '+s.seed:s.name;name.focus();name.select();
  name.onkeydown=e=>{if(e.key==='Enter')$('confirmName').click()};
  if(saving)$('projectFile').onclick=()=>projectFile({...current(),name:name.value.trim()||s.name});
  $('confirmName').onclick=()=>{
    if(!name.value.trim()){name.focus();return}
    const title=name.value.trim();
    if(saving){
      const o={...current(),name:title,id:Date.now().toString(36)};
      if(!write('collection',[o,...saved])){
        $('modal').querySelector('p').textContent='Не удалось сохранить в браузере. Скачайте настройки в файл JSON.';return
      }
      selectedId=o.id;saved.unshift(o);gallery('mine');mobilePanel(true);toast('Сохранено в «Мои узоры»')
    }
    start();s.name=title;sync();commit();dialog.close()
  }
}
$('title').onclick=()=>changeName(false);
$('save').onclick=()=>changeName(true);
function manage(item){
  modal(item.name,'<button id="openItem" class="btn primary">Открыть узор</button><button id="fileItem" class="btn">'+icon('download')+'Скачать настройки JSON</button><button id="deleteItem" class="btn danger">Удалить из коллекции</button>');
  $('openItem').onclick=()=>{start();restore(item);selectedId=item.id;commit();refreshActive();dialog.close()};
  $('fileItem').onclick=()=>projectFile(item);
  $('deleteItem').onclick=()=>{
    modal('Удалить узор?','<p>Узор исчезнет из коллекции в этом браузере.</p><div class="inline"><button class="btn" id="cancelDelete">Отмена</button><button class="btn danger" id="yesDelete">Удалить</button></div>');
    $('cancelDelete').onclick=()=>dialog.close();
    $('yesDelete').onclick=()=>{
      const next=saved.filter(o=>o.id!==item.id);
      if(write('collection',next)){saved=next;gallery('mine');dialog.close()}
      else $('modal').querySelector('p').textContent='Не удалось изменить коллекцию.'
    }
  }
}
function selectField(id,label,choices,value){
  const options=choices.map(item=>{const [key,text]=Array.isArray(item)?item:[item,item];return '<option value="'+key+'"'+(key===value?' selected':'')+'>'+text+'</option>'}).join('');
  return '<label class="field">'+label+'<span class="selectWrap"><select id="'+id+'">'+options+'</select></span></label>'
}
const motions=[['flow','Течение'],['lift','Подъём и спад'],['drift','Смещение'],['pulse','Пульсация'],['orbit','Вращение']];
$('motionOptions').onclick=$('duration').onclick=()=>{
  modal('Анимация',selectField('motion','Движение',motions,s.motion)+'<div class="sliders" id="motionSliders"></div><p id="motionNote"></p><button class="btn primary" id="watch">'+icon('play')+'Смотреть</button>');
  createSliders('motionSliders',['duration','strength']);
  function describeMotion(){
    const fixed=s.motion==='orbit';
    $('r-strength').parentElement.hidden=fixed;
    $('motionNote').textContent='При скорости '+$('speedLabel').textContent+' один цикл займёт '+secondsLabel(s.duration/s.speed)+'.';
  }
  $('motion').onchange=()=>{set('motion',$('motion').value);describeMotion()};
  $('motionSliders').oninput=describeMotion;describeMotion();
  $('watch').onclick=()=>{dialog.close();if(!playing)togglePlay()}
};
function secondsLabel(n){return (+n.toFixed(2)).toLocaleString('ru-RU')+' с'}
function zoomed(state){
  const factor=(state.zoom||100)/100;
  return {...state,scale:state.scale*factor,width:state.width*factor}
}
function resolutionChoices(video){
  let sizes=video?[720,1080,1280,1920]:[720,1080,1280,1920,2560,3840,4096];
  return sizes.map(n=>[n,dims(n).join(' × ')+' px'])
}
let pickedImage='png',pickedVideo='mp4',pickedFPS=30,alpha=false,job=0;
function exportMenu(video=false){
  pause();
  modal('Экспорт','<div class="segment"><button id="imageTab">'+icon('image')+'Изображение</button><button id="videoTab">'+icon('video')+'Видео</button></div><div id="exportOptions"></div><button id="startExport" class="btn primary"></button>');
  $('imageTab').onclick=()=>switchExport(false);$('videoTab').onclick=()=>switchExport(true);
  switchExport(video)
}
$('export').onclick=()=>exportMenu();
function switchExport(video){
  const token=++job;
  const btn=$('startExport'),content=$('exportOptions');
  $('imageTab').classList.toggle('active',!video);$('videoTab').classList.toggle('active',video);
  const size=video?Math.min(s.size,1920):s.size;
  const dimensions=selectField('pixels','Разрешение',resolutionChoices(video),size);
  if(!video){
    const labels=[['png','PNG'],['jpg','JPG'],['webp','WebP'],['svg','SVG']];
    content.innerHTML=selectField('format','Формат',labels,pickedImage)+dimensions+
      '<label class="checkrow" id="alphaRow"><input id="alpha" type="checkbox">Только линии на прозрачном фоне</label><p>Будет сохранён текущий кадр без элементов редактора.</p>';
    $('alpha').checked=alpha;$('alpha').onchange=()=>alpha=$('alpha').checked;
    btn.disabled=false;
    const refresh=()=>{
      pickedImage=$('format').value;$('alphaRow').hidden=pickedImage==='jpg';
      btn.innerHTML=icon('download')+'Скачать '+pickedImage.toUpperCase()
    };
    $('format').onchange=refresh;refresh();
    btn.onclick=()=>makeImage(+$('pixels').value);
  }else{
    const seconds=Math.min(60,s.duration/s.speed);
    const durations=[...new Set([seconds,1,3,5,8,10,12,15,20,30,45,60])].sort((a,b)=>a-b).map(n=>[n,secondsLabel(n)]);
    content.innerHTML=selectField('motion','Движение',motions,s.motion)+dimensions+
      '<div class="inline">'+selectField('length','Длительность',durations,seconds)+selectField('fps','Частота кадров',[[24,'24 кадр/с'],[30,'30 кадр/с'],[60,'60 кадр/с']],pickedFPS)+'</div>'+
      '<div id="videoFormat"></div><p id="movieHint">Проверка форматов…</p>';
    $('motion').onchange=()=>set('motion',$('motion').value);
    btn.innerHTML=icon('video')+'Создать видео';
    let operation=0;
    async function checkFormat(){
      const sequence=++operation;
      btn.disabled=true;
      const [w,h]=dims(+$('pixels').value);
      pickedFPS=+$('fps').value;
      const list=await Movie.formats(w,h,pickedFPS);
      if(sequence!==operation||token!==job||!$('videoFormat'))return;
      if(!list.length){$('videoFormat').innerHTML='';$('movieHint').textContent='Браузер не поддерживает запись в этом режиме. Уменьшите разрешение или откройте редактор в другом браузере.';return}
      if(!list.includes(pickedVideo))pickedVideo=list[0];
      $('videoFormat').innerHTML=selectField('videoExt','Формат',list.map(x=>[x,x==='mp4'?'MP4':'WebM']),pickedVideo);
      $('videoExt').onchange=()=>pickedVideo=$('videoExt').value;
      $('movieHint').textContent='Один плавный цикл с выбранного кадра. Оставьте вкладку открытой до готовности видео.';
      btn.disabled=false
    }
    $('pixels').onchange=$('fps').onchange=checkFormat;checkFormat();
    btn.onclick=()=>makeVideo(+$('pixels').value,+$('length').value)
  }
}
function exportError(video){
  modal('Не удалось создать файл','<p>Попробуйте уменьшить разрешение или выбрать другой формат.</p><button id="again" class="btn primary">Вернуться к экспорту</button>');
  $('again').onclick=()=>exportMenu(video)
}
async function makeImage(size){
  const btn=$('startExport');btn.disabled=true;btn.textContent='Подготовка…';
  const [w,h]=dims(size),format=pickedImage,state=zoomed(current()),transparent=alpha&&format!=='jpg';
  const ticket=++job;
  await new Promise(resolve=>setTimeout(resolve,30));
  if(!dialog.open||job!==ticket)return;
  try{
    let blob;
    if(format==='svg')blob=new Blob([Terrain.svg(state,phase,w,h,transparent)],{type:'image/svg+xml'});
    else{
      const out=document.createElement('canvas');out.width=w;out.height=h;
      Terrain.render(out.getContext('2d'),state,phase,Math.round(325*clamp(100/state.scale,1,1.8)),transparent);
      const mime='image/'+(format==='jpg'?'jpeg':format);
      blob=await new Promise(r=>out.toBlob(r,mime,.98));
      if(!blob||blob.type!==mime)throw new Error('Формат не поддерживается')
    }
    if(!dialog.open||job!==ticket)return;
    s.size=size;resize();remember();
    const filename=s.name+'-'+w+'x'+h+'.'+format;
    download(blob,filename);
    if(isTouchShare(blob,filename))ready(blob,filename,false);
    else{dialog.close();toast(format.toUpperCase()+' · '+w+' × '+h+' px')}
  }catch{if(ticket===job&&dialog.open)exportError(false)}
}
function isTouchShare(blob,name){
  if(!navigator.canShare||!navigator.share||!navigator.maxTouchPoints)return false;
  try{return navigator.canShare({files:[new File([blob],name,{type:blob.type})]})}catch{return false}
}
function ready(blob,filename,video){
  const canShare=isTouchShare(blob,filename);
  previewURL=URL.createObjectURL(blob);
  modal(video?'Видео готово':'Изображение готово',(video?'<video id="media" controls playsinline loop muted autoplay></video>':'<img id="media" alt="Готовое изображение">')+
    '<p id="fileSize"></p><button id="saveFile" class="btn primary">'+icon('download')+'Скачать '+(filename.endsWith('.webm')?'WebM':filename.split('.').pop().toUpperCase())+'</button>'+
    (canShare?'<button id="shareFile" class="btn">Поделиться</button>':''));
  const media=$('media');media.src=previewURL;
  $('fileSize').textContent=filename+' · '+(blob.size/1048576).toFixed(2).replace('.',',')+' МБ';
  $('saveFile').onclick=()=>download(blob,filename);
  if(canShare)$('shareFile').onclick=async()=>{
    try{await navigator.share({files:[new File([blob],safeName(filename),{type:blob.type})]})}
    catch(e){if(e.name!=='AbortError')$('fileSize').textContent='Используйте кнопку «Скачать», чтобы сохранить файл.'}
  }
}
async function makeVideo(size,seconds){
  const [w,h]=dims(size),format=pickedVideo,state=zoomed(current());
  const run=new AbortController();abortExport=run;
  modal('Создаём видео','<progress id="progress" value="0" max="1"></progress><p id="movieStatus"></p><button class="btn" id="cancelVideo">Отменить</button>');
  $('cancelVideo').onclick=()=>dialog.close();
  const update=value=>{
    if(run.signal.aborted||!$('progress'))return;
    $('progress').value=value;$('movieStatus').textContent=Math.round(value*100)+'%  ·  '+w+' × '+h+'  ·  '+secondsLabel(seconds)+'  ·  '+format.toUpperCase()
  };
  update(0);
  try{
    const blob=await Movie.create(state,phase,w,h,seconds,pickedFPS,format,update,run.signal);
    if(!run.signal.aborted&&dialog.open){
      abortExport=null;
      ready(blob,s.name+'-'+w+'x'+h+'.'+format,true)
    }
  }catch(e){if(!run.signal.aborted&&dialog.open)exportError(true)}
}
document.addEventListener('keydown',e=>{
  if(dialog.open||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;
  if(e.code==='Escape'&&document.body.classList.contains('focus'))$('expand').click();
  if(e.code==='Space'&&(!e.target.closest('button,summary')||e.target===$('play'))){e.preventDefault();togglePlay()}
  if(e.ctrlKey||e.metaKey){
    if(e.code==='KeyZ'){e.preventDefault();(e.shiftKey?$('redo'):$('undo')).click()}
    if(e.code==='KeyY'){e.preventDefault();$('redo').click()}
    if(e.code==='KeyS'){e.preventDefault();$('save').click()}
  }
});
