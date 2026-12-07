const Ernte = {
  quest:'core.quest.glow_harvest',

  stock() {
    const harvest=state.harvest;
    return harvest ? 'Leuchtwurzeln · Vorrat '+harvest.roots+(harvest.lit?' · Pegelkammer beleuchtet':'') : '';
  },

  collect() {
    if (!state.harvest)state.harvest={roots:0,collected:false,lit:false};
    if (state.harvest.collected)return;
    const garden=state.tower.route==='tunnel';
    state.harvest.roots=garden?2:1;
    state.harvest.collected=true;
    state.quests[this.quest]='active';
    state.note=garden
      ? 'Klaus schneidet zwei reife Leuchtwurzeln ab und lässt den Stock stehen. „Zwei Stück. Und die Mutter bleibt im Beet.“ Günther zeigt auf eine alte Lampenfassung vom Pegelsteg an der Schleuse.'
      : 'Jorin reicht dir eine einzelne Leuchtwurzel aus seiner Reisetasche. „Für den dunklen Hohlraum beim Pegelsteg. Ich habe nur diese eine.“ Klaus legt sie vorsichtig ins Leinen.';
  },

  towerActions() {
    const home=state.tower;
    if (!home?.built)return;
    if (home.route==='tunnel' && home.discovery==='done' && state.pos===8) {
      button(state.harvest?.collected?'Erntestelle prüfen':'Zwei Leuchtwurzeln ernten',()=>{
        if(state.harvest?.collected)state.note='Die reifen Wurzeln sind geerntet. Neue Triebe brauchen Zeit. Dein Vorrat bleibt unverändert.';
        else this.collect();
      });
    }
    if (home.route==='repair' && state.pos===Brief.courierTile(home)) {
      button(state.harvest?.collected?'Jorin nach Leuchtwurzeln fragen':'Jorins Leuchtwurzel mitnehmen',()=>{
        if(state.harvest?.collected)state.note='Jorin öffnet die leere Dose. „Die eine habe ich dir schon gegeben.“';
        else this.collect();
      });
    }
  },

  map(map) {
    if (!state.tower?.built)return map;
    const places={...map.places,12:['Pegelsteg','Eine leere Lampenfassung hängt über einem dunklen Hohlraum.']};
    if (!state.harvest?.lit)return {...map,places};
    places[11]=['Pegelkammer','Die Leuchtwurzel macht den sicheren Einstieg sichtbar.'];
    return {...map,places,tiles:map.tiles.slice(0,11)+'.'+map.tiles.slice(12)};
  },

  sluiceActions() {
    if (!state.tower?.built)return;
    if (state.pos===12)button(state.harvest?.lit?'Wurzellampe prüfen':'Leuchtwurzel in die Fassung setzen',()=>{
      const harvest=state.harvest;
      if(harvest?.lit){
        state.note='Die eingesetzte Wurzel leuchtet weiter. Eine zweite wird nicht gebraucht.';
      } else if(!harvest || harvest.roots<1) {
        state.note='Die Fassung ist leer. Du brauchst eine Leuchtwurzel aus dem Leuchtgarten oder von Jorin am Turmhof.';
      } else {
        harvest.roots-=1;
        harvest.lit=true;
        state.quests[this.quest]='resolved';
        state.note='Eine Wurzel rastet in der Fassung ein. Grünes Licht zeigt eine trockene Stufe statt des vermuteten Abgrunds. Die Pegelkammer ist jetzt begehbar.';
      }
    });
    if(state.pos===11 && state.harvest?.lit)button('Alte Pegeltafel untersuchen',()=>{
      state.harvest.tabletRead=true;
      state.note='Klaus zeichnet die Skala ab. „Der Bach hat also auch eine Vergangenheit.“ Die alte Tafel vermerkt, dass das Wasser ab der zweiten Kerbe auf den Unterlauf tritt. Die höchste historische Marke liegt deutlich darüber.';
    });
  }
};
