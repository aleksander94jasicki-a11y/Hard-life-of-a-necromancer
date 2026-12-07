const Schleuse = {
  content: chapters.find(chapter => chapter.id === 'core.chapter.schleuse'),

  enter() {
    state.yard.exploring = true;
    state.region = 'schleuse';
    state.pos = 0;
    if (!state.sluice) {
      state.sluice = {permission:false, parts:false, repaired:false, route:null};
      state.quests['core.quest.schleuse'] = 'active';
    }
    state.note = state.sluice.route
      ? 'Der Bach fließt wieder. Vom Werkhof aus siehst du das Wasser unter der Dorfmauer verschwinden.'
      : 'Hinter dem Werkhof staut sich der Bach. Der Wachmann ruft vom Steg. Unter dem Gitter am Ufer bewegt sich etwas.';
  },

  map() {
    const map=this.content.map;
    const gate=state.sluice;
    let variant=map;
    if (gate.route==='tunnel') {
      variant={...map,places:{...map.places,14:['Freier Stollen','Das Gitter steht offen. Hier fließt der Bach wieder ab.']}};
    } else if (gate.repaired) {
      variant={
        ...map,
        tiles:map.tiles.slice(0,7)+'.'+map.tiles.slice(8),
        places:{...map.places,7:['Schleusensteg','Der reparierte Steg verbindet Winde und Ufer.']}
      };
    }
    return Hochwasser.map(Ernte.map(Brief.map(variant)));
  },

  goal() {
    const gate=state.sluice;
    if (gate.route) {
      const current=Brief.goal() || 'Abgeschlossen · Wasser unter der Mauer';
      const hint=Hochwasser.hint();
      return hint ? current+' · '+hint : current;
    }
    if (state.fight) return 'Öffne den Durchlass im Wasserstollen.';
    if (gate.repaired) return 'Melde die Reparatur am Wachsteg.';
    if (gate.permission && state.flags[stolen] && !gate.parts) return 'Hole Ersatzbolzen aus der Gerätekiste.';
    if (gate.permission) return 'Setze mit Günther die Winde instand oder erkunde den Wasserstollen.';
    return 'Sprich mit Veit am Wachsteg oder untersuche den Wasserstollen.';
  },

  ledger() {
    const gate = state.sluice;
    const core = state.yard.heart === 'ember' ? 'Glutkern' : 'Mooskern';
    if (gate.route === 'repair') return core + ' · Schleuse offen · Wache gewährt Durchgang'+Brief.ledger();
    if (gate.route === 'tunnel') return core + ' · Wasserstollen frei · Dienstweg gesperrt'+Brief.ledger();
    return core + (state.flags[stolen] ? ' · Steckbrief bei der Wache' : ' · Martas Lieferschein');
  },

  finish(route) {
    state.sluice.route = route;
    state.quests['core.quest.schleuse'] = 'resolved';
    if (route === 'repair') {
      if (state.flags[stolen]) state.reputation['core.faction.gravekeepers'] = -5;
      state.note = 'Das Wasser sinkt. Veit legt ein Brett über den Ablauf und zieht den Riegel am Wachsteg. „Geht durch. Und sagt dem Golem, dass er Werkzeug behalten darf.“';
    } else {
      state.note = 'Klaus hebt das Gitter mit dem Spaten an. Das Wasser zieht durch den Stollen ab. Oben fällt Veits Riegel ins Schloss. „Nächstes Mal fragen“, ruft er.';
    }
  },

  startBattle() {
    state.fight = Rules.battle(Werkhof.encounter(this.content.encounter));
    state.fight.log = 'Hinter dem Gitter schlagen zwei Käfer mit ihren Panzern gegen die Mauer. Günther stemmt die Öffnung auf.';
  },

  battleResult() {
    if (state.fight.result === 'win') {
      el('h2','Der Stollen ist frei');
      button('Gitter öffnen', () => {
        state.fight = null;
        this.finish('tunnel');
      });
    } else {
      el('h2','Der Stollen läuft voll');
      el('p','Günther zieht Klaus ans Ufer. „Der Spaten schwimmt. Klaus weniger.“',scene,'story');
      button('Kampf erneut beginnen', () => this.startBattle());
      button('Ans Ufer zurück', () => {
        state.fight = null;
        state.note = 'Veit winkt vom Wachsteg. An der Winde kannst du noch helfen.';
      });
    }
  },

  speak() {
    const gate = state.sluice;
    if (gate.repaired) {
      this.finish('repair');
      return;
    }
    gate.permission = true;
    state.note = state.flags[stolen]
      ? 'Veit erkennt dich vom Steckbrief. „Hol die Ersatzbolzen aus der Kiste und mach die Winde wieder gangbar. Dann trage ich deine Hilfe ein.“'
      : 'Veit erkennt Martas Stempel. „Sie bürgt für euch. Repariert die Winde, ich habe gestern neue Bolzen eingesetzt.“';
  },

  repair() {
    const gate = state.sluice;
    if (!gate.permission) {
      state.note = 'Die Winde ist arretiert. Veit hat den Schlüssel.';
      return;
    }
    if (state.flags[stolen] && !gate.parts) {
      state.note = 'Zwei Bolzen sind ausgerissen. Die Gerätekiste steht am oberen Ufer.';
      return;
    }
    gate.repaired = true;
    state.note = state.yard.heart === 'ember'
      ? 'Günther wärmt das festsitzende Zahnrad mit seinem Glutkern. Die Winde dreht sich wieder. Ein Steg klappt über den Ablauf.'
      : 'Günther hält das Schütz hoch. Aus seiner Hand wächst zähes Moos um das morsche Lager. Die Winde hält wieder. Ein Steg klappt über den Ablauf.';
  },

  scene() {
    const gate = state.sluice;
    el('h2','Die alte Schleuse');
    el('p','W A S D zum Gehen · E zum Untersuchen.',scene,'hint');
    drawMap(this.map());
    el('p',state.note,scene,'story');
    if (state.pos === 0) button('Zum Werkhof zurück', () => {
      state.region = null;
      state.pos = 0;
      state.yard.exploring = true;
      state.note = 'Hinter euch hört ihr den Bach an der Dorfmauer.';
    });
    if (gate.route) {
      Ernte.sluiceActions();
      Brief.sluiceActions();
      Hochwasser.actions();
      button('Zum Turmhof aufbrechen', () => Turmhof.enter());
      if (state.pos === 2) button('Mit Veit sprechen', () => {
        state.note = gate.route === 'repair'
          ? 'Veit streicht mit dem Finger über das Wachbuch. „Euer Name steht jetzt unter Helfern.“'
          : 'Veit zeigt auf den Stollen. „Da unten kommt ihr durch. Mein Dienstweg bleibt zu.“';
      });
      return;
    }
    if (state.pos === 2) button('Mit Veit sprechen', () => this.speak());
    if (state.pos === 9 && gate.permission && state.flags[stolen] && !gate.parts) {
      button('Ersatzbolzen nehmen', () => {
        gate.parts = true;
        state.note = 'Klaus hält zwei Bolzen in die Luft. „Für Günther waren sie zu klein. Für die Schleuse genau richtig.“';
      });
    }
    if (state.pos === 6 && !gate.repaired) button('Winde untersuchen', () => this.repair());
    if (state.pos === 14 && !gate.repaired) button('In den Wasserstollen steigen', () => this.startBattle());
  }
};
