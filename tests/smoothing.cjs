const assert = require('node:assert/strict');
require('../dist/terrain.js');
let spans = 0, loops = 0;
global.Path2D = class {
  moveTo(x,y) { this.start = this.point = [x,y]; this.previous = null }
  bezierCurveTo(a,b,c,d,x,y) {
    const [u,v] = this.point;
    const incoming = [a-u,b-v,c-2*a+u,d-2*b+v];
    if (this.previous) this.match(incoming);
    else this.first = incoming;
    this.previous = [x-c,y-d,x-2*c+a,y-2*d+b];
    this.point = [x,y];
    spans++;
  }
  match(values) {
    values.forEach((v,i)=>assert.ok(Math.abs(v-this.previous[i])<1e-8));
  }
  closePath() {
    assert.deepEqual(this.point,this.start);
    this.match(this.first);
    loops++;
  }
};
const ctx = {canvas:{width:1080,height:1920},save(){},restore(){},clearRect(){},
  fillRect(){},fill(){},stroke(){},setLineDash(){}};
for(const type of ['hills','waves','ridge','crater']){
  const state={...Terrain.defaults,type,warp:90,detail:95};
  for(const phase of [0,.17,.5,.99]) Terrain.render(ctx,state,phase,122);
  const svg=Terrain.svg(state,.17,1920,1080);
  assert.match(svg,/C/);
  assert.doesNotMatch(svg,/NaN|Infinity|[0-9]L/);
}
assert.ok(loops>0 && spans>loops);
console.log('Smooth spans:',spans,'closed loops:',loops);
