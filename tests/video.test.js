process.env.TZ='Europe/Helsinki';
const {JSDOM,VirtualConsole}=require('jsdom'); const fs=require('fs'); const path=require('path');
const APP=path.resolve(__dirname,'..','index.html'); const html=fs.readFileSync(APP,'utf-8');
const R=[]; const ok=(n,c,x='')=>R.push((c?'OK   ':'VIRHE')+' '+n+(x?' → '+String(x).slice(0,200):''));
const tryit=(n,f)=>{try{f();}catch(e){R.push('VIRHE '+n+': '+e.message);}};
function boot(seed){
  const errors=[]; const vc=new VirtualConsole(); vc.on('jsdomError',e=>{const m=String(e.message||e); if(!/not implemented/i.test(m))errors.push(m.slice(0,200));}); vc.on('error',()=>{});
  const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://jesvirfriba.github.io/frisbeepro/',virtualConsole:vc,
    beforeParse(w){ if(seed)w.localStorage.setItem('fp_complete_v1',seed); w.scrollTo=()=>{}; w.alert=()=>{}; w.confirm=()=>true; w.prompt=()=>null;
      w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}));
      w.fetch=()=>Promise.reject(new Error('ei verkkoa')); w.HTMLElement.prototype.scrollIntoView=function(){}; }});
  return {w:dom.window,errors};
}
tryit('CSP sallii paikallisen videon',()=>{
  const c=(html.match(/Content-Security-Policy" content="([^"]+)"/)||[])[1]||'';
  ok('media-src self blob:', /media-src 'self' blob:;/.test(c)); ok('ei avaa muita lähteitä', !/media-src[^;]*https?:/.test(c));
});
tryit('Video-välilehti piirtyy ja laskee ajat',()=>{
  const {w,errors}=boot();
  w.eval("showPg('dev');devTab('video',null)");
  const t=()=>w.document.getElementById('dev-content').textContent;
  ok('välilehden painike löytyy', /Video/.test(w.document.getElementById('pg-dev').textContent));
  ok('molemmat paneelit ja ohjeteksti', /A: oma heitto/.test(t())&&/B: vertailu/.test(t())&&/pysyy vain tällä laitteella/.test(t()));
  ok('ei tallennettuja vertailuja', /Ei tallennettuja vertailuja/.test(t()));
  // A: 240 fps kuvaus (tiedosto 30 fps, hidastus 8) → 1 ruutu = 4,17 ms; B: 60 fps normaali → 16,67 ms
  w.eval("vidS.A.fps=30;vidS.A.slow=8;vidS.B.fps=60;vidS.B.slow=1;vidS.A.marks={back:100,foot:172,rel:200};vidS.B.marks={back:50,foot:62,rel:70};vidRefresh()");
  const a=w.eval("vidSegMs('A',VID_SEG[3])"), b=w.eval("vidSegMs('B',VID_SEG[3])");
  ok('A kontakti→takaveto 72 ruutua = -300 ms (takaveto ensin)', a===-300, a); ok('B 12 ruutua = -200 ms', b===-200, b);
  ok('foot→rel A 28 ruutua = 116,7 ms', w.eval("vidSegMs('A',VID_SEG[1])")===116.7, w.eval("vidSegMs('A',VID_SEG[1])"));
  ok('puuttuva merkintä → null', w.eval("vidSegMs('A',VID_SEG[0])")===null);
  ok('taulukossa ero A−B', /-100 ms/.test(w.document.getElementById('vid-tbl').textContent), w.document.getElementById('vid-tbl').textContent);
  ok('nimi muokkaa tilaa', (w.eval("vidS.A.lbl='<b>x</b>';vidS.A.lbl")==='<b>x</b>'));
  w.eval("vidSave()");
  const sv=JSON.parse(w.localStorage.getItem('fp_complete_v1')).video_cmp;
  ok('tallennus: 1 vertailu, vain lukuja ja nimet', sv&&sv.length===1&&sv[0].a.seg.foot_back===-300&&sv[0].b.seg.foot_back===-200, JSON.stringify(sv));
  ok('tallennettu nimi ei sisällä <', !/</.test(JSON.stringify(sv)));
  ok('listassa näkyy ja nimi escapattu', /300 ms/.test(w.document.getElementById('vid-saved').textContent)&&/＜b>x＜\/b>/.test(w.document.getElementById('vid-saved').textContent)&&!w.document.getElementById('vid-saved').innerHTML.includes('<b>x'));
  w.eval("vidDel("+sv[0].id+")");
  ok('poisto toimii', (JSON.parse(w.localStorage.getItem('fp_complete_v1')).video_cmp||[]).length===0);
  w.eval("vidS.A.marks={foot:10};vidUnmark('A','foot')"); ok('merkinnän poisto', w.eval("vidS.A.marks.foot")===undefined);
  ok('ei JS-virheitä', errors.length===0, errors.join('|'));
});
tryit('vaihtaminen muille välilehdille ja takaisin ei kaada',()=>{
  const {w,errors}=boot();
  w.eval("showPg('dev');devTab('video',null);devTab('rating',null);devTab('video',null);devTab('chat',null)");
  ok('ei virheitä', errors.length===0, errors.join('|'));
});
tryit('Suhteelliset osuudet (ei riipu hidastuksesta, järjestys vapaa)',()=>{
  const {w,errors}=boot();
  w.eval("showPg('dev');devTab('video',null)");
  // A: kontakti ennen takavetoa (kuten Barela); B: sama liike kaksinkertaisella hidastuksella
  w.eval("vidS.A.fps=30;vidS.A.slow=8;vidS.B.fps=30;vidS.B.slow=1;vidS.A.marks={foot:100,back:300,rel:400};vidS.B.marks={foot:200,back:600,rel:800};vidRefresh()");
  ok('ref = kontakti→irrotus (aikaisin merkintä)', w.eval("vidRefSeg('A').a")==='foot'&&w.eval("vidRefSeg('B').a")==='foot');
  const ba=w.eval("vidSegPct('A',VID_SEG[2])"), bb=w.eval("vidSegPct('B',VID_SEG[2])");
  ok('takaveto→irrotus A 33,3 %', ba===33.3, ba); ok('B sama osuus', bb===33.3, bb);
  ok('kontakti→takaveto +66,7 % (miinus jos takaveto ensin)', w.eval("vidSegPct('A',VID_SEG[3])")===66.7, w.eval("vidSegPct('A',VID_SEG[3])"));
  // takaveto ennen kontaktia
  w.eval("vidS.A.marks={back:100,foot:300,rel:400};vidRefresh()");
  ok('ref = takaveto→irrotus kun takaveto aiemmin', w.eval("vidRefSeg('A').a")==='back');
  ok('foot→back negatiivinen osuus -66,7 %', w.eval("vidSegPct('A',VID_SEG[3])")===-66.7||w.eval("vidSegPct('A',VID_SEG[3])")===null, w.eval("vidSegPct('A',VID_SEG[3])"));
  w.eval("vidS.A.marks={start:0,back:100,foot:300,rel:400};vidRefresh()");
  ok('ref = alku→irrotus kun alku merkitty', w.eval("vidRefSeg('A').a")==='start');
  ok('foot→rel 25 % alusta', w.eval("vidSegPct('A',VID_SEG[1])")===25, w.eval("vidSegPct('A',VID_SEG[1])"));
  ok('osuustaulukko näkyy', /Suhteelliset osuudet/.test(w.document.getElementById('vid-tbl').textContent));
  w.eval("vidSave()");
  const sv=JSON.parse(w.localStorage.getItem('fp_complete_v1')).video_cmp;
  ok('tallennettu osuus foot_rel 25', sv&&sv[0].a.pct&&sv[0].a.pct.foot_rel===25, JSON.stringify(sv&&sv[0].a.pct));
  ok('listassa osuus', /osuus 25/.test(w.document.getElementById('vid-saved').textContent));
  w.eval("vidSetSlow('A','33')"); ok('vapaa hidastus 33', w.eval("vidS.A.slow")===33); w.eval("vidSetSlow('A','0')"); ok('virheellinen hidastus → 1', w.eval("vidS.A.slow")===1);
  ok('ei virheitä', errors.length===0, errors.join('|'));
});
console.log(R.join('\n')); process.exit(0);
