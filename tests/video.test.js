process.env.TZ='Europe/Helsinki'; process.env.FAKE_NOW='2026-12-23T10:00:00+02:00';
// Video-välilehti poistettiin 23.12.2026 (analyysit tehdään sovelluksen ulkopuolella). Vanhat tallennetut ajat säilyvät.
const fs=require('fs'); const {boot,APP}=require('./harness.js'); const {w,errors}=boot(APP); const html=fs.readFileSync(APP,'utf-8');
setTimeout(()=>{ const R=[]; const ok=(n,c,x='')=>R.push((c?'OK   ':'VIRHE')+' '+n+(x?' → '+String(x).slice(0,200):''));
 ok('ei Video-välilehteä', !/🎬|devTab\('video'/.test(html)); ok('ei videokoodia', !/renderVideoDev|vidLoad|<video/.test(html)); ok('CSP estää mediat', /media-src 'none'/.test(html));
 w.eval("set('video_cmp',[{id:1,a:{seg:{foot_rel:100}}}]);showPg('dev');devTab('video',null)"); ok('vanha välilehtivalinta ei kaada', errors.length===0, errors.join('|')); 
 w.eval("devTab('rating',null);devTab('chat',null)"); ok('muut välilehdet toimivat', errors.length===0&&w.document.getElementById('dev-content').textContent.length>20);
 ok('vanhat ajat säilyvät', w.eval("get('video_cmp').length")===1);
 console.log(R.join('\n')); process.exit(0); },1200);
