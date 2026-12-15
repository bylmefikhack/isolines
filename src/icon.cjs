const sharp=require('sharp'),fs=require('fs');
const rings=fs.readFileSync('dist/logo.svg','utf-8').replace(/<svg [^>]+>/,'<g stroke="#FFFFFF" fill="none" stroke-width="2.35">').replace('</svg>','</g>');
(async()=>{for(const [id,r,k] of [['square',0,17.8],['desktop',225,17.8],['android',0,15]]){
const svg=Buffer.from(`<svg width="1024" height="1024" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="t" x1="0" x2="0.76" y1="0.1" y2="1"><stop stop-color="#497aff"/><stop offset="1" stop-color="#1533ce"/></linearGradient></defs><rect width="1024" height="1024" rx="${r}" fill="url(#t)"/><g transform="translate(${512-k*21} ${512-k*21}) scale(${k})">${rings}</g></svg>`);
for(const px of [16,20,24,29,32,40,48,58,60,64,72,76,80,87,96,120,128,144,152,167,180,192,256,512,1024]){
let pipeline=sharp(svg).resize(px);if(!r)pipeline=pipeline.removeAlpha();
await pipeline.png().toFile('built/icons/'+id+'-'+px+'.png')}}})();
