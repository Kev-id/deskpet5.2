const Pre=(()=>{
// ---------- 飞：起飞 → 平飞（拍几下滑一下）→ 立身减速 → 落地收翅 ----------
const P={fq:2.5,am:80,gl:85,sp:230,hh:80,bob:250,up:160,br:80,pl:100};
const BX=[-4,17],sg=(a,b,t)=>ease((t-a)/(b-a)),rnd=(a,b)=>a+Math.random()*(b-a);
let GY=470;
let T=0,face=1,bT=-1e9,bN=1800,job=null,rest=0,auto=true,label='';
const me={x:200,y:GY};
const lid=()=>{if(T>bN){bT=T;bN=T+rnd(1800,5000);}const b=T-bT;return b<70?b/70:b<100?1:b<190?1-(b-100)/90:0;};
const stand=()=>({sx:face,th:-2.5,tail:-3,hc:[36,-110],R:0,F:1,w:0,m:1,an:38,hu:0,hp:1,G:1,ts:14,tt:2,bl:lid(),ex:0,ey:0,gl:H,p:[me.x,me.y],feet:BX.map(b=>[b,H,0])});
const setWing=k=>{V.ab=135*k*P.am/100;V.af=150*k*P.am/100;};
// 一趟飞行：先算好路线和拍翅的节拍，结尾正好停在翅膀举起的那一格
function plan(x0,y0,x1,y1,mode){          // mode: 'stand' 站着起飞并落下；'in' 从外面飞来；'out' 飞出去
 const D=Math.abs(x1-x0),dir=x1>=x0?1:-1,far=cl(D/620),arch=P.hh*mix(.42,1,far),T1=(mode==='stand'?.62:mode==='fall'?.5:.32)+(D<=600?D/P.sp:600/P.sp+(D-600)/(P.sp*2.9))+Math.abs(y1-y0)/900;
 const ac=mode==='in'?.0:.24,de=mode==='out'?.0:.34,area=1-ac/2-de/2;
 const X=u=>{let a;if(u<ac)a=u*u/2/ac;else if(u<1-de||!de)a=u-ac/2;else{const v=1-u;a=1-ac/2-de/2-v*v/2/de;}return x0+(x1-x0)*a/area;};
 const Y=u=>{const top=Math.min(y0,y1)-arch;
  if(mode==='out')return y0+(-90-y0)*(1-Math.pow(1-u,1.5));
  if(mode==='fall'){return mix(y0,y1,u<.12?-.03*sin(PI*u/.12):Math.pow(ease((u-.12)/.88),1.1));}
  if(mode==='in'){const v=ease(u);return mix(y0,y1,Math.pow(v,1.15));}
  const m=y1<y0?.62:.42;if(u<m)return mix(y0,top,1-Math.pow(1-u/m,2.2));const v=(u-m)/(1-m);return mix(top,y1,ease(v));};
 // 节拍：起飞最急，平飞放慢，落地前又变急；中段插滑翔
 const N=Math.ceil(T1*240),freq=u=>P.fq*(mode==='fall'?mix(2.1,1.5,u):mode==='in'?mix(.92,1.15,sg(.7,.95,u)):mode==='out'?mix(1.3,.92,sg(.1,.45,u)):mix(mix(1.35,.9,sg(.08,.34,u)),1.18,sg(.7,.92,u)));
 const g0=mode==='fall'?9:mode==='in'?.04:.34,g1=mode==='out'?.95:.70;let ph=0,gl=0,since=0;const raw=[0],gli=[0];
 for(let i=1;i<=N;i++){const u=i/N,dt=T1/N;
  if(gl>0){gl-=dt;since=0;}
  else{const a=ph;ph+=freq(u)*dt;since+=dt;const f=Math.floor(ph-.29),was=Math.floor(a-.29);if(P.gl>0&&f>was&&u>g0&&u<g1-.10&&since>1.5/P.fq*(1+(100-P.gl)/45)){ph=f+.29;gl=Math.min((g1-u)*T1,mix(.12,.75,P.gl/100)*rnd(.8,1.2));}}
  raw.push(ph);gli.push(gl>0?1:0);}
 const end=raw[N],want=Math.max(1,Math.round(end-.93))+.93,k=mode==='out'?1:want/end;
 // 只在没滑翔的地方找补，避免滑翔姿势漂掉
 let fix=0;const lastG=gli.lastIndexOf(1),pw=[];const e0=lastG>0?raw[lastG]:0,w2=mode==='out'?end:Math.max(1,Math.round(end-.93))+.93;for(let i=0;i<=N;i++)pw.push(i<=lastG||lastG<0&&0?raw[i]:mode==='out'?raw[i]:e0+(raw[i]-e0)*(w2-e0)/Math.max(.01,end-e0));
 const at=u=>{const f=cl(u)*N,i=Math.min(N-1,f|0);return[mix(pw[i],pw[i+1],f-i),gli[i]];};
 return{D,dir,T1,X,Y,at,arch,mode,y1};}
function fly(x1,y1,mode='stand'){
 const pl=plan(me.x,me.y,x1,y1,mode),{T1,X,Y,at,dir}=pl;let glA=0,x0=me.x,y0=me.y;
 const tA=mode==='stand'||mode==='out'?.30:0,tB=tA?.09:0,tL=mode==='out'?0:.62;
 return{dur:tA+tB+T1+tL+(tA?.34:0),pl,step(t,dt){
  if(tA){ // 看准 → 下蹲
   if(t<.34){const u=t/.34,s=stand();s.ex=ease(u*3);s.ey=y1<y0-40?-.8:0;s.hc=[36+3*ease(u*2),-110-(y1<y0-40?3:0)*ease(u*2)];s.R=(y1<y0-40?-7:0)*ease(u*2);label='看准了';return s;}t-=.34;
   if(t<tA){const u=t/tA,v=ease(u/.8),s=stand(),C=17;label='下蹲';s.th=11*v;s.tail=6*v;s.hc=[36+1*v,-110+7*v];s.gl=H-C*v;s.feet=BX.map(b=>[b,H-C*v,0]);s.F=1-.62*sg(.45,1,u);s.w=.93;s.an=40;setWing(1.1);s.ex=1;s.ey=-.4;return s;}t-=tA;
   if(t<tB){const u=t/tB,v=u*u*.4+u*.6,s=stand();label='蹬地';s.th=mix(11,-20,v);s.tail=mix(6,10,v);s.ts=mix(14,34,u);s.hc=[mix(37,42,v),mix(-103,-114,v)];s.R=-10*v;s.gl=mix(H-17,H+9,v);s.p=[me.x+dir*5*v,me.y];s.feet=BX.map(b=>[b-10*v,s.gl,10*v]);s.F=mix(.38,0,ease(u));s.w=mix(.93,1,u);s.an=40;setWing(1.15);s.ex=1;s.ey=-.4;s.off=1;return s;}t-=tB;}
  if(t<T1){const u=t/T1,e=.012,sx=mode==='in'?0:dir*5,x=X(u)+sx*(1-sg(0,.2,u)),y=Y(u),vx=(X(Math.min(1,u+e))-X(Math.max(0,u-e)))*dir,vy=-(Y(Math.min(1,u+e))-Y(Math.max(0,u-e)));
   const pitch=Math.atan2(vy,Math.max(6,vx))*DEG,[ph,g]=at(u);glA+=((g?1:0)-glA)*Math.min(1,dt*(g?14:18));
   const to=mode==='in'?0:mode==='fall'?1-sg(.0,.5,u):1-sg(.05,.36,u),fl=mode==='out'?0:sg(.70,.97,u)*P.br/100,cr=Math.max(0,1-to-Math.min(1,fl)),w=ph-Math.floor(ph);
   const s=stand();s.sx=face;setWing(mix(mix(.74,1.08,to),1.0,fl)*mix(1,.8,glA));V.af*=mix(1,.66,fl);V.still=glA>.6;
   const beat=(1-glA)*P.bob/100,lift=sin(2*PI*(w-.30));      // 下拍后身体被托起来，上抬时沉一点
   const ld=mode==='out'?0:sg(.86,1,u);s.th=mix(mix(mix(21,-6*P.up/100,to),-29,fl),-15*P.br/100,ld)-cl((pitch+0)/60)*16*cr+cl(-pitch/45)*9*cr-2.2*beat*lift*(1-fl*.4);
   s.an=mix(mix(13,34,to),58,fl)-glA*5;s.F=0;s.w=w;s.m=1;
   s.tail=mix(mix(0,8,fl),26,ld)+2.5*beat*sin(2*PI*(w-.45));s.ts=mix(mix(17,40,to),98,fl)+glA*14;s.tt=mix(mix(3,20,fl),10,ld);
   // 头稳：抵掉大半身体起伏
   s.hc=[mix(mix(50,43,to),35,fl),mix(mix(-91,-107,to),-113,fl)+1.4*beat*lift];s.R=mix(mix(1,-9,to),4,fl)-cl(pitch/60)*8*cr+cl(-pitch/45)*10*cr;s.ex=.9;s.ey=mix(0,.8,sg(.55,.75,u))*(mode==='out'?0:1);
   let bob=3.6*beat*lift*mix(1,1.5,to);if(mode!=='out'&&u>.5)bob=Math.max(bob,-Math.max(0,y1-y)*.5)*(1-sg(.86,1,u));if(mode!=='in'&&u<.3)bob=Math.max(bob,-Math.max(0,me.y-y)*.5);/* 离地近时不往下沉 */s.gl=H;s.p=[x,y-9*S*(tB?1-sg(0,.15,u):0)-bob];
   // 腿：蹬完往后拖，收到肚子下，落地前往前伸
   const A=s.th/DEG,TB=(px,py)=>{const a=px-PV[0],b=py-PV[1];return[PV[0]+a*cos(A)-b*sin(A),PV[1]+a*sin(A)+b*cos(A)];},tuck=sg(.04,.24,u),out=mode==='out'?0:sg(.74,.94,u);
   s.hp=mix(mix(.6,1,tuck),.25,out);
   s.feet=[0,1].map(i=>{const a=[-20+i*20,H+12],b=TB(-30+i*9,-25+i*1),c=[20+i*17,H-9+(1-sg(.93,1,u))*-8];const z=mode==='in'?1:tuck;return[mix(mix(a[0],b[0],z),c[0],out),mix(mix(a[1],b[1],z),c[1],out),mix(mix(48,62,z),-22,out)];});
   if(u>.93){const v=sg(.93,1,u);s.feet=s.feet.map((f,i)=>[mix(f[0],BX[i]+9,v),mix(f[1],H,v),mix(f[2],-6,v)]);}
   label=to>.5?'起飞，拍得最急':fl>.35?'立起身子减速':glA>.5?'滑翔':'平飞';if(mode==='out')label=to>.5?'起飞':'飞走了';if(mode==='fall')label='吓一跳，扑着翅膀落下来';s.off=1;return s;}
  t-=T1;V.still=0;{const s=stand(),x=x1,C=13;me.x=x1;me.y=y1;label='落地，收翅膀';setWing(1);
   const a=ease(t/.12),b=sg(.12,.42,t),dn=a*(1-b);s.p=[x,y1];s.gl=H-C*dn;s.th=mix(mix(-15*P.br/100,13,a),-2.5,b);s.hc=[mix(mix(35,40,a),36,b),mix(mix(-113,-106,a),-110,b)];s.R=mix(4,0,a);s.F=cl((t-.05)/.40);s.w=.93;s.an=mix(58,38,sg(0,.3,t));s.ts=mix(98,14,sg(.05,.45,t));s.tt=mix(10,2,sg(0,.4,t));s.tail=mix(26,-3,sg(.05,.35,t))-7*dn;s.hp=mix(.25,1,a);
   s.feet=BX.map((f,i)=>[f+9*(1-sg(.0,.10,t)),s.gl,-6*(1-a)]);return s;}
 },end(){if(mode==='out'){me.out=1;me.x=x1;}else{me.x=x1;me.y=y1;}rest=T+rnd(900,1700);}};}
// 换动作时把身体各处的角度用 0.16 秒接过去，不突然跳
let prv=null,from=null,sT=0,sL='';const KS2=['th','tail','ts','tt','R','an','hp'];
function soft(s){const st=job?(s.off?(label==='蹬地'?'p':'f'):label==='落地，收翅膀'?'l':'g'):'i';if(prv&&st!==sL&&prv.sx*s.sx>0){from=prv;sT=T;}sL=st;const raw={...s,hc:[...s.hc]};
 if(from){const u=ease((T-sT)/(st==='p'?60:170));if(u>=1)from=null;else{for(const k of KS2)s[k]=mix(from[k],s[k],u);s.hc=[mix(from.hc[0],s.hc[0],u),mix(from.hc[1],s.hc[1],u)];}}prv={...s,hc:[...s.hc]};return s;}

const BK=[64,14],rot2=(v,a)=>[v[0]*cos(a)-v[1]*sin(a),v[0]*sin(a)+v[1]*cos(a)],L2W=(s,l)=>[s.p[0]+S*s.sx*(l[0]-6.5),s.p[1]+S*(l[1]-s.gl)];
const inBeak=(s,t)=>{const y=(s.ps||0)/DEG,v=rot2([mix(14,63,t)*cos(y),mix(7,14.5,t)],(s.R||0)/DEG);return L2W(s,[s.hc[0]+v[0],s.hc[1]+v[1]])};
const UP={P:-2.5,x:36,y:-110,R:0};let cur={...UP};
const J0=()=>Q.joy/100,lxOf=(x,mx=me.x,f=face)=>(x-mx)/(S*f)+6.5,maxX=()=>43+Math.sqrt((64+62)**2-78*78)*.95,MINX=16;
function body(s,c){const v=rot2([13,-48],c.P/DEG),nb=[5+v[0],-36+v[1]],d=[c.x-nb[0],c.y-nb[1]],l=Math.hypot(...d)||1,m=Math.min(l,64+4);s.hip=1;s.th=c.P;s.hc=[nb[0]+d[0]/l*m,nb[1]+d[1]/l*m];s.R=c.R;s.tail=-3+.45*Math.max(0,c.P);cur={P:c.P,x:s.hc[0],y:s.hc[1],R:c.R};return s}
// 嘴尖要到 lx：身子弯多少、嘴朝哪边，挑最省力的
function reach(lx,y=H-3,jit=0,RP=null){const f=(lx-MINX)/(maxX()-MINX),pp=9+25*cl(f),rp=(RP??mix(104,34,cl(f)))+jit;let b=1e9,o=null;for(let P=2;P<=40;P+=2){const v=rot2([13,-48],P/DEG),nb=[5+v[0],-36+v[1]];for(let R=10;R<=122;R+=3){const t=rot2(BK,R/DEG),x=lx-t[0],yy=y-t[1],m=Math.hypot(x-nb[0],yy-nb[1]);const c=(m>64?(m-64)*9:0)+(m<27?(27-m)*3:0)+(m-42)**2*.012+(P-pp)**2*.03+(R-rp)**2*.012+(yy>-15?(yy+15)*5:0)+(x<nb[0]-12?(nb[0]-12-x)*1.2:0);if(c<b){b=c;o={P,x,y:yy,R}}}}return o}
const lerp=(a,b,k,kb=k)=>({P:mix(a.P,b.P,kb),x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),R:mix(a.R,b.R,k)});
const J=(dur,f,end)=>({dur,step(t,dt){const s=stand();s.sx=face;s.p=[me.x,me.y];return f(Math.min(1,t/dur),t,s,dt)||s},end});
const wag=(s,k=1)=>{s.tail+=5*k*J0()*sin(T/48);s.ts+=5*k*J0()};

function wfoot(p){const A=22;p-=Math.floor(p);if(p<.6)return[A-2*A*p/.6,0,0];const u=(p-.6)/.4;return[-A+2*A*ease(u),-15*sin(PI*u),u<.6?42*sin(PI*u/.6):-12*sin(PI*(u-.6)/.4)]}
const walk=x1=>{const x0=me.x,D0=Math.abs(x1-x0)/S,dir=x1>=x0?1:-1,v=90,r=Math.min(.28,D0/v),dur=D0/v+r;return J(dur,(u,t,s)=>{msg=wm;const d=t<r?v*t*t/2/r:t<dur-r?v*(t-r/2):D0-v*(dur-t)*(dur-t)/2/r,ph=d/(44/.6),m=Math.min(ease(t/r),ease((dur-t)/r),1);body(s,UP);s.p=[x0+dir*S*d,me.y];s.gl=H+2.2*m*cos(ph*4*PI+.6);s.th+=1.6*m*sin(ph*2*PI);s.tail+=2.5*m*sin(ph*4*PI);s.ey=.6;s.feet=[0,1].map(i=>{const f=wfoot((dir===face?1:-1)*ph+i*.5);return[mix(BX[i],f[0]+(i?8:-1),m),s.gl+f[1]*m,f[2]*m]})},()=>{me.x=x1})};

var msg='',wm='走到底边正中间',seq=[];
const FR=(()=>{const lp=(p,z,u)=>[mix(p[0],z[0],u),mix(p[1],z[1],u)],at=(p,a,l)=>[p[0]+cos(a/DEG)*l,p[1]-sin(a/DEG)*l];
const Q={up:0,elb:15,fing:100,slv:97,knee:30,lid:0,lift:26,wid:100,pur:0,tail:96};
const lid=k=>{const v=Q.lid/100;if(v<.02)return'';const y=mix(-8.6,3.2,v),b=mix(-1.5,5.2,ease((v-.35)/.65)),c=`M${F(-k*6.2)} ${F(y)}Q0 ${F(y+b)} ${F(k*6.6)} ${F(y)}`;return`<path d="${c}L${F(k*6)} -9.4L${F(-k*6)} -9.4Z" fill="${D}"/>`+(v>.93?`<path d="M-7 ${F(y)}L-7 10L7 10L7 ${F(y)}Q0 ${F(y+b)} -7 ${F(y)}Z" fill="${D}"/>`:'')+`<path d="${c}" fill="none" stroke="#8C98C0" stroke-width="1.9" stroke-linecap="round"/>`};
// ---------- 正脸：两撮冠羽、两只正对着人的眼睛、朝你伸过来的嘴 ----------
function face(y,mo=0){const G=(d,f,k=1.5,c=R)=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${k}" stroke-linejoin="round" stroke-linecap="round"/>`,Y=v=>F(y+v);let o='';
 // 冠羽长在头顶正中，乱乱的一撮，不能像两只耳朵
 o+=`<path d="M-7 ${Y(-20)}L-9 ${Y(-34)}L-1.5 ${Y(-25)}L1.5 ${Y(-44)}L5 ${Y(-25)}L12 ${Y(-37)}L9 ${Y(-19)}Z" fill="${D}" stroke="${D}" stroke-width="2" stroke-linejoin="round"/>`;
 o+=`<path d="M-24 ${Y(9)}C-28 ${Y(-10)} -16 ${Y(-25)} 0 ${Y(-25)}C16 ${Y(-25)} 28 ${Y(-10)} 24 ${Y(9)}C22 ${Y(18)} 12 ${Y(23)} 0 ${Y(23)}C-12 ${Y(23)} -22 ${Y(18)} -24 ${Y(9)}Z" fill="${D}"/><path d="M-24 ${Y(9)}C-28 ${Y(-10)} -16 ${Y(-25)} 0 ${Y(-25)}C16 ${Y(-25)} 28 ${Y(-10)} 24 ${Y(9)}" fill="none" stroke="${R}" stroke-width="1.5" stroke-linecap="round"/>`;
 // 眼睛长在头的两侧，从正面看是窄的
 for(const k of[-1,1])o+=`<g transform="translate(${k*18} ${Y(-3.5)}) rotate(${k*5})"><ellipse rx="5.9" ry="8.3" fill="#F6E7BE"/><ellipse cx="${-k*.7}" cy=".4" rx="3.7" ry="4.9" fill="#16181F"/><circle cx="${-k*.7+1.1}" cy="-1.8" r="1.6" fill="#fff"/>${lid(k)}<path d="M${-k*6.4} ${F(-7.6-Q.lid*.022)}Q${k*1} ${F(-13-Q.lid*.008)} ${k*7.4} ${F(-6.6+Q.lid*.006)}" fill="none" stroke="${B}" stroke-width="3.8" stroke-linecap="round"/></g>`;
 // 嘴：又大又长，朝你伸过来，尖往下收
 o+=G(`M-9 ${Y(13+mo*.3)}C-8 ${Y(24+mo)} -3.6 ${Y(31+mo*1.7)} 0 ${Y(32.5+mo*1.8)}C3.6 ${Y(31+mo*1.7)} 8 ${Y(24+mo)} 9 ${Y(13+mo*.3)}Z`,'#181B23',1.3);
 o+=G(`M0 ${Y(-8)}C7.4 ${Y(-7.4)} 12.4 ${Y(1)} 12 ${Y(10)}C11.2 ${Y(17)} 5 ${Y(22)} 0 ${Y(30)}C-5 ${Y(22)} -11.2 ${Y(17)} -12 ${Y(10)}C-12.4 ${Y(1)} -7.4 ${Y(-7.4)} 0 ${Y(-8)}Z`,B,1.5);
 o+=`<path d="M0 ${Y(-3)}C4 ${Y(3)} 3.6 ${Y(17)} 0 ${Y(27.5)}C-3.6 ${Y(17)} -4 ${Y(3)} 0 ${Y(-3)}Z" fill="#393E4D"/><path d="M-.8 ${Y(5)}Q-2 ${Y(12)} -.7 ${Y(19)}" fill="none" stroke="#7A8299" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>`;
 // 鼻毛，和侧面那张一样的颜色
 for(const k of[-1,1])o+=`<path d="M${-k*.6} ${Y(-11)}L${k*8} ${Y(-9)}L${k*11.5} ${Y(-2)}L${k*8.4} ${Y(-1.6)}L${k*10.6} ${Y(5)}L${k*6.4} ${Y(2.4)}L${k*6} ${Y(8.5)}L${k*2.6} ${Y(1.5)}L${-k*.6} ${Y(-3)}Z" fill="${W}"/>`;
 return o}

function armS(){const C=PAL.top,E=C.e,u=ease(Q.up/100),V2='rgba(12,15,26,.18)',s0=[27,-81],el=[30+Q.elb,-49],wr=[mix(17,9.5,u),mix(-35,-43,u)],L2=Q.slv/100;let o='',hd='';
 // 袖子：从手肘到手腕，垂下来
 const N=9;for(let i=0;i<N;i++){const t=i/(N-1),p=lp(el,wr,t*.96);o+=fe(p[0],p[1]-1,mix(-70,-97,Math.pow(t,.7)),mix(44,mix(17,25,u),t)*L2,12.5,mix(-6,0,t),i%2?C.s:C.t,E,{shaft:1,vane:V2})}
 for(let i=0;i<8;i++){const t=(i+.3)/8,p=lp(el,wr,t*.98);o+=fe(p[0],p[1]-2,mix(-72,-97,Math.pow(t,.7)),mix(25,mix(12,16,u),t)*mix(1,L2,.6),11.5,0,C.g,E,{vane:V2})}
 // 手指：叠着时朝里平放，合十时朝上并拢
 const NF=6,a0=mix(176,93,u),sp=mix(26,13,u),fl=mix(37,40,u)*Q.fing/100;
 for(let i=0;i<NF;i++){const t=i/(NF-1),q0=[mix(wr[0]+mix(5.5,7,u)*(1-2*t)*.2,3.4+6.5*t,u),wr[1]+mix(4-8*t,1,u)];hd+=fe(...q0,a0+mix(sp*.65,-sp*.35,t)*mix(1,-.35,u),fl*mix([.78,.92,1,1,.94,.8][i],[1,.97,.9,.82,.72,.6][i],u),9.4,mix(-5,-3,u),i%2?C.p:C.s,E,{shaft:1,vane:V2})}
 for(let i=0;i<4;i++){const t=i/3;hd+=fe(mix(wr[0]+3,3.6+6.5*t,u),wr[1]+mix(4.5-8*t,2,u),a0+mix(10,-6,t)*mix(1,-.3,u),fl*.42,9,0,C.g,E,{vane:V2})}
 if(u>0)hd+=`<path d="M${F(wr[0]+9)} ${F(wr[1]-4.5)}C${F(wr[0]+3)} ${F(wr[1]-5.5)} ${F(wr[0]-6)} ${F(wr[1]-4)} ${F(wr[0]-8.5)} ${F(wr[1]+1)}C${F(wr[0]-9)} ${F(wr[1]+6)} ${F(wr[0]-3)} ${F(wr[1]+8)} ${F(wr[0]+9)} ${F(wr[1]+7)}Z" fill="${C.l}" opacity="${F(u)}"/><path d="M${F(wr[0]+9)} ${F(wr[1]-4.5)}C${F(wr[0]+3)} ${F(wr[1]-5.5)} ${F(wr[0]-6)} ${F(wr[1]-4)} ${F(wr[0]-8.5)} ${F(wr[1]+1)}C${F(wr[0]-9)} ${F(wr[1]+6)} ${F(wr[0]-3)} ${F(wr[1]+8)} ${F(wr[0]+9)} ${F(wr[1]+7)}" fill="none" stroke="${E}" stroke-width="1.3" stroke-linecap="round" opacity="${F(u)}"/>`;
 // 大臂和小臂上的小羽
 const pt=p=>F(p[0])+' '+F(p[1]);
 o+=`<path d="M${pt([s0[0]-9,s0[1]-3])}C${pt([s0[0]+7,s0[1]-7])} ${pt([el[0]+4,el[1]-24])} ${pt([el[0]+7,el[1]-3])}C${pt([el[0]+7,el[1]+7])} ${pt([el[0]-3,el[1]+9])} ${pt([el[0]-11,el[1]+8])}L${pt([wr[0]+3,wr[1]+7])}C${pt([wr[0]-5,wr[1]+6])} ${pt([wr[0]-5,wr[1]-7])} ${pt([wr[0]+3,wr[1]-8])}L${pt([el[0]-15,el[1]-9])}C${pt([el[0]-18,el[1]-16])} ${pt([s0[0]-7,s0[1]+17])} ${pt([s0[0]-9,s0[1]-3])}Z" fill="${C.l}" stroke="${E}" stroke-width="1.3" stroke-linejoin="round"/>`;
 let sc='';const add=(x,y,a,r)=>{const f=a/DEG,c=(X,Y)=>F(x+X*cos(f)-Y*sin(f))+' '+F(y+X*sin(f)+Y*cos(f));sc+=`M${c(-r,-r*.4)}Q${c(0,r)} ${c(r,-r*.4)}`};
 for(let r=0;r<4;r++)for(let i=0;i<2+(r%2);i++){const c=lp(s0,el,.12+r*.21);add(c[0]+(i-(r%2?1:.5))*7.4-1,c[1]+3,-14,3.5)}
 for(let i=0;i<4;i++){const c=lp([el[0]-5,el[1]],wr,.1+i*.24);add(c[0],c[1]-2.4,12,3.2);add(c[0]-3.6,c[1]+2.4,12,3)}
 return[o+`<path d="${sc}" fill="none" stroke="${E}" stroke-width="1" stroke-linecap="round" opacity=".8"/>`,hd]}

// ---------- 一只翅膀，三个姿势之间连着变：收在身边 F、张开 O、放到身前 M ----------
const WF={s:[25,-82],a1:-80,l1:30,a2:-98,l2:16,hA:-97,hl:9,out:-91,inn:-100,pl:.33,wr:.72,A0:-88,A1:-94,L:33,ds:1,fs:.35,bd:0,pw:.8},
 WO={s:[17,-80],a1:-28,l1:36,a2:9,l2:47,hA:26,hl:30,out:34,inn:-47,pl:.97,wr:1.12,A0:-97,A1:-56,L:48.6,ds:0,fs:1,bd:11,pw:1},
 WM={s:[27,-81],a1:-60.6,l1:36.7,a2:-153.4,l2:31.3,hA:-184,hl:8,out:-172,inn:-198,pl:.35,wr:.42,A0:-70,A1:-97,L:42,ds:1,fs:-1,bd:-5,pw:.62};
const WL={...WO,a1:-37,a2:-6,hA:3,out:9,inn:-34,L:33,wr:.92,pl:.86,A0:-92,A1:-44,bd:5},WU={...WO,a1:46,a2:74,hA:92,out:100,inn:8,A0:-78,A1:-14,pl:.9,L:44},
 WD={...WM,a2:WM.a2+360,hA:WM.hA+360,out:WM.out+360,inn:WM.inn+360};
// 从头顶收回腹前：肘先往下沉，小臂再转到胸前，往下按到肚子
const down=u=>{const e=ease(u*1.35),v=cl((u-.12)/.88),f=mix(v,ease(v),.45),o=wl(WU,WD,f);for(const k of['a1','l1','s'])o[k]=k=='s'?lp(WU.s,WD.s,e):mix(WU[k],WD[k],e);for(const k of['pl','pw','L','wr','ds'])o[k]=mix(WU[k],WD[k],e);return o};
const wl=(a,b,u)=>{const o={};for(const k in a)o[k]=Array.isArray(a[k])?lp(a[k],b[k],u):mix(a[k],b[k],u);return o},short=(o,k)=>{o.pl*=k;o.L*=mix(1,k,.45);return o};
function wing(w){const c3=(a,b)=>{const p=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)),A=p(a),B1=p(b);return`rgb(${A.map((v,i)=>mix(v,B1[i],w.ds)|0)})`},C={};for(const k of['p','s','t','g','m','l','e'])C[k]=c3(PAL.bot[k],PAL.top[k]);const E=C.e,s0=w.s,el=at(s0,w.a1,w.l1),wr=at(el,w.a2,w.l2),ti=at(wr,w.hA,w.hl),PL=[70,75,82,90,98,106,112,113,106,90],V2='rgba(18,22,36,.17)',sA=u=>mix(w.A0,w.A1,Math.pow(u,1.1)),sL=u=>w.L*mix(1,w.wr,u);let o='';
 for(let i=0;i<4;i++){const u=i/4,p=lp(s0,el,.25+u*.75);o+=fe(...p,mix(w.A0-7,w.A0,u),w.L*mix(.72,.98,u),14,-2,C.t,E,{shaft:1,vane:V2})}
 for(let i=0;i<9;i++){const u=(i+.4)/9,p=lp(el,wr,u);o+=fe(...p,sA(u),sL(u),mix(15,12.5,w.ds),mix(-3,5,u)*(1-w.ds),i%2?C.s:C.t,E,{shaft:1,vane:V2})}
 for(let i=0;i<10;i++){const u=i/9,p=lp(wr,ti,.02+u*.95);o+=fe(...p,mix(w.inn,w.out,Math.pow(u,.92)),PL[i]*w.pl,mix(17,12.5,u)*w.pw,w.bd*mix(.9,.8,u),i%2?C.p:C.s,E,{shaft:1,vane:V2,sharp:u>.45})}
 const cs=mix(1,.62,w.ds);for(let i=0;i<9;i++){const u=i/8,p=lp(wr,ti,u*.95);o+=fe(...p,mix(w.inn,w.out,Math.pow(u,.92)),mix(35,33,u)*mix(.35,1,w.pl),13*w.pw,w.bd*.5,C.g,E,{vane:V2})}
 for(let i=0;i<11;i++){const u=(i+.3)/11,q1=(u-.35)/.65,p=u<.35?lp(s0,el,.2+u/.35*.8):lp(el,wr,q1);o+=fe(...p,u<.35?w.A0-4:sA(q1),32*cs*(u<.35?1:mix(1,w.wr,q1)),13,0,C.g,E,{vane:V2})}
 for(let i=0;i<9;i++){const u=i/8,p=lp(wr,ti,u*.9);o+=fe(...p,mix(w.inn+4,w.out-2,Math.pow(u,.92)),20*mix(.4,1,w.pl),11*w.pw,0,C.m,E)}
 for(let i=0;i<12;i++){const u=(i+.3)/12,q1=(u-.35)/.65,p=u<.35?lp(s0,el,.15+u/.35*.85):lp(el,wr,q1);o+=fe(...p,u<.35?w.A0-4:sA(q1)+3,20*cs*(u<.35?1:mix(1,w.wr,q1)),11.5,0,C.m,E)}
 // 手臂：沿骨头的一条，两边留出厚度
 const n0=a=>[-sin(a/DEG),-cos(a/DEG)],up=(p,a,k)=>{const v=n0(a);return[p[0]+v[0]*k,p[1]+v[1]*k]},pt=p=>F(p[0])+' '+F(p[1]),th=mix(9,8,w.ds),hm=(w.a2+w.hA)/2,em=(w.a1+w.a2)/2,ed=k=>[up(s0,w.a1,k*th*1.1),up(lp(s0,el,.5),w.a1,k*th*1.25),up(el,em,k*th*1.2),up(lp(el,wr,.5),w.a2,k*th),up(wr,hm,k*th*.85),up(ti,w.hA,k*4)],sm2=(P,first)=>{let d=(first?'M':'L')+pt(P[0]);for(let i=1;i<P.length-1;i++)d+=`Q${pt(P[i])} ${pt(lp(P[i],P[i+1],.5))}`;return d+'L'+pt(P[P.length-1])};
 const web=Math.max(0,w.fs)*(1-w.ds);if(web>.05){const m=lp(s0,wr,.5),t=lp(m,el,mix(1,.3,web));o+=`<path d="M${pt(s0)}Q${pt(up(t,w.a2,4))} ${pt(up(wr,hm,6))}L${pt(el)}Z" fill="${C.l}" stroke="${E}" stroke-width="1.2" stroke-linejoin="round"/>`}
 o+=`<path d="${sm2(ed(1),1)}Q${pt(at(ti,w.hA,5))} ${pt(ed(-1)[5])}${sm2(ed(-1).reverse(),0)}Z" fill="${C.l}" stroke="${E}" stroke-width="1.2" stroke-linejoin="round"/>`;
 let sc='';for(const[A,B1,a,N]of[[s0,el,w.a1,4],[el,wr,w.a2,5]])for(let i=0;i<N;i++){const p=lp(A,B1,(i+.5)/N);for(const k of[-4,2.4])sc+=`M${F(p[0]-3.3+k*.4)} ${F(p[1]-1.3+k)}q3.3 4.6 6.6 0`}
 return o+`<path d="${sc}" fill="none" stroke="${E}" stroke-width=".9" stroke-linecap="round" opacity=".7"/>`}
// ---------- 正面的乌鸦：wo 张翅 0..1，me 收到打坐 0..1，sq 横向压扁（转身用） ----------
function front(p){const u=p.me,T=PAL.top;let o='',tl='';Q.lid=p.lid*100;const by=mix(0,9,u)+12*(p.cr||0);
 const spread=mix(26,96,Math.max(p.wo,u));for(const i of[0,8,1,7,2,6,3,5,4]){const v=(i-4)/4;tl+=fe(v*7.5,-32+by*u,-90+v*spread/2,mix(47,56,u)-6*v*v,13,0,i%2?'#232A3D':'#283046',T.e,{shaft:1})}
 const cy=12*(p.cr||0),dip=v=>1-.44*sin(PI*cl(v)),pose=u>0?down(p.mr/.8):p.up>0?wl(WL,WU,p.up):short(wl(WF,WL,p.wo),dip(p.wo)),both=v=>`<g transform="scale(-1 1)">${v}</g><g>${v}</g>`,w=u<1?`<g transform="translate(0 ${F(cy)})">${both(wing(pose))}</g>`:'',arm=sm(.86,1,u),behind=u>0?p.mr<.2:p.wo>.3;
 const leg=k=>{const v=ease(u*1.15),hip=[k*13,-30+cy],fo=lp([k*15,H-3],[-k*19,-10.5],v),kn=lp([k*(14.5+cy*.75),-10+cy*.2],[k*mix(16,Q.knee*.35,v),-17],v),st=(d,wd,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round"/>`,hp=lp(hip,[k*(Q.knee-3),-28],v),d=`M${F(hp[0])} ${F(hp[1])}Q${F(kn[0])} ${F(kn[1])} ${F(fo[0])} ${F(fo[1])}`,ts=[0,1,2].map(i=>lp([[-9,1.6],[9,1.6],[0,4.6]][i],[[-k*10,-3.4],[-k*10.5,2],[-k*6,6]][i],v)).map(q=>`M${F(fo[0])} ${F(fo[1])}Q${F(fo[0]+q[0]*.58)} ${F(fo[1]+q[1]*.35-1)} ${F(fo[0]+q[0])} ${F(fo[1]+q[1])}`);return st(d,7,'#5E4E40')+st(d,5,L)+ts.map(q=>st(q,5.8,'#5E4E40')).join('')+ts.map(q=>st(q,4.1,L)).join('')};
 o+=tl;if(behind)o+=w;if(u<.5)o+=leg(-1)+leg(1);
 o+=`<g transform="translate(0 ${F(by)})">`+[-1,1].map(k=>`<path d="M${k*4} -44C${k*8} -52 ${k*28} -52 ${k*29} -38C${k*28} -27 ${k*20} -20 ${k*15.5} -13C${k*8} -20 ${k*3} -32 ${k*4} -44Z" fill="${D}" stroke="${R}" stroke-width="1.4" opacity="${F(1-ease(u*1.6))}"/>`).join('');
 o+=`<path d="M0 -100C18 -100 30 -92 34 -76C38 -58 33 -38 20 -28C12 -22 5 -20 0 -20C-5 -20 -12 -22 -20 -28C-33 -38 -38 -58 -34 -76C-30 -92 -18 -100 0 -100Z" fill="${D}" stroke="${R}" stroke-width="1.5"/>`;
 // 胸口的羽片：越往下越大越淡
 let s='';for(let r=0;r<5;r++){const y=-73+r*10.5,N=4+(r<3?r%2:0)-(r>3?1:0),wd=mix(24,15,r/4);for(let i=0;i<N;i++){const x=N>1?mix(-wd,wd,i/(N-1)):0;s+=`M${F(x-4.4)} ${F(y-2.6)}Q${F(x)} ${F(y+4.6)} ${F(x+4.4)} ${F(y-2.6)}`}}
 o+=`<path d="${s}" fill="none" stroke="${R}" stroke-width="1" stroke-linecap="round" opacity=".45"/>`;
 o+='</g>';if(u>=.5)o+=leg(1)+leg(-1);if(u>.3)o+=`<g transform="translate(0 -36) scale(${F(mix(.3,1,ease((u-.3)/.5)))}) translate(0 36)">`+[-1,1].map(k=>`<path d="M${k*3} -36C${k*10} -42 ${k*(Q.knee-2)} -38 ${k*(Q.knee+6)} -23C${k*(Q.knee+9)} -14 ${k*(Q.knee+3)} -7 ${k*(Q.knee-5)} -9C${k*(Q.knee-14)} -12 ${k*7} -16 ${k*3} -36Z" fill="${D}" stroke="${R}" stroke-width="1.4" stroke-linejoin="round"/>`).join('')+'</g>';
 if(!behind)o+=u>0?`<g transform="translate(0 ${F(by)})" opacity="${F(1-arm*arm)}">${w}</g>`:w;if(arm>0){const[a,hd]=armS();o+=`<g transform="translate(0 9)" opacity="${F(Math.min(1,arm*1.7))}">${both(hd+a)}</g>`}
 o+=`<g transform="translate(0 ${F(by)})">`;
 const HY=-116,sp=(x,y,k)=>`L${F(x+k*3.2)} ${F(y+5)}`;
 o+=`<path d="M-21 ${HY+4}C-24 -98 -31 -95 -33 -84L-27 -86L-25 -77L-18.5 -82L-14 -72L-8 -79L0 -67L8 -79L14 -72L18.5 -82L25 -77L27 -86L33 -84C31 -95 24 -98 21 ${HY+4}Z" fill="${D}"/><path d="M-22 ${HY+9}C-24 -98 -31 -95 -33 -84L-27 -86L-25 -77L-18.5 -82L-14 -72L-8 -79L0 -67L8 -79L14 -72L18.5 -82L25 -77L27 -86L33 -84C31 -95 24 -98 22 ${HY+9}" fill="none" stroke="${R}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>`;


 const tp=u>0?ease((p.mr-.14)/.12)*(1-ease((p.mr-.58)/.16)):0;return o+face(HY,p.mouth||0)+'</g>'+(tp>0?`<g transform="translate(0 ${F(by)})" opacity="${F(tp)}">${w}</g>`:'')}
return{front,Q}})(),front=FR.front;
// ---------- 种子拼成的字 ----------
const words=t=>{try{return[...new Intl.Segmenter('zh',{granularity:'word'}).segment(t)].map(o=>o.segment)}catch{return[...t]}};
let SD0=null,SK0='';
function seedText(txt){const EM=22,K=5,SPC=1.13,cw=c=>/[\u0000-\u00ff]/.test(c)?.6:SPC,len=t=>[...t].reduce((a,c)=>a+cw(c),0),tot=[...txt].length,per=tot<=12?12:Math.max(9,Math.ceil(tot/Math.ceil(tot/12))+1),L=[''];
 for(const wd of words(txt)){if(L[L.length-1]&&len(L[L.length-1]+wd)/SPC>per&&!/^[，。！？、；：,.!?…”』」）]/.test(wd))L.push('');for(const c of wd){if(len(L[L.length-1]+c)/SPC>per+1)L.push('');L[L.length-1]+=c}}
 const c=document.createElement('canvas'),W=Math.ceil((Math.max(...L.map(len))+1)*EM*K),HH=Math.ceil(L.length*EM*1.2*K);const y=Raster.begin(c,W,HH,true);y.font=`${EM*K}px KuaiLe,'PingFang SC',sans-serif`;y.textAlign='center';y.textBaseline='middle';L.forEach((t,i)=>{t=t.trim();let x=W/2-len(t)*EM*K/2;for(const c of t){const w=cw(c)*EM*K;y.fillText(c,x+w/2,(i+.5)*EM*1.2*K);x+=w}});
 // 每个点离笔画边有多远：种子先沿笔画正中排，像串珠子
 const a=y.getImageData(0,0,W,HH).data,D1=new Float32Array(W*HH);for(let i=0;i<D1.length;i++)D1[i]=a[i*4+3]>120?1e3:0;
 for(let i=W;i<D1.length;i++)if(D1[i])D1[i]=Math.min(D1[i],D1[i-1]+1,D1[i-W]+1,D1[i-W-1]+1.41,D1[i-W+1]+1.41);
 for(let i=D1.length-W-1;i>=0;i--)if(D1[i])D1[i]=Math.min(D1[i],D1[i+1]+1,D1[i+W]+1,D1[i+W+1]+1.41,D1[i+W-1]+1.41);
 const P=[];for(let i=0;i<D1.length;i++)if(D1[i]>1.5)P.push(i);P.sort((p,q)=>Math.round(D1[q]/2)-Math.round(D1[p]/2)||p-q);
 const sp=1.55*K,G=new Map(),out=[];for(const i of P){const x=i%W,v=i/W|0,gx=x/sp|0,gy=v/sp|0;let ok=1;for(let u=-1;u<2&&ok;u++)for(let w=-1;w<2;w++){const q=G.get((gx+u)+(gy+w)*4096);if(q&&q.some(o=>(o[0]-x)**2+(o[1]-v)**2<sp*sp)){ok=0;break}}if(!ok)continue;const k=gx+gy*4096;G.has(k)?G.get(k).push([x,v]):G.set(k,[[x,v]]);
  out.push({x:(x-W/2)/K,y:(v-HH)/K,a:rnd(0,PI),r:rnd(.93,1.12),q:rnd(0,1),sx:rnd(-19,19),j:rnd(-1,1),c:rnd(0,1)})}
 return{P:out,w:W/K-EM*.6,h:HH/K}}
// tf：聚成字的时间；fl：0..1 往上飞散
function drawText(c,x0,y0,k,ti,fl){if(!Q0.txt.trim())return;const key=Q0.txt+(document.fonts.check('20px KuaiLe',Q0.txt)?1:0);if(key!==SK0){SK0=key;SD0=seedText(Q0.txt)}
 const hw=SD0.w/2||1,L=[];for(const p of SD0.P){const de=(p.x/hw+1)*.5*.75+p.q*.3,u=cl((ti-de)/1);if(u<=0)continue;const e=ease(u),f=cl((fl*1.5-p.q*.3-(p.x/hw+1)*.1)/1),up=f*f*.6+f*.4;L.push([mix(p.sx/k,p.x,e)+sin(PI*u)*p.j*5+p.j*up*7+sin(f*5+p.q*6)*1.2*f,mix(6/k,p.y,1-(1-u)**2.2)-up*46,p,Math.min(1,u*5)*(1-ease(f)),mix(.75,1,e)])}
 c.save();c.translate(x0,y0);c.scale(k,k);const el=(q1,g)=>{const[x,y,p,al,z]=q1;c.globalAlpha=al;c.beginPath();c.ellipse(x,y,1.02*p.r*z+g,.76*p.r*z+g,p.a,0,2*PI);c.fill()};
 c.fillStyle='#6f5c3a';for(const o of L)el(o,.34);for(const o of L){c.fillStyle=o[2].c<.5?'#F6EDD6':o[2].c<.8?'#EFE2C2':'#FBF6E8';el(o,0)}
 c.fillStyle='#fff';for(const[x,y,p,al,z]of L){c.globalAlpha=al*.8;c.beginPath();c.arc(x-.3*z,y-.32*z,.27*z,0,2*PI);c.fill()}c.restore()}
// ---------- 时间表 ----------
let c1=null,wk=null,WT=4,lastT=1e9;const KS=.5,E1=.38,E2=.34;
const TL=()=>{const a=WT+E1+E2,b=a+.3,c=b+1.05,d=c+2.1,e=d+Q0.hold,f=e+2.7,g=f+.9,h=g+1.2,i=h+2.6,j=i+.25,k=j+2.05+Q0.say;return{turn:WT,sw:WT+E1,std:a,open:b,low:c,up:d,fold:e,sat:f,gho:g,sink:h,in:i,txt:j,fly:k,end:k+FLY}};
const FLY=2.6,Q0={hold:.8,say:2.5,txt:''};
const start=w=>{me.y=0;face=1;me.x=-Math.min(w/2+26,170);cur={...UP};T=0;bT=-1e9;wk=walk(0);WT=wk.dur;lastT=0};
function svg(t,o){ // o：地面 g、菜梗顶离地多高 top(0..1)、画布宽
 const K0=TL(),G=o.g;if(t<K0.sw){if(!c1||c1.host!==o.el||c1.el!==o.el.firstChild){SvgParts.put(o.el,'<g class="sc"></g>');c1=make(o.el.firstChild);c1.host=o.el}me.y=G;T=t*1000;let s;if(t<WT)s=wk.step(t,.016);else{const u=ease((t-WT)/E1);s=stand();s.p=[0,G];body(s,UP);s.ps=88*u;s.feet=BX.map(b=>[b,H,0]);const z=ease((t-WT-E1*.45)/(E1*.55));s.sx=mix(1,.42,z);s.p=[mix(0,1.5,z),G];msg='停下，头先转过来看你'}draw(c1,s);return null}
 if(c1){c1=null}
 const wo=ease((t-K0.open)/(K0.low-K0.open)),ur=cl((t-K0.low)/(K0.up-K0.low)),up=t<K0.low?0:ease(ur)+(t>K0.up-.25?.06*sin((t-K0.up+.25)*4)*Math.exp(-(t-K0.up+.25)*1.5):0),cr=sm(K0.open-.1,K0.low-.15,t)*(1-ease(ur*1.25)),me0=cl((t-K0.fold)/(K0.sat-K0.fold)),me1=me0<1?mix(me0,ease(me0),.6):1,sq=mix(.5,1,ease((t-K0.sw)/E2)),lift=ease((ur-.06)/.94),gh=ease((t-K0.gho)/(K0.sink-K0.gho)),si=cl((t-K0.sink)/(K0.in-K0.sink)),sk=mix(si*si,ease(si),.6),bl=t%3.7<.13&&me1<.2?1:0;
 msg=t<K0.std?'转过身来，正对着你':t<K0.open?'站定':t<K0.low?'身子往下压，打开翅膀':t<K0.up?'双手从两侧往上举，菜梗跟着升起来':t<K0.fold?'举过头顶':t<K0.sat?'双手从胸前收回腹前交叉，盘腿坐下':t<K0.gho?'坐在菜梗上':t<K0.sink?'身子慢慢变虚':t<K0.in?'往下没入菜梗，菜梗从上往下变紫':t<K0.fly?'断口上浮出米白的种子，聚成一行字':'字往上飞，越来越淡';
 const top=o.top*lift,stY=G-top,br=me1>=1?.6*sin((t-K0.sat)*2.6)*(1-gh):0,y=stY-mix(H-3-2*lift,-1,me1)*KS-(o.rim*lift*mix(.55,1,me1))+br+sk*76,sh=lift>0&&lift<1?.5*sin(t*46):0;let h='';
 if(t<K0.in){const cr1=front({wo,up,cr,me:me1,mr:me0,lid:me1>0?ease((me0-.35)/.5):bl}),bd=`<g transform="translate(${F(sh)} ${F(y)}) scale(${F(KS*sq*mix(1,.8,sk))} ${KS})">${cr1}</g>`;
  // 虚化以后，断口前沿以下的部分先淡掉，再整个往下没进去
  const ry=stY-6.3,mk=v=>`<rect x="-300" y="-400" width="600" height="${F(ry+400)}" fill="#fff"/><path d="M-24.5 ${F(ry-1)}H24.5C23 ${F(ry+3.6)} 12 ${F(ry+5.6)} 0 ${F(ry+5.6)}C-12 ${F(ry+5.6)} -23 ${F(ry+3.6)} -24.5 ${F(ry-1)}Z" fill="#fff"/><rect x="-300" y="${F(ry)}" width="600" height="300" fill="#fff" opacity="${F(v)}"/>`;
  h=gh>0?`<mask id="gm" maskUnits="userSpaceOnUse" x="-300" y="-400" width="600" height="900">${mk(1-gh)}</mask><g mask="url(#gm)"><g opacity="${F(mix(1,.5,gh)*(1-.35*sk)*(1-ease((si-.8)/.18)))}">${bd}</g></g>`:bd}
 return{h,lift,sh,pur:cl((sk-.1)/.86),text:t>K0.txt?c=>{const k=Math.min(1,(o.w-10)/((SD0?SD0.w:Q0.txt.length*25)+6));drawText(c,0,stY-o.rim-13,k,t-K0.txt,cl((t-K0.fly)/FLY))}:null}}
return{release(){c1=null},svg,start,TL,Q:Q0,dur:()=>TL().end,msg:()=>msg,ph:(p)=>{const k=TL();return[0,k.open-.2,k.fold-.2,k.gho-.2][p]}}})();
