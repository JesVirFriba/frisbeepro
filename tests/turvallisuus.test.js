process.env.TZ='Europe/Helsinki';
const {JSDOM,VirtualConsole}=require('jsdom'); const fs=require('fs'); const path=require('path');
const APP=path.resolve(__dirname,'..','index.html'); const html=fs.readFileSync(APP,'utf-8');
const R=[]; const ok=(n,c,x='')=>R.push((c?'OK   ':'VIRHE')+' '+n+(x?' → '+String(x).slice(0,200):''));
function bootX(o){
  const errors=[]; const vc=new VirtualConsole(); vc.on('jsdomError',e=>{const m=String(e.message||e); if(!/not implemented/i.test(m))errors.push(m.slice(0,200));}); vc.on('error',()=>{});
  const calls={confirm:0,alert:[]};
  const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://jesvirfriba.github.io/frisbeepro/'+(o.hash||''),virtualConsole:vc,
    beforeParse(w){ if(o.seed!==undefined)w.localStorage.setItem('fp_complete_v1',o.seed);
      w.scrollTo=()=>{}; w.alert=(m)=>{calls.alert.push(String(m));}; w.confirm=()=>{calls.confirm++;return o.confirmVal!==false;}; w.prompt=()=>null;
      w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}));
      w.fetch=()=>Promise.reject(new Error('ei verkkoa')); w.HTMLElement.prototype.scrollIntoView=function(){}; }});
  return {w:dom.window,errors,calls};
}
const tryit=(n,f)=>{try{f();}catch(e){R.push('VIRHE '+n+': '+e.message);}};
const BAD='<img src=x onerror="window.__pwn=1">';
tryit('CSP',()=>{
  const m=html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/); ok('CSP-meta löytyy',!!m);
  const c=m?m[1]:''; ok('connect-src sallii vain tarvittavat osoitteet', /connect-src 'self' https:\/\/api\.github\.com https:\/\/gist\.githubusercontent\.com https:\/\/discgolfmetrix\.com;/.test(c), c);
  ok('ei unsafe-eval, object-src none', !/unsafe-eval/.test(c)&&/object-src 'none'/.test(c));
  ok('summary-otsikon napautusalue min 40 px', /details>summary\{min-height:40px/.test(html));
});
tryit('escapaus näytössä (kaikki sivut ja välilehdet)',()=>{
  const T=['name','note','notes','desc','coach','title','body','course','place','div','label','text','tag','comment','reason','layout'];
  const mk=(o)=>{const r=Object.assign({},o);T.forEach(k=>r[k]=BAD);return r;};
  const seed={events:[mk({id:'e1',date:'2027-02-01'})],comps:[mk({id:'c1',date:'2026-06-01',mrating:900,rrating:900,type:'kisa',score:50,par:54}),mk({id:'c2',date:'2027-06-01',type:'kisa'})],
    goals:[mk({id:'g1',from:1,to:2,cur:1,deadline:'2027-01-01'}),mk({id:'g2',from:1,to:2,cur:2,deadline:'2026-01-01',done:true})],chat_history:[mk({id:'h1',date:'2026-12-01'})],
    ratings:[mk({id:'r1',date:'2026-05-01',val:900,mval:900})],speeds:[mk({id:'s1',date:'2026-05-01',v:100})],putti_sessions:[mk({id:'p1',date:'2026-12-01'})],coach_notes:[mk({id:'n1',date:'2026-12-01'})],metrix:[mk({id:'m1',date:'2026-12-01'})],profile:mk({})};
  const {w,errors}=bootX({seed:JSON.stringify(seed)}); let bad=0;
  const steps=["showPg('profile')","showPg('speed')","showPg('food')","showPg('cal')","showPg('comp')"].concat(['week','throw','str','putti','mob','kierros','comp_day'].map(x=>"showPg('train');trainTab('"+x+"',document.querySelector('#pg-train [onclick*=\"trainTab(\\'"+x+"\\'\"]'))")).concat(['rating','speed','putti','metrix','goals','chat'].map(x=>"showPg('dev');devTab('"+x+"',document.querySelector('#pg-dev [onclick*=\"devTab(\\'"+x+"\\'\"]'))"));
  steps.forEach(s=>{try{w.eval(s);}catch(e){R.push('VIRHE askel '+s.slice(0,40)+': '+e.message);} bad+=w.document.querySelectorAll('[onerror]').length;});
  ok('ei onerror-elementtejä ('+steps.length+' näkymää)', bad===0, bad);
  ok('skripti ei suoriteutunut', w.__pwn===undefined);
  ok('teksti näkyy kuitenkin merkkeinä', /<img src=x/.test(w.document.getElementById('pg-comp').textContent+w.document.getElementById('pg-cal').textContent));
  ok('ei JS-virheitä', errors.length===0, errors.join('|'));
  ok('esc() toimii', w.eval(`esc('<&">\\'')`)==='&lt;&amp;&quot;&gt;&#39;', w.eval(`esc('<&">\\'')`));
});
tryit('URL-tuonti vaatii vahvistuksen',()=>{
  const h='#import='+encodeURIComponent(JSON.stringify({events:[{id:'u1',date:'2027-03-01',name:BAD}]}));
  const a=bootX({hash:h,seed:'{"events":[]}',confirmVal:false});
  ok('vahvistus kysyttiin', a.calls.confirm===1); ok('ilman hyväksyntää dataa ei tuotu', JSON.parse(a.w.localStorage.getItem('fp_complete_v1')).events.length===0);
  ok('osoitteen hash tyhjennetty', a.w.location.hash==='');
  const b=bootX({hash:h,seed:'{"events":[]}',confirmVal:true}); const ev=JSON.parse(b.w.localStorage.getItem('fp_complete_v1')).events;
  ok('hyväksytty tuonti tuo tiedon', ev.length===1); ok('tuonnissa < poistetaan', ev.length&&ev[0].name.indexOf('<')<0, ev[0]&&ev[0].name);
});
tryit('tuonti: yhdistä vs palauta',()=>{
  const cur={events:[{id:'a',date:'2027-01-01',name:'MUUTETTU'}],done_map:{'2026-12-21':false},profile:{name:'Vanha'}};
  const bk={events:[{id:'a',date:'2027-01-01',name:'ALKUPERÄINEN'},{id:'b',date:'2027-02-02',name:'UUSI'}],done_map:{'2026-12-21':true},profile:{name:'Jesse'},comps:[]};
  const m=bootX({seed:JSON.stringify(cur)}); m.w.eval(`processImportData(${JSON.stringify(JSON.stringify(bk))},null,'merge')`);
  let d=JSON.parse(m.w.localStorage.getItem('fp_complete_v1')); ok('yhdistä: lisää puuttuvan tapahtuman', d.events.length===2); ok('yhdistä: ei muuta olemassa olevaa', d.events[0].name==='MUUTETTU'&&d.done_map['2026-12-21']===false);
  const r=bootX({seed:JSON.stringify(cur)}); r.w.eval(`processImportData(${JSON.stringify(JSON.stringify(bk))},null,'restore')`);
  d=JSON.parse(r.w.localStorage.getItem('fp_complete_v1')); ok('palauta: korvaa kaiken varmuuskopiolla', d.events[0].name==='ALKUPERÄINEN'&&d.done_map['2026-12-21']===true&&d.profile.name==='Jesse');
  const pre=JSON.parse(r.w.localStorage.getItem('fp_pre_restore_v1')||'null'); ok('palauta: edellinen data talteen', pre&&pre.events[0].name==='MUUTETTU');
  const j=bootX({seed:JSON.stringify(cur)}); j.w.eval(`processImportData('{"foo":1}',null,'restore')`);
  ok('palauta: roskatiedosto ei tyhjennä dataa', JSON.parse(j.w.localStorage.getItem('fp_complete_v1')).events[0].name==='MUUTETTU'&&j.calls.alert.some(x=>/Tuontivirhe/.test(x)), j.calls.alert.join('|'));
  const k=bootX({seed:JSON.stringify(cur)}); const ui=k.w.eval(`(function(){askImportMode(${JSON.stringify(JSON.stringify(bk))},null);return !!document.getElementById('imp-merge')&&!!document.getElementById('imp-restore');})()`); ok('valintaikkuna näyttää molemmat vaihtoehdot', ui);
});
tryit('vioittunut data',()=>{
  const c=bootX({seed:'{ei json'}); const keys=[]; for(let i=0;i<c.w.localStorage.length;i++)keys.push(c.w.localStorage.key(i));
  ok('käynnistys onnistuu ilman virheitä', c.errors.length===0, c.errors.join('|'));
  ok('vioittunut kopio talteen', keys.some(k=>k.indexOf('fp_corrupt_')===0)&&c.w.localStorage.getItem(keys.find(k=>k.indexOf('fp_corrupt_')===0))==='{ei json');
  let pd=null; try{pd=JSON.parse(c.w.localStorage.getItem('fp_complete_v1'));}catch(e){} ok('päädata on taas käyttökelpoinen JSON', pd&&typeof pd==='object'&&!Array.isArray(pd));
});
tryit('kuollut koodi poistettu',()=>{
  ['const CHECKLIST=[','const lastMxFromComps','const lastMxFromRatings','const rPct=','const daysToSM','const countdownColor','const countdownBg','const todayDone='].forEach(s=>ok('poistettu: '+s, html.indexOf(s)<0));
});
tryit('tapahtumien nimet viikkonäkymässä, etusivulla ja päivän sivuilla',()=>{
  const c=bootX({}); const n=c.w.eval(`(function(){const z='<img src=x data-xss="1">',b=dateStr(new Date()); const T=['kisa','harjoitus','loma','viikkokisa','palautus','kevennys']; let bad=0; const see=()=>{bad+=document.querySelectorAll('img[data-xss]').length;};
    T.forEach(function(t,i){[0,1].forEach(function(k){const ds=wbShift(b,k); set('events',[{id:1,type:t,date:ds,dateTo:wbShift(ds,1),name:z,note:z,icon:z,mode:i%2?'yllapito':undefined}]); ['profile','cal','comp'].forEach(function(g){showPg(g);see();}); showPg('train'); trainTab('week',null); see(); ['viikkokisa','comp_day','rest_day'].forEach(function(r){try{openSession(r,ds,'');see();}catch(e){}});});}); return bad;})()`);
  ok('käyttäjän teksti ei muutu HTML:ksi', n===0, String(n));
});
console.log(R.join('\n')); process.exit(0);
