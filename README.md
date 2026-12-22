# Vrhači nožů

Kooperativní arkáda pro dva telefony: https://stepikhybl.github.io/vrhaci/

- `src/` zdrojový kód (čistý JavaScript, Canvas 2D)
- `src/levels.js` generátor náhodných levelů, bossové a obtížnost
- `src/draw.js` grafika, `src/net.js` propojení telefonů (veřejné MQTT servery + přímé WebRTC po Wi‑Fi)
- `python3 build.py` sestaví hru do `dist/` (potřebuje `npm install` a `pip install fonttools brotli`)
- hotová hra je ve větvi `gh-pages`
