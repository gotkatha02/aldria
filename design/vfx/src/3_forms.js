// ===================================================================== 7d. forms: how a skill moves. Each gem picks a form, an element, a thing and its own numbers
// K = the cast being played. K.hs = every hit; K.h = the last and strongest, the one that stops time
let K=null;const FM={};
const TX=()=>dum.x+(dum.ox||0),SX=()=>hero.x,H0=()=>[hp.hand[0]+hp.d[0]*.2,hp.hand[1]+hp.d[1]*.2];
const kf=(t,d=.3)=>inv(0,d,t),Kf=(t,a=.12)=>inv(K.h+a,K.T-.02,t);
const each=(t,fn)=>K.hs.forEach((h,i)=>fn(t-h,i,i===K.hs.length-1));
const onHits=(t,fn)=>each(t,(a,i,l)=>{if(a>=0)once('h'+i,()=>fn(i,l))});
const D_=(n,o)=>{FM[n]=o};
// light gathering on the weapon, or in the hand
function gather(el,t,front,sz=1){if(!front||t>K.c+.02||t<0)return;const k=io(inv(0,K.c,t)),{hand:h,d,tip}=hp,L=hp.len;P.sd=T0;
 if(L>.5){lite(el,.95);const e=EL[el];pen(el===DARK?VOID:e.M,el===DARK?e.M:e.E,.4,.72);strip([.25,.5,.75,1].map(u=>[mix(h[0],tip[0],u),mix(h[1],tip[1],u),(.03+.085*sin(PI*min(1,u+.05)))*k*sz]));for(let i=0;i<4;i++){const u=.5+i*.15;spike(el,mix(h[0],tip[0],u),mix(h[1],tip[1],u),PI/2+.5*sin(i*3+T0*9),(.22+.28*H1(i+floor(t*30)))*k*sz,.055*k*sz,0,i)}}
 else{for(let i=0;i<7;i++)spike(el,h[0],h[1],i/7*TAU+T0*3,(.3+.3*H1(i+floor(t*24)))*k*sz,.07*k*sz,0,i)}
 vring(el,tip[0],tip[1],.8*sz*(1.4-k),1-k*.86,.05)}
const gIn=(t,dt,r=1.3,n=110)=>{if(t<K.c)inflow(K.el,hp.tip[0],hp.tip[1],dt,n,r)};
const L_=(t,o={})=>{const el=K.el,k=inv(0,K.c,t),x=o.x==null?TX()-.3:o.x,f=1-io(Kf(t,.06));if(t<K.c)light(hp.tip[0],hp.tip[1],el,.7*k,1.5);let I=0;each(t,a=>{if(a>=0)I=max(I,1-a*2.2)});if(t>=K.hs[0])light(x,o.y||1.4,el,(o.I||1.35)*max(f*.8,I)*min(1,f*2.5),o.r||2.2)};

// ---- cuts
//        centre dx, y, a0, a1, r, w, sq, tilt
const SW={d:[-2.05,1.42,2.5,-.95,2.2,.42],u:[-2.05,1.5,-1.15,2.0,2.2,.40],h:[-2.0,1.45,2.9,-.7,2.45,.40,.34,.10],H:[-2.0,1.45,-2.9,.7,2.45,.40,.34,-.12],v:[-1.95,1.2,2.15,-1.2,2.55,.62],
 s:[-1.9,1.35,4.0,-1.0,2.35,.50,.8,.12],m:[-1.7,1.5,2.0,-1.75,2.3,.62],b:[-1.5,1.7,1.9,-1.5,1.7,.36],B:[-1.5,1.2,-1.7,1.5,1.7,.36],w:[-2.35,1.4,1.5,-1.35,2.5,.5]};
D_('slash',{tm:{c:.15,T:.46,stop:.05,shake:0,pose:'swing',melee:2.3},hits:p=>(p.sw||'d').length,gap:.105,make(p){const el=K.el,sw=p.sw||'d',z=p.z||1,y=()=>1.42;return{
 tick(t,dt){gIn(t,dt,1.1);onHits(t,(i,l)=>{spray(el,TX()-.2,y(),l?20:9,-1.1,1.0,4,l?16:10,l?.24:.16,l?.26:.18);if(p.heavy&&l)spray(EARTH,TX(),.1,8,.3,PI-.3,3,9,.22,.3)});if(t>K.c&&t<K.h)every('tr',dt,150,()=>{const a=rr(-.9,1.4);emit(KD[el][0],el,TX()-2+cos(a)*2.3,1.42+sin(a)*2.3,sin(a)*rr(1,5),rr(-1,3),big(.04,.13),rr(.1,.18),{dr:5})})},
 draw(t,front){gather(el,t,front);each(t,(a,i,l)=>{const s=SW[sw[i]],w=(l?1:.8)*z;if(front)swing(el,{x:TX()+s[0],y:s[1]*(z>1?1.05:1),a0:s[2],a1:s[3],r:s[4]*(.7+.3*z)*(z>1?z*.95:1),w:s[5]*w,sq:s[6],tilt:s[7],s:K.hs[i]-.048,h:K.hs[i],e:min(K.T,K.hs[i]+(l?.24:.17)),sd:i*3+(p.sd||1),m:p.m},t);
   impact(el,TX()-.12,y()+(i%3-1)*.2*(l?0:1),(l?1.45:.85)*z,inv(0,l?.17:.11,a),i+2,front)});
  if(p.heavy){decal(EARTH,TX(),2.0,inv(K.h,K.h+.1,t),Kf(t),3);if(front&&t>K.h)shock(EARTH,TX(),.0,2.8*oE(inv(K.h,K.h+.2,t)),.12,.2,inv(K.h,K.h+.24,t))}
  if(p.pr&&front){const k=inv(K.h,K.h+.09,t),f=Kf(t,.03);if(k>0)prop(p.pr,TX()+.6,3.5+.35*f,p.pa||0,.72*oB(k),el,1,gone(f))}
  if(p.life&&front&&t>K.h)for(let i=0;i<5;i++){const u=inv(K.h+i*.018,K.T-.03,t);if(u>0&&u<1){const X=mix(TX(),SX()+.1,io(u)),Y=1.5+sin(u*PI)*(.9+.4*(i-2));spike(p.life,X,Y,PI*(u<.5?.9:1.15),.5*(1-u*.4),.11*sin(PI*min(1,u+.1)),0,i)}}},
 lit:t=>L_(t)}}});
// a straight line cut through the target; the scar stays a moment, then bursts if asked
D_('iai',{tm:{c:.30,T:.72,stop:.08,shake:.05,pose:'draw',melee:3.4},hits:p=>p.n||1,gap:.2,make(p){const el=K.el;const Ls=p.lines||[[-.2,0]];return{
 tick(t,dt){gIn(t,dt,1.4);onHits(t,(i,l)=>spray(el,TX(),1.4,l?26:12,-PI,PI,4,15,.22,.28))},
 draw(t,front){gather(el,t,front);if(!front)return;const f=Kf(t,p.n>1?.02:.05);Ls.forEach(([ang,off],i)=>{const s=K.hs[0]-.035+i*.03,k=inv(s,s+.05,t);if(k<=0)return;const l=p.L||3.6,c=cos(ang),n=sin(ang);cut(el,TX()-c*l,1.4+off-n*l,TX()+c*l*.8,1.4+off+n*l*.8,(p.w||.26),k,f,i*3+1,i%2?-1:1)});
  each(t,(a,i,l)=>impact(el,TX(),1.4,l?1.7:1.1,inv(0,.17,a),i+4))},
 lit:t=>L_(t,{I:1.5})}}});
D_('thrust',{tm:{c:.14,T:.44,stop:.05,shake:0,pose:'thrust',melee:2.5},hits:p=>p.n||1,gap:.085,make(p){const el=K.el,Y=i=>1.45+((p.n||1)>1?[-.22,.26,0,.12,-.1][i%5]:0),L=p.L||3.3;return{
 tick(t,dt){gIn(t,dt,1.1);onHits(t,(i,l)=>{spray(el,TX(),Y(i),l?18:8,-.7,.7,5,17,l?.2:.14,.24)})},
 draw(t,front){gather(el,t,front);each(t,(a,i,l)=>{const k=inv(-.04,.0,a),f=inv(.015,l?.23:.10,a);if(k<=0||f>=1||!front){impact(el,TX()+.1,Y(i),(l?1.25:.8),inv(0,.15,a),i+1,front);return}const x0=TX()-2.3+f*1.2,x1=TX()-2.3+L*oE(k)*(p.z||1);
   for(const[dy,w,s]of p.twin?[[.2,.20,1],[-.2,.20,-1]]:[[0,.30,1]])blade(el,(u,o=0)=>{const g=u;return[mix(x0,x1,g),Y(i)+dy*(1-u*.4)+o,PI/2*s]},w*(l?1:.75)*(1-f*.6),f,i+3,{n:14,m:6,sg:s});
   if(p.drill)for(let q=0;q<2;q++){ink(el,.4,.74,1,gone(f));const pts=[];for(let j=0;j<=22;j++){const u=j/22,g=u*13+q*PI-t*70;pts.push([mix(x0,x1,u),Y(i)+sin(g)*.42*(1-u*.75),.06*(1-u*.6)*(.4+.6*abs(cos(g)))])}strip(pts)}
   for(let j=0;j<3;j++)vring(el,mix(x0,x1,.35+j*.27),Y(i),(.75-j*.17)*(l?1:.7),inv(.0+j*.012,.17+j*.012,a),.07);impact(el,TX()+.1,Y(i),(l?1.25:.8),inv(0,.15,a),i+1,front)});
  if(p.pr&&front){const k=inv(K.h,K.h+.08,t);if(k>0)prop(p.pr,TX(),2.95,p.pa||0,.7*oB(k),el,1,gone(Kf(t,.02)))}},
 lit:t=>L_(t)}}});
// fists and palms fly off the arm as shapes of light
D_('fist',{tm:{c:.14,T:.44,stop:.05,shake:0,pose:'punch',melee:1.75},hits:p=>p.n||1,gap:.075,make(p){const el=K.el,pr=p.pr||'fist',n=p.n||1,Y=i=>n<2?1.5:1.45+[.35,-.3,.1,.5,-.12,0][i%6]*(i===n-1?.2:1);return{
 tick(t,dt){gIn(t,dt,1.1);onHits(t,(i,l)=>spray(el,TX(),Y(i),l?18:7,-1,1,4,15,l?.2:.13,.22))},
 draw(t,front){gather(el,t,front,1.25);each(t,(a,i,l)=>{const z=(l?1.0:.56)*(p.z||1),k=inv(-.05,.0,a),f=inv(.02,l?.24:.10,a);impact(el,TX()+.05,Y(i),(l?1.6:.9)*(p.z||1),inv(0,l?.17:.12,a),i+2,front);if(front&&k>0&&f<1){const x=mix(SX()+.7,TX()-.45,oC(k))+f*.35,A=pr==='palm'?-PI/2:0;ink(el,.3,.7,.9,gone(f));strip([[x-1.9*k*z,Y(i),0],[x-.9*z,Y(i),.16*z],[x-.3*z,Y(i),.32*z]]);pr==='palm'?prop('palm',x,Y(i),0,z*.95,el,1,gone(f)):prop(pr,x,Y(i),0,z*.78,el,1,gone(f));if(l)vring(el,x+.3,Y(i),1.35*z,inv(0,.2,a),.1)}});
  if(p.orbs&&t<K.c+.03)for(let i=0;i<5;i++){const u=io(inv(.05,K.c,t)),b=i/5*TAU+t*9,r=1.2*(1-u);if((sin(b)>0)!==front)prop('orb',mix(SX()+cos(b)*r,hp.hand[0],u),mix(1.5+sin(b)*r*.5,hp.hand[1],u),0,.17,el)}},
 lit:t=>L_(t)}}});
D_('spin',{tm:{c:.17,T:.8,stop:.05,shake:.04,pose:'spin',melee:1.7,spin:1},hits:p=>p.n||3,gap:.12,make(p){const el=K.el,Rr=(p.r||2.1),x=()=>SX(),end=()=>K.h+.03;return{
 tick(t,dt){gIn(t,dt,1.2);onHits(t,(i,l)=>spray(el,TX()-.3,1.3,l?16:7,-1,1.2,4,13,.18,.24));if(t>K.c&&t<end())every('b',dt,120,()=>{const a=rr(0,TAU);emit(KD[el][floor(R()*2)],el,x()+cos(a)*Rr,1.2+sin(a)*Rr*.28,-sin(a)*rr(3,7),rr(.5,3),big(.05,.17),rr(.12,.25),{dr:3,back:sin(a)>0})})},
 draw(t,front){gather(el,t,front);const s=K.c,f=inv(end(),K.T-.04,t);if(t>s&&f<1){const g=oB(inv(s,s+.10,t)),turn=(t-s)*21,rows=p.rows||[[1.25,1,.30,.10],[1.75,.62,.15,-.12],[.62,.72,.13,.08]];CL={y:0,s:front?-1:1};rows.forEach(([y,rk,w,tl],i)=>{const r=Rr*rk*g*(1+f*.25),a0=turn+i*2.1;CL.y=y;blade(el,(u,k=0)=>{const a=a0-(1-u)*(3.9-i*.6),q=r+k;return[x()+cos(a)*q,y+sin(a)*q*.26+cos(a)*tl*q*.6,atan2(sin(a)*.4,cos(a))]},w*(p.z||1),f*1.02,i*3+1,{sg:-1,n:30,m:10})});CL=null;
   if(p.pr)for(let i=0;i<(p.pn||4);i++){const a=-turn*.75+i/(p.pn||4)*TAU,sn=sin(a);if((sn>0)!==front)prop(p.pr,x()+cos(a)*Rr*g*.95,1.25+sn*Rr*.26,p.spinp?t*30:a,(p.ps||.42)*(1-.25*sn),el,1,gone(f))}}
  if(!front)decal(p.dc==null?el:p.dc,x(),Rr*1.05,inv(s,s+.2,t),inv(K.h,K.T,t));each(t,(a,i,l)=>impact(el,TX()-.2,1.35+(i%2)*.25,l?1.25:.75,inv(0,.14,a),i,front))},
 lit(t){const f=1-io(inv(end(),K.T,t));light(x()+cos(t*21)*1.2,1.2,el,1.15*inv(0,K.c,t)*f,2.2)}}}});

// ---- things that fly
function trail(el,pts,w,er=0){if(pts.length<2)return;const n=pts.length;P.sd=4;if(el===FIRE){pen(EL[0].E,EL[0].E,0,2,1,er);strip(pts.map((p,i)=>[p[0],p[1]+sin(i*1.7+T0*40)*w*.3*(1-i/n),w*pow(i/n,.8)]));pen(EL[0].M,EL[0].M,0,2,1,er);strip(pts.map((p,i)=>[p[0],p[1],w*.68*pow(i/n,1.2)]));pen(HOT,HOT,0,2,1,er);strip(pts.map((p,i)=>[p[0],p[1],w*.32*pow(i/n,1.8)]))}
 else if(el===BOLT){ink(BOLT,.42,.74,1,er);strip(pts.map((p,i)=>[p[0],p[1]+(i%2?1:-1)*w*.55*(i>0&&i<n-1?1:0)*H1(i+floor(T0*30)),w*.5*pow(i/n,.8)+.004]))}
 else if(el===WIND){for(const o of[-1,0,1]){ink(WIND,.4,.76,1,er);strip(pts.map((p,i)=>[p[0],p[1]+o*w*.75*(1-pow(i/n,2)*.7),w*(o?.2:.42)*pow(i/n,.7)]))}}
 else{ink(el,.36,.72,1,er);strip(pts.map((p,i)=>[p[0],p[1],w*.8*pow(i/n,1.05)]));if(el===LIGHT||el===PHYS||el===ICE){ink(el,.5,.8,.9,er);strip(pts.map((p,i)=>[p[0],p[1]+w*.95*(1-i/n*.6),w*.12*pow(i/n,.8)]))}}}
const SPN={shuriken:1,bigstar:1,axe:1,scythe:1,roundshield:1,shield:0,leaf:0};
D_('shoot',{tm:{c:.16,T:.52,stop:.04,shake:0,pose:'shoot'},hits:p=>p.n||1,gap:.085,fly:.085,make(p){const el=K.el,pr=p.pr||'orb',n=p.n||1,z=p.z||.62,fan=p.fan||0,ex=p.boom?1.9:1.15,fly=K.fly,mz=()=>hp.muz,m=p.m||'',c0=[];
 const path=(i,j)=>{const M=c0[i]||(c0[i]=mz().slice()),off=fan?(j-(fan-1)/2):0,x1=TX()-.25,y1=1.45+(p.dy?p.dy[i%p.dy.length]:0);return u=>{if(fan){const a=off*.17,L=(x1-M[0]);return[M[0]+L*u*cos(a),M[1]+(y1-M[1])*min(1,u)*(off?.3:1)+L*u*sin(a)]}if(m==='pierce')return[M[0]+(x1-M[0])*u,mix(M[1],y1,min(1,u))];return[mix(M[0],x1,u),mix(M[1],y1,u)+(p.arc?sin(PI*cl(u))*p.arc*(p.alt&&i%2?-.6:1):0)]}};
 return{tick(t,dt){gIn(t,dt,1.2);each(t,(a,i)=>{if(a>=-fly)once('s'+i,()=>{const M=c0[i]=mz().slice();spray(el,M[0],M[1],p.gun?9:5,-.5,.5,3,12,.13,.14)});if(a>-fly&&a<0)every('t'+i,dt,150,()=>{const q=path(i,floor(R()*max(1,fan)))(1+a/fly);emit(KD[el][floor(R()*3)],el,q[0]-.2,q[1]+rr(-.1,.1),rr(-4,1),rr(-1.5,1.5),big(.04,.14),rr(.1,.24),{dr:4,g:G_[el]*.4})})});onHits(t,(i,l)=>{spray(el,TX()-.15,1.45,l?(p.boom?34:18):8,p.boom?0:-1.2,p.boom?PI:1.2,4,p.boom?15:13,p.boom?.28:.18,p.boom?.36:.24)})},
 draw(t,front){if(!p.gun)gather(el,t,front);each(t,(a,i,l)=>{const s=a+fly,big_=l||!p.lead;
   if(front&&s>=0&&s<.12){const M=c0[i]||mz();if(p.gun){burst(el,M[0]+.1,M[1],(p.gun===2?1.35:.8),s/.12,5,.6,i);ink(el,.4,.72,1,gone(s/.12));strip([[M[0],M[1],.07],[M[0]+.45*(p.gun===2?1.7:1),M[1],.14],[M[0]+1.0*(p.gun===2?1.7:1)*(1-s*3),M[1],0]])}else vring(el,M[0],M[1],.75,s/.12,.06)}
   const end=fan||m==='pierce'?1.75:1;for(let j=0;j<max(1,fan);j++){const cen=!fan||j===(fan-1)/2,ue=(cen&&m!=='pierce')?1:end,u=s/fly;if(u<=0)continue;const f=inv(ue,ue+(m==='pierce'?.9:.55),u),uu=min(u,ue);if(f>=1&&!(p.stick&&cen))continue;const pt=path(i,j),A0=pt(uu),Ap=pt(max(0,uu-.05)),ang=atan2(A0[1]-Ap[1],A0[0]-Ap[0]),pts=[];const tl=(p.tl||.62)*(1-f*.7);for(let q=0;q<=9;q++)pts.push(pt(max(0,uu-tl*(1-q/9))));if(front){trail(el,pts,(p.tw||.2)*z/.62*(1-f*.4),gone(f));
     if(f<=0||p.stick)prop(pr,A0[0],A0[1],SPN[pr]?-t*34:ang+(p.pa||0),z*(p.stick&&u>1?1:1),el,1,p.stick?gone(inv(K.T-.12,K.T,t)):0);if(p.spiral)for(let q=0;q<2;q++){ink(el,.4,.75,1,gone(f));strip(pts.map((v,w)=>[v[0],v[1]+sin(w*1.5+q*PI-t*50)*.36*z*1.5,.045*w/9]))}if(p.wave){blade(el,(k,o=0)=>{const b=mix(-1.25,1.25,k);return[A0[0]+cos(b)*(p.wave+o)-p.wave*.75,A0[1]+sin(b)*(p.wave*1.15+o),b]},.30*p.wave,f,i+2,{lens:1,sg:-1,n:18,m:8})}}}
   impact(el,TX()-.1,1.45+(p.dy?p.dy[i%p.dy.length]:0),(l?ex:ex*.62),inv(p.stick?K.boomAt-K.h:0,(p.stick?K.boomAt-K.h:0)+(l?.18:.12),a),i+2,front)});
  if(p.boom){const b=K.boomAt||K.h;erupt(el,TX()-.1,p.br||1.5,inv(b,b+.08,t),inv(b+.12,K.T-.02,t),front,{h:p.bh||1.7,n:13,sd:p.sd||0,w:.2});if(!front)decal(el,TX(),(p.br||1.5)*1.2,inv(b,b+.1,t),Kf(t));else shock(el,TX()-.1,.0,(p.br||1.5)*1.9*oE(inv(b,b+.2,t)),.11,.21,inv(b,b+.24,t))}
  if(p.smoke)for(let i=0;i<9;i++){const u=inv(K.h+.03+i*.008,K.T-.02,t);if(u>0&&(i%2===0)===front)puff(p.smoke,TX()+(H1(i)-.5)*3.2*oC(u),.4+H1(i+9)*1.6*oC(u)+u*.4,(.35+.35*H1(i+4))*oB(min(1,u*3)),gone(inv(.35,1,u)),i,1)}
  if(p.fly2&&front)prop(p.fly2,TX(),2.95,0,.68*oB(inv(K.h,K.h+.08,t)),el,1,gone(Kf(t,.03)))},
 lit(t){L_(t,{I:p.boom?1.6:1.2,r:p.boom?2.8:2});const u=(t-K.hs[0]+fly)/fly;if(u>0&&u<1){const q=(c0[0]?path(0,0):()=>mz())(u);light(q[0],q[1],el,.8,1.6)}}}}});
// out and back
D_('return',{tm:{c:.17,T:.8,stop:.05,shake:0,pose:'throw'},hits:()=>2,gap:.24,make(p){const el=K.el,z=p.z||.8,at=u=>{const M=J.m||hp.muz,far=TX()+.75;return u<.5?[mix(M[0],far,oC(u*2)),1.45+sin(u*TAU)*.75]:[mix(far,SX()+.5,iC(u*2-1)*.5+(u*2-1)*.5),1.45+sin(u*TAU)*.75]};const s0=()=>K.c+.01,s1=()=>K.h+.13;return{
 tick(t,dt){gIn(t,dt);if(t>K.c)once('m',()=>{J.m=hp.muz.slice()});onHits(t,(i,l)=>spray(el,TX(),1.5,14,-PI,PI,4,13,.18,.25));const u=inv(s0(),s1(),t);if(u>0&&u<1)every('w',dt,90,()=>{const q=at(u);emit(KD[el][0],el,q[0],q[1],rr(-3,3),rr(-2,3),big(.04,.14),.2)})},
 draw(t,front){gather(el,t,front);const u=(t-s0())/(s1()-s0());if(u>0&&u<1.15&&front){const pts=[];for(let i=0;i<=16;i++)pts.push(at(cl(u-.34*(1-i/16))));trail(el,pts,.24*z,gone(inv(1,1.15,u)));if(u<1){const q=at(u);for(let j=0;j<2;j++){ink(el,.4,.74,.9);strip(Array.from({length:12},(_,i)=>{const a=-t*32+j*PI+i*.16;return[q[0]+cos(a)*z*1.12,q[1]+sin(a)*z*1.12,.05*i/11]}))}prop(p.pr,q[0],q[1],-t*32,z,el)}}each(t,(a,i)=>impact(el,TX(),1.45,1.2,inv(0,.16,a),i+3,front));if(p.pull&&front&&t>K.h){const f=Kf(t,.02);cut(el,TX()+.9,1.2,TX()-2,1.0,.12,inv(K.h,K.h+.07,t),f,2)}},
 lit:t=>L_(t)}}});
// jumps from one straw man to the next
D_('chain',{tm:{c:.17,T:.92,stop:.05,shake:0,pose:'throw',extra:1},hits:p=>4,gap:.10,fly:.07,make(p){const el=K.el,z=p.z||.55;const pt=i=>i<0?(J.m||hp.muz):[ [dum2.x,1.15],[dum3.x,1.15],[TX(),1.6],[dum2.x,1.3] ][i];const at=(i,u)=>{const a=pt(i-1),b=pt(i);return[mix(a[0],b[0],u),mix(a[1],b[1],u)+sin(PI*u)*(p.arc==null?.9:p.arc)]};return{
 tick(t,dt){gIn(t,dt);if(t>K.c)once('m',()=>{J.m=hp.muz.slice()});onHits(t,(i,l)=>{const q=pt(i);spray(el,q[0],q[1],l?16:10,-.4,PI+.4,3,11,.17,.24);const d=[dum2,dum3,dum,dum2][i];d.v+=(i===3?-4:5);d.sq=.3})},
 draw(t,front){gather(el,t,front);each(t,(a,i,l)=>{const k=inv(-K.gap,0,a);const q=pt(i);impact(el,q[0],q[1],1.05,inv(0,.16,a),i+2,front);if(!front||k<=0)return;if(el===BOLT){const f=inv(.05,.26,a),A=pt(i-1);if(f<1)for(let j=0;j<2;j++){ink(BOLT,.44,.74,1,gone(f));strip(zig(A[0],A[1],mix(A[0],q[0],min(1,k*1.6)),mix(A[1],q[1],min(1,k*1.6)),8,j?.3:.19,i*7+j*5+floor(T0*26)).map((v,m)=>[v[0],v[1],(j?.035:.10)*(1-f*.5)*(m%8?1:.6)]))}}
   else{const f=inv(0,.22,a);if(f<1){const pts=[];for(let j=0;j<=12;j++)pts.push(at(i,cl(k-.9*(1-j/12)*(1-f*.8))));trail(el,pts,.17,gone(f))}if(k<1){const v=at(i,k);prop(p.pr,v[0],v[1],SPN[p.pr]?-t*30:atan2(v[1]-at(i,k-.05)[1],v[0]-at(i,k-.05)[0]),z,el)}}});
  if(p.back&&front){const u=inv(K.h,K.h+.14,t);if(u>0&&u<1){const a=pt(3),x=mix(a[0],SX()+.5,u),y=1.3+sin(PI*u)*.6;trail(el,[[a[0],a[1],0],[mix(a[0],x,.5),y,0],[x,y,0]],.15);prop(p.pr,x,y,-t*30,z,el)}}},
 lit(t){if(t<K.c)light(hp.tip[0],hp.tip[1],el,.7*inv(0,K.c,t),1.5);each(t,(a,i)=>{if(a>-.05&&a<.25)light(pt(i)[0],pt(i)[1],el,1.2*(1-inv(0,.25,a)),1.8)})}}}});
// falls from the sky in waves
D_('rain',{tm:{c:.24,T:1.15,stop:.04,shake:.05,pose:'sky'},hits:p=>p.n||4,gap:.105,make(p){const el=K.el,w=p.each||4,z=p.z||.6,sl=p.sl==null?.42:p.sl,ty=i=>p.els?p.els[i%p.els.length]:el,fly=.09,N=()=>K.hs.length*w,at=i=>{const h=floor(i/w);return[K.hs[h]+(H1(i*3+1)-.5)*.055,TX()-.1+((i%w+.5)/w*2-1)*(p.r||1.9)+(H1(i)-.5)*.6,-.04-H1(i+5)*.2]};return{
 tick(t,dt){gIn(t,dt);if(p.up&&t>K.c-.05)once('up',()=>{for(let i=0;i<8;i++)emit(0,el,hp.muz[0],hp.muz[1],rr(2,6),rr(18,30),rr(.08,.16),.3,{dr:.3})});for(let i=0;i<N();i++){const q=at(i);if(t>=q[0])once('d'+i,()=>spray(ty(i),q[1],q[2]+.1,5,.35,PI-.35,2,9,.17,.24))}},
 draw(t,front){gather(el,t,front);if(!front&&t>.06){seal(el,TX(),0,(p.r||1.9)*1.1,inv(.05,K.c,t),gone(inv(K.h,K.T-.05,t)))}
  for(let i=0;i<N();i++){const q=at(i),a=t-q[0],e=ty(i),near=H1(i+5)>.5;if(a<-fly||near!==front)continue;const s=z*(.75+.5*H1(i+8)),k=inv(-fly,0,a),ax=sl,H=V.cy+V.h/2+1,ang=atan2(-1,ax);if(e===BOLT&&!p.pr){const f=inv(.03,.2,a);if(a>-.02&&f<1){ink(BOLT,.44,.74,1,gone(f));strip(zig(q[1]+.8,H,q[1],q[2],9,.34,i*5+floor(T0*24)).map((v,j)=>[v[0],v[1],.11*(1-f*.5)*(.6+.5*H1(j+i))]))}}else if(k<1){const x=q[1]-ax*(1-k)*6,y=mix(H,q[2]+.4*s,k);trail(e,Array.from({length:7},(_,j)=>[x-ax*(1-j/6)*2.0,y+(1-j/6)*2.0,0]),.13*s/.6);prop(p.pr||'star',x,y,p.upr?0:ang+(p.pa||0),s,e)}
   else if(p.stick&&a<.5){const f=inv(.12,.36,a);prop(p.pr,q[1],q[2]+.42*s,p.upr?0:ang+(H1(i)-.5)*.25,s,e,1,gone(f))}
   if(a>0)impact(e,q[1],q[2]+.15,.85*(p.iz||1),inv(0,.16,a),i,front);if(a>0&&p.grow)spike(e,q[1],q[2],PI/2+(H1(i)-.5)*.7,(1.0+.7*H1(i+3))*oB(inv(0,.05,a)),.2,gone(inv(.08,.32,a)),i)}
  if(p.final){const f=Kf(t,.1),k=inv(K.h,K.h+.09,t);(p.els||[el]).slice(0,5).forEach((e,j,A)=>erupt(e,TX(),(p.r||1.9)*(.35+.65*(j+1)/A.length),inv(K.h+j*.02,K.h+.09+j*.02,t),f,front,{h:p.fh||1.9,n:p.els?7:16,w:.25,sd:j*4+1}));impact(el,TX(),.9,2.4,inv(K.h,K.h+.19,t),3,front);if(front)shock(el,TX(),0,4.4*oE(inv(K.h,K.h+.26,t)),.15,.2,inv(K.h,K.h+.3,t));void k}
  if(!front)decal(p.dc==null?el:p.dc,TX(),(p.r||1.9)*1.15,inv(K.hs[0],K.h,t),Kf(t))},
 lit:t=>L_(t,{y:.8,r:p.final?3.4:2.8,I:p.final?1.7:1.35})}}});
// one great thing comes down
D_('drop',{tm:{c:.40,T:1.1,stop:.09,shake:.16,pose:'sky',flash:.14},fly:.13,make(p){const el=K.el,z=p.z||1.5,sl=p.sl||0,H=()=>V.cy+V.h/2+z,ry=p.ry==null?.55*z:p.ry;return{
 tick(t,dt){gIn(t,dt,1.6);const s=K.h-K.fly;if(t>s&&t<K.h)every('f',dt,260,()=>{const k=inv(s,K.h,t),x=TX()-sl*(1-k)*6,y=mix(H(),ry,k*k);emit(KD[el][floor(R()*3)],el,x+rr(-.4,.4)*z,y+rr(0,1)*z,rr(-2,2),rr(2,9),big(.08,.28),.3)});onHits(t,()=>{spray(el,TX(),.3,46,.1,PI-.1,4,17,.34,.42);if(p.stone)spray(EARTH,TX(),.2,16,.2,PI-.2,3,12,.3,.45)});if(t>K.h&&p.lin!==0)every('l',dt,60,()=>emit(KD[el][0],el,TX()+rr(-1.8,1.8),.05,rr(-.4,.4),rr(1.5,6),big(.06,.2),rr(.15,.35),{g:G_[el]*.3}))},
 draw(t,front){gather(el,t,front,1.2);const k=inv(K.h-K.fly,K.h,t),f=Kf(t);if(!front){seal(el,TX(),0,2.0,inv(.05,K.c*.8,t),gone(inv(K.h,K.h+.16,t)));decal(el,TX(),2.6,inv(K.h,K.h+.09,t),f)}
  if(p.sky&&front)prop(p.pr,TX()-sl*6,V.cy+V.h*.38,p.pa||0,z*.6*oB(inv(.05,K.c*.7,t)),el,1,gone(inv(K.c,K.h,t)));
  if(k>0&&front!==!!p.behind){const g=min(1,k),x=TX()-sl*(1-g)*6,y=mix(H(),ry,g*g*.6+g*.4),fl=t>K.h,a=p.pa==null?0:p.pa;if(!fl){trail(el,Array.from({length:9},(_,j)=>[x-sl*(1-j/8)*3.4,y+(1-j/8)*3.4,0]),.55*z);for(const o of[-.55,.55]){ink(el,.4,.74,.9);line(x+o*z-sl*2.4,y+2.4,x+o*z*.8,y+.2,0,.05,.05)}}if(!fl||p.stay)prop(p.pr,x,y,a+(p.rot&&!fl?t*20:0),z,el,1,fl?gone(inv(.25,1,f)):0)}
  impact(el,TX(),.75,2.5,inv(K.h,K.h+.2,t),5,front);erupt(el,TX(),1.75,inv(K.h,K.h+.09,t),f,front,{h:p.h||2.0,n:17,w:.24});if(front){shock(el,TX(),0,4.3*oE(inv(K.h,K.h+.28,t)),.16,.2,inv(K.h,K.h+.32,t))}
  if(p.beams&&!front&&t>K.h)for(let i=0;i<7;i++)spike(LIGHT,TX()+(i-3)*.5,0,PI/2-(i-3)*.09,(3.2+2.4*H1(i))*oE(inv(K.h,K.h+.12,t)),.2,gone(f),i)},
 lit(t){const k=inv(K.h-K.fly,K.h,t);if(t<K.h)light(TX()-sl*(1-k)*4,mix(5,1,k),el,k*1.1,2.6);L_(t,{y:.7,I:1.8,r:3.6})}}}});

// ---- bursts around a point
D_('nova',{tm:{c:.27,T:.86,stop:.07,shake:.09,pose:'burst',flash:.08},make(p){const el=K.el,me=!p.at,x=()=>me?SX():TX(),r=p.r||2.1;return{
 tick(t,dt){if(t<K.c){inflow(el,x(),1.2,dt,130,2.1,.14)}onHits(t,()=>{const X=x();spray(el,X,.9,50,0,PI,4,15,.32,.4);spray(el,X,.4,14,-.2,PI+.2,6,14,.2,.3)});if(t>K.h&&t<K.T-.2)every('u',dt,50,()=>emit(KD[el][0],el,x()+rr(-r,r),.05,rr(-.4,.4),rr(1.5,5),big(.05,.19),rr(.15,.3),{g:G_[el]*.3}))},
 draw(t,front){const X=x(),k=inv(K.h-.02,K.h+.09,t),f=Kf(t),ch=inv(0,K.c,t);if(!front){seal(el,X,0,r*(p.sr||.8),inv(.02,K.c,t),gone(inv(K.h,K.h+.2,t)));decal(el,X,r*1.2,k,f)}else gather(el,t,front);
  if(t<K.h&&t>.05){const g=io(ch);for(let i=0;i<6;i++){const a=i/6*TAU+t*8;if((sin(a)>0)!==front)spike(el,X+cos(a)*1.3*(1.2-g*.6),.1,PI/2+cos(a)*.6,.7*g,.12,0,i)}}
  if(p.pr&&!p.pw&&front!==!!p.pb){const q=inv(.04,K.c*.8,t),u=inv(K.h,K.h+.12,t),z=(p.pz||.85)*oB(q)*(1+u*1.3),y=(p.py||(me?3.55:3.1));if(q>0)prop(p.pr,X,y+(u>0?0:-.25*io(inv(K.c*.8,K.h,t))),p.pa||0,z,el,1,gone(u))}
  erupt(el,X,r*.45,k,f,front,{h:(p.h||1.9)*1.15,n:9,w:.26,sd:4,lean:.35});erupt(el,X,r,inv(K.h,K.h+.12,t),f,front,{h:p.h||1.9,n:p.sn||17,w:.22,sd:p.sd||0});
  if(front){shock(el,X,0,r*2.0*oE(inv(K.h,K.h+.26,t)),.15,.2,inv(K.h,K.h+.3,t));if(!me)impact(el,X,1.3,1.9,inv(K.h,K.h+.18,t),3,front);if([ICE,PHYS,BOLT,DARK].includes(el))shock(el,X,1.3,r*1.35*oE(inv(K.h,K.h+.2,t)),.09,1,inv(K.h,K.h+.22,t))}
  if(p.pw){const n=p.pn||6,u=inv(K.h-.02,K.h+.16,t);if(u>0)for(let i=0;i<n;i++){const a=i/n*TAU+.3,s=sin(a);if((s>0)===front)continue;const q=r*1.15*oE(u)*(1+f*.25);prop(p.pr,X+cos(a)*q,.95+s*.3+f*.3,p.pf?0:a*(abs(cos(a))>.2?0:1)+(cos(a)<0?PI:0),(p.pz||.55),el,1,gone(f),cos(a)<0&&!p.pf?-1:1)}}
  if(p.cross&&front){const q=inv(K.h-.01,K.h+.06,t);for(const[a,L]of[[PI/2,3.0],[0,2.7]]){blade(el,(u,o=0)=>[X+cos(a)*mix(-L,L,u)*oE(q)+(a?o:0),1.7+sin(a)*mix(-L*.55,L,u)*oE(q)+(a?0:o),a?0:PI/2],.42*(1-f*.5)*min(1,q*4),f,a?1:4,{lens:1,m:8})}}
  if(p.life&&front&&t>K.h)for(let i=0;i<8;i++){const u=inv(K.h+.05+i*.014,K.T-.04,t),a=i/8*TAU;if(u>0&&u<1)spike(p.life,X+cos(a)*mix(r*1.2,.15,io(u))*(me?1:0)+(me?0:mix(0,SX()-X,io(u))),1.2+sin(a)*.5*(1-u)+sin(PI*u)*.6,a+PI,.5*(1-u*.5),.11,0,i)}},
 lit(t){const k=inv(0,K.c,t);light(x(),1.1,el,t<K.h?.7*k:1.75*(1-io(Kf(t,.08))),t<K.h?1.7:3.4)}}}});
// blinks around the target, a cut from each side
D_('flurry',{tm:{c:.2,T:1.12,stop:.08,shake:.07,pose:'swing',melee:2.1,vanish:1},hits:p=>p.n||5,gap:.075,make(p){const el=K.el;return{
 tick(t,dt){gIn(t,dt);if(t>K.c)once('v',()=>spray(el,SX(),1.2,16,0,TAU,2,8,.2,.3));onHits(t,(i,l)=>spray(el,TX(),1.4,l?30:8,0,TAU,4,14,l?.28:.16,.32))},
 draw(t,front){gather(el,t,front);each(t,(a,i,l)=>{const an=i*2.399+.4,f=inv(.02,l?.26:.16,a),k=inv(-.045,0,a);if(k<=0||f>=1)return;const s=cos(an)>0?1:-1;if(!front){const X=TX()+cos(an)*2.2,Y=.05+max(0,sin(an))*1.7;ghost(X-(X-TX())*oC(k)*.35,Y,el,.75,gone(f*1.1),-s,i%2?'swing':'thrust')}else{const L=2.3,c=cos(an+.35),n=sin(an+.35);cut(el,TX()+c*L,1.45+n*L*.75,TX()-c*L,1.45-n*L*.75,l?.32:.2,k,f,i,s)}});
  each(t,(a,i,l)=>impact(el,TX(),1.45,l?2.0:.8,inv(0,l?.2:.1,a),i,front));if(p.pr)for(let i=0;i<14;i++){const u=inv(K.c+.02*i*.6,K.T-.02,t),a=i*2.4+t*3;if(u>0&&u<1&&(sin(a)>0)!==front)prop(p.pr,TX()+cos(a)*(.6+1.8*u),1.4+sin(a)*.8+(.5-u)*1.6,a*2+t*4,.17+.16*H1(i),el,1,gone(inv(.6,1,u)))}
  if(p.fin&&front){const a=t-K.h;for(const s of[-1,1])cut(el,TX()-3.5,1.55+s*1.9,TX()+3.5,1.55-s*1.9,.52,inv(-.05,0,a),inv(.06,.44,a),s+3,s);vring(el,TX(),1.55,3.3,inv(0,.36,a),.16);const u=inv(-.02,.05,a);if(u>0)prop('moon',TX(),4.1,0,1.25*oB(u),el,1,gone(inv(.12,.5,a)))}
  if(!front)decal(el,TX(),2.2,inv(K.h,K.h+.1,t),Kf(t))},
 lit:t=>L_(t,{I:1.5,r:2.8})}}});
// a jump that ends in the ground
D_('leap',{tm:{c:.36,T:.95,stop:.09,shake:.15,pose:'slam',melee:1.05},make(p){const el=K.el;return{mv(t){const a=.14,b=K.c+.03;if(t<a)return{fl:0,cr:.34*io(t/a),x:hero.from};if(t<K.h){const u=inv(a,K.h,t);return{x:mix(hero.from,hero.home,u<.8?oC(u/.8)*.94:mix(.94,1,(u-.8)*5)),fl:sin(PI*pow(u,.62))*2.9*(u>.86?1-inv(.86,1,u)*.6:1)}}return{x:hero.home,fl:0,cr:.42*(1-io(inv(K.h+.1,K.T,t)))}},
 tick(t,dt){gIn(t,dt);if(t>.14)once('j',()=>spray(EARTH,hero.x,.08,9,.4,PI-.4,2,6,.16,.25));if(t>.15&&t<K.h)every('q',dt,120,()=>emit(KD[el][0],el,hero.x+rr(-.3,.3),hero.fl+rr(.2,1.6),rr(-1,1),rr(-1,2),big(.06,.2),.25));onHits(t,()=>{spray(el,TX()-.4,.2,44,.1,PI-.1,4,16,.34,.42);spray(p.st==null?EARTH:p.st,TX()-.4,.1,12,.2,PI-.2,3,11,.28,.4)})},
 draw(t,front){gather(el,t,front);const x=TX()-.35,f=Kf(t),k=inv(K.h,K.h+.09,t);if(!front){decal(el,x,3.0,k,f);if(t>K.c-.1&&t<K.h+.02){trail(el,Array.from({length:8},(_,i)=>[hero.x-.25*(1-i/7),hero.fl+1+(1-i/7)*2.2,0]),.5)}}
  if(p.pr&&front===!p.pb){const q=inv(K.c-.12,K.h,t);if(q>0)prop(p.pr,t<K.h?hero.x:x,t<K.h?hero.fl+1.3:mix(1.2,2.4,f),p.pa||0,(p.pz||1.35)*oB(min(1,q*1.5)),el,1,t<K.h?0:gone(min(1,f*1.7)))}
  erupt(el,x,2.1,k,f,front,{h:p.h||1.9,n:17,w:.26});erupt(p.st==null?el:p.st,x,1.0,k,f,front,{h:1.2,n:8,w:.3,sd:6});impact(el,x,.6,2.2,inv(K.h,K.h+.18,t),4,front);if(front)shock(el,x,0,4.4*oE(inv(K.h,K.h+.26,t)),.17,.2,inv(K.h,K.h+.3,t))},
 lit(t){if(t<K.h)light(hero.x,hero.fl+1.4,el,.9*inv(.1,K.h,t),1.8);else light(TX()-.3,.6,el,1.7*(1-io(Kf(t,.06))),3.4)}}}});
