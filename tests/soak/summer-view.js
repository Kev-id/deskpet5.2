([wet, trace]) => {
  const m = {plant:0, dimensions:0, unchanged:0, uploads:0, paths:0, gradients:0, canvases:0};
  for (const dim of ['width', 'height']) {
    const proto=HTMLCanvasElement.prototype, descriptor=Object.getOwnPropertyDescriptor(proto,dim);
    Object.defineProperty(proto,dim,{...descriptor,set(v){
      m.dimensions++;
      if(this[dim]===Math.floor(v)) m.unchanged++;
      descriptor.set.call(this,v);
    }});
  }
  const count=(obj,method,key)=>{
    const fn=obj[method];
    obj[method]=function(...args){m[key]++;return fn.apply(this,args)};
  };
  count(Cabbage,'drawPlant','plant');
  count(CanvasRenderingContext2D.prototype,'putImageData','uploads');
  count(CanvasRenderingContext2D.prototype,'createLinearGradient','gradients');
  const make=document.createElement;
  document.createElement=function(name,...args){
    if(name==='canvas')m.canvases++;
    return make.call(this,name,...args);
  };
  window.Path2D=new Proxy(Path2D,{construct(target,args){m.paths++;return Reflect.construct(target,args)}});
  handlers.origin({x:0,y:0,w:1536,h:824,z:1});
  const gc={s:[0,824,1536],k:'summer',sid:1,ph:'on',pc:3,wd:.02};
  const gb=JSON.stringify({k:'summer',deal:[{k:'bracken',i:1,n:3,u:.5}],blob:{v:1,C:1,gr:1,ag:[250]}});
  let rn=null;
  if(wet){
    Rain.init(1536);Rain.setSize(.9);Rain.K.wide=24;Rain.start({mode:'pop',x:768});
    Rain.R.t=40;Rain.R.A=1;
    rn={...Rain.dump(),x0:0,gy:824,w:1536};
  }
  const layers=()=>Array.from(document.querySelectorAll('canvas')).filter(c=>c.width>1&&c.height>1);
  const flush=()=>{for(const c of layers())c.getContext('2d')?.getImageData(0,0,1,1)};
  let last='',start;
  for(let i=0;i<trace.length;i++){
    if(i===20){
      flush();
      for(const k in m)m[k]=0;
      start=performance.now();
    }
    const pl=trace[i], key=JSON.stringify(pl);
    if(rn)rn.r.t=40+i*.05;
    handlers.frame({...(!i?{gb}:{}),gc,rn,...(key!==last?{pl}:{})});
    last=key;
    for(const f of queue.splice(0))f(1000+i*50);
  }
  flush();
  m.ms=+(performance.now()-start).toFixed(1);
  m.pixels=layers().reduce((n,c)=>n+c.width*c.height,0);
  m.heights=Object.fromEntries(layers().map(c=>[c.id,c.height]));
  const {Wild,Turf}=__fd._;
  if(!Wild.L[0]?.S.some(s=>s.gw>.1)||!Turf.T.some(o=>o.g>.5)||wet&&!m.uploads||!m.plant)
    throw Error('incomplete scene '+JSON.stringify(m));
  return m;
}
