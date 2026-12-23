process.env.TZ='Europe/Helsinki'; process.env.FAKE_NOW='2027-02-21T18:00:00+02:00';
const {boot,APP}=require('./harness.js'); const {w,errors}=boot(APP);
setTimeout(()=>{ console.log(w.eval(`(function(){
 const R=[]; const ok=(n,c,x='')=>R.push((c?'OK   ':'VIRHE')+' '+n+(x!==''?' → '+String(x).slice(0,220):''));
 const tryit=(n,f)=>{try{f();}catch(e){R.push('VIRHE '+n+': '+e.message);}};
 const W=o=>Object.assign({dates:['2027-03-08'],done:5,total:6,tek:40,nop:48,wb:[16,16,16],wbAvg:16,pain:1,painDays:0,sick:false},o), P=W({dates:['2027-03-01'],nop:40});
 const A=(o,n)=>weekAdvice(W(o),P,n||'2027-03-15');
 tryit('säännöt',()=>{
  ok('normaali', /Kaikki kunnossa/.test(A({})));
  ok('sairaus ensin', /Lepää/.test(A({sick:true,pain:8})));
  ok('kipu 5', /seuraa kipua/.test(A({pain:5}))); ok('kipu 4 kahtena päivänä', /seuraa kipua/.test(A({pain:4,painDays:2}))); ok('kipu 4 kerran ei riitä', !/kipua/.test(A({pain:4,painDays:1})));
  ok('vointi laski', /Vointi laski/.test(A({wbAvg:13}))); ok('nopeusheitot +50 %', /yli 20 %/.test(A({nop:60}))); ok('nopeus +20 % sallittu', !/yli 20 %/.test(A({nop:48})));
  ok('kevennyksestä paluu ei varoita', !/yli 20 %/.test(weekAdvice(W({dates:['2027-03-01'],nop:40}),W({dates:['2027-02-22'],nop:30}),'2027-03-08')));
  ok('väliin jääneet', /ei tarvitse ottaa kiinni/.test(A({done:2}))); ok('vointi kirjaamatta', /kirjaa vointi/.test(A({wb:[16]}))); ok('kevennysviikko tulossa', /kevennysviikko/.test(A({},'2027-03-22')));
 });
 tryit('oikea data',()=>{
  const d=getWeekDates(0).map(x=>dateStr(x)); d.forEach((x,i)=>{if(i<6)set('wb_'+x,{sleep:4,energy:4,mot:4,musc:4,pain:i===2?2:1});}); const sc={}; sc[d[1]]={heitto_nop:true}; set('sub_checks',sc); const dm={}; dm[d[0]]={done:true}; set('done_map',dm);
  const r=weekReview(0); const pl=buildWeekPlan(getWeekDates(0)), n0=pl[0].sessions.filter(x=>x!=='lepo').length, tot=pl.reduce((q,x)=>q+x.sessions.filter(y=>y!=='lepo').length,0); ok('harjoitukset lasketaan yksitellen', r.done===n0+1&&r.total===tot, r.done+'/'+r.total); ok('vointi ja kipu', r.wbAvg===16&&r.pain===2, r.wbAvg+' '+r.pain);
  showPg('train'); trainTab('week',null); ok('näkyy sunnuntaina kerran', document.querySelectorAll('#week-review').length===1); ok('oikea viikko', /15\\.2\\.–21\\.2\\./.test(document.getElementById('week-review').textContent));
 });
 return R.join('\\n'); })()`)); if(errors&&errors.length)console.log('VIRHE sivuvirheet',errors.slice(0,3)); process.exit(0); },1500);
