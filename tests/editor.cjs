const {JSDOM,VirtualConsole}=require("jsdom");
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const fs=require('fs'),assert=require('node:assert/strict');
const script=fs.readFileSync("built/index.html","utf-8");
let packets=[],errors=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>{errors.push(e.message);console.error(String(e).slice(0,320))});
const all=new Map();
const dom=new JSDOM(script,{url:'https://isolines.invalid/',pretendToBeVisual:true,runScripts:'dangerously',virtualConsole:vc,beforeParse(w){
    w.Blob=Blob;w.TextEncoder=TextEncoder;w.Path2D=Path2D;
    w.ResizeObserver=class {observe(){}};
    Object.defineProperties(w.HTMLElement.prototype,{clientWidth:{get(){return 800}},clientHeight:{get(){return 450}}});
    w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
    w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'))};
    for(let attr of ['width','height']){
        const {get,set}=Object.getOwnPropertyDescriptor(w.HTMLCanvasElement.prototype,attr);
        Object.defineProperty(w.HTMLCanvasElement.prototype,attr,{get,set(v){set.call(this,v);if(all.has(this))all.get(this)[attr]=v}});
    }
    w.HTMLCanvasElement.prototype.getContext=function(){if(!all.has(this)||all.get(this).width!==this.width||all.get(this).height!==this.height)all.set(this,createCanvas(this.width,this.height));return all.get(this).getContext('2d')};
    w.HTMLCanvasElement.prototype.toDataURL=function(...a){return this.getContext('2d').canvas.toDataURL(...a)};
    w.HTMLCanvasElement.prototype.toBlob=function(cb,type='image/png'){let c=this.getContext('2d').canvas;cb(new Blob([c.toBuffer(type)],{type}))};
    w.webkit={messageHandlers:{isolines:{postMessage(msg){packets.push(msg);queueMicrotask(()=>w.isolineAck(true))}}}};
}});
const w=dom.window,$=id=>w.document.getElementById(id);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  await wait(450);
  assert.equal(w.document.querySelectorAll('.tile').length,12);
  const bytes=()=>$('preview').getContext('2d').canvas.toBuffer('image/png');
  let a=bytes();assert.ok(a.length>50000);let seed=$('seed').value;
  $('random').click();await wait(180);assert.notDeepEqual(a,bytes());$('undo').click();await wait(180);assert.equal(seed,$('seed').value);
  assert.deepEqual(a,bytes());
  $('hex-line').value='#FFE114';$('hex-line').dispatchEvent(new w.Event('input'));$('hex-line').dispatchEvent(new w.Event('change'));assert.equal($('color-line').value,'#ffe114');
  $('save').click();$('nameInput').value='Проверка';$('confirmName').click();
  assert.equal(JSON.parse(w.localStorage.getItem('isoline2.collection'))[0].name,'Проверка');
  console.log('12 thumbnails + canvas + shuffle + undo + change color + save: OK');
  $('export').click();$('startExport').click();
  for(let i=0;i<60&&packets.at(-1)!=='E';i++)await wait(120);
  assert.equal(packets[0],'BПроверка-1920x1080.png');assert.equal(packets.at(-1),'E');
  const buf=Buffer.concat(packets.slice(1,-1).map(p=>Buffer.from(p.slice(1),'base64')));
  assert.equal(buf.readUInt32BE(16),1920);assert.equal(buf.readUInt32BE(20),1080);
  console.log('PNG desktop/mobile bridge',buf.length,'bytes',packets.length,'packets OK');
  packets=[];
  $('save').click();$('projectFile').click();await wait(120);
  assert.equal(JSON.parse(Buffer.from(packets[1].slice(1),'base64')).pattern.name,'Проверка');
  console.log('JSON export: OK');assert.deepEqual(errors,[]);w.close();
})().catch(err=>{console.error(err.message.slice(0,420));w.close();process.exitCode=1});
