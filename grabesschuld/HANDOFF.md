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
