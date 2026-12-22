// ===================================================================== 7f. all gems: form, element, its own thing and numbers
const [Fi,Ic,Bo,Po,Li,Da,St,Wi,Ea,Bl,Wa]=[0,1,2,3,4,5,6,7,8,9,10],UP=PI/2,DN=-PI/2,GEM={};
const g=(id,form,el,p={},o={})=>GEM[id]={form,el,p,o};
// starter and swordsman
g('001','slash',St,{sw:'v',z:1.12,heavy:1});                  g('002','dash',Wi,{star:'leaf',w:.26});
g('003','slash',St,{sw:'m',z:1.2});               g('004','spin',St,{n:2,r:2.25,rows:[[1.2,1,.42,.06],[1.65,.6,.16,-.1]]},{T:.62});
g('005','aura',St,{pr:'katana',pa:UP,st:'rise',pz:.62});      g('006','aura',Li,{pr:'sword',pa:UP,st:'wpn'});
g('007','aura',Bl,{pr:'claw',st:'flare'});                    g('008','guard',Li,{st:'dome',sign:'shield'});
g('009','roar',Li,{pr:'horn',all:1,taunt:'eye'});             g('010','drop',Li,{pr:'sword',pa:DN,stay:1,z:1.35,ry:1.25,h:1.5},{c:.3,T:.95});
g('011','nova',Fi,{h:2.0});                                   g('012','thrust',St,{n:3});
g('013','shoot',Fi,{pr:'orb',z:.55,boom:1,br:1.25,bh:1.5,tw:.34});g('014','wall',Fi);
g('015','sig',Ic);                                            g('016','nova',Ic,{pr:'snow',h:2.0});
g('017','sig',Bo);                                            g('018','rain',Fi,{pr:'orb',els:[Fi,Ic,Bo,Wi,Ea],n:5,each:1,z:.8,iz:2.1,r:1.4,grow:1,final:1,fh:2.0},{gap:.13,shake:.1});
g('019','aura',Ic,{pr:'book',st:'orbit',op:'mana',pn:5,of:1});g('020','aura',Wi,{pr:'scope',st:'wave'});
g('021','shoot',St,{pr:'arrow',n:2,dy:[.28,-.18]});           g('022','shoot',St,{pr:'heavyarrow',z:.95,tw:.36,boom:1,br:.8,bh:.9});
g('023','shoot',Li,{pr:'star4',z:.95,m:'pierce',tw:.42,spiral:1},{c:.46,T:.95,shake:.08,stop:.07});g('024','rain',St,{pr:'arrow',stick:1,up:1,each:5,z:.62,dc:Ea});
g('025','shoot',St,{pr:'arrow',fan:5});                       g('026','shoot',Wi,{pr:'heavyarrow',z:.9,m:'pierce',spiral:1,tw:.4});
g('027','trap',Ea,{pr:'vine',cage:1,h:1.0,sn:9});             g('028','flurry',Da,{n:5});
g('029','slash',Po,{sw:'d'});                                 g('030','field',Po,{puffs:Po,pdk:0,h:.6,sn:7,r:2.2,pd:26});
g('031','blink',Da,{});                                       g('032','blink',Da,{veil:1,soft:1,pf:1,pr:'mask'},{T:1.35,shake:0,stop:0});
g('033','blink',Bl,{pf:1,sm:Da,pr:'knife',cuts:2});           g('034','slash',Li,{sw:'b',pr:'coin'});
// priest and paladin
g('035','heal',Li,{st:'beam',sign:'cross'});                  g('036','heal',Li,{st:'descend',pr:'heart',sign:'wing'},{T:1.3});
g('037','aura',Li,{pr:'crown',st:'rise'});                    g('038','aura',Wi,{pr:'boot',st:'rise'});
g('039','aura',St,{pr:'shield',st:'wave'});                   g('040','aura',Wi,{pr:'clover',st:'orbit',pn:4,of:1});
g('041','aura',Ic,{pr:'mana',st:'dance',op:'mana'});          g('042','beam',Li,{});
g('043','field',Li,{h:1.9,sn:14,r:2.2});                      g('044','aura',Li,{pr:'sun',st:'wpn'});
g('045','slash',St,{sw:'h',z:1.18,pr:'moon'});                g('046','shoot',St,{pr:'crescent',z:.01,wave:.95,m:'pierce'},{pose:'swing',T:.6});
g('047','spin',Wi,{n:2,r:2.4,rows:[[1.35,1,.40,.0],[1.35,.72,.12,.0]],pr:'moon',pn:1,ps:.01,z:1.1},{T:.7});g('048','dash',St,{star:'moon',w:.42});
g('049','counter',St);                                        g('050','aura',Ic,{pr:'drop',st:'wave'});
g('051','slash',Li,{sw:'d',life:Li});                         g('052','nova',Li,{cross:1,h:1.3,sn:12});
g('053','drop',Li,{pr:'sword',pa:DN,stay:1,z:2.3,ry:2.2,beams:1,h:2.0},{big:1});g('054','aura',Fi,{pr:'heart',st:'flare'});
g('055','chain',St,{pr:'roundshield',z:.5,back:1});           g('056','guard',St,{st:'egis',pr:'shield'});
g('057','aura',St,{pr:'roundshield',st:'orbit',pn:3,oz:.42,of:1});g('058','aura',Li,{pr:'chain',st:'link',op:'spirit'});
g('059','heal',Li,{st:'descend',pr:'palm'});
// dragoon
g('060','thrust',Fi,{L:4.4,pr:'dragon',z:1.05});              g('061','thrust',Fi,{n:5,drill:1});
g('062','dash',Fi,{trail:Fi,pr:'spear',pz:1.0,px:.9});        g('063','aura',St,{pr:'spear',pa:UP,st:'rise',pz:.6});
g('064','aura',Fi,{pr:'dragon',st:'flare',pz:.85});           g('065','cone',Fi,{pr:'dragon',pz:1.25,z:1.15,n:5});
g('066','leap',Fi,{pr:'dragon',pz:1.4});                      g('067','nova',Fi,{pr:'dragon',pz:1.5,r:2.9,h:2.5,sn:22},{big:1});
g('068','summon',Fi,{pr:'wyvern',z:1.35,air:2.7,atk:'shoot'});
// mage and warlock
g('069','chain',Bo,{arc:.3});                                 g('070','field',Bo,{zap:1,cloud:2,n:5,nospike:1,r:2.3},{gap:.2,shake:.06});
g('071','orbit',Ic,{pr:'drop',n:4,stay:1});                   g('072','orbit',Wi,{pr:'swirl',n:4,stay:1});
g('073','orbit',Fi,{pr:'flame',n:4,stay:1});                  g('074','orbit',Bo,{pr:'star4',n:7,z:.32});
g('075','rain',Fi,{els:[Fi,Ic,Wi],n:7,each:4,r:2.7,pr:'orb',z:.55,grow:1,iz:1.6,final:1,fh:2.7},{big:1,gap:.12});g('076','shoot',Fi,{pr:'spirit',pa:0,z:.6,boom:1,br:1.1,bh:1.7,tw:.3,arc:.6});
g('077','curse',Da,{pr:'flame',st:'burn',hop:1});             g('078','line',Da,{runner:'spirit',rn:6,fly:1,nospike:1,pz:.72,ry:.2},{run:.2});
g('079','aura',Fi,{pr:'lantern',st:'flare'});                 g('080','curse',Da,{pr:'skull',st:'chain'});
g('081','curse',Da,{pr:'eye',st:'mark',boom:1},{T:1.5,shake:.1});g('082','aura',Da,{pr:'book',st:'flare'});
g('083','summon',Da,{pr:'spirit',n:2,z:.72,air:1.75,atk:'shoot'});g('084','summon',Fi,{pr:'lantern',z:.75,air:1.75,atk:'shoot',halo:1,life:Bl});
// hunter and archer
g('085','aura',Li,{pr:'eye',st:'wave'});                      g('086','aura',Bo,{pr:'fist',st:'flare'});
g('087','trap',Fi,{pr:'bomb',st:Ea});                         g('088','trap',Ic,{pr:'snow',block:1,h:1.6});
g('089','rain',Fi,{pr:'bomb',n:3,each:1,z:.6,sl:0,upr:1,iz:2.6,r:2.0,grow:1,final:1},{gap:.14,shake:.12});g('090','shoot',St,{pr:'bullet',gun:2,m:'pierce',z:.8,tw:.3,fly2:'scope'},{c:.48,T:.95,shake:.09,stop:.09,fly:.05});
g('091','aura',Bl,{pr:'scope',st:'foe',op:'fang',of:1});      g('092','shoot',Wi,{pr:'arrow',fan:3,z:.7,tw:.26});
g('093','shoot',Wi,{pr:'leaf',z:.75,m:'pierce',tw:.34});      g('094','rain',Bo,{pr:'arrow',n:8,each:2,z:.65,stick:1,up:1},{gap:.075,shake:.08});
g('095','summon',St,{pr:'wolf',n:2,z:.95,atk:'lunge',x0:1.6,gap:1.7});g('096','fist',St,{pr:'wolfhead',z:1.7},{c:.24,T:.66,shake:.08,stop:.07});
g('097','line',Ic,{runner:'wolf',rn:5,nospike:1,pz:.85},{run:.2});g('098','summon',Bo,{pr:'hawk',z:.95,air:3.0,atk:'lunge'});
g('099','roar',St,{pr:'wolfhead',all:1,big:1,pz:.95},{shake:.05});g('100','aura',Ea,{pr:'claw',st:'flare'});
g('101','shoot',St,{pr:'fang',z:.85,tw:.3,boom:1,br:1.1,bh:1.3});g('102','curse',Bl,{pr:'scope',st:'mark'});
// assassin
g('103','aura',Bl,{pr:'dualknife',st:'dance',op:'knife'});    g('104','dash',St,{twin:1,pr:'fang',px:.8,pz:.6});
g('105','leap',Da,{pr:'meteor',pz:1.25,st:Da});               g('106','shoot',Po,{pr:'knife',fan:5,z:.6});
g('107','aura',Po,{pr:'drop',st:'wpn'});                      g('108','sig',Po);
g('109','blink',Wi,{veil:1,soft:1,pr:'leaf'},{T:1.35,shake:0,stop:0});                g('110','thrust',Bl,{L:3.2},{c:.09,T:.36});
g('111','curse',Po,{pr:'skull',st:'area',boom:1},{T:1.45,extra:1});
// ninja
g('112','return',St,{pr:'bigstar',z:1.05});                   g('113','shoot',St,{pr:'shuriken',fan:5,z:.42});
g('114','chain',St,{pr:'shuriken',z:.45});                    g('115','spin',St,{n:6,r:2.3,pr:'shuriken',pn:6,spinp:1,rows:[[1.25,1,.14,.05],[1.7,.75,.08,-.1]]},{T:1.1,pose:'burst',nospin:1});
g('116','shoot',Fi,{pr:'kunai',stick:1,boom:1,br:1.35,z:.62},{T:.95,boomAt:.42,shake:.06});g('117','cone',Fi,{n:3,w:.8,pr:'flame',pz:.4});
g('118','dash',Wi,{trail:Wi,w:.5,pr:'crescent',px:.9,pz:1.0});g('119','bolts',Bo,{n:3,at:[-1.3,1.2,0],pr:'bolt'});
g('120','summon',Da,{pr:'clone',n:2,z:1.0,atk:'lunge',gap:1.6});g('121','blink',Ea,{soft:1,to:-1.1,pf:1,pr:'log',pz:.95},{shake:0,stop:0});
g('122','field',Da,{me:1,puffs:Da,nospike:1,r:2.1,pd:20},{hs0:1,T:1.4});
// bishop
g('123','sig',Li);                                            g('124','field',Li,{pr:'cross',pn:9,h:1.0,sn:12,r:2.6,life:Li});
g('125','heal',Li,{st:'descend',pr:'sun',sign:'star4'},{T:1.4});g('126','aura',Li,{pr:'sword',pa:UP,st:'link',op:'sword',oa:UP});
g('127','aura',Wi,{pr:'boot',st:'song'});                     g('128','aura',Bo,{pr:'clock',st:'orbit',op:'star4',pn:6,oz:.26});
g('129','aura',St,{pr:'spear',pa:-.7,st:'foe',op:'shield',of:1});g('130','guard',Li,{st:'dome',sp:1,sign:'star4'});
g('131','guard',Li,{st:'wings'});                             g('132','aura',Ic,{pr:'mana',st:'rise',pp:'drop'});
g('133','beam',Li,{sky:1,prt:'crux',w:.5});                   g('134','curse',Li,{pr:'crux',st:'chain'});
g('135','aura',Li,{pr:'palm',st:'link',op:'wolf'});           g('136','aura',Fi,{pr:'horn',st:'song'});
// monk
g('137','fist',St,{pr:'palm',n:6},{gap:.055});                g('138','fist',St,{n:3},{gap:.095});
g('139','dash',Wi,{soft:1,air:2.1,pr:'feather',px:0,pz:.01},{fly:.24,T:.8,shake:0,stop:0});g('140','aura',Wi,{pr:'swirl',st:'flare'});
g('141','shoot',Wi,{pr:'swirl',z:.85,m:'pierce',tw:.42,spiral:1},{pose:'punch'});g('142','orbit',Wi,{pr:'orb',n:5,z:.36,stay:1});
g('143','fist',Wi,{pr:'palm',z:1.45});                        g('144','fist',Wi,{z:1.75,orbs:1},{c:.34,T:.85,shake:.1,stop:.09});
g('145','guard',St,{st:'iron'});
// moonblade
g('146','aura',St,{pr:'moon',st:'dance',op:'knife'});         g('147','rain',St,{pr:'sword',n:6,each:3,z:.72,sl:0,stick:1,r:2.0,dc:St},{gap:.09});
g('148','orbit',St,{pr:'katana',n:6,z:.62,up:1,sign:'moon'}); g('149','curse',Bl,{pr:'slashes',st:'mark'});
g('150','orbit',St,{pr:'orb',els:[Fi,Ic,Wi],n:3,stay:1,sign:'katana'});g('151','shoot',Bo,{pr:'crescent',z:.01,wave:.95,m:'pierce'},{pose:'swing',T:.6});
g('152','orbit',Ic,{pr:'sword',n:4,z:.68,up:1});              g('153','iai',St,{n:2});
g('154','slash',St,{sw:'du',z:1.05});
// berserker
g('155','spin',St,{n:6,r:2.2,z:1.45,life:Bl},{T:1.05});       g('156','slash',St,{sw:'v',z:1.32,pr:'axe',pa:UP,heavy:1},{c:.2,T:.56});
g('157','nova',Ea,{at:1,h:2.1,sn:15},{c:.46,T:1.0,pose:'slam',shake:.12});g('158','leap',Ea,{pr:'hammer',pa:DN,pz:1.3,h:2.1});
g('159','hook',Ea,{ty:'chain',pr:'axe',pz:.85});              g('160','aura',Ea,{pr:'hammer',pa:UP,st:'flare'});
g('161','roar',Fi,{all:1,pr:'horn'});                         g('162','roar',Ea,{pullin:1,taunt:'claw'});
// fire and ice mages
g('163','field',Fi,{pillar:1,r:1.35,sn:8,h:1.0,n:3});         g('164','field',Fi,{r:3.2,sn:30,h:2.1,w:1.35,n:5},{big:1});
g('165','nova',Fi,{r:2.8,sn:24,h:1.35,pr:'sun',pz:.6});       g('166','nova',Fi,{r:1.5,sn:13,h:3.0,lean:.25});
g('167','orbit',Fi,{pr:'spirit',n:3,z:.5,stay:1});            g('168','drop',Fi,{pr:'meteor',rot:1,sl:.75,z:1.55,ry:.8,stone:1,h:2.4},{big:1});
g('169','rain',Ic,{pr:'snow',each:5,z:.5,grow:1,sl:.7});      g('170','line',Ic,{h:2.5,sn:11,lean:.35},{shake:.09});
g('171','cone',Ic,{n:4,pr:'snow',pz:.45});                    g('172','nova',Ic,{at:1,r:1.7,h:2.8,sn:13,lean:.7});
g('173','guard',Ic,{st:'ice',boom:1,hitel:Ic});               g('174','wall',Ic,{h:2.6});
g('175','field',Ic,{r:3.2,sn:22,h:1.7,pr:'snow',fall:1,pn:16,pz2:.32,sp:1.6,n:5},{big:1});
// bard
g('176','aura',Wi,{pr:'notes2',st:'song'});                   g('177','aura',Fi,{pr:'campfire',st:'song'});
g('178','aura',Li,{pr:'star',st:'song'});                     g('179','spin',Fi,{n:5,r:2.0,pr:'torch',pn:2,ps:.55,z:1.1},{T:1.0});
g('180','aura',Li,{pr:'firefly',st:'dance',op:'star4'});      g('181','aura',Da,{pr:'mask',st:'foe',op:'mask',of:1});
g('182','hook',Ea,{ty:'whip'});                               g('183','chain',Li,{pr:'note',z:.5,arc:1.3});
g('184','rain',Wi,{pr:'notes2',upr:1,each:4,z:.46,sl:.15});   g('185','heal',Fi,{st:'lamp',pr:'campfire',off:1.55},{T:1.5});
// gunslinger
g('186','aura',Fi,{pr:'cylinder',st:'orbit',op:'bullet',pn:6});g('187','orbit',St,{pr:'bullet',els:[Fi,Ic,Wi],n:6,z:.34,stay:1,sign:'cylinder'});
g('188','shoot',St,{pr:'bullet',gun:1,n:6,z:.4,dy:[.2,-.22,.05,.32,-.1,.1]},{gap:.055,fly:.055,T:.62});g('189','chain',St,{pr:'bullet',z:.42,arc:.12});
g('190','shoot',Fi,{pr:'bullet',gun:2,fan:7,z:.3,tw:.13},{fly:.07});g('191','shoot',St,{pr:'bullet',gun:2,fan:5,z:.34,back:1},{fly:.065,shake:.06,T:.7});
g('192','shoot',Fi,{pr:'bomb',z:.55,arc:1.7,boom:1,br:1.5,smoke:Da,tw:.12},{pose:'throw',fly:.2,T:1.0,shake:.09});g('193','drop',Li,{pr:'star',sl:.7,z:1.15,ry:.7,rot:1,h:2.0},{c:.42,T:1.1});
// reaper
g('194','dash',Ic,{pr:'spirit',px:.1,pz:1.35,pal:.85});       g('195','aura',Da,{pr:'cloak',st:'flare',pz:.85});
g('196','slash',St,{sw:'s',life:Bl,z:1.08});                  g('197','slash',Da,{sw:'v',z:1.3,pr:'moon'},{c:.24,T:.62,shake:.09,stop:.08});
g('198','return',Da,{pr:'scythe',z:.95,pull:1});              g('199','hook',Da,{ty:'chain',pr:'scythe',pz:.95,nova:1},{T:.95,shake:.08});
g('200','field',Da,{me:1,whirl:1,nospike:1,r:2.4,pr:'spirit',pn:5,stand:1.6,pz2:.5,life:Bl});
// puppeteer
g('201','summon',St,{pr:'puppet',z:1.25});                    g('202','blink',St,{soft:1,pr:'puppet',pz:1.0},{shake:0,stop:0});
g('203','spin',St,{n:3,r:2.15,pr:'puppet',pn:3,ps:.6,rows:[[1.2,1,.07,.05],[1.45,.95,.06,-.05],[.9,.98,.06,.1],[1.7,.8,.05,0]]},{pose:'burst',nospin:1});g('204','hook',Da,{ty:'thread',pull:0,nova:1},{T:1.05,shake:.06});
g('205','wall',St,{threads:1});                               g('206','hook',St,{ty:'thread',pull:.95},{T:.85});
g('207','field',St,{threads:1,prb:'theatre',py:3.9,pz:1.5,nospike:1,r:2.8,pr:'puppet',pn:4,stand:1.05,pz2:.62});
// lantern folk
g('208','beam',Li,{pr:'lantern',pz:.55,n:3,w:.32});           g('209','sig',Fi);
g('210','summon',Fi,{pr:'torch',z:1.0,atk:'shoot',x0:1.7});   g('211','aura',Fi,{pr:'flame',st:'wave'});
g('212','heal',Li,{st:'lamp',pr:'lantern',off:1.5},{T:1.4});  g('213','heal',Li,{st:'descend',pr:'lantern'});
g('214','nova',Li,{pr:'sun',pz:1.25,r:3.0,sn:22,h:2.8,life:Li},{big:1});
g('215','heal',Fi,{st:'wisps',pr:'flame',scorch:1,pn:4});     g('216','guard',Fi,{st:'orbs'});
g('217','heal',Fi,{st:'wisps',pr:'flame',burst:1,scorch:1,pn:8});g('218','shoot',Fi,{pr:'flame',pa:DN,n:3,arc:1.0,alt:1,z:.45,boom:1,br:.9,bh:1.1},{fly:.17,gap:.1,T:.75});
g('219','curse',Fi,{pr:'flame',st:'burn'});                   g('220','field',Fi,{pr:'star4',pn:30,stand:1.3,sway:1,pz2:.3,nospike:1,r:3.2,life:Li,n:5,ps:.6},{big:1});
// crimson ronin
g('221','slash',Bl,{sw:'m',z:1.12});                          g('222','nova',Bl,{at:1,pr:'blossom',pw:1,pn:8,pf:1,h:1.7,r:1.9});
g('223','slash',Bl,{sw:'s',z:1.45,pr:'moon',life:Bl},{big:1}); g('224','spin',Bl,{n:2,r:2.2,z:1.3,life:Bl},{T:.75});
g('225','guard',Bl,{st:'blood',boom:1,sign:'drop'});
// tempest ronin
g('226','shoot',Wi,{pr:'crescent',z:.01,wave:1.0,m:'pierce'},{pose:'swing',T:.6});g('227','field',Wi,{me:1,whirl:1,nospike:1,r:2.1,pr:'leaf',pn:7});
g('228','flurry',Wi,{n:8,pr:'leaf'},{gap:.06});               g('229','dash',Wi,{twin:1,w:.36,star:'swirl'});
g('230','aura',Wi,{pr:'swirl',st:'dance',op:'leaf'});
// ninja (design/ninja): two of each school
g('231','shoot',Wa,{pr:'orb',z:.82,m:'pierce',tw:.46,spiral:1},{T:.7});g('232','guard',Ea,{st:'stone'},{T:1.6});
g('233','spin',Wi,{n:3,r:2.35,pr:'boot',pn:2,ps:.42,rows:[[1.0,1,.46,.02],[1.55,.85,.22,-.08],[.6,.9,.16,.1]]},{T:.95,shake:.05});g('234','fist',Ea,{pr:'fist',z:1.75,orbs:0},{c:.24,T:.8,shake:.1,stop:.09});
g('235','trap',Da,{pr:'eye',cage:1,eye:'eye',h:.9,sn:10,lean:.2},{T:1.9,shake:.03});g('236','curse',Da,{pr:'ofuda',pe:4,py:1.75,pz:.66,pa:-.12,st:'chain'},{T:1.6});
g('237','nova',Da,{at:1,pr:'mask',pz:1.0,r:2.4,h:2.3,sn:18},{T:.95,shake:.12,stop:.08});g('238','flurry',Da,{n:4},{gap:.13,T:1.05});
g('239','slash',Bo,{sw:'dh',z:1.22},{gap:.09,T:.5});g('240','flurry',Da,{n:8,pr:'crescent',fin:1},{big:1,gap:.1,T:1.8});
// elemental reactions (game/src/51_status.js)
g('r01','nova',Fi,{at:1,pr:'swirl',pz:1.2,r:2.3,h:2.4,sn:18},{c:.06,T:.62});g('r02','bolts',Bo,{n:1,at:[0]},{c:.05,T:.5});
g('r03','nova',Ic,{at:1,r:1.15,h:2.3,sn:10,lean:.35},{c:.05,T:.95});g('r04','nova',Ea,{at:1,r:1.45,h:1.35,sn:12},{c:.05,T:.7});
g('r05','trap',Wi,{pr:'leaf',cage:1,h:1.25,sn:11},{c:.02,T:1.45,wait:.1});g('r06','field',Ic,{puffs:Ic,nospike:1,r:2.1,pd:20,pdk:0},{hs0:1,T:1.5});
g('r07','nova',Fi,{at:1,r:1.05,h:1.0,sn:9,lean:.2},{c:.05,T:.8});                                                              // the flames of lava
// who holds what
const WP={'นักธนู':'bow','เรนเจอร์':'bow','นักล่าหมาป่า':'bow','มือปืน':'gun','อัศวิน':'sword','พาลาดิน':'sword','อัศวินมังกร':'spear','พระ':'staff','บิชอป':'staff','นักพรต':'fist','โจร':'dagger','นักฆ่า':'dagger','นินจา':'dagger','จอมเวท':'staff','อาร์คเมจ':'staff','จอมเวทไฟ':'staff','จอมเวทน้ำแข็ง':'staff','วอร์ล็อกตะเกียง':'lamp','ผู้จุดตะเกียง':'lamp','ผู้เลี้ยงดวงไฟ':'lamp','นักดาบ':'katana','นักเดินทาง':'katana','ซามูไร · Moonblade':'katana','ซามูไรเลือด · Crimson Ronin':'katana','ซามูไรลม · Tempest Ronin':'katana','เบอร์เซิร์กเกอร์':'axe','ยมทูต':'scythe','นักเชิดหุ่น':'fist','นักกวี':'lute'};
for(const d of DATA){const q=GEM[d.id];if(!q)throw new Error('no effect for '+d.id);q.w=q.o.w||WP[d.cls];if(q.form==='shoot'&&/arrow|leaf|star4|fang/.test(q.p.pr||''))q.w='bow';if(q.p.gun)q.w='gun';if(q.form==='sig')q.w='glaive';if(q.form==='fist')q.w='fist';if(q.form==='roar')q.w=q.w||'fist'}
