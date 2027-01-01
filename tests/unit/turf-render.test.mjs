import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function field() {
  const source = name => readFileSync(new URL('../../src/parts/field/'+name+'.js',import.meta.url),'utf8');
  const turf=vm.runInNewContext(source('grass')+'\n'+source('turf')+'\nTurf');
  turf.init(500,560);
  turf.full();
  return turf;
}

test('indexed turf heights agree with all clumps including negative and edge coordinates',()=>{
  const turf=field();
  turf.press(214,25,-1);
  for(let x=-20;x<525;x+=1.25){
    const neighbors=turf.T.filter(o=>Math.abs(o.x-x)<9);
    const sum=neighbors.reduce((n,o)=>n+turf.K.high*5*o.hg*o.g*(1-o.fl*.8),0);
    const expected=neighbors.length?sum/neighbors.length*Math.min(1,neighbors.length/3):0;
    assert.ok(Math.abs(turf.top(x)-expected)<1e-10);
  }
});

test('grass retains subpixel sway but immediately redraws pressure, grazing and mixed layers',()=>{
  const turf=field(), paint=()=>turf.needsPaint(0,1,true);
  const o=turf.T.find(o=>o.g>.5&&!o.ly);
  assert.ok(paint());
  o.b+=.001;assert.equal(paint(),false);
  o.b+=.15;assert.ok(paint());
  turf.press(o.x,10,1);assert.ok(paint());
  turf.graze(o.x,10,'short',1,.01);assert.ok(paint());
  assert.equal(paint(),false);
  assert.ok(turf.needsPaint(0,1,false));
  assert.ok(paint());
  turf.init(700,560);assert.ok(paint());
});
