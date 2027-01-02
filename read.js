// Vücut analizi metnini okur (InBody, Tanita, Xiaomi, Omron, elle yazılmış not…). Satırlar karışık gelebilir:
// önce etiketle aynı satırdaki değere bakılır, olmazsa kilo × yağ oranı = yağ kütlesi sağlaması kullanılır.
(()=>{
const norm=s=>s.toLowerCase().replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[–—]/g,'-');
const R={kg:[25,300],fatKg:[1,150],musKg:[8,90],fatPct:[2,70],trunk:[2,70],waist:[40,200]};
const not=/hedef|target|ideal|degisim|control|change|yagsiz|lean|fat.?free|mineral|protein|kemik|bone|\bsu\b|suyu|water|degerlendirme|goal|segment|sol |sag |left|right|arm|leg|kol|bacak/;
const LAB=[ // sıra önemli: özelden genele
 ['trunk',/(govde|trunk|torso).{0,20}(yag|fat)|(yag|fat).{0,12}(govde|trunk|torso)/],
 ['waist',/bel cevre|bel olcu|waist(?!.{0,6}(hip|to))|^\W*bel\b(?!.{0,4}kalca)/],
 ['musKg',/iskelet kas|skeletal|\bsmm\b/],
 ['musKg2',/\bkas\b|kas (agirli|kutle|miktar|orani)|muscle/],
 ['fatPct',/yag.{0,10}(oran|yuzde)|(yag|fat).{0,24}%|%.{0,4}(yag|fat)|\bpbf\b|percent.{0,6}fat|fat.{0,8}(percent|rate|ratio)/],
 ['fatKg',/\byag\b|\bbfm\b|\bfat\b/],
 ['kg',/agirli|\bkilo\b|weight|\bkilom\b/]];
const NUM=/(?<![\d.,])(\d{1,3}(?:[.,]\s?\d{1,2})?)(?![\d]|[.,]\d)\s*(kg|kilo|lbs?|%|cm)?/g;
const val=s=>parseFloat(s.replace(/\s/g,'').replace(',','.'));
const inR=(k,v)=>v>=R[k][0]&&v<=R[k][1];
const clean=l=>l.replace(/\([^)]*[~\-][^)]*\)?/g,' ').replace(/\d[\d.,]*\s*~\s*\d[\d.,]*/g,' ').replace(/\d{1,4}[./-]\d{1,2}[./-]\d{2,4}\.?/g,' ').replace(/\d{1,2}:\d{2}/g,' ');
function read(txt){
  const L=txt.split(/\r?\n/).map(x=>x.trim()).filter(Boolean),N=L.map(norm),C=N.map(clean),o={},src={};
  const nums=C.map(l=>[...l.matchAll(NUM)].map(m=>({v:val(m[1]),u:m[2]||'',at:m.index,d:/[.,]/.test(m[1])})));
  // 1. etiketle aynı satırda (ya da hemen altında tek başına) duran değer
  const labAt={};
  C.forEach((l,i)=>{if(/visseral|visceral|ic yag|ic organ|metaboli|\bbmi\b|\bbki\b/.test(l))return;
    for(const [k0,re] of LAB){const m=l.match(re);if(!m)continue;const k=k0==='musKg2'?'musKg':k0;
      if(k!=='trunk'&&k!=='waist'&&not.test(l))break;
      (labAt[k0]??=[]).push(i);
      let after=nums[i].filter(n=>n.at>=m.index);const bare=after.filter(n=>!n.u); // çubuk grafiğin ölçek sayıları (55 70 85 100…) değer değildir
      if(bare.length>3)after=after.filter(n=>n.u&&n.u!=='%');
      const unit=k==='waist'?'cm':k==='fatPct'||k==='trunk'?'%':'kg';
      const fit=n=>{let v=n.v;if(/^lb/.test(n.u)){if(unit!=='kg')return null;v=Math.round(v*4.5359)/10}return inR(k,v)?v:null};
      let kk=k,n=after.find(n=>n.u===unit&&fit(n)!=null)||after.find(n=>!n.u&&fit(n)!=null)||after.find(n=>/^lb/.test(n.u)&&fit(n)!=null);
      if(!n&&k==='fatKg'){n=after.find(n=>n.u==='%');if(n)kk='fatPct'}
      let pct=null;if(!n&&k==='musKg')pct=after.find(n=>n.u==='%');
      if(n){const v=kk===k?fit(n):n.v;if(o[kk]==null||k0!=='musKg2'&&src[kk]==='2'){o[kk]=v;src[kk]=k0==='musKg2'?'2':'1'}}
      else if(pct&&o.musKg==null&&o.musP==null)o.musP=pct.v;
      break}});
  if(o.musKg==null&&o.musP&&o.kg)o.musKg=Math.round(o.kg*o.musP)/100;delete o.musP;
  // 2. karışık metin: kilo × oran = yağ sağlaması
  const occ=new Map();nums.flat().forEach(n=>{if(n.d||n.u)occ.set(n.v,(occ.get(n.v)||0)+1)});
  const odd=o.kg&&o.fatKg&&o.fatPct&&Math.abs(o.kg*o.fatPct/100-o.fatKg)>.6;
  if(odd){delete o.kg;delete o.fatKg;delete o.fatPct}
  if(o.kg==null||o.fatKg==null||o.fatPct==null){const V=[...occ.keys()];let best=null;
    const W=o.kg!=null?[o.kg]:V.filter(v=>inR('kg',v)&&v>=30),F=o.fatKg!=null?[o.fatKg]:V.filter(v=>inR('fatKg',v)),P=o.fatPct!=null?[o.fatPct]:V.filter(v=>inR('fatPct',v));
    for(const w of W)for(const f of F){if(f>=w*.7)continue;const lean=V.some(v=>Math.abs(v-(w-f))<.06);
      for(const p of P){if(p===f&&occ.get(f)<2||Math.abs(w*p/100-f)>.12)continue;
        const s=(lean?4:0)+Math.min(3,occ.get(w)||3)+Math.min(3,occ.get(f)||3)+Math.min(3,occ.get(p)||3)-Math.abs(w*p/100-f);if(!best||s>best.s)best={s,w,f,p}}}
    if(best&&best.s>=5){o.kg=best.w;o.fatKg=best.f;o.fatPct=best.p}}
  // 3. hâlâ eksikse etiketin altındaki satırda yalnız duran sayı
  for(const [k0] of LAB){const k=k0==='musKg2'?'musKg':k0;if(o[k]!=null||!labAt[k0])continue;
    if(k==='musKg'&&o.kg&&o.fatKg){const ff=o.kg-o.fatKg;let b=null;nums.forEach((r,i)=>r.forEach(n=>{if(!n.d||n.v<ff*.45||n.v>ff*.66)return;const dist=Math.min(...labAt[k0].map(a=>i>=a?i-a:40+a-i)),s=occ.get(n.v)*12-dist;if(!b||s>b.s)b={s,v:n.v,dist}}));if(b&&(b.dist<20||occ.get(b.v)>1)){o.musKg=b.v;continue}}
    for(const a of labAt[k0]){for(let i=a+1;i<=a+2&&i<C.length;i++){const r=nums[i];if(r.length===1&&/^\W*[\d.,]+\s*(kg|%|cm)?\W*$/.test(C[i])&&inR(k,r[0].v)){o[k]=r[0].v;break}if(!/^\W*(kg|%|cm)?\W*$/.test(C[i]))break}if(o[k]!=null)break}}
  // InBody bölgesel yağ: gövde, en ağır bölgedir
  if(o.trunk==null&&o.fatKg&&/(bolgesel|segmental).{0,4}(yag|fat)/.test(N.join('\n'))){const T=C.join(' ');let b=null;
    for(const m of T.matchAll(/(\d{1,2}[.,]\d{1,2})\s*kg\s+(\d{1,2}[.,]\d)\s*%/g)){const g=val(m[1]),p=val(m[2]);if(g>o.fatKg*.35&&g<o.fatKg*.75&&inR('trunk',p)&&(!b||g>b.g))b={g,p}}if(b)o.trunk=b.p}
  // tarih ve saat
  const p2=n=>String(n).padStart(2,'0');let d;
  for(const l of L){let m=l.match(/(\d{4})[./-](\d{1,2})[./-](\d{1,2})/),y,mo,da;if(m)[,y,mo,da]=m;else if(m=l.match(/(\d{1,2})[./-](\d{1,2})[./-](\d{4})/)){[,da,mo,y]=m;if(l.includes('/')&&window.__mdy){[da,mo]=[mo,da]}}
    if(m&&+mo>=1&&+mo<=12&&+da>=1&&+da<=31&&+y>2000&&new Date(y,mo-1,da)<=new Date()){d=`${y}-${p2(mo)}-${p2(da)}`;o.date=d;const t=l.slice(m.index+m[0].length).match(/(\d{1,2}):(\d{2})/);if(t&&+t[1]<24)o.t=p2(t[1])+':'+t[2];break}}
  return o}
window.readBody=read;
})();
