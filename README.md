# Blubb!

**Ein Pelikan, ein Aquarium am Strand und jede Menge Meerestiere, die gern größer wären.**

[![Startbild von Blubb!: ein Aquarium voller Meerestiere am Palmenstrand](screenshots/titel.webp)](https://hilderonny.github.io/blubb/)

### [▶ Jetzt im Browser spielen](https://hilderonny.github.io/blubb/)

Kostenlos und ohne Anmeldung, auf Handy, Tablet und Computer.

## Darum geht es

Der Pelikan trägt ein Tier nach dem anderen heran, und du bestimmst, wo es ins Becken plumpst. Berühren sich zwei gleiche, verschmelzen sie zum nächstgrößeren. So wird aus kleinen Perlen Schritt für Schritt ein Wal.

![Alle elf Tiere der Größe nach: Perle, Seeigel, Krabbe, Clownfisch, Qualle, Kugelfisch, Oktopus, Schildkröte, Robbe, Hai und Wal](screenshots/tiere.webp)

Die Tiere rollen, drängeln und stapeln sich, und mit jedem großen Tier wird der Platz knapper. Ragt eines zu lange über die Wasserlinie, ist das Becken voll und die Runde vorbei.

## Das erwartet dich

<table>
  <tr>
    <td width="33%"><img src="screenshots/tag.webp" alt="Der Pelikan hält eine Krabbe über das Becken, eine gepunktete Linie zeigt, wo sie landet"></td>
    <td width="33%"><img src="screenshots/kette.webp" alt="Eine 3er-Kette bringt 63 Punkte und erfüllt nebenbei einen Auftrag"></td>
    <td width="33%"><img src="screenshots/kescher.webp" alt="Der Kescher ist ausgewählt, alle Tiere im Becken sind zum Antippen markiert"></td>
  </tr>
  <tr>
    <td valign="top"><b>Zielen und fallen lassen</b><br>Die gepunktete Linie zeigt, wo dein Tier landet. Oben rechts siehst du schon das nächste.</td>
    <td valign="top"><b>Ketten auslösen</b><br>Eine Verschmelzung stößt die nächste an. Jede weitere zählt mehr, bis zum Sechsfachen der Punkte.</td>
    <td valign="top"><b>Helfer einsetzen</b><br>Wird es eng, helfen dir Welle, Kescher und Wachsen. Bezahlt wird mit Perlen.</td>
  </tr>
</table>

### Perlen und Helfer

Perlen bekommst du für erfüllte Aufträge, für Ketten ab drei Verschmelzungen und für neu entdeckte Tiere ab der Qualle.

| Helfer | Kosten | Wirkung |
|---|---|---|
| **Welle** | 6 Perlen | Schüttelt das ganze Becken durch |
| **Kescher** | 8 Perlen | Holt ein Tier deiner Wahl heraus |
| **Wachsen** | 12 Perlen | Macht ein Tier deiner Wahl eine Stufe größer |

### Vom Sonnenschein bis in die Mondnacht

Mit deinen Punkten vergeht der Tag: Ab 1.500 Punkten färbt das Abendrot den Himmel, ab 4.000 geht der Mond auf.

![Mondnacht am Strand: Im Becken schwimmt ein Wal neben Robbe, Oktopus und Kugelfisch](screenshots/mondnacht.webp)

### Ein Album zum Füllen

<table>
  <tr>
    <td width="33%"><img src="screenshots/tieralbum.webp" alt="Das Tieralbum mit acht entdeckten Tieren und drei grauen Schatten"></td>
    <td valign="top">Jedes Tier, das du zum ersten Mal erschaffst, landet im Tieralbum. Die übrigen bleiben graue Schatten, bis du sie entdeckst.<br><br>Und wenn du den Wal schon kennst: Schaffst du auch zwei davon? Vereint bringen sie 500 Punkte und 20 Perlen.</td>
  </tr>
</table>

## Steuerung

| | Zielen | Fallen lassen | Pause |
|---|---|---|---|
| **Handy und Tablet** | Finger ziehen | Finger loslassen | Knopf oben links |
| **Maus** | Maus bewegen | Klicken | Knopf oben links |
| **Tastatur** | <kbd>←</kbd> <kbd>→</kbd> | <kbd>Leertaste</kbd> | <kbd>Esc</kbd> |

## Als App installieren

Blubb! lässt sich wie eine App installieren und läuft danach auch ohne Internet. Bietet dein Browser das an, erscheint auf dem Startbild der Knopf „App installieren“. Auf iPhone und iPad wählst du „Teilen“ und dann „Zum Home-Bildschirm“. Dein Spielstand bleibt auf deinem Gerät gespeichert.

---

<details>
<summary><b>Für Entwickler</b></summary>

Reines HTML, CSS und JavaScript, kein Build-Schritt.

- Lokal starten: `python3 -m http.server 8000` in diesem Ordner, dann http://localhost:8000 öffnen.
- Veröffentlichung: Jeder Push auf `main` geht über GitHub Pages live.
- Nach Änderungen am Spiel in `sw.js` die Nummer bei `CACHE` erhöhen, sonst sehen Spieler weiter die alte Fassung.

`js/game.js` Regeln und Ablauf · `js/art.js` Grafik · `js/physics.js` Physik · `js/sound.js` Klang · `js/pwa.js` Installation

Schrift: Grandstander (OFL, siehe `fonts/OFL.txt`).

</details>
