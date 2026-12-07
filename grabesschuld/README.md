# Hard to Be a Necromancer · Grabesschuld

Für den direkten Start öffne die **RUN.html** im übergeordneten Ordner. Alternativ entpacke den gesamten Projektordner und öffne **index.html** in einem aktuellen Desktop-Browser. Das Spiel läuft offline ohne Installation. Lass die entpackten Dateien zusammen. Zum Fortsetzen öffne dieselbe Datei im selben Browserprofil. Browserdaten oder ein anderer Dateipfad können den Spielstand beeinflussen.

Bewege dich mit WASD und untersuche Orte mit E. Freie Felder und benannte Orte sind zusätzlich anklickbar. Am Dorftor kannst du mit Marta sprechen. Im Beinhaus kämpfen der Nekromant und Knochen-Klaus nacheinander mit je vier Aktionspunkten. Ein Schritt kostet einen Punkt, ein Angriff zwei. Die Gegner ziehen automatisch. Unter „Spielstand verwalten“ kannst du nach Bestätigung den anderen Weg beginnen.

Nach Emils Rückkehr erscheint „Weiter zu Günthers Werkhof“. Dort wirken Martas Lieferschein und der Steckbrief weiter. Baue einen Herzkern, wähle Glutwurf oder Mooshand und kämpfe mit Günther gegen die Käfer unter der Esse. Bestehende Spielstände können an dieser Stelle fortgesetzt werden.

Nach dem Werkhofkampf liegt die alte Schleuse hinter dem Hoftor. Der Wachmann reagiert auf Lieferschein oder Steckbrief. Mit Günther kannst du die Winde reparieren oder den Wasserstollen freikämpfen.

Nach Abschluss der Schleuse führt „Zum Turmhof aufbrechen“ zur Heimatbasis. Veits Laterne oder ein geborgener Wasserfilter lassen sich am Arbeitstisch vorbereiten und als Leuchtfeuer beziehungsweise Regenbeet einbauen.

Am fertigen Leuchtfeuer wartet Jorin am Turmtor. Beim ausgebauten Regenbeet findest du Leuchtwurzeln. Das Material beider Entdeckungen wird am Arbeitstisch weiterverarbeitet und öffnet eine neue Hofnische.

Nach dem Turmhof-Ausbau kann Jorin einen Brief an Veit mitgeben. Du findest ihn am Turmtor, an der Rastbank oder am Seitendurchlass.

Im fertigen Leuchtgarten lassen sich einmalig zwei Leuchtwurzeln ernten. Auf der Leuchtfeuer-Route gibt Jorin eine einzelne Wurzel mit. Am Pegelsteg an der Schleuse kann eine davon dauerhaft die Pegelkammer erhellen und zugänglich machen.

An der Schleuse kannst du Veit einen Hochwasserhinweis geben. Ein Hinweis ermöglicht eine vorläufige Warnmarke am Unterlauf. Mit Pegeltafel und geöffnetem Brief kannst du die Marke bestätigen.

## Entwicklung

Dialoge, Begegnung und Karte stehen in `content/core/chapter01.json` sowie in `content/core/werkhof.json` und `content/core/schleuse.json`. Nach Änderungen `python tools/bundle.py` ausführen und die generierte `src/content.js` mit einchecken. Danach `python tools/standalone.py` ausführen, um die eigenständige `RUN.html` im übergeordneten Ordner zu erzeugen. Die Spiellogik steht in `src/domain/rules.js`, der Szenenablauf in `src/application/game.js`, der Browserspeicher in `src/persistence/save.js`.

Prüfen mit `python tools/validate.py`, `python tools/test_content.py`, `node tests/rules.cjs` sowie mit `python tests/browser.py` , `python tests/sluice.py` und `python tests/tower.py`. Der Browsertest benötigt Python mit Playwright und dessen Chromium oder einen Chromium-Pfad in der Umgebungsvariablen CHROMIUM_BIN. Ein ZIP als Argument prüft den entpackten Lieferstand. `python tools/checkpoint.py` erstellt und verifiziert das ZIP.

Die detaillierteren Originalfiguren und Materialien sind in `src/presentation/voxel.js` definiert, mit Herkunft und Animationszuständen in `assets/models.json`. `python tests/art.py` prüft die animierte Darstellung, Kampfposen, unveränderte Speicherdaten und reduzierte Bewegung über HTTP.

Nach Emils Rückkehr lässt sich mit „Zu Fuß zum Werkhof“ der alte Friedhofsweg betreten. Die Tore führen beim Hingehen weiter. Am Hoftor kann die Gruppe über denselben Weg zum Friedhof zurückkehren. Der Weg und die Reaktionen am Bildstock werden in alten und neuen Spielständen gespeichert. Mit `python tests/road.py` lässt sich der Rundweg über HTTP prüfen.
