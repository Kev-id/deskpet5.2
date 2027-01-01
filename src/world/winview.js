// ================== 冬天的画面 ==================
// 后台那页算好的雪、冰、雪人、菜和蜂巢，拿到这里照着画。wa 底边一条，wu 上面其余的（墙上的菜、蜂巢、扔高的雪球），wc 盖在乌鸦脚前
const WV = (() => {
 const HS = 340;
 const el = {}, cx = {};
 for (const id of ['wu','wa','wc']) {
  el[id] = document.getElementById(id);
  cx[id] = el[id].getContext('2d');
 }
 let w, B, cr, shell, P9 = ['',0,null];
 let O = {x:0,y:0}, Z = 1, q = 1;
 let ground = false, upper = false, front = false;
 let wake = () => {};

 function fit(o,z) {
  O=o; Z=z; q=RenderBudget.dpr();
  ground=upper=front=true;
 }

 function prepare(id) {
  const k=q*Z, H=B[3], lower=Math.ceil(HS*k);
  const height=id==='wu'?Math.ceil((H-HS)*k):lower;
  const bottom=id==='wu'?lower:0;
  const x=(B[0]-O.x)*Z, y=(B[1]+H-O.y)*Z-(height+bottom)/q;
  const e=el[id], g=cx[id];
  RenderBudget.place(e,x,y,Math.ceil(B[2]*k)/q,height/q,q);
  g.setTransform(1,0,0,1,0,0);
  g.clearRect(0,0,e.width,e.height);
  g.setTransform(k,0,0,k,0,height+bottom-H*k);
  return g;
 }

 // Marks move with the slope only where a foot or a wheel touched it.
 function cacheMarks() {
  const strip=RenderBudget.createStrip();
  let previous, heights=[], revision=0, height=0;
  return (g,marks,own,paint)=>{
   let changed=previous!==marks, n=0, peak=0;
   function sample(x) {
    const h=own(x);
    if(heights[n]!==h)changed=true;
    heights[n++]=h;
    peak=Math.max(peak,h);
   }
   for(const m of marks){
    sample(m.x);
    if(m.k==='roll')sample(m.x+3);
   }
   if(changed){revision++;previous=marks;height=peak+8}
   strip(g,B[2],B[3],height,revision,paint);
  };
 }

 function loadShell(uri) {
  if(shell?.src===uri&&shell.complete&&shell.naturalWidth){
   w.Snow.img=w.Win.img=shell;
   return;
  }
  const image=shell=new Image();
  image.onload=()=>{
   if(!w||image!==shell)return;
   w.Snow.img=w.Win.img=image;
   ground=upper=true;
   wake();
  };
  image.src=uri;
 }
 const rend=(a,o)=>a.hive?w.Hw.put(o):g=>{g.save();const b=a.box;if(a.wall){g.beginPath();g.rect(b.x+(a.wall>0?1:0),b.y,b.w-1,b.h);g.clip()}Cabbage.drawPlant(g,o);g.restore()};
function apply(d,V) {
  if('w0' in d){
   if(!d.w0){
    w=B=cr=null; P9=['',0,null];
    RenderBudget.hide(el.wa,el.wu,el.wc);
    return;
   }
   B=JSON.parse(d.w0);
   w=mkWinter();
   w.Fr.made=rend;
   w.Snow.init(B[2],B[3]);
   w.Snow.layer.surface=RenderBudget.createStrip();
   w.Snow.layer.marks=cacheMarks();
   loadShell(B[4]);
   ground=upper=front=true;
  }
  if(!w)return;
  cr=V.cr;
  if(WinterSync.read(w,d,V))ground=true;
  if('w3' in d||'w4' in d||'w6' in d||'w7' in d||'w8' in d)upper=true;
  if('w9' in d||'w0' in d){
   const next=V.w9?JSON.parse(V.w9):['',0,null];
   if(next[0]!==P9[0]||'w0' in d){
    w.Hw.putB(next[0]);
    ground=upper=true;
   }
   P9=next;
   front=true;
  }
  if('w5' in d||'w6' in d||(P9[1]&&('cr' in d||'w1' in d)))front=true;
 }

 function drawUpper(){
  if(B[3]<=HS)return RenderBudget.hide(el.wu);
  const {Snow,Fr,Man,Win,Hw}=w;
  const y=B[3]-HS+3;
  const frost=Fr.above(y), man=Man.above(y), snow=Snow.above(y);
  const hive=Hw.above(y), shards=Win.above(y);
  if(!(frost||man||snow||hive||shards))return RenderBudget.hide(el.wu);
  const g=prepare('wu');
  if(frost)Fr.back(g,true);
  if(man)Snow.layer.backMan(g);
  if(snow){Snow.drawGrains(g,1);Snow.drawBalls(g)}
  if(man)Snow.layer.frontMan(g);
  if(shards)Win.front(g,true);
  if(hive)Hw.front(g);
  if(frost)Fr.front(g);
  if(snow)Snow.drawGrains(g);
 }

 // 脚踩在雪里：脚前面再盖一层雪
function feet(c){if(!cr||!cr.p||!P9[1]||!cr.feet)return;const H=B[3],px=cr.p[0]-B[0],y=cr.p[1]-B[1],Sn=w.Snow;for(let i=0;i<2;i++){const x=px+.5*cr.sx*(cr.feet[i][0]+3-6.5),up=(cr.gl-cr.feet[i][1])*.5;if(up>3)continue;const a=Sn.hAt(Math.max(1,x-9)),b=Sn.hAt(Math.min(B[2]-1,x+9));if(a<4||b<4)continue;c.beginPath();c.moveTo(x-10,H-a*.55);c.quadraticCurveTo(x-6,y-1.4,x-3,y+.6);c.quadraticCurveTo(x+1,y+1.6,x+4,y+.4);c.quadraticCurveTo(x+7,y-1.2,x+11,H-b*.55);c.lineTo(x+11,H+1);c.lineTo(x-10,H+1);c.closePath();const e=c.createLinearGradient(0,y-1,0,H);e.addColorStop(0,'rgba(244,249,253,.97)');e.addColorStop(1,'rgba(205,219,234,.97)');c.fillStyle=e;c.fill()}}
function draw() {
  if(!w)return;
  if(ground){
   const g=prepare('wa');
   w.Snow.draw(g);
   w.Ice.steam(g);
  }
  if(upper)drawUpper();
  if(front){
   const water=P9[2];
   if(water!=null||w.Win.mist.length||w.Ice.frontMist||(P9[1]&&cr?.feet)){
    const g=prepare('wc');
    if(water!=null)w.Ice.front(g,water,46);
    w.Win.fog(g);
    if(w.Ice.frontMist)w.Ice.steam(g,1);
    feet(g);
   }else RenderBudget.hide(el.wc);
  }
  ground=upper=front=false;
 }
 return {apply,draw,fit,get w(){return w},set wake(fn){wake=fn},
  op(v){for(const k in el)el[k].style.opacity=v}};
})();
