process.env.TZ='Europe/Helsinki'; process.env.FAKE_NOW='2026-12-22T13:30:00+02:00';
const {boot,APP}=require('./harness.js'); const {w,errors}=boot(APP);
setTimeout(()=>{ console.log(w.eval(`(function(){
 const R=[]; const ok=(n,c,x='')=>R.push((c?'OK   ':'VIRHE')+' '+n+(x?' → '+String(x).slice(0,200):''));
 const tryit=(n,f)=>{try{f();}catch(e){R.push('VIRHE '+n+': '+e.message);}};
 const bid=id=>id.replace(/w\\d+$/,'');
 const spd=(ds,mode)=>{const pr=throwProgramFor(ds,mode); let t=0; (THROW_SESSIONS[pr.cw]||[]).filter(s=>pr.pick.includes(bid(s.id))).forEach(s=>thAdapt(s,pr).exercises.forEach(e=>{if(/Maksiminopeus/.test(e.name))t+=(e.totalSets||0)*thPerSet(e);})); return t;};
 const tot=(ds,mode)=>{const pr=throwProgramFor(ds,mode); let t=0; (THROW_SESSIONS[pr.cw]||[]).filter(s=>pr.pick.includes(bid(s.id))).forEach(s=>thAdapt(s,pr).exercises.forEach(e=>{t+=(e.totalSets||0)*thPerSet(e);})); return t;};
 tryit('nopeusjakson viikkovolyymi',()=>{
  const wkSp=ws=>{const d=new Date(ws+'T12:00:00'); const a=[]; for(let i=0;i<7;i++){const x=new Date(d); x.setDate(x.getDate()+i); a.push(dateStr(x));} const plan=buildWeekPlan(getWeekDates(weekOffsetOf(d))); let t=0; plan.forEach(p=>{if(p.sessions.includes('heitto_nop'))t+=spd(p.date,'nop');}); return t;};
  const exp={'2027-02-01':24,'2027-02-08':32,'2027-02-15':40,'2027-02-22':30,'2027-03-01':40,'2027-03-08':48,'2027-03-15':56,'2027-03-22':42,'2027-03-29':48,'2027-04-05':56,'2027-04-12':64,'2027-04-19':48,'2027-04-26':48};
  const kev=['2027-02-22','2027-03-22','2027-04-19'];
  Object.keys(exp).forEach(k=>{const v=wkSp(k); ok('nopeusheitot vk '+k+' = '+exp[k], v===exp[k], v);});
  const ks=Object.keys(exp); for(let i=1;i<ks.length;i++){const a=wkSp(ks[i-1]),b=wkSp(ks[i]); if(a>=40&&b>a&&!kev.includes(ks[i-1]))ok('nousu enintään 20 % '+ks[i], b/a<=1.2, a+'->'+b); if(kev.includes(ks[i]))ok('kevennys 20–30 % '+ks[i], b/a>=0.7&&b/a<=0.8, a+'->'+b);}
  const sun=k=>{const d=new Date(k+'T12:00:00');d.setDate(d.getDate()+6);return dateStr(d);};
  ok('juoksu: vain kevennysviikot 35 min', ks.every(k=>pkTargetMin(sun(k))===(kev.includes(k)?35:45)), ks.map(k=>pkTargetMin(sun(k))).join());
  ok('otsikko kertoo kevennysviikon', /kevennysviikko/.test(throwProgramFor('2027-02-23','nop').title)&&!/kevennysviikko/.test(throwProgramFor('2027-02-16','nop').title));
  trainCtxSession='voima_a'; strManualWk=null; const vs=ds=>{trainCtxDate=ds;const c=strProgramCtx();return c.data[0].exercises.map(e=>c.cfg(e).sets).join();}; ok('voima: kevennysviikolla yksi sarja vähemmän', vs('2027-02-15')==='2,2,2,2'&&vs('2027-02-22')==='1,1,1,1'&&vs('2027-04-19')==='1,1,1,1', vs('2027-02-22')); trainCtxDate=null; trainCtxSession=null;
 });
 tryit('laskuri ja viikkorakenne',()=>{
  ok('heittoa sarjassa', [['8/sarja',8],['10 heittoa',10],['10 heittoa kumpaakin',20],['5–8 m, 8/sarja',8],['',0]].every(q=>thPerSet({detail:q[0]})===q[1]));
  const wk=k=>buildWeekPlan(getWeekDates(weekOffsetOf(new Date(k+'T12:00:00')))); const sum=k=>wk(k).reduce((a,p)=>a+p.sessions.filter(x=>/^heitto/.test(x)).reduce((b,x)=>b+tot(p.date,x==='heitto_nop'?'nop':'tek'),0),0);
  ok('viikko 1.2. laskee kaikki heitot', sum('2027-02-01')===182, sum('2027-02-01')); ok('viikko 15.3.', sum('2027-03-15')===220, sum('2027-03-15')); ok('tammikuu ennallaan', sum('2027-01-25')===178, sum('2027-01-25'));
  const w=wk('2027-02-01'); ok('ma nopeus, ke voima, pe lepo', w[0].sessions[0]==='teho'&&w[2].sessions[0]==='voima_a'&&w[4].sessions.join()==='lepo'); ok('ei maininta painavista kiekoista', !/kuormakiek/.test(w.map(d=>d.note).join()));
  const open=(d,s)=>{showPg('train');openSession('str',d,s);return [...document.querySelectorAll('#train-content .ex-name')].map(x=>x.textContent).join('|');}; const a=open('2027-02-01','teho'), b=open('2027-02-03','voima_a');
  ok('ma näyttää vain nopeustreenin', /Rinnalleveto/.test(a)&&/Pallo slam/.test(a)&&!/Maastaveto/.test(a), a); ok('ke näyttää vain voiman', /Maastaveto/.test(b)&&!/Rinnalleveto/.test(b));
  trainCtxDate='2027-02-22'; trainCtxSession='teho'; const c=strProgramCtx(); ok('kevennysviikolla nopeustreeni 4 × 1', c.data.find(x=>x.id==='strN').exercises.map(e=>c.cfg(e).sets).join()==='1,1,1,1');
  trainCtxDate='2027-05-03'; trainCtxSession='voima_a'; ok('vaihe 4: ei nopeustreeniä voimasivulla', strProgramCtx().data.length===1); trainCtxDate=null; trainCtxSession=null;
 });
 tryit('teho vk 16 kevennetty',()=>{
  const sets=ds=>{trainCtxDate=ds; trainCtxSession='teho'; const sp=strProgramCtx(); const dat=sp.data.find(x=>x.id==='strN')||sp.data[0]; return dat.exercises.reduce((a,ex)=>a+sp.cfg(ex).sets,0);};
  const a=sets('2027-01-20'), b=sets('2027-01-27'); ok('teho vk 16 (27.1.) ei enää 30 sarjaa', b<=24&&b>a, a+'->'+b);
  const c=sets('2027-01-13'); trainCtxDate=null; trainCtxSession=null;
 });
 tryit('paluuportaan 2. askel',()=>{
  set('events',[{type:'kevennys',date:'2026-12-07',dateTo:'2026-12-20',throwFactor:0.6,name:'k'}]);
  const n=tot('2026-12-22','tek'), m=tot('2026-12-29','tek'); ok('2. paluuviikko > 1. (80 vs 72)', m>n+4, n+' -> '+m);
  const r=returnWindowOf('2026-12-29'); ok('askel 2: f 0.85, sf 0.85', r&&r.f===0.85&&r.sf===0.85);
 });
 return R.join('\\n'); })()`)); if(errors&&errors.length)console.log('ERRORS',errors.slice(0,3)); process.exit(0); },1500);
