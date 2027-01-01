import {test} from 'node:test';
import assert from 'node:assert/strict';
import Raster from '../../src/world/raster.js';

test('same-size reuse clears destination-out pixels without resetting either axis', () => {
  let w=400, h=270, writes=0, cleared;
  const g={setTransform(){},beginPath(){},clearRect(...args){cleared=args}};
  const c={getContext:()=>g,get width(){return w},get height(){return h},
    set width(v){writes++;w=v},set height(v){writes++;h=v}};
  g.globalCompositeOperation='destination-out';
  Raster.begin(c,400.5,270);
  assert.equal(writes,0);
  assert.equal(g.globalCompositeOperation,'source-over');
  assert.deepEqual(cleared,[0,0,400,270]);
  Raster.begin(c,400,300);
  assert.equal(writes,1);
});

test('plant sampling accumulates deltas, honors strict boundaries and never delays bites',()=>{
  const owner={}, pose=(b,w,more)=>Raster.plant(owner,{t:1,b,w,...more});
  const first=pose(.26,.44);
  assert.deepEqual(pose(.261,.441),first);
  assert.equal(pose(.266,.443).w,.443);
  assert.equal(pose(.267,.444,{bites:{1:[]}}).bites[1].length,0);
  assert.equal(pose(.267,.445,{mouth:{}}).b,.267);
  assert.equal(pose(.268,.45).w,.45);
  assert.equal(pose(.269,.451).w,.451);
  assert.equal(pose(.999,.05).b,.999);
  assert.equal(pose(1,.051).b,1);
  assert.equal(Raster.plant({},{t:1,b:.999,w:.05}).b,.999);
});

test('plant band includes tall and wet plants, expands for rotation, walls and airborne debris',()=>{
  const plant={id:7,o:{b:1,boltH:2.2},y:900,oy:0,sy:1};
  const v={pl:[plant],sd:[],bt:[]};
  const height=()=>Raster.plantBand(v,824,76,1,new Map(),false);
  assert.equal(height(),320);
  assert.equal(Raster.plantBand(v,824,76,1,new Set([7]),false),384);
  plant.o.wall=-1;assert.equal(height(),824);
  plant.o.wall=0;plant.rt=.01;assert.equal(height(),824);
  plant.rt=0;v.bt.push([0,160,815]);assert.equal(height(),320);
  v.sd.push([40,430]);assert.equal(height(),448);
  v.bt.push([1,70,20,1,0,55]);assert.equal(height(),824);
});
