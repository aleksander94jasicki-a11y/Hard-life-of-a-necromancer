# Hard to Be a Necromancer · Grabesschuld

Entpacke den gesamten Projektordner und öffne **index.html** in einem aktuellen Desktop-Browser. Das Spiel läuft offline ohne Installation. Lass die entpackten Dateien zusammen. Zum Fortsetzen öffne dieselbe Datei im selben Browserprofil. Browserdaten oder ein anderer Dateipfad können den Spielstand beeinflussen.

Klicke auf freie Felder oder benannte Orte. Am Dorftor kannst du mit Marta sprechen. Im Beinhaus kämpfen der Nekromant und Knochen-Klaus nacheinander mit je vier Aktionspunkten. Ein Schritt kostet einen Punkt, ein Angriff zwei. Die Gegner ziehen automatisch. Unter „Spielstand verwalten“ kannst du nach Bestätigung den anderen Weg beginnen.

## Entwicklung

Dialoge, Begegnung und Karte stehen in `content/core/chapter01.json`. Nach Änderungen `python tools/bundle.py` ausführen und die generierte `src/content.js` mit einchecken. Die Spiellogik steht in `src/domain/rules.js`, der Szenenablauf in `src/application/game.js`, der Browserspeicher in `src/persistence/save.js`.

Prüfen mit `python tools/validate.py`, `python tools/test_content.py`, `node tests/rules.cjs` und `python tests/browser.py`. Der Browsertest benötigt Python mit Playwright und dessen Chromium oder einen Chromium-Pfad in der Umgebungsvariablen CHROMIUM_BIN. Ein ZIP als Argument prüft den entpackten Lieferstand. `python tools/checkpoint.py` erstellt und verifiziert das ZIP.
