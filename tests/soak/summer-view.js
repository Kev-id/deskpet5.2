([scene, trace]) => {
  const wet=scene==='wet';
  const m = {plant:0, dimensions:0, unchanged:0, uploads:0, paths:0, gradients:0, canvases:0, cleared:0, markup:0, attrs:0};
  const html=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
  Object.defineProperty(Element.prototype,'innerHTML',{...html,set(v){
    m.markup++;
    html.set.call(this,v);
  }});
  const ctx=CanvasRenderingContext2D.prototype,clear=ctx.clearRect;
  ctx.clearRect=function(x,y,w,h){
    if(this.canvas.id)m.cleared+=w*h;
    clear.call(this,x,y,w,h);
  };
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
  count(Element.prototype,'setAttribute','attrs');
  const reset=()=>{for(const k in m)m[k]=0};
  if(scene==='snail'){
    let begin;
    for(let i=0;i<2200;i++){
      if(i===200){reset();begin=realNow()}
      clock+=50;
      handlers.state({paused:i<1200,follow:false,scale:.18,speed:22});
      handlers.cursor(440,720,null);
    }
    if(!m.attrs)throw Error('snail not running');
    return {attrs:m.attrs,ms:+(realNow()-begin).toFixed(1)};
  }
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
  if(scene==='ignition'){
    const v={gc:{...gc,k:'autumn'},gb:JSON.stringify({k:'autumn',deal:[],blob:{v:1,gr:1,C:1}}),pl:[],sd:[]};
    __fd.apply(v,v);
    const {Turf,EV,Burn}=__fd._;
    Turf.bare();
    EV.fire({x:768,soon:true}); // exclude WebGL startup
    m.readbacks=0;
    count(ctx,'getImageData','readbacks');
    reset();
    start=performance.now();
    for(let i=0;i<8;i++)EV.fire({x:768,soon:true});
    if(Burn.any)throw Error('burnt bare ground');
    Turf.full();
    EV.fire({x:768,soon:true});
    if(!Burn.any)throw Error('failed to light grass');
    return {ms:+(performance.now()-start).toFixed(1),readbacks:m.readbacks,paths:m.paths};
  }
  if(scene==='autumn'){
    const v={gc:{...gc,k:'autumn'},gb:JSON.stringify({k:'autumn',deal:[]}),pl:[],sd:[]};
    __fd.apply(v,v);
    const {Fall,Hay,Butt,show}=__fd._;
    for(let i=0;i<12;i++)Fall.add(60+i*120,547,{st:'lie',ly:i%2,th:0,rot:0,ph:.4});
    const sheaf=Hay.mk(380,520);
    sheaf.sl=1;
    Butt.toss(1050,1);
    for(let i=0;i<100;i++){
      if(i===20){flush();reset();start=performance.now()}
      for(const l of Fall.L)l.th=Math.sin(i*.12+l.id)*.004;
      Butt.step(.05,i*.05);
      show();
    }
    if(!sheaf.cv||!Butt.SM.length||Fall.L.length!==12)throw Error('incomplete autumn');
  }else if(scene==='ceremony'){
    Object.assign(document.getElementById('rst').style,{display:'',width:'640px',height:'520px'});
    Rite.begin(640,'芽');
    for(let i=0;i<100;i++){
      if(i===20){flush();reset();start=performance.now()}
      Rite.step(.025);
      Rite.render(1);
      // Two bees alternate wing poses without changing the SVG structure.
      handlers.frame({be:[0,1].map(j=>`<use href="#bee_f${(i+j)%2}" transform="translate(${100+i} ${50+j*100})"/>`).join('')});
    }
    if(!m.attrs)throw Error('no ceremony DOM activity');
  }else
  for(let i=0;i<trace.length;i++){
    // The real frame delta omits unchanged plant lists.
    if(i===20){
      flush();
      reset();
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
  if(!trace)return m;
  const {Wild,Turf}=__fd._;
  if(!Wild.L[0]?.S.some(s=>s.gw>.1)||!Turf.T.some(o=>o.g>.5)||wet&&!m.uploads||!m.plant)
    throw Error('incomplete scene '+JSON.stringify(m));
  return m;
}
