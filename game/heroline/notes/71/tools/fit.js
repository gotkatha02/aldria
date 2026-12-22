// fit.js — แตกคีย์คอมโบแล้วเวลาเพี้ยนไปนิดเดียวเทสต์ก็ไม่ผ่าน ตัวนี้ปรับ t ของคีย์ก่อนโดนและคีย์สุดท้ายให้ผลบวกเท่าเดิมทุกบิต แล้วเขียนกลับลง keys_two.js
//   node game/heroline/notes/71/tools/fit.js
const fs=require('fs'),F=require('path').join(__dirname,'../../../src/keys_two.js');const { H } = require('../../../tools/measure.js');const L=globalThis.AldriaHeroLine;let s=fs.readFileSync(F,'utf8');
const exact=(run,target)=>{let x=target-run;for(let i=0;i<8&&run+x!==target;i++)x+=target-(run+x);return x;};
const short=(x,ok)=>{for(let d=2;d<18;d++){const y=+x.toFixed(d);if(ok(y))return y;}return x;};
for(const id of Object.keys(L.KEYS)){const k=L.KEYS[id],w=H.weapon(id),p=s.indexOf('  K.'+id+' = {');if(p<0||!k.moves)continue;let pos=s.indexOf('moves: [',p);const end=s.indexOf('    cast: [',pos);
 k.moves.forEach((m,mi)=>{const o=w.moves[mi];let t=0;const marks=[];for(const q of o){if(q.fx)marks.push(t);t+=q.t;}const total=t;
  const ts=m.map(q=>q.t),fx=m.map((q,i)=>q.fx?i:-1).filter(i=>i>=0);if(fx.length!==marks.length)console.log(id,'C'+(mi+1),'จำนวน fx ไม่เท่าเดิม');
  // ก่อนโดน: ผลบวกถึงคีย์โดนต้องเท่าเดิม
  fx.forEach((i,n)=>{let run=0;for(let j=0;j<i-1;j++)run+=ts[j];const goal=marks[n];ts[i-1]=short(exact(run,goal),y=>run+y===goal);if(run+ts[i-1]!==goal)console.log('ไม่ลงตัว',id,mi,n);});
  let run=0;for(let j=0;j<ts.length-1;j++)run+=ts[j];ts[ts.length-1]=short(exact(run,total),y=>run+y===total);if(run+ts[ts.length-1]!==total)console.log('รวมไม่ลงตัว',id,mi);
  // คีย์โดนต้องยาวไม่น้อยกว่าเดิมที่ 0.05
  ts.forEach((v,i)=>{const a=s.indexOf('{ t: ',pos);const b=s.indexOf(',',a);if(a<0||a>end+400)throw Error('หาคีย์ไม่เจอ '+id+mi+i);const old=+s.slice(a+5,b);if(Math.abs(old-v)>0.012)console.log(id,'C'+(mi+1),'คีย์',i,old,'→',v);if(v<0.02)console.log('สั้นไป',id,mi,i,v);s=s.slice(0,a+5)+v+s.slice(b);pos=a+5;});
 });}
fs.writeFileSync(F,s);
