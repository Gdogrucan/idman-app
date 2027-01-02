// Hareket karikatürleri: sıfırdan kodla çizilir. Çalıştırınca toon/*.svg (mavi) ve toon/turuncu/*.svg yeniden üretilir.
import { writeFileSync, mkdirSync } from 'node:fs';
const K='#1b1b1b',SK='#f2b48c',SH='#ff5a1f',PT='#2d3a55',M='#8d939c',MD='#5b616b',W='#fff';
// kalın, konturlu uzuv
const L=(p,w,c)=>{const d='M'+p.map(q=>q.join(' ')).join('L');return `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w+8}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`};
const R=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${K}" stroke-width="4"/>`;
const C=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${K}" stroke-width="4"/>`;
const P=(d,c)=>`<path d="${d}" fill="${c}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`;
const arm=(s,e,h,sleeve=.45)=>{const m=[s[0]+(e[0]-s[0])*sleeve,s[1]+(e[1]-s[1])*sleeve];return L([s,e,h],23,SK)+L([s,m],29,SH)+C(h[0],h[1],15,SK)};
const headS=(x,y,eff)=>`<g transform="translate(${x} ${y})">${P('M-12 26L-12 48L14 48L12 26Z',SK)}${C(0,0,36,SK)}<path d="M-35 -8C-38 -48 30 -52 35 -12C15 -20 5 -20 -8 -16C-10 -4 -18 4 -24 8C-30 4 -34 0 -35 -8Z" fill="#4a2c1a" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M-35 -12C-10 -24 15 -24 36 -13L36 -3C15 -13 -10 -13 -35 0Z" fill="#fff" stroke="${K}" stroke-width="3"/>${P('M34 0Q48 8 33 13',SK)}<ellipse cx="19" cy="4" rx="4" ry="6" fill="${K}"/><ellipse cx="-10" cy="8" rx="6" ry="9" fill="${SK}" stroke="${K}" stroke-width="3"/>${eff?`<path d="M14 21Q22 15 29 20" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/><path d="M12 -5L25 -3" stroke="${K}" stroke-width="4" stroke-linecap="round"/><path d="M-46 -30q-10 12 0 16q10 -4 0 -16z" fill="#7cc7ff" stroke="${K}" stroke-width="2.5"/>`:`<path d="M12 18Q20 27 29 18" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>`}</g>`;
const headF=(x,y,eff)=>`<g transform="translate(${x} ${y})">${P('M-13 26L-13 48L13 48L13 26Z',SK)}${C(-37,4,8,SK)}${C(37,4,8,SK)}${C(0,0,37,SK)}<path d="M-37 -6C-40 -54 40 -54 37 -6C20 -20 -20 -20 -37 -6Z" fill="#4a2c1a" stroke="${K}" stroke-width="4"/><path d="M-37 -10C-18 -23 18 -23 37 -10L37 0C18 -12 -18 -12 -37 0Z" fill="#fff" stroke="${K}" stroke-width="3"/><ellipse cx="-13" cy="6" rx="4.5" ry="6.5"/><ellipse cx="13" cy="6" rx="4.5" ry="6.5"/><path d="M-3 13Q0 17 4 13" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/><path d="${eff?'M-9 25Q0 19 9 25':'M-12 21Q0 32 12 21'}" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>${eff?`<path d="M-20 -5L-8 -2M20 -5L8 -2" stroke="${K}" stroke-width="4" stroke-linecap="round"/><path d="M52 -26q-10 12 0 16q10 -4 0 -16z" fill="#7cc7ff" stroke="${K}" stroke-width="2.5"/>`:''}</g>`;
const shoe=(x,y)=>P(`M${x-16} ${y-14}L${x+10} ${y-14}Q${x+36} ${y-6} ${x+36} ${y+10}L${x-18} ${y+10}Z`,W)+`<path d="M${x-18} ${y+10}H${x+36}" stroke="${SH}" stroke-width="5"/>`;
const stack=(x,y,n)=>R(x,y,64,330,8,MD)+Array.from({length:9},(_,i)=>R(x+10,y+(i<n?140:190)+i*15,44,14,2,i<n?SH:M)).join('');
const svg=b=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-125 0 690 460" width="690" height="460"><rect x="-125" width="690" height="460" fill="#fff3e8"/><ellipse cx="220" cy="432" rx="195" ry="12" fill="#f0d9c5"/>${b}</svg>`;
const arrow=(x1,y1,x2,y2)=>{const a=Math.atan2(y2-y1,x2-x1),h=(t)=>`${x2-17*Math.cos(a+t)} ${y2-17*Math.sin(a+t)}`;return `<path d="M${x1} ${y1}L${x2} ${y2}M${h(.6)}L${x2} ${y2}L${h(-.6)}" fill="none" stroke="${SH}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`};
const chest=e=>{const s=[178,196],el=e?[258,204]:[158,252],h=e?[330,204]:[232,216];return svg(
 stack(30,95,e?4:0)+R(104,160,24,150,10,K)+R(108,300,110,22,10,K)+R(140,322,22,100,4,M)+R(95,412,150,14,6,M)+
 L([[78,110],[h[0]-30,120],[h[0],150],[h[0],h[1]+22]],10,M)+
 L([[170,290],[262,296],[268,400]],34,SK)+L([[170,290],[250,295]],42,PT)+shoe(268,412)+
 P('M138 176Q172 160 204 178Q216 230 200 300L142 300Q128 236 138 176Z',SH)+headS(178,118,e)+
 L([[h[0],h[1]-26],[h[0],h[1]+26]],10,K)+arm(s,el,h)+(e?'':arrow(275,250,345,250)))};
const lat=e=>{const y=e?212:78,b=y;const A=(q)=>{const s=[220+q*48,212],el=e?[220+q*88,270]:[220+q*82,142],h=[220+q*(e?92:112),b];return arm(s,el,h)};return svg(
 R(196,20,48,16,6,MD)+L([[220,36],[220,b-6]],3,K)+R(60,20,18,405,5,M)+R(362,20,18,405,5,M)+R(60,14,320,16,6,M)+
 R(168,338,104,22,10,K)+R(208,360,24,62,4,M)+
 L([[196,330],[158,346],[156,404]],34,SK)+L([[244,330],[282,346],[284,404]],34,SK)+L([[198,330],[162,345]],42,PT)+L([[242,330],[278,345]],42,PT)+
 P('M130 414q0 -20 22 -20q22 0 22 20l0 8h-44z',W)+P('M266 414q0 -20 22 -20q22 0 22 20l0 8h-44z',W)+R(138,312,164,20,10,K)+
 P('M166 200Q220 178 274 200Q270 262 256 316L184 316Q170 262 166 200Z',SH)+
 (e?headF(220,136,e)+L([[96,b+8],[120,b],[320,b],[344,b+8]],9,MD)+A(-1)+A(1):L([[84,b+8],[108,b],[332,b],[356,b+8]],9,MD)+A(-1)+A(1)+headF(220,140,e)+arrow(330,215,330,275)))};
const tri=e=>{const s=[170,166],el=[160,240],h=e?[196,306]:[232,212];return svg(
 stack(336,80,e?3:0)+R(300,34,100,18,6,MD)+C(262,50,20,M)+R(262,34,60,14,5,MD)+L([[250,58],[h[0]+2,h[1]-12]],3,K)+
 L([[166,290],[178,350],[158,408]],34,SK)+L([[166,290],[176,336]],44,PT)+shoe(154,416)+
 L([[166,290],[188,350],[196,408]],34,SK)+L([[166,290],[186,338]],44,PT)+shoe(196,416)+
 P('M134 150Q168 132 198 152Q212 210 192 298L140 298Q124 214 134 150Z',SH)+headS(178,90,e)+
 L([[h[0],h[1]-12],[h[0]-10,h[1]+22]],8,'#d9c08a')+L([[h[0],h[1]-12],[h[0]+16,h[1]+20]],8,'#d9c08a')+arm(s,el,h)+(e?'':arrow(272,235,250,300)))};

const legsF=R(208,360,24,62,4,M)+L([[196,330],[158,346],[156,404]],34,SK)+L([[244,330],[282,346],[284,404]],34,SK)+L([[198,330],[162,345]],42,PT)+L([[242,330],[278,345]],42,PT)+P('M130 414q0 -20 22 -20q22 0 22 20l0 8h-44z',W)+P('M266 414q0 -20 22 -20q22 0 22 20l0 8h-44z',W);
const torsoF=P('M166 200Q220 178 274 200Q270 262 256 326L184 326Q170 262 166 200Z',SH);
const seatF=R(162,322,116,20,10,K);
const G=(t,b)=>`<g transform="${t}">${b}</g>`;
const row=e=>{const s=[132,200],el=e?[96,262]:[190,226],h=e?[172,250]:[262,240];return svg(
 stack(352,95,e?4:0)+C(346,240,16,M)+L([[338,240],[h[0]+14,h[1]]],3,K)+R(50,306,150,20,10,K)+R(100,326,22,98,4,M)+R(60,414,280,12,6,M)+R(318,300,16,100,6,MD)+
 L([[124,290],[212,272],[288,344]],34,SK)+L([[124,290],[204,274]],42,PT)+G('translate(296 342) rotate(-58)',shoe(0,0))+
 P('M94 184Q126 166 158 184Q170 240 156 304L98 304Q82 240 94 184Z',SH)+headS(134,124,e)+L([[h[0]+4,h[1]-20],[h[0]+4,h[1]+20]],9,K)+arm(s,el,h)+(e?'':arrow(262,186,196,186)))};
const press=e=>{const y=e?70:196;const A=q=>{const s=[220+q*48,212],el=e?[220+q*92,146]:[220+q*92,268],h=[220+q*(e?76:98),y];return arm(s,el,h)};const lever=q=>L([[220+q*168,250],[220+q*150,y+6],[220+q*(e?52:74),y]],10,M);return svg(
 R(42,120,18,305,5,M)+R(380,120,18,305,5,M)+R(174,150,92,180,14,K)+legsF+seatF+torsoF+lever(-1)+lever(1)+headF(220,140,e)+A(-1)+A(1)+(e?'':arrow(220,86,220,30)))};
const headB=(x,y)=>`<g transform="translate(${x} ${y})">${P('M-13 26L-13 48L13 48L13 26Z',SK)}${C(-37,4,8,SK)}${C(37,4,8,SK)}${C(0,0,37,SK)}<path d="M-37 2C-42 -54 42 -54 37 2C30 26 -30 26 -37 2Z" fill="#4a2c1a" stroke="${K}" stroke-width="4"/><path d="M-37 -10C-18 -1 18 -1 37 -10L37 1C18 10 -18 10 -37 1Z" fill="#fff" stroke="${K}" stroke-width="3"/></g>`;
const revpec=e=>{const hx=e?166:52,y=208;const A=q=>arm([220+q*50,212],[220+q*(e?108:86),e?212:222],[220+q*hx,y]);const lv=q=>L([[220,46],[220+q*hx,58],[220+q*hx,y+24]],10,M);return svg(
 R(196,30,48,392,8,MD)+lv(-1)+lv(1)+(e?'':A(-1)+A(1))+R(180,180,80,130,12,K)+legsF+seatF+torsoF+(e?A(-1)+A(1):'')+headB(220,140)+(e?'':arrow(150,268,84,268)+arrow(290,268,356,268)))};
const face=e=>{const s=[170,166],el=e?[112,142]:[226,152],h=e?[222,122]:[286,128];return svg(
 stack(352,80,e?3:0)+C(340,104,18,M)+L([[334,106],[h[0]+24,h[1]-3]],3,K)+
 L([[166,290],[178,350],[158,408]],34,SK)+L([[166,290],[176,336]],44,PT)+shoe(154,416)+L([[166,290],[188,350],[196,408]],34,SK)+L([[166,290],[186,338]],44,PT)+shoe(196,416)+
 P('M134 150Q168 132 198 152Q212 210 192 298L140 298Q124 214 134 150Z',SH)+headS(170,84,e)+
 L([[h[0]+26,h[1]-3],[h[0]-6,h[1]-14]],8,'#d9c08a')+L([[h[0]+26,h[1]-3],[h[0]-4,h[1]+10]],8,'#d9c08a')+arm(s,el,h)+(e?'':arrow(316,196,250,196)))};
const lateral=e=>{const A=q=>{const s=[220+q*50,212],el=e?[220+q*112,208]:[220+q*70,268],h=e?[220+q*164,206]:[220+q*72,320];return L([[220+q*50,212],e?[220+q*150,176]:[220+q*104,300]],10,M)+arm(s,el,h)+G(`translate(${e?220+q*112:220+q*90} ${e?184:262}) rotate(${e?90:q*-14})`,R(-11,-30,22,60,9,K))};return svg(
 R(62,150,18,275,5,M)+R(360,150,18,275,5,M)+R(62,150,316,14,6,M)+R(174,150,92,180,14,K)+legsF+seatF+torsoF+headF(220,140,e)+A(-1)+A(1)+(e?'':arrow(28,262,14,200)+arrow(412,262,426,200)))};
const backx=e=>{const hip=[206,268],a=(e?46:142)*Math.PI/180,u=[Math.sin(a),-Math.cos(a)],n=[-u[1],u[0]],at=(t,k=0)=>[hip[0]+u[0]*t+n[0]*k,hip[1]+u[1]*t+n[1]*k];const sh=at(104,4);return svg(
 L([[70,418],[330,418]],12,M)+L([[236,410],[212,322]],14,M)+L([[104,414],[196,322]],12,M)+
 L([[hip[0],hip[1]],[152,322],[102,378]],34,SK)+L([hip,[160,314]],46,PT)+G('translate(92 388) rotate(38)',shoe(0,0))+R(66,344,40,22,10,K)+
 G(`translate(${at(156,2).join(' ')}) rotate(${e?46:142})`,headS(0,0,e))+L([hip,at(98)],62,SH)+L([hip,at(8)],50,PT)+
 G('translate(214 306) rotate(-46)',R(-34,-15,68,30,13,K))+arm(sh,at(48,36),at(98,34))+(e?'':arrow(352,330,366,240)))};
const abm=e=>{const g=R(108,160,24,146,10,K)+L([[120,170],[120,62],[214,62],[226,150]],10,M)+P('M138 176Q172 160 204 178Q216 230 200 304L142 304Q128 236 138 176Z',SH)+headS(178,118,e)+L([[226,146],[226,192]],10,K)+arm([178,200],[214,250],[226,178]);return svg(
 stack(20,95,e?4:0)+R(108,300,110,22,10,K)+R(140,322,22,100,4,M)+R(85,412,200,14,6,M)+L([[170,290],[262,296],[268,400]],34,SK)+
 G(e?'rotate(34 170 300)':'',g)+L([[170,292],[250,295]],42,PT)+shoe(268,412)+R(286,366,24,30,9,K)+(e?'':arrow(290,130,330,190)))};
const db=(x,y,r)=>G(`translate(${x} ${y}) rotate(${r})`,R(-24,-5,48,10,4,M)+R(-34,-15,16,30,4,MD)+R(18,-15,16,30,4,MD));
const revfly=e=>{const A=q=>{const h=e?[220+q*160,196]:[220+q*46,352];return db(h[0],h[1],e?90:0)+arm([220+q*54,222],e?[220+q*108,214]:[220+q*62,290],h)};return svg(
 L([[198,290],[178,350],[176,404]],34,SK)+L([[242,290],[262,350],[264,404]],34,SK)+L([[198,286],[182,336]],46,PT)+L([[242,286],[258,336]],46,PT)+P('M150 414q0 -20 22 -20q22 0 22 20l0 8h-44z',W)+P('M246 414q0 -20 22 -20q22 0 22 20l0 8h-44z',W)+
 P('M160 214Q178 170 220 168Q262 170 280 214Q276 262 254 290L186 290Q164 262 160 214Z',SH)+A(-1)+A(1)+headF(220,212,e)+(e?'':arrow(120,320,84,256)+arrow(320,320,356,256)))};
// Low row: göğüs pede yaslı, kollar alttan geriye
const lowrow=e=>{const s=[140,200],el=e?[92,256]:[206,232],h=e?[168,262]:[278,256];return svg(
 stack(372,95,e?4:0)+L([[330,412],[330,300],[h[0]+14,h[1]-2]],10,M)+R(70,412,290,14,6,M)+R(128,330,22,86,4,M)+L([[215,412],[214,300]],12,M)+R(196,190,24,118,11,K)+R(78,308,112,22,10,K)+
 L([[140,298],[238,312],[262,400]],34,SK)+L([[140,298],[222,310]],42,PT)+shoe(262,412)+
 P('M104 180Q138 164 172 182Q188 236 170 308L112 308Q94 240 104 180Z',SH)+headS(146,122,e)+L([[h[0],h[1]-24],[h[0],h[1]+24]],10,K)+arm(s,el,h)+(e?'':arrow(300,200,240,200)))};
// Yandan görünen genel figür: eklem noktaları verilir. kn2/an2 = öteki bacak, rot = başın eğimi, hd = başın yeri
const mid=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const leg=(hip,kn,an,ft=0)=>L([hip,kn,an],34,SK)+L([hip,mid(hip,kn,.72)],44,PT)+G(`translate(${an[0]} ${an[1]}) rotate(${ft})`,shoe(0,8));
const fig=(o,e)=>{const a=Math.atan2(o.sh[0]-o.hip[0],o.hip[1]-o.sh[1]),r=o.rot??a*180/Math.PI,hd=o.hd||[o.sh[0]+Math.sin(a)*74+4,o.sh[1]-Math.cos(a)*74];
  return (o.kn2?leg(o.hip,o.kn2,o.an2,o.ft2):'')+(o.back||'')+leg(o.hip,o.kn,o.an,o.ft)+G(`translate(${hd.join(' ')}) rotate(${r})`,headS(0,0,e))+L([o.hip,mid(o.hip,o.sh,.92)],58,SH)+L([o.hip,mid(o.hip,o.sh,.06)],50,PT)+(o.mid||'')+(o.noarm?'':arm(o.sh,o.el,o.ha))};
const plate=(x,y,r=46)=>C(x,y,r,MD)+C(x,y,r*.62,M)+C(x,y,9,K);
const dbS=(x,y)=>R(x-17,y-17,34,34,8,MD)+C(x,y,7,M);
// Önden, ayakta (y = gövdenin kayması); A(q) = sol/sağ kol
const frontL=y=>L([[198,290+y],[184,350+y],[182,404+y]],34,SK)+L([[242,290+y],[256,350+y],[258,404+y]],34,SK)+L([[198,286+y],[186,336+y]],46,PT)+L([[242,286+y],[254,336+y]],46,PT)+P(`M156 ${414+y}q0 -20 22 -20q22 0 22 20l0 8h-44z`,W)+P(`M240 ${414+y}q0 -20 22 -20q22 0 22 20l0 8h-44z`,W);
const front=(e,o)=>{const y=o.y||0,A=q=>arm([220+q*50,174+y],[220+q*o.el[0],o.el[1]],[220+q*o.ha[0],o.ha[1]]);
  return (o.back||'')+frontL(y)+P(`M164 ${164+y}Q220 ${142+y} 276 ${164+y}Q270 ${240+y} 258 ${300+y}L182 ${300+y}Q170 ${240+y} 164 ${164+y}Z`,SH)+(o.head1?'':headF(220,100+y,e))+(o.eqb||'')+A(-1)+A(1)+(o.eq||'')+(o.head1?headF(220,100+y,e):'')};
const barF=(y,w=150)=>L([[220-w,y],[220+w,y]],7,M)+[-1,1].map(q=>R(220+q*(w-6)-9,y-42,18,84,6,MD)+R(220+q*(w+14)-7,y-30,14,60,5,M)).join('');
const bench=(x,y,w)=>R(x,y,w,20,10,K)+R(x+24,y+20,16,414-y-20,4,M)+R(x+w-40,y+20,16,414-y-20,4,M);
const SA=(p,a,b)=>p?'':arrow(...a,...b);
const straight=e=>{const h=e?[214,292]:[268,112],s=[176,172];return svg(stack(352,80,e?3:0)+R(310,34,76,18,6,MD)+C(306,50,20,M)+L([[300,64],[h[0]+6,h[1]-8]],3,K)+fig({hip:[160,290],sh:s,kn:[176,350],an:[160,404],el:mid(s,h,.52).map((v,i)=>v+(i?6:2)),ha:h},e)+L([[h[0]-4,h[1]-16],[h[0]+6,h[1]+16]],9,K)+SA(e,[300,190],[262,262]))};
const rdl=e=>{const o=e?{hip:[124,268],sh:[226,214],kn:[170,344],an:[160,404],el:[226,276],ha:[222,338],hd:[292,176],rot:38}:{hip:[160,290],sh:[166,172],kn:[172,350],an:[160,404],el:[176,240],ha:[192,300]};return svg(fig({...o,noarm:1},e)+plate(o.ha[0]+2,o.ha[1],42)+arm(o.sh,o.el,o.ha)+SA(e,[280,190],[300,262]))};
const dead=e=>{const o=e?{hip:[160,290],sh:[166,172],kn:[172,350],an:[160,404],el:[176,240],ha:[192,300]}:{hip:[116,306],sh:[196,222],kn:[196,326],an:[164,404],el:[206,300],ha:[214,372],hd:[252,166],rot:22};return svg(fig({...o,noarm:1},e)+plate(o.ha[0]+2,o.ha[1],48)+arm(o.sh,o.el,o.ha)+SA(e,[300,330],[300,250]))};
const squat=e=>{const o=e?{hip:[108,334],sh:[168,226],kn:[206,330],an:[168,404],el:[136,282],ha:[172,216],hd:[212,158],rot:12}:{hip:[160,290],sh:[164,172],kn:[176,350],an:[164,404],el:[128,226],ha:[172,160]},b=[o.sh[0]-16,o.sh[1]-20];return svg(fig({...o,noarm:1},e)+plate(b[0],b[1],46)+arm(o.sh,o.el,[b[0]+34,b[1]+8])+SA(e,[300,210],[300,290]))};
const press45=e=>{const an=e?[306,176]:[236,226],kn=e?[214,236]:[170,196];return svg(R(40,412,330,14,6,M)+L([[150,412],[392,150]],14,M)+G('translate(66 262) rotate(-32)',R(-16,-70,26,150,12,K))+R(86,350,110,22,10,K)+R(120,372,22,42,4,M)+G(`translate(${an[0]+26} ${an[1]-20}) rotate(48)`,R(-10,-62,20,124,8,MD)+R(10,-46,16,92,5,M))+fig({hip:[136,332],sh:[92,232],kn,an,ft:-42,el:[126,300],ha:[172,346],hd:[74,162],rot:-10},e)+SA(e,[300,330],[356,270]))};
const hack=e=>{const d=e?[-52,74]:[0,0],m=(x,y)=>[x+d[0],y+d[1]];return svg(R(60,412,300,14,6,M)+L([[60,90],[286,412]].map(p=>[p[0]-44,p[1]]),12,M)+G(`translate(${d[0]+96} ${d[1]+214}) rotate(-28)`,R(-34,-100,24,190,12,K))+R(232,392,110,16,6,MD)+fig({hip:m(178,284),sh:m(120,184),kn:e?[230,300]:[232,330],an:[268,384],el:m(150,236),ha:m(160,176),hd:m(98,112),rot:-14},e)+SA(e,[330,190],[290,270]).replace('x','x'))};
const legext=e=>{const an=e?[346,284]:[246,384];return svg(R(60,412,250,14,6,M)+R(92,160,24,150,10,K)+R(96,302,140,22,10,K)+R(140,324,22,90,4,M)+C(236,300,16,M)+L([[236,300],[an[0]-(e?20:-4),an[1]+(e?22:-12)]],9,M)+fig({hip:[150,288],sh:[150,180],kn:[246,292],an,ft:e?-70:0,el:[170,250],ha:[190,300]},e)+C(an[0]+(e?-14:20),an[1]+(e?-26:-22),15,K)+SA(e,[330,380],[372,326]))};
const legcurl=e=>{const an=e?[222,386]:[346,300];return svg(R(60,412,250,14,6,M)+R(92,160,24,150,10,K)+R(96,302,130,22,10,K)+R(140,324,22,90,4,M)+C(236,304,16,M)+fig({hip:[150,288],sh:[150,180],kn:[246,290],an,ft:e?24:-76,el:[186,236],ha:[226,256]},e)+C(an[0]+(e?-26:-8),an[1]+(e?-6:30),15,K)+R(196,244,56,16,8,K)+SA(e,[366,340],[318,396]))};
const liecurl=e=>{const an=e?[96,206]:[10,318];return svg(bench(70,326,280)+R(300,346,16,66,4,M)+fig({hip:[196,300],sh:[296,300],kn:[104,306],an,ft:e?-150:60,el:[330,350],ha:[316,388],hd:[366,284],rot:72},e)+C(an[0]+(e?-22:-4),an[1]+(e?8:-26),15,K)+SA(e,[20,250],[40,190]))};
const thrust=e=>{const hip=e?[206,272]:[184,352],kn=e?[296,284]:[276,300];return svg(R(24,272,96,24,10,K)+R(44,296,18,116,4,M)+R(86,296,18,116,4,M)+fig({hip,sh:[104,258],kn,an:[300,404],el:[140,310],ha:[hip[0]-16,hip[1]-34],hd:[40,222],rot:e?-78:-50,noarm:1},e)+plate(hip[0]+2,hip[1]-40,44)+arm([104,258],mid([104,258],[hip[0]-20,hip[1]-36],.5),[hip[0]-22,hip[1]-38])+SA(e,[360,330],[360,250]))};
const lie=(e,d)=>{const h=e?[136,140]:[150,218],el=e?[134,216]:[192,272];return svg(bench(30,322,260)+fig({hip:[256,294],sh:[134,290],kn:[330,312],an:[322,404],el,ha:h,hd:[58,278],rot:-84,noarm:1},e)+(d?'':plate(h[0],h[1],48))+arm([134,290],el,h)+(d?dbS(h[0],h[1]-4):'')+SA(e,[250,220],[250,140]))};
const inc=(e,d)=>{const h=e?[196,92]:[200,176],el=e?[178,160]:[226,246];return svg(G('translate(150 292) rotate(-44)',R(-20,-130,24,180,12,K))+R(150,338,120,22,10,K)+R(60,412,240,14,6,M)+L([[120,300],[120,412]],14,M)+R(214,360,18,54,4,M)+fig({hip:[226,322],sh:[146,222],kn:[314,322],an:[312,404],el,ha:h,hd:[102,158],rot:-34,noarm:1},e)+(d?'':plate(h[0],h[1],44))+arm([146,222],el,h)+(d?dbS(h[0],h[1]-4):'')+SA(e,[290,190],[290,110]))};
const bent=(e,d)=>{const h=e?[184,268]:[238,344],el=e?[140,214]:[234,278];return svg((d?bench(216,330,170):'')+fig({hip:[118,266],sh:[224,210],kn:[170,340],an:[152,404],el,ha:h,hd:[292,180],rot:40,noarm:1},e)+(d?arm([232,216],[292,262],[302,318]):plate(h[0],h[1],44))+arm([224,210],el,h)+(d?dbS(h[0],h[1]+12):'')+SA(e,[d?40:330,340],[d?40:330,260]))};
const dips=e=>{const y=e?64:0;return svg(R(20,292,116,24,10,K)+R(38,316,18,98,4,M)+R(100,316,18,98,4,M)+fig({hip:[172,284+y],sh:[146,166+y],kn:[252,e?352:312],an:[330,398],ft:-50,el:e?[74,246]:[118,230],ha:[118,284]},e)+SA(e,[230,170],[230,240]))};
const calf=e=>{const y=e?-15:3;return svg(R(120,402,120,26,6,MD)+R(300,90,16,330,5,M)+fig({hip:[160,272+y],sh:[162,154+y],kn:[168,332+y],an:[160,380+y],ft:e?34:-6,el:[220,210+y],ha:[300,190]},e)+SA(e,[70,300],[70,220]))};
const scalf=e=>{const y=e?-20:0;return svg(R(60,300,130,22,10,K)+R(108,322,22,92,4,M)+R(226,402,90,22,6,MD)+fig({hip:[126,284],sh:[126,170],kn:[240,290+y],an:[250,382+y],ft:e?30:-6,el:[170,236],ha:[222,238+y]},e)+R(204,246+y,70,24,10,K)+L([[264,246+y],[356,262+y],[372,412]],10,M)+plate(346,236+y,38)+SA(e,[350,160],[350,100]))};
const plank=e=>svg(R(-40,404,520,12,6,MD)+fig({hip:[170,324],sh:[290,306],kn:[88,352],an:[14,376],ft:70,el:[296,386],ha:[362,388],hd:[366,280],rot:58},e));
const push=e=>{const y=e?62:0;return svg(R(-40,404,520,12,6,MD)+fig({hip:[170,308+y*.62],sh:[290,262+y],kn:[88,346+y*.3],an:[14,376],ft:70,el:e?[232,304]:[300,328],ha:[300,386],hd:[362,234+y],rot:58},e)+SA(e,[400,290],[400,350]))};
const crunch=e=>{const s=e?[116,322]:[92,372];return svg(R(-60,404,500,12,6,MD)+fig({hip:[200,374],sh:s,kn:[280,292],an:[330,390],el:e?[128,262]:[70,312],ha:e?[72,268]:[44,338],hd:e?[62,272]:[22,358],rot:e?-46:-78},e)+SA(e,[110,270],[170,250]))};
const hang=e=>svg(R(60,24,260,16,6,MD)+R(60,24,18,396,5,M)+fig({hip:[196,262],sh:[190,148],kn:e?[276,262]:[200,326],an:e?[352,250]:[192,384],ft:e?-76:10,el:[196,92],ha:[196,36],hd:[214,86],rot:4},e)+SA(e,[290,380],[340,320]));
const pull=e=>{const y=e?-34:12;return svg(R(40,26,360,16,6,MD)+front(e,{y:y-4,el:e?[116,150]:[108,104],ha:[104,36],head1:e})+SA(e,[30,260],[30,180]))};
const press2=e=>svg(R(70,30,18,395,5,M)+R(352,30,18,395,5,M)+front(e,{el:e?[92,106]:[104,226],ha:e?[84,52]:[92,152],eqb:barF(e?52:152,176),head1:!e})+SA(e,[-50,210],[-50,130]));
const dpress=e=>svg(front(e,{el:e?[96,106]:[112,226],ha:e?[70,44]:[104,150],eq:[-1,1].map(q=>db(220+q*(e?70:104),e?40:146,0)).join('')})+SA(e,[20,210],[20,130]));
const side=e=>svg(front(e,{el:e?[112,170]:[74,240],ha:e?[170,172]:[84,304],eqb:[-1,1].map(q=>db(220+q*(e?174:86),e?172:308,e?90:0)).join('')})+(e?'':arrow(84,300,40,220)+arrow(356,300,400,220)));
const curlF=(e,t)=>svg(front(e,{el:[72,246],ha:e?[70,176]:[72,306],...(t==='bar'?{eqb:e?'':barF(308,140),eq:e?barF(176,140)+[-1,1].map(q=>C(220+q*70,176,15,SK)).join(''):''}:{eq:[-1,1].map(q=>db(220+q*(e?70:74),e?172:310,t==='hammer'?90:0)).join('')})})+SA(e,[20,300],[20,210]));
const upright=e=>svg(front(e,{el:e?[116,158]:[62,246],ha:e?[34,204]:[36,306],eqb:e?'':barF(310,140),eq:e?barF(206,140)+[-1,1].map(q=>C(220+q*34,206,15,SK)).join(''):''})+SA(e,[20,300],[20,210]));
const shrug=(e,d)=>{const y=e?-14:0;return svg(frontL(0)+`<g transform="translate(0 ${y})">`+P('M164 164Q220 142 276 164Q270 240 258 300L182 300Q170 240 164 164Z',SH)+'</g>'+headF(220,104,e)+(d?'':barF(312+y,150))+[-1,1].map(q=>arm([220+q*50,(e?160:176)],[220+q*72,244+y],[220+q*76,308+y])+(d?db(220+q*78,312+y,90):'')).join('')+SA(e,[20,230],[20,150]))};
const fly=e=>{const A=q=>arm([220+q*50,212],[220+q*(e?92:116),e?250:236],[220+q*(e?24:146),e?206:172]);return svg(R(196,30,48,392,8,MD)+R(180,180,80,130,12,K)+legsF+seatF+torsoF+headF(220,140,e)+A(-1)+A(1)+[-1,1].map(q=>R(220+q*(e?24:152)-9,(e?206:172)-44,18,88,8,K)).join('')+(e?'':arrow(84,130,130,110)+arrow(356,130,310,110)))};
// Kardiyo
const tread=(e,run)=>{const l1=run?[[236,330],[214,388],30]:[[206,344],[232,392],-12],l2=run?[[176,344],[96,352],64]:[[160,346],[108,386],34],[a,b]=e?[l2,l1]:[l1,l2];return svg(R(40,404,330,22,10,K)+L([[346,400],[372,196]],14,MD)+L([[372,200],[306,214]],10,M)+R(352,170,46,34,8,MD)+fig({hip:[170,284],sh:[178,168],kn:a[0],an:a[1],ft:a[2],kn2:b[0],an2:b[1],ft2:b[2],el:e?[150,240]:[196,238],ha:e?[210,256]:[250,220]},e))};
const bike=e=>{const c=[214,352],t=e?Math.PI:0,f=q=>[c[0]+Math.cos(t+q)*34,c[1]+Math.sin(t+q)*34-10],a=f(.5),b=f(.5+Math.PI),k=p=>[p[0]+34,p[1]-88];return svg(R(60,412,310,14,6,M)+L([[140,412],[152,262]],14,MD)+L([[300,412],[310,190]],14,MD)+R(112,246,84,20,10,K)+L([[310,196],[268,186]],10,K)+R(290,150,46,34,8,MD)+C(c[0],c[1],46,MD)+C(c[0],c[1],12,M)+fig({hip:[156,234],sh:[196,122],kn:k(a),an:a,kn2:k(b),an2:b,el:[226,180],ha:[268,180]},e))};
const rower=e=>{const x=e?-70:0,h=e?[96,226]:[262,262],s=e?[62,196]:[150,196];return svg(R(-20,372,420,16,6,M)+R(0,388,18,30,4,M)+R(340,388,18,30,4,M)+C(364,300,48,MD)+C(364,300,16,M)+L([[348,284],[h[0]+10,h[1]]],3,K)+R(92+x,350,90,18,9,K)+R(290,310,16,66,6,MD)+fig({hip:[136+x,330],sh:s,kn:e?[176,320]:[222,252],an:[270,340],ft:-40,el:e?[46,262]:[206,232],ha:h},e)+R(h[0]-5,h[1]-24,12,48,5,K)+SA(e,[250,60],[170,60]))};
const ellip=e=>{const q=e?-1:1,a=[190+q*50,384-q*12],b=[190-q*50,384+q*12];return svg(R(40,412,330,14,6,M)+C(70,360,44,MD)+C(70,360,14,M)+L([[330,412],[330,180]],14,MD)+R(306,150,48,34,8,MD)+L([[70,360],[b[0]+40,b[1]+16]],9,M)+L([[70,360],[a[0]+40,a[1]+16]],9,M)+fig({hip:[176,270],sh:[184,154],kn:[a[0]+14,a[1]-62],an:[a[0]-4,a[1]-2],kn2:[b[0]+24,b[1]-62],an2:[b[0]-4,b[1]-2],el:e?[170,228]:[226,206],ha:e?[238,222]:[288,176],mid:L([[e?232:292,412],[e?238:288,140]],9,M)},e))};
const stair=e=>{const s=(i)=>R(60+i*70,392-i*52,80,300,4,MD);const a=[[246,300],[226,338],0],b=[[178,338],[152,390],10];return svg(`<g>${[0,1,2,3].map(i=>R(70+i*74,396-i*48,78,30+i*48,4,MD)).join('')}</g>`+L([[380,410],[380,120],[300,150]],12,M)+fig({hip:[178,236],sh:[190,122],kn:e?[222,282]:[238,262],an:e?[190,340]:[250,288],kn2:e?[190,300]:[170,300],an2:e?[120,386]:[178,338],el:[236,176],ha:[300,156]},e))};
export const TOONS={'low-row':lowrow,'chest-press':chest,'lat-pulldown':lat,'seated-row':row,'shoulder-press':press,'reverse-pec-deck':revpec,'rope-pushdown':tri,'face-pull':face,'lateral-raise':lateral,'back-extension':backx,'ab-machine':abm,'reverse-fly-db':revfly,
 'straight-arm-pulldown':straight,'romanian-deadlift':rdl,'deadlift':dead,'squat':squat,'leg-press':press45,'hack-squat':hack,'leg-extension':legext,'seated-leg-curl':legcurl,'lying-leg-curl':liecurl,'hip-thrust':thrust,'bench-press':e=>lie(e),'bench-press-db':e=>lie(e,1),'incline-press':e=>inc(e),'incline-press-db':e=>inc(e,1),'bent-row':e=>bent(e),'one-arm-row':e=>bent(e,1),'bench-dips':dips,'calf-raise':calf,'seated-calf-raise':scalf,'plank':plank,'pushup':push,'crunch':crunch,'leg-raise':hang,'pullup':pull,'barbell-press':press2,'dumbbell-press':dpress,'side-raise':side,'curl-db':e=>curlF(e,'db'),'curl-hammer':e=>curlF(e,'hammer'),'curl-bar':e=>curlF(e,'bar'),'upright-row':upright,'shrug-bar':e=>shrug(e),'shrug-db':e=>shrug(e,1),'butterfly':fly,
 'treadmill-walk':e=>tread(e),'treadmill-run':e=>tread(e,1),'bike':bike,'rower':rower,'elliptical':ellip,'stairs':stair};
const MAVI=s=>s.replaceAll('#ff5a1f','#7cc4ff').replaceAll('#fff3e8','#eaf5ff').replaceAll('#f0d9c5','#cfe2f0');
mkdirSync(new URL('./toon/turuncu/',import.meta.url),{recursive:true});
for(const [id,f] of Object.entries(TOONS))[false,true].forEach((e,i)=>{const s=f(e);writeFileSync(new URL(`./toon/${id}-${i}.svg`,import.meta.url),MAVI(s));writeFileSync(new URL(`./toon/turuncu/${id}-${i}.svg`,import.meta.url),s)});
