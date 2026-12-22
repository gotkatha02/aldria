// ===================================================================== game runtime: many casts at once, drawn over the fight
// Each cast keeps its own clock and its own little stage: the hero stands at local x = 0, the target at dum.x, 1 unit = FR.s pixels.
const UN=56,VV={w:1280,h:720},casts=[],MAXC=9;let Wcur=null,lvl=1,avgD=0,W2=0,ox0=0;
function frame(c,W){const [hx,hy]=G.toScreen(W,c.ox,c.oz),[tx,ty]=G.toScreen(W,c.tx,c.tz),f=c.fr;f.sx=hx;f.sy=hy;f.dy=ty-hy;f.dx=c.dx;f.flat=c.flat!=null?c.flat:c.dx<2.7?1:null;return f}
function enter(c,W){FR=frame(c,W);K=c.K;t=c.t;J=c.J;cur=K.el;hero=c.hero;dum=c.dum;dum2=c.d2;dum3=c.d3;hp=c.hp||{};playing=true;const top=FR.sy/FR.s;V.h=top+2;V.cy=top/2-1;V.w=VV.w/FR.s;V.cx=0}
function leave(c){c.t=t;c.hp=hp}
function posture(){const sg=K.sig,[A_,B_,C_]=sg?[...POS[K.el],POS[K.el][1]]:PS[K.pose]||PS.cast,P0=POSE.idle,h0=K.hs[0];let q;if(t<K.c)q=mixPose(P0,A_,io(cl(t/(K.c*.75))));else if(t<h0)q=mixPose(A_,B_,oC(inv(K.c,h0,t)));else q=mixPose(B_,P0,io(inv(mix(K.h,K.T,.42),K.T+.1,t)));
 Object.assign(hero,q);hero.x=0;hero.from=0;if(K.fx.mv){const m=K.fx.mv(t);if(m.x!=null)hero.x=m.x;if(m.fl!=null)hero.fl=m.fl}heroPts()}
// effects that stand on the ground around the target; their near half is see-through so monsters stay readable
const AREA=/nova|field|wall|rain|drop|curse|trap|bolts|leap/,VEIL={field:.5,wall:.55,nova:.72,rain:.75,drop:.78,leap:.75,trap:.72,cone:.75};
const FOLLOW=/aura|guard|heal|orbit|spin|summon|roar/;
G.Vfx={ok:true,gems:GEM,
 // o: { x, z, tx, tz, target, main, lead (s until the damage), travel (s a shot needs), iv, dur (s a field lasts), r (px), pts, self, scale }
 cast(W,gem,o){const id=(gem.id||'').slice(-3),spec=GEM[id];if(!spec)return null;if(W!==Wcur)G.Vfx.clear(W);
  const k=cast(id);k.p=Object.assign({},k.p);let s=UN*(o.scale||(o.main?.86:1));if(k.form==='nova')k.p.at=o.self?0:1;if(k.form==='field')k.p.me=0;
  if(o.r){const own=(k.p.r||(k.form==='sig'?2.3:2.1))*1.12;s*=cl(o.r/(own*s),.8,1.65)}
  if(o.travel&&k.form==='shoot'){const d=o.travel-k.fly;k.fly=o.travel;k.hs=k.hs.map(v=>v+d);k.h+=d;k.T+=d;if(k.boomAt!=null)k.boomAt+=d}
  if(o.dur&&/field|wall/.test(k.form)){const n=max(k.hs.length,min(12,floor(o.dur/.5))),g0=o.dur/n;k.hs=Array.from({length:n},(_,i)=>k.hs[0]+i*g0);k.h=k.hs[n-1];k.T=k.h+.5}
  const lead=(o.lead||0)+(o.travel||0),dir=(o.tx-o.x)<0?-1:1,c={W,K:k,J:{},main:!!o.main,ox:o.x,oz:o.z,tx:o.tx,tz:o.tz,target:o.target,s,follow:FOLLOW.test(k.form),
   hero:{x:0,lean:0,hx:.4,hy:1.3,wa:1.35,cr:0,fl:0,home:0,from:0},dum:{x:3,ox:0},d2:{x:1,on:1},d3:{x:2,on:1},hp:null,rate:1,
   fr:{s,dir,sx:0,sy:0,dx:3,dy:0},flat:FOLLOW.test(k.form)||(k.form==='nova'&&o.self)?0:AREA.test(k.form)?1:null,mn:AREA.test(k.form)?.2:1.35};
  c.t=max(0,k.hs[0]-lead);if(o.main&&o.iv)c.rate=max(1,(k.T-c.t)/(o.iv*1.9));c.dx=max(c.mn,abs(o.tx-o.x)/s);c.dum.x=c.dx;
  if(o.pts&&o.pts.length){const X=o.pts.map(p=>(p[0]-o.x)*dir/s);c.d2.x=X[0];c.d3.x=X[min(1,X.length-1)];c.dum.x=c.dx=X[min(2,X.length-1)];if(abs(c.dx)<.4)c.dx=.4}
  K=k;J=c.J;hero=c.hero;dum=c.dum;k.fx=k.sig?SK[k.el]:FM[k.form].make(k.p,k);casts.push(c);while(casts.length>MAXC){let i=casts.findIndex(q=>q.main);casts.splice(i<0?0:i,1)}return c},
 clear(W){casts.length=0;for(const p of pool)p.on=false;Wcur=W},
 step(W,dt){if(W!==Wcur)G.Vfx.clear(W);T0+=dt;const p=W.player;for(let i=casts.length-1;i>=0;i--){const c=casts[i];
   if(p&&(c.follow||c.t<c.K.hs[0]-.02)&&!c.fixed){const m=p.x-c.ox;c.ox=p.x;c.oz=p.z;if(c.follow)c.tx+=m*0}
   if(c.target&&!c.target.dead&&c.t<(/field|wall/.test(c.K.form)?c.K.hs[0]:c.K.h)){c.tx=c.target.x;c.tz=c.target.z;c.dx=max(c.mn,(c.tx-c.ox)*c.fr.dir/c.s);if(c.K.form!=='chain')c.dum.x+=(c.dx-c.dum.x)*min(1,dt*18)}
   enter(c,W);const n=max(1,ceil(dt*c.rate/.02));for(let j=0;j<n;j++){t+=dt*c.rate/n;posture();if(K.fx.dx)dum.ox=0;K.fx.tick(t,dt*c.rate/n)}if(K.p.boom&&K.form==='curse'&&t>=K.T-.42&&!J.B){J.B=1;spray(K.el,TX(),1.4,24,0,TAU,4,15,.3,.36)}leave(c);if(t>=K.T)casts.splice(i,1)}
  for(const q of pool)if(q.on)stepP(q,dt)},
 busy:()=>casts.length>0||pool.some(p=>p.on),
 // layer 0 goes under the fighters, 1 over them
 draw(ctx,W,layer){if(W!==Wcur||!gl||gl.isContextLost())return;if(!layer){const now=performance.now();if(W2){avgD+=((now-W2)-avgD)*.04;if(avgD>24&&lvl>0&&casts.length){lvl--;avgD=14;fit()}}W2=now}if(!layer&&VV.h!==G.VIEW.h){VV.h=G.VIEW.h;fit()}if(!G.Vfx.busy()&&!W.helpers.length)return;vn=0;
  for(const c of casts){enter(c,W);posture();if(!layer){lights=[];K.fx.lit(t);for(const l of lights){const e=EL[EL.findIndex(q=>q.L===l[4])];if(l[1]>4.6)continue;for(const[q,a]of[[1.25,.10],[.72,.13]]){FR.flat=c.flat!=null?c.flat:l[0]>c.dx*.5?1:0;pen(e.M,e.M,0,2,min(.3,a*l[3]));fan(l[0],0,ell(l[0],0,l[2]*q,l[2]*q*.42,26))}}}
   frame(c,W);GA=layer?(c.main?.85:1)*(K.p.pillar?.26:VEIL[K.form]||1):1;K.fx.draw(t,!!layer);CL=null;GA=1;leave(c)}
  if(layer)for(const h of W.helpers){const g=GEM[(h.gem.id||'').slice(-3)];if(!g)continue;const[x,y]=G.toScreen(W,h.x,h.z,h.y);FR={s:UN,dir:1,sx:x,sy:y,dx:1,dy:0};const f=W.player?W.player.face:1,n=g.p.pr==='clone'?'spirit':g.p.pr||g.p.op||'spirit',up=/sword|katana/.test(n)?-PI/2:0;for(let i=0;i<7;i++){const a=h.a*2.2+i/7*TAU;ink(g.el,.4,.74);line(cos(a)*.34,sin(a)*.34,cos(a)*.5,sin(a)*.5,0,0,.035)}prop(n,0,0,f<0&&!up?PI:up,.42,g.el,1,0,f<0&&!up?-1:1)}
  for(const p of pool)if(p.on&&(p.back?0:1)===layer&&p.fr){FR=p.fr;drawP(p)}FR=null;if(!vn)return;paint(layer);ctx.drawImage(cv,0,0,VV.w,VV.h)}};
function fit(){const q=[.42,.72][lvl];cv.width=round(VV.w*q);cv.height=round(VV.h*q);sizeT(tFx,cv.width,cv.height);let a=cv.width,b=cv.height;chain.forEach(c=>{a=max(2,a/2);b=max(2,b/2);sizeT(c,a,b,true)})}
function paint(layer){gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferSubData(gl.ARRAY_BUFFER,0,F.subarray(0,vn*ST));gl.bindVertexArray(vao);gl.enable(gl.BLEND);gl.clearColor(0,0,0,0);to(tFx);gl.clear(gl.COLOR_BUFFER_BIT);
 const v0=V;V={cx:VV.w/UN/2,cy:-VV.h/UN/2,w:VV.w/UN,h:VV.h/UN};flushTo(shape,0,vn,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);V=v0;gl.disable(gl.BLEND);
 let src=tFx;gl.useProgram(downP.p);chain.forEach((c,i)=>{to(c);useT(0,src,downP.u.t);gl.uniform2f(downP.u.s,1/src.w,1/src.h);gl.uniform1f(downP.u.k,i?0:1);quad();src=c});
 gl.useProgram(upP.p);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=chain.length-1;i>0;i--){to(chain[i-1]);useT(0,chain[i],upP.u.t);gl.uniform2f(upP.u.s,.5/chain[i].w,.5/chain[i].h);gl.uniform1f(upP.u.k,.62);quad()}gl.disable(gl.BLEND);
 to(null);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(outP.p);useT(0,tFx,outP.u.t);useT(1,chain[0],outP.u.g);gl.uniform1f(outP.u.k,layer?.62:.45);quad()}
const round=Math.round;
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();G.Vfx.ok=false;casts.length=0});
fit();
