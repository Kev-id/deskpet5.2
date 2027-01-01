import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import SvgParts from '../../src/world/svg-parts.js';

test('motion and wing phase keep the same SVG nodes, changing structure replaces them',()=>{
  let writes=0, changes=0;
  const attrs={href:'#bee_f0',transform:'translate(1 2)'};
  const child={getAttribute:k=>attrs[k],setAttribute(k,v){attrs[k]=v;changes++}};
  const el={set innerHTML(v){writes++},querySelectorAll:()=>[child]};
  const bee=(i,x)=>`<use href="#bee_f${i}" transform="translate(${x} 2)"/>`;
  SvgParts.sync(el,bee(0,1));
  SvgParts.sync(el,bee(1,1));
  SvgParts.sync(el,bee(1,5));
  assert.equal(writes,1);
  assert.equal(changes,2);
  assert.equal(attrs.transform,'translate(5 2)');
  SvgParts.sync(el,bee(1,5)+'<circle/>');
  SvgParts.sync(el,'');
  assert.equal(writes,3);
});

test('shared art has a single source and is mapped in both generated bundles',()=>{
  for(const type of ['sim','view']){
    const file=new URL('../../app/world-'+type+'.js',import.meta.url);
    const code=fs.readFileSync(file,'utf8');
    const map=JSON.parse(fs.readFileSync(new URL(file.href+'.map'),'utf8'));
    for(const name of ['world/cabbage','parts/creatures/crow','parts/made/rite','parts/made/rite-intro']){
      assert.ok(map.sources.includes('../src/'+name+'.js'),name);
    }
    for(const pattern of [/const Cabbage =/g,/const Rite=/g,/function make\(el\)\{el.innerHTML=ART/g]){
      assert.equal(code.match(pattern)?.length,1);
    }
  }
});
