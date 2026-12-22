// render.js: วาดรูปทรงจาก model.js เป็นลายเส้นหมึกแบบเดียวกับแมพ  WebGL2 เป็นหลัก ถ้าเครื่องไม่มีใช้ Soft (JavaScript ล้วน)
// วัสดุ 239 = รูปทรงล่องหน: บังของที่อยู่ข้างหลังแต่ไม่มีสีและไม่มีเส้น ใช้เจาะช่องหน้าในฮู้ด
// จอ: u = x, w = y·sin30 + z·cos30 (หน่วยตัวละคร)  สามรอบ: ยิงรังสีใส่รูปทรง -> หาขอบ -> เติมสี ตีเส้น ลดขอบหยัก
(function () {
  const H = globalThis.AldriaHeroes, SP = 0.5, CP = Math.sqrt(3) / 2, SS = 2, NM = 240;
  const LINE = [0.8, 0.34, 0.2];                                     // ครึ่งความหนาเส้น: รอบตัว ระหว่างชิ้น รอยย่น
  const hx = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), mix = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v * (1 - t) + B[i] * t).toString(16).padStart(2, '0')).join(''); };
  const INK = '#33232d';
  // สีของทุกวัสดุ [เงา พื้น สว่าง]  c = สีประจำบาป hc = สีผม
  function palette(c, hc, D, look) {
    const soft = (q, t) => mix(q, '#8f7f78', t), r = (q, l, t) => [mix(q, '#43304f', t === undefined ? 0.27 : t), q, mix(q, '#f3e3c4', l || 0.16)]; c = soft(c, 0.14);
    const P = { 0: r('#e0b591', 0.16, 0.2), 2: r(soft(hc, 0.2)), 3: r(c), 4: ['#777588', '#a5a4b0', '#c6c3c4'], 5: r('#cb9c49', 0.28), 6: r('#5f5a70'), 7: r('#8a6247'), 8: r(mix(c, '#3f2540', 0.28)), 9: ['#a79c9c', '#cdc1b0', '#d8ccba'], 10: ['#8a8b98', '#b9bac0', '#d2d0cd'], 11: r(mix(c, '#f0dcb0', 0.26), 0.3), 12: r('#6b5044'), 13: r('#8d674b'), 14: r('#667f50'), 15: r('#94919b'), 16: r('#c4a266'), 17: r('#879a57'), 18: [INK, INK, INK], 19: ['#efe4d6', '#efe4d6', '#efe4d6'], 20: ['#d49a82', '#d49a82', '#d49a82'] };
    if (D && D.colors) { const q = D.colors(P, { color: look && look.color || c, hair: look && look.hairColor || hc, look, mix, ramp: r }); for (const m in q) P[m] = typeof q[m] === 'string' ? m >= 18 && m < 220 ? [q[m], q[m], q[m]] : r(q[m]) : q[m]; }      // แบบตัวละครเปลี่ยนสี และเพิ่มสีของตัวเองที่ช่อง 200-219 (เรียบ) 220-239 (มีเงา)
    const o = new Uint8Array(NM * 4 * 4); for (const m in P) P[m].forEach((q, i) => o.set([...hx(q), 255], (m * 4 + i) * 4)); o.set([...hx(D && D.ink || INK), 255], 3 * 4); return o;
  }
  // สีของไอเท็มแต่ละช่อง  paint = { helmet: { STEEL: '#54464f', GLOW: '#ffb52e' }, ... } -> { pal, maps }  maps[ช่อง][วัสดุ] = ช่องสีในตาราง  วัสดุที่ไม่ใส่สีใช้สีเดิม
  function paints(c, hc, paint, D, look) {
    const pal = palette(c, hc, D, look), maps = {}; let n = 24; for (const slot in paint || {}) { const t = maps[slot] = Array.from({ length: 24 }, (_, i) => i); for (const k in paint[slot]) { const m = H.MAT[k], q = paint[slot][k]; if (m === undefined) throw new Error('ไม่รู้จักวัสดุ ' + k); if (n >= 200) break; const s = mix(q, '#8f7f78', 0.07); (m >= 18 ? [q, q, q] : [mix(s, '#43304f', 0.27), s, mix(s, '#f3e3c4', 0.2)]).forEach((v, i) => pal.set([...hx(v), 255], (n * 4 + i) * 4)); t[m] = n++; } }
    return { pal, maps: paint ? maps : null };
  }
  // กรอบของรูปทรงทั้งหมดบนจอ [ซ้าย ล่าง ขวา บน]
  function bounds(M) { const b = M.b; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < M.n; i++) { const o = i * 32, u = b[o + 28], w = b[o + 29] * SP + b[o + 30] * CP, r = b[o + 31]; if (u - r < x0) x0 = u - r; if (u + r > x1) x1 = u + r; if (w - r < y0) y0 = w - r; if (w + r > y1) y1 = w + r; } return [x0 - 1, y0 - 1, x1 + 1, y1 + 1]; }

  // ---- ลวดลายบนผ้าและเกราะ (หน่วย = ขนาดลาย) สูตรเดียวกันทั้งสองตัววาด  t = ชนิดลาย q = น้ำหนักลาย 0-1  รายชื่อลายอยู่ที่ H.PAT ใน model.js
  // เก็บในรูปทรง: ช่อง 20 = สีที่สอง + 256 × ชนิด + 8192 × น้ำหนัก, 21 = ขนาด (ติดลบ = วางลายแบนตามแกน x), 22 กับ 3 = เลื่อนข้างกับตามยาว
  const PATTERN = `float h1(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
bool pat(int t,float q,vec2 p){vec2 i=floor(p),f=p-i;
if(t==1)return f.y<q;if(t==2)return f.x<q;if(t==3)return mod(i.x+i.y,2.)<.5;if(t==5){f=abs(f-.5);return f.x+f.y<q*.5;}
if(t==7)return fract(p.y+abs(f.x-.5))<q;if(t==9)return p.y>-(q+abs(f.x-.5));if(t==10)return p.y>-(q+.25+.25*sin(6.28318*p.x));
if(t==13)return f.x<q*.35||f.y<q*.35;if(t==20)return abs(fract(p.x+p.y)-.5)<q*.14||abs(fract(p.x-p.y)-.5)<q*.14;
if(t==6||t==16){p.y*=2.;float r=floor(p.y);p.x+=.5*mod(r,2.);f=vec2(abs(fract(p.x)-.5),p.y-r);float e=t==6?2.*sqrt(max(0.,.25-f.x*f.x)):1.-2.*f.x;return abs(f.y-e)<q*.4;}
if(t==12){float j=floor(p.x+.5);return p.y>-(q+(.35+h1(vec2(j,3.)))*pow(abs(f.x-.5)*2.,1.7));}
if(t==14){float a=abs(f.x-.5);return f.y<.1||(f.y>.17&&f.y<.21)||abs(f.y-.38-a*.3)<.05||a*.55+abs(f.y-.76)<q*.24;}
if(t==18){float s=p.y+.16*sin(p.x*4.),r=floor(s);return s-r<q*(.25+.75*abs(sin(p.x*1.9+r*2.4)));}
if(t==15||t==17){float a=9.,b=9.,id=0.;for(int k=0;k<9;k++){vec2 c=vec2(float(k%3)-1.,float(k/3)-1.),n=i+c;float h=h1(n);vec2 d=c+vec2(h,h1(n+7.7))-f;float l=dot(d,d);if(l<a){b=a;a=l;id=h;}else if(l<b)b=l;}a=sqrt(a);return t==15?sqrt(b)-a<q*.3:a<q*(.35+.5*id);}
p.x+=.5*mod(i.y,2.);i=floor(p);f=fract(p)-.5;if(t==4)return dot(f,f)<q*q*.25;float h=h1(i+3.1);if(h<.25)return false;f+=vec2(h1(i+9.)-.5,h1(i+17.)-.5)*.3;float l=length(f)/(.55+.45*h),a=atan(f.x,f.y)+h*6.;
if(t==8){float s=abs(fract(a*.7957747)-.5)*2.;return l<q*.5*mix(.4,1.,s*s);}if(t==11)return l<q*.5*(.5+.5*abs(cos(2.5*a)))&&l>q*.09;if(t==19)return l<q*.5&&length(f-vec2(.17,.09)*q*1.3)/(.55+.45*h)>q*.4;return false;}`;
  const fr = x => x - Math.floor(x), h1 = (x, y) => { let a = fr(x * 0.1031), b = fr(y * 0.1031), c = a; const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; return fr((a + b) * c); };
  function pat(t, q, x, y) {
    let i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j; const odd = n => ((n % 2) + 2) % 2;
    if (t === 1) return v < q; if (t === 2) return u < q; if (t === 3) return odd(i + j) < 0.5; if (t === 5) return Math.abs(u - 0.5) + Math.abs(v - 0.5) < q * 0.5; if (t === 7) return fr(y + Math.abs(u - 0.5)) < q; if (t === 9) return y > -(q + Math.abs(u - 0.5)); if (t === 10) return y > -(q + 0.25 + 0.25 * Math.sin(6.28318 * x)); if (t === 13) return u < q * 0.35 || v < q * 0.35; if (t === 20) return Math.abs(fr(x + y) - 0.5) < q * 0.14 || Math.abs(fr(x - y) - 0.5) < q * 0.14;
    if (t === 6 || t === 16) { y *= 2; const r = Math.floor(y); x += 0.5 * odd(r); u = Math.abs(fr(x) - 0.5); v = y - r; return Math.abs(v - (t === 6 ? 2 * Math.sqrt(Math.max(0, 0.25 - u * u)) : 1 - 2 * u)) < q * 0.4; }
    if (t === 12) return y > -(q + (0.35 + h1(Math.floor(x + 0.5), 3)) * (Math.abs(u - 0.5) * 2) ** 1.7); if (t === 14) { const a = Math.abs(u - 0.5); return v < 0.1 || v > 0.17 && v < 0.21 || Math.abs(v - 0.38 - a * 0.3) < 0.05 || a * 0.55 + Math.abs(v - 0.76) < q * 0.24; } if (t === 18) { const s = y + 0.16 * Math.sin(x * 4), r = Math.floor(s); return s - r < q * (0.25 + 0.75 * Math.abs(Math.sin(x * 1.9 + r * 2.4))); }
    if (t === 15 || t === 17) { let a = 9, b = 9, id = 0; for (let k = 0; k < 9; k++) { const cx = k % 3 - 1, cy = (k / 3 | 0) - 1, h = h1(i + cx, j + cy), l = (cx + h - u) ** 2 + (cy + h1(i + cx + 7.7, j + cy + 7.7) - v) ** 2; if (l < a) { b = a; a = l; id = h; } else if (l < b) b = l; } a = Math.sqrt(a); return t === 15 ? Math.sqrt(b) - a < q * 0.3 : a < q * (0.35 + 0.5 * id); }
    x += 0.5 * odd(j); i = Math.floor(x); u = x - i - 0.5; v = y - j - 0.5; if (t === 4) return u * u + v * v < q * q * 0.25; const h = h1(i + 3.1, j + 3.1); if (h < 0.25) return false; u += (h1(i + 9, j + 9) - 0.5) * 0.3; v += (h1(i + 17, j + 17) - 0.5) * 0.3; const z = 0.55 + 0.45 * h, l = Math.hypot(u, v) / z, a = Math.atan2(u, v) + h * 6;
    if (t === 8) { const s = Math.abs(fr(a * 0.7957747) - 0.5) * 2; return l < q * 0.5 * (0.4 + 0.6 * s * s); } if (t === 11) return l < q * 0.5 * (0.5 + 0.5 * Math.abs(Math.cos(2.5 * a))) && l > q * 0.09; if (t === 19) return l < q * 0.5 && Math.hypot(u - 0.221 * q, v - 0.117 * q) / z > q * 0.4; return false;
  }

  // ================= WebGL2 =================
  const HEAD = '#version 300 es\nprecision highp float;precision highp int;\n';
  const VS1 = HEAD + `in vec4 p0,p1,p2,p3,p4,p5,p6,p7;uniform vec4 box;flat out vec4 q0,q1,q2,q3,q4,q5,q6;out vec2 uv;
void main(){vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;uv=vec2(p7.x,p7.y*${SP}+p7.z*${CP.toFixed(8)})+c*p7.w;q0=p0;q1=p1;q2=p2;q3=p3;q4=p4;q5=p5;q6=p6;gl_Position=vec4((uv-box.xy)/box.zw*2.-1.,0.,1.);}`;
  const FS1 = HEAD + `flat in vec4 q0,q1,q2,q3,q4,q5,q6;in vec2 uv;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
const vec3 D=vec3(0.,${CP.toFixed(8)},-${SP});const vec3 L=vec3(-.5436,-.36824,.75402);vec3 N;
${PATTERN}
bool sphere(vec3 oa,vec3 rd,float r,out float t){float b=dot(oa,rd),h=b*b-dot(oa,oa)+r*r;if(h<0.)return false;t=-b-sqrt(h);N=(oa+rd*t)/r;return true;}
bool cone(vec3 ro,out float t){vec3 a=q1.xyz,b=vec3(q1.w,q2.xy);float ra=q2.z,rb=q2.w;vec3 oa=ro-a,rd=D;float k=q3.w,l=1.;vec3 n=q3.xyz;if(k>0.){oa+=n*(k-1.)*dot(oa,n);rd+=n*(k-1.)*dot(rd,n);l=length(rd);rd/=l;}
vec3 ba=b-a,ob=oa-ba;float rr=ra-rb,m0=dot(ba,ba),m1=dot(ba,oa),m2=dot(ba,rd),m3=dot(rd,oa),m5=dot(oa,oa),d2=m0-rr*rr;bool ok=false;t=1e9;
if(d2>1e-4){float k2=d2-m2*m2,k1=d2*m3-m1*m2+m2*rr*ra,k0=d2*m5-m1*m1+m1*rr*ra*2.-m0*ra*ra,h=k1*k1-k0*k2;if(h>=0.&&k2>1e-6){float s=(-sqrt(h)-k1)/k2,y=m1-ra*rr+s*m2;if(y>0.&&y<d2){t=s;N=normalize(d2*(oa+s*rd)-ba*y);ok=true;}}}
if(!ok){float s;vec3 n0;if(sphere(oa,rd,ra,s)){t=s;n0=N;ok=true;}if(sphere(ob,rd,rb,s)&&s<t){t=s;n0=N;ok=true;}N=n0;}
if(!ok)return false;if(q6.x>=0.){float s=dot(oa+rd*t,ba)/sqrt(m0);if(s<q6.y||s>q6.z)return false;}t/=l;if(k>0.)N=normalize(N+n*(k-1.)*dot(N,n));return true;}
bool solid(vec3 ro,float ty,out float t){vec3 X=vec3(q1.w,q2.xy),Y=vec3(q2.zw,q3.x),Z=q3.yzw,h=q4.xyz,v=ro-q1.xyz,o=vec3(dot(v,X),dot(v,Y),dot(v,Z)),d=vec3(dot(D,X),dot(D,Y),dot(D,Z)),n;float t1;
if(ty<1.5){vec3 a=o/h,b=d/h;float A=dot(b,b),B=dot(a,b),C=dot(a,a)-1.,q=B*B-A*C;if(q<0.)return false;q=sqrt(q);t=(-B-q)/A;t1=(-B+q)/A;n=(a+b*t)/h;}
else{h+=q4.w;vec3 m=1./(d+vec3(equal(d,vec3(0.)))*1e-6),a=-m*o,k=abs(m)*h,e=a-k,f=a+k;t=max(max(e.x,e.y),e.z);t1=min(min(f.x,f.y),f.z);if(t>t1)return false;n=-sign(d)*step(e.yzx,e)*step(e.zxy,e);}
int c=int(q6.x);if(c>=0){float oc=o[c],dc=d[c];dc=abs(dc)<1e-6?1e-6:dc;float a=(q6.y-oc)/dc,b=(q6.z-oc)/dc,lo=min(a,b),hi=max(a,b);if(lo>t){t=lo;n=vec3(0.);n[c]=-sign(dc);}if(min(t1,hi)<t)return false;}
N=normalize(X*n.x+Y*n.y+Z*n.z);return true;}
void main(){vec3 ro=vec3(uv.x,uv.y*${SP},uv.y*${CP.toFixed(8)})-D*200.;float t;if(!(q0.x<.5?cone(ro,t):solid(ro,q0.x,t)))discard;int m=int(q0.y+.5),c=m,kd=int(q6.w+.5);
if(q5.x>0.){int k=int(q5.x+.5),y=(k>>8)&31;vec3 h=ro+D*t-q1.xyz;vec2 w;if(q0.x<.5){vec3 ax=normalize(vec3(q1.w,q2.xy)-q1.xyz),s=normalize(cross(ax,q3.xyz));w=vec2(q3.w>1.01?dot(h,s):atan(dot(h,s),dot(h,q3.xyz))*q2.z,dot(h,ax));}else{vec3 o=vec3(dot(h,vec3(q1.w,q2.xy)),dot(h,vec3(q2.zw,q3.x)),dot(h,q3.yzw));w=vec2(q5.y<0.?o.x:atan(o.x,o.y)*q4.x,o.z);if(y==9||y==10||y==12)w.y=-w.y;}if(pat(y,float(k>>13)/127.,(w+vec2(q5.z,q0.w))/abs(q5.y)))c=k&255;}
float nl=dot(N,L);bool me=kd==1;float tone=kd==2?5.:nl<(me?-.02:-.08)?0.:me&&nl>.86?2.:1.;
float z=clamp(t/400.,0.,1.);gl_FragDepth=z;float q=z*65535.;float g=q0.z;o0=vec4((float(m)+1.)/255.,tone/255.,floor(q/256.)/255.,mod(floor(q),256.)/255.);o1=vec4(mod(g,256.)/255.,floor(g/256.)/255.,(float(c)+1.)/255.,clamp((nl+.15)/1.35,0.,1.));}`;
  const VSQ = HEAD + 'void main(){gl_Position=vec4(vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*4.-1.,0.,1.);}';
  const FS2 = HEAD + `uniform sampler2D A,B;uniform ivec2 sz;uniform int soft;out vec4 o;struct P{int m;int t;float z;int g;int c;};
P at(ivec2 p){if(p.x<0||p.y<0||p.x>=sz.x||p.y>=sz.y)return P(-1,0,1e6,0,0);vec4 a=texelFetch(A,p,0)*255.+.5,b=texelFetch(B,p,0)*255.+.5;int m=int(a.x)-1;if(m==239)m=-1;return P(m,int(a.y),m<0?1e6:(floor(a.z)*256.+floor(a.w))/65535.*400.,int(b.x)+int(b.y)*256,m<0?0:int(b.z));}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);P a=at(p);int k=9,w=0;for(int i=0;i<4;i++){P b=at(p+ivec2(i==0?1:i==2?-1:0,i==1?1:i==3?-1:0));int s=9;if(a.m<0){if(b.m>=0)s=0;}else if(b.m>=0){float d=a.z-b.z;if(a.t>3||b.t>3)s=9;else if(d>7.)s=1;else if(d>2.2)s=1;else if(d>=0.&&a.m!=b.m)s=a.m==0&&b.m==2?2:1;else if(d>1.1&&a.g!=b.g)s=2;}if(s<k){k=s;w=b.c;}}
if(soft>0&&k<9&&(a.m<0||a.t<4))a.t=min(8+w,255);o=vec4(float(a.c)/255.,float(a.t)/255.,float(k==9?0:k+1)/255.,soft>0?texelFetch(B,p,0).a:1.);}`;
  const FS3 = HEAD + `uniform sampler2D A,C;uniform int soft;uniform vec3 lw;uniform vec4 amb;uniform ivec2 sz;uniform vec2 taps[TAPS];out vec4 o;
ivec4 at(ivec2 p){return p.x<0||p.y<0||p.x>=sz.x||p.y>=sz.y?ivec4(0):ivec4(texelFetch(A,p,0)*255.+.5);}
vec3 tint(ivec4 a){vec3 b=texelFetch(C,ivec2(1,a.x-1),0).rgb;if(a.y>3&&a.y<8)return b;vec3 s=texelFetch(C,ivec2(0,a.x-1),0).rgb,h=texelFetch(C,ivec2(2,a.x-1),0).rgb,d=mix(s,vec3(.169,.106,.302),.24),e=mix(h,vec3(1.,.957,.769),.3);float q=floor(float(a.w)/255.*8.+.5)/8.*3.6;return q<1.?mix(d,s,q):q<2.?mix(s,b,q-1.):q<3.?mix(b,h,q-2.):mix(h,e,q-3.);}
void main(){ivec2 p=ivec2(gl_FragCoord.xy)*${SS};vec3 c=vec3(0.);float n=0.;int face=0,own=0;for(int i=0;i<${SS * SS};i++){ivec4 a=at(p+ivec2(i%${SS},i/${SS}));if(a.x>0){c+=soft>0?tint(a):texelFetch(C,ivec2(a.y&3,a.x-1),0).rgb;n+=1.;if(a.y>3&&a.y<8)face++;}}
float ink=0.;vec2 f=vec2(p)+${SS / 2}.;for(int i=0;i<TAPS;i++){ivec4 a=at(ivec2(floor(f+taps[i])));if(a.z>0){if(face>0&&a.z>1)continue;float v=clamp(lw[a.z-1]+.5-length(taps[i]),0.,1.);if(v>ink){ink=v;own=a.y>7?a.y-8:0;}}}
float cov=n/${SS * SS}.;c=n>0.?c/n:vec3(0.);vec3 q=texelFetch(C,ivec2(3,0),0).rgb;if(soft>0&&own>0)q=mix(texelFetch(C,ivec2(1,own-1),0).rgb,vec3(.173,.063,.094),.8);float al=max(cov,ink);if(al<=0.){o=vec4(0.);return;}vec3 r=mix(c,q,n>0.?ink:1.);r=mix(r,amb.rgb,amb.a);o=vec4(r*al,al);}`;
  class GL {
    constructor() {
      const cv = this.cv = document.createElement('canvas'), g = this.g = cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'low-power' }); if (!g) throw new Error('no webgl2');
      const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; }, prog = (v, f) => { const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, v)); g.attachShader(p, sh(g.FRAGMENT_SHADER, f)); for (let i = 0; i < 8; i++) g.bindAttribLocation(p, i, 'p' + i); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getShaderInfoLog(g.getAttachedShaders(p)[1]) || g.getProgramInfoLog(p)); return p; };
      this.p1 = prog(VS1, FS1); this.p2 = prog(VSQ, FS2); this.inks = {}; this.ink = n => this.inks[n] || (this.inks[n] = prog(VSQ, FS3.replace(/TAPS/g, n))); this.loc = (p, n) => p[n] || (p[n] = g.getUniformLocation(p, n)); this.buf = g.createBuffer(); this.vao = g.createVertexArray(); g.bindVertexArray(this.vao); g.bindBuffer(g.ARRAY_BUFFER, this.buf); g.bufferData(g.ARRAY_BUFFER, 32 * 4 * H.MAX, g.DYNAMIC_DRAW);
      for (let i = 0; i < 8; i++) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 4, g.FLOAT, false, 128, i * 16); g.vertexAttribDivisor(i, 1); } this.empty = g.createVertexArray(); this.pal = new Map(); this.w = this.h = 0; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; }); this.grow(256, 256);
    }
    tex(w, h) { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, w, h); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; }
    grow(w, h) {
      const g = this.g; w = Math.max(w, this.w); h = Math.max(h, this.h); if (w === this.w && h === this.h) return; this.w = w = Math.ceil(w / 64) * 64; this.h = h = Math.ceil(h / 64) * 64; this.cv.width = w; this.cv.height = h; (this.old || []).forEach(t => g.deleteTexture(t)); if (this.f1) { g.deleteFramebuffer(this.f1); g.deleteFramebuffer(this.f2); g.deleteRenderbuffer(this.rb); }
      const W = w * SS, Q = h * SS; this.a = this.tex(W, Q); this.b = this.tex(W, Q); this.c = this.tex(W, Q); this.old = [this.a, this.b, this.c]; this.f1 = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.f1); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.a, 0); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT1, g.TEXTURE_2D, this.b, 0); this.rb = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, this.rb); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, W, Q); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, this.rb); g.drawBuffers([g.COLOR_ATTACHMENT0, g.COLOR_ATTACHMENT1]);
      this.f2 = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.f2); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.c, 0);
    }
    palTex(P) { let t = this.pal.get(P); if (!t) { const g = this.g; t = this.tex(4, NM); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, 4, NM, g.RGBA, g.UNSIGNED_BYTE, P); this.pal.set(P, t); } return t; }
    // k = พิกเซลต่อหน่วย  คืน { cv, sx, sy, w, h, x, y } ส่วนของ canvas และตำแหน่งเทียบเท้า (พิกเซล)
    render(M, P, k, amb) {
      if (this.lost) throw new Error('lost'); const g = this.g, B = bounds(M), x = Math.floor(B[0] * k), y = Math.floor(B[1] * k), w = Math.min(2048, Math.ceil(B[2] * k) - x), h = Math.min(2048, Math.ceil(B[3] * k) - y); this.grow(w + 4, h + 4); const W = w * SS, Q = h * SS, U = (p, n) => this.loc(p, n);
      g.bindFramebuffer(g.FRAMEBUFFER, this.f1); g.viewport(0, 0, W, Q); g.enable(g.SCISSOR_TEST); g.scissor(0, 0, W, Q); g.enable(g.DEPTH_TEST); g.disable(g.BLEND); g.clearColor(0, 0, 0, 0); g.clearDepth(1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.useProgram(this.p1); g.uniform4f(U(this.p1, 'box'), x / k, y / k, w / k, h / k); g.bindVertexArray(this.vao); g.bindBuffer(g.ARRAY_BUFFER, this.buf); g.bufferSubData(g.ARRAY_BUFFER, 0, M.b, 0, M.n * 32); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, M.n);
      g.disable(g.DEPTH_TEST); g.bindVertexArray(this.empty); const bind = (i, t, p, n) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(U(p, n), i); };
      g.bindFramebuffer(g.FRAMEBUFFER, this.f2); g.useProgram(this.p2); bind(0, this.a, this.p2, 'A'); bind(1, this.b, this.p2, 'B'); g.uniform2i(U(this.p2, 'sz'), W, Q); g.uniform1i(U(this.p2, 'soft'), H.SOFT ? 1 : 0); g.drawArrays(g.TRIANGLES, 0, 3);
      const e = k * SS, n = e > 6.6 ? 200 : 48, p3 = this.ink(n); const LINE = H.LINE, lk = e + LINE[0] * 1000; if (lk !== this.lk) { this.lk = lk; const R = LINE[0] * e + 0.5, t = this.t = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const r = R * Math.sqrt(i / n), a = i * 2.39996; t[i * 2] = r * Math.cos(a); t[i * 2 + 1] = r * Math.sin(a); } }
      g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, w, h); g.scissor(0, 0, w + 4, h + 4); g.clear(g.COLOR_BUFFER_BIT); g.scissor(0, 0, w, h); g.useProgram(p3); g.uniform1i(U(p3, 'soft'), H.SOFT ? 1 : 0); const pal = this.palTex(P); bind(1, this.c, p3, 'A'); bind(0, pal, p3, 'C'); g.uniform2fv(U(p3, 'taps'), this.t); g.uniform3f(U(p3, 'lw'), Math.max(LINE[0] * e, 0.9), Math.max(LINE[1] * e, 0.7), Math.max(LINE[2] * e, 0.45)); g.uniform4f(U(p3, 'amb'), amb[0], amb[1], amb[2], amb[3]); g.uniform2i(U(p3, 'sz'), W, Q); g.drawArrays(g.TRIANGLES, 0, 3);
      return { cv: this.cv, sx: 0, sy: this.h - h, w, h, x, y: -(y + h) };
    }
  }

  // ================= ตัวสำรอง =================
  // raster() ไม่แตะ DOM: คืน { data, w, h, x, y } ใช้ในเทสต์ด้วย
  function raster(M, P, k, amb) {
    const s = 2, e = k * s, B = bounds(M), x = Math.floor(B[0] * k), y = Math.floor(B[1] * k), w = Math.ceil(B[2] * k) - x, h = Math.ceil(B[3] * k) - y, W = w * s, Q = h * s, N = W * Q, mat = new Uint8Array(N), cid = new Uint8Array(N), ton = new Uint8Array(N), grp = new Uint16Array(N), dep = new Float32Array(N).fill(1e6), b = M.b, L = [-0.5436, -0.36824, 0.75402];
    for (let i = 0; i < M.n; i++) {
      const o = i * 32, ty = b[o], m = b[o + 1], kd = b[o + 27], me = kd === 1, cu = b[o + 28], cw = b[o + 29] * SP + b[o + 30] * CP, R = b[o + 31], X0 = Math.max(0, Math.floor((cu - R) * e - x * s)), X1 = Math.min(W - 1, Math.ceil((cu + R) * e - x * s)), Y0 = Math.max(0, Math.floor((cw - R) * e - y * s)), Y1 = Math.min(Q - 1, Math.ceil((cw + R) * e - y * s)), f = b.subarray(o, o + 32), hit = ty < 0.5 ? coneHit(f) : solidHit(f, ty), wv = f[20] > 0 ? weave(f, ty) : null, alt = (f[20] & 255) + 1;
      for (let Y = Y0; Y <= Y1; Y++) { const v = (Y + y * s + 0.5) / e; for (let X = X0; X <= X1; X++) { const t = hit((X + x * s + 0.5) / e, v * SP, v * CP), j = Y * W + X; if (t < dep[j]) { dep[j] = t; mat[j] = m + 1; cid[j] = wv && wv((X + x * s + 0.5) / e, v * SP + Dy * t, v * CP + Dz * t) ? alt : m + 1; grp[j] = f[2]; const nl = nx * L[0] + ny * L[1] + nz * L[2]; ton[j] = kd === 2 ? 5 : nl < (me ? -0.02 : -0.08) ? 0 : me && nl > 0.86 ? 2 : 1; } } }
    }
    for (let j = 0; j < N; j++) if (mat[j] === 240) mat[j] = 0;
    const ink = new Float32Array(w * h), face = new Uint8Array(w * h), lw = H.LINE.map((q, i) => Math.max(q * k, [0.45, 0.35, 0.22][i])), acc = new Float32Array(w * h * 4); for (let j = 0; j < N; j++) if (mat[j]) { const p = ((j / W | 0) >> 1) * w + ((j % W) >> 1), c = ((cid[j] - 1) * 4 + (ton[j] & 3)) * 4; acc[p * 4] += P[c]; acc[p * 4 + 1] += P[c + 1]; acc[p * 4 + 2] += P[c + 2]; acc[p * 4 + 3]++; if (ton[j] > 3) face[p] = 1; }
    for (let Y = 0; Y < Q; Y++) for (let X = 0; X < W; X++) {
      const j = Y * W + X, a = mat[j] - 1; let c = 9; for (let q = 0; q < 4; q++) { const U = X + (q === 0) - (q === 2), V = Y + (q === 1) - (q === 3); if (U < 0 || V < 0 || U >= W || V >= Q) continue; const i = V * W + U, n = mat[i] - 1; if (n < 0) continue; if (a < 0) { c = 0; break; } if (ton[j] > 3 || ton[i] > 3) continue; const d = dep[j] - dep[i], z = d > 2.2 ? 1 : d >= 0 && a !== n ? (a === 0 && n === 2 ? 2 : 1) : d > 1.1 && grp[j] !== grp[i] ? 2 : 9; if (z < c) c = z; }
      if (c === 9) continue; const r = lw[c], gx = (X + 0.5) / s, gy = (Y + 0.5) / s; for (let v = Math.max(0, Math.floor(gy - r - 1)); v <= Math.min(h - 1, gy + r + 0.5); v++) for (let u = Math.max(0, Math.floor(gx - r - 1)); u <= Math.min(w - 1, gx + r + 0.5); u++) { const p = v * w + u; if (c && face[p]) continue; const q = r + 0.5 - Math.hypot(u + 0.5 - gx, v + 0.5 - gy); if (q > ink[p]) ink[p] = q > 1 ? 1 : q; }
    }
    const D = new Uint8ClampedArray(w * h * 4), I = P.subarray(12, 15); for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) { const p = v * w + u, n = acc[p * 4 + 3], q = n ? ink[p] : 1, al = Math.max(n / 4, ink[p]); if (!al) continue; const o = ((h - 1 - v) * w + u) * 4; for (let c = 0; c < 3; c++) D[o + c] = ((n ? acc[p * 4 + c] / n : 0) * (1 - q) + I[c] * q) * (1 - amb[3]) + amb[c] * 255 * amb[3]; D[o + 3] = al * 255; }
    return { data: D, w, h, x, y: -(y + h) };
  }
  let nx = 0, ny = 0, nz = 0; const Dy = CP, Dz = -SP;
  // จุดบนผิวตรงกับลายส่วนไหน  แท่ง: วัดตามยาวจากจุดต้น  ทรงตัน: วัดรอบแกน z  ลายชายผ้า (9 10 12) บนทรงตันมีชายอยู่ล่าง
  function weave(f, ty) {
    const t = f[20] >> 8 & 31, q = (f[20] >> 13) / 127, z = Math.abs(f[21]), du = f[22], dv = f[3]; if (ty < 0.5) { const a = [f[7] - f[4], f[8] - f[5], f[9] - f[6]], l = Math.hypot(...a) || 1, x = a.map(v => v / l), n = [f[12], f[13], f[14]]; let s = [x[1] * n[2] - x[2] * n[1], x[2] * n[0] - x[0] * n[2], x[0] * n[1] - x[1] * n[0]]; const m = Math.hypot(...s) || 1; s = s.map(v => v / m); const flat = f[15] > 1.01; return (px, py, pz) => { px -= f[4]; py -= f[5]; pz -= f[6]; const u = px * s[0] + py * s[1] + pz * s[2]; return pat(t, q, ((flat ? u : Math.atan2(u, px * n[0] + py * n[1] + pz * n[2]) * f[10]) + du) / z, (px * x[0] + py * x[1] + pz * x[2] + dv) / z); }; }
    const up = t === 9 || t === 10 || t === 12 ? -1 : 1, plane = f[21] < 0; return (px, py, pz) => { px -= f[4]; py -= f[5]; pz -= f[6]; const a = px * f[7] + py * f[8] + pz * f[9], b = px * f[10] + py * f[11] + pz * f[12], c = (px * f[13] + py * f[14] + pz * f[15]) * up; return pat(t, q, ((plane ? a : Math.atan2(a, b) * f[16]) + du) / z, (c + dv) / z); };
  }
  function coneHit(f) {
    const ax = f[4], ay = f[5], az = f[6], ra = f[10], rb = f[11], k = f[15] > 0 ? f[15] - 1 : 0, n0 = f[12], n1 = f[13], n2 = f[14], bx = f[7] - ax, by = f[8] - ay, bz = f[9] - az, dn = (Dy * n1 + Dz * n2) * k; let dx = n0 * dn, dy = Dy + n1 * dn, dz = Dz + n2 * dn; const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
    const rr = ra - rb, m0 = bx * bx + by * by + bz * bz, m2 = bx * dx + by * dy + bz * dz, d2 = m0 - rr * rr, k2 = d2 - m2 * m2, L = Math.sqrt(m0), clip = f[24] >= 0;
    return (px, py, pz) => {
      let x = px - ax, y = py - ay, z = pz - az; if (k) { const q = (x * n0 + y * n1 + z * n2) * k; x += n0 * q; y += n1 * q; z += n2 * q; } const m1 = bx * x + by * y + bz * z, m3 = dx * x + dy * y + dz * z, m5 = x * x + y * y + z * z; let t = 1e9, ok = false, X, Y, Z;
      if (d2 > 1e-4 && k2 > 1e-6) { const k1 = d2 * m3 - m1 * m2 + m2 * rr * ra, k0 = d2 * m5 - m1 * m1 + 2 * m1 * rr * ra - m0 * ra * ra, h = k1 * k1 - k0 * k2; if (h < 0 && k0 > 0 && m5 > (L + ra + rb) ** 2 * 400) return 1e9; if (h >= 0) { const s = (-Math.sqrt(h) - k1) / k2, v = m1 - ra * rr + s * m2; if (v > 0 && v < d2) { t = s; ok = true; X = d2 * (x + s * dx) - bx * v; Y = d2 * (y + s * dy) - by * v; Z = d2 * (z + s * dz) - bz * v; } } }
      if (!ok) { let h = m3 * m3 - m5 + ra * ra; if (h >= 0) { t = -m3 - Math.sqrt(h); ok = true; X = x + dx * t; Y = y + dy * t; Z = z + dz * t; } const u = x - bx, v = y - by, w = z - bz, c = u * dx + v * dy + w * dz; h = c * c - u * u - v * v - w * w + rb * rb; if (h >= 0) { const s = -c - Math.sqrt(h); if (s < t) { t = s; ok = true; X = u + dx * s; Y = v + dy * s; Z = w + dz * s; } } }
      if (!ok) return 1e9; if (clip) { const s = (m1 + m2 * t) / L; if (s < f[25] || s > f[26]) return 1e9; } if (k) { const q = (X * n0 + Y * n1 + Z * n2) * k; X += n0 * q; Y += n1 * q; Z += n2 * q; } const q = 1 / (Math.hypot(X, Y, Z) || 1); nx = X * q; ny = Y * q; nz = Z * q; return t / l;
    };
  }
  function solidHit(f, ty) {
    const A = f.subarray(7, 16), h = [f[16], f[17], f[18]], d = [0, 1, 2].map(i => Dy * A[i * 3 + 1] + Dz * A[i * 3 + 2]), box = ty > 1.5, c = f[24], o = [0, 0, 0], n = [0, 0, 0]; if (box) for (let i = 0; i < 3; i++) h[i] += f[19]; for (let i = 0; i < 3; i++) if (Math.abs(d[i]) < 1e-6) d[i] = 1e-6; const qa = (d[0] / h[0]) ** 2 + (d[1] / h[1]) ** 2 + (d[2] / h[2]) ** 2;
    return (px, py, pz) => {
      const x = px - f[4], y = py - f[5], z = pz - f[6]; for (let i = 0; i < 3; i++) { o[i] = x * A[i * 3] + y * A[i * 3 + 1] + z * A[i * 3 + 2]; n[i] = 0; } let t, t1;
      if (!box) { const B = o[0] * d[0] / (h[0] * h[0]) + o[1] * d[1] / (h[1] * h[1]) + o[2] * d[2] / (h[2] * h[2]), C = (o[0] / h[0]) ** 2 + (o[1] / h[1]) ** 2 + (o[2] / h[2]) ** 2 - 1; let q = B * B - qa * C; if (q < 0) return 1e9; q = Math.sqrt(q); t = (-B - q) / qa; t1 = (-B + q) / qa; for (let i = 0; i < 3; i++) n[i] = (o[i] + d[i] * t) / (h[i] * h[i]); }
      else { t = -1e9; t1 = 1e9; let j = 0; for (let i = 0; i < 3; i++) { const a = -o[i] / d[i], k = h[i] / Math.abs(d[i]); if (a - k > t) { t = a - k; j = i; } if (a + k < t1) t1 = a + k; } if (t > t1) return 1e9; n[j] = -Math.sign(d[j]); }
      if (c >= 0) { const a = (f[25] - o[c]) / d[c], b = (f[26] - o[c]) / d[c], lo = Math.min(a, b), hi = Math.max(a, b); if (lo > t) { t = lo; n[0] = n[1] = n[2] = 0; n[c] = -Math.sign(d[c]); } if (Math.min(t1, hi) < t) return 1e9; }
      const X = A[0] * n[0] + A[3] * n[1] + A[6] * n[2], Y = A[1] * n[0] + A[4] * n[1] + A[7] * n[2], Z = A[2] * n[0] + A[5] * n[1] + A[8] * n[2], q = 1 / (Math.hypot(X, Y, Z) || 1); nx = X * q; ny = Y * q; nz = Z * q; return t;
    };
  }
  class Soft { constructor() { this.soft = true; } render(M, P, k, amb) { const r = raster(M, P, k, amb), cv = document.createElement('canvas'); cv.width = r.w; cv.height = r.h; cv.getContext('2d').putImageData(new ImageData(r.data, r.w, r.h), 0, 0); return { cv, sx: 0, sy: 0, w: r.w, h: r.h, x: r.x, y: r.y }; } }
  let shared = null; const renderer = force => { if (force === 'soft') return shared && shared.soft ? shared : (shared = new Soft()); if (shared && !shared.lost) return shared; const had = shared; try { if (had) throw 0; shared = new GL(); } catch (e) { if (e && e.message) console.warn('AldriaHeroes: ใช้ตัววาดสำรอง', e.message); shared = new Soft(); } return shared; };
  Object.assign(H, { LINE, INK, palette, paints, raster, renderer, bounds, PROJ: { SP, CP } });
})();
