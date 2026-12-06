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
    let tiles=map.tiles;
    if(state.tower.discovery==='done'){
      const tile=state.tower.route==='repair'?6:8;
      tiles=tiles.slice(0,tile)+'.'+tiles.slice(tile+1);
      place[tile]=state.tower.route==='repair'
        ? ['Rastbank','Jorin hat seine Tasche unter die neue Bank gestellt.']
        : ['Leuchtgarten','Leuchtwurzeln wachsen an der bewässerten Mauernische.'];
    }
    return {...map, tiles, places:{...map.places,...place}};
  },

  goal() {
    const home = state.tower;
    if (home.letter && !home.letter.delivered)return Brief.goal();
    if (home.built) {
      if(home.discovery==='done'){
        const delivery=home.letter?.delivered?' · Jorins erste Zustellung erledigt':' · Jorin hat einen Brief.';
        return 'Abgeschlossen · Ein Zuhause für die Gruppe · Was das Licht findet'+delivery;
      }
      if(home.discovery==='ready')return home.route==='repair'?'Stelle die Rastbank am Arbeitstisch auf.':'Lege am Arbeitstisch den Leuchtgarten an.';
      if(home.discovery==='materials')return 'Bringe das neue Material zu Klaus am Arbeitstisch.';
      return 'Abgeschlossen · Ein Zuhause für die Gruppe · '+(home.route==='repair'?'Ein Besucher wartet am Turmtor.':'Am Regenbeet schimmert etwas.');
    }
    if (!home.supplies) return home.route === 'repair'
      ? 'Sprich am Turmtor mit der Wache über Veits Lieferung.'
      : 'Untersuche das Treibgut am Seitendurchlass.';
    if (!home.prepared) return 'Bereite das Material an Klaus’ Arbeitstisch vor.';
    return home.route === 'repair' ? 'Befestige das Leuchtfeuer auf dem Turmdach.' : 'Schließe den Filter am Regenbeet an.';
  },

  ledger() {
    const home = state.tower;
    if (home.discovery==='done')return (home.route==='repair'?'Jorin bleibt als Bote · Rastbank offen':'Leuchtwurzeln kultiviert · Leuchtgarten offen')+Brief.ledger();
    if (home.built) return home.route === 'repair'
      ? 'Turmhof · Leuchtfeuer entzündet · Wache grüßt'+Brief.ledger()
      : 'Turmhof · Regenbeet bewässert · Seitendurchlass offen'+Brief.ledger();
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


  discovery() {
    const home=state.tower,repair=home.route==='repair';
    const source=repair?0:15;
    if(state.pos===source && !home.discovery)button(repair?'Besucher im Lampenschein ansprechen':'Leuchten im Regenbeet untersuchen',()=>{
      home.discovery='materials';
      state.quests['core.quest.first_guest']='active';
      state.note=repair
        ? 'Ein durchnässter Bote hält eine Tasche hoch. „Eure Lampe hat mich aus dem Nebel geholt. Ich bin Jorin. Habt ihr Platz zum Trocknen? Bretter für eine Bank habe ich im Wagen.“ Klaus zeigt auf den Arbeitstisch.'
        : 'Zwischen den Trieben glimmt eine Wurzel. Günther hebt die Hand. „Sie leuchtet auch ohne Feuer.“ Klaus löst einen Ableger mit Erde. Am Arbeitstisch könnt ihr eine Pflanzschale vorbereiten.';
    });
    if(state.pos===12 && home.discovery==='materials')button(repair?'Bretter zur Rastbank verbinden':'Leuchtwurzeln vorbereiten',()=>{
      home.discovery='ready';
      state.note=repair
        ? 'Klaus setzt die Bretter zusammen. Günther hebt sie an die vermauerte Seitenterrasse. „Die losen Steine zuerst“, sagt Klaus.'
        : 'Klaus legt den Ableger in eine Tonschale. Günther zieht das tote Gestrüpp aus der Mauernische. Die Pflanzen passen neben die Wasserleitung.';
    });
    if(state.pos===12 && home.discovery==='ready')button(repair?'Rastbank aufstellen':'Leuchtgarten anlegen',()=>{
      home.discovery='done';
      state.quests['core.quest.first_guest']='resolved';
      state.note=repair
        ? 'Günther räumt die losen Steine aus dem Weg. Jorin stellt die Rastbank auf die Seitenterrasse und hängt seine Tasche darunter. „Für eure Post nehme ich jetzt den Turm in meine Runde auf.“ Die Terrasse ist begehbar.'
        : 'Günther entfernt das Gestrüpp aus der Mauernische. Klaus verbindet die Schale mit dem Regenbeet. Grüne Lichter breiten sich aus. Der neue Leuchtgarten ist begehbar.';
    });
    if(home.discovery==='done' && state.pos===(repair?6:8))button(repair?'Mit Jorin sprechen':'Leuchtwurzeln betrachten',()=>{
      state.note=repair
        ? 'Jorin trocknet einen Umschlag im Licht. „Briefe für Tote kann ich zustellen. Antworten dauern meistens länger.“'
        : 'Günther stellt sich neben die Schale. Der grüne Schein fällt über seine Hände. Klaus liest sein Schild vor. „Licht braucht auch mal Wasser.“';
    });
  },

  scene() {
    const home = state.tower;
    el('h2','Heimkehr zum Turmhof');
    el('p','W A S D zum Gehen · E zum Untersuchen.',scene,'hint');
    drawMap(this.map());
    el('p',state.note,scene,'story');
    if(home.built){
      this.discovery();
      Brief.towerActions();
      Ernte.towerActions();
    }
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
