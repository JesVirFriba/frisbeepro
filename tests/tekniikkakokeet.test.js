process.env.TZ='Europe/Helsinki'; process.env.FAKE_NOW='2026-12-08T10:00:00+02:00';
const {boot,APP}=require('./harness.js'); const {w,errors}=boot(APP);
setTimeout(()=>{ console.log(w.eval(`(function(){
 const R=[]; const ok=(n,c,x='')=>R.push((c?'OK   ':'VIRHE')+' '+n+(x?' → '+String(x).slice(0,230):''));
 const tryit=(n,f)=>{try{f();}catch(e){R.push('VIRHE '+n+': '+e.message);}};
 tryit('A rannesnap Tekniikka 1 -sessioissa vk 1–4',()=>{ let n=0; for(let k=1;k<=4;k++){ const t1=THROW_SESSIONS[k].find(s=>/^t1/.test(s.id)); if(t1&&t1.exercises.some(e=>e.name==='FH rannesnap lähietäisyydeltä'&&e.rpe==='low'&&e.totalSets>=3))n++; }
   ok('rannesnap kaikissa 4 viikossa (3+ sarjaa, matala RPE)', n===4, n); });
 tryit('A ylläpitosessiossa',()=>{ ok('ylläpito sisältää rannesnapin', THROW_SESSIONS[5].find(s=>/^t1m/.test(s.id)).exercises.some(e=>/rannesnap/.test(e.name))); });
 tryit('uniikit id:t',()=>{ for(let k=1;k<=8;k++){ THROW_SESSIONS[k].forEach(s=>{ const ids=s.exercises.map(e=>e.id); ok('uniikit id '+s.id,new Set(ids).size===ids.length); }); } });
 tryit('kokeet',()=>{ ok('BH 5, FH 2, kyynärpäkoe ja spin-peli määritelty', THROW_EXPERIMENTS.map(x=>x.id).join()==='b3,b4,bh1,bh2,bh3,f1,f3,b1,s1'); });
 tryit('render',()=>{ showPg('train'); trainTab('throw_tek',null); const t=document.getElementById('train-content').textContent;
   ok('kokeet näkyvät tekniikkasivulla', /Kyynärpää-koe/.test(t)&&/Etujalka linjalle/.test(t)&&/Pysäytys laskeutumiseen/.test(t)&&/Painonsiirto ensin/.test(t)&&/Matala pitkä askel ilman kiekkoa/.test(t)&&/Askelpituuskoe/.test(t)&&/Askelportaikko/.test(t)&&/Spin-peli/.test(t)&&!/BH rytmi ilman kiekkoa/.test(t)); 
   set('thx_done_b1','2026-12-08'); renderThrow(); ok('tehty näkyy', /Tehty 2026-12-08/.test(document.getElementById('train-content').textContent)); });
 return R.join('\\n'); })()`)); if(errors&&errors.length)console.log('ERRORS',errors.slice(0,3)); process.exit(0); },1500);
