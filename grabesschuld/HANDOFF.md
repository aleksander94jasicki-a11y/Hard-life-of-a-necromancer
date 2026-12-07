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

## Die zweite Kerbe

Die Lampe macht die Pegelkammer erreichbar. Das erneute Untersuchen der Tafel speichert harvest.tabletRead. Sie setzt die zweite Kerbe mit der Überflutung des Unterlaufs in Beziehung. Ein früher bereits geöffneter Brief liefert den jüngsten Stand automatisch über das vorhandene Siegel-Feld. Die alte Fassung speicherte das Lesen der Tafel nur als letzte Beschreibung. Frühere Spielstände können die Tafel erneut lesen.

Veit akzeptiert einen einzelnen Hinweis für einen gelben, vorläufigen Messpfahl. Beide Hinweise belegen, dass das jüngste Hochwasser die Schwelle des Unterlaufs erreichte. Damit setzt Veit die rote Markierung. Eine vorläufige Warnung kann später bestätigt werden. sluice.warning und core.quest.high_water speichern das Ergebnis. Der Unterlauf hat je eine sichtbare Markierung und einen passenden Dialog. Die Übergänge und Beschränkungen der bisherigen Schleusenwege bleiben erhalten.

Selbstbewertung. Die Hinweise beantworten zwei verschiedene Fragen, Schwellenhöhe und gemessenen Stand. Die erste Entscheidung schließt die Begegnung ab und bleibt mit neuen Erkenntnissen korrigierbar. Die sichtbare Wirkung ist die Warnmarke. Ein simulierter Hochwasserstand gehört nicht zu diesem Abschnitt.

tests/high_water.py prüft beide Einstiegssituationen und Ausgänge mit alten Spielständen, Aktualisierung einer vorläufigen Warnung, beide Kartenvarianten, Rückkehr, Tastatur, Touch und Neuladen. Inhalts- und Regelprüfungen sowie die HTTP-Prüfungen von Ernte und Brief sind bestanden. Beide Farben wurden auf der Karte gerendert und visuell kontrolliert.

Ein möglicher nächster kleiner Schritt ist eine Wetterbeobachtung, bei der die Warnmarke die Routenwahl erleichtert.

## Porträtfiguren, Materialien und Bewegung · 7. Dezember

Aktueller Schwerpunkt ist der direkte Wunsch nach besserem Look und animierten Figuren nach den früheren Porträts. src/presentation/voxel.js enthält jetzt feinere Originalmodelle: Locken, Mantel und Stab beim Nekromanten, Schädel, Rippen, schiefer Hut und Schal bei Klaus, Kopftuch, Zopf, Schürze und Spaten bei Marta. Hüften und Schultern sind die Gelenke der Laufanimation. Zauber, Nahkampf, Treffer und Fallen haben eigene Modellposen. Stoff, Atembewegung, Blinzeln und Seelenlicht beleben die Ruhepose. Der Stil bleibt eine feste isometrische Blockwelt ohne frei drehbare Kamera. assets/models.json dokumentiert Herkunft, Merkmale, Ausgabegrößen, Anker und Zustände.

Die Landschaft erhält einzelne moosige Steinplatten, feinere Stein-, Holz-, Erd- und Stoffmaterialien, sichtbare Erdschichten, dichtere Bäume und höhere Bauwerke. Nahe Bäume werden durchsichtig, damit die Gruppe lesbar bleibt. Unverändertes Gelände und Bauwerk-Geometrie werden zwischengespeichert. Einzelne Schritte dauern 200 ms, Tastenwiederholung 80 ms, die gesamte Warteschlange bleibt auf 480 ms begrenzt. Die Zeit beginnt beim ersten Animationsbild, die logische Position und das Speichern reagieren sofort.

Zwischenprüfung: Validator, negative Inhaltstests, Regeln, tests/walking.py und tests/high_water.py bestanden. Der erste Laufanimationstest zeigte eine zu kurze sichtbare Phase und Kosten durch wiederholtes Zeichnen unveränderter Objekte. Nach Pufferung und längerer Einzelphase besteht er. Die Messung am Einstieg mit zwei Gruppenfiguren auf dem Cloud-Chromium ergab nach dem Aufbau überwiegend 16,7 ms zwischen Bildern und 3,5 ms für den gemessenen Tastatureinstieg. Das ist keine Messung auf einem Windows-Gerät oder Mobiltelefon. Weitere Browserprüfungen stehen im Abschluss dieses Abschnitts.

Abschlussprüfung: tests/browser.py über die echte RUN.html mit beiden Entscheidungen, AP, Sieg, Niederlage, Wiederholung, Günthers beiden Kernen und älterem Version-1-Abschluss bestanden. tests/art.py über HTTP prüft sichtbare Ruheanimation, unveränderte Speicherdaten, die tatsächlich ausgeführten Modellposen cast/strike/hit/fall, Sieg mit Reload sowie statische reduzierte Bewegung und Touch. tests/tower.py, tests/letter.py, tests/harvest.py und tests/high_water.py bestanden über ihre Browsereinstiege, einschließlich alter Spielstände, beider Routen und Neuladen. Friedhof, Marta, die volle Gruppe mit beiden Kernen und die 390-Pixel-Ansicht wurden zusätzlich visuell geprüft.

Selbstbewertung: Die Silhouetten und Erkennungsmerkmale entsprechen nun deutlich besser den Originalporträts. Die feste Blockgeometrie bleibt eine stilisierte Darstellung. Verwitterung und Licht halten Orte lesbar, die neue Baumtransparenz verhindert Verdeckung direkt neben der Gruppe. Die Pufferung beseitigt unnötige Geometriearbeit pro Bild. Spielregeln, Interaktionsflächen und Saveformat bleiben kompatibel. Grenzen sind die feste Kamera, die kleine Kartenansicht auf Telefonen und noch einfache Gebäudesilhouetten. Ein Windows- oder physischer Mobilgerätetest steht aus. Nächster kleiner Schritt ist auf Oleks Blick auf die neuen Figuren zu reagieren, danach Gebäudedetails und markante regionale Dekoration verfeinern. Kein großer Rendererwechsel ohne gesicherten spielbaren Zwischenstand.

## Schleusenlandschaft · 7. Dezember

Kleine lokale Grafikiteration auf Basis des veröffentlichten Repository-Commits 80882d9. Die Schleuse unterscheidet sich durch ein gestuftes Wasserbett, bewegte Lichtstreifen, nasse Steine und Bohlenstege. Der reparierte Steg zeichnet den bestehenden Übergang sichtbar ein. Winde, Wachsteg und Pegeltafel haben eigene Silhouetten. Am Unterlauf stehen gelbe und rote Markierungen am vorderen Wegrand, wo die Gruppe sie auch auf dem Zielfeld erkennen kann. Die ruhige Anzeige bei reduzierter Bewegung ist statisch. Gelände und Stege werden im vorhandenen Puffer gerendert.

Die Figuren folgen beim Überqueren der Höhe des Bohlenbelags. Das Raster, die Karte, die Questdaten und das Speicherformat sind unverändert. Die Darstellung der Schleuse bezieht sich auf die derzeitige Kartenanordnung. Eine spätere Änderung der Schleusenkarte muss die Lage des Bachbetts mitprüfen.

Prüfung: Die Startdatei wurde aus den Quellen neu erzeugt. Validator, negative Inhaltstests, Regeln, walking.py, high_water.py, sluice.py und harvest.py bestanden. Die Browserprüfungen decken zugängliche Wege, Siege und Niederlagen, Reparatur und Kampf, beide Warnmarken, Ernte, alte Spielstände und Reload ab. Sichtprüfung in Chromium mit drei Figuren am Steg und bei beiden Markierungen. Bei der ersten Sichtprobe verdeckte Günther die Warnmarke. Am neuen Standort ist die Warnfarbe in beiden Verläufen sichtbar.

Die bisherige Grafikfassung wurde als ced2b7c erfolgreich auf Pages geprüft. Dieser Schleusenstand wurde anschließend auf ced2b7c übernommen, auf release/sluice-pages erneut getestet und für main vorbereitet. Erneut bestanden sind Validator, negative Inhaltstests, Regeln, high_water.py, sluice.py, harvest.py und walking.py. Eine zusätzliche Chromium-Probe prüfte wechselnde Pixel in der Wasserfläche bei normaler Bewegung und identische Bilder bei reduzierter Bewegung. Beide Warnfarben und der Steg wurden im gerenderten Bild kontrolliert. Vor dem Abschluss die ausgelieferte RUN.html bytegenau vergleichen und beide Hochwasserwege am öffentlichen Link prüfen.

Selbstprüfung zur Veröffentlichung. Die Schleuse ist als Wasserbauwerk besser lesbar. Die Warnmarken bleiben aus der Gruppe sichtbar. Das Bachbett richtet sich nach der bestehenden festen Karte. Der nächste kleine Schritt sollte Oleks Rückmeldung zur Orientierung und Erkennbarkeit der Figuren aufnehmen.

## Erster plastischer Nekromant · 7. Dezember

Ausgehend von main 602a0eb. src/presentation/necromancer.js modelliert den Nekromanten als eigenständiges, beleuchtetes Mesh mit geglätteten Flächen, geformtem Kinn, Nase, Brauen und Locken. Aus der alten gemalten Vorlage stammen die dunklen Haare, die Pflaumenfarben des Mantels, der offene Kragen und der geschmückte Verschluss. Stofflagen, Stiefel und Stab sind am Kartenmaßstab gestaltet. In der Gruppenkarte ermöglicht ein flacherer Blickwinkel einen besseren Blick auf die Augen und den Kragen.

Das Modell nutzt WebGL mit Tiefenpuffer auf einer gemeinsam genutzten Zeichenfläche und wird in die bestehende Ansicht eingepasst. Beim Laufen und Kämpfen werden die Gelenke in der aktuellen Pose berechnet. Ruheposen werden in einer begrenzten Anzahl zwischengespeichert. WebGL-unfähige Geräte erhalten automatisch den vorhandenen Figurenkörper. Die anderen Figuren und die Karte behalten ihre vorhandenen Modelle.

Selbstprüfung. Im direkten Chromium-Vergleich bei derselben Spielgröße wirken Haar, Mantel und Gesicht plastischer. Kragen, Farbsilhouette und Lichtstab tragen auf der Karte am stärksten zur Lesbarkeit bei. Kleine Gesichtszüge sind vor allem in der Gruppenkarte zu sehen. Bei Renderer-Warmstart schwankt die Bilddauer im Software-Chromium. Die Referenzszene lag im Median wieder bei etwa 16,7 ms, mit rund 33 ms am 90. Perzentil. Ein physisches Mobilgerät wurde nicht vermessen. Das ist eine erste einzelne Figur mit Gelenkposen und kein abgeschlossener Umbau aller Modelle. Der nächste kleine Schritt sollte die Wirkung dieser Figur im Spiel prüfen und danach Klaus in derselben konkreten Richtung modellieren.

Prüfung: Validator, negative Inhaltstests, Regeln, walking.py, art.py und high_water.py. Die Browsertests prüfen WASD, gehaltene Tasten, blockierte Felder, Touch, alte Saves und Neuladen. art.py prüft tatsächliche WebGL-Aufrufe auch beim Zauber, Sieg, reduzierte Bewegung und die vorhandene Darstellung ohne WebGL. walking.py beobachtet den kurzen Laufzustand ab dem Eingang, damit ein Pollingintervall eine fertige Animation nicht überspringt. RUN.html wird aus denselben modularen Quellen erzeugt. Nach Veröffentlichung den öffentlichen Build bytegenau vergleichen und über die Versionsadresse anspielen.

## Knochen-Klaus als plastische Figur · 7. Dezember

Ausgehend von bb51fb5. Der gemeinsame Figurenrenderer in src/presentation/necromancer.js enthält nun ein eigenes Klaus-Mesh. Anatomie und Merkmale stammen aus dem ursprünglichen gemalten Porträt: geformter Schädel mit tiefen Augenhöhlen, Zähnen und getrenntem Unterkiefer, schiefer Petrolhut, Feder, olivgrüner Schal, Brosche, offene Rippen und schmale Gliedmaßen. Ein Spaten folgt beim Spatenhieb dem rechten Arm. Hut und Gesicht bewegen sich mit dem Kopf, der Kiefer klappert leicht.

Die beiden Modelle teilen sich einen WebGL-Kontext, besitzen eigene Geometriepuffer und getrennte zwischengespeicherte Ruheposen. Das Programm bindet Attributpositionen ausdrücklich, damit beim Wechsel der Figuren keine Geometrie vermischt wird. Die bestehenden Modelle werden bei fehlendem WebGL verwendet. Die Darstellung bleibt in die vorhandene isometrische Ansicht integriert.

Prüfung: Validator, negative Inhaltstests, Regeln, walking.py, art.py und high_water.py bestanden. Die Browserprüfung beobachtet gerenderte Klaus-Mesh-Bilder bei Ruhe, Spatenhieb, Treffer und Fallen, einschließlich Sieg, Niederlage, Laden eines Kampfstands und Wiederholung nach Reload. Touch und statische Reduced-Motion-Ausgabe sowie die Fassung ohne WebGL wurden ebenfalls geprüft. Ein direkter Sichtvergleich bei gleicher Karten- und Gruppenbildgröße zeigte den deutlichen Wechsel der Hut- und Skelettsilhouette gegenüber dem alten Blockmodell.

Selbstprüfung: Die Erkennbarkeit ist auf der Karte vor allem durch Hut, Schal und Rippen gegeben. Die Nahansicht zeigt Schädel, Zahnreihen und Brosche. Die Animationen sind kurze Gelenkposen, die Bildrate im Software-Chromium schwankt während des ersten Posenaufbaus. Physische Mobilgeräte sind noch ungetestet. Nächster kleiner Schritt ist Rückmeldung zur Erkennbarkeit beider neuen Figuren; danach Marta in derselben plastischen Richtung aufbauen.

## Marta als plastische Figur · 7. Dezember

Ausgehend von a8e24a9. Der gemeinsame Renderer in src/presentation/necromancer.js enthält jetzt Martas eigenes beleuchtetes Mesh. Die Merkmale stammen aus ihrem gemalten Porträt: rostfarbenes Kopftuch, grauer geflochtener Zopf, dunkle Lederschürze über der hellen Bluse, Flicken und breite eiserne Spatenschaufel auf Schulterhöhe. Wangen, Brauen, Augenlider, Sommersprossen und Alterslinien sind als Formen modelliert. In Ruhe bewegen sich Kopf und Spatenarm leicht, die Figur blinzelt, der Zopf schwingt. Das Modell steht am Friedhofstor und erscheint im Dialog aus der Nähe. Die Karte, Kamerasteuerung, Dialoge und Speicherstruktur sind unverändert. Die vorhandene Blockfigur bleibt der Rückfall ohne WebGL.

Im Vergleich bei identischer Bildschirmgröße sind Kopftuch, Zopf und Spaten auf der Karte gut unterscheidbar. Kleine Merkmale wie Nähte und Sommersprossen sind vor allem im Dialogbild erkennbar. Die drei Mesh-Figuren teilen sich einen WebGL-Kontext mit eigenen Geometriepuffern und zwischengespeicherten Ruheposen. Physische Mobilgeräte wurden nicht getestet.

Validator, negative Inhaltstests, Regeln, art.py und high_water.py bestanden. art.py beobachtet die tatsächlichen Mesh-Bilder in Martas Dialog und ihre Bewegung bei normaler Einstellung. Auf Touch und mit reduzierter Bewegung bleibt das Dialogbild statisch. Die Darstellung ohne WebGL wurde für Gruppe und Marta im Browser geprüft. high_water.py bestätigt beide Wege sowie ältere Spielstände und Reload. browser.py über RUN.html bestätigte beide Friedhofsausgänge, Martas erneuten Dialog, beide Werkhofzweige, Sieg und Niederlage sowie einen älteren Abschluss-Spielstand. Beim Veröffentlichen die öffentliche RUN.html bytegenau vergleichen und den Marta-Dialog erneut im Browser öffnen.

Der größere Umbau in Richtung zusammenhängende, düstere Welt bleibt die nächste Weltaufgabe. Die Perspektive für den Umbau ist noch offen.

## Der alte Friedhofsweg · 7. Dezember

Ausgehend von 4f406a9. content/core/road.json und src/application/road.js enthalten eine kleine begehbare Verbindung zwischen Friedhof und Werkhof. Nach Emils Rückkehr steht am Episodenende „Zu Fuß zum Werkhof“ zur Verfügung. Das Hoftor bietet den Rückweg. Die beiden Torfelder am Ende des Weges führen beim Betreten direkt in den Nachbarort. Der bisherige direkte Werkhofeinstieg bleibt nutzbar.

Räderspuren, niedrige verwitterte Mauern, ein Bildstock und ein höher hängendes Weglicht lassen die Route erkennen. Der Bildstock erinnert je nach Marta-Entscheidung an den Steckbrief oder an ein Zeichen für Heimkehrer. Die Darstellung nutzt die bestehende Perspektive und die Figurenmodelle. Dies ist eine erste begehbare Verbindung mit Ortsgrenzen. Eine durchgehend gerenderte größere Welt ist weiterhin eine eigene offene Aufgabe.

Das optionale region-Feld speichert road oder friedhof. Ältere Spielstände brauchen keine Migration. Werkhofdaten werden beim ersten Betreten erzeugt und bei späteren Besuchen erhalten. Der Rückweg in den bereits abgeschlossenen Friedhof erlaubt wieder Bewegung und Martas passende Reaktion. Bereits eingesetzte Wurzeln, Warnmarken und Werkhofmaterialien werden beim Reisen bewahrt.

Prüfung: Validator, negative Inhaltstests, Regeln, road.py, high_water.py, walking.py und browser.py über RUN.html. road.py prüft beide Richtungen, blockierte Felder, Tastatur und Touch, die beiden Marta-Folgen am Bildstock, das Weglicht, alte Abschlusssaves, Speichern mitten auf dem Weg und Rückkehr in beide Orte. Bereits vorhandene Werkhofmaterialien, Wurzeln und Warnmarken werden beim Rundweg geprüft. Die öffentliche Version muss nach der Veröffentlichung bytegenau und mit demselben Rundweg über Pages geprüft werden.

Selbstprüfung: Die kurze Route verbindet vorhandene Orte mit lesbarer Richtung. Das Licht wurde nach der Sichtprobe höher gesetzt, damit es über der Gruppe sichtbar bleibt. Die Architektur bewahrt bestehende Kapitel und macht die neue Verbindung über ein Datenpaket erweiterbar. Die Umgebung ist noch stark stilisiert. Der globale Kamera- und Weltumbau wartet weiterhin auf Oleks Perspektivwahl.
