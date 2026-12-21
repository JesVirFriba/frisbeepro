// Vointitietojen salattu synkronointi kahden laitteen välillä (simuloitu Gist) + uusi kortti
process.env.TZ='Europe/Helsinki'; process.env.FAKE_NOW='2026-12-21T10:00:00+02:00';
const {boot,APP}=require('./harness.js'); const nodeCrypto=require('crypto');
const R=[]; const ok=(n,c,x='')=>R.push((c?'OK   ':'VIRHE')+' '+n+(x?' → '+String(x).slice(0,200):''));
const gist={content:''};   // yhteinen simuloitu Gist
function device(){
  const {w,errors}=boot(APP);
  Object.defineProperty(w,'crypto',{value:nodeCrypto.webcrypto,configurable:true}); w.TextEncoder=TextEncoder; w.TextDecoder=TextDecoder;
  w.fetch=async function(url,opt){opt=opt||{};
    if(/api\.github\.com\/gists\/g1/.test(url)){
      if(opt.method==='PATCH'){const b=JSON.parse(opt.body);gist.content=b.files['frisbeepro-backup.json']?b.files['frisbeepro-backup.json'].content:Object.values(b.files)[0].content;return {ok:true,json:async()=>({})};}
      const fname=w.eval('GIST_FILENAME'); return {ok:true,json:async()=>({files:{[fname]:{content:gist.content}}})};}
    throw new Error('ei verkkoa: '+url);};
  w.localStorage.setItem('fpc_gist_token','tok'); w.localStorage.setItem('fpc_gist_id','g1');
  return {w,errors};
}
(async()=>{
  const A=device(), B=device(), C=device(); await new Promise(r=>setTimeout(r,1200));
  const td=A.w.eval('dateStr(new Date())');
  // kortti
  const h=A.w.eval('wbCardHtml()'); ok('kortti: napit 1–5 ja ei select-valikoita', /class="wbb/.test(h)&&!/<select/.test(h)&&!/type="checkbox"/.test(h)&&/Sairauden oireita/.test(h)&&/Vointi tänään/.test(h));
  A.w.eval("wbSet('sleep',4)"); A.w.eval("wbSet('sleep',4)"); ok('sama nappi uudelleen tyhjentää arvon', A.w.eval("wbGet(dateStr(new Date())).sleep")===undefined);
  A.w.eval("wbSet('sleep',4);wbSet('energy',3);wbSet('mot',5);wbSet('musc',4);wbSet('pain',1)");
  ok('wbSet tallentaa aikaleiman', A.w.eval("wbGet(dateStr(new Date())).t")>0);
  ok('lihakset: uusi asteikko ja vanha sore muunnetaan', A.w.eval("wbMusc({musc:4})===4&&wbMusc({sore:2})===4&&wbMusc({sore:5})===1&&wbScore({sleep:4,energy:3,mot:5,musc:4})===16&&wbScore({sleep:4,energy:3,mot:5,sore:2})===16"));
  ok('kortissa ei enää Lihaskipeys, 5 = paras kaikilla', !/Lihaskipeys/.test(h)&&/Lihakset/.test(h)&&/5 = paras/.test(h));
  // salaus A
  let r=await A.w.eval("wbEnableEncryption('lyhyt')"); ok('liian lyhyt salasana hylätään', !r.ok);
  r=await A.w.eval("wbEnableEncryption('salasana-123','salasana-124')"); ok('A: eri toisto hylätään ensimmäisellä kerralla', !r.ok&&/eivät täsmää/.test(r.msg)&&!A.w.eval('wbHasKey()'), r.msg);
  r=await A.w.eval("wbEnableEncryption('salasana-123','salasana-123')"); ok('A: salaus käyttöön (ei vielä Gistissä wb)', r.ok, r.msg);
  await A.w.eval('gistSave()');
  const g=JSON.parse(gist.content);
  ok('Gistissä salattu wb-kenttä', g.wb&&g.wb.ct&&g.wb.iv&&g.wb.salt);
  ok('Gistissä ei selväkielistä vointia', !/"sleep"|"energy"|wb_20/.test(gist.content));
  // B väärä salasana
  r=await B.w.eval("wbEnableEncryption('väärä-salasana')"); ok('B: väärä salasana hylätään', !r.ok&&/täsmää/.test(r.msg), r.msg);
  ok('B: avainta ei tallennettu väärällä salasanalla', !B.w.eval('wbHasKey()'));
  r=await B.w.eval("wbEnableEncryption('salasana-123','')"); ok('B: oikea salasana (toistoa ei vaadita toisella laitteella)', r.ok, r.msg);
  const wbB=B.w.eval("wbGet(dateStr(new Date()))"); ok('B sai A:n vointitiedot', wbB.sleep===4&&wbB.energy===3&&wbB.mot===5&&wbB.pain===1, JSON.stringify(wbB));
  // B muuttaa myöhemmin -> A saa
  await new Promise(r=>setTimeout(r,800)); B.w.eval("wbSet('energy',2)"); await B.w.eval('gistSave()');
  const gB=JSON.parse(gist.content); const ch=await A.w.eval('gistLoad()'); ok('A lataa B:n muutoksen', A.w.eval("wbGet(dateStr(new Date())).energy")===2&&ch===true);
  // C ilman avainta ei tuhoa salattua dataa
  await C.w.eval("set('profile',{rating:930})"); await C.w.eval('gistSave()');
  const g2=JSON.parse(gist.content); ok('C (ei avainta) säilytti salatun wb:n koskemattomana', !!g2.wb&&g2.wb.ct===gB.wb.ct&&g2.wb.iv===gB.wb.iv);
  const ch2=await A.w.eval('gistLoad()'); ok('A pystyy yhä lukemaan C:n jälkeen', A.w.eval("wbGet(dateStr(new Date())).energy")===2);
  ok('C:llä ei ole wb_-dataa selväkielisenä', !C.w.eval("Object.keys(ld()).some(k=>k.indexOf('wb_')===0)"));
  // asetusten tila
  ok('asetuksissa näytä/piilota ja toisto-kenttä', /wbTogglePass/.test(A.w.eval('document.documentElement.outerHTML'))&&!!A.w.document.getElementById('s-wb-pass2'));
  A.w.eval('wbTogglePass()'); ok('näytä-nappi vaihtaa kentän tekstiksi', A.w.document.getElementById('s-wb-pass').type==='text'&&A.w.document.getElementById('s-wb-pass2').type==='text'); A.w.eval('wbTogglePass()'); ok('piilota palauttaa salasanakentän', A.w.document.getElementById('s-wb-pass').type==='password');
  ok('asetuksissa tila', /Salaus käytössä/.test(A.w.eval('wbEncStatusHtml()'))&&/Ei käytössä/.test(C.w.eval('wbEncStatusHtml()')));
  console.log(R.join('\n')); const errs=[A,B,C].reduce((n,d)=>n.concat(d.errors),[]); if(errs.length)console.log('ERRORS',errs.slice(0,3)); process.exit(0);
})().catch(e=>{console.log('VIRHE testi kaatui: '+e.stack);process.exit(1);});
