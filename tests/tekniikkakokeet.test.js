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
 tryit('render',()=>{ showPg('train'); trainTab('throw_tek',null); const el=document.getElementById('train-content'); const t=el.textContent;
   ok('vain yksi harjoite näkyy',/Painonsiirto ensin/.test(t)&&!/Kyynärpää-koe|Etujalka linjalle|Pysäytys laskeutumiseen|Matala pitkä askel|Askelpituuskoe|Askelportaikko|Spin-peli|Muut harjoitteet/.test(t)); ok('yksi vihje',(t.match(/Vie rintakehä etujalan päälle/g)||[]).length===1); ok('ei kuvausta eikä mittausta',!/240 fps|Mittaus:/.test(t));
   set('thx_done_b1','2026-12-07'); set('thx_note_b1','vanha'); const n0=thxCount('f1'); thxAnswer('f1','k'); ok('Kyllä merkitsee tehdyksi',get('thx_done_f1')==='2026-12-08'&&thxCount('f1')===n0+1); thxAnswer('f1','e'); ok('vaihto ei kahdenna',get('thx_ans_f1_2026-12-08')==='e'&&thxCount('f1')===n0+1); thxAnswer('f1','e'); ok('sama nappi peruu',!get('thx_done_f1')&&thxCount('f1')===n0); ok('vanhat kirjaukset säilyvät',get('thx_done_b1')==='2026-12-07'&&get('thx_note_b1')==='vanha');
   ok('paluu 10 heittoa',thDrillsToday('2026-12-22',{ret:true})[0].n===10); ok('kevennysviikko 25.–31.1. 10 heittoa',thDrillsToday('2027-01-26',throwProgramFor('2027-01-26','tek'))[0].n===10); ok('normaali 16',thDrillsToday('2026-12-29',{ph:2})[0].n===16); ok('CSV-valikko: vain F1',sdLabelOptions().filter(o=>/^x:/.test(o[0])).map(o=>o[0]).join()==='x:f1'); ok('vanhan erän nimi näkyy',/Kyynärpää/.test(sdLabelText('x:b1:a')));
   const mk=d=>thDrillHtml(thDrillsToday(d,{ret:true})[0],1,d); ok('mittausohje vain 25.–31.1.',/Tällä viikolla mittaus/.test(mk('2027-01-26'))&&!/Tällä viikolla mittaus/.test(mk('2027-01-24'))&&!/Tällä viikolla mittaus/.test(mk('2027-02-01'))); });
 return R.join('\\n'); })()`)); if(errors&&errors.length)console.log('ERRORS',errors.slice(0,3)); process.exit(0); },1500);
