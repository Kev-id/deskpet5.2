;const OldSnail=(()=>{

// 蜗牛二号的大脑：算位置、姿势，并直接生成这一帧的 SVG。由 s2/split3.py 从预览版 snail2.js 生成
const n=v=>v.toFixed(2),cl=u=>Math.max(0,Math.min(1,u)),ease=u=>{u=cl(u);return u*u*(3-2*u);},mix=(a,b,u)=>a+(b-a)*u,sin=Math.sin,cos=Math.cos,PI=Math.PI,DEG=180/PI,rnd=(a,b)=>a+Math.random()*(b-a),hyp=Math.hypot;
const V={xp:50,wb2:32,lg:42,S:.6,sp:20,wv:9,ew:10,rt:.45,et:1.8,ws:8,cm:2,kf:5,sw:3.5,fr:1.5,ro:80,gv:2600,bo:35,wb:60,th:100,pw:50,br:100,gw:30,pu:26,dr:22,dh:0,pl:100};
const CM=40,R=31,BODY='#DDB491',LINE='#A87A5C',FOOT='#F0D6BB',SH='#B8743C',SD='#6E3E21',SL='#E3AE6C';
let scr=[];const SCR=()=>scr;
/* ---------- 画 ---------- */
const spiral=(()=>{let d='';const N=90;for(let i=0;i<=N;i++){const u=i/N,a=.62+u*2.55*2*PI,r=R*.985*Math.pow(1-u,.92);d+=(i?'L':'M')+n(cos(a)*r)+' '+n(sin(a)*r);}return d;})();
const band=(()=>{let d='';const N=60;for(let i=0;i<=N;i++){const u=i/N,a=1+u*1.75*2*PI,r=R*.985*Math.pow(1-(u*1.75+.06)/2.55,.92)*.83;d+=(i?'L':'M')+n(cos(a)*r)+' '+n(sin(a)*r);}return d;})();
const ribs=(()=>{let d='';for(let i=0;i<22;i++){const a=1.1+i*.262,r=R*(.97-.0*i),k=.985*Math.pow(1-(a+2*PI-.62)/(2.55*2*PI),.92)*R;d+=`M${n(cos(a)*r)} ${n(sin(a)*r)}Q${n(cos(a+.13)*(r+k)/2)} ${n(sin(a+.13)*(r+k)/2)} ${n(cos(a)*k)} ${n(sin(a)*k)}`;}return d;})();
const SHELL=`<circle r="${R}" fill="${SH}"/><path d="${ribs}" fill="none" stroke="${SD}" stroke-width="1" opacity=".35"/><path d="${band}" fill="none" stroke="${SL}" stroke-width="5" stroke-linecap="round" opacity=".75"/><path d="${spiral}" fill="none" stroke="${SD}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle r="${R}" fill="none" stroke="${SD}" stroke-width="2.2"/><path d="M-21 -15A26 26 0 0 1 -4 -25.5" fill="none" stroke="#FFF1DC" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>`;
const LIP=`<path d="M8 30.5C20 30 30 21 31.5 8C34 14 34 27 25 32C19 35 11 34 8 30.5Z" fill="${SL}" stroke="${SD}" stroke-width="1.8" stroke-linejoin="round"/>`;
const HOLE=`<path d="M10 30C20 29 28 21 30.5 11C30 22 24 31 14 32Z" fill="#4A2A18"/>`;
const PT=[[-64,-1],[-55,-4.5],[-46,-8],[-35,-12.5],[-24,-16],[-11,-18.5],[2,-20],[13,-20.3],[24,-20.5],[35,-27],[43,-40],[53,-43],[61,-35],[60,-22],[54,-10],[53,-1],...Array.from({length:14},(_,i)=>[47-i*7.6,0])];
function closed(p){let d=`M${n(p[0][0])} ${n(p[0][1])}`;const N=p.length;for(let i=0;i<N;i++){const a=p[(i+N-1)%N],b=p[i],c=p[(i+1)%N],e=p[(i+2)%N],k=.17;d+=`C${n(b[0]+(c[0]-a[0])*k)} ${n(b[1]+(c[1]-a[1])*k)} ${n(c[0]-(e[0]-b[0])*k)} ${n(c[1]-(e[1]-b[1])*k)} ${n(c[0])} ${n(c[1])}`;}return d+'Z';}
// e 身体伸出多少，b 缩成肉球多少，g 壳长了多少，up 被往外拔的距离，dr 悬空下垂，sq 压扁
const cen=(e,g,up=0)=>[mix(0,-9,ease(e)),mix(-R,-R*g*.82-17,ease(e))-up];
function snailSvg(s){
const{e,b,g,ph=0,up=0,dr=0,rot=0,lx=0,ly=0,wob=0,shake=0}=s,bs=mix(.78,1,g),eT=ease((e-.15)/.85),eH=ease((e-.05)/.8),eS=ease((e-.55)/.45)*(1-b),C=cen(e,1,up),A=[9,-8-up*.6];
const pts=PT.map(([x,y],i)=>{let k=x>10?eH:eT;const w=s.mv||0,wx=x*(1+w*V.wv/100*sin(ph+x*.03)),lift=y<-3?up*(y<-14?.75:.35)*(1-Math.min(1,Math.abs(x-0)/70)*.6):0;
let X=mix(A[0],wx*bs,k),Y=mix(A[1],y*bs-lift,k);if(dr){const t=(X+6)/58;Y+=dr*t*t*(.8+.2*sin(ph+t*3))+dr*.12*sin(ph*1.3+x*.05);X*=1-.1*dr/40;}
if(b>0){const a=PI+(i/PT.length)*2*PI,bx=cos(a)*18,by=-13+sin(a)*13*(1+.03*sin(ph*3));X=mix(X,bx+shake,b);Y=mix(Y,Math.min(0,by*1.02),b);}return[X,Y];});
const raw=pts.map(p=>[...p]),BD=s.bd&&b<.99?s.bd:null;let hT='',sc=null;
if(BD){const HX=46*eH,hf=BD.frame(HX,-14*eH);hT=`translate(${n(hf.x)} ${n(hf.y)}) rotate(${n(hf.a)}) translate(${n(-HX)} ${n(14*eH)})`;const hq=(x,y)=>{const c=S0(x-HX,y+14*eH,hf.a);return[hf.x+c[0],hf.y+c[1]];};
if(g>.015&&!(b>0)){const c0=g>.995?C[1]:mix(-R*g,-17*bs-R*g*.8-up,ease(e));sc=BD.shell(C[0],c0,R*g);sc.c0=c0;}
pts.forEach((p,i)=>{const[ox,oy]=PT[i],hd=ox>30&&oy<-8?cl((ox-30)/9)*cl((-oy-8)/6):0;let q1=BD.map(p[0],p[1]);if(hd){const h=hq(p[0],p[1]);q1=[mix(q1[0],h[0],hd),mix(q1[1],h[1],hd)];}
if(sc&&oy<-10&&ox<30){const o=S0(p[0]-C[0],p[1]-sc.c0,sc.a),k=.85*cl((-oy-9)/7)*cl((30-ox)/8)*eT*Math.min(1,g*2);q1=[mix(q1[0],sc.x+o[0],k),mix(q1[1],sc.y+o[1],k)];}
pts[i]=b>0?[mix(q1[0],p[0],b),mix(q1[1],p[1],b)]:q1;});}
const HG=t=>hT&&b<.5?`<g transform="${hT}">${t}</g>`:t;
let o='';const hd=raw[10],hd2=raw[11],fr=raw[13];
const stalk=(p,dx,L,bk)=>{const l=L*eS*bs,sw=sin(ph*.7+(bk?1:0))*V.ew*.35,ex=p[0]+(dx+sw+lx*7)*eS,ey=p[1]+4-l+ly*4*eS+dr*.25*eS;if(eS<.03)return'';return`<path d="M${n(p[0])} ${n(p[1]+5)}Q${n(p[0]+dx*.25)} ${n(p[1]-l*.5)} ${n(ex)} ${n(ey)}" fill="none" stroke="${LINE}" stroke-width="${bk?6.2:7}" stroke-linecap="round"/><path d="M${n(p[0])} ${n(p[1]+6)}Q${n(p[0]+dx*.25)} ${n(p[1]-l*.5)} ${n(ex)} ${n(ey)}" fill="none" stroke="${BODY}" stroke-width="${bk?3.6:4.4}" stroke-linecap="round"/><circle cx="${n(ex)}" cy="${n(ey)}" r="${n(5.2*Math.min(1,eS*1.4))}" fill="#33241D"/><circle cx="${n(ex+1.5+lx*1.5)}" cy="${n(ey-1.7+ly)}" r="1.5" fill="#fff"/>`;};
seen={pts:pts.map(p=>[p[0],p[1]]),sh:sc?[sc.x,sc.y]:C,hd:BD&&hT?null:hd,e,b,g};
const showB=Math.max(e,b)>.02;
if(showB){o+=HG(stalk([hd2[0]-1,hd2[1]],11,27,1));
const f1=eS>.05?`<path d="M${n(fr[0]-1)} ${n(fr[1]-4)}q${n(6*eS)} ${n(1+sin(ph*1.1))} ${n(10*eS)} ${n(5+2*sin(ph*1.1))}" fill="none" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>`:'';
o+=HG(f1)+`<path d="${closed(pts)}" fill="${BODY}" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/>`;
if(b<.5&&e>.4){const op=((e-.4)/.6*(1-2*b)).toFixed(2),m=(x,y)=>BD?BD.map(x*eT*bs,y):[x*bs,y];let d='';if(dr){const a=pts[29],c=pts[16],w=pts[22];d=`M${n(a[0])} ${n(a[1]-2.6)}Q${n(w[0])} ${n(2*w[1]-(a[1]+c[1])/2-2.6)} ${n(c[0]-2)} ${n(c[1]-2.6)}`;}else for(let x=-46;x<=49;x+=5){const p=m(x*(1+(s.mv||0)*V.wv/100*sin(ph+x*.03)),-2.7);d+=(d?'L':'M')+n(p[0])+' '+n(p[1]);}
o+=`<path d="${d}" fill="none" stroke="${FOOT}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
if(s.mv>.05)for(let i=0;i<6;i++){const u=((ph*.09+i/6)%1+1)%1,p=m(mix(-42,44,u),-2.4);o+=`<circle cx="${n(p[0])}" cy="${n(p[1])}" r="2.3" fill="${LINE}" opacity="${n(.4*s.mv*sin(PI*u))}"/>`;}
o+=HG(`<path d="M${n(raw[12][0]-3)} ${n(raw[12][1]+9)}q-4 3 -8 1.4" fill="none" stroke="${LINE}" stroke-width="1.8" stroke-linecap="round" opacity="${op}"/>`);}
o+=HG(stalk([hd[0]+2,hd[1]],4,30,0));
if(b>.4){const op=((b-.4)/.6).toFixed(2);o+=`<g opacity="${op}"><circle cx="${n(3+shake+lx*2)}" cy="-19" r="2.6" fill="#33241D"/><circle cx="${n(12+shake+lx*2)}" cy="-18" r="2.6" fill="#33241D"/><path d="M${n(5+shake)} -11q3 -2.5 6 0" fill="none" stroke="${LINE}" stroke-width="1.7" stroke-linecap="round"/><path d="M${n(-11+shake)} -20q3 -3 6 -3.4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/></g>`;}}
if(g>.015){const sit=[mix(C[0],-3+shake,b),b?mix(C[1],-24-R*g*.75,b):mix(-17*bs-R*g*.8-up,C[1],g>.995?1:0)];if(g<.995&&e<1&&!b)sit[1]=mix(-R*g,sit[1],ease(e));let sa=0;if(sc){sit[0]=sc.x;sit[1]=sc.y;sa=sc.a;}
o+=`<g transform="translate(${n(sit[0])} ${n(sit[1])}) rotate(${n(rot+wob+sa)}) scale(${n(g)})" opacity="${n(Math.min(1,.45+g))}">${e<.35?HOLE:''}${SHELL}${LIP}</g>`;}
return o;}
const S0=(x,y,a)=>{const r=a/DEG;return[x*cos(r)-y*sin(r),x*sin(r)+y*cos(r)];},norm=a=>((a+180)%360+360)%360-180;
/* ---------- 四边 ---------- */
function track(r,L){const W=r.x1-r.x0,Hh=r.y1-r.y0,arc=L*PI/2,D=[[1,0],[0,-1],[-1,0],[0,1]],len=[W,Hh,W,Hh].map(v=>Math.max(1,v-2*L)),st=[[r.x0+L,r.y1],[r.x1,r.y1-L],[r.x1-L,r.y0],[r.x0,r.y0+L]],co=[[r.x1,r.y1],[r.x1,r.y0],[r.x0,r.y0],[r.x0,r.y1]],total=len.reduce((a,b)=>a+b)+4*arc,md=s=>((s%total)+total)%total,s0=i=>len.slice(0,i).reduce((a,b)=>a+b,0)+i*arc;
return{total,md,at(s){s=md(s);for(let i=0;i<4;i++){const[tx,ty]=D[i];if(s<=len[i])return{x:st[i][0]+tx*s,y:st[i][1]+ty*s,a:-i*90,i};s-=len[i];if(s<=arc||i===3){const th=Math.min(s,arc)/L,nx=ty,ny=-tx;return{x:co[i][0]-tx*L*cos(th)+nx*L*sin(th),y:co[i][1]-ty*L*cos(th)+ny*L*sin(th),a:-i*90-th*DEG,i:th<PI/4?i:(i+1)%4};}s-=arc;}},
near(x,y,only){let b=0,bd=1e9,bi=0;for(let i=0;i<4;i++){if(only!=null&&i!==only)continue;const u=Math.max(0,Math.min(len[i],(x-st[i][0])*D[i][0]+(y-st[i][1])*D[i][1])),d=hyp(x-st[i][0]-D[i][0]*u,y-st[i][1]-D[i][1]*u);if(d<bd){bd=d;b=s0(i)+u;bi=i;}}return{s:b,d:bd,i:bi};}};}
/* ---------- 爬行路线：一条沿着边的折线，转角、台阶、对折都是线上的弯 ---------- */
const DD=[[1,0],[0,-1],[-1,0],[0,1]],line=(r,j)=>j===0?r.y1:j===1?r.x1:j===2?r.y0:r.x0,beg=(r,j)=>[r.x0,-r.y1,-r.x1,r.y0][j],fin=(r,j)=>[r.x1,-r.y0,-r.x0,r.y1][j],alo=(j,x,y)=>x*DD[j][0]+y*DD[j][1];
const ptOn=(r,j,c)=>DD[j][0]?[c*DD[j][0],line(r,j)]:[line(r,j),c*DD[j][1]];
const bfar=(r,j)=>{const b=r.b;return j===0?b.y+b.height:j===1?b.x+b.width:j===2?b.y:b.x;};
function shared(i,j){const s=SCR(),a=s[i],o=[];s.forEach((b,m)=>{if(m===i||Math.abs(bfar(a,j)-bfar(b,(j+2)%4))>2)return;const lo=Math.max(beg(a,j),-fin(b,(j+2)%4)),hi=Math.min(fin(a,j),-beg(b,(j+2)%4));if(hi-lo>120*V.S)o.push({m,lo,hi,gap:Math.abs(line(a,j)-line(b,(j+2)%4))});});return o;}
// 过桥：先转 d1，直走 gap，再转 d2
const over=(h,end,i,jv,d1,j2,d2)=>h.gap>.5?{end,i,j:jv,d:d1,x:1,len:h.gap,then:{i:h.m,j:j2,d:d2,x:1}}:{end,i:h.m,j:j2,d:d1+d2,x:1};
let path=[],forceX=null,lastX='';
const roll=()=>{if(forceX){const f=forceX;return f!=='in';}return Math.random()*100<V.xp;};
// 从边 j 的 c 处往 z 方向走（1 逆时针，-1 顺时针），走到哪儿、接到哪条边
function decide(i,j,c,z,crossed){const r=SCR()[i],L=z>0?fin(r,j):beg(r,j),sh=shared(i,j),jx=(j-z+4)%4;
for(const h of sh){const m=z>0?h.lo:h.hi;if((m-c)*z>1&&(L-m)*z>1){if(forceX!=='fold'&&roll())return over(h,m,i,jx,90*z,jx,0);}
else if(!crossed&&forceX!=='out'){const a=Math.max(h.lo,z>0?c:-1e9)+(z>0?110*V.S:50*V.S),b=Math.min(h.hi,z<0?c:1e9)-(z<0?110*V.S:50*V.S);if(b-a>20&&roll())return over(h,forceX?(z>0?a+20:b-20):rnd(a,b),i,jx,90*z,(j+2)%4,90*z);}}
const jn=(j+z+4)%4,cn=ptOn(r,j,L),cc=alo(jn,...cn);for(const h of shared(i,jn))if(Math.abs((z>0?h.lo:h.hi)-cc)<3&&forceX!=='fold'&&roll()){const q=SCR()[h.m],df=(line(q,j)-line(r,j))*(j===0||j===1?1:-1);return Math.abs(df)<3?over(h,L,i,j,0,j,0):over(h,L,i,j,0,jx,90*z);}
return{end:L,i,j:jn,d:-90*z};}
function setPath(i,j,x,y){const r=SCR()[i],m=6,c=Math.max(beg(r,j)+m,Math.min(fin(r,j)-m,alo(j,x,y)));path=[{i,j,off:c,lo:0,hi:0,th:-90*j,nf:null,nb:null}];k.p=0;k.scr=i;grow1(1);grow1(-1);}
const gpt=(g,c)=>g.ln==null?ptOn(SCR()[g.i],g.j,c):DD[g.j][0]?[c*DD[g.j][0],g.ln]:[g.ln,c*DD[g.j][1]];
function grow1(z){const g=z>0?path[path.length-1]:path[0],e=z>0?'hi':'lo',nx=z>0?'nf':'nb';if(!g[nx]){const d=decide(g.i,g.j,g[e]+g.off,z,g.x);g[e]=d.end-g.off;g[nx]=d;return;}
const d=g[nx],p=gpt(g,g[e]+g.off),s=g[e],h={i:d.i,j:d.j,off:alo(d.j,...p)-s,lo:s,hi:s,th:g.th+d.d,x:d.x,nf:null,nb:null};h[z>0?'nb':'nf']={i:g.i,j:g.j,d:-d.d};if(z>0)path.push(h);else path.unshift(h);
if(d.len){h.ln=DD[d.j][0]?p[1]:p[0];h[e]=s+z*d.len;h[nx]=d.then;return;}const c=decide(h.i,h.j,s+h.off,z,d.x);h[e]=c.end-h.off;h[nx]=c;}
function need(p){const m=170*V.S;let q=0;while(path[path.length-1].hi<p+m&&q++<9)grow1(1);while(path[0].lo>p-m&&q++<18)grow1(-1);while(path.length>1&&path[0].hi<p-400)path.shift();while(path.length>1&&path[path.length-1].lo>p+400)path.pop();}
const segAt=s=>{for(const g of path)if(s<=g.hi)return g;return path[path.length-1];};
const foot=s=>{const g=segAt(s);return gpt(g,s+g.off);};
const ang=(s,w)=>{const a=s-w,b=s+w;let t=0;for(let q=0;q<path.length;q++){const g=path[q],lo=q?g.lo:-1e9,hi=q<path.length-1?g.hi:1e9,o=Math.min(b,hi)-Math.max(a,lo);if(o>0)t+=o*g.th;}return t/(2*w);};
const pathPose=()=>{need(k.p);const f=foot(k.p);return{x:f[0],y:f[1],a:norm(ang(k.p,V.wb2*V.S)),i:segAt(k.p).j};};
const solid=s=>{const g=segAt(s);if(g.ln==null)return g;const q=path.indexOf(g);return path[q+1]||path[q-1];};
function bender(flp){need(k.p);const S=V.S,w=V.wb2*S;if(path.length<2)return null;const span=135*S,g0=segAt(k.p-span),g1=segAt(k.p+span);if(g0===g1)return null;
const F0=foot(k.p),a0=ang(k.p,w),toL=(X,Y)=>{const c=S0(X-F0[0],Y-F0[1],-a0);return[c[0]/S/flp,c[1]/S];},sg=Math.sign(flp),tn=cl((ang(k.p-9*S*flp,w*1.15)-ang(k.p+62*S*flp,w))*sg/90),st=V.lg*sin(tn*PI/2),W=(x,y,w1)=>{if(x>0)x+=st*ease(x/46);const s=k.p+x*S*flp,f=foot(s),a=ang(s,w1||w)/DEG,h=-y*S;return[f[0]+h*sin(a),f[1]-h*cos(a),a*DEG];};
return{map:(x,y)=>{const c=W(x,y);return toL(c[0],c[1]);},frame:(x,y)=>{const c=W(x,y),l=toL(c[0],c[1]);return{x:l[0],y:l[1],a:(c[2]-a0)*sg};},
shell:(x,y,rad)=>{const c=W(x,y,w*1.15),s=k.p+x*S*flp,m=(rad*1.1+1)*S;const c0=[c[0],c[1]];for(let t=0;t<4;t++)for(const g of path){if(g.hi<s-120*S||g.lo>s+120*S)continue;if(g.ln!=null)continue;const A=gpt(g,g.lo+g.off),D=DD[g.j],u=Math.max(0,Math.min(g.hi-g.lo,(c[0]-A[0])*D[0]+(c[1]-A[1])*D[1])),dx=c[0]-A[0]-D[0]*u,dy=c[1]-A[1]-D[1]*u,l=hyp(dx,dy)||1;if(l<m){c[0]+=dx/l*(m-l);c[1]+=dy/l*(m-l);}}
let ox=c[0]-c0[0],oy=c[1]-c0[1];const h=k.cl,dT=h?T-h.t:1e9;if(dT>=0&&dT<400){const f=1-Math.exp(-dT/110);ox=mix(h.x,ox,f);oy=mix(h.y,oy,f);}k.cl={x:ox,y:oy,t:T};c[0]=c0[0]+ox;c[1]=c0[1]+oy;
const l=toL(c[0],c[1]);return{x:l[0],y:l[1],a:(c[2]-a0)*sg};}};}
const Rs=()=>R*V.S,rollT=()=>{const r=SCR()[k.scr],c=Rs();return track({x0:r.x0+c,x1:r.x1-c,y0:r.y0+c,y1:r.y1-c},c*.6);};
const edge=(x,y,r)=>{const inx=x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1;if(inx){const d=[r.y1-y,r.x1-x,y-r.y0,x-r.x0],i=d.indexOf(Math.min(...d));return{d:d[i],i};}return{d:hyp(Math.max(r.x0-x,0,x-r.x1),Math.max(r.y0-y,0,y-r.y1)),i:-1};};
const at=(x,y)=>{const s=SCR();let b=0,bd=1e9;s.forEach((r,i)=>{const d=hyp(Math.max(r.x0-x,0,x-r.x1),Math.max(r.y0-y,0,y-r.y1));if(d<bd){bd=d;b=i;}});return b;},TH=()=>V.cm*(SCR()[k.scr].cm||CM);
/* ---------- 状态 ---------- */
const k={st:'crawl',t:0,scr:0,p:150,dir:1,fl:1,q:0,v:0,rot:0,g:1,naked:false,e:1,b:0,ph:0,mv:0,left:260,rest:0,x:0,y:0,vx:0,vy:0,a:0,om:0,wob:0,wv:0,safe:true,dr:0,sq:0,sv:0,up:0};
let paused=false,onMenu=null,seen=null,cx=0,cy=0,T=0,mx=500,my=200,ox=500,oy=200,mvx=0,mvy=0,press=null,pose=null,from=null,shards=[],on=true,forceB=null,forceP=null,label='';
const go=(st,ms)=>{if(ms&&pose)from={...pose,t:T,ms};k.st=st;k.t=0;};
const sideOf=()=>solid(k.p).j;
const onPath=()=>['crawl','wait','ball','uncurl','curl','emerge','retract'].includes(k.st);
function toRoll(){k.scr=solid(k.p).i;const o=pose,c=S0(0,-R*V.S,o.a),t=rollT(),i=sideOf();k.q=t.near(o.x+c[0],o.y+c[1],i).s;}
function toCrawl(){const o=rollT().at(k.q);setPath(k.scr,o.i,o.x,o.y);}
function shellPose(){const o=rollT().at(k.q),c=S0(0,Rs(),o.a);return{x:o.x+c[0],y:o.y+c[1],a:o.a,i:o.i};}
const wside=()=>rollT().at(k.q).i;
// A：每秒减掉几分之几的速度，越慢减得越少，所以收尾很缓
function toFloor(v,A){const o=rollT().at(k.q);k.x=o.x;k.v=v;k.A=A||0;go('floor');}
function retract(){if(k.g<.995){go('curl',0);return;}k.em=0;k.e0=k.e;toRoll();k.rot=0;k.W=rollT().at(k.q).a;go('retract',300);}
function breakIt(){const c=[k.x,k.y];for(let i=0;i<9;i++){const a=rnd(0,2*PI),r=rnd(6,22);shards.push({x:c[0]+cos(a)*r*V.S,y:c[1]+sin(a)*r*V.S,vx:cos(a)*rnd(60,260),vy:-rnd(120,460),a:rnd(0,360),w:rnd(-600,600),t:0,s:rnd(.6,1.25),k:i%3});}k.naked=true;k.g=0;k.e=1;k.b=1;setPath(k.scr,0,k.x,0);k.sv=-5;go('ball',90);}
function hitFloor(r){
if(k.whole){setPath(k.scr,0,k.x,0);k.sv=-Math.min(9,k.vy/130);k.wv=rnd(-300,300);if(k.b>.5)go('ball',120);else go('wait',120);return;}
if(k.brk){k.brk=0;breakIt();return;}
const im=k.vy;k.y=r.y1-Rs();k.vy=-im*V.bo/100;k.vx*=.94;k.om=k.vx/Rs()*DEG;if(Math.abs(k.vy)<70){k.vy=0;k.v=k.vx;k.A=0;go('floor');}}
/* 顶边掉下来 */
function dropTop(){const o=rollT().at(k.q);k.x=o.x;k.y=o.y;k.vx=0;k.vy=0;k.om=rnd(-120,120);k.whole=false;k.pass=0;k.thru=0;k.brk=forceB!=null?forceB:Math.random()*100<V.br;forceB=null;go('fall');}
function wake(){k.rotA=0;k.r0=norm(k.W-rollT().at(k.q).a);go(Math.abs(k.r0)>1?'settle':'emerge');}
/* 隔壁屏幕：d 左 -1 右 1 上 0 */
function beside(i,d,x,y){const R0=SCR(),a=R0[i].b;return R0.findIndex((o,j)=>{const b=o.b;return j!==i&&(d?Math.abs(d>0?b.x-a.x-a.width:a.x-b.x-b.width)<=2&&y>o.y0+Rs()&&y<o.y1-Rs():Math.abs(a.y-b.y-b.height)<=2&&x>o.x0+Rs()&&x<o.x1-Rs());});}
function step(dt){T+=dt;k.t+=dt;const ds=dt/1000;mvx+=((mx-ox)/Math.max(ds,.001)-mvx)*Math.min(1,dt*.02);mvy+=((my-oy)/Math.max(ds,.001)-mvy)*Math.min(1,dt*.02);ox=mx;oy=my;
const held=press?T-press.t:0,st=k.st,out=['crawl','wait','emerge','ball','uncurl','curl'].includes(st);
/* 按住：伸着的时候 2 秒拔下来；缩在壳里的时候一拖就动 */
const bare=k.naked||k.b>.5;
if(press&&!press.done&&!bare&&['crawl','wait','emerge'].includes(st)&&held>=Math.max(300,2000-V.rt*1000)){retract();T-=dt;k.t-=dt;return;}
const shellSt=st==='shell'||st==='floor'||st==='settle';
if(press&&!press.done&&held>=2000){if(shellSt){press.done=1;const P=pose,c=S0(0,-Rs(),P.a);if(st==='floor')k.q=rollT().near(k.x,1e4,0).s;if(press.b==='R'){k.v=0;go('roll');}else{k.x=P.x+c[0];k.y=P.y+c[1];k.whole=false;go('carry');}}
else if(out&&bare&&press.b!=='R'){press.done=1;k.wob=0;k.wv=rnd(-1,1)*200;k.whole=true;k.x=pose.x;k.y=pose.y;k.a=pose.a;k.up=0;k.dr=0;k.fl=k.dir;go('held',220);}}
const pulling=press&&!press.done&&press.b!=='R'&&out&&bare&&held>250;k.up+=((pulling?V.pu*ease((held-250)/1750)*(1+.06*sin(T/40)*cl((held-900)/600)):0)-k.up)*Math.min(1,dt*(pulling?.03:.02));
/* 弹簧：壳的晃动、压扁回弹 */
k.wv+=(-k.wob*180-k.wv*7)*ds;k.wob+=k.wv*ds;k.sv+=(-k.sq*420-k.sv*13)*ds;k.sq+=k.sv*ds;k.sq=Math.max(-.45,Math.min(.45,k.sq));
if(k.naked&&!['ball','fall'].includes(st)){if(k.g<1)k.g=Math.min(1,k.g+ds/V.gw);if(k.g>=1)k.naked=false;}
let P,mv=0;const t=k.t/1000;
if(st==='crawl'||st==='wait'||st==='ball'||st==='uncurl'||st==='curl'){
if(st==='crawl'){label=k.naked?`没有壳，慢慢长回来 ${Math.round(k.g*100)}%`:'爬';if((k.goal||T>k.rest)&&!press&&!paused&&!k.stay){mv=1;if(k.goal)goalDir();if(!k.goal&&k.left<=0){k.left=rnd(150,700);if(Math.random()<.25)k.dir=-k.dir;}k.ph+=ds*3.4;const d=ds*V.sp*(k.goal?1.25:1)*Math.max(0,1+.8*sin(k.ph));k.p+=k.dir*d;need(k.p);k.scr=solid(k.p).i;k.left-=d;if(k.left<=0)k.rest=T+rnd(1500,5000);}else{k.ph+=ds*1.2;label=press?(held>250?(bare?'按住，正在拎起来':`按住，满 2 秒缩进壳里${press.b==='R'?'贴边滚':'拿起来'}`):'按住'):k.naked?label:'停下歇歇';}}
else k.ph+=ds*1.2;
if(st==='wait'){label=`缓一缓，${Math.max(0,V.ws-t).toFixed(0)} 秒后继续`;if(t>=V.ws&&!press){k.rest=0;k.left=rnd(150,700);go('crawl');}}
if(st==='curl'){k.b=ease(t/.3);label='没地方躲，缩成一团';if(t>=.3)go('ball');}
if(st==='ball'){k.b=1;label=`小肉球，${Math.max(0,V.ws-t).toFixed(0)} 秒后动`;if(t>=V.ws&&!press)go('uncurl');}
if(st==='uncurl'){k.b=1-ease(t/1.3);label='慢慢伸开';if(t>=1.3){k.b=0;k.rest=0;k.left=rnd(150,700);go('crawl');}}
if(!k.b||st==='curl'||st==='uncurl')k.e=k.ec??1;k.dr*=.8;const o=pathPose();P={x:o.x,y:o.y,a:o.a};}
else if(st==='retract'){label='缩进壳里';k.e=k.e0*(1-ease(t/V.rt));if(k.e<.15&&!k.hitS){k.hitS=1;k.sv=-3;}if(t>=V.rt){k.e=0;k.hitS=0;go('shell');}P=shellPose();k.rot=0;}
else if(st==='shell'){k.e=0;if(press)k.t-=dt;label=press?(held>250?`按住，满 2 秒就${press.b==='R'?'贴边滚':'拿起来'}`:'躲在壳里'):`躲在壳里，${Math.max(0,V.ws-t).toFixed(0)} 秒后出来`;P=shellPose();k.rot=norm(k.W-P.a);k.rotA=press&&held>250?3*sin(T/45)*cl(held/2000):V.ws-t<1.2&&t>1?2.5*sin(t*16)*cl((t-V.ws+1.2)*2):0;if(t>=V.ws&&!press)wake();}
else if(st==='settle'){label='把壳口转回来';const u=ease(t/.5),r=mix(k.r0,0,u);const o=rollT().at(k.q),d=norm(r-k.rot)/DEG*Rs(),z=rollT();if(z.at(k.q+d).i===o.i)k.q=z.md(k.q+d);k.rot=r;P=shellPose();k.W=P.a+r;if(t>=.5){k.rot=0;go('emerge');}}
else if(st==='emerge'){label='探头出来';k.rotA=0;if(!k.em){k.em=1;toCrawl();k.dir=k.dir||1;const a=shellPose();k.s0=a;}const o=pathPose(),u=ease(t/V.et);k.e=cl(t/V.et*1.02-.06*sin(PI*Math.min(1,t/V.et*2)));P={x:mix(k.s0.x,o.x,u),y:mix(k.s0.y,o.y,u),a:k.s0.a+norm(o.a-k.s0.a)*u};if(t>=V.et){k.e=1;k.em=0;k.rest=T+400;k.left=rnd(150,700);go('crawl');}}
else if(st==='roll'){const Tr=rollT();label='皮筋拉着，贴边滚';let g=Tr.near(mx,my).s-k.q;if(g>Tr.total/2)g-=Tr.total;else if(g<-Tr.total/2)g+=Tr.total;
const w0=V.kf*.8,zz=.446/Math.max(.35,V.sw),ze=zz/Math.sqrt(1+zz*zz);k.v+=(w0*w0*g-2*ze*w0*k.v)*ds;k.v=Math.max(-3200,Math.min(3200,k.v));k.q=Tr.md(k.q+k.v*ds);k.W+=k.v*ds/Rs()*DEG;k.e=0;P=shellPose();k.rot=norm(k.W-P.a);}
else if(st==='wall'){label='顺着墙滚下来';const Tr=rollT();k.v+=k.sg*V.gv*.5*ds;k.q=Tr.md(k.q+k.v*ds);k.W+=k.v*ds/Rs()*DEG;P=shellPose();k.rot=norm(k.W-P.a);if(P.i===0&&Math.abs(norm(P.a))<2)toFloor(k.v,Math.abs(k.v)/Math.max(1,k.h*V.ro/100));}
else if(st==='floor'){label='在底边滚';const r=SCR()[k.scr],h=Rs();k.v*=Math.exp(-ds*(k.A||V.fr));k.x+=k.v*ds;k.W+=k.v*ds/h*DEG;if(k.thru)k.thru=k.thru>0?k.x<r.x0+h:-(k.x>r.x1-h);if(k.x<r.x0+h&&!(k.thru>0)){k.x=r.x0+h;k.v=Math.abs(k.v)*V.wb/100;}if(k.x>r.x1-h&&!(k.thru<0)){k.x=r.x1-h;k.v=-Math.abs(k.v)*V.wb/100;}
P={x:k.x,y:r.y1,a:0};k.rot=norm(k.W);k.e=0;if(Math.abs(k.v)<2.5&&!k.thru){k.v=0;const z=rollT();k.q=z.near(k.x,1e4,0).s;go('shell',90);}else if(Math.abs(k.v)<30)k.v=30*k.thru;}
else if(st==='carry'){label='拿着壳，甩一下再松手';const f=Math.min(1,dt*.022),x0=k.x;k.x+=(mx-k.x)*f;k.y+=(my-k.y)*f;k.W+=Math.max(-5,Math.min(5,(k.x-x0)*.6));k.scr=at(k.x,k.y);P={x:k.x,y:k.y+Rs(),a:0};k.rot=norm(k.W);k.e=0;}
else if(st==='held'){label=k.b>.5?'拎着小肉球':'拎着没长好壳的蜗牛';k.scr=at(mx,my);const r=SCR()[k.scr],m=edge(mx,my,r),nr=m.i>=0&&m.d<=TH(),ta=nr?-m.i*90:0,f=Math.min(1,dt*.022);k.a+=norm(ta-k.a)*Math.min(1,dt*.012);k.ph+=ds*7;
const c=cen(1,k.b>.5?.3:Math.max(.35,k.g)),cc=S0(c[0]*k.fl*V.S,c[1]*V.S,k.a),gx=mx-cc[0],gy=my-cc[1],x0=k.x;k.x+=(gx-k.x)*f;k.y+=(gy-k.y)*f;k.om+=(-k.sw*60-k.om*5-(k.x-x0)/Math.max(ds,.001)*.6)*ds;k.sw=Math.max(-35,Math.min(35,(k.sw||0)+k.om*ds));k.dr+=((nr?V.dr*.35:V.dr)-k.dr)*Math.min(1,dt*.008);if(nr)label+='，松手会吸到边上';P={x:k.x,y:k.y,a:k.a+k.sw,px:mx,py:my};}
else if(st==='fall'){label=k.whole?'掉下去了':k.brk?'从顶边掉下去了':'飞出去了';const r=SCR()[k.scr];k.vy+=V.gv*ds;k.x+=k.vx*ds;k.y+=k.vy*ds;const h=k.whole?56*V.S:Rs();const eb=k.whole?.4:V.wb/100,hitW=d=>{if(k.pass){k.pass=0;const j=beside(k.scr,d,k.x,k.y);if(j>=0&&(forceP!=null?forceP:Math.random()*100<V.pw)){forceP=null;k.scr=j;k.thru=d||2;return true;}forceP=null;}return false;};
let r1=r;if(k.thru===1&&k.x>=r.x0+h||k.thru===-1&&k.x<=r.x1-h||k.thru===2&&k.y<=r.y1-h)k.thru=0;
if(k.x<r.x0+h&&k.thru!==1&&!(k.vx<0&&hitW(-1))){k.x=r.x0+h;k.vx=Math.abs(k.vx)*eb;k.om=-k.om*.6;}else if(k.x>r.x1-h&&k.thru!==-1&&!(k.vx>0&&hitW(1))){k.x=r.x1-h;k.vx=-Math.abs(k.vx)*eb;k.om=-k.om*.6;}
if(!k.whole&&k.y<r.y0+h&&k.vy<0&&k.thru!==2&&!hitW(0)){k.y=r.y0+h;k.vy=Math.abs(k.vy)*eb;}
if(k.whole){k.a+=norm(-k.a)*Math.min(1,dt*.012);k.ph+=ds*14;P={x:k.x,y:k.y,a:k.a};if(k.y>=r.y1){P.y=r.y1;pose=P;hitFloor(r);}}
else{k.W+=k.om*ds;k.rot=norm(k.W);P={x:k.x,y:k.y+Rs(),a:0};k.e=0;const r=SCR()[k.scr];if(k.y>=r.y1-Rs()&&k.thru!==2){k.y=r.y1-Rs();P.y=r.y1;pose=P;hitFloor(r);}}}
if(k.st!==st&&['wait','ball','crawl'].includes(k.st)&&st==='fall'){const o=pathPose();P={x:o.x,y:o.y,a:o.a};}
k.mv+=(mv-k.mv)*Math.min(1,dt*.006);k.fl+=(k.dir-k.fl)*Math.min(1,dt*.007);
if(from){const u=ease((T-from.t)/from.ms);if(u>=1)from=null;else P={x:mix(from.x,P.x,u),y:mix(from.y,P.y,u),a:from.a+norm(P.a-from.a)*u};}
pose=P;for(const s of shards){s.t+=ds;s.vy+=V.gv*.6*ds;s.x+=s.vx*ds;s.y+=s.vy*ds;s.a+=s.w*ds;const fy=SCR()[k.scr].y1-2;if(s.y>fy){s.y=fy;s.vy*=-.3;s.vx*=.6;s.w*=.5;}}shards=shards.filter(s=>s.t<4);}
// 往某个地方爬：沿着这块屏幕的边，走近的那一侧
const gapTo=(i,x,y,j)=>{const t=track(SCR()[i],1),a=t.near(pose.x,pose.y,solid(k.p).j).s,b=t.near(x,y,j).s;let g=b-a;if(g>t.total/2)g-=t.total;else if(g<-t.total/2)g+=t.total;return g;};
function goalDir(){const o=k.goal,j=solid(k.p).j,g=gapTo(o.i,o.x,o.y,o.j);if(!o.d)o.d=g>=0?1:-1;if(j===o.j&&Math.abs(alo(j,pose.x,pose.y)-alo(j,o.x,o.y))<2.5){k.goal=null;forceX=null;o.f();return;}k.dir=Math.abs(g)<150?(g>=0?1:-1):o.d;}
function down(x,y,b){mx=x;my=y;press={t:T,x,y,b:b||'L'};}
function up(){if(!press)return;const p=press,st=k.st;press=null;
if(st==='roll'){const i=wside();if(i===2)dropTop();else if(i===0)toFloor(k.v);else{const o=rollT().at(k.q);k.h=SCR()[k.scr].y1-Rs()-o.y;k.sg=i===1?-1:1;k.v=k.sg*Math.max(0,k.sg*k.v*.3);if(k.h<4)toFloor(0);else go('wall');}return;}
if(st==='carry'){k.scr=at(k.x,k.y);const f=V.th/100,l=hyp(mvx,mvy)*f,m=l>3200?3200/l:1;k.vx=mvx*f*m;k.vy=mvy*f*m;k.om=k.vx*.8;k.brk=0;k.pass=1;k.thru=0;go('fall',90);return;}
if(st==='held'){const r=SCR()[k.scr=at(mx,my)],m=edge(mx,my,r);if(m.d<=TH()&&(m.i>=0)){setPath(k.scr,m.i,mx,my);k.sv=-5;go(k.b>.5?'ball':'wait',230);}else{k.scr=at(k.x,k.y);k.vx=Math.max(-300,Math.min(300,mvx*.2));k.vy=0;k.a+=k.sw||0;k.sw=0;go('fall');}return;}
if(p.done)return;if(p.b==='R'){if(onMenu)onMenu();return;}
if(st==='crawl'||st==='wait'||(st==='emerge'&&k.g>=.995)){k.em=0;retract();}
else if(st==='shell'||st==='floor'||st==='settle'){if(st==='floor'){k.q=rollT().near(k.x,1e4,0).s;k.v=0;}if(wside()===2)dropTop();else if(st!=='settle')wake();}else if(st==='ball')k.t=0;}
const FR=['M-9 -7Q0 -13 10 -8L7 5L-6 8Z','M-8 -5L6 -8L9 4L-3 7Z','M-6 -7L7 -3L3 7L-8 3Z'];

const attached=()=>onPath();
function shot(){const P=pose,s=V.S,qx=1-k.sq*.6,qy=1+k.sq,flp=Math.abs(k.fl)<.06?.06*k.dir:k.fl,c=S0(mx-P.x,my-P.y,-P.a),l=hyp(...c)||1,m=Math.min(1,l/80);
const h=snailSvg({bd:onPath()?bender(flp):null,e:k.e,b:k.b,g:k.g,ph:k.ph,up:k.up/s,dr:k.dr,rot:k.e<.98&&k.g>=.995?(k.rot+(k.rotA||0))*Math.sign(flp):0,mv:k.mv,lx:c[0]/l*m*Math.sign(k.fl||1),ly:c[1]/l*m,wob:k.wob*.06*(k.e>.5?1:0),shake:k.st==='ball'&&k.t<2500?.8*sin(T/22):0});
return{S:s,x:P.x,y:P.y,tf:`translate(${n(P.x)} ${n(P.y)}) rotate(${n(P.a)}) scale(${n(s*flp*qx)} ${n(s*qy)})`,h,sh:shards.map(p=>`<path transform="translate(${n(p.x)} ${n(p.y)}) rotate(${n(p.a)}) scale(${n(p.s*s)})" d="${FR[p.k]}" fill="${p.k?SH:SL}" stroke="${SD}" stroke-width="2" stroke-linejoin="round" opacity="${n(cl((4-p.t)/1.2))}"/>`).join('')};}
function fallIn(i){const r=scr[i];press=null;shards=[];from=null;Object.assign(k,{st:'crawl',t:0,scr:i,x:(r.x0+r.x1)/2,y:r.y0+60*V.S,vx:0,vy:0,a:0,sw:0,om:0,e:1,b:0,g:1,naked:false,up:0,dr:V.dr,rot:0,rotA:0,em:0,hitS:0,brk:0,pass:0,thru:0,whole:true,sq:0,sv:0,wob:0,wv:0});pose={x:k.x,y:k.y,a:0};k.st='fall';k.quick=true;}
return{
 k,V,takeShards(){const a=shards;shards=[];return a},get pose(){return pose;},force(f){forceX=f;},straight:()=>path.length>0&&!bender(1)&&segAt(k.p).ln==null,sideJ:()=>path.length?solid(k.p).j:0,dirTo:(i,j,x,y)=>gapTo(i,x,y,j),
 goTo(i,j,x,y,f){forceX='in';setPath(i,solid(k.p).j,pose.x,pose.y);k.goal={i,j,x,y,f};k.rest=0;},
 place(i,j,x,y,o){press=null;from=null;forceX=null;Object.assign(k,{st:'crawl',t:0,dir:o.dir,fl:o.dir,e:1,b:0,g:o.g,naked:o.naked,ph:o.ph||0,mv:0,rest:T+600,left:rnd(150,700),up:0,dr:0,sq:0,sv:0,wob:0,wv:0,sw:0,om:0,em:0,hitS:0,rot:0,rotA:0,whole:false,brk:0,goal:null,stay:0,cl:null});setPath(i,j,x,y);if(o.st==='ball'){k.st='ball';k.b=1;k.t=o.t*1000;}pose=pathPose();
  if(o.st==='shell'){k.st='shell';k.e=0;k.t=o.t*1000;k.scr=i;k.q=rollT().near(x,1e5,0).s;k.W=o.rot||0;pose=shellPose();}},
 step(dt){dt=Math.min(50,dt);const m=Math.max(1,Math.ceil(dt/8)),x0=mx,y0=my;for(let i=1;i<=m;i++){mx=x0+(cx-x0)*i/m;my=y0+(cy-y0)*i/m;step(dt/m);}if(k.quick&&k.st==='wait'){k.quick=false;k.t=(V.ws-1)*1000;}return shot();},
 cursor(x,y){cx=x;cy=y;},
 // 用上一帧真正画出来的（弯过的）身体来判断鼠标在不在蜗牛身上
 hit(){if(!pose||!seen)return false;const c=S0(cx-pose.x,cy-pose.y,-pose.a),f=Math.abs(k.fl)<.06?.06*k.dir:k.fl,m=4/V.S,x=c[0]/V.S/f,y=c[1]/V.S,o=seen;
  if(o.g>.3&&hyp(x-o.sh[0],y-o.sh[1])<R*o.g+3+m)return true;if(o.e<.3)return false;if(o.b>.5)return hyp(x,y+14)<22+m;
  return o.pts.some((p,i)=>hyp(x-p[0],y-p[1])<(i>=9&&i<=12?26:11)+m);},
 down(b){if(!press){mx=cx;my=cy;ox=mx;oy=my;down(cx,cy,b);}},up,cancel(){if(press){if(press.done)up();else press=null;}},
 get pressed(){return !!press;},get label(){return label;},get still(){return k.st==='shell'||k.st==='wait'||k.st==='ball'||(k.st==='crawl'&&(T<k.rest||paused));},
 screens(list){const id=scr[k.scr]&&scr[k.scr].id,same=JSON.stringify(list)===JSON.stringify(scr),j=path.length?solid(k.p).j:0;scr=list;if(same)return;const i=list.findIndex(s=>s.id===id);if(i<0){path=[];fallIn(Math.max(0,list.findIndex(s=>s.primary)));return;}k.scr=i;if(pose&&onPath())setPath(i,j,pose.x,pose.y);},
 fallIn,set(o){if(o.size)V.S=o.size;if(o.speed)V.sp=o.speed;if(o.paused!=null)paused=o.paused;if('onMenu'in o)onMenu=o.onMenu;},
 _:{k,V,cen:cenW,get path(){return path;},setPath,force(f){forceX=f;},get pose(){return pose;}},
};
function cenW(){const c=S0(0,-28*V.S,pose.a);return[pose.x+c[0],pose.y+c[1]];}

})();
;
