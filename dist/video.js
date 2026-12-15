/* Frame-by-frame encoding with WebCodecs. H.264 uses one contiguous track
   with AVC configuration, VP8 uses keyframe-aligned WebM clusters. */
'use strict';
globalThis.Movie=(function(){
  const b=(...v)=>new Uint8Array(v), zeros=n=>new Uint8Array(n), ascii=s=>new TextEncoder().encode(s);
  function join(...parts){
    const out=new Uint8Array(parts.reduce((n,a)=>n+a.length,0));
    let offset=0;for(const p of parts){out.set(p,offset);offset+=p.length}return out
  }
  const u16=v=>b(v>>>8,v),u32=v=>b(v>>>24,v>>>16,v>>>8,v);
  const box=(name,...payload)=>join(u32(8+payload.reduce((n,p)=>n+p.length,0)),ascii(name),...payload);
  const full=(name,flags,...bytes)=>box(name,u32(flags),...bytes);
  const matrix=join(u32(65536),zeros(12),u32(65536),zeros(12),u32(0x40000000));
  function mp4(frames,description,w,h,fps){
    const n=frames.length,rate=fps*1000, duration=n*1000;
    const time=join(zeros(8),u32(rate),u32(duration));
    const ftyp=box('ftyp',ascii('isom'),u32(512),ascii('isomiso2avc1mp41'));
    const mvhd=full('mvhd',0,time,u32(65536),u16(256),zeros(10),matrix,zeros(24),u32(2));
    const tkhd=full('tkhd',7,zeros(8),u32(1),zeros(4),u32(duration),zeros(16),matrix,u32(w*65536),u32(h*65536));
    const mdhd=full('mdhd',0,time,u16(0x55c4),u16(0));
    const hdlr=full('hdlr',0,zeros(4),ascii('vide'),zeros(12),ascii('VideoHandler'),b(0));
    const vmhd=full('vmhd',1,zeros(8));
    const dinf=box('dinf',full('dref',0,u32(1),full('url ',1)));
    const avc1=box('avc1',zeros(6),u16(1),zeros(16),u16(w),u16(h),u32(0x480000),u32(0x480000),
        zeros(4),u16(1),zeros(32),u16(24),u16(65535),box('avcC',description));
    const stsd=full('stsd',0,u32(1),avc1);
    const stts=full('stts',0,u32(1),u32(n),u32(1000));
    const stsc=full('stsc',0,u32(1),u32(1),u32(n),u32(1));
    const keys=frames.map((x,i)=>x.key?i+1:0).filter(Boolean);
    const stss=full('stss',0,u32(keys.length),...keys.map(k=>u32(k)));
    const stsz=full('stsz',0,u32(0),u32(n),...frames.map(f=>u32(f.data.length)));
    function metadata(offset){
      const stco=full('stco',0,u32(1),u32(offset));
      const stbl=box('stbl',stsd,stts,stss,stsc,stsz,stco);
      const minf=box('minf',vmhd,dinf,stbl);
      return box('moov',mvhd,box('trak',tkhd,box('mdia',mdhd,hdlr,minf)))
    }
    const moov=metadata(ftyp.length+metadata(0).length+8);
    const payload=frames.map(f=>f.data);
    return new Blob([ftyp,moov,u32(payload.reduce((n,v)=>n+v.length,8)),ascii('mdat'),...payload],{type:'video/mp4'})
  }
  function webm(frames,w,h,fps){
    const id=x=>x>0xffffff?u32(x):x>65535?b(x>>16,x>>8,x):x>255?u16(x):b(x);
    const size=x=>x<127?b(x+128):x<16383?u16(x+16384):x<268435455?u32(x+268435456):join(b(8),u32(x));
    const tag=(i,...chunks)=>join(id(i),size(chunks.reduce((n,p)=>n+p.length,0)),...chunks);
    const tagInt=(i,x)=>tag(i,id(x));
    const header=tag(0x1a45dfa3,tagInt(0x4286,1),tagInt(0x42f7,1),tagInt(0x42f2,4),tagInt(0x42f3,8),tag(0x4282,ascii('webm')),tagInt(0x4287,2),tagInt(0x4285,2));
    const d=zeros(8);new DataView(d.buffer).setFloat64(0,frames.length*1000/fps);
    const info=tag(0x1549a966,tagInt(0x2ad7b1,1000000),tag(0x4d80,ascii('Isoline')),tag(0x5741,ascii('Isoline')),tag(0x4489,d));
    const track=tag(0x1654ae6b,tag(0xae,tagInt(0xd7,1),tagInt(0x73c5,1),tagInt(0x83,1),tag(0x86,ascii('V_VP8')),
      tagInt(0x23e383,Math.round(1e9/fps)),tag(0xe0,tagInt(0xb0,w),tagInt(0xba,h))));
    const clusters=[],cues=[];let start=0,blocks=[],pos=info.length+track.length;
    function flush(){
      if(!blocks.length)return;
      const cluster=tag(0x1f43b675,tagInt(0xe7,start),...blocks);clusters.push(cluster);
      cues.push(tag(0xbb,tagInt(0xb3,start),tag(0xb7,tagInt(0xf7,1),tagInt(0xf1,pos))));pos+=cluster.length;blocks=[]
    }
    frames.forEach((f,i)=>{
      const t=Math.round(1000*i/fps);
      if(f.key){flush();start=t}
      blocks.push(tag(0xa3,b(129),u16(t-start),b(f.key?128:0),f.data))
    });
    flush();
    const index=tag(0x1c53bb6b,...cues);
    return new Blob([header,id(0x18538067),size(pos+index.length),info,track,...clusters,index],{type:'video/webm'})
  }
  const check=signal=>{if(signal.aborted)throw new DOMException('Отменено','AbortError')};
  const delay=ms=>new Promise(r=>setTimeout(r,ms));
  function recorderType(ext){
    if(!globalThis.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)return '';
    const types=ext==='mp4'?['video/mp4;codecs=avc1.42E01E','video/mp4']:['video/webm;codecs=vp8','video/webm'];
    return types.find(type=>MediaRecorder.isTypeSupported(type))||''
  }
  async function config(ext,w,h,fps,bitrate){
    if(!globalThis.VideoEncoder||!globalThis.VideoFrame)return null;
    const level=w*h>2200000?'33':w*h>1024000||fps>30?'2a':'20';
    const codecs=ext==='mp4'?['avc1.4200'+level,'avc1.42E0'+level]:['vp8'];
    for(const codec of codecs){
      const cfg={codec,width:w,height:h,bitrate,framerate:fps,latencyMode:'realtime'};
      if(ext==='mp4')cfg.avc={format:'avc'};
      try{if((await VideoEncoder.isConfigSupported(cfg)).supported)return cfg}catch{}
    }
    return null
  }
  async function formats(w,h,fps){
    const choices=[];
    for(const ext of ['mp4','webm']){
      const hasEncoder=await config(ext,w,h,fps,rate(w,h,fps));
      if(hasEncoder||recorderType(ext))choices.push(ext)
    }
    return choices
  }
  const rate=(w,h,fps)=>Math.round(Math.min(24000000,Math.max(3000000,w*h*fps*.245)));
  async function encode(cfg,canvas,render,n,fps,ext,onProgress,signal){
    const frames=[];let desc,failed;
    const encoder=new VideoEncoder({
      output(chunk,metadata){
        const data=zeros(chunk.byteLength);chunk.copyTo(data);
        frames.push({data,key:chunk.type==='key',time:chunk.timestamp});
        const avcc=metadata?.decoderConfig?.description;
        if(!desc&&avcc)desc=new Uint8Array(avcc).slice()
      },
      error(e){failed=e}
    });
    try{
      encoder.configure(cfg);
      for(let i=0;i<n;i++){
        check(signal);if(failed)throw failed;
        render(i/n);
        const frame=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});
        try{encoder.encode(frame,{keyFrame:i%(fps*2)===0})}finally{frame.close()}
        onProgress((i+1)/(n+1));
        while(encoder.encodeQueueSize>4&&!failed){check(signal);await delay(5)}
        if(i%2===0)await delay(0)
      }
      await encoder.flush();check(signal);
      if(failed||frames.length!==n||ext==='mp4'&&!desc)throw new Error('Ошибка кодирования');
      if(frames.some((f,i)=>i>0&&f.time<frames[i-1].time))throw new Error('Порядок кадров');
      return ext==='mp4'?mp4(frames,desc,canvas.width,canvas.height,fps):webm(frames,canvas.width,canvas.height,fps)
    }finally{if(encoder.state!=='closed')encoder.close()}
  }
  async function record(canvas,render,seconds,fps,ext,onProgress,signal){
    const mimeType=recorderType(ext);if(!mimeType)throw new Error('Недоступный формат');
    render(0);
    const stream=canvas.captureStream(fps),chunks=[];
    try{
      const rec=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:rate(canvas.width,canvas.height,fps)});
      let error;
      const complete=new Promise(resolve=>{
        rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
        rec.onerror=e=>{error=e.error||new Error('Ошибка записи');resolve()};rec.onstop=resolve
      });
      rec.start(500);const t=performance.now();
      while(!signal.aborted&&!error){
        const p=(performance.now()-t)/(seconds*1000);
        if(p>=1)break;
        render(p);onProgress(p);
        await delay(Math.max(1,1000/fps-((performance.now()-t)-p*seconds*1000)))
      }
      if(rec.state!=='inactive')rec.stop();
      await complete;check(signal);if(error||!chunks.length)throw new Error('Ошибка записи');
      return new Blob(chunks,{type:'video/'+ext})
    }finally{stream.getTracks().forEach(track=>track.stop())}
  }
  async function create(state,phase,w,h,seconds,fps,ext,onProgress,signal){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d',{alpha:false});
    const cfg=await config(ext,w,h,fps,rate(w,h,fps));
    const points=Math.round(205*Math.max(1,Math.min(1.7,100/state.scale)));
    const render=p=>Terrain.render(ctx,state,(phase+p)%1,points);
    if(cfg){
      try{return await encode(cfg,canvas,render,Math.round(seconds*fps),fps,ext,onProgress,signal)}
      catch(e){check(signal);if(!recorderType(ext))throw e;onProgress(0)}
    }
    return record(canvas,p=>Terrain.render(ctx,state,(phase+p)%1,136),seconds,fps,ext,onProgress,signal)
  }
  return {create,formats};
})();
