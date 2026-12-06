const Turmhof = {
  content: chapters.find(chapter => chapter.id === 'core.chapter.turmhof'),

  enter() {
    if (!state.sluice?.route) return;
    if (!state.tower) {
      state.tower = {route:state.sluice.route, supplies:false, prepared:false, built:false};
      state.quests['core.quest.homecoming'] = 'active';
    }
    state.yard.exploring = true;
    state.region = 'turmhof';
    state.pos = state.tower.route === 'repair' ? 0 : 4;
    state.note = state.tower.built
      ? 'Klaus schiebt das Tor auf. „Zuhause. Diesmal mit Einrichtung.“'
      : 'Der Turm steht noch. Günther prüft mit einem Finger die Mauer. Klaus hält vorsichtshalber die Luft an, die er nicht hat.';
  },

  map() {
    const map = this.content.map;
    if (!state.tower.built) return map;
    const place = state.tower.route === 'repair'
      ? {19:['Leuchtfeuer','Die Wachenlaterne weist Reisenden den Weg zum Turm.']}
      : {15:['Grünes Regenbeet','Ein Filter führt klares Bachwasser zu jungen Trieben.']};
    return {...map, places:{...map.places,...place}};
  },

  goal() {
    const home = state.tower;
    if (home.built) return 'Abgeschlossen · Ein Zuhause für die Gruppe';
    if (!home.supplies) return home.route === 'repair'
      ? 'Sprich am Turmtor mit der Wache über Veits Lieferung.'
      : 'Untersuche das Treibgut am Seitendurchlass.';
    if (!home.prepared) return 'Bereite das Material an Klaus’ Arbeitstisch vor.';
    return home.route === 'repair' ? 'Befestige das Leuchtfeuer auf dem Turmdach.' : 'Schließe den Filter am Regenbeet an.';
  },

  ledger() {
    const home = state.tower;
    if (home.built) return home.route === 'repair'
      ? 'Turmhof · Leuchtfeuer entzündet · Wache grüßt'
      : 'Turmhof · Regenbeet bewässert · Seitendurchlass offen';
    return (home.route === 'repair' ? 'Veits Wachenlaterne' : 'Bachfilter aus dem Stollen') +
      ' · Material ' + (home.supplies ? '✓' : '–') + ' · vorbereitet ' + (home.prepared ? '✓' : '–');
  },

  finish() {
    state.tower.built = true;
    state.quests['core.quest.homecoming'] = 'resolved';
    state.note = state.tower.route === 'repair'
      ? 'Günther hebt die Laterne in ihre Halterung. Ein warmer Schein läuft über das Dach. Unten hebt die Wache die Hand. „So finden wir euch auch im Nebel.“'
      : 'Klares Wasser tropft durch den Filter ins Beet. Zwischen den Steinen richtet sich ein Trieb auf. Klaus steckt ein Schild daneben. „Bitte nur einmal begraben.“';
  },

  scene() {
    const home = state.tower;
    el('h2','Heimkehr zum Turmhof');
    el('p','W A S D zum Gehen · E zum Untersuchen.',scene,'hint');
    drawMap(this.map());
    el('p',state.note,scene,'story');
    if (state.pos === 0) button('Mit der Turmwache sprechen', () => {
      if (home.route === 'tunnel') {
        state.note = 'Die Wache blättert im Buch. „Veit meldet einen offenen Stollen und ein aufgebrochenes Gitter. Der Dienstweg bleibt zu. Euren Hof könnt ihr über den Seitendurchlass betreten.“';
      } else if (!home.supplies) {
        home.supplies = true;
        state.note = 'Die Wache grüßt. „Veit hat eure Reparatur eingetragen. Diese Laterne schickt er für euren Turm.“ Sie überreicht Klaus eine Kiste mit Lampe und Öl.';
      } else {
        state.note = 'Die Wache zeigt auf Veits Eintrag. „Gute Arbeit an der Schleuse. Die Lieferung ist schon bei euch.“';
      }
    });
    if (state.pos === 4 && !home.built) button('Treibgut untersuchen', () => {
      if (home.route === 'repair') {
        state.note = 'Im Treibgut liegen nasse Äste. Die Wache wartet mit Veits Lieferung am Turmtor.';
      } else if (home.supplies) {
        state.note = 'Der Filter liegt bereits bei eurem Werkzeug. Klaus nimmt noch einen sehr geraden Stock mit. Nur zum Anschauen.';
      } else {
        home.supplies = true;
        state.note = 'Zwischen den Ästen steckt das Filtergehäuse aus dem freigeräumten Stollen. Klaus löst den Schlamm. „Für sauberes Wasser braucht man offenbar schmutzige Hände.“';
      }
    });
    if (state.pos === 12 && !home.built) button('Material vorbereiten', () => {
      if (!home.supplies) {
        state.note = 'Klaus dreht den leeren Arbeitstisch um. „Von unten fehlt das Material auch.“';
        return;
      }
      home.prepared = true;
      state.note = home.route === 'repair'
        ? 'Klaus richtet den Docht und füllt Öl ein. Die Lampe ist bereit für das Turmdach.'
        : 'Klaus reinigt das Gehäuse und dichtet den Filter mit Leinen ab. Er passt an die Rinne beim Regenbeet.';
    });
    const destination = home.route === 'repair' ? 19 : 15;
    if (state.pos === destination) button(home.built ? 'Mit Günther und Klaus sprechen' : 'Turmhof ausbauen', () => {
      if (home.built) {
        state.note = home.route === 'repair'
          ? 'Klaus zählt die Motten am Leuchtfeuer. Günther winkt jeder einzeln zu. „Sind das unsere ersten Gäste?“'
          : 'Günther hält seine Hand über das Beet. „Braucht das eine Decke?“ Klaus betrachtet die Triebe. „Erst wenn es schnarcht.“';
      } else if (!home.prepared) {
        state.note = 'Günther hält die Halterung. Das vorbereitete Material fehlt noch. Klaus wartet am Arbeitstisch.';
      } else this.finish();
    });
    // Travelling back never clears the completed improvement.
    button('Zur Schleuse zurück', () => {
      state.region = 'schleuse';
      state.pos = 0;
      state.note = 'Hinter dem Werkhof fließt der Bach weiter. Der Rückweg zum Turm bleibt offen.';
    }).dataset.choice = 'true';
  }
};
