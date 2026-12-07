const Werkhof = {
  content: chapters.find(chapter => chapter.id === 'core.chapter.werkhof'),
  start() {
    delete state.region;
    state.yard = {ticket: !state.flags[stolen], coil: false, seal: false, heart: null, won: false};
    state.quests['core.quest.heart'] = 'active';
    state.pos = 0;
    state.note = state.yard.ticket
      ? 'Emil gibt dir Martas Lieferschein. „Eine Spule für Günther. Sie hat sogar das Porto bezahlt.“'
      : 'Am Tor hängt dein Steckbrief. Klaus dreht ihn um. „Von hinten erkennt dich keiner.“ Im Schrott liegt noch Kupfer.';
  },
  goal(y) {
    if (y.won) return 'Abgeschlossen · Günthers erster Herzschlag';
    if (y.heart) return 'Vertreibe mit Günther die Käfer unter der Esse.';
    if (!y.coil) return y.ticket ? 'Hole Martas Spule am Magazin ab.' : 'Suche im Schrottlager nach Kupferdraht.';
    if (!y.seal) return 'Härte den Tonring an der Esse.';
    return 'Setze den Kern an Günthers Werkbank ein.';
  },
  ledger() {
    const y = state.yard;
    const items = ['Kupferspule ' + (y.coil ? '✓' : '–'), 'Tonring ' + (y.seal ? '✓' : '–')];
    if (y.heart) items.push(y.heart === 'ember' ? 'Glutkern · Glutwurf' : 'Mooskern · Mooshand');
    return (y.ticket ? 'Martas Lieferschein · ' : 'Steckbrief · Magazin gesperrt · ') + items.join(' · ');
  },
  encounter(spec = this.content.encounter) {
    const team = structuredClone(spec);
    if (state.yard.heart === 'moss') {
      Object.assign(team[2], {range: 1, damage: 3, heal: 4, healRange: 3, attackName: 'Steinfaust'});
    }
    return team;
  },
  awaken(heart) {
    state.yard.heart = heart;
    state.fight = Rules.battle(this.encounter());
    state.fight.log = 'Günther setzt sich auf. Unter der warmen Esse bricht ein Käfernest auf. „Die gehören nicht zu mir.“';
  },
  scene() {
    const y = state.yard;
    if (y.won && !y.exploring) {
      portrait(scene, 'gunther', 'Günther');
      el('h2', 'Günthers erster Herzschlag');
      el('p', y.heart === 'ember'
        ? 'Oranges Licht läuft durch Günthers Finger. Er hebt den festgerosteten Kessel von der Esse. Darunter wächst ein bleicher Löwenzahn. Günther stellt den Kessel einen Schritt daneben. „Da war jemand zuerst.“'
        : 'Ein grüner Funke kriecht über Günthers Brust. Er legt die Hand auf Emils aufgeschürftes Knie. Der Schmerz lässt nach. „Ich glaube“, sagt Günther, „das war meine Hand.“', scene, 'story');
      el('p', 'Klaus hält ihm die Tür auf. „Und jetzt langsam. Die letzte war tragend.“');
      button('Zur alten Schleuse', () => Schleuse.enter());
      button('Werkhof mit Günther erkunden', () => {
        y.exploring = true;
        state.note = 'Günther stapft neben euch über den Hof. Sein Herz summt im Takt eurer Schritte.';
      });
      return;
    }
    if (y.heart && !y.won) {
      el('h2', 'Günther wartet an der Esse');
      button('Mit Günther zur Esse', () => { state.fight = Rules.battle(this.encounter()); });
      return;
    }
    el('h2', 'Der kalte Werkhof');
    el('p', 'W A S D zum Gehen · E zum Untersuchen.', scene, 'hint');
    drawMap(this.content.map);
    el('p', state.note, scene, 'story');
    if(state.pos===0)button('Zum Friedhofsweg',()=>Road.enter('yard'));
    if (y.won) {
      if (state.pos === 0) button('Zur alten Schleuse', () => Schleuse.enter());
      if (state.pos === 19) button('Mit Günther sprechen', () => {
        state.note = y.heart === 'ember'
          ? 'Günther hält die Hände über die Esse. „Wenn ich selbst warm bin, friert die Suppe dann schneller?“ Klaus holt einen Topf.'
          : 'Günther steckt dem Löwenzahn ein Pflaster an den Stängel. „Vorsichtshalber.“ Klaus nickt ernst.';
      });
      return;
    }
    if (state.pos === 4) button('Magazin öffnen', () => {
      if (!y.ticket) {
        state.note = 'Der Magazinwart schiebt den Riegel vor. „Auf dem Steckbrief sahst du größer aus.“ Hinter der Esse liegt Schrott.';
      } else if (y.coil) {
        state.note = 'Der Magazinwart zeigt auf die Spule in deiner Tasche. „Eine pro Schein. Auch für Leute mit zwei Assistenten.“';
      } else {
        y.coil = true;
        state.note = 'Der Magazinwart stempelt Martas Schein und reicht dir eine gewickelte Kupferspule. Jetzt fehlt der Tonring von der Esse.';
      }
    });
    if (state.pos === 15) button('Schrott durchsuchen', () => {
      if (y.coil) {
        state.note = 'Die Spule ist schon fertig. Klaus legt die rostige Klingel zurück. „Für schlechte Zeiten.“';
        return;
      }
      y.coil = true;
      state.note = 'Klaus wickelt Kupferdraht aus einer kaputten Klingel. Als der letzte Ring abgeht, klingelt es einmal. „Feierabend“, sagt er.';
    });
    if (state.pos === 12) button('Tonring brennen', () => {
      if (!y.coil) state.note = 'Der Ton würde ohne Wicklung reißen. Zuerst braucht ihr Kupfer.';
      else if (y.seal) state.note = 'Der Ring ist fest gebrannt. Klaus pustet. „Jetzt ab zur Werkbank, bevor er antwortet.“';
      else {
        y.seal = true;
        state.note = 'Der Ton schließt sich rot glühend um die Spule. Aus dem Ring kommt ein leises „Au“. An der Werkbank wartet Günther.';
      }
    });
    if (state.pos === 19) {
      if (!y.seal) {
        button('Werkbank untersuchen', () => {
          state.note = 'Günthers Finger trommeln. In seiner Brust ist Platz für eine Spule mit gebranntem Tonring.';
        });
        return;
      }
      el('p', 'Günther öffnet ein Auge. „Was sollen diese Hände zuerst lernen?“');
      el('p', 'Der Glutkern gibt Günther den Fernangriff Glutwurf. Mit dem Mooskern kann er verletzte Verbündete heilen.', scene, 'hint');
      button('Glutkern · Lasten tragen', () => this.awaken('ember')).dataset.choice = 'true';
      button('Mooskern · Wunden schließen', () => this.awaken('moss')).dataset.choice = 'true';
    }
  }
};
