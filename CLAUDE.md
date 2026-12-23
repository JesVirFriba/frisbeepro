# FrisbeePro – ohjeet Claudelle

Tämä tiedosto kertoo sovelluksen säännöt. Henkilökohtaisia tietoja tähän ei kirjata, koska repo on julkinen.

## Työtapa
- Claude ehdottaa ensin, odottaa hyväksynnän ja toteuttaa vasta sitten.
- Claude tekee ja julkaisee muutokset itse. Käyttäjä ei tee käsin vaiheita (esim. tiedostojen lataus GitHubiin).
- Kerro lopuksi lyhyesti suomeksi, mitä muuttui. Älä väitä mitään tarkistamatta.

## Sovellus
- Yksi tiedosto: `index.html` (+ `sw.js`, `manifest.webmanifest`). Julkaistu osoitteessa jesvirfriba.github.io/frisbeepro (GitHub Pages).
- Data on selaimen localStoragessa avaimella `fp_complete_v1`. Kun kirjoitat dataa selaimessa, käytä live-sovelluksen välilehteä, ei paikallista tiedostoa.
- Synkronointi Gistillä, avaintason yhdistäminen.
- Heittoharjoitukset: `THROW_SESSIONS` (viikot 1–4 Tekniikka, viikot 5–8 Nopeus ja ylläpito), `THROW_EXPERIMENTS` (omat harjoitteet; vain `THROW_FOCUS` näkyy, yksi asia kerrallaan, muut tauolla), `throwProgramFor`, `thAdapt`, `renderThrow`. Voimaohjelma: `STR_DATA`.
- Voimasääntö: kaikki voimaliikkeet vähintään 8 toistoa, paitsi nopeus-/räjähtävät liikkeet (alle 6).
- Kisatulosten kirjauksessa täytä aina `pdga_rating` ja `mrating`, koska Kehitys-sivun kaaviot lukevat ne.

## Tarkistukset ennen julkaisua
1. Syntaksitarkistus Nodella `index.html`:n skriptille. Pakollinen.
2. `node tests/run.js` (kesto noin 2,5 min). Kaikkien testien pitää mennä läpi (22.12.2026: 391+ tarkistusta, ei tunnettuja virheitä).
3. Katso, että live-sivu sisältää muutoksen julkaisun jälkeen.

## Julkaisureitti
- Chatissa GitHub-linkki ei ole käytössä, joten `git push` ei toimi (403). Älä pyydä käyttäjää yhdistämään GitHubia.
- Julkaise selaimen kautta (Claude in Chrome, käyttäjä kirjautuneena GitHubiin): avaa `github.com/JesVirFriba/frisbeepro/upload/main`, liitä muutettu tiedosto upload-kenttään JavaScriptillä (hae nykyinen raw-tiedosto, tee muutokset, tarkista SHA-256 ennen ja jälkeen, DataTransfer-File), kirjoita commit-viesti ja paina Commit changes. Chromen `file_upload` ei hyväksy Clauden tiedostoja.
- Päivitä paikallinen repo lopuksi: `git fetch` ja `git reset --hard origin/main`.
- Uudet tiedostot kansioihin (esim. `tests/`) lisätään upload-sivun polulla `upload/main/<kansio>`.

## Valmennus
- Heittotekniikan ja valmennuksen muistiinpanot ovat käyttäjän tietokoneella Friba-kansion Valmennus-alikansiossa (`valmennuspaivakirja.md`). Lue se ennen valmennus- tai tekniikkatyötä ja päivitä session lopussa. Sitä ei tallenneta pilveen eikä tähän repoon.

## Turvallisuus (lisätty 22.12.2026)
- Käyttäjän kirjoittamat tekstit (nimet, muistiinpanot, tavoitteet, chat-historia) näytetään `esc()`-funktion läpi, kun ne menevät `innerHTML`:ään. Uusi renderöinti = käytä `esc()`.
- Ulkopuolelta tuleva data (tuonti, linkki) kulkee `fpClean()`-funktion läpi. Linkkituonti (`#import=`) kysyy aina vahvistuksen.
- `index.html` sisältää Content-Security-Policy-metan. Jos sovellus alkaa käyttää uutta ulkoista osoitetta (fetch, kuva, fontti), lisää se CSP:hen (`connect-src` / `img-src` / `font-src`), muuten selain estää sen. Nyt sallitut: api.github.com, gist.githubusercontent.com, discgolfmetrix.com, Google Fonts.
- Varmuuskopion tuonnissa valitaan Yhdistä (vain puuttuvat) tai Palauta kokonaan (edellinen data jää avaimeen `fp_pre_restore_v1`). Vioittunut päädata siirtyy avaimeen `fp_corrupt_*` ja sovellus käynnistyy tyhjällä.
- Testit: `tests/turvallisuus.test.js`.

## Video-vertailu poistettu 23.12.2026
- Video- ja 3D-analyysit tehdään sovelluksen ulkopuolella. Sovellukseen tuodaan vain tulos (`BLOCK_GOAL` ja `THROW_FOCUS`). Vanhat ajat säilyvät avaimessa `video_cmp`.
- Testi: `tests/video.test.js` varmistaa, ettei välilehti palaa.

## Tänään-kortti, jakson tavoite ja viikkokatsaus (23.12.2026)
- `garminChip`: maanantain Garmin-kuittaus (`garmin_<ma-pvm>`), siirtyy tähän päivään kunnes tehty. Testi: `tests/garmin-merkki.test.js`.
- Päivämäärät aina `dateStr(new Date())`, ei `toISOString()` (UTC näyttää ulkomailla väärän päivän). Tapahtumien nimet aina `esc()`:n läpi.
- `wbCardHtml` (päivän ohje ja kevennys `kevenna_<pvm>`), `goalCardHtml`, `weekReviewHtml` (vain su ja ma). Testit: `tests/tanaan-kortti.test.js`, `tests/viikkokatsaus.test.js`.
