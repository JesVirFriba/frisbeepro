process.env.TZ='Europe/Helsinki'; process.env.FAKE_NOW='2026-12-22T13:30:00+02:00';
const {boot,APP}=require('./harness.js'); const {w,errors}=boot(APP);
setTimeout(()=>{ console.log(w.eval(`(function(){
 const R=[]; const ok=(n,c,x='')=>R.push((c?'OK   ':'VIRHE')+' '+n+(x?' → '+String(x).slice(0,200):''));
 const tryit=(n,f)=>{try{f();}catch(e){R.push('VIRHE '+n+': '+e.message);}};
 const D='2026-12-22';
 tryit('session kohtainen kuittaus',()=>{
  set('sub_checks',{}); set('done_map',{});
  const pl=plannedSessionsOf(D); ok('ti 22.12. suunnitelma sisältää heiton, liikkuvuuden ja putin', pl.indexOf('heitto_tek')>=0&&pl.indexOf('mob')>=0&&pl.indexOf('putti')>=0, pl.join());
  setSessionDone(D,throwKeysFor(D),true); ok('heiton kuittaus ei merkitse koko päivää tehdyksi', !getDone(D)&&getSubChecks(D).heitto_tek===true, JSON.stringify(getSubChecks(D)));
  setSessionDone(D,'putti',true); ok('putin kuittaus ei vielä merkitse päivää', !getDone(D));
  setSessionDone(D,'mob',true); ok('kun kaikki sessiot kuitattu, päivä on tehty', getDone(D));
  setSessionDone(D,throwKeysFor(D),false); ok('heiton peruutus poistaa päivän tehdyksi-tilan mutta jättää muut', !getDone(D)&&getSubChecks(D).putti===true&&getSubChecks(D).mob===true);
 });
 tryit('vanha koko päivän merkintä',()=>{
  set('sub_checks',{}); set('done_map',{}); setDone(D,1);
  setSessionDone(D,'heitto_tek',false); ok('vanha tehty-merkintä: yhden session peruutus jättää muut kuitatuiksi', !getDone(D)&&getSubChecks(D).putti===true&&!getSubChecks(D).heitto_tek, JSON.stringify(getSubChecks(D)));
 });
 tryit('heittosivun nappi',()=>{
  set('sub_checks',{}); set('done_map',{}); showPg('train'); openSession('throw',D,'heitto_tek');
  const b=Array.from(document.querySelectorAll('#train-content button')).find(x=>/Merkitse heittotreeni tehdyksi/.test(x.textContent)); ok('nappi löytyy', !!b);
  if(b){ b.click(); ok('nappi kuittaa vain heiton, päivä ei ole valmis', getSubChecks(D).heitto_tek===true&&!getDone(D), JSON.stringify(getSubChecks(D))+' done '+getDone(D));
   const b2=Array.from(document.querySelectorAll('#train-content button')).find(x=>/Tehty – peruuta/.test(x.textContent)); ok('peruutusnappi näkyy', !!b2); if(b2){b2.click(); ok('peruutus poistaa kuittauksen', !getSubChecks(D).heitto_tek);} }
 });
 tryit('putin tallennus',()=>{
  set('sub_checks',{}); set('done_map',{}); setSessionDone(D,'putti',true); ok('putti-kuittaus ei merkitse päivää', !getDone(D));
 });
 tryit('FAB piiloutuu vierittäessä',()=>{ const b=document.querySelector('button[onclick="openQuickResult()"]'); ok('FAB löytyy', !!b); window.scrollY=300; window.dispatchEvent(new Event('scroll')); ok('FAB piiloon alas vieritettäessä', b&&b.style.pointerEvents==='none'); window.scrollY=100; window.dispatchEvent(new Event('scroll')); ok('FAB takaisin ylös vieritettäessä', b&&b.style.pointerEvents===''); });
 return R.join('\\n'); })()`)); if(errors&&errors.length)console.log('ERRORS',errors.slice(0,3)); process.exit(0); },1500);
