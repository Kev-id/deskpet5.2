import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function view(){
  const code=readFileSync(new URL('../../src/snail/snail-pet.js',import.meta.url),'utf8');
  let clock=0,writes=0;
  const elements=new Map(),events={},crossings=[];
  const element=id=>{
    if(!elements.has(id)){
      const attrs={};
      elements.set(id,{getAttribute:k=>attrs[k],setAttribute(k,v){writes++;attrs[k]=v}});
    }
    return elements.get(id);
  };
  const context={innerWidth:960,innerHeight:720,performance:{now:()=>clock},
    document:{getElementById:element,querySelectorAll:()=>[element('p1'),element('p2')]},
    addEventListener:(k,f)=>events[k]=f,
    pet:{onCursor:f=>events.cursor=f,onState:f=>events.state=f,onPlace:f=>events.place=f,
      onGoto:f=>events.goto=f,cross:p=>crossings.push(p),hover(){}}};
  const track=vm.runInNewContext(code+'\ntrack',context);
  return {context,track,events,crossings,element,get writes(){return writes},
    tick(){clock+=50;events.cursor(240,500,null)}};
}

test('tea snail route is reusable until either display dimension or pet scale changes',()=>{
  const {context,track}=view(),T=track(20);
  assert.equal(track(20),T);
  assert.equal(T.where(T.pos(1,300)).edge,1);
  context.innerWidth+=120;
  const wider=track(20);
  assert.ok(Math.abs(wider.total-T.total-240)<1e-8);
  context.innerHeight+=100;
  const taller=track(20);
  assert.ok(Math.abs(taller.total-wider.total-200)<1e-8);
  assert.notEqual(track(21),taller);
});

test('stationary snail only moves steam, still retracts and crosses a portal once',()=>{
  const s=view();
  s.events.state({paused:true,follow:false,scale:.18,speed:22});
  s.tick();
  const writes=s.writes;
  s.tick();
  assert.equal(s.writes-writes,1);
  s.events.mousedown({button:0});
  s.tick();s.tick();
  assert.match(s.element('mo').getAttribute('d'),/^M83/);
  s.events.state({paused:false,follow:false,scale:.18,speed:22});
  s.events.goto(7);
  for(let i=0;i<34;i++)s.tick();
  assert.deepEqual(s.crossings.map(c=>c.to),[7]);
  s.events.place({portals:[],arrive:{edge:2,c:370},w:960,h:720});
  s.tick();
  assert.match(s.element('mv').getAttribute('transform'),/rotate\(-180.00\)/);
});
