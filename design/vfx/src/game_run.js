// ===================================================================== game runtime: many casts at once, drawn over the fight
// Each cast keeps its own clock and its own little stage: the hero stands at local x = 0, the target at dum.x, 1 unit = FR.s pixels.
const UN=56,VV={w:1280,h:720},casts=[],MAXC=9;let Wcur=null,lvl=2,avgD=0,W2=0,ox0=0;
function frame(c,W){if(c.aim){const a=c.aim,[x,y]=G.toScreen(W,c.ox,c.oz);a.W=W;a.ox=c.ox;a.oz=c.oz;c.fr.sx=x;c.fr.sy=y;c.fr.dx=c.dx;c.fr.dy=0;return c.fr}const [hx,hy]=G.toScreen(W,c.ox,c.oz),[tx,ty]=G.toScreen(W,c.tx,c.tz),f=c.fr;f.sx=hx;f.sy=hy;f.dy=ty-hy;f.dx=c.dx;f.flat=c.flat!=null?c.flat:c.dx<2.7?1:null;return f}
function enter(c,W){FR=frame(c,W);K=c.K;t=c.t;J=c.J;cur=K.el;hero=c.hero;dum=c.dum;dum2=c.d2;dum3=c.d3;hp=c.hp||{};playing=true;const top=FR.sy/FR.s;V.h=top+2;V.cy=top/2-1;V.w=VV.w/FR.s;V.cx=0;AM=null;CA=c.aim||null}
function leave(c){c.t=t;if(!c.aim)c.hp=hp;AM=null;CA=null}
function posture(){const sg=K.sig,[A_,B_,C_]=sg?[...POS[K.el],POS[K.el][1]]:PS[K.pose]||PS.cast,P0=POSE.idle,h0=K.hs[0];let q;if(t<K.c)q=mixPose(P0,A_,io(cl(t/(K.c*.75))));else if(t<h0)q=mixPose(A_,B_,oC(inv(K.c,h0,t)));else q=mixPose(B_,P0,io(inv(mix(K.h,K.T,.42),K.T+.1,t)));
 Object.assign(hero,q);hero.x=0;hero.from=0;if(K.fx.mv){const m=K.fx.mv(t);if(m.x!=null)hero.x=m.x;if(m.fl!=null)hero.fl=m.fl}heroPts();if(CA){CA.hpL=hp;setMode()}}
// effects that stand on the ground around the target; their near half is see-through so monsters stay readable
const AREA=/nova|field|wall|rain|drop|curse|trap|bolts|leap/,VEIL={field:.5,wall:.55,nova:.72,rain:.75,drop:.78,leap:.75,trap:.72,cone:.75};
const FOLLOW=/aura|guard|heal|orbit|spin|summon|roar/;
G.Vfx={ok:true,gems:GEM,
 // o: { x, z, tx, tz, target, main, lead (s until the damage), travel (s a shot needs), iv, dur (s a field lasts), r (px), pts, self, scale }
 cast(W,gem,o){o=Object.assign({},o);const aimed=o.angle!=null&&isFinite(o.angle);if(aimed&&o.tx==null){o.tx=o.x+cos(o.angle)*(o.range||200);o.tz=o.z+sin(o.angle)*(o.range||200)}const id=(gem.id||'').slice(-3),spec=GEM[id];if(!spec)return null;if(W!==Wcur)G.Vfx.clear(W);
  const k=cast(id);k.p=Object.assign({},k.p);let s=UN*(o.scale||(o.main?.86:1));if(k.form==='nova')k.p.at=o.self?0:1;if(k.form==='field')k.p.me=0;
  if(o.r){const own=(k.p.r||(k.form==='sig'?2.3:2.1))*1.12;s*=cl(o.r/(own*s),.8,1.65)}
  if(o.travel&&k.form==='shoot'){const d=o.travel-k.fly;k.fly=o.travel;k.hs=k.hs.map(v=>v+d);k.h+=d;k.T+=d;if(k.boomAt!=null)k.boomAt+=d}
  if(o.dur&&/field|wall/.test(k.form)){const n=max(k.hs.length,min(12,floor(o.dur/.5))),g0=o.dur/n;k.hs=Array.from({length:n},(_,i)=>k.hs[0]+i*g0);k.h=k.hs[n-1];k.T=k.h+.5}
  const lead=(o.lead||0)+(o.travel||0),dir=(o.tx-o.x)<0?-1:1,c={W,K:k,J:{},main:!!o.main,ox:o.x,oz:o.z,tx:o.tx,tz:o.tz,target:o.target,s,follow:FOLLOW.test(k.form),
   hero:{x:0,lean:0,hx:.4,hy:1.3,wa:1.35,cr:0,fl:0,home:0,from:0},dum:{x:3,ox:0},d2:{x:1,on:1},d3:{x:2,on:1},hp:null,rate:1,
   fr:{s,dir,sx:0,sy:0,dx:3,dy:0},flat:FOLLOW.test(k.form)||(k.form==='nova'&&o.self)?0:AREA.test(k.form)?1:null,mn:AREA.test(k.form)?.2:1.35};
  c.t=max(0,k.hs[0]-lead);if(o.main&&o.iv)c.rate=max(1,(k.T-c.t)/(o.iv*1.9));c.dx=max(c.mn,abs(o.tx-o.x)/s);c.dum.x=c.dx;
  if(o.pts&&o.pts.length){const X=o.pts.map(p=>(p[0]-o.x)*dir/s);c.d2.x=X[0];c.d3.x=X[min(1,X.length-1)];c.dum.x=c.dx=X[min(2,X.length-1)];if(abs(c.dx)<.4)c.dx=.4}
  if(aimed){const p0=G.toScreen(W,0,0),p1=G.toScreen(W,0,100),D=hypot(o.tx-o.x,o.tz-o.z);c.aim={W,s,ox:o.x,oz:o.z,ky:(p1[1]-p0[1])/100,dir:o.face<0?-1:1,from:o.from||null,rail:null,r0:1};aimAt(c,o.angle);c.dx=max(c.mn,D/s);c.dum.x=c.dx;c.d2.x=k.form==='aura'?1.6:c.dx+1.6;c.d3.x=c.dx-1.6;
   if(k.form==='chain'){const q=o.pts&&o.pts.length?o.pts:[[o.tx,o.tz]],e=i=>q[min(i,q.length-1)];c.aim.rail=[[o.x,o.z],e(0),e(1),e(2)];c.aim.r0=hypot(e(0)[0]-o.x,e(0)[1]-o.z)/s;c.d2.x=2;c.d3.x=4;c.dum.x=c.dx=6}}
  K=k;J=c.J;hero=c.hero;dum=c.dum;k.fx=k.sig?SK[k.el]:FM[k.form].make(k.p,k);casts.push(c);while(casts.length>MAXC){let i=casts.findIndex(q=>q.main);casts.splice(i<0?0:i,1)}return c},
 clear(W){casts.length=0;for(const p of pool)p.on=false;Wcur=W},
 step(W,dt){if(W!==Wcur)G.Vfx.clear(W);T0+=dt;const p=W.player;for(let i=casts.length-1;i>=0;i--){const c=casts[i];
   if(p&&(c.follow||c.t<c.K.hs[0]-.02)&&!c.fixed){const m=p.x-c.ox;c.ox=p.x;c.oz=p.z;if(c.follow)c.tx+=m*0}
   if(c.target&&!c.target.dead&&c.t<(/field|wall/.test(c.K.form)?c.K.hs[0]:c.K.h)){c.tx=c.target.x;c.tz=c.target.z;if(c.aim){const u=c.tx-c.ox,v=c.tz-c.oz;if(!c.aim.rail){if(hypot(u,v)>8)aimAt(c,atan2(v,u));c.dx=max(c.mn,hypot(u,v)/c.s)}}else c.dx=max(c.mn,(c.tx-c.ox)*c.fr.dir/c.s);if(c.K.form!=='chain')c.dum.x+=(c.dx-c.dum.x)*min(1,dt*18)}
   enter(c,W);const n=max(1,ceil(dt*c.rate/.02));for(let j=0;j<n;j++){t+=dt*c.rate/n;posture();if(K.fx.dx)dum.ox=0;K.fx.tick(t,dt*c.rate/n)}if(K.p.boom&&K.form==='curse'&&t>=K.T-.42&&!J.B){J.B=1;spray(K.el,TX(),1.4,24,0,TAU,4,15,.3,.36)}leave(c);if(t>=K.T)casts.splice(i,1)}
  for(const q of pool)if(q.on)stepP(q,dt)},
 // 2 full, 1 smaller, 0 smaller still and without glow; it steps down by itself under about 40 frames a second
 get detail(){return lvl},set detail(v){lvl=cl(v|0,0,2);avgD=14;fit()},stats:()=>({casts:casts.length,verts:vn,particles:pool.filter(p=>p.on).length}),
 busy:()=>casts.length>0||pool.some(p=>p.on),
 // layer 0 goes under the fighters, 1 over them. 'mid' goes right before the hero (set midLayer = true to use it):
 // aimed up the screen, an effect lies behind the hero but still over the foes there. Without midLayer it joins layer 0
 midLayer:false,
 draw(ctx,W,layer){if(W!==Wcur||!gl||gl.isContextLost())return;if(!layer){const now=performance.now();if(W2&&now-W2<250){avgD+=((now-W2)-avgD)*.04;if(avgD>24&&lvl>0&&casts.length){lvl--;avgD=14;fit()}}W2=now}if(!layer&&(VV.h!==G.VIEW.h||VV.w!==G.VIEW.w)){VV.h=G.VIEW.h;VV.w=G.VIEW.w;fit()}if(!G.Vfx.busy()&&!W.helpers.length)return;const mid=layer==='mid';if(mid&&(!G.Vfx.midLayer||!casts.some(c=>c.aim)&&!pool.some(p=>p.on&&p.am&&p.am.bk===2)))return;vn=0;
  const LT=[[1.25,.10],[.72,.13]];
  for(const c of casts){if(mid&&!(c.aim&&c.aim.up))continue;enter(c,W);posture();if(!layer){lights=[];K.fx.lit(t);const fm=AM;for(const l of lights){const e=EL[EL.findIndex(q=>q.L===l[4])];if(l[1]>4.6)continue;if(CA){WANT=0;const dk=/[arv]/.test(fm.k)||fm.a||K.form==='leap'&&t<K.h||fm.k==='h'&&l[0]-SX()>.6;AM=Object.assign({},dk?Mup(l[0]):fm,{k:'x',bk:0})}for(const[q,a]of LT){if(!CA)FR.flat=c.flat!=null?c.flat:l[0]>c.dx*.5?1:0;pen(e.M,e.M,0,2,min(.3,a*l[3]));fan(l[0],0,ell(l[0],0,l[2]*q,l[2]*q*(CA?CA.ky:.42),26))}}AM=fm}
   frame(c,W);const pass=(fr,want)=>{WANT=want;FT=fr;if(CA)setMode();GA=fr?(c.main?.85:1)*(K.p.pillar?.26:VEIL[K.form]||1):1;K.fx.draw(t,fr);CL=null;GA=1};
   if(CA){if(mid)pass(true,2);else{pass(!!layer,layer?1:0);if(!layer&&CA.up&&!G.Vfx.midLayer)pass(true,2)}FT=true;WANT=1}else pass(!!layer,1);leave(c)}
  if(layer===1)for(const h of W.helpers){if(h.bodies)continue;const g=GEM[(h.gem.id||'').slice(-3)];if(!g)continue;const[x,y]=G.toScreen(W,h.x,h.z,h.y);FR={s:UN,dir:1,sx:x,sy:y,dx:1,dy:0};const f=W.player?W.player.face:1,n=g.p.pr==='clone'?'spirit':g.p.pr||g.p.op||'spirit',up=/sword|katana/.test(n)?-PI/2:0;for(let i=0;i<7;i++){const a=h.a*2.2+i/7*TAU;ink(g.el,.4,.74);line(cos(a)*.34,sin(a)*.34,cos(a)*.5,sin(a)*.5,0,0,.035)}prop(n,0,0,f<0&&!up?PI:up,.42,g.el,1,0,f<0&&!up?-1:1)}
  const my=mid?2:layer;for(const p of pool)if(p.on&&p.fr){let b=p.back?0:p.am?p.am.bk||1:1;if(b===2&&!G.Vfx.midLayer)b=0;if(b!==my)continue;if(p.am){AM=partMode(p);WANT=AM.bk;drawP(p);AM=null;WANT=1}else{FR=p.fr;drawP(p)}}FR=null;if(!vn)return;paint(mid?1:layer);
  const x=BX[0],y=BX[1],w=BX[2]-x,h=BX[3]-y;if(w<1||h<1)return;const kx=VV.w/cv.width,ky=VV.h/cv.height;ctx.drawImage(cv,x,y,w,h,x*kx,y*ky,w*kx,h*ky)}};
function fit(){const q=[.36,.5,.72][lvl];cv.width=round(VV.w*q);cv.height=round(VV.h*q);sizeT(tFx,cv.width,cv.height);let a=cv.width,b=cv.height;chain.forEach(c=>{a=max(2,a/2);b=max(2,b/2);sizeT(c,a,b,true)})}
// only the part of the picture that holds something is blurred and copied: most casts cover a small piece of the screen
const BX=[0,0,0,0];function bounds(){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0,n=vn*ST;i<n;i+=ST){const x=F[i],y=F[i+1];if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>d)d=y}const kx=cv.width/VV.w*UN,ky=cv.height/VV.h*UN,m=46;BX[0]=max(0,floor(a*kx-m));BX[2]=min(cv.width,floor(c*kx+m)+1);BX[1]=max(0,floor(-d*ky-m));BX[3]=min(cv.height,floor(-b*ky+m)+1)}
const sci=o=>{const k=o.w/cv.width,q=o.h/cv.height,x=floor(BX[0]*k),y=floor((cv.height-BX[3])*q);gl.scissor(x,y,max(1,ceil((BX[2]-BX[0])*k)+1),max(1,ceil((BX[3]-BX[1])*q)+1))};
function paint(layer){bounds();if(BX[2]<=BX[0]||BX[3]<=BX[1])return;const on=()=>gl.enable(gl.SCISSOR_TEST),off=()=>gl.disable(gl.SCISSOR_TEST),wipe=o=>{off();to(o);gl.clear(gl.COLOR_BUFFER_BIT);sci(o||tFx);on()};
 gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferSubData(gl.ARRAY_BUFFER,0,F.subarray(0,vn*ST));gl.bindVertexArray(vao);gl.enable(gl.BLEND);gl.clearColor(0,0,0,0);wipe(tFx);
 const v0=V;V={cx:VV.w/UN/2,cy:-VV.h/UN/2,w:VV.w/UN,h:VV.h/UN};flushTo(shape,0,vn,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);V=v0;gl.disable(gl.BLEND);
 if(lvl){let src=tFx;gl.useProgram(downP.p);chain.forEach((c,i)=>{wipe(c);useT(0,src,downP.u.t);gl.uniform2f(downP.u.s,1/src.w,1/src.h);gl.uniform1f(downP.u.k,i?0:1);quad();src=c});
 gl.useProgram(upP.p);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=chain.length-1;i>0;i--){to(chain[i-1]);sci(chain[i-1]);useT(0,chain[i],upP.u.t);gl.uniform2f(upP.u.s,.5/chain[i].w,.5/chain[i].h);gl.uniform1f(upP.u.k,.62);quad()}gl.disable(gl.BLEND)}
 wipe(null);gl.useProgram(outP.p);useT(0,tFx,outP.u.t);useT(1,chain[0],outP.u.g);gl.uniform1f(outP.u.k,!lvl?0:layer?.62:.45);quad();off()}
const round=Math.round;
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();G.Vfx.ok=false;casts.length=0});
fit();
