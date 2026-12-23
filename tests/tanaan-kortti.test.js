process.env.TZ='Europe/Helsinki'; process.env.FAKE_NOW='2027-02-02T10:00:00+02:00';
const {boot,APP}=require('./harness.js'); const {w,errors}=boot(APP);
setTimeout(()=>{ console.log(w.eval(`(function(){
 const R=[]; const ok=(n,c,x='')=>R.push((c?'OK   ':'VIRHE')+' '+n+(x!==''?' → '+String(x).slice(0,220):''));
 const tryit=(n,f)=>{try{f();}catch(e){R.push('VIRHE '+n+': '+e.message);}};
 const td=dateStr(new Date()); const fill=(p,sick)=>{set('wb_'+td,{sleep:4,energy:4,mot:4,musc:4,pain:p,sick:!!sick,t:1});set('kevenna_'+td,0);window.wbExpand=false;};
 const T=()=>{const d=document.createElement('div');d.innerHTML=wbCardHtml();return d.textContent;};
 const plan=buildWeekPlan(getWeekDates(0)).find(d=>d.date===td); ok('testipäivässä on heittotreeni', plan.sessions.some(s=>/^heitto_/.test(s)), plan.sessions.join());
 tryit('tilat',()=>{
  ok('ilman kirjausta ei näytetä vihreää', /Miten voit tänään/.test(T())&&!/🟢/.test(T()));
  fill(1); ok('vihreä: ohjelman mukaan, ei nappia', /Treenaa ohjelman mukaan/.test(T())&&!/Kevennä tämä/.test(T()));
  fill(4); ok('keltainen: nappi', /Kevennä tänään/.test(T())&&/Kevennä tämä treeni/.test(T()));
  fill(5); ok('kipu 5: ei heittoja, ei nappia', /Älä heitä tänään/.test(T())&&!/Kevennä tämä/.test(T()));
  fill(1,true); ok('sairaus: lepo, ei nappia', /Lepää tänään/.test(T())&&!/Kevennä tämä/.test(T()));
  fill(4); for(let i=3;i<=16;i++)set('wb_'+wbShift(td,-i),{sleep:5,energy:5,mot:5,musc:5,pain:0}); [0,1,2].forEach(i=>set('wb_'+wbShift(td,-i),{sleep:2,energy:2,mot:2,musc:2,pain:1}));
  ok('punainen vointi: noin puolet', /Kevennä reilusti/.test(T())&&/kevSet\\(2\\)/.test(wbCardHtml()));
 });
 tryit('kevennys vaikuttaa',()=>{
  const tot=()=>{const pr=throwProgramFor(td,'nop');const ss=THROW_SESSIONS[pr.cw].filter(s=>pr.pick.indexOf(s.id.replace(/w\\d+$/,''))>=0).map(s=>thKevenna(thAdapt(s,pr),td));return ss.flatMap(s=>s.exercises);};
  const sum=a=>a.reduce((q,e)=>q+(e.totalSets||0),0);
  set('kevenna_'+td,0); const a=tot(), pk0=pkTargetMin(td); trainCtxDate=td; trainCtxSession='voima_a'; strManualWk=null; const ex=STR_DATA[0].exercises[0]; const s0=strProgramCtx0().cfg({id:'x',sets:[4,4,4,4,4,4,4,4],reps:'8'}).sets; const dr0=thDrillsToday(td,{ph:3}).length;
  kevSet(1); const b=tot(); ok('taso 1: vähemmän sarjoja, samat liikkeet', Math.abs(sum(b)/sum(a)-0.7)<0.1&&b.length===a.length, sum(a)+' -> '+sum(b)); ok('juoksu lyhenee', pkTargetMin(td)<pk0, pk0+' -> '+pkTargetMin(td)); ok('oma harjoite pois', dr0===1&&thDrillsToday(td,{ph:3}).length===0);
  const s1=strProgramCtx(); ok('voiman otsikko kertoo', /kevennetty tänään/.test(s1.title)); ok('voimasarjat vähintään 1 eikä nouse', STR_M_DATA[0].exercises.every(e=>{const n0=strProgramCtx0().cfg(e).sets,n1=s1.cfg(e).sets;return n0===0?n1===0:(n1>=1&&n1<=n0);}));
  kevSet(2); const c=tot(); ok('taso 2: ei maksiminopeutta', !c.some(e=>/nopeus/i.test(e.name))&&sum(c)<sum(b), sum(c));
  ok('huominen ennallaan', kevOf(wbShift(td,1))===0&&pkTargetMin(wbShift(td,1))===pkTargetMin0(wbShift(td,1)));
  kevSet(0); ok('peruutus palauttaa', sum(tot())===sum(a)&&pkTargetMin(td)===pk0);
 });
 tryit('kevJako',()=>{ ok('8 → 6 sarjaa', kevJako([2,2,2,2],1).join()==='2,2,1,1'); ok('9 → 6', kevJako([3,3,3],1).join()==='2,2,2'); ok('puolet', kevJako([4,4,2],2).reduce((a,b)=>a+b)===5); ok('vähintään 1', kevJako([1,1],2).join()==='1,1'); ok('nolla pysyy', kevJako([0,4],1).join()==='0,3');
  set('kevenna_'+td,1); trainCtxDate=td; trainCtxSession='voima_a'; const d=strProgramCtx().data[0].exercises, t=c=>d.reduce((q,e)=>q+c.cfg(e).sets,0), r=t(strProgramCtx())/t(strProgramCtx0()); ok('voima noin −30 %', r>0.6&&r<0.8, r.toFixed(2)); set('kevenna_'+td,0); });
 tryit('jakson tavoite',()=>{ ok('tyhjä', /Ei vielä kirjauksia/.test(goalCardHtml('2027-01-20'))); set('thx_ans_f1_2027-01-19','k'); set('thx_ans_f1_2027-01-21','e'); set('thx_ans_f1_2027-01-23',null); ok('laskee vastaukset', /Tehty 2 kertaa, onnistui 1\\/2/.test(goalCardHtml('2027-01-26'))); ok('päättynyt jakso', /päättynyt/.test(goalCardHtml('2027-02-01'))); });
 tryit('viikkonäkymä',()=>{ showPg('train'); trainTab('week',null); ok('kortit näkyvät kerran', document.querySelectorAll('#wb-card').length===1&&document.querySelectorAll('#goal-card').length===1); });
 return R.join('\\n'); })()`)); if(errors&&errors.length)console.log('VIRHE sivuvirheet',errors.slice(0,3)); process.exit(0); },1500);
