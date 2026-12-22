// ===================================================================== 7g. aim: the same effects in any direction on a slanted floor (game only)
// Forms are written on a side-view stage: x runs from the hero to the target, y is height. A cast with opts.angle keeps those
// numbers and only changes how the stage lands on the screen. A "mode" (AM) is one such landing, an affine map:
//   h/t  upright picture standing at the hero / at the target: never turns, only flips left and right
//   a    along the aim: x follows the ground, y opens to the side (shots, beams, cones, dashes)
//   r    a stiff picture turned to the aim around the target (cuts, thrusts, punches)
//   v    along the aim with y as true height (lobbed things, chains, cracks in the ground)
//   x    settled: the pieces inside a finished shape use it as it is
// The kit's own verbs (spike, prop, impact, seal ...) are wrapped below and pick the right mode by themselves,
// so the forms and the viewer page stay as they were. Without opts.angle AM is null and nothing here runs.
let CA=null,FT=true,EF=0,VM=null;                       // CA = the aimed cast being played, FT = drawing its near half
const ROT=/^(arrow|heavyarrow|bullet|shuriken|bigstar|kunai|knife|sword|katana|spear|axe|scythe|hammer|fang|claw|fist|leaf|feather|petal|crescent|roundshield|chain|swirl|star4|star|iai|gun|firefly)$/;
const gnd=x=>{const r=CA.rail;if(r){const u=max(0,x)/2,i=min(r.length-2,floor(u)),f=min(1.2,u-i);return[mix(r[i][0],r[i+1][0],f),mix(r[i][1],r[i+1][1],f)]}return[CA.ox+CA.co*x*CA.s,CA.oz+CA.si*x*CA.s]};
const scr=w=>G.toScreen(CA.W,w[0],w[1]);
const buck=x=>!FT?0:CA.up&&x>.3?2:1;                    // aiming up the screen: what lies ahead goes behind the hero (layer 'mid')
const mode=(k,o,ax,ay,bx,by,x0,y0,bk,w)=>({k,ox:o[0],oy:o[1],ax,ay,bx,by,x0,y0,bk,w});
const at_=(m,x,y)=>[m.ox+m.ax*(x-m.x0)+m.bx*(y-m.y0),m.oy+m.ay*(x-m.x0)+m.by*(y-m.y0)];
const Mup=(x,k='x')=>{const w=gnd(x);return mode(k,scr(w),CA.dir*CA.s,0,0,-CA.s,x,0,buck(x),w)};
const Mrg=(k,p,q,x,y,bk,w)=>mode(k,p,CA.al[0]*CA.s*q,CA.al[1]*CA.s*q,CA.pe[0]*CA.s*q,CA.pe[1]*CA.s*q,x,y,bk,w);
const Max=y=>{const w=gnd(0),f=scr(w),e=scr(gnd(1));return mode('a',[f[0],f[1]-y*CA.s],e[0]-f[0],e[1]-f[1],CA.pe[0]*CA.s,CA.pe[1]*CA.s,0,y,buck(1),w)};
const Mv=()=>{if(CA.rail){const m=mode('v',[0,0],0,0,0,0,0,0,buck(1),gnd(0));m.rail=1;return m}const w=gnd(0),f=scr(w),e=scr(gnd(1));return mode('v',f,e[0]-f[0],e[1]-f[1],0,-CA.s,0,0,buck(1),w)};
const pt_=(m,x,y)=>{if(m.rail){const f=scr(gnd(x));return[f[0],f[1]-y*CA.s]}return at_(m,x,y)};
const Mr=y=>{const x=TX(),w=gnd(x),f=scr(w);return Mrg('r',[f[0],f[1]-y*CA.s],CA.q,x,y,buck(1),w)};
const inM=(m,f)=>{const a=AM;AM=m;f();AM=a};
const D_K=()=>AM.k==='a'||AM.k==='r'||AM.k==='v';
const bb=(x,y,m=AM)=>mode('x',pt_(m,x,y),CA.dir*CA.s,0,0,-CA.s,x,y,D_K()||m!==AM?buck(x):AM.bk,gnd(x));
const rig=(x,y,m=AM)=>Mrg('x',pt_(m,x,y),1,x,y,buck(x),gnd(x));
const rigv=(x,y,a,m=AM)=>{const p=pt_(m,x,y),e=pt_(m,x+cos(a)*.05,y+sin(a)*.05);let u=e[0]-p[0],v=e[1]-p[1];const l=hypot(u,v)||1;u*=CA.s/l;v*=CA.s/l;const d=abs(u)<1e-3?CA.dir:sign(u);return mode('x',p,u,v,v*d,-u*d,x,y,buck(x),gnd(x))};
const X_=()=>AM.k==='x'?AM:Object.assign({},AM,{k:'x'});
const near=(a,b,e)=>abs(a-b)<e;

// where the weapon is, told in the numbers of the mode in use
function aimHand(m){const s=CA.s,V0=Mv();CA.hp0=CA.hp0||null;const L=CA.hpL,S={};for(const k of['hand','tip','muz','hd'])S[k]=pt_(V0,L[k][0],L[k][1]);
 if(CA.from){const o=typeof CA.from==='function'?CA.from():CA.from,b=scr(gnd(L.x)),T=[b[0]+o.x,b[1]+o.y*CA.ky-o.z],h0=[b[0]+CA.al[0]*.2*s,b[1]-1.25*s];S.tip=S.muz=T;S.hand=[mix(h0[0],T[0],.35),mix(h0[1],T[1],.35)]}
 const det=m.ax*m.by-m.ay*m.bx,inv_=p=>{const u=p[0]-m.ox,v=p[1]-m.oy;return[m.x0+(u*m.by-v*m.bx)/det,m.y0+(v*m.ax-u*m.ay)/det]};
 const H=Object.assign({},L);if(m.rail||abs(det)<1e-6){H.hand=L.hand;H.tip=L.tip;H.muz=L.muz;if(CA.from){const o=typeof CA.from==='function'?CA.from():CA.from;H.muz=H.tip=[max(0,(o.x*CA.co+o.y*CA.si)/s*2/max(.5,CA.r0)),o.z/s]}return H}
 for(const k in S)H[k]=inv_(S[k]);const dx=H.tip[0]-H.hand[0],dy=H.tip[1]-H.hand[1],l=hypot(dx,dy)||1;H.d=[dx/l,dy/l];H.len=l;return H}

// the mode a form is played in
function formMode(){const f=K.form,p=K.p;
 if(/slash|iai|thrust|fist/.test(f))return Mr(1.42);
 if(/spin|aura|guard|heal|orbit|counter/.test(f)||p.me&&f==='field'||f==='nova'&&!p.at)return Mup(SX(),'h');
 if(f==='summon'){const b=K.c+.62,x0=SX()+(p.x0==null?1.9:p.x0);let w=0;if(p.atk==='lunge'){const q=inv(b-.04,b+.12,t),q2=inv(b+.12,b+.4,t);w=q>0?(q<1?iC(q)*.4+q*.6:1-io(q2)):0}return Mup(mix(x0,TX()-.55,w),'h')}
 if(f==='shoot')return p.arc?Mv():Max(1.45);
 if(f==='chain'||f==='line')return Mv();
 if(f==='wall')return p.threads?Max(1.55):Mup(TX(),'t');
 if(f==='beam')return p.sky?Mup(TX(),'t'):Max(1.5);
 if(f==='roar')return Max(1.7);
 if(/return|cone|hook|dash|blink/.test(f))return Max(1.45);
 if(f==='sig'){const e=K.el;if(e===FIRE)return Mr(1.42);if(e===LIGHT)return Mup(SX(),'h');if(e===ICE&&t<K.h){const m=Max(1.5);AM=m;hp=aimHand(m);const q=SK[ICE].at(t);return Object.assign(rig(q[0],q[1]),{k:'x',a:m})}if(e===POISON&&t<K.h)return Mv();if(e===BOLT&&t<K.h&&FT)return Mup(SX(),'h')}
 return Mup(TX(),'t')}
const setMode=()=>{AM=null;AM=formMode();hp=aimHand(AM.a||AM)};

// ---- the wrapped verbs
const o_={spike,prop,impact,burst,shock,decal,seal,erupt,vring,cut,blade,swing,puff,trail,strip,fan,gather,spray,emit,crystal};
const flow=el=>el===K.p.life&&(K.form==='slash'||K.form==='summon'||K.form==='field'&&!K.p.me||K.form==='nova'&&K.p.at);
spike=(el,x,y,a,h,w,er,sd,bend)=>{const go=(m,y1=y,a1=a)=>inM(m,()=>o_.spike(el,x,y1,a1,h,w,er,sd,bend));if(!AM||AM.k==='x')return o_.spike(el,x,y,a,h,w,er,sd,bend);
 if(flow(el)&&y>.5)return go(rigv(x,y,a,Mv()),y,0);const up=y<.5&&a>.45&&a<2.7;
 if(D_K()&&up&&K.form==='line'){const e=1-abs(CA.co),m=Mup(x);m.ox+=((sd%4<2?1:-1)*(.25+.4*H1(sd+2)))*e*CA.s;return go(m,y,PI/2+(a-PI/2)*(1-e*.8)+(sd%4<2?-.25:.25)*e)}
 if(D_K())return up?go(Mup(K.form==='roar'?SX():K.form==='blink'?bx(x):x)):go(rig(x,y));
 if(up&&EF)return go(X_(),(y+.02)*4.5);if(up&&K.form==='field')return go(X_(),y*3.6);go(X_())};
prop=(n,x,y,a,s,el,al,er,flip)=>{const go=(m,a1=a)=>inM(m,()=>o_.prop(n,x,y,a1,s,el,al,er,flip));if(!AM||AM.k==='x')return o_.prop(n,x,y,a,s,el,al,er,flip);const f=K.form,rot=ROT.test(n);
 if(D_K()){if(f==='line'){const m=bb(x,y),e=(1-abs(CA.co))*CA.s;m.ox+=(y>1?.62:-.62)*e;m.oy+=(y>1?.55:0)*e;return go(m)}if(f==='dash'&&n===K.p.pr)return n==='spear'&&near(a,0,.6)?go(rigv(x,y,a,Mv()),0):go(bb(x,y,Mv()));if(f==='roar'&&!near(x,TX(),.01))return go(bb(x,y+(CA.up?.5:0),Mv()));if(f==='blink')return go(Mup(bx(x)));if(AM.k!=='v'&&y>2.6&&f!=='wall')return go(Mup(x));if(f==='shoot'&&n===K.p.fly2&&y>2.6)return go(Mup(x));if(!rot)return go(bb(x,y));return AM.k==='v'&&!SPN[n]&&abs(a)<1.6?go(rigv(x,y,a),0):go(rig(x,y))}
 if((f==='guard'&&K.p.st==='egis'||f==='counter')&&x-SX()>.6)return go(bb(x,y,Mv()));
 if(f==='orbit'&&a===-.05)return go(rot?rigv(x,y,0,Mv()):bb(x,y,Mv()),0);
 if(f==='aura'&&K.p.st==='foe'&&abs(x-TX())<abs(x-SX())-.01)return go(Mup(TX()));
 if(f==='trap'&&n===K.p.pr||f==='leap'&&t<K.h)return go(bb(x,y,Mv()));
 if(AM.k==='t'&&near(x,SX()+.2,.02))return go(Mup(SX()));go(X_())};
// the threads of a wall hit many times, each a little higher; on the floor "higher" is sideways, so keep it inside the fan
const fold=y=>AM&&K.form==='wall'&&D_K()?.6+(y-.6)%1.9:y;
impact=(el,x,y,r,k,sd,front)=>{if(k<0||k>=1)return;y=fold(y);const go=m=>inM(m,()=>o_.impact(el,x,y,r,k,sd,front));if(!AM||AM.k==='x')return o_.impact(el,x,y,r,k,sd,front);go(D_K()?bb(x,y):AM.k==='h'?bb(x,y,Mv()):X_())};
burst=(s,x,y,r,k,n,sq,sd)=>{if(k>=1)return;AM&&D_K()?inM(bb(x,y),()=>o_.burst(s,x,y,r,k,n,sq,sd)):o_.burst(s,x,y,r,k,n,sq,sd)};
shock=(s,x,y,r,w,flat,k)=>{if(k>=1||r<=0)return;if(!AM)return o_.shock(s,x,y,r,w,flat,k);if(flat<1)return inM(D_K()?Mup(x):X_(),()=>o_.shock(s,x,y,r,w,CA.ky,k));D_K()?inM(bb(x,y),()=>o_.shock(s,x,y,r,w,flat,k)):o_.shock(s,x,y,r,w,flat,k)};
decal=(el,x,r,k,f,sd)=>{if(k<=0||f>=1)return;if(!AM)return o_.decal(el,x,r,k,f,sd);const m=Object.assign({},D_K()?Mup(x):X_());m.by*=CA.ky/.19;inM(m,()=>o_.decal(el,x,r,k,f,sd))};
seal=(el,x,y,r,k,er,o)=>{if(!AM)return o_.seal(el,x,y,r,k,er,o);inM(D_K()?Mup(x):X_(),()=>o_.seal(el,x,y,r,k,er,Object.assign({fy:CA.ky},o)))};
erupt=(el,x,r,k,f,front,o)=>{if(k<=0||f>=1)return;if(!AM)return o_.erupt(el,x,r,k,f,front,o);const e=EF;EF=1;inM(Object.assign({},D_K()?Mup(x):AM,{k:'t'}),()=>o_.erupt(el,x,r,k,f,front,o));EF=e};
vring=(el,x,y,r,k,w)=>{if(k<=0||k>=1)return;const go=m=>inM(m,()=>o_.vring(el,x,y,r,k,w));if(!AM||AM.k==='x')return o_.vring(el,x,y,r,k,w);if(K.form==='blink')return go(Mup(bx(x)));if(D_K())return go(rig(x,y));
 if(/guard|counter/.test(K.form)&&x-SX()>.6)return go(rig(x,y,Mv()));if(K.form==='aura'&&near(x,TX(),.01)&&TX()-SX()>.1)return go(Mup(TX()));go(X_())};
cut=(...a)=>{const d=fold(a[2])-a[2];a[2]+=d;a[4]+=d;AM&&/orbit|blink/.test(K.form)?inM(Mr(1.42),()=>o_.cut(...a)):o_.cut(...a)};
blade=(el,at,w,f,sd,o)=>{if(AM&&K.form==='shoot'&&D_K()){const c=at(.5,0);return inM(rig(c[0],c[1]),()=>o_.blade(el,at,w,f,sd,o))}o_.blade(el,at,w,f,sd,o)};
// a level sweep is a circle on the floor, lifted to the waist
const Mfl=o=>{const w=gnd(o.x),f=scr(w),e=scr(gnd(o.x+1)),q=CA.s/(o.sq||1);return mode('v',[f[0],f[1]-o.y*CA.s],e[0]-f[0],e[1]-f[1],CA.dir*CA.si*q,-CA.dir*CA.co*CA.ky*q,o.x,o.y,buck(1),w)};
swing=(el,o,t)=>{if(AM&&AM.k==='r'&&(o.sq||1)<.5)return inM(Mfl(o),()=>o_.swing(el,o,t));if(AM&&K.form==='counter'){const p=pt_(Mv(),o.x,o.y);return inM(Mrg('x',p,CA.q,o.x,o.y,buck(1),gnd(0)),()=>o_.swing(el,o,t))}o_.swing(el,o,t)};
puff=(el,x,y,r,er,sd,dark)=>{if(!AM||AM.k==='x')return o_.puff(el,x,y,r,er,sd,dark);inM(K.form==='blink'?Mup(bx(x)):D_K()?Mup(TX()):X_(),()=>o_.puff(el,x,y,r,er,sd,dark))};
trail=(el,p,w,er)=>{const f=K.form;if(AM&&AM.k!=='x'&&(f==='curse'||f==='leap'||f==='summon'||f==='orbit'&&p.length!==8))return inM(Mv(),()=>o_.trail(el,p,w,er));o_.trail(el,p,w,er)};
// along true heights a ribbon keeps its width on the screen: bend the spine first, then give it a body
strip=(p,sk,cl_)=>{if(AM&&AM.k==='v'){const m=AM,s=CA.s,q=p.map(a=>{const b=pt_(m,a[0],a[1]);return a.length>3?[b[0],b[1],a[2]*s,a[3]]:[b[0],b[1],a[2]*s]});return inM(mode('x',[0,0],1,0,0,1,0,0,m.bk,m.w),()=>o_.strip(q,-(sk||0),cl_))}
 if(AM&&AM.k==='a'&&K.form==='hook'&&p.length===12)return inM(Mup(TX()),()=>o_.strip(p,sk,cl_));o_.strip(p,sk,cl_)};
fan=(x,y,p)=>AM&&AM.k==='v'?inM(bb(x,y),()=>o_.fan(x,y,p)):o_.fan(x,y,p);
crystal=(s,x,y,a,L,w,g,al,er)=>AM&&K.sig&&t>=K.h&&near(x,dum.x-1.85,.001)?inM(Mr(1.5),()=>o_.crystal(s,x,y,a,L,w,g,al,er)):o_.crystal(s,x,y,a,L,w,g,al,er);
gather=(el,t,front,sz)=>{if(!AM)return o_.gather(el,t,front,sz);if(!front||t>K.c+.02||t<0)return;const h=hp,m=Mup(SX());if(CA.up)m.bk=2;hp=aimHand(m);inM(m,()=>o_.gather(el,t,front,sz));hp=h};
// the two places a blink touches
const bx=x=>{const a=hero.from,b=K.p.to?a+K.p.to:TX()+(K.p.soft?0:1.55);const o=K.p.soft||K.p.to||K.p.veil?[a,b]:[a,b,TX()];return o.reduce((m,q)=>abs(x-q)<abs(x-m)?q:m)};
spray=(el,x,y,...r)=>{if(AM&&AM.k==='h'&&x-SX()>.6&&!(K.form==='summon'&&!near(x,TX(),.2)))return inM(Mv(),()=>o_.spray(el,x,y,...r));if(AM&&D_K()&&K.form==='blink')return inM(Mup(bx(x),'t'),()=>o_.spray(el,x,y,...r));o_.spray(el,x,y,...r)};
emit=(k,s,x,y,vx,vy,size,life,o)=>{const p=o_.emit(k,s,x,y,vx,vy,size,life,o);if(!p)return p;p.am=null;if(!AM)return p;const m=K.form==='leap'&&t<K.h?Mv():AM.a||AM,s0=CA.s;if(m.k==='h'||m.k==='t'||m.k==='x'){p.am={c:CA,w:m.w,d:[0,0],x0:m.x0,s:s0,dir:CA.dir,bk:m.k==='h'?1:m.bk};return p}
 const P=pt_(m,x,y),w=gnd(x),f=scr(w),h=m.k==='v'?max(.05,y):max(.05,m.y0-(y-m.y0)*m.by/s0);p.am={c:CA,w,d:[P[0]-f[0],P[1]-f[1]+h*s0],x0:x,s:s0,dir:CA.dir,bk:m.bk};p.y=h;
 const a=CA.al,e=m.k==='v'?[0,-1]:CA.pe;p.vx=CA.dir*(a[0]*vx+e[0]*vy);p.vy=-(a[1]*vx+e[1]*vy);return p};
const partMode=p=>{const m=p.am,f=G.toScreen(m.c.W,m.w[0],m.w[1]);return mode('x',[f[0]+m.d[0],f[1]+m.d[1]],m.dir*m.s,0,0,-m.s,m.x0,0,m.bk,m.w)};
// direction of a cast on the ground, and what follows from it
function aimAt(c,a){const A=c.aim;A.a=a;A.co=cos(a);A.si=sin(a);const u=A.co,v=A.si*A.ky,l=hypot(u,v)||1;A.al=[u/l,v/l];if(abs(A.co)>.02)A.dir=A.co<0?-1:1;A.pe=[A.dir*A.al[1],-A.dir*A.al[0]];A.q=mix(l,1,.7);A.up=A.si<-.2;c.fr.dir=A.dir}
