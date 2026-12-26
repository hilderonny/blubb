# Blubb!

Spielen: https://hilderonny.github.io/mergegame/

Merge Game als installierbare Web-App. Reines HTML, CSS und JavaScript, kein Build-Schritt.

- Lokal starten: `python3 -m http.server 8000` in diesem Ordner, dann http://localhost:8000 öffnen.
- Veröffentlichung: Jeder Push auf `main` geht über GitHub Pages live.
- Nach Änderungen in `sw.js` die Nummer bei `CACHE` erhöhen, sonst sehen Spieler weiter die alte Fassung.

`js/game.js` Regeln und Ablauf · `js/art.js` Grafik · `js/physics.js` Physik · `js/sound.js` Klang · `js/pwa.js` Installation
Schrift: Grandstander (OFL, siehe `fonts/OFL.txt`).
