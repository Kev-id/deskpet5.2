import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function weather() {
  let uploads=0;
  const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){uploads++}};
  const document={createElement:()=>({getContext:()=>ctx})};
  const src=readFileSync(new URL('../../src/parts/weather/rain.js',import.meta.url),'utf8');
  const rain=vm.runInNewContext(src+'\nRain',{document});
  rain.init(320);
  return {rain,uploads:()=>uploads};
}

test('rain composites one fog texture around the middle layer, skips absent fog',()=>{
  const {rain,uploads}=weather(), order=[];
  const layer=name=>({save(){},restore(){},drawImage(c){order.push([name,c])}});
  const draw=()=>rain.draw(layer('rear'),360,()=>order.push(['actors']),layer('front'));
  draw();
  assert.equal(uploads(),0);
  order.length=0;
  rain.start({mode:'pop',x:160});
  rain.R.t=25;rain.R.A=1;
  draw();
  assert.equal(uploads(),1);
  assert.deepEqual(order.map(a=>a[0]),['rear','actors','front']);
  assert.equal(order[0][1],order[2][1]);
});

test('external splashes and rings obey bounds, high splashes extend only the front layer',()=>{
  const {rain}=weather();
  rain.spit(90,330,7800,1);
  for(let i=0;i<2600;i++)rain.ring(75,1);
  assert.equal(rain.n,7500);
  assert.equal(rain.ripples,2200);
  assert.ok(rain.height(true)>330 && rain.height(false)<330);
  rain.clear();
  assert.equal(rain.n+rain.ripples,0);
});
