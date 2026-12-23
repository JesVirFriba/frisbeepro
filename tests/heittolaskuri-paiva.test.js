process.env.TZ='Europe/Helsinki'; process.env.FAKE_NOW='2026-12-23T10:00:00+02:00';
const {boot,APP}=require('./harness.js'); const {w,errors}=boot(APP);
setTimeout(()=>{ console.log(w.eval(`(function(){
 const R=[]; const ok=(n,c,x='')=>R.push((c?'OK   ':'VIRHE')+' '+n+(x!==''?' → '+String(x).slice(0,200):''));
 const tryit=(n,f)=>{try{f();}catch(e){R.push('VIRHE '+n+': '+e.message);}};
 const V=d=>getThrowVolume(d); const open=d=>{showPg('train');openSession('throw_tek',d,'heitto_tek');}; const tab=()=>{trainTab('throw',document.querySelector('.tb'));};
 const p=throwProgramFor('2026-12-22','tek'), s=THROW_SESSIONS[p.cw].find(x=>x.id.replace(/w[0-9]+$/,'')===p.pick[0]), key=i=>'tho_'+p.ns+'_'+s.id+'_'+s.exercises[i].id, per=i=>thPerSet(s.exercises[i]);
 tryit('uusi kuittaus',()=>{
  setSets(key(0),2); open('2026-12-22'); const a=2*per(0); ok('eilinen saa omat heittonsa', V('2026-12-22')===a, V('2026-12-22'));
  tab(); ok('Heitto-välilehden avaaminen tänään ei kopioi heittoja', V('2026-12-23')===0&&V('2026-12-22')===a, V('2026-12-23'));
  setSets(key(1),1); renderThrow(); ok('tänään kuitattu sarja kuuluu tälle päivälle', V('2026-12-23')===per(1)&&V('2026-12-22')===a, V('2026-12-23'));
  open('2026-12-22'); ok('eilinen pysyy ennallaan', V('2026-12-22')===a);
  setSets(key(1),0); tab(); ok('peruutus poistaa tämän päivän heitot', V('2026-12-23')===0&&V('2026-12-22')===a);
  setSets(key(0),1); tab(); ok('peruttu vanha sarja vähennetään oikealta päivältä', V('2026-12-22')===per(0)&&V('2026-12-23')===0, V('2026-12-22'));
 });
 tryit('vanha data ilman päivämerkintää',()=>{
  Object.keys(ld()).filter(k=>/^thcr_/.test(k)).forEach(k=>set(k,null)); setSets(key(0),2); set('throw_volume',{'2026-12-22':2*per(0)}); tab(); ok('kuuluu päivälle, jolla heitot jo ovat', V('2026-12-23')===0&&V('2026-12-22')===2*per(0));
 });
 tryit('käsin korjattu määrä',()=>{ thVolManual('2026-12-22',50); open('2026-12-22'); ok('käsin syötetty säilyy', V('2026-12-22')===50); });
 tryit('selaus ei muuta tietoja',()=>{ const b=JSON.stringify(ld()); for(let i=1;i<60;i++){const ds=wbShift('2026-12-23',i);const pl=buildWeekPlan(getWeekDates(weekOffsetOf(new Date(ds+'T12:00:00')))).find(x=>x.date===ds);pl.sessions.forEach(x=>{const r=SESSION_ROUTE[x];if(r)openSession(r,ds,x);});} const a=JSON.parse(b),c=ld(); const e=[...new Set([...Object.keys(a),...Object.keys(c)])].filter(k=>JSON.stringify(a[k])!==JSON.stringify(c[k])); ok('treenien selaaminen ei kirjoita mitään', e.length===0, e.join()); });
 return R.join('\\n'); })()`)); if(errors&&errors.length)console.log('VIRHE sivuvirheet',errors.slice(0,3)); process.exit(0); },1500);
