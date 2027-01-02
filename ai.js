// "Claude ile program oluştur": Claude'a gidecek yönlendirmeyi yazar, dönen programı okur, hareket adlarını kütüphaneyle eşleştirir.
// Biçim: {"app":"lets-go-daily","v":1,"level":"beginner","days":[{"name","regions":[],"exercises":[{"name","sets","reps"|"seconds"|"minutes"}]}]}
window.planAI=({PRE,TOON,CMAK,CARDIO,LIB,EN_UI,isCar,getLib})=>{
const REGS={upper:'ust',lower:'alt',full:'tum',chest:'gogus',back:'sirt',legs:'bacak',shoulders:'omuz',arms:'kol',core:'karin'},LEVEL={beginner:'b',intermediate:'o',advanced:'i'};
const car=k=>CARDIO.has(k);
// Kendi hareketlerimiz + hazır programlardakiler + çizimi olanlar + kardiyo aletleri. Çizimi bizim hareketle aynı olan kütüphane kaydı atlanır.
const keys=()=>[...new Set([...PRE.flatMap(p=>Object.values(p[1]).flat()),...Object.keys(TOON).map(Number),...CMAK.map(c=>c[0]),148,142])].filter(k=>!LIB[TOON[k]]);
const own=()=>Object.entries(LIB).filter(([k,x])=>x.lib==null&&!x.custom).map(([id,x])=>({id,n:x.n}));
const common=()=>[...own(),...keys().map(k=>({id:'x-'+k,n:getLib()[k].n}))];
const sample=en=>JSON.stringify({app:'lets-go-daily',v:1,level:'beginner',days:[{name:en?'Upper body':'Üst vücut',regions:['upper'],exercises:[{name:'Walking, Treadmill',minutes:10},{name:'Chest press',sets:3,reps:12},{name:'Plank',sets:3,seconds:30}]}]});
function prompt(){
  const L=common(),names=f=>L.filter(x=>f(x.id.startsWith('x-')&&car(+x.id.slice(2)))).map(x=>x.n).join('; ');
  const T=EN_UI()?[
`Help me build a workout plan for the "Let's Go Daily" app.`,
`First ask me these, ONE question at a time, and wait for my answer. I don't want to type: show every question with tappable choices, using your multiple-choice question tool if you have one. If you don't, write short numbered choices so I can answer with just a number. Turn on multi-select where it says "more than one allowed". Always let me give my own answer too. If your tool takes fewer choices, merge nearby ranges but always keep "I don't know". If I don't know something, carry on without it.
1. Level: just starting / intermediate / advanced
2. Goal (more than one allowed): lose fat / increase muscle mass / get stronger / fit, athletic look / stay in shape
3. Age: under 30 / 30-44 / 45-59 / 60 or over / rather not say
4. Height: under 165 cm / 165-174 / 175-184 / 185 or over / I don't know
5. Weight: under 65 kg / 65-79 / 80-94 / 95 or over / I don't know
6. How many days a week can you train: 3 / 4 / 5 / 6
7. "Do you have your own training order, or should I suggest one?": you suggest / I have my own. If I have my own, ask for each day separately: chest / back / legs / shoulders / arms / core / upper body / lower body / full body (more than one allowed, up to 3 a day)
8. Pain or injury (more than one allowed): none / shoulder / back / knee
9. Where I train (more than one allowed): full gym / home with dumbbells / home without equipment`,
`If I mention a serious health problem, tell me to ask my doctor first. Then write the plan as ONE JSON code block in exactly this format:`,
`Rules:
- "days" is an ordered list (day 1, day 2...), one entry per training day. No rest days and no weekday names.
- "level": beginner, intermediate or advanced.
- "regions": 1 to 3 of upper, lower, full, chest, back, legs, shoulders, arms, core.
- "sets", "reps", "minutes" and "seconds" are single whole numbers, not ranges. Cardio uses only "minutes".
- Write day names in English. Copy exercise names exactly from the list below. Use another one only if nothing on the list fits, with its common English name.
- Put nothing but the plan in the code block. After it, tell me to copy the block, go back to the app and tap "Import plan".`,
'Exercises: ','Cardio: ']:[
`"Let's Go Daily" uygulaması için bana bir antrenman programı hazırla. Benimle Türkçe konuş.`,
`Önce şunları TEK TEK sor, her seferinde cevabımı bekle. Elle yazmak istemiyorum: her soruyu dokunulacak seçeneklerle göster, çoktan seçmeli soru aracın varsa onu kullan. Yoksa kısa, numaralı seçenekler yaz ki yalnızca numarayla cevap vereyim. "Birden fazla seçilebilir" yazan sorularda çoklu seçim aç. İstersem kendi cevabımı da yazabileyim. Aracın bu kadar seçenek almıyorsa yakın aralıkları birleştir ama "bilmiyorum" hep kalsın. Bilmediğim bilgiyi tekrar sorma, onsuz devam et.
1. Seviye: yeni başlıyorum / orta / ileri
2. Hedef (birden fazla seçilebilir): yağ yakmak / kas kütlesini artırmak / güçlenmek / fit ve atletik görünüm / formda kalmak
3. Yaş: 30 altı / 30-44 / 45-59 / 60 ve üstü / söylemek istemiyorum
4. Boy: 165 cm altı / 165-174 / 175-184 / 185 ve üstü / bilmiyorum
5. Kilo: 65 kg altı / 65-79 / 80-94 / 95 ve üstü / bilmiyorum
6. Haftada kaç gün çalışabilirsin: 3 / 4 / 5 / 6
7. "Çalışma için bir sıralaman var mı, yoksa ben mi önereyim?": sen öner / kendi sıralamam var. Kendi sıralamam varsa her gün için ayrı sor: göğüs / sırt / bacak / omuz / kol / karın / üst vücut / alt vücut / tüm vücut (birden fazla seçilebilir, günde en fazla 3)
8. Ağrı ya da sakatlık (birden fazla seçilebilir): yok / omuz / bel / diz
9. Nerede çalışıyorum (birden fazla seçilebilir): spor salonu / evde dumbbell ile / evde aletsiz`,
`Ciddi bir sağlık sorunum varsa önce doktoruma danışmamı söyle. Sonra programı TEK bir JSON kod bloğu olarak, tam bu biçimde yaz:`,
`Kurallar:
- "days" sıralı listedir (1. gün, 2. gün...), her idman günü için bir kayıt. Dinlenme günü ve haftanın gün adları olmasın.
- "level": beginner, intermediate ya da advanced.
- "regions": upper, lower, full, chest, back, legs, shoulders, arms, core içinden 1-3 tane.
- "sets", "reps", "minutes" ve "seconds" tek bir tam sayı olsun, aralık yazma. Kardiyoda yalnızca "minutes" kullan.
- Gün adları Türkçe olsun. Hareket adlarını aşağıdaki listeden aynen kopyala. Listede uygunu yoksa bilinen İngilizce adıyla başka hareket yaz.
- Kod bloğunda programdan başka şey olmasın. Altına, bloğu kopyalayıp uygulamaya dönmemi ve "Programı içe aktar"a basmamı yaz.`,
'Hareketler: ','Kardiyo: '];
  return [T[0],T[1],T[2],sample(EN_UI()),T[3],T[4]+names(c=>!c),T[5]+names(c=>c)].join('\n\n')}
const url=p=>'https://claude.ai/new?q='+encodeURIComponent(p);

// ---------- hareket adı eşleştirme ----------
const SYN={db:'dumbbell',bb:'barbell',ez:'e-z',pullup:'pull up',chinup:'chin up',pushup:'push up',pressup:'push up',situp:'sit up',pulldown:'pull down',pushdown:'push down',stepup:'step up',treadmil:'treadmill',ohp:'overhead press',rdl:'romanian deadlift',abs:'ab',abdominal:'ab',military:'shoulder',overhead:'shoulder',walking:'walk',running:'run',jogging:'run',flye:'fly'};
const words=s=>String(s).toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9ğüşöçı]+/g,' ').trim().split(' ').map(w=>w.length>2&&!w.endsWith('ss')?w.replace(/s$/,''):w).flatMap(w=>(SYN[w]||w).split(' ')).filter(w=>w&&!['the','with','on','a','and','grip','to'].includes(w));
const GEAR_W=['dumbbell','barbell','cable','kettlebell','band','smith','machine'],gearOf=d=>({dumbbell:'dumbbell',barbell:'barbell',cable:'cable',machine:'machine',kettlebells:'kettlebell',bands:'band'})[d?.eq];
// Aletsiz ya da salondaki adıyla yazılanlar
const ALIAS={'bench press':45,'lateral raise':682,'dumbbell lateral raise':682,'stationary bike':90,bike:90,cycling:90,treadmill:868,'incline walk':868,rowing:624,'rowing machine':624,elliptical:263,'elliptical machine':263,'stair climber':758,'cable fly':114,'cable chest fly':114};
let IDX=null;
function match(name){
  const C=common(),low=String(name).trim().toLowerCase(),ex=[...C,...getLib().map(d=>({id:'x-'+d.k,n:d.n}))].find(x=>x.n.toLowerCase()===low);if(ex)return{id:ex.id,n:ex.n,exact:true};
  const al=ALIAS[words(name).join(' ')];if(al)return{id:'x-'+al,n:getLib()[al].n};
  if(!IDX){const pop=new Set(C.map(x=>x.id));IDX=[...C,...getLib().filter(d=>d.c!=='stretching'&&!pop.has('x-'+d.k)).map(d=>({id:'x-'+d.k,n:d.n}))].map(x=>({...x,w:[...new Set(words(x.n))],p:pop.has(x.id)?.15:0}))}
  const q=[...new Set(words(name))];if(!q.length)return null;let best=null,bs=0;
  for(const x of IDX){const hit=q.filter(w=>x.w.includes(w)).length;if(!hit)continue;
    let s=hit/q.length/2+hit/(q.length+x.w.length)+x.p;
    const qg=q.filter(w=>GEAR_W.includes(w)),xg=x.w.filter(w=>GEAR_W.includes(w)),eg=gearOf(x.id.startsWith('x-')&&getLib()[+x.id.slice(2)]);if(eg&&!xg.length)xg.push(eg);if(qg.length&&xg.length&&!qg.some(w=>xg.includes(w)))s-=.4;
    if(s>bs){bs=s;best=x}}
  return best&&bs>=.8?{id:best.id,n:best.n}:null}

// ---------- dönen metni okuma ----------
function json(t){t=String(t||'').replace(sample(0),'').replace(sample(1),'') // yönlendirmedeki örnek, program sanılmasın
    .replace(/[“”„]/g,'"').replace(/\u00a0/g,' ');const tries=[...t.matchAll(/```[a-z]*\s*([\s\S]*?)```/gi)].map(m=>m[1]).reverse();
  const a=t.indexOf('{'),b=t.lastIndexOf('}');if(a>=0&&b>a)tries.push(t.slice(a,b+1));
  for(const x of tries)for(const y of [x,x.replace(/,\s*([}\]])/g,'$1')])try{const o=JSON.parse(y);if(Array.isArray(o?.days))return o}catch(e){}
  return null}
const int=(v,lo,hi,d)=>{const m=String(v??'').match(/\d+/);return m?Math.min(hi,Math.max(lo,+m[0])):d};
/** Metinden plan üretir; okunamazsa null. Kütüphane yüklü olmalı. */
function read(text){const o=json(text);if(!o)return null;const lv=LEVEL[String(o.level).toLowerCase()]||'o',days=[];
  for(const d of o.days.slice(0,7)){const items=[];
    for(const e of (Array.isArray(d?.exercises)?d.exercises:[]).slice(0,20)){const raw=String(e?.name??'').trim().slice(0,80);if(!raw)continue;
      const m=match(raw),id=m?.id||'u-'+raw.toLowerCase().replace(/[^a-z0-9ğüşöçı]+/g,'-'),c=isCar(id);
      let x=id,i=2;if(items.some(y=>y.ex===x)){if(!c)continue;while(items.some(y=>y.ex===x))x=id+'~'+i++}
      const it={ex:x,n:m?.n||raw,sets:c?1:int(e.sets,1,10,3),reps:int(c?e.minutes??e.reps:e.reps,1,c?300:100,10),kg:c?0:null,note:''};
      if(!c&&e.reps==null&&(e.seconds!=null||e.minutes!=null)){const sec=e.seconds!=null;it.reps=sec?int(e.seconds,1,600,30):int(e.minutes,1,60,5);it.note=sec?'Tekrar yerine saniye.':'Tekrar yerine dakika.';it.u=sec?'sn':'dk'}
      if(!m)it.ai='';else if(!m.exact)it.ai=raw;items.push(it)}
    if(items.length)days.push({n:String(d.name||'').trim().slice(0,40),o:[...new Set((Array.isArray(d.regions)?d.regions:[]).map(r=>REGS[String(r).toLowerCase()]).filter(Boolean))].slice(0,3).join('+')||null,items})}
  return days.length?{k:days.length,lv,ai:1,days}:null}
return{prompt,url,read,match}};
