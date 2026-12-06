const Brief = {
  quest: 'core.quest.first_letter',

  courierTile(home) {
    if (!home?.built) return null;
    if (home.route === 'repair') return home.discovery === 'done' ? 6 : 0;
    return 4;
  },

  goal() {
    const letter=state.tower?.letter;
    if (!letter) return null;
    if (letter.delivered) return 'Abgeschlossen · Jorins erste Zustellung';
    if (letter.seal) return 'Bring Jorins Brief zu Veit am Wachsteg der Schleuse.';
    return 'Entscheide bei Jorin, ob du den Brief versiegelt lässt oder liest.';
  },

  ledger() {
    const letter=state.tower?.letter;
    if (!letter?.delivered) return '';
    return letter.seal==='sealed' ? ' · Wachpfad geöffnet' : ' · Geöffneter Brief · Veits Vertrauen gesunken';
  },

  towerActions() {
    const home=state.tower;
    if (state.pos!==this.courierTile(home)) return;
    const letter=home.letter;
    if (!letter) {
      button('Jorins Zustellung annehmen',()=>{
        home.letter={seal:null,delivered:false};
        state.quests[this.quest]='active';
        state.note=home.route==='repair'
          ? 'Jorin holt einen versiegelten Umschlag aus der Tasche. „Für Veit am Wachsteg. Nach der Reparatur möchte er wissen, wie hoch der Bach im Nebel stand.“'
          : 'Jorin winkt euch am Seitendurchlass heran. „Euer Stollen hat mir den Rückweg freigemacht. Für Veit habe ich einen Bericht über den Wasserstand. Könnt ihr ihn zustellen?“';
      });
      return;
    }
    if (!letter.seal) {
      button('Siegel unversehrt lassen',()=>this.choose('sealed')).dataset.choice='true';
      button('Siegel brechen und Bericht lesen',()=>this.choose('opened')).dataset.choice='true';
    } else if (!letter.delivered) {
      button('Zur Schleuse mit dem Brief',()=>Schleuse.enter()).dataset.choice='true';
    }
  },

  choose(seal) {
    state.tower.letter.seal=seal;
    state.note=seal==='sealed'
      ? 'Du steckst den Umschlag unversehrt ein. Jorin zeigt auf den Rückweg. „Veit wartet am Wachsteg.“'
      : 'Das Wachs bricht. Im Bericht steht, dass der Hochwasserstand bis zur zweiten Kerbe am Pegelstein reichte. Das Siegel ist sichtbar beschädigt.';
  },

  sluiceActions() {
    const letter=state.tower?.letter;
    if (!letter?.seal) return;
    if (state.pos===2) {
      button(letter.delivered?'Mit Veit über den Brief sprechen':'Veit den Brief übergeben',()=>{
        if (!letter.delivered) {
          letter.delivered=true;
          state.quests[this.quest]='resolved';
          const faction='core.faction.gravekeepers';
          state.reputation[faction]=(state.reputation[faction]||0)+(letter.seal==='sealed'?2:-2);
        }
        state.note=letter.seal==='sealed'
          ? 'Veit prüft das Siegel, liest den Bericht und schiebt den Riegel am Wachpfad zurück. „Den kurzen Weg zur Gerätekiste dürft ihr ab jetzt nehmen.“'
          : 'Veit streicht über das gebrochene Wachs. „Der Bericht hilft mir trotzdem. Den Wachpfad halte ich geschlossen. Was im Umschlag steht, bleibt beim nächsten Mal beim Empfänger.“';
      });
    }
    if (state.pos===17 && letter.seal==='opened')button('Die zweite Kerbe suchen',()=>{
      state.note='Unter dem Schlamm findest du die zweite Kerbe. Der Bericht stimmt. Klaus ritzt die Höhe am Ufer in seinen Wanderstock.';
    });
  },

  map(map) {
    const letter=state.tower?.letter;
    if (letter?.delivered && letter.seal==='sealed'){
      return {...map,tiles:map.tiles.slice(0,4)+'.'+map.tiles.slice(5),
        places:{...map.places,4:['Wachpfad','Der kurze Weg am Ufer führt zur Gerätekiste.']}};
    }
    return map;
  }
};
