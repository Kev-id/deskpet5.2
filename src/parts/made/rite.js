;const Rite=(()=>{let ZZ=1;
/*INTRO*/

const FL={len:72,wd:27,flat:4,inn:62,stk:85,hd:17,pr:21,brt:60,wob:35},DEF={say:2,hold:.2,tg:240,tf:78,tp:7,td:4.5,drp:7,pop:100,bou:42,far:100,speed:1,zoom:2.3},Q={...FL,...DEF},K={ball:7,big:40,th:95,sw:60,up:1,cup:.4,lift:26,wid:100,pur:100,dark:55,vein:70},pc=v=>v+'%';
const SD=[['hold','举着停多久',.2,5,.1,v=>v.toFixed(1)+' 秒'],['say','字停多久',.5,10,.5,v=>v+' 秒'],['tg','从冒芽长到大球',6,60,1,v=>v+' 秒'],['tf','开花用多久',4,40,1,v=>v+' 秒'],['tp','花瓣张开到散完',3,20,.5,v=>v+' 秒'],['td','种子掉完用多久',1.5,14,.5,v=>v+' 秒'],['drp','花瓣张多开',0,30,1,v=>v+'°'],['pop','砸在梗上弹多远',30,200,5,pc],['bou','落地弹多高',0,75,1,pc],['far','落地后滚多远',0,250,5,pc],['speed','播放速度',.2,3,.1,v=>'× '+v.toFixed(1)],['zoom','画面放大',1.2,3.4,.1,v=>v.toFixed(1)+' 倍']];


const F=v=>v.toFixed(2);
function fe(x,y,a,L,w,bend,c,e,o={}){const r=a/DEG,d=[cos(r),-sin(r)],p=[-d[1],d[0]],b=-bend/100,P=(l,t)=>F(x+d[0]*L*l+p[0]*(w*t+b*l*l*L))+' '+F(y+d[1]*L*l+p[1]*(w*t+b*l*l*L)),k=o.sharp?.36:.5;
 return`<path d="M${P(0,-.28)}C${P(.28,-.52)} ${P(.78,-.58)} ${P(.95,-.26)}Q${P(1.03,0)} ${P(.95,.24)}C${P(.8,k)} ${P(.3,.5)} ${P(0,.28)}Z" fill="${c}" stroke="${e}" stroke-width=".9" stroke-linejoin="round"/>`+(o.vane?`<path d="M${P(.02,0)}Q${P(.5,.02)} ${P(1,0)}Q${P(.99,.16)} ${P(.95,.24)}C${P(.8,k)} ${P(.3,.5)} ${P(0,.28)}Z" fill="${o.vane}"/>`:'')+(o.shaft?`<path d="M${P(.06,0)}Q${P(.5,0)} ${P(.95,0)}" fill="none" stroke="${e}" stroke-width=".8" opacity=".75"/>`:'')}
const at=(p,a,l)=>[p[0]+cos(a/DEG)*l,p[1]-sin(a/DEG)*l],lp=(p,z,u)=>[mix(p[0],z[0],u),mix(p[1],z[1],u)];

const mc=(a,b,u)=>a.map((v,i)=>Math.round(mix(v,b[i],u))),rgb=c=>`rgb(${c})`;
// ---------- 菜梗：被啃完剩下的一截，从地里顶出来 ----------
function stump(g,only3d){const u=K.pur/100,A=rgb(mc([232,238,200],[62,38,74],u)),B1=rgb(mc([196,214,146],[42,24,52],u)),E=rgb(mc([112,140,72],[20,10,27],u)),Lt=rgb(mc([248,250,228],[96,66,110],u)),Dk=rgb(mc([164,188,112],[164,128,184],u)),w=34*K.wid/100;let o='';
 const p=(x,y)=>F(x*w)+' '+F(y);
 // 两边被啃断的叶柄
 for(let[k,y,l,h]of[[-1,.62,.42,11],[1,.5,.46,12],[-1,.2,.34,9],[1,.16,.3,8]]){const Y=mix(-10,g,1-y);l*=SK;h*=SK;if(SK<.1)continue;o+=`<path d="M${p(k*.82,Y+h)}C${p(k*(1+l*.6),Y+h*.8)} ${p(k*(1+l),Y-1)} ${p(k*(1+l*1.06),Y-h*.72)}L${p(k*(1+l*.78),Y-h*.36)}L${p(k*(1+l*.66),Y-h*.86)}L${p(k*(1+l*.38),Y-h*.4)}L${p(k*.86,Y-h*.7)}Z" fill="${B1}" stroke="${E}" stroke-width="1.5" stroke-linejoin="round"/>`}
 const keep=o;
 // 主干：上口宽、中间略收、埋进土里
 o+=`<path d="M${p(-1.06,-9)}C${p(-1.02,g*.25)} ${p(-.86,g*.45)} ${p(-.98,g+3)}L${p(.98,g+3)}C${p(.86,g*.45)} ${p(1.02,g*.25)} ${p(1.06,-9)}Z" fill="${A}" stroke="${E}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${p(.5,-6)}C${p(.52,g*.3)} ${p(.42,g*.5)} ${p(.52,g+2)}L${p(.95,g+2)}C${p(.84,g*.45)} ${p(1,g*.25)} ${p(1.03,-6)}Z" fill="${B1}" opacity=".6"/>`;
 // 叶痕：一道道弯纹
 for(const[x,y,r]of[[-.42,.2,.36],[.4,.36,.36],[-.3,.62,.4],[.34,.82,.34],[-.62,.9,.26]])o+=`<path d="M${p(x-r,g*y-2)}Q${p(x,g*y+6)} ${p(x+r,g*y-2)}" fill="none" stroke="${Dk}" stroke-width="1.6" stroke-linecap="round"/>`;
 // 顶上的断口，边上一圈牙印
 let d='';const N=16;for(let i=0;i<=N;i++){const a=i/N*2*PI,k=1.08+(i%2?.05:-.03),x=cos(a)*k,y=-9+sin(a)*8.4*k;d+=(i?`Q${F(cos(a-PI/N)*w*(1.0))} ${F(-9+sin(a-PI/N)*8.4)} `:'M')+p(x,y)}
 o+=`<path d="${d}Z" fill="${Lt}" stroke="${E}" stroke-width="1.5" stroke-linejoin="round"/><ellipse cy="-9" rx="${F(w*.72)}" ry="5.4" fill="none" stroke="${Dk}" stroke-width="1.2" opacity=".8"/>`;
 if(only3d)o=keep;
 // 拱起来的土
 for(const[x,r]of[[-1.5,3.4],[-1.28,5.2],[-1.05,4.2],[1.08,4.8],[1.3,3.6],[1.52,4.4],[1.72,2.6]])o+=`<path d="M${F(x*w-r)} ${F(g+1)}Q${F(x*w-r*.7)} ${F(g-r*1.15)} ${F(x*w)} ${F(g-r)}Q${F(x*w+r*.9)} ${F(g-r*.9)} ${F(x*w+r)} ${F(g+1)}Z" fill="#8FA08F" stroke="#6F806F" stroke-width="1"/>`;
 return o}

// ---------- 花瓣：一张会卷的曲面。卷起来是球的一层，松开就是莲花瓣 ----------
// Rb 球半径；ext 从底绕到哪儿（1 绕到顶）；op 打开多少；tw 斜着绕；roll 把叶面转向人
const Bud=(()=>{let NV=24,NS=16;const EL=13/DEG,cE=cos(EL),sE=sin(EL),LT=(()=>{const a=[-.55,.55,.66],l=Math.hypot(...a);return a.map(v=>v/l)})(),mx=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),css=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const pro=p=>[p[0],-(p[2]*cE-p[1]*sE),p[1]*cE+p[2]*sE];
function mesh(o){const{Rb,ext=1,len=Rb*PI*ext,W,phi,op=0,a0=.15,a1=.9,z0=0,sh=.62,notch=0,wave=0,seed=0,tuck=.03,cup=.2,tw=0,roll=0,ex=.6,en=.9,r0=0}=o;
 const r=[r0*op],z=[0],M=NV*3;for(let i=1;i<=M;i++){const v=(i-.5)/M,al=mix(PI*v*ext,a0+a1*v,op);r.push(r[i-1]+cos(al)*len/M);z.push(z[i-1]+sin(al)*len/M)}
 const cr=cos(roll*op),sr=sin(roll*op);
 return(v,s)=>{const v1=v*(1-notch*Math.exp(-((s/.42)**2)))*(1+wave*mix(.35,.08,op)*sin(s*5+seed*2)*v*v),f=Math.max(0,Math.min(1,v1))*M,i=Math.min(M-1,f|0),rr=mix(r[i],r[i+1],f-i),zz=mix(z[i],z[i+1],f-i),w=W*Math.pow(Math.max(0,sin(PI*Math.pow(Math.min(.999,v1*en+.03),sh))),ex),t=s*w*(1+wave*sin(v*13+seed+s*3)*Math.abs(s)*v),ph=phi+tw*v*(1-op),ra=Math.max(rr*(1+tuck*s*(1-op)),.001),d0=Math.max(-1.8,Math.min(1.8,t/Math.max(ra,len*.02))),d=o.full?mix(s*1.8,d0,ease((v-.12)/.3)):d0,cx=ra*cos(ph+d),cy=ra*sin(ph+d),ly=cos(ph)*t;
  return[mix(cx,rr*cos(ph)-t*sin(ph),op),mix(cy,rr*sin(ph)+ly*cr,op),z0+zz+cup*op*w*s*s-ly*sr*op+wave*op*w*.4*sin(v*13+seed+s*4)*Math.abs(s)*v]}}
const nrm=(at,v,s)=>{const e=.03,a=at(Math.max(.01,v-e),s),b=at(Math.min(.99,v+e),s),c=at(v,Math.max(-1,s-.08)),d=at(v,Math.min(1,s+.08)),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[d[0]-c[0],d[1]-c[1],d[2]-c[2]],n=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]],l=Math.hypot(...n)||1;return n.map(v=>v/l)};
// 先画朝里的面（外层到里层），再画朝外的面（里层到外层），一层压一层
function draw(cx,petals,mid){cx.lineJoin=cx.lineCap='round';const L=petals.map(o=>{const at=mesh(o),I=[],O=[],P=[],face=n=>n[1]*cE+n[2]*sE>0;for(let i=0;i<=NV;i++){P.push([]);for(let j=0;j<=NS;j++)P[i].push(at(i/NV,j/NS*2-1))}
  const Zq=[];for(let i=0;i<NV;i++)for(let j=0;j<NS;j++){const v=(i+.5)/NV,s=(j+.5)/NS*2-1;let n=nrm(at,v,s);const out=face(n);if(!out)n=n.map(v=>-v);const k=Math.max(0,n[0]*LT[0]+n[1]*LT[1]+n[2]*LT[2]),b=out?mx(o.dk,o.lt,Math.pow(k,1.15)):mx(o.in0,o.in1,.12+.88*Math.pow(k,.9)),q=[P[i][j],P[i+1][j],P[i+1][j+1],P[i][j+1]].map(pro);Zq.push({out,z:q[0][2]+q[2][2],q,c:css(out?mx(b,o.pale,(o.foot??.28)*Math.pow(1-v,3)):mx(b,o.glow||o.pale,(o.gl??.2)*Math.pow(1-v,2)))})}
  Zq.sort((a,b)=>a.z-b.z).forEach(t=>(t.out?O:I).push(t));
  let V0=null,V1=null;const line=(vs,col,wd,dx=0)=>{for(let i=1;i<vs.length;i++){const m=[(vs[i][0]+vs[i-1][0])/2,(vs[i][1]+vs[i-1][1])/2],out=face(nrm(at,...m)),a=pro(at(...vs[i-1])),b=pro(at(...vs[i]));(out?O:I).push({l:[a,b],c:col===V0&&!out?V1:col,w:typeof wd=='function'?wd(i/vs.length):wd,dx})}};
  const ve=o.vein??1;if(ve>0){const V=css(mx(o.dk,o.vc,.3+.7*ve)),Vi=css(o.vi||o.vc);V0=V;V1=Vi;line(Array.from({length:NV+1},(_,i)=>[i/NV*.94,0]),V,t=>mix(o.vw*2.2,o.vw*.5,t));for(let k=0;k<6;k++)for(const g of[-1,1]){const v0=.08+k*.135;line(Array.from({length:9},(_,i)=>{const t=i/8;return[Math.min(.98,v0+t*(.19-.012*k)+.07*t*t),g*.9*Math.pow(t,.8)]}),V,t=>mix(o.vw*1.1,o.vw*.3,t))}}
  const E=[];for(let i=0;i<=NV;i++)E.push([i/NV,-1]);for(let j=1;j<=NS*2;j++)E.push([1,j/NS-1]);for(let i=NV-1;i>=0;i--)E.push([i/NV,1]);
  const c=pro(at(.5,0));return{I,O,E:E.map(e=>pro(at(...e))),Ef:E.map(e=>face(nrm(at,Math.min(.97,e[0]),e[1]*.97))),z:o.zk??c[2],rk:o.rank,o}});
 const put=s=>{cx.beginPath();if(s.q){s.q.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.closePath();cx.fillStyle=cx.strokeStyle=s.c;cx.lineWidth=.5;cx.fill();cx.stroke()}else{cx.moveTo(...s.l[0]);cx.lineTo(...s.l[1]);cx.strokeStyle=s.c;cx.lineWidth=s.w;cx.stroke()}};
 const run=(p,f,c,w)=>{cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();let on=0;for(let i=0;i<p.E.length;i++){if(p.Ef[i]!==f){on=0;continue}on?cx.lineTo(p.E[i][0],p.E[i][1]):cx.moveTo(p.E[i][0],p.E[i][1]);on=1}cx.stroke()};
 for(const f of[false,true]){if(f&&mid)mid();[...L].sort((a,b)=>f?a.rk-b.rk||a.z-b.z:b.rk-a.rk||a.z-b.z).forEach(p=>{{cx.globalCompositeOperation='source-atop';run(p,f,css(p.o.shd,.3),p.o.ew*4.4);run(p,f,css(p.o.shd,.38),p.o.ew*2.6);cx.globalCompositeOperation='source-over'}(f?p.O:p.I).forEach(put);run(p,f,css(f?p.o.edge:p.o.ei||p.o.edge),p.o.ew)})}}
// ---------- 会拧的菜梗：底下不动，越往上转得越多；c 从平顶长成托着球的杯子 ----------
const NL=8;
function stem(cx,o,phase){const{H,w,rb,c,th,cup=.4,H0=H,wi=0}=o,wf=v=>ease((wi*1.3-(1-v))/.3),Y=(c,d,v)=>mx(c,d,wf(v)),ST=[206,176,112],SD=[120,88,46],SO=[70,50,26],SV=[112,82,42],N=72,M=16,lob=u=>Math.pow(.5+.5*cos(NL*u),.8);
 const rim=u=>{const b=mix(0,1,c),be=(20+(30*cup-2)*b+18*cup*b*lob(u))/DEG,R=rb*1.035,f=ease(c*1.6);return[mix(w*(1.06+.03*cos(11*u)),Math.max(w*(.98+.05*lob(u)),R*sin(be)),f),mix(0,rb-R*cos(be),f)]};
 const at=(u,v)=>{const[rr,rz]=rim(u),k=1-v,B=[[w*.99,-H],[w*(.88-.1*c),-H*mix(.45,.42,c)],[mix(w*.98,Math.max(w*.8,rr*.86),c),rz-mix(H*.3,rb*.3+3,c)],[rr,rz]],b=[k*k*k,3*k*k*v,3*k*v*v,v*v*v],r=(B[0][0]*b[0]+B[1][0]*b[1]+B[2][0]*b[2]+B[3][0]*b[3])*(1+.075*c*cos(NL*u)*sin(PI*Math.min(1,v*.92+.04))),z=B[0][1]*b[0]+B[1][1]*b[1]+B[2][1]*b[2]+B[3][1]*b[3],p=u+th*ease(v*.9+.05);return[r*cos(p),r*sin(p),z]};
 const inn=(u,q)=>{const[rr,rz]=rim(u),r=rr*q,z=c>0?mix(rz*q*q,Math.max(0,rb-Math.sqrt(Math.max(0,rb*rb*1.07-r*r))),.6):0,p=u+th;return[r*cos(p),r*sin(p),Math.min(rz,z)-.3]};
 const nz=(f,u,v)=>{const e=.02,a=f(u,Math.max(0,v-e)),b=f(u,Math.min(1,v+e)),g=f(u-e,v),d=f(u+e,v),A=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],D2=[d[0]-g[0],d[1]-g[1],d[2]-g[2]],n=[D2[1]*A[2]-D2[2]*A[1],D2[2]*A[0]-D2[0]*A[2],D2[0]*A[1]-D2[1]*A[0]],l=Math.hypot(...n)||1;return n.map(x=>x/l)};
 cx.lineJoin=cx.lineCap='round';const poly=(q,col)=>{cx.beginPath();q.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.closePath();cx.fillStyle=cx.strokeStyle=col;cx.lineWidth=.5;cx.fill();cx.stroke()};
 const stroke=(pts,col,wd)=>{for(let i=1;i<pts.length;i++){const[a,A]=pts[i-1],[b,B1]=pts[i];if(!A||!B1)continue;cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.strokeStyle=col;cx.lineWidth=typeof wd=='function'?wd(i/pts.length):wd;cx.stroke()}};
 const rl=Array.from({length:N*2+1},(_,i)=>{const u=i/N*PI;return[at(u,1),u]});
 if(!phase){ // 里面：断口，或者杯子的内壁
  const Q2=[];for(let i=0;i<N;i++)for(let j=0;j<5;j++){const u=i/N*2*PI,u2=(i+1)/N*2*PI,q=[inn(u,j/5),inn(u,(j+1)/5),inn(u2,(j+1)/5),inn(u2,j/5)].map(pro);Q2.push({z:q[1][2],q,j})}Q2.sort((a,b)=>a.z-b.z).forEach(s=>poly(s.q,css(Y(mx([96,66,110],[34,18,44],c*.8),[176,146,90],1))));
  if(c<.4)stroke(Array.from({length:49},(_,i)=>[pro(inn(i/24*PI,.72)),1]),css([164,128,184],1-c*2.5),.84);stroke(rl.map(([p])=>[pro(p),1]),css(Y([20,10,27],SO,1)),1.1);return}
 // 外壁
 const Qs=[];for(let i=0;i<N;i++)for(let j=0;j<M;j++){const u=(i+.5)/N*2*PI,v=(j+.5)/M,n=nz(at,u,v);if(n[1]*cE+n[2]*sE<=-.22||at(u,v)[1]<-1.5)continue;const k=Math.max(0,n[0]*LT[0]+n[1]*LT[1]+n[2]*LT[2]),gr=.5-.5*cos(NL*u),q=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([a,b])=>pro(at(a/N*2*PI,b/M)));Qs.push({z:q[0][2]+q[2][2],q,c:css(mx(mx(mx([24,12,31],[92,60,110],Math.pow(k,1.05)),[16,7,21],.42*c*gr),mx(mx(SD,ST,Math.pow(k,.8)),[96,68,34],.4*gr),wf(v)))})}
 if(phase==2){cx.globalCompositeOperation='source-atop';stroke(rl.map(([p])=>[pro(p),p[1]>-1]),`rgba(5,1,9,${.4*Math.min(1,c*3)})`,5);cx.globalCompositeOperation='source-over';return}
 const SL=[-1,1].map(g=>Array.from({length:M+1},(_,j)=>{let b=null;for(let i=0;i<N;i++){const p=pro(at(i/N*2*PI,j/M));if((!b||p[0]*g>b[0]*g)&&(j<M||p[1]>-99))b=p}return b}));poly([...SL[0].slice(0,14),...SL[1].slice(0,14).reverse()],css(Y([24,12,31],SD,.35)));
 Qs.sort((a,b)=>a.z-b.z).forEach(s=>poly(s.q,s.c));
 const vis=(u,v)=>{const n=nz(at,u,v);return n[1]*cE+n[2]*sE>.05&&at(u,v)[1]>0},V=css(o.vc);
 // 纹路就用原来那几道：先按平面图上的位置贴到梗上，之后梗怎么拧，它就怎么斜；背面补几道，转过来才不会空
 if(!o.mk.pts){const zv=v=>{const k=1-v;return-H0*k*k*k-H0*.45*3*k*k*v-H0*.3*3*k*v*v},g=o.g0,A=[[-.42,.2,.36],[.4,.36,.36],[-.3,.62,.4],[.34,.82,.34],[-.62,.9,.26]],vm=(x,y)=>{const Y=(g*y+2)*.7+4.3,z=(w*.92*Math.sqrt(1-x*x)*sE-Y)/cE;let lo=.01,hi=.99;for(let n=0;n<14;n++){const m=(lo+hi)/2;zv(m)<z?lo=m:hi=m}return lo},arc=(a,b,v)=>Array.from({length:15},(_,i)=>{const t=i/14;return[mix(a,b,t),Math.max(.015,v+.13*(2*t-1)**2)]}),ac=x=>Math.acos(Math.max(-.94,Math.min(.94,x)));
  o.mk.pts=[...A.map(([x,y,q])=>arc(ac(x-q),ac(x+q),vm(x,y))),...[[3.55,.52],[3.8,.2],[4.35,.66],[4.55,.36],[5.15,.55],[5.2,.2],[5.95,.64],[6.05,.38],[5.95,.12]].map(([u,v])=>arc(u-.36,u+.36,v))]}
 for(const P of o.mk.pts)stroke(P.map(([u,v])=>[pro(at(u,v)),vis(u,v)]),wi>0?css(Y(o.vc,SV,P[7][1])):V,1.12);
 // 轮廓和杯口
 for(const g of[-1,1]){const P=[];for(let j=0;j<=M;j++){let b=null;for(let i=0;i<N;i++){const p=pro(at(i/N*2*PI,j/M));if(!b||p[0]*g>b[0]*g)b=p}P.push([b,1])}if(wi>0)for(let j=1;j<P.length;j++)stroke([P[j-1],P[j]],css(Y([20,10,27],SO,j/M)),1.1);else stroke(P,css([20,10,27]),1.1)}
 stroke(rl.map(([p])=>[pro(p),p[1]>-1.2]),css(Y(mx([20,10,27],[134,100,152],c),[222,196,138],1)),mix(1.1,1.2,c))}
return{draw,mesh,pro,stem,res:(a,b)=>{NV=a;NS=b}}})();

let DR=[0,0,0,0],seeds=[],n1=70;
const MK={};let SK=0,pT=null;const sm=(a,b,v)=>ease((v-a)/(b-a)),mx3=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u)),TAU=2*PI,near0=a=>((a+PI)%TAU+TAU)%TAU-PI;
function cols(f){const d=K.dark/100,a=(x,y)=>mx3(x,y,d),b=Q.brt/100,u=sm(.02,.3,f);return{dk:a([40,20,54],[14,6,20]),lt:a([112,72,134],[64,36,80]),in0:mx3([44,20,55],mx3([70,26,96],[112,48,156],b),u),in1:mx3([96,56,110],mx3([150,78,188],[222,146,250],b),u),pale:[104,74,120],glow:[246,206,250],shd:[6,2,10],edge:a([134,100,152],[104,72,122]),ei:mx3([134,100,152],[236,196,248],u),vc:[200,170,218],vi:mx3([200,170,218],[240,206,252],u),vein:.15+.8*K.vein/100}}
// 四圈花瓣。合着的时候就是菜球那几层；每片记着自己从哪儿来、开了以后站到哪儿去
const RING=[6,8,7,6],RT=[[.02,.62],[.16,.76],[.3,.9],[.42,1]];
const PET=(()=>{const P=[],add=(rank,R,ext,W,phi,seed,ring)=>P.push({rank,R,ext,W,phi,seed,ring});
 for(const k of[0,1])add(4+k,1.012,.72,1.3,.9+k*PI,k*3,0);
 [[3,.90,1,1.35,.9],[4,.93,.97,1.2,2.1],[4,.96,.9,1.2,.35],[4,.985,.82,1.15,1.35]].forEach(([n0,f,e,W,p0],l)=>{for(let i=0;i<n0;i++)add(l,f,e,W,p0+i/n0*TAU,i*2.3+l*1.7,[2,1,1,0][l])});
 for(let i=0;i<4;i++)add(-1-i*.01,.86,1,1.1,.4+i*PI/2,i*1.9+.7,2);for(let i=0;i<6;i++)add(-2-i*.01,.8,1,1,i*TAU/6,i*2.7+.2,3);
 RING.forEach((n0,r)=>{const g=P.filter(p=>p.ring==r).sort((a,b)=>near0(a.phi)-near0(b.phi));let best=1e9,bo=0;for(let o=0;o<60;o++){let e=0;g.forEach((p,i)=>e+=near0(o/60*TAU/n0+i*TAU/n0-PI-p.phi)**2);if(e<best){best=e;bo=o/60*TAU/n0}}g.forEach((p,i)=>{p.to=p.phi+near0(bo+i*TAU/n0-PI-p.phi)+(((i*7+r*3)%5)-2)*.025})});return P})();
function petals(f){const C=cols(f),rb=K.big,un=1-sm(0,.8,f),TH=K.th/DEG*un,SW=K.sw/DEG*un,zr=6;
 return PET.map(p=>{const r=p.ring,op=sm(...RT[r],f),t=r/3,sd=((p.seed*37)%1+1)%1,ln0=PI*rb*p.R*p.ext,ln1=Q.len*[1,.98,.86,.66][r]*(1+.05*sin(p.seed*5)),el=mix(mix(Q.flat,Q.inn,Math.pow(t,.85)),-Q.drp,DR[r])/DEG+.05*sin(p.seed*9),z1=zr+r*1.5;
  return{...C,rank:mix(p.rank,10-r*3+(p.rank%1),op>.02?1:0),Rb:rb*p.R,ext:p.ext,len:mix(ln0,ln1,op),W:mix(p.W*rb,Q.wd*[1,.95,.82,.62][r],sm(.05,.75,op)),phi:mix(p.phi+TH,p.to,op),tw:.55+SW,full:p.rank>=4&&op<.02,op,a0:el-.12,a1:mix(mix(.32,.5,t),-.16-.012*Q.drp,DR[r]),ring:r,zk:sin(p.to),r0:mix(8,4,t),z0:mix(rb*(1-p.R)*(p.rank>=4?-1:1)*(p.rank>=4?0:1),z1,op),
   sh:mix(.62,.92,op),ex:mix(.6,.82,op),en:mix(.9,.965,op),cup:mix(.2,.55,t)*.9,wave:mix(p.rank>=4?.05:.06,Q.wob/100*.16,op),seed:p.seed,tuck:.035,ew:mix(1.05,.85,op),vw:mix(.95,.6,op),foot:mix(.36,.2,op),gl:.55*sm(.2,.8,f)}})}
// ---------- 花球：一根短茎顶着，四面伸出小梗，梗尖挂一颗米色种子 ----------
const GA=PI*(3-Math.sqrt(5));
const hs=(i,N,R,h)=>{const z=1-(i+.5)/N*1.86,r=Math.sqrt(1-z*z),p=i*GA+.4,k=R*(1+.05*sin(i*7.3));return[r*cos(p)*k,r*sin(p)*k,h+z*k]};
function head(cx,f){const u=sm(.45,.95,f);if(u<=.01)return;const h=mix(24,Q.stk,u),R=Q.hd*mix(.45,1,u),g=sm(.66,1,f),pr=Q.pr/10*g,pro=Bud.pro,rgbA=(c)=>`rgb(${c.map(v=>v|0)})`;
 const a=pro([0,0,mix(18,2,DR[3])]),b=pro([0,0,h-R*.5]);cx.lineCap='round';for(const[c,w]of[[[20,10,27],5.2],[[78,44,96],3.8]]){cx.strokeStyle=rgbA(c);cx.lineWidth=w;cx.beginPath();cx.moveTo(a[0],a[1]);cx.quadraticCurveTo(-1.4,(a[1]+b[1])/2,b[0],b[1]);cx.stroke()}cx.strokeStyle='rgba(200,170,218,.55)';cx.lineWidth=.7;cx.beginPath();cx.moveTo(a[0]-.9,a[1]);cx.quadraticCurveTo(-2.3,(a[1]+b[1])/2,b[0]-.9,b[1]);cx.stroke();
 const N=n1,L=[];for(let i=0;i<N;i++){const z=1-(i+.5)/N*1.86,r=Math.sqrt(1-z*z),p=i*GA+.4,d=[r*cos(p),r*sin(p),z],k=R*(1+.05*sin(i*7.3)),A=pro([d[0]*R*.5,d[1]*R*.5,h+d[2]*R*.5]),B0=pro([d[0]*k,d[1]*k,h+d[2]*k-.25*(1-z)]);L.push({A,B:B0,z:B0[2],i,dr:d})}
 const core=pro([0,0,h]);L.push({core,z:core[2]+R*.1});L.sort((p,q)=>p.z-q.z);const z0=core[2];
 for(const o of L){if(o.core){const G=cx.createRadialGradient(core[0]-R*.2,core[1]-R*.24,R*.05,core[0],core[1],R*.62);G.addColorStop(0,'rgb(112,66,138)');G.addColorStop(1,'rgb(30,14,40)');cx.fillStyle=G;cx.strokeStyle='rgb(20,10,27)';cx.lineWidth=.9;cx.beginPath();cx.arc(core[0],core[1],R*.6,0,TAU);cx.fill();cx.stroke();continue}
  const n0=Math.max(0,Math.min(1,.5+(o.z-z0)/R*.5)),s=pr*(1+.1*sin(o.i*3.1));cx.strokeStyle=rgbA(mx3([64,34,80],[176,130,200],n0));cx.lineWidth=.75;cx.beginPath();cx.moveTo(o.A[0],o.A[1]);cx.lineTo(o.B[0],o.B[1]);cx.stroke();
  if(0){cx.fillStyle=rgbA(mx3([168,146,108],[243,231,201],n0));cx.strokeStyle=rgbA(mx3([92,74,50],[154,128,86],n0));cx.lineWidth=.45;cx.beginPath();cx.arc(o.B[0],o.B[1],s,0,TAU);cx.fill();cx.stroke();cx.fillStyle=`rgba(255,255,250,${.35+.6*n0})`;cx.beginPath();cx.arc(o.B[0]-s*.34,o.B[1]-s*.38,s*.28,0,TAU);cx.fill()}else{cx.fillStyle='rgb(196,160,214)';cx.beginPath();cx.arc(o.B[0],o.B[1],.7,0,TAU);cx.fill()}}}

const BP={ball:7,leaf:25,ang:16,stalk:13,big:40,th:95,sw:60,dark:55,vein:70};
// 颜色：外面深紫，里面偏玫紫，脉和边是浅紫
function cols0(){const d=BP.dark/100,a=(x,y)=>x.map((v,i)=>mix(v,y[i],d));return{dk:a([40,20,54],[14,6,20]),lt:a([112,72,134],[64,36,80]),in0:a([64,32,76],[40,18,50]),in1:a([132,86,146],[96,56,110]),pale:[104,74,120],shd:[6,2,10],edge:a([134,100,152],[104,72,122]),vc:[200,170,218],vein:.15+.8*BP.vein/100}}
function budPetals(gg){const g=gg,cw=sm(.45,1,g),TH=BP.th/DEG*cw,SW=BP.sw/DEG*cw,G=ease(g),rb=mix(BP.ball,BP.big,Math.pow(G,.9)),st=BP.stalk*(1-sm(0,.4,g)),C=cols0(),P=[],ew=mix(.5,1.05,G),vw=mix(.28,.95,G);
 // 球：四层，里面的绕到顶，越外面越短，叶边斜着绕过来
 [[3,.90,1,1.35,.9],[4,.93,.97,1.2,2.1],[4,.96,.9,1.2,.35],[4,.985,.82,1.15,1.35]].forEach(([n0,f,ext,W,p0],l)=>{for(let i=0;i<n0;i++)P.push({...C,rank:l,Rb:rb*f,ext,W:W*rb,phi:p0+i/n0*2*PI+TH,tw:.55+SW,z0:st+rb*(1-f),wave:.06,seed:i*2.3+l*1.7,tuck:.035,ew,vw,foot:.3*G+.06})});
 // 两片小叶：先摊开，球长大时慢慢贴上去，成了最外面一层
 const c=sm(.08,.5,g),op=1-c,R1=rb*1.012,ln=mix(BP.leaf,R1*PI*.72,sm(.02,.46,g));for(const k of[0,1])P.push({...C,dk:C.dk.map((v,i)=>mix(v+[16,10,18][i],v,c)),in0:C.in0.map((v,i)=>mix(v+18,v,c)),rank:4+k,full:c>.98,Rb:ln/PI/.72,ext:.72,len:ln,W:mix(BP.leaf*.5,1.3*rb,c),phi:mix(k*PI+(k?-.12:.12),.9+k*PI,c)+TH,tw:.55*c+SW,op,a0:BP.ang/DEG-.2,a1:.45,z0:mix(st*.74,(R1-ln/PI/.72),c),sh:mix(1.35,.62,c),notch:.15*op,cup:.08,roll:.42,wave:.05*c,seed:k*3,tuck:.03,ew:mix(.7,1.05,G),vw:mix(.42,.95,G),foot:mix(.45,.36,c)});
 return{P,st,rb,cw,TH}}

const rnd=(a,b)=>a+Math.random()*(b-a);
let tt=0,ph=0,GG=0,FF=0,PU=0,SP=0;let t0=0,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,Hc=20,ha=1,sink=0,wi=0,hits=0,tl=0,FA=[1,1,1,1],OP=[],msg='';
const S0=1,RW=34*.7*1.02;                                       // 开满后停一下；菜梗顶上多宽
const IN=3.2;                                                    // 菜梗变紫黑，芽冒出来
const OV=2.6;let W1=400;const preD=()=>Pre.dur()-OV,jump=p=>{Pre.Q.hold=Q.hold;Pre.Q.say=Q.say;Pre.start(W1);tt=p<4?-preD()+Pre.ph(p):[0,IN+Q.tg,IN+Q.tg+Q.tf][p-4];reset()};
function reset(){t0=0;n1=45+(Math.random()*86|0);DR=[0,0,0,0];FA=[1,1,1,1];ha=1;sink=wi=hits=tl=0;OP=petals(1);
 // 从花球底下往上掉，稍微打乱一点
 seeds=Array.from({length:n1},(_,i)=>({i,u:Math.max(0,Math.min(1,(n1-1-i)/(n1-1)+rnd(-.1,.1))),st:0,dk:0}))}
const off=()=>-sink*(Hc+22),topZ=r=>mix(1,4.5,Math.min(1,r/RW)**2)+off();
function tick(d){tt+=d;K.pur=0;PU=1;SP=ease((tt-1.6)/1.6);GG=cl((tt-IN)/Q.tg);FF=cl((tt-IN-Q.tg)/Q.tf);
 if(FF<1){ph=GG<1?0:1;K.pur=100*Math.max(0,PU);const R=Q.hd,u=sm(.45,.95,FF);for(const s of seeds)s.p=hs(s.i,n1,R*mix(.45,1,u),mix(24,Q.stk,u));msg=tt<0?Pre.msg():SP<1?'字散了，断口里冒出芽来':GG<.5?'两片小叶抱着球长大':GG<1?'菜梗拧着往上托，球跟着转':FF<.4?'菜梗往回松，外圈花瓣旋开':FF<.8?'一圈圈打开':'花球伸出来，挂满种子';return}
 K.pur=100;ph=2;Hc=K.lift*.7+6.3-2+K.up;t0+=d;const a=(t0-S0)/Q.tp,u=t0-S0-Q.tp-.3;for(let r=0;r<4;r++){DR[r]=ease((a-r*.12)/.34);FA[r]=1-cl((a-.36-r*.16)/.16)}
 if(a<1.05)OP=petals(1);ha=1-ease(u/(Q.td*.8));const h=Q.stk,R=Q.hd,pr=Q.pr/10;let n0=0;
 for(const s of seeds){if(s.dk>0)s.dk=Math.min(1,s.dk+d*7);
  if(!s.st){s.p=hs(s.i,n1,R,h);if(u>=.12+s.u*Q.td*.92){s.st=1;s.w=[s.p[0]*rnd(0,.5),s.p[1]*rnd(0,.5),0]}else{n0++;continue}}
  if(s.st==1){n0++;s.w[2]-=420*d;for(let k=0;k<3;k++)s.p[k]+=s.w[k]*d;const r=Math.hypot(s.p[0],s.p[1]);
   if(s.w[2]<0&&r<RW&&s.p[2]<topZ(r)+pr){s.p[2]=topZ(r)+pr;if(!s.dk){s.dk=.001;hits++}const g=r>2?Math.atan2(s.p[1],s.p[0])+rnd(-.7,.7):rnd(0,TAU),v=rnd(26,74)*Q.pop/100;s.w=[cos(g)*v,sin(g)*v*.6,Math.min(150,-s.w[2]*rnd(.34,.56))+rnd(8,26)]}
   if(r>RW+pr*.6&&s.p[2]<topZ(RW)+6){s.st=3;s.back=s.p[1]<0;const q=Bud.pro(s.p);s.x=q[0];s.y=q[1];s.vx=s.w[0]+(s.p[0]<0?-1:1)*rnd(4,16);s.vy=-s.w[2];s.rl=rnd(.8,1.6)}}
  else if(s.st==3){s.vy+=420*d;s.x+=s.vx*d;s.y+=s.vy*d;const G=Hc-pr;if(s.y>=G){s.y=G;if(s.vy>34){s.vy*=-Q.bou/100;s.vx*=.82}else{s.vy=0;s.vx*=Math.exp(-d*s.rl*90/Math.max(8,Q.far));if(Math.abs(s.vx)<1.2)s.st=4}}}}
 wi+=(hits/n1-wi)*Math.min(1,d*6);if(hits>=n1&&!n0){tl+=d;wi=Math.min(1,wi+d*.4)}sink=.1*wi*(1-ease((tl-.8)/2.8))+ease((tl-.8)/2.8);
 msg=t0<S0?`开满了，这朵有 ${n1} 颗种子`:a<1?'花瓣张开，一圈圈散掉，种子还挂着':hits<n1?`花杆淡了，种子砸在菜梗上，已经 ${hits} 颗`:sink<1?(tl<.8?'紫色全褪了，菜梗枯黄':'菜梗沉回地下'):seeds.some(s=>s.st<4)?'种子还在滚':'种子落定。等 90 秒，只有一颗会发芽'}
const cm3=(a,b,u)=>`rgb(${mx3(a,b,u).map(v=>v|0)})`;
function pearl(cx,x,y,s,k=0,n0=1){cx.fillStyle=cm3(mx3([168,146,108],[243,231,201],n0),[24,13,30],k);cx.strokeStyle=cm3(mx3([92,74,50],[154,128,86],n0),[6,3,9],k);cx.lineWidth=.45;cx.beginPath();cx.arc(x,y,s,0,TAU);cx.fill();cx.stroke();cx.fillStyle=k>.5?`rgba(176,150,192,${.8*n0})`:`rgba(255,255,250,${.35+.6*n0})`;cx.beginPath();cx.arc(x-s*.34,y-s*.38,s*.28,0,TAU);cx.fill()}
function render(){const el=q('rst').getBoundingClientRect(),d=devicePixelRatio||1,z=ZZ,w=el.width/z,h=el.height/z,g=h,k=.7,H0=K.lift*k+9*k-2,BB=GG<1?budPetals(GG):null,cw=BB?BB.cw:1,H=H0+K.up*cw,pr=Q.pr/10;Hc=H;for(const v of['rsv','rsw'])SvgParts.attr(q(v),'viewBox',`${F(-w/2)} 0 ${F(w)} ${F(h)}`);SK=1-ease(cw*1.25);W1=w;const pt=tt+preD(),cg=q('rcw'),pr0=pt<Pre.dur()?Pre.svg(pt,{g,el:cg,top:K.lift*k,rim:9*k-3.4,w}):{h:'',lift:1,sh:0},LF=pr0?pr0.lift:0;if(pr0)SvgParts.put(cg,pr0.h);const PP=pt<Pre.dur()&&pt<Pre.TL().in?(pr0?pr0.pur:0):1,pu0=K.pur,by=mix(-24,K.lift+14,PP),st=v=>{K.pur=v;const o=stump(K.lift,cw>=.1);K.pur=pu0;return o},ST=PP<=0?st(0):PP>=1?st(pu0):st(0)+`<linearGradient id="pg" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${F(by-7)}" y2="${F(by+5)}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="pm" maskUnits="userSpaceOnUse" x="-200" y="-60" width="400" height="200"><rect x="-200" y="-60" width="400" height="200" fill="url(#pg)"/></mask><g mask="url(#pm)">${st(100)}</g>`;const tc=q('rtw'),tW=Math.round(el.width*d),tH=Math.round(el.height*d);Raster.size(tc,tW,tH);const tx1=tc.getContext('2d');tx1.setTransform(1,0,0,1,0,0);tx1.clearRect(0,0,tW,tH);if(pr0&&pr0.text){tx1.setTransform(z*d,0,0,z*d,w/2*z*d,0);pr0.text(tx1)}SvgParts.put(q('rcr'),`<clipPath id="cg"><rect x="-300" y="-300" width="600" height="${F(g+300)}"/></clipPath><g clip-path="url(#cg)"><g opacity="${F((LF>.01?1:0)*(1-ease((tl-.8)/2.8)))}" transform="translate(${F(pr0?pr0.sh:0)} ${F(g-K.lift*k*LF+(1-LF)*9)}) scale(${k})"><clipPath id="ck"><rect x="-200" y="-60" width="400" height="${K.lift+60}"/></clipPath><g clip-path="url(#ck)">${ST}</g></g></g>`);
 const cv=q('rpl'),W0=Math.round(el.width*d),H1=Math.round(el.height*d),M=[z*d,0,0,z*d,w/2*z*d,(g-H)*z*d],main=cv.getContext('2d');Raster.size(cv,W0,H1);main.setTransform(1,0,0,1,0,0);main.clearRect(0,0,W0,H1);
 const cz=(n,fn)=>{const c=render[n]||(render[n]=document.createElement('canvas'));Raster.size(c,W0,H1);const y=c.getContext('2d');y.setTransform(1,0,0,1,0,0);y.clearRect(0,0,W0,H1);fn(y);return c},put=(cx,c,a)=>{cx.save();cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=a;cx.drawImage(c,0,0);cx.restore()};
 const SO={H,w:34*K.wid/100*k,rb:K.big,c:1,th:K.th/DEG*(1-sm(0,.8,FF)),vc:[164,128,184],cup:K.cup,H0,g0:K.lift,mk:MK,wi},core=Bud.pro([0,0,Q.stk])[2],hang=(cx,fr)=>{const gr=FF<1?sm(.66,1,FF):1;if(gr<.08)return;const L=seeds.filter(s=>!s.st).map(s=>{const p=Bud.pro(s.p);return{p,n0:cl(.5+(p[2]-core)/Q.hd*.5),s}}).filter(o=>(o.p[2]>core)==fr).sort((a,b)=>a.p[2]-b.p[2]);for(const o of L)pearl(cx,o.p[0],o.p[1],pr*gr*(1+.1*sin(o.s.i*3.1)),0,o.n0)};
 const flower=cx=>{hang(cx,false);if(ha>.004){if(ha<1)put(cx,cz('h',y=>{y.setTransform(...M);head(y,1)}),ha);else head(cx,FF)}hang(cx,true);for(const s of seeds)if(s.st==1){const p=Bud.pro(s.p);pearl(cx,p[0],p[1],pr,s.dk)}};
 const scene=(cx,min)=>{cx.setTransform(...M);for(const s of seeds)if(s.st==3&&s.back)pearl(cx,s.x,s.y,pr,s.dk);if(sink<1){cx.save();cx.beginPath();cx.rect(-900,-900,1800,900+H);cx.clip();cx.save();cx.translate(0,-off());Bud.stem(cx,SO,0);Bud.stem(cx,SO,1);cx.restore();const P=OP.filter(p=>FA[p.ring]>0&&FA[p.ring]>=min);if(P.length)Bud.draw(cx,P,()=>flower(cx));else flower(cx);cx.restore()}for(const s of seeds)if(s.st==3&&!s.back||s.st==4)pearl(cx,s.x,s.y,pr,s.dk)};
 if(BB){ // 芽和菜球
  main.setTransform(...M);main.save();main.beginPath();main.rect(-900,-900,1800,900+H);main.clip();const so={...SO,H,rb:BB.rb,c:cw,th:BB.TH},al=Math.min(1,cw/.1),lay=n=>al>=1?Bud.stem(main,so,n):put(main,cz('b',y=>{y.setTransform(...M);Bud.stem(y,so,n)}),al);if(cw>0)lay(0);
  if(SP>0){main.save();if(SP<1){const b=ease(SP);main.beginPath();main.rect(-60,-90,120,92);main.clip();main.translate(0,(1-b)*4);main.scale(mix(.25,1,b),mix(.12,1,b))}
   if(BB.st>.6){const C=cols0(),m=C.dk.map((v,i)=>mix(v,C.lt[i],.55)|0);for(const[c,wd]of[[`rgb(${C.edge.map(v=>v|0)})`,5.2],[`rgb(${m})`,3.9]]){main.strokeStyle=c;main.lineWidth=wd;main.lineCap='round';main.beginPath();main.moveTo(.6,.5);main.quadraticCurveTo(-1.6,-BB.st*.5,0,-BB.st*.97);main.stroke()}}
   Bud.draw(main,BB.P);main.restore()}
  if(cw>0){Bud.stem(main,so,2);lay(1)}main.restore();return}
 if(FF<1){OP=petals(FF);const under=sm(...RT[0],FF)>.1;main.setTransform(...M);main.save();main.beginPath();main.rect(-900,-900,1800,900+H);main.clip();Bud.stem(main,SO,0);if(under)Bud.stem(main,SO,1);Bud.draw(main,FF>0?OP:OP.filter(p=>p.rank>=0),()=>flower(main));if(!under){Bud.stem(main,SO,2);Bud.stem(main,SO,1)}main.restore();return}
 // 有一圈正在变淡：先画没有它的，再把有它的按浓淡盖上去
 const a=FA.find(v=>v>0&&v<1);scene(main,a?1:0);if(a)put(main,cz('c',y=>scene(y,0)),a);
 }

Bud.res(16,11);let on=false;const f2=v=>+v.toFixed(2),clear=()=>{
 Pre.release();
 for(const i of['rcr','rcw'])if(q(i))SvgParts.put(q(i),'');
 for(const i of['rpl','rtw']){const c=q(i);if(c)Raster.size(c,1,1)}
 for(const i of['b','c','h'])delete render[i]
};
return{get on(){return on},get tt(){return tt},get msg(){return msg},Q,Pre,seeds:()=>seeds,begin(w,t){W1=w;Pre.Q.txt=t;Pre.Q.hold=Q.hold;Pre.Q.say=Q.say;Pre.start(w);tt=-preD();reset();on=true},step:tick,render(z){ZZ=z;render()},done:()=>sink>=1&&seeds.every(s=>s.st>=4),end(){on=false;clear()},left:()=>tt>=0,
dump(){const o={tt:+tt.toFixed(3),n1};if(FF>=1)Object.assign(o,{t0:f2(t0),DR:DR.map(f2),FA:FA.map(f2),ha:f2(ha),sink:+sink.toFixed(4),wi:f2(wi),hits,tl:f2(tl),s:seeds.map(s=>[s.i,s.st,f2(s.dk),s.back?1:0,...(s.p||[0,0,0]).map(f2),f2(s.x||0),f2(s.y||0),f2(s.vx||0),f2(s.vy||0),f2(s.rl||1),f2(s.u)])});return o},
load(o){tt=o.tt;if(n1!==o.n1||!o.s&&seeds.length!==o.n1){n1=o.n1;seeds=Array.from({length:n1},(_,i)=>({i,u:Math.random(),st:0,dk:0}))}if(!o.s){t0=0;tick(0);return}({t0,DR,FA,ha,sink,wi,hits,tl}=o);PU=SP=GG=FF=1;ph=2;K.pur=100;Hc=K.lift*.7+6.3-2+K.up;seeds=o.s.map(a=>({i:a[0],st:a[1],dk:a[2],back:!!a[3],p:[a[4],a[5],a[6]],x:a[7],y:a[8],vx:a[9],vy:a[10],rl:a[11],u:a[12],w:[0,0,0]}));OP=petals(1)}}})();
