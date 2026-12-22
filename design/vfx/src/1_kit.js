// ===================================================================== 7b. element kit: the same few verbs, spoken ten ways
const W0=pack(255,255,255);
const G_=[-7,17,16,22,-2,1,14,-1,24,20],KD=[[1,1,0],[2,2,0],[3,3,0],[4,7,7],[5,5,0],[6,6,8],[0,0,8],[9,9,0],[8,8,8],[7,7,10]];
function spray(el,x,y,n,a0,a1,v0,v1,z=.2,life=.3,o){for(let i=0;i<n;i++){const a=rr(a0,a1),v=v0+(v1-v0)*pow(R(),1.5),k=KD[el][floor(R()*3)];emit(k,el,x+cos(a)*.15,y+sin(a)*.15,cos(a)*v,sin(a)*v,big(z*.28,z),rr(life*.55,life*1.15),Object.assign({dr:3,g:G_[el],vr:rr(-13,13)},o))}}
const inflow=(el,x,y,dt,rate,r=1.5,z=.11)=>every('in'+el,dt,rate,()=>{const a=rr(0,TAU),q=rr(.5,1)*r;emit(KD[el][0],el,x+cos(a)*q,max(.04,y+sin(a)*q*.8),-cos(a)*q*6,-sin(a)*q*4.8,big(z*.35,z),.16,{dr:.8,vr:rr(-8,8)})});
const ink=(el,core=.34,mid=.74,al=1,er=0)=>{const e=EL[el];el===DARK?pen(VOID,e.M,0,mid*.86,al,er):pen(e.M,e.E,core,mid,al,er)};
const lite=(el,al=1,er=0)=>{const e=EL[el];pen(el===DARK?e.M:e.W,e.M,.6,.82,al,er)};
const gone=f=>f<=0?0:pow(f,1.6)*1.08;

// spike: something that grows from (x,y) along a. Every element has its own body for it
function spike(el,x,y,a,h,w,er=0,sd=0,bend=0){if(h<.02||er>1.02)return;const e=EL[el],c=cos(a),n=sin(a),Q=(u,v)=>[x+c*u*h-n*v,y+n*u*h+c*v],wb=sin(T0*19+sd*5);P.sd=sd%7;
 if(el===FIRE){const s=(k,o)=>strip([[...Q(o,0),w*.5*k],[...Q(o+.16,bend*.1*h),w*k],[...Q(mix(o,1,.45),bend*.4*h+wb*w*.25),w*.74*k],[...Q(mix(o,1,.72),bend*.7*h-wb*w*.3),w*.36*k],[...Q(mix(o,1,k*.35+.65),bend*h+wb*w*.55),0]]);
  pen(e.E,e.E,0,2,1,er);s(1,-.04);pen(e.M,e.E,0,2,1,er);s(.70,.0);pen(HOT,HOT,0,2,1,min(1.05,er*1.2));s(.36,.02)}
 else if(el===ICE)crystal(ICE,x,y,a,h,w*1.15,1,1,er);
 else if(el===BOLT){const p=zig(x,y,...Q(1,bend*h),5,min(.22,h*.12),sd*3+floor(T0*26)).map((q,i)=>[q[0],q[1],w*.42*(1-i/5.4)]);ink(BOLT,.42,.74,1,er);strip(p);const q=p[3];strip(zig(q[0],q[1],q[0]+cos(a+.8)*h*.3,q[1]+sin(a+.8)*h*.3,3,.06,sd).map((v,i)=>[v[0],v[1],w*.2*(1-i/3)]))}
 else if(el===POISON){ink(POISON,.22,.68,1,er);strip([[...Q(-.04,0),w*1.3],[...Q(.35,bend*.2*h),w*.62],[...Q(.68,bend*.6*h),w*.46],[...Q(.86,bend*h),w*.92],[...Q(.97,bend*1.1*h),w*.66],[...Q(1.04,bend*1.15*h),0]])}
 else if(el===LIGHT){pen(e.M,e.E,0,.8,.7,er);strip([[...Q(0,0),w*.7,1],[...Q(.08,0),w,1],[...Q(.5,0),w*.8,.7],[...Q(1.05,0),w*.3,0]]);pen(HOT,e.M,0,.62,1,er);strip([[...Q(0,0),w*.16],[...Q(.1,0),w*.36],[...Q(.98,0),0]])}
 else if(el===DARK){pen(VOID,e.M,0,.68,1,er);strip([[...Q(-.03,0),w*1.1],[...Q(.28,bend*.1*h+w*.2),w*.86],[...Q(.6,bend*.45*h-w*.15),w*.5],[...Q(1,bend*h),0]])}
 else if(el===PHYS){pen(e.M,e.E,.0,.76,1,er);fan(...Q(.55,0),[Q(0,-w*.5),Q(.7,-w*.55),Q(1,0),Q(.62,w*.45),Q(0,w*.35)]);pen(W0,W0,0,2,1,er);strip([[...Q(.06,-w*.2),w*.05],[...Q(.66,-w*.26),w*.1],[...Q(.96,0),0]])}
 else if(el===WIND){const p=[];for(let i=0;i<=16;i++){const u=i/16,k=max(0,u-.6)/.4,r=h*.17*(1-k*.55),b=(sd%2?1:-1),t=u<.6?[u/.6*.78,sin(u*4)*w*.4*b]:[.78+sin(k*5.2)*r/h,b*(1-cos(k*5.2))*r+sin(2.4)*w*.4*b];p.push([...Q(t[0],t[1]+bend*h*u),w*.36*pow(sin(PI*min(1,u*.9+.08)),.7)])}ink(WIND,.4,.76,1,er);strip(p)}
 else if(el===EARTH){pen(e.E,e.E,0,2,1,er);fan(...Q(.4,0),[Q(-.05,-w*.8),Q(.55,-w*.72),Q(.95,-w*.22),Q(1.03,w*.12),Q(.6,w*.74),Q(-.05,w*.82)]);pen(e.X,e.X,0,2,1,er);fan(...Q(.42,.1*w),[Q(0,-w*.62),Q(.54,-w*.54),Q(.92,-w*.1),Q(.58,w*.56),Q(0,w*.64)]);pen(e.M,e.M,0,2,1,er);tri(Q(0,-w*.05),Q(.55,w*.12),Q(0,w*.62));tri(Q(0,w*.62),Q(.55,w*.12),Q(.58,w*.56));tri(Q(.55,w*.12),Q(.92,-w*.1),Q(.58,w*.56))}
 else{ink(BLOOD,.22,.7,1,er);strip([[...Q(-.03,0),w*1.05],[...Q(.3,bend*.05*h+w*.35),w*.72],[...Q(.62,bend*.4*h+w*.42),w*.42],[...Q(.86,bend*.8*h),w*.2],[...Q(1,bend*h-w*.3),0]])}}

// blade: the body of a cut along any path. at(u,k) = [x, y, outward angle], u 0 tail .. 1 head
function blade(el,at,w,f,sd=0,o={}){const e=EL[el],n=o.n||24,er=gone(f),sg=o.sg||1,pr=o.lens?(u=>pow(sin(PI*cl(u,.001,.999)),.8)):(u=>pow(u,1.1)*pow(1-pow(u,8),.65)),body=(k,off,sk=-.35)=>strip(Array.from({length:n+1},(_,i)=>{const u=i/n,p=at(u,off*w*sin(PI*u));return[p[0],p[1],w*k*pr(u)*(1-f*.45)+.003]}),sk);P.sd=sd%7;
 const teeth=(m,fn)=>{for(let i=0;i<m;i++){const h=H1(i*5.3+sd),u=(i+.7+h*.5)/(m+.6);if(u<1)fn(u,h,at(u,w*.25*pr(u)),i)}};
 if(el===FIRE){pen(e.E,e.E,0,2,1,er*.9);const T=[];teeth(o.m||9,(u,h,p)=>T.push([p[0],p[1],p[2]+sg*(.95-.3*h),w*(1.1+2.3*h*h)*pow(pr(u),.6)*(1+f*.8),w*.46*(.5+.6*h)*pow(pr(u),.5)]));
  const fl=(k,kl)=>{for(const q of T){const c=cos(q[2]),s=sin(q[2]),L=q[3]*kl,z=sin(T0*30+q[3]*9)*.12*L;strip([[q[0]-c*w*.2,q[1]-s*w*.2,q[4]*k],[q[0]+c*L*.3,q[1]+s*L*.3,q[4]*k*.95],[q[0]+c*L*.66-s*(sg*L*.12+z),q[1]+s*L*.66+c*(sg*L*.12+z)+f*.08,q[4]*k*.5],[q[0]+c*L-s*(sg*L*.34+z),q[1]+s*L+c*(sg*L*.34+z)+f*.2,0]])}};
  body(1.12,0,0);fl(1,1);pen(e.M,e.E,0,2,1,er);body(.82,-.12,0);fl(.66,.78);pen(HOT,HOT,0,2,1,min(1.05,er*1.25));body(.40,-.3,0);fl(.3,.4)}
 else if(el===BOLT){for(let j=0;j<2;j++){ink(BOLT,.42,.74,1,er);const m=o.lens?13:11,fr=floor(T0*30)*(j+1);strip(Array.from({length:m+1},(_,i)=>{const u=i/m,p=at(u,(i%2?1:-1)*w*(j?1.1:.62)*(.4+H1(i+sd+fr)*.7)*(i%m?1:0));return[p[0],p[1],w*(j?.13:.42)*pr(u)+.006]}))}teeth(6,(u,h,p,i)=>{const a=p[2]+sg*.6,l=w*(1.2+2.6*h);strip(zig(p[0],p[1],p[0]+cos(a)*l,p[1]+sin(a)*l,3,.1,i+sd+floor(T0*24)).map((v,k)=>[v[0],v[1],w*.17*(1-k/3)]))})}
 else if(el===DARK){pen(VOID,e.M,0,.70,1,er);body(1.05,0,-.1);teeth(9,(u,h,p,i)=>spike(DARK,p[0],p[1],p[2]+sg*.75,w*(.8+1.5*h)*pr(u),w*.32*(.6+h),er,i+sd,sg*.18));pen(e.M,e.E,.45,.8,1,er);body(.17,-1.0,0)}
 else if(el===ICE){pen(e.M,e.E,.0,.72,1,er);body(.92,0,-.5);pen(HOTB,HOTB,0,2,1,er);body(.16,-.9,0);teeth(8,(u,h,p,i)=>crystal(ICE,p[0]-cos(p[2])*w*.2,p[1]-sin(p[2])*w*.2,p[2]+sg*(.55-.4*H1(i)),w*(1.0+2.0*h)*pow(pr(u),.6)*(1-f*.3),w*.8*(.5+.5*h),1,1,er))}
 else if(el===WIND){for(const[k,o1,al]of[[.62,0,1],[.26,1.35,.95],[.17,-1.25,.9],[.11,2.2,.85]]){ink(WIND,.42,.76,al,er);strip(Array.from({length:n+1},(_,i)=>{const u=i/n,p=at(u*(1-abs(o1)*.05)+abs(o1)*.02,o1*w*(.55+.5*(1-u)));return[p[0],p[1],w*k*pr(u)*(1-f*.5)+.003]}))}teeth(4,(u,h,p,i)=>spike(WIND,p[0],p[1],p[2]+sg*1.05,w*(2.2+2*h),w*.32,er,i+sd))}
 else if(el===POISON){pen(e.M,e.E,0,.68,1,er);body(1,0,0);pen(e.X,e.X,0,2,.9,er);body(.28,.75,0);pen(e.W,e.W,0,2,1,er);body(.13,-.8,0);teeth(7,(u,h,p,i)=>spike(POISON,p[0],p[1]-w*.4*pr(u),-PI/2+(h-.5)*.3,w*(.9+2.1*h)*(.5+f*.9)*pr(u),w*.17*(.6+h),er,i))}
 else if(el===LIGHT){pen(e.M,e.E,.44,.76,1,er);body(.82,0,-.4);teeth(11,(u,h,p,i)=>{ink(LIGHT,.4,.74,1,er);const a=p[2]+sg*.38,l=w*(1.1+2.7*(i%2?h:h*.4))*pow(pr(u),.5);strip([[p[0],p[1],w*.16],[p[0]+cos(a)*l*.35,p[1]+sin(a)*l*.35,w*.2],[p[0]+cos(a)*l,p[1]+sin(a)*l,0]])});pen(e.W,e.E,.6,.8,1,er);body(.12,-1.5,0)}
 else if(el===EARTH){const m=o.m||11;for(let i=0;i<m;i++){const u=(i+.6)/m,p=at(u,(H1(i+sd)-.5)*w*.5),z=w*(.55+.75*H1(i*3+sd))*pow(pr(u),.6);spike(EARTH,p[0]-cos(p[2])*z*.6,p[1]-sin(p[2])*z*.6-f*f*.8,p[2]+sg*(.5+.5*H1(i)),z*1.8,z*.55,er,i)}ink(EARTH,.4,.75,.95,er);body(.16,-1.2,0)}
 else if(el===BLOOD){ink(BLOOD,.24,.72,1,er);body(1,0,-.4);pen(e.D,e.D,0,2,.8,er);body(.2,.72,0);teeth(8,(u,h,p,i)=>{const a=p[2]+sg*.7,l=w*(.8+1.6*h)*(1+f);spike(BLOOD,p[0],p[1],a,l,w*.3*(.5+h),er,i,sg*.2);if(h>.35){ink(BLOOD,.25,.7,1,er);const d=l*1.35+f*.3,x=p[0]+cos(a)*d,y=p[1]+sin(a)*d-f*f*.5,z=w*.26*h;strip([[x-cos(a)*z*2.4,y-sin(a)*z*2.4,0],[x-cos(a)*z*.4,y-sin(a)*z*.4,z*.7],[x+cos(a)*z*.6,y+sin(a)*z*.6,z*.62],[x+cos(a)*z*1.1,y+sin(a)*z*1.1,0]])}})}
 else{pen(e.M,e.E,.46,.78,1,er);body(.86,0,-.55);pen(W0,W0,0,2,1,er);body(.13,-1.15,0);ink(PHYS,.5,.8,.95,er*1.1);body(.09,1.5,0);body(.05,2.3,0)}}
// a swing = a blade on an arc. a0 -> a1 in radians, sq flattens it, tilt turns it
function swing(el,o,t){if(t<o.s-.012)return;const v=oC(inv(o.s-.012,o.h+.018,t)),f=inv(o.h+.01,o.e,t);if(f>=1)return;const sg=o.a0>o.a1?1:-1,hd=mix(o.a0,o.a1,v),ln=min(abs(o.a1-o.a0),o.len||3.0)*min(1,v*1.5)*(1-f*.3),tl=hd+sg*max(.12,ln),r=o.r*(1+f*.10),sq=o.sq||1,ct=cos(o.tilt||0),st=sin(o.tilt||0);
 blade(el,(u,k=0)=>{const a=mix(tl,hd,u),q=r+k,ux=cos(a)*q,uy=sin(a)*q*sq;return[o.x+ux*ct-uy*st,o.y+ux*st+uy*ct,atan2(sin(a)*(sq+.12),cos(a))+(o.tilt||0)]},o.w,f,o.sd||1,{sg,m:o.m})}
// a straight cut from A to B: the line opens in one frame and closes slowly
function cut(el,x0,y0,x1,y1,w,k,f,sd=0,sg=1){const a=atan2(y1-y0,x1-x0),n=a+PI/2,q=oE(k);if(q<=0)return;blade(el,(u,o=0)=>[mix(x0,mix(x0,x1,q),u)+cos(n)*o,mix(y0,mix(y0,y1,q),u)+sin(n)*o,n],w*(1-f*.6),f,sd,{lens:1,sg:sg,n:14,m:7})}
// upright ring, seen from the side
function vring(el,x,y,r,k,w=.08){if(k<=0||k>=1)return;ink(el,.42,.76,1,k*k);P.sd=2;const g=oE(k);strip(Array.from({length:26},(_,i)=>{const a=i/26*TAU,q=1;return[x+cos(a)*r*.34*g*q,y+sin(a)*r*g*q,w*pow(1-k,1.2)*(.5+.5*abs(sin(a)))]}),0,true)}
function puff(el,x,y,r,er=0,sd=0,dark=0){const e=EL[el];if(er>1||r<.02)return;P.sd=sd%7;const lump=(q,ox,oy)=>Array.from({length:24},(_,i)=>{const a=i/24*TAU,l=q*(.84+.20*abs(sin(a*2.5+sd)));return[x+ox+cos(a)*l,y+oy+sin(a)*l*.88]});pen(dark?e.E:e.M,dark?e.D:e.E,0,.80,1,er);fan(x,y,lump(r,0,0));pen(dark?e.X:e.W,e.M,0,2,dark?.6:.85,er);fan(x-r*.2,y+r*.22,lump(r*.46,-r*.2,r*.22))}

// impact: what a hit looks like, by element. k runs 0..1
function impact(el,x,y,r,k,sd=0,front=true){if(k<0||k>=1)return;const e=EL[el],g=oE(min(1,k*1.5)),er=gone(inv(.25,1,k));
 if(!front){if([ICE,EARTH,DARK,BLOOD,POISON,FIRE].includes(el))for(let i=0;i<7;i++){const a=i/7*TAU+H1(i+sd)*.6;spike(el,x+cos(a)*r*.08,y+sin(a)*r*.08,a,r*(.62+.6*H1(i*2+sd))*g,r*.115*(1+H1(i)),er,i+sd,(H1(i+3)-.5)*.3)}return}
 if(el===DARK){for(let i=0;i<8;i++){const a=i/8*TAU+H1(i+sd)*.5,l=r*(.5+.55*H1(i+sd))*g;pen(e.M,e.E,.5,.8,1,er);line(x+cos(a)*l*.3,y+sin(a)*l*.3,x+cos(a)*l*1.25,y+sin(a)*l*1.25,0,0,r*.045*(1-k))}burst(DARK,x,y,r*.62,k,6,1,sd);if(r>1.6)shock(DARK,x,y,r*g,.07*r,1,k)}
 else if(el===BOLT){for(let i=0;i<7;i++){const a=i/7*TAU+H1(i+sd),l=r*(.6+.6*H1(i*3+sd))*g;ink(BOLT,.42,.74,1,er);strip(zig(x,y,x+cos(a)*l,y+sin(a)*l,5,.14*r,i+sd+floor(T0*28)).map((q,j)=>[q[0],q[1],r*.065*(1-j/5.5)]))}burst(BOLT,x,y,r*.7,k,8,1,sd)}
 else if(el===LIGHT){pen(e.M,e.E,.45,.76,1,er);for(let i=0;i<4;i++){const a=i*PI/2,l=r*(i%2?1.25:.95)*g;line(x-cos(a)*.02,y-sin(a)*.02,x+cos(a)*l,y+sin(a)*l,r*.09*(1-k),0,r*.055*(1-k))}burst(LIGHT,x,y,r*.6,k,8,1,sd);for(let i=0;i<4;i++){const a=i*PI/2+PI/4,l=r*.72*g;ink(LIGHT,.4,.74,1,er);line(x+cos(a)*l*.6,y+sin(a)*l*.6,x+cos(a)*l*1.25,y+sin(a)*l*1.25,0,0,r*.05*(1-k))}}
 else if(el===WIND){for(let i=0;i<4;i++){const a=i/4*TAU+.5+k*1.2;spike(WIND,x+cos(a)*r*.12,y+sin(a)*r*.12,a,r*1.05*g,r*.13,er,i+sd)}burst(WIND,x,y,r*.55,k,6,1,sd)}
 else if(el===PHYS){burst(PHYS,x,y,r,k,7,1,sd);const a=.7+H1(sd)*1.2;pen(W0,e.E,.6,.82,1,er);for(const s of[a,a+PI/2+.2])line(x-cos(s)*r*g,y-sin(s)*r*g,x+cos(s)*r*g,y+sin(s)*r*g,0,0,r*.045*(1-k));if(r>1.35)shock(PHYS,x,y,r*.82*g,.05*r,1,k)}
 else{burst(el,x,y,r*(el===FIRE?.95:.72),k,el===ICE?6:7,1,sd);if(el===ICE)shock(el,x,y,r*1.0*g,.06*r,1,k);else if(el!==POISON){for(let i=0;i<9;i++){const a=i/9*TAU+H1(i+sd)*.5,l=r*(.75+.5*H1(i*2+sd))*g,z=r*.07*(1-k)*(.6+H1(i));ink(el,.36,.74,1,er);line(x+cos(a)*l*.72,y+sin(a)*l*.72,x+cos(a)*l*1.15,y+sin(a)*l*1.15,0,0,z)}}else for(let i=0;i<5;i++){const a=i*1.3+sd,l=r*(.7+.5*H1(i+sd))*g;ink(POISON,.2,.7,1,er);fan(x+cos(a)*l,y+sin(a)*l,ell(x+cos(a)*l,y+sin(a)*l,r*.10*(1-k),r*.10*(1-k),10))}}}
// eruption: a ring of the element's spikes around a point on the ground
function erupt(el,x,r,k,f,front,o={}){if(k<=0||f>=1)return;const n=o.n||15,H=o.h||1.8,g=oB(cl(k)),er=gone(f),fl=.2;for(let i=0;i<n;i++){const a=(i+.5*H1(i+7))/n*TAU,s=sin(a);if((s>0)===front)continue;const h=H1(i*2.9+(o.sd||0)),q=r*(.72+.34*H1(i+31)),px=x+cos(a)*q*min(1,k*1.4);spike(el,px,-.02+s*q*fl*.55,PI/2-cos(a)*(o.lean==null?.55:o.lean)*(.7+.5*h),H*(front?.62:1.08)*(.45+.75*h)*g*(1-f*(el===ICE||el===EARTH?.12:.45)),(o.w||.2)*(.7+.7*h),er,i+(o.sd||0),(el===FIRE||el===BLOOD?-cos(a)*.16:0))}
 }
// decal: what the element leaves on the ground
function decal(el,x,r,k,f,sd=0){if(k<=0||f>=1)return;const e=EL[el],g=oE(cl(k)),er=gone(f);P.sd=sd%7;const R0=r*g,sh=(q,fn,m=40)=>Array.from({length:m},(_,i)=>{const a=i/m*TAU,l=fn(a,i);return[x+cos(a)*R0*q*l,-.03+sin(a)*R0*q*l*.19]});
 if(el===POISON||el===BLOOD){const fn=a=>1+.10*sin(a*3+1+sd)+.08*sin(a*7+2.3)+.03*sin(a*4+T0*9);pen(e.E,e.D,0,.9,1,er);fan(x,-.03,sh(1.05,fn));pen(e.M,e.E,0,.86,1,er);fan(x,-.03,sh(.9,fn));pen(e.X,e.X,0,2,.85,er);fan(x+R0*.12,-.05,sh(.5,a=>1+.12*sin(a*4+sd)))}
 else if(el===EARTH||el===PHYS||el===DARK||el===FIRE){for(let i=0;i<9;i++){const a=i/9*TAU+H1(i+sd)*.5,l=R0*(.6+.55*H1(i*3+sd)),p=zig(x+cos(a)*.1,-.03,x+cos(a)*l,-.03+sin(a)*l*.19,5,.05,i+sd).map((q,j)=>[q[0],q[1],(el===EARTH?.075:.05)*(1-j/5)*(.4+.6*abs(cos(a)))]);el===EARTH?pen(VOID,e.M,0,.55,1,er):pen(e.M,e.E,.35,.7,1,er);strip(p)}}
 else if(el===BOLT)for(let i=0;i<7;i++){const a=i/7*TAU+.4,l=R0*(.7+.4*H1(i+sd));ink(BOLT,.4,.74,1,er);strip(zig(x,-.02,x+cos(a)*l,-.03+sin(a)*l*.24,7,.10,i*9+floor(T0*18)).map((q,j)=>[q[0],q[1],.085*(1-j/7.5)]))}
 else if(el===ICE){pen(e.M,e.E,0,.82,.9,er);fan(x,-.03,sh(1,(a,i)=>(i%2?.62:1)*(.75+.45*H1(i+sd)),22))}
 else{ink(el,.42,.76,1,er);strip(sh(1,()=>1).map(p=>[p[0],p[1],.05]),0,true);strip(sh(.8,()=>1).map(p=>[p[0],p[1],.022]),0,true)}}
// seal: our own magic circles, one geometry per element, drawn as it is cast
const SN=[3,6,5,4,8,7,4,3,4,5],SS=[1,1,2,1,3,3,1,1,1,2];
function seal(el,x,y,r,k,er=0,o={}){if(k<=0||er>1)return;const fy=o.fy||.2,fx=o.fx||1,rt=(o.rot==null?T0*.7:o.rot),n=SN[el],half=o.half,w=(o.w||1)*r*.034,e=EL[el],pt=(a,q)=>[x+cos(a)*r*q*fx,y+sin(a)*r*q*fy],ok=a=>half==null||(sin(a)<0)===half;
 const ring=(q,wd,fr)=>{const m=ceil(48*cl(fr));let run=[];for(let i=0;i<=m;i++){const a=i/48*TAU+PI*.02,ps=pt(a,q);if(!ok(a-.001)){if(run.length>1)strip(run);run=[];continue}run.push([ps[0],ps[1],wd*(fy<.5?.45+.55*abs(cos(a)):1)])}if(run.length>1)strip(run)};
 el===DARK?pen(e.M,e.E,.4,.74,1,er):ink(el,.42,.74,1,er);P.sd=1;ring(1,w*1.25,k*1.3);ring(.86,w*.5,k*1.2-.1);ring(.36,w*.7,k*1.4-.4);const g=inv(.35,1,k);if(g<=0)return;
 for(let i=0;i<n;i++){const a=i/n*TAU+rt,b=a+SS[el]/n*TAU,A=pt(a,.84),B=pt(b,.84),m=8;let run=[];for(let j=0;j<=m*g;j++){const u=j/m;let X=mix(A[0],B[0],u),Y=mix(A[1],B[1],u);if(el===BOLT&&j%8)X+=(j%2?1:-1)*r*.03;if(el===WIND||el===POISON||el===BLOOD){const z=sin(PI*u)*r*.18*(el===POISON?-1:1);X+=cos(a+(b-a)/2)*z*fx;Y+=sin(a+(b-a)/2)*z*fy}if(half!=null&&((Y-y)<0)!==half){if(run.length>1)strip(run);run=[];continue}run.push([X,Y,w*.6])}if(run.length>1)strip(run);
  if(ok(a)){const p=pt(a,.93),q=pt(a,1.18),z=pt(a,1.02);strip([[...p,0],[...z,w*1.4],[...q,0]])}}}
