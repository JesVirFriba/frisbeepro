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
- Heittoharjoitukset: `THROW_SESSIONS` (viikot 1–4 Tekniikka, viikot 5–8 Nopeus ja ylläpito), `THROW_EXPERIMENTS` (kertakokeet), `throwProgramFor`, `thAdapt`, `renderThrow`. Voimaohjelma: `STR_DATA`.
- Voimasääntö: kaikki voimaliikkeet vähintään 8 toistoa, paitsi nopeus-/räjähtävät liikkeet (alle 6).
- Kisatulosten kirjauksessa täytä aina `pdga_rating` ja `mrating`, koska Kehitys-sivun kaaviot lukevat ne.

## Tarkistukset ennen julkaisua
1. Syntaksitarkistus Nodella `index.html`:n skriptille. Pakollinen.
2. `node tests/run.js`. Tunnetut vanhat virheet: 7 putti-taulukkotestiä tiedostossa `tests/ohjelma-muutokset.test.js`. Uusia virheitä ei saa tulla.
3. Katso, että live-sivu sisältää muutoksen julkaisun jälkeen.

## Julkaisureitti
- Chatissa GitHub-linkki ei ole käytössä, joten `git push` ei toimi (403). Älä pyydä käyttäjää yhdistämään GitHubia.
- Julkaise selaimen kautta (Claude in Chrome, käyttäjä kirjautuneena GitHubiin): avaa `github.com/JesVirFriba/frisbeepro/upload/main`, liitä muutettu tiedosto upload-kenttään JavaScriptillä (hae nykyinen raw-tiedosto, tee muutokset, tarkista SHA-256 ennen ja jälkeen, DataTransfer-File), kirjoita commit-viesti ja paina Commit changes. Chromen `file_upload` ei hyväksy Clauden tiedostoja.
- Päivitä paikallinen repo lopuksi: `git fetch` ja `git reset --hard origin/main`.
- Uudet tiedostot kansioihin (esim. `tests/`) lisätään upload-sivun polulla `upload/main/<kansio>`.

## Valmennus
- Heittotekniikan ja valmennuksen muistiinpanot ovat käyttäjän tietokoneella Friba-kansion Valmennus-alikansiossa (`valmennuspaivakirja.md`). Lue se ennen valmennus- tai tekniikkatyötä ja päivitä session lopussa. Sitä ei tallenneta pilveen eikä tähän repoon.
