// ===================================================================== 8. one clock for all: charge, release, hit-stop, fade
const PS={swing:[{lean:-.24,hx:-.30,hy:2.0,wa:2.72,cr:.16},{lean:.36,hx:.86,hy:1.02,wa:-.62,cr:.22},{lean:.10,hx:.35,hy:1.98,wa:1.2,cr:.14}],draw:[{lean:.30,hx:-.18,hy:1.12,wa:3.35,cr:.34},{lean:.42,hx:.98,hy:1.55,wa:.35,cr:.30},{lean:.3,hx:.7,hy:1.0,wa:-.5,cr:.3}],
 thrust:[{lean:-.16,hx:-.22,hy:1.42,wa:.06,cr:.2},{lean:.38,hx:1.02,hy:1.42,wa:.0,cr:.26},{lean:.14,hx:.15,hy:1.44,wa:.03,cr:.22}],punch:[{lean:-.2,hx:-.25,hy:1.45,wa:.5,cr:.2},{lean:.36,hx:1.0,hy:1.5,wa:.1,cr:.22},{lean:.2,hx:.45,hy:1.55,wa:.3,cr:.2}],
 spin:[{lean:-.2,hx:-.35,hy:1.3,wa:2.9,cr:.22},{lean:.08,hx:.85,hy:1.3,wa:.0,cr:.24},{lean:.05,hx:.85,hy:1.35,wa:.05,cr:.24}],shoot:[{lean:-.08,hx:.62,hy:1.62,wa:.0,cr:.1},{lean:-.16,hx:.58,hy:1.70,wa:.10,cr:.1},{lean:-.02,hx:.66,hy:1.62,wa:.0,cr:.1}],
 throw:[{lean:-.28,hx:-.35,hy:1.85,wa:2.3,cr:.16},{lean:.34,hx:.98,hy:1.45,wa:-.2,cr:.2},{lean:.1,hx:.4,hy:1.7,wa:1,cr:.12}],sky:[{lean:-.14,hx:.32,hy:2.12,wa:1.4,cr:.08},{lean:.16,hx:.62,hy:1.75,wa:.75,cr:.2},{lean:.05,hx:.5,hy:1.95,wa:1.1,cr:.12}],
 burst:[{lean:.26,hx:.35,hy:1.02,wa:1.9,cr:.34},{lean:-.16,hx:.45,hy:1.95,wa:1.62,cr:.04},{lean:-.1,hx:.45,hy:1.85,wa:1.6,cr:.06}],slam:[{lean:-.24,hx:.05,hy:2.22,wa:2.1,cr:.0},{lean:.46,hx:.78,hy:.78,wa:-.85,cr:.42},{lean:.3,hx:.7,hy:.9,wa:-.7,cr:.3}],
 slam0:[{lean:-.22,hx:.05,hy:2.15,wa:1.9,cr:.05},{lean:.42,hx:.85,hy:.85,wa:-.72,cr:.34},{lean:.3,hx:.8,hy:.95,wa:-.5,cr:.28}],cast:[{lean:-.20,hx:-.05,hy:1.75,wa:1.7,cr:.14},{lean:.22,hx:.88,hy:1.62,wa:.32,cr:.14},{lean:.18,hx:.84,hy:1.6,wa:.3,cr:.12}],
 self:[{lean:.10,hx:.42,hy:1.12,wa:1.57,cr:.16},{lean:-.06,hx:.42,hy:1.80,wa:1.57,cr:0},{lean:-.05,hx:.42,hy:1.75,wa:1.57,cr:0}],guard:[{lean:-.12,hx:.2,hy:1.35,wa:1.3,cr:.12},{lean:.14,hx:.62,hy:1.5,wa:1.35,cr:.24},{lean:.14,hx:.62,hy:1.5,wa:1.35,cr:.24}],
 roar:[{lean:-.26,hx:.1,hy:1.3,wa:2.2,cr:.14},{lean:.30,hx:-.28,hy:1.25,wa:3.5,cr:.24},{lean:.26,hx:-.24,hy:1.25,wa:3.4,cr:.22}],dash:[{lean:-.05,hx:-.25,hy:1.15,wa:2.9,cr:.36},{lean:.55,hx:.95,hy:1.25,wa:.05,cr:.34},{lean:.5,hx:.9,hy:1.25,wa:.05,cr:.3}],
 stab:[{lean:.2,hx:.3,hy:1.2,wa:1.2,cr:.32},{lean:.36,hx:1.0,hy:1.5,wa:-.05,cr:.22},{lean:.36,hx:1.0,hy:1.5,wa:-.05,cr:.22}],parry:[{lean:-.06,hx:.55,hy:1.5,wa:1.75,cr:.2},{lean:.36,hx:.86,hy:1.1,wa:-.5,cr:.22},{lean:.3,hx:.8,hy:1.1,wa:-.4,cr:.2}]};
for(const k in PS)for(const o of PS[k])o.fl=0;
// turn a gem into a cast: its own timing first, then the form's, then the big-moment stretch
const T_BIG=['c','gap','wait'];
function cast(id){const G0=GEM[id],F0=FM[G0.form],k=Object.assign({c:.2,T:.6,stop:.05,shake:0,flash:0,gap:.1,wait:.05},F0.tm,G0.o,{id,el:G0.el,p:G0.p,w:G0.w,form:G0.form,fly:G0.o.fly||F0.fly||F0.tm.fly||.085,run:G0.o.run||F0.run||.13});for(const q of['gap','wait'])if(G0.o[q]==null&&F0[q]!=null)k[q]=F0[q];
 if(k.sig){const e=EL[k.el];Object.assign(k,{c:e.c,h:e.h,T:e.T,stop:e.stop,shake:e.shake,flash:e.flash,hs:[e.h],pose:null,melee:k.el===FIRE?2.35:0,quiet:k.el===LIGHT});k.fx=SK[k.el];return k}
 let n=typeof F0.hits==='function'?F0.hits(G0.p):1;if(Array.isArray(n))n=n.length;const lead=k.form==='shoot'?k.fly+.01:k.form==='chain'?k.gap:k.form==='drop'?k.fly+.03:k.form==='dash'?k.fly:k.form==='leap'?.12:k.form==='nova'?.05:k.form==='rain'?.13:k.form==='line'?.16:k.wait;
 if(k.big){const s=1.75;k.c*=s;k.stop=.13;k.shake=.36;k.flash=.24}
 const support=/aura|guard|heal|orbit|summon/.test(k.form);k.quiet=support&&!k.p.boom||!!k.p.soft;k.hs=Array.from({length:n},(_,i)=>k.c+lead+i*k.gap);if(k.form==='counter')k.hs=[k.c+.13];if(k.form==='field'||k.form==='wall')k.hs=k.hs.map(v=>v+.12);k.h=k.hs[n-1];k.T=k.big?max(2,k.h+.62):max(k.T,k.h+.30);if(k.boomAt!=null)k.boomAt=k.h+k.boomAt;else if(k.p.stick)k.boomAt=k.h;if(k.p.stick&&k.p.boom)k.T=max(k.T,k.boomAt+.4);return k}
const opt={loop:true,slow:false,calm:matchMedia('(prefers-reduced-motion: reduce)').matches};let gapT=0,seed=1,order=[],pullG=0,hcG=[0,0];
const fresh=(k)=>{K=k;K.fx=K.fx||FM[K.form].make(K.p,K)};
function play(id,keep){fresh(cast(id));cur=K.el;t=0;J={};freeze=0;playing=true;gapT=0;if(!keep)seed++;R=rngOf(seed*977+(+id||0)*31);for(const p of pool)p.on=false;hero.from=hero.x;hero.mir=0;hero.hide=false;hero.home=K.melee?dum.x-K.melee:-S;dum2.on=dum3.on=!!K.extra;dum2.x=mix(-S,dum.x,.40);dum3.x=mix(-S,dum.x,.70);if(K.p.st==='link')dum2.on=dum3.on=false;for(const d of[dum2,dum3])d.a=d.v=d.sq=d.sx=0;dum.ox=0;ui()}
function spring(d,dt,pull){d.v+=(-d.a*190-d.v*9)*dt;d.a=cl(d.a+d.v*dt,-.62,.62);d.sq*=exp(-dt*11);d.sx+=(-.34*pull-d.sx)*min(1,dt*14)}
function sim(dt){T0+=dt;amp*=exp(-dt*(K.big||K.el===DARK&&K.sig?6.5:15));flash=max(0,flash-dt*3.2);
 if(playing){if(freeze>0){freeze-=dt;dum.shk=.05*sin(T0*160);return}dum.shk=0;t+=dt;
  K.hs.forEach((h,i)=>{if(t>=h&&!J['H'+i]){J['H'+i]=1;const last=i===K.hs.length-1,area=K.quiet;if(last&&!area&&K.stop){t=h+.004;freeze=K.stop*(opt.calm?.5:1)}if(!area){if(last&&K.shake&&!opt.calm)amp=K.shake;if(last&&K.flash&&!opt.calm)flash=K.flash;if(K.form!=='chain'&&K.form!=='roar'){dum.v+=(K.form==='sig'?[7,8,-3,6,0,-15][K.el]:(last?7:3.6)*(hero.mir&&hero.x>dum.x?-1:1)*(i%2&&!last?-.7:1));dum.sq=last?.5:.25}else if(K.form==='roar')dum.v+=4}else if(K.form==='orbit'){dum.v+=3;dum.sq=.3}}});
  if(K.boomAt>K.h&&t>=K.boomAt&&!J.B){J.B=1;freeze=.05;if(!opt.calm)amp=K.shake;dum.v+=7;dum.sq=.6;R()&&spray(K.el,TX(),1.2,36,0,PI,4,15,.28,.36)}
  if(K.p.boom&&K.form==='curse'&&t>=K.T-.42&&!J.B){J.B=1;if(!opt.calm)amp=K.shake||.06;dum.v+=8;dum.sq=.6;spray(K.el,TX(),1.4,40,0,TAU,4,15,.3,.36)}
  K.fx.tick(t,dt);if(t>=K.T){playing=false;gapT=K.big?.7:.45}}
 else if(opt.loop){gapT-=dt;if(gapT<=0)next(1)}
 for(const p of pool)if(p.on)stepP(p,dt);
 const P0=POSE.idle,sg=K.sig,[A_,B_,C_]=sg?[...POS[K.el],POS[K.el][1]]:PS[K.pose]||PS.cast;let q;const hold=K.sig?mix(K.h,K.T,.35):K.quiet||/field|wall|cone|beam/.test(K.form)?K.T-.36:mix(K.h,K.T,.42),h0=K.hs[0];
 if(!playing)q=null;else if(t<K.c)q=mixPose(P0,A_,K.melee&&K.c<.2?oC(t/K.c):io(cl(t/(K.c*.75))));else if(t<h0)q=mixPose(A_,B_,oC(inv(K.c,h0,t)));else if(t<K.h){let i=0;while(K.hs[i+1]<=t)i++;const u=oC(inv(K.hs[i],K.hs[i+1],t));q=i%2?mixPose(C_,B_,u):mixPose(B_,C_,u)}else{const en=K.hs.length%2===0?C_:B_;q=mixPose(en,P0,io(inv(hold,K.T+.10,t)))}
 const br=sin(T0*2.2)*.02;if(q)for(const k in q)hero[k]=q[k];else for(const k in P0)hero[k]+=(P0[k]-hero[k])*min(1,dt*9);hero.hy+=br*(q?0:.4);
 hero.hide=false;hero.mir=0;if(playing){hero.x=t<K.c?mix(hero.from,hero.home,oC(min(1,t/(K.c*.9)))):hero.home;if(K.fx.mv){const m=K.fx.mv(t);for(const k in m)hero[k]=m[k]}if(K.p.back&&K.form==='shoot'&&K.p.gun)hero.x=hero.home-1.15*oC(inv(K.h-.05,K.h+.2,t))+1.15*io(inv(K.T-.22,K.T,t));if(K.spin&&!K.nospin&&t>K.c&&t<K.h)hero.mir=floor((t-K.c)/.055)%2;if(K.vanish===1&&t>K.c&&t<K.h+.02)hero.hide=true}else if(hero.x>dum.x-1&&gapT>0){hero.x=-S}
 const dk=sg&&K.el===DARK;let pull=0;if(playing&&dk&&t<K.h)pull=pow(inv(.15,K.c,t),1.6);
 spring(dum,dt,pull);if(pull)dum.a+=(-.10*pull+.035*sin(T0*47)*pull)*min(1,dt*14);dum.ox=playing&&K.fx.dx?K.fx.dx(t):0;for(const d of[dum2,dum3])spring(d,dt,0);if(playing&&K.jolt&&t>K.h&&t<K.T-.35)dum.a+=.02*sin(T0*41);
 const hc=SK[DARK].c(),ex=playing&&dk&&t>=K.h&&t<K.h+.22;let w=[hc[0],hc[1],pull*46];if(ex)w=[hc[0],hc[1],-95];if(playing&&K.quiet&&t>K.c)w=[hero.x-.8,6,13*(1-inv(K.c,K.T,t))];if(playing&&/nova|leap|roar/.test(K.form)&&t>K.h&&t<K.h+.2)w=[TX()-(K.p.at?0:S*2),1,-40];stepCloth(min(dt,1/50),1,w);pullG=ex?-1.2:pull*1.15;hcG=hc;
 const bigd=K.big||dk;dimT=!playing||K.quiet&&!bigd||K.shake===0&&!bigd?(playing&&K.T>.6&&!K.melee?.88:1):bigd?(t<K.h?mix(1,.30,io(inv(0,K.c*.6,t))):mix(.30,1,io(inv(K.T-.5,K.T,t)))):t>=K.c?mix(.72,1,inv(K.h,K.T,t)):mix(1,.80,inv(0,K.c,t));dim+=(dimT-dim)*min(1,dt*22)}

// ===================================================================== 9. frame
const noWarp=/aura|guard|heal|orbit|summon|slash|thrust|fist|curse|field|wall|spin/;
function build(){vn=0;heroPts();const s=K.fx,on=playing&&t>0,a0=vn;drawGrass(hcG[0],hcG[1],pullG);const x=dum.x;dum.x+=(dum.shk||0)+(dum.ox||0);drawDummy();dum.x=x;for(const d of[dum2,dum3])if(d.on)drawDummyAt(d,.72);const hm0=vn;if(!hero.hide){if(hero.mir)MX={x:hero.x};drawHero();MX=null}const a1=vn;void hm0;
 if(on)s.draw(t,false);CL=null;for(const p of pool)if(p.on&&p.back)drawP(p);const a2=vn;if(on)s.draw(t,true);CL=null;for(const p of pool)if(p.on&&!p.back)drawP(p);
 if(on&&!hero.hide){const e=EL[K.el],k=min(1,t/(K.c*.6))*(1-inv(K.T-.12,K.T,t)),h=hp.hd;if(k>0){if(hero.mir)MX={x:hero.x};pen(e.M,e.E,.5,.8,k);line(h[0]+.06,h[1]-.02,h[0]+.21,h[1]-.055,0,0,.026);MX=null}}
 lights=[];shocks=[];hole=[0,0,1,0];if(on){s.lit(t);const a=t-K.h;if(K.sig&&K.el===DARK){const c=s.c();if(a<0)hole=[c[0],c[1],1,s.size(t)*(.45+.75*inv(.2,K.c,t))];else warp(c[0],c[1],7.5*oE(inv(0,.45,a)),.42*(1-inv(0,.4,a)))}else if(a>0&&!noWarp.test(K.form)&&!(K.sig&&(K.el===LIGHT||K.el===FIRE)))warp(K.form==='nova'&&!K.p.at||K.form==='roar'?hero.x:dum.x,1.2,(K.big?6.5:3.8)*oE(inv(0,.3,a)),(K.big?.3:.12)*(1-inv(0,.26,a)))}
 return[a0,a1,a2,vn]}
