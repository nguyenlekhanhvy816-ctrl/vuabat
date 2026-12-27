// Công thức và thuật toán, không đụng giao diện
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), r5=x=>Math.round(x/5)*5, sum=(a,f)=>a.reduce((s,x)=>s+(+f(x)||0),0);
const dkey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const kdate=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addDay=(k,n)=>{const d=kdate(k);d.setDate(d.getDate()+n);return dkey(d)};
const fold=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
// "350+420", "1,5", "1.200" đều đọc được
const num=s=>{let t=0,ok=false;for(let p of String(s??'').split('+')){p=p.replace(/\s/g,'');if(!p)continue;
  if(/^\d{1,3}(\.\d{3})+$/.test(p))p=p.replace(/\./g,'');const v=parseFloat(p.replace(',','.'));if(isFinite(v)){t+=v;ok=true}}return ok?t:null};

// Mifflin-St Jeor
const bmr=p=>10*p.kg+6.25*p.cm-5*p.age+(p.sex==='nam'?5:-161);
const REST=1.2;
function goals(p){
  const b=bmr(p), base=Math.round(b*REST), floor=p.sex==='nam'?1500:1200;
  const want=base+p.exk-p.def, eat=Math.max(floor,Math.round(want/10)*10);
  const real=base+p.exk-eat, left=Math.max(0,p.kg-p.goal);
  const weeks=real>0&&left>0?left*7700/real/7:null;
  return{b:Math.round(b),base,floor,eat,real,capped:want<floor,weeks,perWeek:real*7/7700,protein:Math.round(p.goal*1.6)};
}
// ACSM: tốc độ km/h, độ dốc %
const walkMet=(v,g=0)=>{const m=v*1000/60;return(0.1*m+1.8*m*g/100+3.5)/3.5};
const netMin=(met,kg)=>Math.max(.1,(met-1))*3.5*kg/200; // kcal thêm mỗi phút, đã trừ phần nghỉ
function burned(p,day,isToday){
  const h=day?.health||{}, ex=sum(Object.values(day?.ex||{}).filter(Boolean),x=>x.k), b=bmr(p);
  const est=b*REST+ex; let band=h.total>=b*.9?h.total:h.active>0?b*1.1+h.active:null;
  if(band==null)return{k:Math.round(est),src:'est',ex};
  if(isToday&&band<est)return{k:Math.round(est),src:'est',ex};
  return{k:Math.round(band),src:'band',ex};
}
const eaten=day=>{const l=Object.values(day?.log||{}).filter(Boolean);return{k:Math.round(sum(l,x=>x.k)),p:Math.round(sum(l,x=>x.p)),l}};
const dishNut=ing=>({k:sum(ing,i=>i.k*i.g/100),p:sum(ing,i=>i.p*i.g/100)});

// ---- Thực đơn ----
const SLOTS={sang:'Bữa sáng',trua:'Bữa trưa',toi:'Bữa tối',phu:'Bữa phụ'};
const SHARE={sang:.25,trua:.36,toi:.3,phu:.09};
function makeStock(pan,plan){
  const s={};for(const[id,g]of Object.entries(pan.items||{}))if(g!==null&&g!==false)s[id]=g===true?Infinity:+g;
  for(const d of plan||[])for(const m of Object.values(d.meals))for(const it of m)for(const i of it.ing)if(i.id&&s[i.id])s[i.id]=Math.max(0,s[i.id]-i.g);
  return s}
function mk(r,f,stock){
  const ing=r.ing.map(({id,g})=>{const q=F[id];let G=id==='trung'?Math.max(1,Math.round(g*f/55))*55:F[id].cat==='gv'?g:Math.max(5,r5(g*f));
    const have=Math.min(stock[id]||0,G);return{id,n:q.n,g:G,k:q.k,p:q.p,c:Math.round((G-have)*q.c/100)}});
  const x=dishNut(ing);return{r:r.i,ty:r.ty,n:r.n,t:r.t,how:r.how,ing,k:Math.round(x.k),p:Math.round(x.p),c:sum(ing,i=>i.c)}}
const eat1=(it,stock)=>{for(const i of it.ing)if(stock[i.id])stock[i.id]=Math.max(0,stock[i.id]-i.g)};
function allowed(r,pan){
  if(pan.mode==='chay'&&!r.tags.includes('chay'))return false;
  const av=(pan.avoid||'').split(/[,;\n]/).map(x=>fold(x.trim())).filter(Boolean);
  const txt=fold(r.n+' '+r.ing.map(i=>F[i.id].n).join(' '));
  return!av.some(a=>new RegExp('(^|[^a-z])'+a.replace(/[^a-z0-9 ]/g,'')+'([^a-z]|$)').test(txt))}
function choose(ty,ctx){
  const{pan,stock,used,left,fair,rnd,skip}=ctx;
  const c=RECIPES.filter(r=>r.ty===ty&&!skip?.includes(r.i)&&allowed(r,pan)).map(r=>{
    let val=0,cov=0,cost=0,p=0,k=0;
    for(const{id,g}of r.ing){const q=F[id],v=q.c*g/100,h=Math.min(stock[id]||0,g)/g;val+=v;cov+=v*h;cost+=v*(1-h);p+=q.p*g/100;k+=q.k*g/100}
    let s=5*(val?cov/val:0)-3*Math.max(0,cost-fair)/Math.max(fair,4000)-(used[r.i]||0)*3+rnd()*1.2;
    s+=Math.min(2,(pan.taste||[]).filter(t=>r.tags.includes(t)).length)*1.3;
    if(pan.mode==='dam')s+=p*400/k/25; if(pan.mode==='nhanh')s+=r.t<=15?2:-(r.t-15)/8;
    if(pan.mode==='it')s-=r.ing.some(i=>F[i.id].cat==='tinh')?1.5:0;
    if(cost>left)s-=40+cost/1000;
    return{r,s}}).sort((a,b)=>b.s-a.s);
  return c[0]?.r}
function addRice(meal,target,pan,stock){
  const id=stock.gaolut>0&&!(stock.gao>0)?'gaolut':'gao', q=F[id], max=pan.mode==='it'?30:100;
  let g=r5((target-sum(meal,m=>m.k))/q.k*100); if(g<15)return meal; g=Math.min(max,g);
  const have=Math.min(stock[id]||0,g), it={rice:1,ty:'com',n:id==='gao'?'Cơm trắng':'Cơm gạo lứt',ing:[{id,n:q.n,g,k:q.k,p:q.p,c:Math.round((g-have)*q.c/100)}],how:[`Nấu ${g} g gạo, được khoảng ${r5(g*2.6)} g cơm chín.`]};
  it.k=Math.round(g*q.k/100);it.p=Math.round(g*q.p/100);it.c=it.ing[0].c;eat1(it,stock);return[...meal,it]}
function makePlan(pan,kcal,start,rnd=Math.random){
  const stock=makeStock(pan),used={},days=[];let left=pan.budget??0;const N=pan.days||1;
  for(let d=0;d<N;d++){const meals={};
    const dayFair=left/(N-d);
    const get=(ty,share,f)=>{const r=choose(ty,{pan,stock,used,left,fair:dayFair*share,rnd});if(!r)return[];
      used[r.i]=(used[r.i]||0)+1;const base=dishNut(r.ing.map(i=>({...F[i.id],g:i.g}))).k;
      const it=mk(r,f(base),stock);eat1(it,stock);left-=it.c;return[it]};
    for(const s of['sang','trua','toi']){const T=kcal*SHARE[s];
      if(s==='sang')meals[s]=get('sang',.25,b=>clamp(T/b,.7,1.4));
      else{const m=[...get('man',.28,b=>clamp(T*(pan.mode==='it'?.7:.52)/b,.8,2)),...get('canh',.07,()=>1)];
        meals[s]=addRice(m,T,pan,stock);left-=sum(meals[s].slice(m.length),x=>x.c)}}
    const rest=kcal-sum(Object.values(meals).flat(),m=>m.k);
    meals.phu=rest>50?get('phu',.08,b=>clamp(rest/b,.6,2)):[];
    days.push({date:addDay(start,d),meals})}
  return days}
function swapDish(plan,di,slot,mi,pan,kcal,rnd=Math.random){
  const p=structuredClone(plan),meal=p[di].meals[slot],old=meal[mi];meal.splice(mi,1);
  const all=p.flatMap(d=>Object.values(d.meals).flat()),stock=makeStock(pan,p),used={};all.forEach(x=>{if(x.r!=null)used[x.r]=(used[x.r]||0)+1});
  const left=(pan.budget??0)-sum(all,x=>x.c);
  const r=choose(old.ty,{pan,stock,used,left,fair:Math.max(old.c,5000),rnd,skip:[...(old.skip||[]),old.r]});
  if(!r)return null;const b=dishNut(r.ing.map(i=>({...F[i.id],g:i.g}))).k;
  const it=mk(r,clamp(old.k/b,.7,1.6),stock);it.skip=[...(old.skip||[]),old.r].slice(-5);eat1(it,stock);meal.splice(mi,0,it);
  return p}

// ---- Bài tập ----
function readiness(h){const w=[];if(h?.sleep&&h.sleep<6)w.push(`ngủ ${String(h.sleep).replace('.',',')} giờ`);if(h?.score&&h.score<60)w.push(`điểm ngủ ${h.score}`);if(h?.stress>=70)w.push(`stress ${h.stress}`);return w}
function workout(p,h,date,speed=5){
  const tired=readiness(h),wd=kdate(date).getDay(),goal=Math.round(p.exk*(tired.length?.5:1)),kg=p.kg;
  const T=[
    {n:'Đi bộ thả lỏng',c:[],st:['gap','embe']},{n:'Chân, mông và đi bộ',c:['squat','cau','lunge','nangoi'],st:['gap']},
    {n:'Đi bộ dốc',c:[],inc:4,st:['gap']},{n:'Bụng, lưng và đi bộ',c:['plank','deadbug','birddog','cau'],st:['embe']},
    {n:'Đi bộ nhanh chậm xen kẽ',c:[],iv:1,st:['gap']},{n:'Toàn thân và đi bộ',c:['squat','chongday','jack','deadbug'],st:['gap','embe']},
    {n:'Đi bộ đều đường dài',c:[],st:['gap']}][tired.length?0:wd];
  const steps=[];const walk=(min,v,inc,lb)=>steps.push({x:'dibo',n:lb,sec:Math.round(min*60),v,inc,k:netMin(walkMet(v,inc),kg)*min});
  walk(3,Math.min(speed,3.5),0,'Khởi động trên máy');
  let k=0;for(let r=0;r<(T.c.length?2:0);r++)for(const id of T.c){steps.push({x:id,n:X[id].n,sec:40,round:r+1,k:netMin(X[id].met,kg)*40/60},{rest:1,n:'Nghỉ',sec:20,k:0})}
  const inc=T.inc||0;k=sum(steps,s=>s.k);
  if(T.iv){const fast=speed+.8,slow=Math.max(3,speed-1),cyc=netMin(walkMet(fast),kg)+2*netMin(walkMet(slow),kg);const c=clamp(Math.round((goal-k)/cyc),3,18);
    for(let i=0;i<c;i++){walk(1,fast,0,`Nhanh, lượt ${i+1}/${c}`);walk(2,slow,0,`Chậm, lượt ${i+1}/${c}`)}}
  else walk(clamp(Math.round((goal-k)/netMin(walkMet(speed,inc),kg)),5,60),speed,inc,inc?'Đi bộ dốc':'Đi bộ đều');
  for(const id of T.st)steps.push({x:id,n:X[id].n,sec:60,k:netMin(X[id].met,kg)});
  return{n:T.n,tired,goal,steps,min:Math.round(sum(steps,s=>s.sec)/60),k:Math.round(sum(steps,s=>s.k)),iv:!!T.iv,inc,circuit:T.c}}
// rows: [{n,met,min|null}] -> chia đều phần calo còn thiếu cho các bài chưa nhập phút
function solveMine(rows,goal,kg){
  const fixed=rows.filter(r=>r.min>0),open=rows.filter(r=>!(r.min>0)),rest=Math.max(0,goal-sum(fixed,r=>r.min*netMin(r.met,kg)));
  const out=rows.map(r=>{const m=r.min>0?r.min:Math.ceil(rest/open.length/netMin(r.met,kg));return{...r,m,k:Math.round(m*netMin(r.met,kg)),auto:!(r.min>0)}});
  return{rows:out,min:sum(out,r=>r.m),k:sum(out,r=>r.k)}}
