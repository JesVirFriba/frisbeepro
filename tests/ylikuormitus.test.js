process.env.TZ='Europe/Helsinki'; process.env.FAKE_NOW='2026-12-20T10:00:00+02:00';
const {boot,APP}=require('./harness.js'); const {w,errors}=boot(APP);
setTimeout(()=>{ console.log(w.eval(`(function(){
 const R=[]; const ok=(n,c,x='')=>R.push((c?'OK   ':'VIRHE')+' '+n+(x?' → '+String(x).slice(0,200):''));
 const tryit=(n,f)=>{try{f();}catch(e){R.push('VIRHE '+n+': '+e.message);}};
 tryit('paluuportaat',()=>{
  set('events',[{type:'kevennys',date:'2026-12-07',dateTo:'2026-12-20',throwFactor:0.6,name:'k'},{type:'loma',name:'Sairaana',date:'2027-02-01',dateTo:'2027-02-03'},{type:'kevennys',date:'2027-03-01',dateTo:'2027-03-10',throwFactor:0.6,name:'k2'}]);
  let r=returnWindowOf('2026-12-22'); ok('joulukuun kevennys: vk 1/2 kerroin 0.7', r&&r.f===0.7&&r.wk===1&&r.of===2&&r.label==='kevennysjaksolta');
  r=returnWindowOf('2026-12-29'); ok('joulukuun kevennys: vk 2/2 kerroin 0.85', r&&r.f===0.85&&r.wk===2);
  ok('joulukuu: 4.1. ei enää paluuta', !returnWindowOf('2027-01-04'));
  r=returnWindowOf('2027-02-05'); ok('sairaus vk 1/3 kerroin 0.6', r&&r.f===0.6&&r.wk===1&&r.of===3);
  r=returnWindowOf('2027-02-12'); ok('sairaus vk 2/3 kerroin 0.75', r&&r.f===0.75&&r.wk===2);
  r=returnWindowOf('2027-02-20'); ok('sairaus vk 3/3 kerroin 0.9', r&&r.f===0.9&&r.wk===3);
  ok('sairaus: 25.2. ei enää paluuta', !returnWindowOf('2027-02-25'));
  r=returnWindowOf('2027-03-12'); ok('kevennys 2027 vk 1/2 kerroin 0.7', r&&r.f===0.7&&r.wk===1&&r.of===2);
  r=returnWindowOf('2027-03-20'); ok('kevennys 2027 vk 2/2 kerroin 0.85', r&&r.f===0.85&&r.wk===2);
  ok('kevennys 2027: 3. viikko normaali', !returnWindowOf('2027-03-26'));
  const pr=throwProgramFor('2027-02-09','tek'); ok('ohjelman teksti näyttää paluuviikon ja prosentit', pr.ret&&/vk 1\\/3/.test(pr.note)&&/−40 %/.test(pr.note), pr.note.slice(-120));
 });
 tryit('varoitusvärit',()=>{
  set('events',[]); const td=dateStr(new Date()); const sh=function(n){return wbShift(td,n);};
  ok('aluksi vihreä', loadSignals(td).level==='green');
  wbSet('pain','4'); ok('kipu 4 -> keltainen', loadSignals(td).level==='yellow');
  wbSet('pain','6'); ok('kipu 6 -> punainen', loadSignals(td).level==='red');
  wbSet('pain',''); wbSet('sick',true); ok('sairauden oire -> punainen', loadSignals(td).level==='red'); wbSet('sick',false); ok('oire pois -> vihreä', loadSignals(td).level==='green');
  for(let i=3;i<=16;i++)set('wb_'+sh(-i),{sleep:4,energy:5,sore:1,mot:4});
  set('wb_'+sh(-1),{sleep:2,energy:2,sore:4,mot:2}); set('wb_'+td,{sleep:2,energy:2,sore:4,mot:2});
  ok('vointi alle omaa tasoa 2 pv -> keltainen', loadSignals(td).level==='yellow');
  set('wb_'+sh(-2),{sleep:2,energy:2,sore:4,mot:2}); ok('vointi alle 3 pv -> punainen', loadSignals(td).level==='red');
  set('wb_'+sh(-2),{sleep:4,energy:5,sore:1,mot:4}); wbSet('pain','4'); ok('kaksi keltaista -> punainen', loadSignals(td).level==='red'&&loadSignals(td).yellow===2);
  window.wbExpand=false; const hc=wbCardHtml(); ok('täytetty vointikortti kutistuu yhdelle riville (Muokkaa)', /Muokkaa/.test(hc)&&!/Sairauden oireita/.test(hc), hc.length); window.wbExpand=true; const h=wbCardHtml(); ok('vointikortti renderöityy', /Vointi tänään/.test(h)&&/Punainen/.test(h)&&/Sairauden oireita/.test(h));
  ok('wb_ ei synkkaudu (local-only)', FP_LOCAL_ONLY.test('wb_'+td)&&!Object.keys(fpStripLocal({['wb_'+td]:1,x:2})).some(k=>k.indexOf('wb_')===0));
 });
 return R.join('\\n'); })()`)); if(errors&&errors.length)console.log('ERRORS',errors.slice(0,3)); process.exit(0); },1500);
