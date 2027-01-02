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
export const TOONS={'low-row':lowrow,'chest-press':chest,'lat-pulldown':lat,'seated-row':row,'shoulder-press':press,'reverse-pec-deck':revpec,'rope-pushdown':tri,'face-pull':face,'lateral-raise':lateral,'back-extension':backx,'ab-machine':abm,'reverse-fly-db':revfly};
const MAVI=s=>s.replaceAll('#ff5a1f','#7cc4ff').replaceAll('#fff3e8','#eaf5ff').replaceAll('#f0d9c5','#cfe2f0');
mkdirSync(new URL('./toon/turuncu/',import.meta.url),{recursive:true});
for(const [id,f] of Object.entries(TOONS))[false,true].forEach((e,i)=>{const s=f(e);writeFileSync(new URL(`./toon/${id}-${i}.svg`,import.meta.url),MAVI(s));writeFileSync(new URL(`./toon/turuncu/${id}-${i}.svg`,import.meta.url),s)});
