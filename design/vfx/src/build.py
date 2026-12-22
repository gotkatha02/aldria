"""Build design/vfx/aldria_skill_vfx.html from the parts in this folder, the six first effects (../skill_vfx_6.html)
and the gem list (design/skills/skills.json).  usage: python3 design/vfx/src/build.py"""
import json,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
b=open('../skill_vfx_6.html',encoding='utf-8').read()
def cut(a,z): i=b.index(a); return b[i:b.index(z,i)]
S='// ===================================================================== '
s15=cut(S+'1.',S+'6.'); s6=cut(S+'6.',S+'7.'); s7=cut(S+'7.',S+'8.'); s9=cut('function render(){',S+'10.')
def r(t,a,c,n=1):
    assert t.count(a)==n,(t.count(a),a[:80]); return t.replace(a,c)
# elements 6-9
s15=r(s15,"ic:'M16 9A7 7 0 1 0 16.1 9Z","ic:'M16 9A7 7 0 1 0 16.1 9Z"); s15=r(s15,"C25 27 21 31 16 31Z'}];","C25 27 21 31 16 31Z'},\n {n:'เหล็ก',m:'#CBD6F0',e:'#3A4A86'},{n:'ลม',m:'#5FF0BE',e:'#0E6F78'},{n:'ดิน',m:'#E3A04E',e:'#5E3118'},{n:'เลือด',m:'#FF3A52',e:'#6A0826'},{n:'น้ำ',m:'#3C98FF',e:'#143A9E'}];")
s15=r(s15,"LIGHT=4,DARK=5;","LIGHT=4,DARK=5,PHYS=6,WIND=7,EARTH=8,BLOOD=9,WATER=10;")
s15=r(s15,"(a,i)=>.96+.15*(i%6)/5]","(a,i)=>.96+.15*(i%6)/5,a=>1,a=>1+.05*sin(a*3+T0*8)+.03*sin(a*7),(a,i)=>1+(i%4<2?.06:-.05)*(1+H1(i>>2)),a=>.94+.11*abs(sin(a*4+.6)),a=>.95+.08*sin(a*3+T0*6)+.04*sin(a*5+1)]")
# mirror and half-clip hooks
s15=r(s15,"const vt=(x,y,d)=>{if(vn>=MAXV)return;","let MX=null,CL=null,GH=null;\nconst vt=(x,y,d)=>{if(vn>=MAXV)return;if(MX)x=2*MX.x-x;")
s15=r(s15,"if(a){vt(a[0],a[1],1);","if(a&&!(CL&&((a[3]+b[3])*.5-CL.y-1e-4)*CL.s<0)){vt(a[0],a[1],1);")
s15=r(s15,"const pen=(m,e,core=.3,mid=.72,al=1,er=0,add=0)=>{P.m=m;","const pen=(m,e,core=.3,mid=.72,al=1,er=0,add=0)=>{if(GH){m=e=GH.m;core=0;mid=2;al=GH.al;er=GH.er}P.m=m;")
s15=r(s15,"function fan(cx,cy,p){","function fan(cx,cy,p){if(CL&&(cy-CL.y)*CL.s<0)return;")
s15=r(s15,"MAXV=42000","MAXV=60000")
# particles: leaves, petals, brown stones
s15=r(s15,"else{pen(VOID,s.M,0,.62);fan(p.x,p.y,q)}}","else if(p.s===EARTH){pen(s.M,s.E,0,.72);fan(p.x,p.y,q);pen(s.X,s.X,0,2);tri([p.x,p.y],q[0],q[1]);tri([p.x,p.y],q[1],q[2])}else{pen(VOID,s.M,0,.62);fan(p.x,p.y,q)}}\n else if(p.k===9||p.k===10){const w=p.rot,c1=cos(w),n1=sin(w),f=.35+.65*abs(sin(p.t*11+p.sd*9)),L=z*1.7;pen(s.M,s.E,p.k===9?.2:.26,.68);strip([[p.x-c1*L,p.y-n1*L,0],[p.x-c1*L*.2-n1*z*.3,p.y-n1*L*.2+c1*z*.3,z*.62*f],[p.x+c1*L*.35-n1*z*.2,p.y+n1*L*.35+c1*z*.2,z*(p.k===9?.5:.78)*f],[p.x+c1*L,p.y+n1*L,0]])}")
# hero: weapons, ghosts, poses
s6=r(s6,"dum={x:3.5,a:0,v:0,sx:0,sq:0};","dum={x:3.5,a:0,v:0,sx:0,sq:0,ox:0},dum2={x:0,a:0,v:0,sx:0,sq:0},dum3={x:0,a:0,v:0,sx:0,sq:0},cdx=0;")
s6=r(s6,"return hp={x,y,hip,nk,hd,hand,d,tip:[hand[0]+d[0]*1.5,hand[1]+d[1]*1.5],end:[hand[0]-d[0]*1.05,hand[1]-d[1]*1.05]}}",
"const w=K?K.w:'glaive',len=WL[w]||1.5,mz=/bow|gun|staff|lamp|glaive|lute/.test(w)?len:min(len,.35);return hp={x,y,hip,nk,hd,hand,d,len,tip:[hand[0]+d[0]*len,hand[1]+d[1]*len],muz:[hand[0]+d[0]*mz,hand[1]+d[1]*mz+(w==='gun'?.1:0)],end:[hand[0]-d[0]*1.05,hand[1]-d[1]*1.05]}}\nconst WL={glaive:1.5,katana:1.45,sword:1.25,spear:1.85,staff:1.2,lamp:1.05,axe:1.15,scythe:1.3,dagger:.62,bow:.42,gun:.72,fist:.18,lute:.8};")
s6=r(s6,"c.p.map((q,i)=>[q[0],q[1],wd[j][i]])","c.p.map((q,i)=>[q[0]+cdx,q[1],wd[j][i]])")
i=s6.index(" const hb=[hand[0]-d[0]*.62"); j=s6.index(" fan(hd[0],hd[1],ell(hd[0],hd[1],.215",i)
s6=s6[:i]+""" const w=K?K.w:'glaive',two=/glaive|spear|staff|lamp|axe|scythe|katana/.test(w),gr=w==='katana'?.3:.62,s1=[nk[0]+.12,nk[1]-.12],s2=[nk[0]-.14,nk[1]-.13],nx=-d[1],ny=d[0],B=(u,v)=>[hand[0]+d[0]*u+nx*v,hand[1]+d[1]*u+ny*v],BS=(p)=>strip(p.map(a=>[...B(a[0],a[1]),a[2]]));
 const dr=playing&&t<K.c?io(t/K.c):0,hb=two?B(-gr,0):w==='bow'?B(-.10-.62*dr,0):w==='gun'?(K.p.gun===2?B(.34,-.02):B(-.12,-.1)):w==='lute'?B(-.2,-.1):[mix(nk[0],hand[0],-.25)+.02,1.18-hero.cr*.4+y*0+(hero.fl||0)];limb(s2,hb,-.6,.5,.105,.085,.07);
 const shaft=(a,b,q=.036)=>BS([[a,0,0],[a+.12,0,q*1.4],[0,0,q],[b,0,q]]);
 if(w==='glaive'){shaft(-1.05,1.0);fan(...B(1.02,0),[B(.92,.1),B(1.1,.13),B(1.16,0),B(1.1,-.13),B(.92,-.1)]);BS([[1.02,.02,.05],[1.24,-.05,.125],[1.5,-.05,.135],[1.76,.03,.09],[1.99,.18,0]]);BS([[1.1,.02,.05],[1.16,.16,.045],[1.08,.33,0]])}
 else if(w==='katana'){BS([[-.42,0,.04],[.08,0,.045]]);BS([[.08,-.13,.03],[.08,.13,.03]]);BS([[.08,0,.05],[.5,-.05,.062],[1.0,-.03,.058],[1.38,.06,.04],[1.56,.15,0]])}
 else if(w==='sword'){BS([[-.26,0,.05],[.06,0,.045]]);BS([[.08,-.24,0],[.08,-.14,.05],[.08,.14,.05],[.08,.24,0]]);BS([[.08,0,.085],[.95,0,.075],[1.16,0,.05],[1.33,0,0]]);const q=[hb[0]+.08,hb[1]];fan(q[0],q[1],[[0,.52],[.24,.42],[.3,.05],[.16,-.36],[0,-.56],[-.16,-.36],[-.24,.05],[-.2,.42]].map(a=>[q[0]+a[0],q[1]+a[1]]))}
 else if(w==='spear'){shaft(-1.15,1.45,.034);BS([[1.4,0,.05],[1.55,0,.13],[1.75,0,.09],[2.1,0,0]]);BS([[1.42,-.2,0],[1.4,0,.05],[1.42,.2,0]])}
 else if(w==='staff'){shaft(-1.05,1.0,.038);BS([[.95,0,.05],[1.15,.2,.05],[1.4,.2,.045],[1.52,.04,0]]);BS([[.95,0,.05],[1.12,-.18,.045],[1.3,-.2,0]]);fan(...B(1.24,.0),[0,1,2,3,4,5].map(a=>B(1.24+cos(a*PI/3)*.11,sin(a*PI/3)*.11)))}
 else if(w==='lamp'){shaft(-1.05,1.05,.038);BS([[1.0,0,.045],[1.2,.05,.04],[1.24,.22,.03]]);const c=B(1.2,.06),q=c[0]+.02,z=c[1]-.40;line(c[0],c[1],q,z+.2,.02,.02);fan(q,z,[[-.09,.2],[.09,.2],[.17,.06],[.15,-.12],[.08,-.2],[-.08,-.2],[-.15,-.12],[-.17,.06]].map(a=>[q+a[0],z+a[1]]))}
 else if(w==='axe'){shaft(-.9,1.1,.045);fan(...B(1.0,.2),[B(.82,.03),B(.66,.42),B(.92,.52),B(1.22,.46),B(1.2,.03)]);fan(...B(1.0,-.16),[B(.84,-.03),B(.72,-.34),B(1.22,-.36),B(1.18,-.03)]);BS([[1.1,0,.05],[1.36,0,0]])}
 else if(w==='scythe'){shaft(-1.1,1.25,.036);BS([[1.2,.05,.07],[1.3,-.18,.12],[1.18,-.55,.11],[.88,-.85,.07],[.5,-.98,0]])}
 else if(w==='dagger'){for(const[o,q]of[[hand,1],[hb,.92]]){const e=q<1?[cos(hero.wa+.35),sin(hero.wa+.35)]:d,Z=(u,v)=>[o[0]+e[0]*u-e[1]*v,o[1]+e[1]*u+e[0]*v];strip([[...Z(-.2,0),.035],[...Z(.05,0),.04]]);strip([[...Z(.05,-.09),.025],[...Z(.05,.09),.025]]);strip([[...Z(.06,0),.055],[...Z(.4,-.02),.05],[...Z(.68,.04),0]])}}
 else if(w==='bow'){BS([[-.22,.92,0],[.06,.74,.04],[.14,.4,.05],[.04,0,.05],[.14,-.4,.05],[.06,-.74,.04],[-.22,-.92,0]]);const sx=-.10-.62*dr;for(const v of[.88,-.88]){const a=B(-.2,v),b=B(sx,0);line(a[0],a[1],b[0],b[1],.011,.011)}}
 else if(w==='gun'){if(K.p.gun===2){BS([[-.55,-.12,.075],[-.15,.0,.06],[.95,.07,.05]]);BS([[.3,.0,.055],[.62,.02,.055]])}else{BS([[-.08,-.12,.055],[.02,.06,.065],[.62,.1,.042]]);BS([[.02,.1,.085],[.2,.1,.085]])}}
 else if(w==='lute'){BS([[-.5,-.05,.0],[-.38,-.05,.17],[-.15,-.03,.22],[.05,0,.12],[.15,0,.04],[.75,.03,.035]]);BS([[.72,-.07,.03],[.92,.1,.03]])}
 else fan(hand[0],hand[1],ell(hand[0],hand[1],.12,.11,10));
 limb(s1,hand,-.6,.5,.11,.09,.075);
"""+s6[j:]
s6=r(s6,"const t=-.13-hero.lean*.5,c=cos(t),n=sin(t),Q","const tq=-.13-hero.lean*.5,c=cos(tq),n=sin(tq),Q")
# dummy at any place and size
s6=r(s6,"function drawDummy(){pen(0,0,0,2);const b=dum.x,A=-dum.a,","let dsc=1;function drawDummyAt(d,s){const o=dum;dum=d;dsc=s;drawDummy();dum=o;dsc=1}\nfunction drawDummy(){pen(0,0,0,2);const b=dum.x,A=-dum.a,")
s6=r(s6,"max(.02,-u*n+v*q*c)];const W=p=>strip(p.map(a=>[...G(a[0],a[1]),a[2]]));","max(.02,-u*n+v*q*c)].map((z,i)=>i?z*dsc:b+(z-b)*dsc);const W=p=>strip(p.map(a=>[...G(a[0],a[1]),a[2]*dsc]));")
s6=r(s6,'function stepCloth(dt,wind,pull){heroPts();',"let lastHX=null;function stepCloth(dt,wind,pull){heroPts();const jx=lastHX==null?0:hero.x-lastHX;lastHX=hero.x;if(abs(jx)>.22)for(const c of cloth)for(const q of c.p){q[0]+=jx;q[2]+=jx}")
s6+="""// an after-image of the hero in the element's colour
function ghost(x,fl,el,al,er,dir=1,pose=null,front=true){if(!front||er>1.02)return;const sv=Object.assign({},hero),h0=hp,c0=cdx,mx=MX;if(pose&&PS[pose])Object.assign(hero,PS[pose][1]);hero.x=x;hero.fl=fl;cdx=x-h0.x;heroPts();MX=dir<0?{x}:null;const e=EL[el];GH={m:el===DARK?e.M:e.X,al:al*.8,er};P.sd=x;drawHero();GH=null;MX=mx;cdx=c0;Object.assign(hero,sv);hp=h0}
"""
s15=r(s15,"EL[LIGHT].E=blend(","EL[EARTH].X=blend('#D98A36','#4a2413',.55);EL[EARTH].M=hexU('#EBA04A');EL[LIGHT].E=blend(")
s7=r(s7,"let cur=0,t=0,playing=false,J={},freeze=0,hitDone=false,rel=false,amp=0,flash=0,T0=0;","let cur=0,t=0,playing=false,J={},freeze=0,amp=0,flash=0,T0=0;")
s9=r(s9,"if(!playing)hero.x=cur===FIRE?dum.x-2.35:-S;hero.home=cur===FIRE?dum.x-2.35:-S;","if(!playing)hero.x=-S;hero.home=K&&K.melee?dum.x-K.melee:-S;dum2.x=mix(-S,dum.x,.40);dum3.x=mix(-S,dum.x,.70);")
s9=r(s9,"const f=EL[cur].L;","const f=EL[K.el].L;")
for a,c in(("K=new Float32Array(16)","KK=new Float32Array(16)"),("K.set([...l[4],l[3]],i*4)","KK.set([...l[4],l[3]],i*4)"),("gl.uniform4fv(u.uK,K)","gl.uniform4fv(u.uK,KK)")): s9=r(s9,a,c)
d=json.load(open('../../skills/skills.json',encoding='utf-8'))['gems']
data=[dict(id=x['id'][1:],name=x['name'],desc=x['description'],role=x['role'],th=x['role_th'],cls=x['from_class']) for x in d]
rx=json.load(open('../../ninja/ninja.json',encoding='utf-8'))['reactions']
data+=[dict(id='r%02d'%(i+1),name=x['name'],desc='ปฏิกิริยา '+' + '.join(x['pair'])+' '+x['text'],role='reaction',th='ปฏิกิริยาธาตุ',cls='นินจา') for i,x in enumerate(rx)]
js="'use strict';\n{\n"+s15+"let DATA="+json.dumps(data,ensure_ascii=False,separators=(',',':'))+";\n"+s6+s7+''.join(open(f,encoding='utf-8').read() for f in('1_kit.js','2_props.js','3_forms.js','4_forms.js','5_gems.js','6_run.js'))+s9+open('7_ui.js',encoding='utf-8').read()
js=r(js,"const POSE={","const PS0=0,POSE={")
h=open('page.html',encoding='utf-8').read().replace('/*JS*/',js)
open('../aldria_skill_vfx.html','w',encoding='utf-8').write(h); print(len(h))
