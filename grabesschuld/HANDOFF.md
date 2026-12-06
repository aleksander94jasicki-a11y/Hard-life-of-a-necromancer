# Wiederaufnahme · Günthers Werkhof

Die Arbeitsquelle ist dieses Git-Repository. Der Browser startet über RUN.html im Repository-Hauptordner oder über den veröffentlichten GitHub-Pages-Link. Die modularen Quellen liegen unter grabesschuld. Nach Inhaltsänderungen tools/bundle.py und tools/standalone.py aus diesem Ordner ausführen.

## Stand

Nach Emils Rückkehr führt der Knopf „Weiter zu Günthers Werkhof“ in eine zweite Pixelregion. Ein bestehender abgeschlossener Spielstand erhält diesen Knopf automatisch. Martas Vertrauen gibt einen Lieferschein, der Diebstahl sperrt das Magazin. Kupfer aus dem Schrott erlaubt denselben Questfortschritt. Kupferspule und Tonring werden im Reisebuch geführt. Der gewählte Glutkern gibt Günther Glutwurf, der Mooskern gibt Steinfaust und Mooshand. Die erste gemeinsame Begegnung findet unter der Esse statt. Nach Sieg bleibt Günther bei der Erkundung dabei.

Inhaltsdaten stehen in content/core/werkhof.json, die Szenen in src/application/werkhof.js. Kartendarstellung und GIF-Generator bleiben unter src/presentation/tiles.js und tools/sprites.py. Spielstände verwenden den bisherigen Browser-Schlüssel und Version 1 mit optionalem yard-Zustand.

## Selbstbewertung

Die erste Fassung ließ Günther nur im Schlussbild erscheinen. Eine gemeinsame Begegnung gibt beiden Kernentscheidungen eine spielbare Folge. Das Reisebuch zeigt die benötigten Bauteile. Erneute Interaktionen verbrauchen keine weiteren Bauteile. Das Kampffeld bleibt eine Reihe mit begrenzten Ausweichmöglichkeiten. Die Szene ist kurz und abgeschlossen, weitere Regionen können als Inhaltsdateien ergänzt werden.

## Prüfungen

Bestanden am 6. Dezember 2026 mit Chromium über die ausgelieferte RUN.html bei 1280 und 390 Pixeln. Beide Friedhofswege, die Folgen im Werkhof, beide Herzkerne, Glutwurf und Mooshand, Niederlage und Wiederholung in beiden Begegnungen, Neuladen im Kampf und nach Abschluss, Erkundung mit drei Figuren und ein abgeschlossener Version-1-Spielstand ohne yard wurden geprüft. Regellogik für Heilung deckt AP, Reichweite, Verbündete, LP-Obergrenze und gefallene Ziele ab. Inhaltsvalidator und vorhandene Negativtests sind ebenfalls bestanden. Die Kernwahl wird durch E nicht automatisch bestätigt. Die Kartenbreite wurde nach Sichtprüfung begrenzt, damit Orte und Aktionen dichter zusammenliegen. Windows und weitere Browser sind noch offen.

## Nächster kleiner Schritt

Spieltest des Werkhofs, besonders Orientierung und Günthers Reichweite. Anschließend die auffälligste Rückmeldung bearbeiten.

## Die alte Schleuse

Nach dem Werkhofkampf ist die Schleuse vom Schlussbild und später vom Hoftor aus erreichbar. Die Region verwendet content/core/schleuse.json und src/application/schleuse.js. Das optionale Feld sluice speichert Freigabe, Ersatzbolzen, Reparatur und Lösungsweg. Das optionale Feld region wählt die aktive Karte. Der bestehende Spielstandschlüssel und Version 1 bleiben gültig.

Die Reparatur öffnet einen begehbaren Steg. Der Lieferschein erspart die Suche nach Bolzen. Nach einem Diebstahl verlangt Veit die Ersatzteile, und eine erfolgreiche Reparatur verbessert den Ruf von −10 auf −5. Glutkern und Mooskern lösen die Winde auf unterschiedliche Weise. Der rundenbasierte Kampf unter dem Gitter verwendet Günthers bereits gewählte Fähigkeit. Nach dem Sieg öffnet sich der Stollen und der Dienstweg bleibt gesperrt. Ein verlorener Kampf erlaubt Wiederholung oder Rückkehr an die Oberfläche. Ausgang und Kartenänderung überleben die Rückreise zum Werkhof und erneutes Laden.

Der neue Durchlauf nutzt die vorhandene Kampfoberfläche und erfordert keine Änderung am Kampfsystem. Reisenden erklärt Veit den zuständigen nächsten Handgriff. Der Steg und das offene Gitter zeigen den dauerhaften Unterschied unmittelbar auf der Karte. Als nächster kleiner Schritt bietet sich ein erster Rückkehrort am Turm an, an dem die Wache auf die gewählte Lösung reagiert.

Die Chromium-Prüfung in tests/sluice.py verwendet bestehende Werkhof-Abschlussspielstände und läuft auf 390 und 1280 Pixeln. Sie prüft Reparatur mit beiden Kernen, Diebstahl und Lieferschein, Stollensieg und Niederlage mit Rückkehr, sichtbare Kartenänderungen, Regionswechsel und Neuladen. tests/browser.py deckt die vorherigen Kapitel und einen älteren Friedhofsabschlussspielstand ab.

## Turmhof als Rückkehrort

Nach Abschluss der Schleuse führt „Zum Turmhof aufbrechen“ in die neue Region. content/core/turmhof.json enthält Karte und Quest, src/application/turmhof.js die Rückkehrszene. Das optionale Feld tower speichert den übernommenen Lösungsweg, die einmalig erhaltenen Materialien, Vorbereitung und Ausbau. Bestehende Schleusenabschlüsse benötigen keine Migration.

Nach Reparatur übergibt die Turmwache Veits Laterne. Nach dem Stollenkampf erinnert sie an den gesperrten Dienstweg, während am Seitendurchlass ein Filter geborgen werden kann. Beide Materialien werden am Arbeitstisch vorbereitet. Auf dem Turmdach entsteht ein sichtbares Leuchtfeuer oder am Regenbeet eine bewässerte Pflanzung. Beide erlauben eigene Gespräche und erhalten ihren Zustand nach Rückreise und Neuladen.

Selbstbewertung. Die Belohnungen sind im Hof sichtbar und durch wiederholbare Gespräche erkundbar. Der Ausbau ist auf jeweils eine feste Verbesserung begrenzt. Eine frei gestaltbare Heimatbasis kann darauf aufbauen. Ein versehentlicher Druck auf E löst keine Rückreise aus. Die Wache verwendet die vorhandene originale Pixel-Figur.

tests/tower.py prüft beide tatsächlichen Schleusenausgänge bis zur Heimkehr, fehlende Materialien, Ausbau, Figurenreaktionen, Regionswechsel und Neuladen bei 390 und 1280 Pixeln. Zusätzlich wird ein älterer Schleusenabschluss ohne tower-Feld geladen. Die bisherigen Kapitel werden mit tests/browser.py geprüft.

Nächster kleiner Schritt ist eine konkrete Verwendung des Leuchtfeuers beziehungsweise des Regenbeets bei einer neuen Besucherbegegnung am Turm.

## Räumliche Blockästhetik

Die Karten verwenden jetzt src/presentation/voxel.js. Ein fester isometrischer Projektionswinkel zeichnet Gelände, Bauwerke, Pflanzen und Figuren aus Original-Quadern auf Canvas. Die logischen Felder, Tastaturbewegung und zugänglichen Ortsknöpfe bleiben mit den Spielzuständen verbunden. Porträts und Kampffiguren verwenden dieselben Quader-Figuren und animieren ihre Haltung. Rückkehrorte und die beiden Ausbauten werden mit denselben Modellen dargestellt. Der Blickwinkel ist fest. Eine frei steuerbare Kamera ist ein möglicher späterer Ausbau.

Die Sichtprüfung im Chromium zeigte den ganzen Friedhof mit klaren Gebäudeformen und Gruppenfiguren. Die bisherigen DOM-GIF-Prüfungen für die Gruppe wurden durch die zugängliche Gruppenbeschreibung am aktuellen Feld und die sichtbare Welt-Canvas ersetzt. Die Spielpfade werden weiterhin über Tastatur und Ortsknöpfe geprüft.

## Laufanimation in der Blockwelt

src/domain/rules.js liefert den kürzesten begehbaren Feldweg. src/presentation/voxel.js interpoliert die gültigen Schritte, richtet die Figuren entlang der Route aus und zeichnet alternierende Bein- und Armbewegungen. Die Ankunft erhält einen kräftigeren Rahmen. Die Spiellogik und der gespeicherte Zielort werden bei Eingabe direkt gesetzt. Schnelle Eingaben kürzen die restliche Wiedergabe, ohne Ecken oder Kollisionen zu überspringen. Regionenwechsel, Kampf und Dialog löschen den Bewegungspuffer. Die Systemeinstellung für reduzierte Bewegung schaltet die Animation ab.

tests/walking.py prüft WASD, gehaltene Tasten, Hindernisse, mehrteilige Klickpfade, E während des Weges, Kampfbeginn, Neuladen, Touch und reduzierte Bewegung. tests/tower.py prüft Regionswechsel und einen älteren Abschluss. tests/browser.py deckt Friedhof und Werkhof ab. Die Animation gilt für die Erkundung. Kampfschritte verwenden weiterhin ihre vorhandene Darstellung.

Als nächster kleiner visueller Schritt bietet sich eine klarere Ausleuchtung der aktuellen Region an, etwa warmes Licht an Gruft und Esse.

## Was das Licht findet

Gruftfackeln und Esse haben warme Lichtinseln. Leuchtfeuer und Leuchtgarten beleuchten die jeweilige Entdeckung. Die Systemeinstellung für reduzierte Bewegung hält die Lichtstärke konstant. Der Renderer nutzt farbige Lichtverläufe auf der bestehenden Canvas mit einem ruhigen Helligkeitswechsel.

Bei abgeschlossenem Ausbau erscheint am Turmtor Jorin oder im Regenbeet ein leuchtender Ableger. Die erste Interaktion liefert Material. Am Arbeitstisch folgen Vorbereitung und Aufbau. Das optionale Feld tower.discovery enthält materials, ready oder done. Fehlt es in einem älteren Turmhofspielstand, kann die Begegnung unmittelbar gespielt werden. Jorin erhält eine Rastbank auf dem vorher blockierten Feld 6. Die Pflanzen öffnen das vorher blockierte Feld 8 als Leuchtgarten. Gespräche, Karte und Questabschluss bleiben nach Rückkehr bestehen. Die Quest heißt core.quest.first_guest.

Selbstbewertung. Licht markiert die aktiven Orte. Die Veränderung ist auf der Karte begehbar, eine spätere Belohnung muss nicht abgewartet werden. Jorin verwendet vorerst ein bestehendes originales Figurenmodell. Er spricht über Post, ein Postsystem ist noch ein späterer Ausbau.

Chromium über HTTP prüft beide Entdeckungen auf 390 und 1280 Pixeln, Tastatur und Touch, bestehende Turmhofspielstände, beide Kartenänderungen, Rückreise und Laden. Vor und nach Reload wurde der gespeicherte Zustand verglichen. Kein Rücksprung im HTTP-Test. tests/tower.py, tests/walking.py und der komplette HTTP-Durchlauf von tests/browser.py bestanden ebenfalls. Eine Ursache des früheren einmaligen lokalen Rücksprungs ist damit weiterhin nicht belegt.

Nächster kleiner Schritt ist ein konkreter erster Brief für Jorin oder eine erste nutzbare Ernte der Leuchtwurzeln.

## Jorins erste Zustellung

Am ausgebauten Turmhof bietet Jorin den ersten Brief an. Auf der Leuchtfeuer-Route steht er am Tor oder nach dem Bankbau an der Rastbank. Auf der Leuchtgarten-Route steht er am Seitendurchlass, auch wenn der Garten noch nicht angelegt ist. Das Blockmodell hat einen breiten Hut und eine Ledertasche. Die Questlogik liegt in src/application/brief.js. Das optionale Feld tower.letter speichert Siegelentscheidung und Zustellung. Es gibt keine Spielstandmigration.

Ein unversehrtes Siegel öffnet den Wachpfad zur Gerätekiste und bringt zwei Rufpunkte bei der Friedhofswache. Beim Öffnen wird der Bericht über die Hochwassermarke lesbar, der Pfad bleibt gesperrt und zwei Rufpunkte gehen verloren. Beide Zustellungen beenden die Quest. Geöffnete Post erlaubt eine zusätzliche Untersuchung am Unterlauf. Wiederholtes Ansprechen zeigt Veits Reaktion ohne erneute Rufänderung.

Selbstbewertung. Der Auftrag nutzt bestehende Orte und beide Turmhofwege. Die Konsequenz ist unmittelbar begehbar oder in Dialog und Reisebuch sichtbar. Die Entscheidung erfordert einen ausdrücklichen Klick oder die Bedienung des fokussierten Knopfes. Eine einzelne Zustellung ist vollständig spielbar. Weitere Briefe können später daraus entstehen.

tests/letter.py prüft über HTTP alle vier Kombinationen der zwei Routen und zwei Siegelentscheidungen. Es verwendet alte Turmhofspielstände mit und ohne abgeschlossene Hofentdeckung, prüft Reload, Tastatur, Touch, die Pfadänderung sowie einmalige Rufänderung. Die Inhalts- und Regelprüfungen, tests/light.py und tests/tower.py sind bestanden.

Der nächste kleine Schritt wäre eine Ernte im Leuchtgarten, die das Leuchten auch außerhalb des Hofs nutzbar macht.

## Erste Leuchtwurzel-Ernte

src/application/ernte.js enthält die begrenzte Ernte und den einzigen Einsatzort. Nach der Leuchtgarten-Entdeckung können auf Feld 8 zwei reife Wurzeln geerntet werden. Auf der Leuchtfeuer-Route hat Jorin eine einzelne Reisewurzel, unabhängig von seiner Briefquest und dem Stand der Rastbank. Das optionale Feld harvest speichert roots, collected und lit. Ältere Spielstände benötigen keine Migration.

Der Vorrat steht im Reisebuch. Eine Wurzel kann am neuen Pegelsteg (Schleuse, Feld 12) eingesetzt werden. Sie macht die bisher blockierte Pegelkammer auf Feld 11 begehbar, dort lässt sich eine alte Pegeltafel untersuchen. Alle wiederholten Handlungen prüfen ihre einmaligen Zustände vor einer Änderung. Eine zweite Ernte ist in diesem Meilenstein noch nicht verfügbar.

Selbstbewertung. Der Garten behält durch zwei statt einer Wurzel einen eigenen Vorteil. Jorins Alternative verhindert eine Sackgasse für die andere Route. Der Verbrauch ist auf genau einen Ort begrenzt und die Kartenänderung bleibt sichtbar. Die zusätzliche Wurzel aus dem Garten bleibt für einen späteren Ausbau im Vorrat.

tests/harvest.py prüft beide Routen aus älteren Turmhof-Saves über HTTP. Es deckt leeren Vorrat, Erntezahl, einmalige Ausgabe, einmaligen Verbrauch, Kartenfreigabe, Tastatur, Touch, Regionenwechsel und Wiederholung nach Reload ab. tests/letter.py, tests/light.py und tests/tower.py sind ebenfalls bestanden. Inhaltsvalidator, negative Inhaltstests und Regeltests bestanden. Visuell wurden Lampe, Kammer und Vorratsanzeige im Chromium geprüft.

Nächster kleiner Schritt ist eine Begegnung an der alten Pegeltafel, die auf den abgeschriebenen Hochwasserstand reagiert.
