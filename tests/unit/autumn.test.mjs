import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import Raster from '../../src/world/raster.js';

const source=name=>readFileSync(new URL('../../src/parts/field/'+name+'.js',import.meta.url),'utf8');

test('settled leaf keeps one pose, updates curl, bypasses the cache on takeoff',()=>{
  let bakes=0, copies=0, canvases=0;
  const g={save(){},restore(){},translate(){},drawImage(){copies++},getTransform:()=>({a:1}),
    setTransform(){},beginPath(){},clearRect(){}};
  const Mp={COL:{red:[]},draw(ctx,o){assert.ok(Number.isFinite(o.curl));bakes++}};
  const document={createElement(){canvases++;return {getContext:()=>g}}};
  const fall=vm.runInNewContext(source('fall')+'\nFall',{Raster,Mp,document});
  const leaf=fall.add(100,120,{st:'lie',c:'red'});
  fall.draw(g,leaf);
  leaf.x+=.4;
  fall.draw(g,leaf);
  assert.equal(bakes,1);
  leaf.rot=.05;
  fall.draw(g,leaf);
  assert.equal(bakes,2);
  assert.equal(canvases,1);
  leaf.st='fly';
  fall.draw(g,leaf);
  assert.equal(bakes,3);
  assert.equal(copies,3);
  for(let i=0;i<100;i++)fall.add(i,30);
  assert.equal(fall.L.length,fall.K.max+4);
  fall.clear();
  assert.equal(fall.L.length,0);
});

test('simultaneous tosses remain bounded, cleanup releases smoke and sparks',()=>{
  const butt=vm.runInNewContext(source('butt')+'\nButt');
  butt.init(960,560);
  for(let i=0;i<80;i++)butt.toss(400,1);
  assert.equal(butt.L.filter(b=>!b.out).length,8);
  assert.ok(butt.L.length<=16);
  butt.K.smoke=100;
  butt.step(.05,.05);
  assert.equal(butt.SM.length,520);
  butt.wipe();
  assert.equal(butt.active,0);
  butt.step(.05,.1);
  assert.equal(butt.active,0);
});

test('moving and loosening a sheaf invalidate the image and height map together',()=>{
  const hay=vm.runInNewContext(source('hay')+'\nHay');
  hay.init(960,560);
  const b=hay.mk(400,490);
  for(const change of [()=>hay.place(b,401,490,0),()=>hay.loosen(b,.4,20)]){
    b.hg=new Map();b.cv={};
    change();
    assert.equal(b.cv,null);
    assert.equal(b.hg,null);
  }
  hay.wipe();
  assert.equal(hay.L.length+hay.particles,0);
});
