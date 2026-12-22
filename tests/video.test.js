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
  const a=w.eval("vidSegMs('A',VID_SEG[1])"), b=w.eval("vidSegMs('B',VID_SEG[1])");
  ok('A takaveto→kontakti 72 ruutua = 300 ms', a===300, a); ok('B 12 ruutua = 200 ms', b===200, b);
  ok('foot→rel A 28 ruutua = 116,7 ms', w.eval("vidSegMs('A',VID_SEG[2])")===116.7, w.eval("vidSegMs('A',VID_SEG[2])"));
  ok('puuttuva merkintä → null', w.eval("vidSegMs('A',VID_SEG[0])")===null);
  ok('taulukossa ero A−B', /\+100 ms/.test(w.document.getElementById('vid-tbl').textContent), w.document.getElementById('vid-tbl').textContent);
  ok('nimi muokkaa tilaa', (w.eval("vidS.A.lbl='<b>x</b>';vidS.A.lbl")==='<b>x</b>'));
  w.eval("vidSave()");
  const sv=JSON.parse(w.localStorage.getItem('fp_complete_v1')).video_cmp;
  ok('tallennus: 1 vertailu, vain lukuja ja nimet', sv&&sv.length===1&&sv[0].a.seg.back_foot===300&&sv[0].b.seg.back_foot===200, JSON.stringify(sv));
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
tryit('Suhteelliset osuudet (ei riipu hidastuksesta)',()=>{
  const {w,errors}=boot();
  w.eval("showPg('dev');devTab('video',null)");
  // A: 240 fps (30/8), B: tuntematon hidastus mutta sama liike puolella nopeudella: ruutuja kaksinkertaisesti
  w.eval("vidS.A.fps=30;vidS.A.slow=8;vidS.B.fps=30;vidS.B.slow=1;vidS.A.marks={start:0,back:100,foot:172,rel:200};vidS.B.marks={start:0,back:200,foot:344,rel:400};vidRefresh()");
  const fa=w.eval("vidSegPct('A',VID_SEG[2])"), fb=w.eval("vidSegPct('B',VID_SEG[2])");
  ok('foot→rel A 14 % ', fa===14, fa); ok('B sama osuus 14 %', fb===14, fb);
  ok('ref = alku→irrotus', w.eval("vidRefSeg('A').a")==='start');
  w.eval("vidS.A.marks={back:100,foot:172,rel:200};vidRefresh()");
  ok('ilman alkua ref = takaveto→irrotus', w.eval("vidRefSeg('A').a")==='back');
  ok('takaveto→kontakti 72 %', w.eval("vidSegPct('A',VID_SEG[1])")===72, w.eval("vidSegPct('A',VID_SEG[1])"));
  ok('segmentti ref:n ulkopuolella → null', w.eval("vidSegPct('A',VID_SEG[0])")===null);
  ok('osuustaulukko näkyy', /Suhteelliset osuudet/.test(w.document.getElementById('vid-tbl').textContent));
  w.eval("vidSave()");
  const sv=JSON.parse(w.localStorage.getItem('fp_complete_v1')).video_cmp;
  ok('tallennettu osuus', sv&&sv[0].a.pct&&sv[0].a.pct.back_foot===72, JSON.stringify(sv&&sv[0].a.pct));
  ok('listassa osuus', /osuus 72/.test(w.document.getElementById('vid-saved').textContent));
  ok('ei virheitä', errors.length===0, errors.join('|'));
});
console.log(R.join('\n')); process.exit(0);
