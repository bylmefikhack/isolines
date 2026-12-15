/* Isolines: sample a seedable looping elevation field, then trace each level
   once. The same paths feed the preview, bitmap renderer and SVG export. */
'use strict';
globalThis.Terrain = (function() {
  const TAU = Math.PI * 2, sin=Math.sin, cos=Math.cos, floor=Math.floor;
  const defaults = {
    smooth:75, seed:1848, scale:100, detail:48, warp:42, rotation:0, stretch:108,
    x:0, y:0, type:'hills', density:32, width:1.8, major:5, accent:1.55,
    opacity:90, dash:'solid', low:'#04176E', high:'#437EFF', line:'#E0F5FF',
    fill:'gradient', tone:0, motion:'flow', strength:48, speed:1, duration:12,
    aspect:'16:9', size:1920
  };
  const presets=[
    ['Океан',{}],
    ['Шалфей',{seed:3594,low:'#163E34',high:'#8FBB8D',line:'#EDF5B5',width:1.8,detail:23,warp:25,density:37,rotation:10}],
    ['Терракота',{seed:789,low:'#B23615',high:'#FFB475',line:'#FFE5C8',warp:43,detail:33,density:33,rotation:35}],
    ['Полночь',{seed:3678,low:'#080C15',high:'#1A2232',line:'#9ABFFF',scale:107,warp:32,detail:38,density:45,width:1.8}],
    ['Лаванда',{seed:2416,low:'#8764D8',high:'#E2C7FD',line:'#FDF9FF',scale:118,detail:28,density:35,width:2.1}],
    ['Графит',{seed:6519,low:'#BDBEBB',high:'#FCFCF7',line:'#30322F',scale:115,width:1.95,warp:23,density:35}],
    ['Лагуна',{seed:7502,low:'#014B68',high:'#21D4C1',line:'#CEFFF6',detail:50,warp:20,width:1.6}],
    ['Магма',{seed:413,low:'#1A0B1C',high:'#AD123B',line:'#FFBA57',warp:46,detail:25,density:38}],
    ['Песок',{seed:913,low:'#AA723C',high:'#F7E5BC',line:'#FFF9D1',scale:133,density:32,type:'waves',rotation:20}],
    ['Сакура',{seed:1706,low:'#D33268',high:'#FFBDB0',line:'#FFF4D9',scale:134,warp:58,detail:16,density:40}],
    ['Хвоя',{seed:8618,low:'#001C25',high:'#285841',line:'#B2EE4F',scale:97,width:2.2,detail:52,density:30}],
    ['Тушь',{seed:804,low:'#121212',high:'#121212',line:'#F8F6F1',fill:'flat',rotation:-55,density:32,detail:30,warp:37,width:2.25}]
  ].map(([name,s])=>({name,...defaults,...s}));

  function random(seed){
    let h=seed|0;
    return function(){ h=(h+0x6d2b79f5)|0;let r=Math.imul(h^h>>>15,1|h); r^=r+Math.imul(r^r>>>7,61|r);return ((r^r>>>14)>>>0)/4294967296 }
  }
  // Equilateral lattice gradient noise
  function noiseSource(seed){
    const rand=random(seed), p=new Uint16Array(512), dx=new Float64Array(256),dy=new Float64Array(256);
    for(let i=0;i<256;i++){const a=rand()*TAU; dx[i]=cos(a);dy[i]=sin(a);p[i]=i}
    for(let i=255;i>0;i--){let j=floor((i+1)*rand());let t=p[i];p[i]=p[j];p[j]=t}
    p.set(p.subarray(0,256),256);
    const f=0.3660254037844386,g=0.2113248654051871;
    function influence(x,y,t){
      const u=.5-x*x-y*y;
      if(u<=0) return 0;
      const v=u*u;
      return v*v*(dx[t]*x+dy[t]*y);
    }
    return function(x,y){
      const s=(x+y)*f, i=floor(x+s), j=floor(y+s),k=(i+j)*g;
      const a=x-i+k,b=y-j+k, ii=i&255,jj=j&255, m=+(a>b),n=1-m;
      return 86*(influence(a,b,p[ii+p[jj]]) + influence(a-m+g,b-n+g,p[ii+m+p[jj+n]]) + influence(a-1+2*g,b-1+2*g,p[ii+1+p[jj+1]]));
    };
  }
  let source, lastSeed;
  // Three separable box passes approximate a Gaussian. Blend adjacent
  // integer radii by variance so slider changes do not pop between sizes.
  function soften(f,w,h,sigma){
    const r=floor((Math.sqrt(1+4*sigma*sigma)-1)/2);
    const t=(sigma*sigma-r*(r+1))/(2*r+2);
    const temp=new Float32Array(f.length);
    function pass(src,dst,rows,n,step,pitch){
      const a=(1-t)/(2*r+1),b=t/(2*r+3);
      for(let j=0;j<rows;j++){
        const start=j*pitch;
        const at=i=>src[start+Math.max(0,Math.min(i,n-1))*step];
        let sum=0;
        for(let i=-r;i<=r;i++)sum+=at(i);
        for(let i=0;i<n;i++){
          const right=at(i+r+1);
          dst[start+i*step]=(a+b)*sum+b*(at(i-r-1)+right);
          sum+=right-at(i-r);
        }
      }
    }
    for(let k=0;k<3;k++){
      pass(f,temp,h,w,1,w);
      pass(temp,f,w,h,w,1);
    }
  }

  // Smooth in physical arc length, independent of grid direction and export size.
  function rounded(ids,X,Y,nx,ny,radius,receiver){
    const n=ids.length,dist=new Float64Array(n+1);
    for(let i=0;i<n;i++){
      const a=ids[i],b=ids[(i+1)%n];
      const dx=(X[b]-X[a])*nx,dy=(Y[b]-Y[a])*ny;
      dist[i+1]=dist[i]+Math.sqrt(dx*dx+dy*dy);
    }
    const length=dist[n];
    if(length<1e-6)return;
    const m=Math.max(8,Math.round(length/radius*1.6));
    const x=new Float64Array(m),y=new Float64Array(m);
    for(let i=0,j=0;i<m;i++){
      const pos=length*i/m;
      while(j<n-1 && dist[j+1]<=pos)j++;
      const a=ids[j],b=ids[(j+1)%n],t=(pos-dist[j])/(dist[j+1]-dist[j]);
      x[i]=X[a]+(X[b]-X[a])*t;y[i]=Y[a]+(Y[b]-Y[a])*t;
    }
    // Symmetric periodic convolution also rounds bends across the seam.
    const weights=[0,56,28,8,1];
    function filter(v){
      const out=new Float64Array(m);
      for(let i=0;i<m;i++){
        let sum=70*v[i];
        for(let k=1;k<=4;k++)sum+=weights[k]*(v[(i+k)%m]+v[(i+m-k)%m]);
        out[i]=sum/256;
      }
      return out;
    }
    const u=filter(x),v=filter(y);
    receiver.move((u[m-1]+4*u[0]+u[1])/6,(v[m-1]+4*v[0]+v[1])/6);
    for(let i=0;i<m;i++){
      const j=(i+1)%m,k=(i+2)%m;
      receiver.cubic((2*u[i]+u[j])/3,(2*v[i]+v[j])/3,
                     (u[i]+2*u[j])/3,(v[i]+2*v[j])/3,
                     (u[i]+4*u[j]+u[k])/6,(v[i]+4*v[j]+v[k])/6);
    }
    receiver.close();
  }

  function sample(s,phase,ratio,res) {
    if(lastSeed!==s.seed){source=noiseSource(s.seed);lastSeed=s.seed}
    const noise=source, q=TAU*phase, a=s.strength*.01,
          flow=s.motion==='flow', lift=s.motion==='lift', orbit=s.motion==='orbit',
          drift=s.motion==='drift', pulse=s.motion==='pulse',
          ax=(cos(q)-1)*a, ay=sin(q)*a;
    const fx=flow?ax*.52:0, fy=flow?ay*.52:0;
    const theta=((s.rotation-18)/360+(orbit?phase:0))*TAU, c=cos(theta),d=sin(theta);
    const size=1.455*(100/s.scale)*(pulse?1+.42*ax:1);
    const tx=14.313+s.x*.01+(drift?ax:0), ty=7.753+s.y*.01+(drift?ay:0);
    const stretch=100/s.stretch;
    const nx=Math.round(res*Math.sqrt(ratio)),ny=Math.round(res/Math.sqrt(ratio)), smooth=(s.smooth??defaults.smooth)/100;
    const sigma=res*.015*smooth,radius=res*.011*smooth;
    const pad=smooth?Math.ceil(3*sigma+3*radius)+2:2;
    const stride=nx+2*pad+1,rows=ny+2*pad+1;
    const field=new Float32Array(stride*rows);
    const wx=size*Math.sqrt(ratio)/nx,wy=size/Math.sqrt(ratio)/ny,detail=s.detail/100, deform=s.warp*.004;
    const waves=s.type==='waves', ridge=s.type==='ridge', crater=s.type==='crater';
    const z=s.density, offset=z*(.5+s.tone*.002+(lift?ay*.14:0)),amp=z*(.52/(1+.38*detail));
    for(let j=1-pad;j<ny+pad;j++){
      const v=(j-ny*.5)*wy;
      for(let i=1-pad;i<nx+pad;i++){
        const u=(i-nx*.5)*wx;
        let x=(u*c+v*d)*stretch+tx, y=v*c-u*d+ty;
        const h1=noise(x*.81+fx,y*.81+fy), h2=noise(x*.89+23.1-fy,y*.89+5.4+fx);
        x+=h1*deform; y+=h2*deform;
        let h=noise(x+fx*.44,y+fy*.44);
        h+=detail*(.50*noise(1.81*x+.4*y+1.6-fy,1.81*y-.4*x+fx)+.18*noise(3.57*x-fx,3.57*y+fy-1.11));
        if(detail>.42)h+=(detail-.42)*.12*noise(6.76*x+fx,6.76*y+fy);
        if(waves)h=.6*sin((y-ty)*5+1.7*h+fy)+.23*h;
        if(ridge)h=.67-1.7*Math.abs(h);
        if(crater)h=.66*cos(6.5*Math.hypot(x-14.313,y-7.753)+1.2*h+fx)+.22*h;
        field[(j+pad)*stride+i+pad]=offset+h*amp;
      }
    }
    if(smooth)soften(field,stride,rows,sigma);
    for(let j=0;j<rows;j++)for(let i=0;i<stride;i++){
      const k=j*stride+i;
      field[k]=(i===0||j===0||i===stride-1||j===rows-1)?0:Math.max(.15,Math.min(z+.85,field[k]));
    }
    return {field,nx,ny,stride,rows,pad,radius}
  }

  // Shared grid edges identify adjacent segments. The outside ring of zeros
  // closes paths outside the crop, including levels crossing a corner.
  function trace(s,phase,ratio,res,receiver){
    const {field:f,nx,ny,stride:w,rows,pad,radius}=sample(s,phase,ratio,res);
    const count=f.length*2,max=s.density;
    const X=new Float32Array(count), Y=new Float32Array(count);
    const A=new Int32Array(count),B=new Int32Array(count),nodes=new Int32Array(count);
    const cells=new Int32Array(f.length),lo=new Uint8Array(f.length),hi=new Uint8Array(f.length);
    let len=0,n=0;
    for(let j=0;j<rows-1;j++)for(let i=0,t=j*w;i<w-1;i++,t++){
      const a=f[t],b=f[t+1],c=f[t+w+1],d=f[t+w];
      const l=floor(Math.min(a,b,c,d)),h=floor(Math.max(a,b,c,d));
      if(h>l){lo[len]=l;hi[len]=h;cells[len++]=t}
    }
    function link(u,v){
      if(A[u]===0){A[u]=v;nodes[n++]=u}else B[u]=v;
      if(A[v]===0){A[v]=u;nodes[n++]=v}else B[v]=u;
    }
    for(let z=1;z<=max;z++){
      n=0;
      for(let k=0;k<len;k++){
        if(z<=lo[k]||z>hi[k])continue;
        const t=cells[k], a=f[t],b=f[t+1],c=f[t+w+1],d=f[t+w];
        const i=t%w-pad,j=floor(t/w)-pad;
        const top=t*2+1,right=top+3,bottom=top+w*2,left=top+1;
        const ab=(a>=z)!==(b>=z),bc=(b>=z)!==(c>=z),cd=(c>=z)!==(d>=z),da=(d>=z)!==(a>=z);
        if(ab){X[top]=(i+(z-a)/(b-a))/nx;Y[top]=j/ny}
        if(bc){X[right]=(i+1)/nx;Y[right]=(j+(z-b)/(c-b))/ny}
        if(cd){X[bottom]=(i+(z-d)/(c-d))/nx;Y[bottom]=(j+1)/ny}
        if(da){X[left]=i/nx;Y[left]=(j+(z-a)/(d-a))/ny}
        if(ab&&bc&&cd&&da){
          if((a-z)*(c-z)>(b-z)*(d-z)){link(top,right);link(bottom,left)}
          else{link(top,left);link(bottom,right)}
        }else if(ab)link(top,bc?right:cd?bottom:left);
        else if(bc)link(right,cd?bottom:left);
        else link(bottom,left);
      }
      if(!n)continue;
      receiver.begin(z);
      for(let k=0;k<n;k++){
        const start=nodes[k];
        if(!A[start])continue;
        if(radius>0){
          const ids=[];
          let cur=start,prev=-1;
          do{
            ids.push(cur);
            const next=A[cur]===prev?B[cur]:A[cur];
            A[cur]=0;prev=cur;cur=next;
          }while(cur!==start);
          rounded(ids,X,Y,nx,ny,Math.max(radius,.75),receiver);
          continue;
        }
        // A periodic uniform cubic B-spline, converted to Bezier spans.
        // Each knot and both derivatives match even across the closing seam.
        let prev=B[start],cur=start;
        const knot=(v,a,b,c)=>(v[a]+4*v[b]+v[c])/6;
        receiver.move(knot(X,prev,cur,A[cur]),knot(Y,prev,cur,A[cur]));
        do{
          const next=A[cur]===prev?B[cur]:A[cur];
          const after=A[next]===cur?B[next]:A[next];
          receiver.cubic((2*X[cur]+X[next])/3,(2*Y[cur]+Y[next])/3,
                         (X[cur]+2*X[next])/3,(Y[cur]+2*Y[next])/3,
                         knot(X,cur,next,after),knot(Y,cur,next,after));
          // Retain both neighbours of start until the last span is emitted.
          if(cur!==start)A[cur]=0;
          prev=cur;cur=next;
        }while(cur!==start);
        A[start]=0;
        receiver.close();
      }
      receiver.end(z);
    }
  }
  function mix(hex1,hex2,p){
    const a=parseInt(hex1.slice(1),16),b=parseInt(hex2.slice(1),16);
    return '#'+[16,8,0].map(bits=>Math.round(((a>>bits)&255)*(1-p)+((b>>bits)&255)*p).toString(16).padStart(2,'0')).join('');
  }
  function styleAt(s,z,unit){
    const major=s.major>0&&z%s.major===0;
    const t=Math.max(0,Math.min(1,(z/s.density-.09)/.82));
    const fill=s.fill==='gradient'?mix(s.low,s.high,t):s.fill==='bands'?mix(s.low,s.high,floor(t*6)/6):s.low;
    const w=unit*s.width*(major?s.accent:1);
    const dash=s.dash==='dash'?[w*4,w*3]:s.dash==='dots'?[.01,w*2.7]:[];
    return {fill:fill,width:w,dash};
  }
  function render(ctx,s,phase=0,res=250,transparent=false){
    const {width:w,height:h}=ctx.canvas,unit=Math.sqrt(w*h/(1920*1080));
    ctx.save();ctx.clearRect(0,0,w,h);
    if(!transparent){ctx.fillStyle=s.low;ctx.fillRect(0,0,w,h)}
    ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=s.line;
    let path; const strokes=[];
    trace(s,phase,w/h,res,{
      begin(){path=new Path2D()},
      move(x,y){path.moveTo(x*w,y*h)},
      cubic(a,b,c,d,x,y){path.bezierCurveTo(a*w,b*h,c*w,d*h,x*w,y*h)},close(){path.closePath()},
      end(z){
        const st=styleAt(s,z,unit);
        if(!transparent&&s.fill!=='flat'){ctx.fillStyle=st.fill;ctx.fill(path,'evenodd')}
        strokes.push([path,st]);
      }
    });
    ctx.globalAlpha=s.opacity/100;
    for(const [p,st] of strokes){
      ctx.lineWidth=st.width;
      if(s.dash!=='solid')ctx.setLineDash(st.dash);
      ctx.stroke(p);
    }
    ctx.restore();
  }
  function svg(s,phase,w,h,transparent=false){
    const parts=['<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">','<defs>'], fills=[],lines=[];
    if(!transparent)fills.push('<rect width="100%" height="100%" fill="'+s.low+'"/>');
    let d='';
    function pt(x,y){return Math.round(x*w*1000)/1000+' '+Math.round(y*h*1000)/1000}
    trace(s,phase,w/h,Math.round(365*Math.max(1,Math.min(1.6,100/s.scale))),{
      begin(){d=''},move(x,y){d+='M'+pt(x,y)},
      cubic(a,b,c,e,x,y){d+='C'+pt(a,b)+' '+pt(c,e)+' '+pt(x,y)},close(){d+='Z'},
      end(z){
        const st=styleAt(s,z,Math.sqrt(w*h/(1920*1080)));
        parts.push('<path id="c'+z+'" d="'+d+'"/>');
        if(!transparent&&s.fill!=='flat')fills.push('<use xlink:href="#c'+z+'" fill="'+st.fill+'"/>');
        lines.push('<use xlink:href="#c'+z+'" stroke-width="'+st.width.toFixed(3)+'"'+(st.dash.length?' stroke-dasharray="'+st.dash.join(' ')+'"':'')+'/>');
      }
    });
    return [...parts,'</defs><g fill-rule="evenodd">',...fills,'</g><g stroke="'+s.line+'" stroke-opacity="'+s.opacity/100+'" fill="none" stroke-linecap="round" stroke-linejoin="round">',...lines,'</g></svg>'].join('\n');
  }
  return {defaults,presets,render,svg,mix,random};
})();
