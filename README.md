# Jahodový ostrov

Společná farma, závody a rostoucí souostroví pro dva telefony: https://stepikhybl.github.io/vrhaci/

- `src/data.js` všechno, co jde snadno měnit: plodiny, budovy, ostrovy, tratě, ceny, ozdoby, nálepky
- `src/world.js` ostrovy a farmaření, `src/race.js` závody, `src/games.js` noc, věže, rybaření, dort, poklad
- `src/mazlik.js` společný mazlíček, `src/mlha.js` plavba v mlze, `src/vzkaz.js` šifrované vzkazy a kresby, `src/obzor.js` obzory a zrnitost v závodech
- `src/farm.js` objednávky, odměny a nákupy, `src/art.js` veškerá grafika (kreslená kódem), `src/audio.js` zvuky a hudba
- `src/net.js` spojení telefonů (čtyři veřejné MQTT servery naráz + přímá Wi‑Fi přes WebRTC), `src/store.js` ukládání a slučování postupu, `src/link.js` lobby, společné hodiny a návrhy
- `python3 build.py` sestaví hru do `dist/` (potřebuje `npm install` a `pip install fonttools brotli`), hotový web je ve větvi `gh-pages`
- `/test/` na webu je samočinná zkouška: pustí dvě hry vedle sebe, spojí je a rozjede závod

Dřívější hra Vrhači nožů je ve složce `nozky/` a na https://stepikhybl.github.io/vrhaci/nozky/
