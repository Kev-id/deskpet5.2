;const OldCrow=(()=>{

// 乌鸦的大脑：只算位置和姿势，不碰画面
const cl=u=>Math.max(0,Math.min(1,u)),PI=Math.PI,ease=u=>{u=cl(u);return u*u*(3-2*u);},mix=(a,b,u)=>a+(b-a)*u,DEG=180/PI,sin=Math.sin,cos=Math.cos;
const V={mu:2,ml:32,mr:15,ld:130,lc:4,wP:35,wT:12,wB:25,wO:18,wS:10,pj:60,pc:40,pt:15,pb:50,pm:85,wk:3.5,ch:70,dh:30,pl:100,sp:3,ce:-30,ln:135,lg:40,fl:15,fs:130,dn:58,bd:70,an:65,ab:160,af:220,ba:45,br:25,bt:40,pz:110,iz:90,dr:80,wa:190,so:135,hu:60,ts:65,tt:45,rts:35,rtt:20,l1:-5,l2:60,tl:200,s1:85,s2:60,mx:5,bn:7,ri:1.4,ci:6,ft:.7,fv:3.4,cr:10,fo:.45,ta:35,td:170,g1:.45,g2:.5,tp:8,tt1:240,ya:165,dn2:10,le:90,h1:1.7,h2:.9,fd:65,ex:12,k1:110,k2:70,wv:70,j1:120,j2:60,jh:23,jd:26,w1:29,w2:45,bk:102,bf:38,sk:80,pr:70,p1:.55,p2:1.05,pn:5,tn:4,tl2:.9,tg:.19,tb:14,ko:100,kt:350,kn:5,xh:25,xt:410,xc:16,xl:.5,xa:53,xb:54};
function wp(p){p-=Math.floor(p);const d=V.dn/100;return p<d?.5*p/d:.5+.5*(p-d)/(1-d);}
let S=.45;const H=12,HANG=-34,BX=[-4,17],BK=[64,14],TXG=66,PV=[20,-84];
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[ri(0,a.length-1)],hit100=p=>Math.random()*100<p,sg=(a,b,t)=>ease((t-a)/(b-a));
const rot=(v,a)=>[v[0]*cos(a)-v[1]*sin(a),v[0]*sin(a)+v[1]*cos(a)];
const tors=(P,ox,oy,p)=>{const v=rot([p[0]-5,p[1]+36],P/DEG);return[5+ox+v[0],-36+oy+v[1]];};
const REST={P:0,ox:0,oy:0,hc:[36,-110],R:0};
const lerpP=(a,b,u)=>({P:mix(a.P,b.P,u),ox:mix(a.ox,b.ox,u),oy:mix(a.oy,b.oy,u),hc:[mix(a.hc[0],b.hc[0],u),mix(a.hc[1],b.hc[1],u)],R:mix(a.R,b.R,u)});
const fy=i=>scr[i].fl;let scr=[],links=true;
let T=0,on=true,Q=[],cur=null,mode='free',alert=false,noTug=0,lastAct='',force='',ws=1,post=null,snap=null,held=null;
const w={side:0,wall:false,ws:1,a:200,h:0,sx:1},hd={y:0,ro:0,ex:0,ey:0};
const say=t=>{label=t;};let label='';
const phi=()=>w.wall?-90*w.ws:0,upw=()=>w.sx===w.ws,wx=(i,d)=>d>0?scr[i].x1:scr[i].x0;
const pos=(d=0)=>w.wall?[wx(w.side,w.ws),fy(w.side)-w.h-(upw()?d:-d)]:[w.a+w.sx*d,fy(w.side)];
const move=d=>{if(w.wall)w.h+=upw()?d:-d;else w.a+=w.sx*d;};
let bT=-1e9,bN=2000;const blink=()=>{bT=T;bN=T+rnd(1800,5200);},lidv=()=>{if(T>bN)blink();const b=T-bT;return b<70?b/70:b<100?1:b<190?1-(b-100)/90:0;};
let kT=-1e9,kw=false,busy=false;const kv=()=>{const b=T-kT,h=V.kt;return b<0||b>h+220?0:b<80?ease(b/80):b<80+h?1-.12*Math.abs(sin((b-80)/70)):1-ease((b-80-h)/140);};
const caw=()=>{if(busy)kw=true;else kT=T;};
function base(){const y=ease(hd.y),rl=Math.abs(sin(hd.ro/DEG)),m=sin(PI*cl(hd.y));return{sx:w.sx,phi:phi(),th:-2.5*y,tail:-3*y,hc:[mix(36,24,y)+2*m,mix(-110,-111,y)-1.5*m+rl*3],ps:V.ya*hd.y,ro:hd.ro,pt:V.dn2*y+V.tp*rl,ex:hd.ex,ey:hd.ey,bw:-1.5*rl,bl:lidv(),F:1,w:0,m:1,an:38,hu:0,hp:1,G:1,ts:14,tt:2,k:0};}
function show(s){const k=mode==='held'?0:kv();if(k){const f=cl((s.ps||0)/165)>.5?-1:1;s.k=k*V.ko/100;if(s.hc){s.hc=[s.hc[0]+f*V.kn*.9*k,s.hc[1]-V.kn*.5*k];s.R=(s.R||0)-f*V.kn*.8*k;}if(!s.hip)s.th-=V.kn*.45*k;s.tail-=V.kn*.9*k;s.bw=(s.bw||0)-1.5*k;}s.S=S;s.mm=2;if(fade){const g=ease((T-fade.t0)/240);if(g>=1)fade=null;else s=blend(fade.st,s,g);}snap=s;}
let fade=null;
const hcOf=s=>{const na=(s.hu||0)*-.45/DEG;return s.hc||[18+18*cos(na)+26*sin(na),-84+18*sin(na)-26*cos(na)];},Rof=s=>s.R!=null?s.R:-(s.hu||0);
function snapFrom(s){const st={...s};if(s.p){const d=rot([S*s.sx*-8.5,S*(-92-s.gl)],(s.phi||0)/DEG);st.nx=s.p[0]+d[0];st.ny=s.p[1]+d[1];}else{st.nx=s.x;st.ny=s.y;}
if(s.hip){const v=rot([PV[0]-5,PV[1]+36],s.th/DEG);st.bx=5+(s.bx||0)+v[0]-PV[0];st.by=-36+(s.by||0)+v[1]-PV[1];st.hip=0;}st.R=Rof(s);st.hc=hcOf(s);return st;}
function blend(st,s,g){const m=(k,d=0)=>mix(st[k]==null?d:st[k],s[k]==null?d:s[k],g),h=hcOf(s),o={...s};for(const k of['th','bx','by','phi','ps','ro','tail','ts','tt','hp','F'])o[k]=m(k);o.R=mix(st.R,Rof(s),g);o.hc=[mix(st.hc[0],h[0],g),mix(st.hc[1],h[1],g)];return o;}
function put(s,gl,feet,d=0){s.p=pos(d*S);s.gl=gl;s.feet=feet;show(s);}
const plant=(gl,d=0)=>BX.map(b=>[b-d,gl,0]);
const seg=(nm,d,f,o)=>({nm,d,f,...o});
function idle(s){const br=sin(T/620);s.th+=.5*br;s.tail+=1.2*br;put(s,H+.9*br,plant(H+.9*br));}
const still=(nm,d,f,o)=>seg(nm,d,u=>{if(f)f(u);idle(base());},o);
const over=u=>ease(u/.82)+.05*sin(PI*cl((u-.6)/.4));
let calm=true;
const headTo=to=>[still('回头看',V.le,u=>{hd.ex=-ease(u);}),still(to?'回头看':'转回前面',()=>V.tt1*(calm?1:1.5),u=>{if(u<.15&&T-bT>400)blink();hd.y=to?over(u):1-over(u);hd.ex=-1+ease(u*1.4);},{end(){hd.y=to;hd.ex=0;}})];
function look(ms,nm){let nx=0,tx=0,ty=0;return still(nm||'停下来看看',ms,()=>{if(T>nx){tx=nx?pick([0,.9,-.8,0]):0;ty=nx?pick([0,-.8,.6]):0;nx=T+rnd(350,1100);}hd.ex+=(tx-hd.ex)*.3;hd.ey+=(ty-hd.ey)*.3;},{end(){hd.ex=hd.ey=0;}});}
const hold=()=>(calm?V.h1:V.h2)*1000*rnd(.6,1.4);
function tilts(){const m=ri(1,2),A=V.ta*pick([1,-1]),o=[],nm='歪头';for(let i=0;i<m;i++){o.push(still(nm,V.td,u=>{hd.ro=A*over(u);}),still(nm,V.g1*1000,()=>{hd.ro=A;}),still(nm,V.td*1.35,u=>{hd.ro=mix(A,-A,over(u));}),still(nm,V.g1*1000,()=>{hd.ro=-A;}),still(nm,V.td,u=>{hd.ro=-A*(1-ease(u));},{end(){hd.ro=0;}}));if(i<m-1)o.push(still(nm,V.g2*1000));}return o;}
const mood=()=>{calm=hit100(V.pm);},backLook=()=>[...headTo(1),look(hold(),'回头看'),...(hit100(calm?60:18)?tilts():[]),...headTo(0)];
function wfoot(p){const A=22;p-=Math.floor(p);if(p<.6)return[A-2*A*p/.6,0,0];const u=(p-.6)/.4;return[-A+2*A*ease(u),-15*sin(PI*u),u<.6?42*sin(PI*u/.6):-12*sin(PI*(u-.6)/.4)];}
function walk(D,nm){D=Math.max(0,D);const v=V.wv/1000,r=Math.max(1,Math.min(260,D/v));let dur=D/v+r,l=0,ps=null;
const o=seg(nm||'走路',dur,(u,t)=>{if(o.stop&&t>=r&&t<dur-r){D=l+v*r/2;dur=t+r;o.d=dur;o.stop=0;}const d=t<r?v*t*t/2/r:t<dur-r?v*(t-r/2):D-v*(dur-t)*(dur-t)/2/r,ph=(ps?.6:0)+d/(44/.6),m=Math.min(ease(t/r),ease((dur-t)/r)),up=ps?ease(t/280):1,s=base(),gl=mix(H-V.cr,H,up)+2.2*m*cos(ph*4*PI+.6);
move((d-l)*S);l=d;s.th+=1.6*m*sin(ph*2*PI)+10*(1-up);s.tail+=2.5*m*sin(ph*4*PI)-8*(1-up);
put(s,gl,[0,1].map(i=>{const f=wfoot(ph+i*.5),st=ps&&t<dur/2?ps[i]-d:BX[i];return[mix(st,f[0]+(i?8:-1),m),gl+f[1]*m,f[2]*m];}));},{walk:1,start(){ps=post;post=null;}});return o;}
const turn=()=>[still('转身',240,u=>{hd.y=ease(u);}),seg('转身',300,u=>{const a=4*u*(1-u),c=cos(PI*u),z=Math.max(.08,Math.abs(c)),d0=w.sx;hd.y=u<.5?1:0;const s=base();s.sx=(u<.5?1:-1)*d0*z;s.tail+=6*a;const gl=H+14*a;s.p=pos();s.gl=H;const ls=BX.map(b=>[b,H-3*a-14*a,25*a]);s.gl=gl;s.feet=ls.map(f=>[f[0],f[1]+14*a,f[2]]);show(s);},{end(){w.sx=-w.sx;hd.y=0;}})];
function ram(u,sw){const an=V.bk/DEG,R0=V.bk-15.6,tx=34.6+.2*V.bf,hcA=(k,R)=>{const b=rot(BK,R/DEG);return[tx-k*cos(an)-b[0],H+3-k*sin(an)-b[1]];},h0=hcA(0,R0),ref=[48.4,H-61.8];
const ox=-15.3+h0[0]-ref[0],oy=H-11+Math.max(-8,Math.min(8,h0[1]-ref[1])),nb0=tors(32,ox,oy,[18,-84]),Ln=Math.hypot(h0[0]-nb0[0],h0[1]-nb0[1]),P=32-sw*u,nb=tors(P,ox,oy,[18,-84]),R=R0-.62*sw*u;let best=0,pd=null;
for(let k=0;k<=70;k+=1){const h=hcA(k,R),d=Math.hypot(h[0]-nb[0],h[1]-nb[1]);if(d<=Ln){best=pd==null?0:k-1+(pd-Ln)/(pd-d);break;}if(pd!=null&&d>pd){best=k-1;break;}pd=d;}
return{P,ox,oy,hc:hcA(best,R),R};}
const setP=(s,p)=>{s.hip=1;s.th=p.P;s.bx=p.ox;s.by=p.oy;s.hc=p.hc;s.R=p.R;};
function peck(n1){const hs=[];let t=480;for(let i=0;i<n1;i++){const d=rnd(V.p1,V.p2)*1000;hs.push([t,d,rnd(V.w1,V.w2)]);t+=d;}let ps=null;
return seg('啄地板',t+150,(u,b)=>{const s=base(),up=ps?ease(b/280):1,gl=mix(H-V.cr,H,up);let p=REST,hit=1e9;const n2=hs.findIndex(([t1,d])=>b>=t1&&b<t1+d);s.ex=.4;s.ey=.7;
if(b<hs[0][0])p=lerpP({...REST,P:10*(1-up)},ram(1,hs[0][2]),ease(b/(hs[0][0]-40)));
else if(n2>=0){const[t1,d,sw]=hs[n2],z=b-t1,rise=Math.max(160,(d-V.sk-V.pr)*.5),t2=Math.max(60,d-V.sk-V.pr-rise),t3=t2+V.sk,t4=t3+V.pr,nx=hs[n2+1];
if(z<t2)p=ram(1+.06*sin(PI*z/t2),sw);else if(z<t3)p=ram(1-Math.pow((z-t2)/V.sk,2),sw);else if(z<t4){p=ram(0,sw);p.P+=2.5*sin(PI*(z-t3)/V.pr);}
else{const v=ease((z-t4)/Math.max(1,d-t4));p=nx?ram(v,mix(sw,nx[2],v)):lerpP(ram(0,sw),REST,v);}if(z>=t3)hit=z-t3;}
if(hit<240)s.hit=[hit/240,34.6+.2*V.bf];s.tail=hit<220?9*(1-hit/220):-8*(1-up);setP(s,p);put(s,gl,[0,1].map(i=>[ps?mix(ps[i],BX[i],up):BX[i],gl,0]));},{busy:1,start(){ps=post;post=null;}});}
function tugP(e,tr){const P=34-5*e,ox=1-17*e+tr,oy=H-6+4*e-tr*.4,nb=tors(P,ox,oy,[18,-84]),want=mix(31,37,Math.min(1,e));let R=60,bd=1e9;
for(let a=66;a<=100;a+=.5){const b=rot(BK,a/DEG),d=Math.abs(Math.hypot(TXG-b[0]-nb[0],H+3-b[1]-nb[1])-want);if(d<bd){bd=d;R=a;}}const b=rot(BK,R/DEG);return{P,ox,oy,hc:[TXG-b[0],H+3-b[1]],R};}
function tug(){const pl=[],N=ri(2,V.tn);let e=900;for(let i=0;i<N;i++){const L=i===N-1,d=V.tl2*1000*(L?1.4:rnd(.9,1.1));pl.push([e,d,L?1.1:rnd(.6,.9)]);e+=d+(L?0:V.tg*1000*rnd(.7,1.3));}const ge=e,g0=520,up=lerpP(REST,tugP(0,0),.55);
return seg('咬住拽',ge+1900,(u,b)=>{const s=base();let p,hit=1e9;s.tail=0;s.ex=.4;s.ey=.7;busy=b<ge+250;if(!busy&&kw){kw=false;kT=T;}
if(b<g0)p=lerpP(REST,up,sg(0,470,b));else if(b<g0+130)p=lerpP(up,tugP(0,0),Math.pow((b-g0)/130,2));
else if(b<ge){let e=0;for(const[t1,d,m]of pl)if(b>=t1&&b<t1+d){const z=(b-t1)/d;e=m*(m>1?ease(z/.45):z<.45?ease(z/.45):z<.72?1:1-ease((z-.72)/.28));}p=tugP(e,e>.45?sin(b/17)*1.1*e:0);s.tail=-14*e;s.bw=2*e;s.bl=Math.max(s.bl,.35*e);}
else{const z=b-ge,k=V.tb/14,bk={P:-V.tb,ox:-10*k,oy:2,hc:[36-22*k,-110-6*k],R:-22*k};p=z<130?lerpP(tugP(1.1,0),bk,ease(z/130)):lerpP(REST,bk,Math.exp(-(z-130)/260)*cos((z-130)/95));if(z>900)p=lerpP(REST,{P:8,ox:0,oy:0,hc:[46,-100],R:22},sg(900,1150,z)*(1-sg(1500,1750,z)));}
if(b>=g0+130)hit=b-g0-130;if(b>=ge)hit=b-ge;if(hit<240)s.hit=[hit/240,TXG];if(hit<200)s.tail+=5*(1-hit/200);setP(s,p);put(s,H,plant(H));},{busy:1});}
const COR=i=>[92,124][i]*S;
function corner(kind){let p0,p1,f0,f1,to;const TC=200,TF=kind==='hopUp'?420:330,TL=260;
return seg(kind==='up'?'跳上侧边':kind==='down'?'跳回底边':'跳到上面的屏幕',TC+TF+TL,(u,b)=>{const s=base(),C=12;s.ex=1;
if(b<TC){const v=ease(b/TC);s.th=8*v;s.tail=4*v;put(s,H-C*v,plant(H-C*v));}
else if(b<TC+TF){const z=(b-TC)/TF,a=4*z*(1-z),e=ease(z),nv=[-.7*w.ws,-.7],bg=(kind==='hopUp'?90:52)*S*a;s.p=[mix(p0[0],p1[0],z)+nv[0]*bg*(kind==='hopUp'?.3:1),mix(p0[1],p1[1],z)+nv[1]*bg];s.phi=mix(f0,f1,e);s.gl=mix(H-C,H+4,ease(z*3));s.th=mix(mix(8,-10,ease(z*3)),4,z);s.tail=16*a;s.ts=14+22*a;s.feet=BX.map((x,i)=>[x+(i?6:-4)*a,s.gl-13*a,30*a*(z<.6?1:.2)]);show(s);}
else{const z=(b-TC-TF)/TL;if(w.fl){w.fl=0;to();}const v=z<.35?ease(z/.35):1-ease((z-.35)/.65),gl=z<.35?mix(H+4,H-C*.8,v):H-C*.8*v;s.phi=phi();s.th=z<.35?mix(4,10,v):10*v;s.tail=-7*v;put(s,gl,plant(gl));}},
{air:1,start(){w.fl=1;const i=w.side;if(kind==='up'){w.ws=w.sx;const X=wx(i,w.ws);p1=[X,fy(i)-COR(1)];f1=-90*w.ws;to=()=>{w.wall=true;w.h=COR(1);};}
else if(kind==='down'){const a=wx(i,w.ws)-w.ws*COR(1);p1=[a,fy(i)];f1=0;to=()=>{w.wall=false;w.a=a;};}
else{const X=wx(i,w.ws)-w.ws*30*S,j=above(i,X);if(j<0){this.d=1;this.f=()=>{idle(base());};w.fl=0;return;}p1=[X,fy(j)];f1=0;to=()=>{w.wall=false;w.side=j;w.a=X;};}
p0=pos();f0=phi();}});}
function jump(){let a0,b0,dh,A,Bq,ya,ns,dur;const C=V.xc;
const an=(s,fb,y,gl,feet)=>{s.x=fb-w.sx*S*8.5;s.y=y;s.gl=gl;s.feet=feet;show(s);};
return[still('看准对面',V.xl*1000,u=>{const j=lat(w.side,w.sx),r=j<0?0:fy(w.side)-fy(j);hd.ex=ease(u*4);hd.ey=(r>5?-.7:r<-5?.8:0)*ease(u*4);},{end(){hd.ex=hd.ey=0;}}),
seg('跨屏幕跳',230,u=>{const s=base(),v=ease(u/.8);s.th=.7*C*v;s.tail=5*v;s.ex=1;s.hc=[36-2*v,-110+4*v];put(s,H-C*v,plant(H-C*v));}),
seg('跨屏幕跳',90,u=>{const s=base(),v=u*u*.4+u*.6,gl=mix(H-C,H+7,v);s.th=mix(.7*C,-15,v);s.tail=mix(5,13,v);s.ex=1;s.ts=mix(14,30,u);s.hc=[mix(34,40,v),mix(-106,-112,v)];s.p=[w.a+w.sx*S*12*v,fy(w.side)];s.gl=gl;s.feet=plant(gl,12*v);show(s);},{air:1}),
seg('跨屏幕跳',1,u=>{const s=base(),up=A*u-Bq*u*u,fb=mix(a0,b0-w.sx*S*8,u);s.th=u<.5?mix(-15,-3,ease(u*2)):mix(-3,11,ease(u*2-1));s.tail=mix(13,9,ease(u));s.ts=14+34*sin(PI*Math.min(1,.25+u*.75));s.ex=1;s.ey=u>.4?.6:0;s.hc=[40,mix(-112,-108,u)];
const r1=ease(u/.35),r2=ease((u-.5)/.45),ft=BX.map((b,i)=>[mix(mix(b-12,-12+i*13,r1),b+8+6*sin(PI*r2),r2),mix(mix(H+7,H-15,r1),H+4,r2),mix(mix(30,48,r1),-22*sin(PI*r2),r2)]);if(Math.abs(dh)>200*S){const o=ease(u/.12)*(1-ease((u-.8)/.2));s.F=1-o;s.an=45;s.w=wp(V.dn/100+u*Math.max(1,Math.round(dur/1000*V.fv)));}an(s,fb,ya-up,H,ft);},
{air:1,start(){ns=lat(w.side,w.sx);if(ns<0){this.d=1;Q=[];ns=w.side;b0=w.a;A=Bq=0;ya=fy(ns)-S*(99+H);a0=w.a;return;}ya=fy(w.side)-S*(99+H);const yb=fy(ns)-S*(96+H);a0=w.a+w.sx*S*12;b0=w.sx>0?scr[ns].x0+V.xb*S:scr[ns].x1-V.xb*S;dh=ya-yb;const Hm=Math.max(0,dh)+V.xh*S,m=4*Hm-2*dh;Bq=(m+Math.sqrt(Math.max(0,m*m-4*dh*dh)))/2;A=Bq+dh;dur=this.d=V.xt*Math.sqrt(Bq/(4*V.xh*S));},end(){w.side=ns;w.a=b0;}}),
seg('跨屏幕跳',330,u=>{const s=base(),C1=C*.85,v=u<.3?ease(u/.3):1-ease((u-.3)/.7),d=-8*(1-ease(u/.35));s.th=u<.3?mix(11,14,u/.3):14*v;s.tail=mix(9,0,ease(u))-10*sin(PI*u)*(1-u);s.ts=mix(23,14,ease(u));s.hc=[36+4*v,-110+2*v];const gl=u<.3?mix(H+4,H-C1,ease(u/.3)):mix(H-C1,H,ease((u-.3)/.7));put(s,gl,plant(gl,d),d);})];}
function escape(kind,x0,y0,dir,side){
const both=kind==='both',E=both?0:V.ex*.5,dl=both?0:V.fd,G=()=>fy(side),yT=()=>G()-S*(92+30),Tf=Math.max(260,V.ft*1000*Math.sqrt(Math.max(20,yT()-y0)/S/237)),N=ri(2,4),[bh,bd]=both?[V.jh,V.jd]:[45,34],hops=[],td=[];
for(let i=0;i<N;i++){const k=(i===0?(both?V.j1:V.k1):i===N-1?(both?V.j2:V.k2):100)/100;hops.push({hh:bh*k,hd:bd*(.4+.6*k),tj:68.6*Math.sqrt(bh*k)});}
let X=34,E0=V.ex*.5,tot=Tf;for(let i=0;i<=N;i++){const e=i?E:E0,tp=i?90:Math.min(90,V.ld*.5),tc=i?dl+110:V.ld-tp,d=i?dl:Math.min(V.fd,tc*.7),g=i?6+(both?0:V.ex*.35):12,lead=i?17+(both?0:V.ex):17+V.ex*.7;td.push({X,e,d,tc,tp,g,f1:X+lead,f0:X+(i?-4:8)+g*d/(tc+tp),r0:i?-4:8,r1:lead,gs:i?H+e:30,C:i?V.cr:V.lc});tot+=tc;if(i<N){X+=g+hops[i].hd;tot+=tp+hops[i].tj;}}
const lo=scr[side].x0+124*S,hi=scr[side].x1-124*S,xs=Math.max(lo,Math.min(hi,x0+dir*S*42))-(x0+dir*S*42),C=V.cr,fT=V.fo*1000,beats=Math.max(1,Math.round(Tf/1000*V.fv-.45)),pe=V.dn/100+beats+.42,lc=td[N],xl=lc.X+lc.g*lc.tc/(lc.tc+lc.tp);
return seg(both?'逃跑，并脚跳':'逃跑，前后脚跳',tot,(u0,t)=>{const s={sx:faceV(),phi:0,k:0,tail:0,hu:V.hu,an:65,F:0,m:1,w:0,th:HANG,ts:35,tt:20,hp:0,G:1,ps:0,bl:lidv()};
const ax=(x,k=1)=>x0+xs*k+dir*S*x;
if(t<Tf){const u=t/Tf,rc=ease((u-.3)/.6),e0=ease((u-.55)/.45),d0=td[0];s.x=ax(34*Math.pow(u,1.5),ease(u));s.y=y0+(yT()-y0)*mix(u*u,u*(1.6-.6*u),.38*u+.1)-3*sin(u*beats*2*PI)*u*(1-u)*4;
s.m=sg(0,Math.min(200,Tf*.3),t);s.w=wp(mix(V.dn/100,pe,u));s.an=mix(65,38,ease(u*1.3));s.th=mix(HANG,-16,ease(u*1.2));s.hu=mix(V.hu,8,ease(u*1.1));s.ts=mix(35,85,ease(u*1.6));s.tt=mix(20,24,u);s.k=t<380?ease(Math.min(t/90,(380-t)/140)):0;s.ey=.6*u;s.G=sg(.3,.85,u);
s.feet=[[mix(6,d0.r0,rc),30-d0.e,14*(1-e0)],[mix(14,d0.r1,e0),mix(30-d0.e,30,e0),mix(14,-14,e0)]];show(s);return;}
const a=t-Tf;s.w=wp(pe);s.an=38;s.F=cl((a-50)/fT);s.hu=mix(8,0,sg(0,400,a));s.ts=mix(85,14,sg(60,60+fT,a));s.tt=mix(24,2,sg(0,450,a));let b=a;const pt=(x,gl)=>{s.gl=gl;s.x=ax(x);s.y=G()-S*(92+gl);show(s);};
for(let i=0;i<=N;i++){const c=td[i],L=i===N,tt=c.tc+c.tp;
if(L||b<tt){if(L)b=Math.min(b,c.tc);const x=c.X+c.g*b/tt,gH=c.gs-c.e,gl=b<c.d?mix(c.gs,gH,b/c.d):b<c.tc?mix(gH,H-c.C,ease((b-c.d)/(c.tc-c.d))):mix(H-c.C,H+6,ease((b-c.tc)/c.tp)),q1=ease(b/c.tc),q2=ease((b-c.tc)/c.tp);
s.th=mix(mix(i?-4:-16,i?10:1,q1),-7,q2);s.tail=(i?-8:-3)*q1*(1-q2);s.hp=i?mix(mix(.55,1,q1),.55,q2):.55*ease(b/tt);s.feet=[[b<c.d?c.r0:c.f0-x,b<c.d?gH:gl,0],[c.f1-x,gl,-14*(1-cl(b/70))]];pt(x,gl);return;}
b-=tt;const h=hops[i],nx=td[i+1];
if(b<h.tj){const u=b/h.tj,arc=4*u*(1-u),x=c.X+c.g+h.hd*u,gl=mix(H+6,H+nx.e,u)+h.hh*arc,v=ease(u),tk=both?7*arc:3*arc,lu=ease((u-.35)/.65);s.th=mix(-7,-4,u)-3*arc;s.tail=8*arc;s.hp=.55;
s.feet=[[mix(c.f0-c.X-c.g,nx.r0,v),mix(H+6,H,u)-tk,26*arc],[mix(mix(c.f1-c.X-c.g,17,ease(u*1.8)),nx.r1,lu),mix(H+6,H+nx.e,u)-tk,mix(26*arc,-14,both?0:lu)]];pt(x,gl);return;}b-=h.tj;}},
{air:1,start(){w.side=side;w.wall=false;w.sx=dir;},end(){w.a=x0+xs+dir*S*(xl+8.5);post=[lc.f0-xl,lc.f1-xl];face=dir;}});}
let face=1,want=1;const faceV=()=>(face<0?-1:1)*Math.max(.1,Math.abs(face));
function grab(){const s=snap,st=snapFrom(s);fade=null;
const nn=ri(2,V.mx),list=[];let pv=V.s1;for(let i=0;i<nn;i++){const u=i/(nn-1);pv=Math.max(V.s2,Math.min(pv,i?mix(V.s1,V.s2,u)+rnd(-4,3):V.s1));list.push({v:pv,b:i===nn-1?2:Math.max(3,Math.round(V.bn*(1-.45*u)+rnd(-1,1)))});}
held={st,t0:T,x:st.nx,y:st.ny,vx:0,th:0,om:0,env:0,ph:0,i:-1,list,s:'wait',at:T+500,c0:T+80,cn:T+V.ci*1000*rnd(.8,1.8)};
face=want=s.sx<0?-1:1;mode='held';Q=[];cur=null;post=null;busy=kw=false;kT=-1e9;hd.y=hd.ro=hd.ex=hd.ey=0;alert=true;}
function hang(dt){const a=held,g=ease((T-a.t0)/260);const sd=at(mx,my),q0=scr[sd];let tx=mx,ty=my+14*S;if(!near(sd,-1,my))tx=Math.max(q0.x0+100*S,tx);if(!near(sd,1,my))tx=Math.min(q0.x1-100*S,tx);ty=Math.max(q0.top+30*S,Math.min(q0.fl-156*S,ty));a.sd=sd;
const ox=a.x,ov=a.vx;a.x+=(tx-a.x)*Math.min(1,dt*.02);a.y+=(ty-a.y)*Math.min(1,dt*.02);a.vx=(a.x-ox)/Math.max(1,dt);
const r=(a.x-q0.x0)/(q0.x1-q0.x0);if(r<.4)want=1;else if(r>.6)want=-1;face+=Math.max(-dt/110,Math.min(dt/110,want-face));
let goal=0,sp=V.s2/100;if(a.s==='wait'&&T>=a.at){a.i++;a.s='flap';a.ph=V.dn/100;a.end=a.ph+a.list[a.i].b;}
if(a.s==='flap'){const c=a.list[a.i],L=a.i===a.list.length-1;sp=c.v/100;goal=L?.72:1;a.ph+=dt/1000*V.sp*sp;if(a.ph>=a.end){goal=0;if(L)a.s='done';else{a.s='wait';a.at=T+V.ri*1000*rnd(.7,1.5);}}}
a.env+=(goal-a.env)*Math.min(1,dt*(goal>a.env?.007:.004)*(.5+sp*.6));if(a.env<.004)a.env=0;if(a.s!=='flap'&&a.env>0)a.ph+=dt/1000*V.sp*sp*.5*a.env;
const wv=wp(a.ph),m=a.env;a.om+=(-a.th*.00009-a.om*.004+(a.vx-ov)*.35*(face<0?-1:1))*dt;a.om=Math.max(-.5,Math.min(.5,a.om));a.th+=a.om*dt;a.th=Math.max(-45,Math.min(45,a.th));
if(T>a.cn){a.c0=T;a.cn=T+V.ci*1000*rnd(.5,1.7);}const ct=T-a.c0,o=-cos(2*PI*(wv-.06))*m,am=V.ba/100,na=-V.hu*.45/DEG,hc=[18+18*cos(na)+26*sin(na),-84+18*sin(na)-26*cos(na)],st=a.st;
const s={sx:faceV(),phi:mix(st.phi||0,0,g),x:a.x,y:a.y,gl:H,th:mix(st.th,HANG+o*am*45*V.br/100+a.th,g),bx:mix(st.bx||0,-o*am*40*V.bt/100,g),by:mix(st.by||0,0,g),hc:[mix(st.hc[0],hc[0],g),mix(st.hc[1],hc[1],g)],R:mix(st.R,-V.hu,g),ps:mix(st.ps||0,0,g),ro:mix(st.ro||0,0,g),lg:cos(2*PI*(wv-.2))*m*am*12-a.th*.8,tail:mix(st.tail||0,5*cos(2*PI*(wv-.24))*m,g),
F:mix(st.F,0,g),w:g<1&&st.F>.5?.5:wv,m,an:65,ts:mix(st.ts,mix(V.rts,V.ts,ease(m)),g),tt:mix(st.tt,mix(V.rtt,V.tt,ease(m)),g),hp:mix(st.hp,0,g),feet:st.feet,G:1-g,k:ct>=0&&ct<480?ease(Math.min(ct/110,(480-ct)/150)):0,ex:sin(T/900)*sin(T/340),ey:.5*sin(T/790),bl:lidv()};
say(a.s==='done'?'被抓着，认命了':a.s==='flap'?'被抓着，挣扎':'被抓着');show(s);}
function drop(kind){if(mode!=='held')return;const k=kind||(hit100(V.pb)?'both':'split'),a=held;mode='free';mood();w.wall=false;
Q=[escape(k,a.x,a.y,want,a.sd==null?at(a.x,a.y):a.sd)];if(k==='both')Q.push(peck(ri(2,V.pn)),...headTo(1),look(hold(),'回头看'),...headTo(0),peck(ri(1,3)));else Q.push(walk(73,'走两步'),peck(2),look(hold()*.6),...headTo(1),look(hold(),'回头看'),...headTo(0),look(hold()*.6));
Q.push(seg('',1,()=>{idle(base());},{end(){alert=false;noTug=1;}}));}
const edge=()=>lat(w.side,w.sx)>=0,room=m=>(w.sx>0?scr[w.side].x1-w.a:w.a-scr[w.side].x0)-m;
const act=k=>act0(k);
function act0(k){mood();lastAct=k;if(noTug&&k!=='tug')noTug--;return k==='peck'?[peck(ri(2,V.pn))]:k==='tug'?hookTug()?[still('站着',60)]:[tug()]:k==='back'?[look(hold()*.4),...backLook()]:k==='tilt'?[look(hold()*.4),...tilts(),look(hold()*.3)]:[look(hold()*1.3,'站着')];}
function choose(wall){let o=[['peck',V.wP],['tug',noTug?0:V.wT],['back',V.wB],['tilt',V.wO],['stand',V.wS]].filter(([k,v])=>v>0&&!(wall&&(k==='peck'||k==='tug')));if(o.length>1)o=o.filter(([k])=>k!==lastAct);if(!o.length)return[look(600,'站着')];let r=Math.random()*o.reduce((a,b)=>a+b[1],0);for(const[k,v]of o)if((r-=v)<=0)return act(k);return act(o[0][0]);}

const legWalk=()=>(window.__leg?window.__leg():V.wk*rnd(.5,1.5))*V.wv;
function climb(){const Ht=fy(w.side)-scr[w.side].top,X=wx(w.side,w.sx)-w.sx*30*S,over=above(w.side,X)>=0&&hit100(V.pj),mx1=Math.max(220*S,(Ht-140*S)*V.ch/100),h=over?Ht-100*S:rnd(Math.min(200*S,mx1),mx1),o=[corner('up')];
let up=Math.max(0,(h-COR(1))/S),r=up;while(r>0){const d=r<120?r:Math.min(r,legWalk());o.push(walk(d,'往上爬'));r-=d;if(r>0||hit100(50))o.push(...choose(true));}
if(over){o.push(look(400,'看看上面'),corner('hopUp'));return o;}
o.push(...turn());r=up+(COR(1)-COR(0))/S;while(r>0){const d=r<120?r:Math.min(r,legWalk()*1.6);o.push(walk(d,'往下走'));r-=d;if(r>0&&hit100(50))o.push(...choose(true));}o.push(corner('down'));return o;}
function dropDown(j){const x=w.a;return[still('往下看',600,u=>{hd.ey=ease(u*4);},{end(){hd.ey=0;}}),{nm:'跳到下面的屏幕',d:1,f(){},air:1,start(){const st=snapFrom(snap),e=escape('both',st.nx,st.ny,w.sx,j);this.d=e.d;this.f=e.f;this.end=e.end;face=want=w.sx;fade={st,t0:T};e.start();}},look(700)];}
const goClimb=()=>[walk(room(COR(0))/S),...climb()],goJump=()=>[walk(room(V.xa*S)/S),...jump()];
let yl=false,rdy=false;
function home(){const o=upw()?[...turn()]:[];o.push(walk((w.h-COR(0))/S,'往下走'),corner('down'));return o;}
let hookTug=()=>false,tgt=null,arr=false;
function plan(){rdy=false;if(tgt){arr=true;return[still('站着',400)];}if(w.wall&&!yl)return home();if(yl){if(w.wall)return home();if(hd.y>.02)return headTo(0);if(Math.abs(hd.ro)>.5){const a=hd.ro;return[still('歪头',V.td,u=>{hd.ro=a*(1-ease(u));},{end(){hd.ro=0;}})];}rdy=true;return[still('站着',60)];}if(paused)return hit100(35)?tilts():hit100(35)?backLook():[look(rnd(1500,4000),'原地休息')];
if(force){const k=force;force='';if(k==='climb'||k==='jump'){if((k==='climb')===edge()){const o=lat(w.side,-w.sx)>=0;if(o!==(k==='jump'))return act('stand');force=k;return turn();}return k==='climb'?goClimb():goJump();}noTug=0;if((k==='peck'||k==='tug')&&room(0)<96*S){force=k;return turn();}return act(k);}
const D=legWalk()*S,nr=room(96*S);if(D>=nr){if(edge()){if(hit100(V.pj))return goJump();}else if(hit100(V.pc))return goClimb();return[walk(nr/S),...turn()];}
const o=[walk(D/S)],j=below(w.side,w.a+w.sx*D);if(j>=0&&hit100(V.pj*.25)){o.push(...dropDown(j));return o;}
o.push(...choose(false));if(hit100(V.pt))o.push(...turn());return o;}
// ---- 屏幕之间的关系 ----
const lap=(a0,a1,b0,b1)=>Math.min(a1,b1)-Math.max(a0,b0);
function near(i,d,y){if(!links)return false;const a=scr[i];return scr.some((b,j)=>j!==i&&Math.abs(d>0?a.b.x+a.b.width-b.b.x:b.b.x+b.b.width-a.b.x)<=2&&y>b.b.y&&y<b.b.y+b.b.height);}
function lat(i,d){if(!links)return -1;const a=scr[i];return scr.findIndex((b,j)=>{if(j===i||Math.abs(d>0?a.b.x+a.b.width-b.b.x:b.b.x+b.b.width-a.b.x)>2)return false;const hi=Math.min(a.fl,b.fl),k=150*S;return hi-k>=a.b.y&&hi-k>=b.b.y&&hi<=Math.max(a.fl,b.fl)&&lap(a.b.y,a.b.y+a.b.height,b.b.y,b.b.y+b.b.height)>k;});}
const inx=(b,x)=>x>b.x0+124*S&&x<b.x1-124*S;
function above(i,x){if(!links)return -1;const a=scr[i];return scr.findIndex((b,j)=>j!==i&&Math.abs(b.b.y+b.b.height-a.b.y)<=2&&x>b.x0+20*S&&x<b.x1-20*S);}
function below(i,x){if(!links)return -1;const a=scr[i];return scr.findIndex((b,j)=>j!==i&&Math.abs(a.b.y+a.b.height-b.b.y)<=2&&inx(b,x));}
function at(x,y){let k=0,bd=1e9;scr.forEach((s,i)=>{const b=s.b,dx=Math.max(b.x-x,0,x-b.x-b.width+1),dy=Math.max(b.y-y,0,y-b.y-b.height+1),d=Math.hypot(dx,dy);if(d<bd){bd=d;k=i;}});return k;}
let mx=0,my=0,press=0,paused=false;
const now=()=>performance.now(),long=()=>press&&now()-press>250;
function tick(dt){T+=dt;if(mode==='held'){hang(dt);return;}
if(face!==want)face+=Math.max(-dt/110,Math.min(dt/110,want-face));
const slow=kv()>0||long();ws+=((slow?0:1)-ws)*Math.min(1,dt*.014);
let g=0;while(!cur&&g++<4){if(!Q.length)Q=plan();cur=Q.shift();cur.t=0;if(typeof cur.d==='function')cur.d=cur.d();if(cur.start)cur.start();cur.d=Math.max(1,cur.d);busy=!!cur.busy;if(!busy&&kw){kw=false;kT=T;}}
cur.t=Math.min(cur.d,cur.t+dt*(cur.walk?ws:1));const c=cur;c.f(c.t/c.d,c.t);say(c.nm);if(c.t>=c.d){if(c.end)c.end();if(cur===c)cur=null;}}
function fallIn(i,x){const s=scr[i];mode='free';press=0;held=null;fade=null;cur=null;alert=false;post=null;busy=kw=false;hd.y=hd.ro=hd.ex=hd.ey=0;w.wall=false;w.side=i;x=Math.max(s.x0+150*S,Math.min(s.x1-150*S,x==null?(s.x0+s.x1)/2:x));want=face=x<(s.x0+s.x1)/2?1:-1;Q=[escape('both',x,s.top+20*S,want,i),look(900)];}
function hit(){const s=snap;if(!s)return false;let x=mx,y=my,o=s.p||[s.x,s.y];const a=-(s.phi||0)/DEG,v=rot([x-o[0],y-o[1]],a),sg0=s.sx<0?-1:1;const lx=v[0]/(S*sg0)+(s.p?6.5:-2),ly=v[1]/S+(s.p?s.gl:-92),hc=hcOf(s),m=5/S;
return Math.hypot(lx-hc[0],ly-hc[1])<30+m||Math.abs(lx-hc[0]-((s.ps||0)>90?-40:40))<30+m&&Math.abs(ly-hc[1]-6)<20+m||Math.hypot((lx+4)/(52+m),(ly+58)/(42+m))<1||(lx<-20&&lx>-120-m&&Math.abs(ly+44+(lx+34)*.45)<20+m)||(Math.abs(lx-6)<18+m&&ly>-30&&ly<16+m);}
return{
 setSnap(s){snap=s;},pressedFor:()=>press?now()-press:0,ready:()=>rdy&&mode==='free'&&!w.wall,calm:()=>mode==='free'&&!alert&&!(cur&&cur.air),ground:()=>({i:w.side,x:w.wall?wx(w.side,w.ws):w.a,dir:w.sx<0?-1:1,wall:w.wall}),
 caw,onTug(f){hookTug=f;},arrived:()=>arr&&w.wall&&mode==='free',stopGo(){tgt=null;arr=false;},wallAt:()=>({i:w.side,ws:w.ws,h:w.h}),
 climbTo(ws,h){tgt={ws,h};arr=false;Q=[look(150)];if(w.sx!==ws)Q.push(...turn());const d0=()=>Math.max(0,(ws>0?scr[w.side].x1-w.a:w.a-scr[w.side].x0)-COR(0))/S;Q.push(walk(d0(),'走到侧边'),corner('up'),walk(Math.max(0,(h-COR(1))/S),'往上爬'));},
 placeWall(i,ws,h){mode='free';held=null;tgt=null;arr=false;alert=false;post=null;busy=kw=false;hd.y=hd.ro=hd.ex=hd.ey=0;w.side=i;w.wall=true;w.ws=ws;w.h=Math.max(COR(1),h);w.sx=ws;face=want=ws;fade=snap&&snap.p?{st:snapFrom(snap),t0:T}:null;cur=null;yl=false;rdy=false;Q=[look(500)];},
 yield(v){if(v===yl)return;yl=v;rdy=false;if(v&&!(cur&&/跨屏幕跳|看准对面|逃跑|跳到下面|往下看/.test(cur.nm))&&!Q.some(q=>/跨屏幕跳|逃跑|跳到下面/.test(q.nm))&&!alert){Q=[];if(cur&&cur.walk)cur.stop=1;}},
 place(i,x,dir){tgt=null;arr=false;mode='free';held=null;cur=null;Q=[look(rnd(300,900))];alert=false;post=null;busy=kw=false;hd.y=hd.ro=hd.ex=hd.ey=0;w.side=i;w.wall=false;w.a=x;w.sx=dir;face=want=dir;kT=-1e9;fade=snap&&snap.p?{st:snapFrom(snap),t0:T}:null;yl=false;rdy=false;},
 step(dt){let d=Math.min(50,dt);if(press&&mode==='free'&&snap&&now()-press>=2000)grab();while(d>0){const e=Math.min(16,d);tick(e);d-=e;}return snap;},
 cursor(x,y){mx=x;my=y;},hit,
 down(){if(!press&&mode==='free')press=now();},
 up(){if(!press)return;press=0;if(mode==='held')drop();else caw();},
 cancel(){if(!press)return;press=0;if(mode==='held')drop();},
 get pressed(){return !!press;},get held(){return mode==='held';},get label(){return label;},
 screens(list,all){const id=scr[w.side]&&scr[w.side].id;links=all;scr=list;const i=list.findIndex(s=>s.id===id);if(i<0){fallIn(Math.max(0,list.findIndex(s=>s.primary)));return;}w.side=i;const s=list[i];if(mode==='free'){if(!w.wall)w.a=Math.max(s.x0+92*S,Math.min(s.x1-92*S,w.a));else w.h=Math.min(w.h,s.fl-s.top-92*S);}},
 fallIn,set(o){if(o.size&&o.size!==S){S=o.size;if(mode==='free'&&scr.length){fallIn(w.side,w.wall?wx(w.side,w.ws):w.a);}}if(o.paused!=null&&o.paused!==paused){paused=o.paused;if(paused&&mode==='free'&&!w.wall&&!(cur&&cur.air)){Q=[];if(cur&&cur.walk)cur.stop=1;}}for(const k in o)if(k in V)V[k]=o[k];},
 force(k){if(mode!=='free')return;force=k;if(!w.wall&&!(cur&&cur.air)){Q=[];alert=false;if(cur&&cur.walk)cur.stop=1;}},
 _:{w,V,get cur(){return cur;},get scr(){return scr;},plan:k=>{Q=k==='climb'?goClimb():goJump();cur=null;},grab,lat,above,below},
};

})();
