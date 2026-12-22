process.env.TZ='Europe/Helsinki'; process.env.FAKE_NOW='2026-12-14T20:00:00+02:00';
const fs=require('fs'),path=require('path');
const csv=fs.readFileSync(path.resolve(__dirname,'fixtures','sd-4.12.2026.csv'),'utf-8');
// Tekoäly-vapaa synteettinen koe: 12 FH-heittoa 20 s välein, nopeus ja wobble vuorottelevat (A: 90 km/h, wobble 4; B: 100 km/h, wobble 8)
let alt='id,time,timeSeconds,speedMph,speedKmh,advanceRatio,spinRpm,launchAngle,noseAngle,hyzerAngle,wobbleAngle,distanceFeet,distanceMeters,throwType,primaryThrowType,tags,notes\n';
for(let i=0;i<12;i++){const a=i%2===0; const t=1797000000+i*20; alt+=[i,'"x"',t,55,(a?90:100)+(i%4<2?0.4:-0.4),30,700,10,0,(a?12:14)+(i%3),(a?4:8)+(i%3)*0.1,300,90,'Flat','Forehand','',''].join(',')+'\n';}
const {boot,APP}=require('./harness.js'); const {w,errors}=boot(APP);
w.__csv=csv; w.__alt=alt;
setTimeout(()=>{ console.log(w.eval(`(function(){
 const R=[]; const ok=(n,c,x='')=>R.push((c?'OK   ':'VIRHE')+' '+n+(x?' → '+String(x).slice(0,300):''));
 const tryit=(n,f)=>{try{f();}catch(e){R.push('VIRHE '+n+': '+e.message);}};
 const csv=window.__csv, alt=window.__alt;
 const reset=()=>{set('events',[]);set('sd_sessions',{});set('sdraw_rows',{});set('test_results',{});set('speeds',[]);};
 tryit('jako A/B: osat ja nimet',()=>{ reset(); const pv=sdLoadText(alt,'koe.csv'); ok('1 erä, 12 heittoa', pv.groups.length===1&&pv.groups[0].n===12);
   sdSetLabel(0,'x:b1'); sdSplit(0,1); const g=SD_PREV.groups; ok('2 osaa à 6', g.length===2&&g[0].n===6&&g[1].n===6&&g[0]._part==='A'&&g[1]._part==='B');
   ok('osat nimetty b1:a / b1:b', g[0].label==='x:b1:a'&&g[1].label==='x:b1:b', g.map(x=>x.label).join());
   ok('osien tunnukset eri', g[0].id!==g[1].id&&/\\|A$/.test(g[0].id)&&/\\|B$/.test(g[1].id));
   ok('A ka ~90, B ka ~100', Math.abs(g[0].avg-90)<0.6&&Math.abs(g[1].avg-100)<0.6, g[0].avg+'/'+g[1].avg);
   ok('esikatselu näyttää osa A', /osa A/.test(document.getElementById('sd-body').textContent));
   sdSplit(0,0); ok('yhdistys palauttaa 1 erän', SD_PREV.groups.length===1&&SD_PREV.groups[0].n===12&&SD_PREV.groups[0].label==='x:b1', SD_PREV.groups[0].label);
   sdSplit(0,1); sdSaveImport(); ok('2 erää tallennettu', Object.keys(get('sd_sessions')).length===2); const s0=Object.values(get('sd_sessions'))[0]; ok('wobs/hyzs tallessa, ei _whole', s0.wobs.length===6&&s0.hyzs.length===6&&!('_whole' in s0)&&!('_rows' in s0)); });
 tryit('kokeen tulos kortissa',()=>{ const x=THROW_EXPERIMENTS.find(e=>e.id==='b1'); const h=sdExpHtml(x); ok('A ja B näkyvät', /A · Kyynärpää lähellä kylkeä/.test(h)&&/B · Kyynärpää hieman ulos/.test(h));
   ok('nopeuserotus -10 ja erottuu', /Nopeus A−B: <b>−?-?10,[0-9] km\\/h<\\/b>/.test(h)&&/erottuu/.test(h), h.replace(/<[^>]+>/g,' ').slice(0,400)); ok('wobble-ero mukana', /Wobble A−B/.test(h));
   ok('tyhjä koe näyttää ohjeen', /nimeä erä kokeelle F1/.test(sdExpHtml(THROW_EXPERIMENTS.find(e=>e.id==='f1')))); });
 tryit('uudelleentuonti jaettuna ei kahdenna, jakamaton korvaa osat',()=>{ sdLoadText(alt,'koe.csv'); sdSetLabel(0,'x:b1'); sdSplit(0,1); sdSaveImport(); ok('edelleen 2', Object.keys(get('sd_sessions')).length===2);
   sdLoadText(alt,'koe.csv'); sdSetLabel(0,'x:b1'); sdSaveImport(); const k=Object.keys(get('sd_sessions')); ok('jakamaton: 1 erä (osat poistettu)', k.length===1&&!/\\|[AB]$/.test(k[0]), k.join()); });
 tryit('vertailu testiin',()=>{ reset(); sdLoadText(csv,'t.csv'); set('events',[{id:1,type:'testi',name:'T',date:'2026-12-04'}]); sdLoadText(csv,'t.csv'); sdSaveImport();
   const ref=sdRefTest('fh','2026-12-10'); ok('FH-viite = paikaltaan-erä', !!ref&&ref.label==='t:stand'&&Math.abs(ref.avg-99.3)<0.1, ref&&ref.label+' '+ref.avg); const rb=sdRefTest('bh','2026-12-10'); ok('BH-viite = vauhdilla', rb&&rb.label==='t:run'&&Math.abs(rb.avg-113.5)<0.1);
   ok('ei viitettä ennen testiä', sdRefTest('fh','2026-12-01')===null); });
 tryit('trendit',()=>{ reset(); set('events',[{id:1,type:'testi',name:'T',date:'2026-12-04'}]); ok('alle 2 erää: ei kaaviota', sdTrendHtml()==='');
   sdLoadText(csv,'t.csv'); sdSaveImport(); let h=sdTrendHtml(); ok('kaavio piirtyy', /<svg/.test(h)&&/polyline/.test(h)&&/Smart Disc -trendit/.test(h));
   ok('BH ja FH yhteenveto', /BH<\\/b> 113,5/.test(h)||/BH<\\/b> 113/.test(h), h.replace(/<[^>]+>/g,' ').slice(-300));
   ok('tavoiteviiva nopeudelle', /stroke-dasharray/.test(h)); sdTrendSet('m','wob'); h=sdTrendHtml(); ok('vaihtuu wobbleen', /Wobble/.test(h)&&/°/.test(h)); sdTrendSet('f','exp'); h=sdTrendHtml(); ok('kokeet-suodatin: ei vielä eriä', /Ei vielä tarpeeksi/.test(h)); sdTrendSet('f','test'); ok('testit-suodatin: kaavio', /<svg/.test(sdTrendHtml())); sdTrendSet('f','all'); sdTrendSet('m','avg');
   showPg('dev'); renderSpeedDev(); ok('Kehitys → Nopeus sisältää trendit', /Smart Disc -trendit/.test(document.getElementById('dev-content').textContent)); });
 tryit('Tekniikka-sivu: kokeen kortti',()=>{ reset(); showPg('train'); renderThrow(); const t=document.getElementById('train-content').innerHTML; ok('tauolla olevat kokeet eivät näy sivulla', !/nimeä erä kokeelle/.test(t)); });
 return R.join('\\n'); })()`)); if(errors&&errors.length)console.log('ERRORS',errors.slice(0,3)); process.exit(0); },1500);
