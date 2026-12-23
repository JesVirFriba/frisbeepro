process.env.TZ='Europe/Helsinki'; process.env.FAKE_NOW='2026-12-29T10:00:00+02:00';
const {boot,APP}=require('./harness.js'); const {w,errors}=boot(APP);
setTimeout(()=>{ console.log(w.eval(`(function(){
 const R=[]; const ok=(n,c,x='')=>R.push((c?'OK   ':'VIRHE')+' '+n+(x!==''?' → '+String(x).slice(0,200):''));
 const tryit=(n,f)=>{try{f();}catch(e){R.push('VIRHE '+n+': '+e.message);}};
 tryit('päivät',()=>{
  ok('maanantaina', garminDay('2026-12-28')&&garminDay('2027-02-01')); ok('ei muina päivinä', !garminDay('2026-12-29')&&!garminDay('2027-01-03'));
  ok('ei loman keskellä, kotiinpaluupäivänä kyllä', !garminDay('2027-01-04')&&!garminDay('2027-01-11')&&garminDay('2027-01-18'));
 });
 tryit('viikkonäkymä',()=>{
  showPg('train'); trainTab('week',null); const chip=()=>[...document.querySelectorAll('.sess-chip')].filter(x=>/Garmin/.test(x.textContent));
  ok('yksi merkki viikossa', chip().length===1); ok('tekemätön siirtyy tähän päivään', !!garminChip('2026-12-29')&&!garminChip('2026-12-28')); ok('tuleva viikko: maanantai', !!garminChip('2027-01-25')&&!garminChip('2027-01-26')); const d0=!!getDone('2026-12-28'), r0=weekReview(0).done;
  chip()[0].click(); ok('kuittaus toimii myös tiistaina', get('garmin_2026-12-28')===true&&/✓ Garmin/.test(chip()[0].textContent));
  ok('ei merkitse treeniä tehdyksi', !!getDone('2026-12-28')===d0&&weekReview(0).done===r0);
  ok('tehty näkyy maanantaina', !garminChip('2026-12-29')&&!!garminChip('2026-12-28')); chip()[0].click(); ok('peruutus', !get('garmin_2026-12-28')&&/○ Garmin/.test(chip()[0].textContent));
 });
 return R.join('\\n'); })()`)); if(errors&&errors.length)console.log('VIRHE sivuvirheet',errors.slice(0,3)); process.exit(0); },1500);
