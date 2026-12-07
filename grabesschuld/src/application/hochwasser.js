const Hochwasser = {
  quest: 'core.quest.high_water',
  outcomes: {
    provisional: {
      label: 'Vorläufige Warnmarke',
      note: 'Veit stellt am Unterlauf einen gelben Messpfahl auf. „Bis wir Kerbe und Bericht vergleichen, warne ich hier vorsichtshalber.“'
    },
    confirmed: {
      label: 'Bestätigte Hochwassermarke',
      note: 'Veit lässt am Unterlauf eine rote Hochwassermarke anbringen. „Jetzt steht fest, bei welcher Höhe das Wasser auf den Weg tritt. Die Wache sperrt ihn künftig ab dieser Marke.“'
    }
  },

  clues() {
    return {
      tablet: !!state.harvest?.tabletRead,
      letter: state.tower?.letter?.seal === 'opened'
    };
  },

  hint() {
    const {tablet,letter}=this.clues();
    const result=state.sluice.warning;
    if (result) return this.outcomes[result].label+' am Unterlauf';
    return tablet || letter ? 'Sprich mit Veit am Wachsteg über deinen Hochwasserhinweis.' : '';
  },

  map(map) {
    const outcome=this.outcomes[state.sluice.warning];
    if (!outcome) return map;
    return {...map,places:{...map.places,17:['Unterlauf',outcome.label+' · '+map.places[17][1]]}};
  },

  setWarning(result) {
    state.sluice.warning=result;
    state.quests[this.quest]='resolved';
    state.note=this.outcomes[result].note;
  },

  actions() {
    const {tablet,letter}=this.clues();
    const result=state.sluice.warning;
    if (state.pos===17 && result) {
      button(this.outcomes[result].label+' ansehen',()=>{
        state.note=this.outcomes[result].note;
      });
    }
    if (state.pos!==2 || (!tablet && !letter))return;
    if (result==='confirmed') {
      button('Mit Veit über die Hochwassermarke sprechen',()=>{
        state.note='Veit zeigt auf die rote Marke am Unterlauf. „Die zweite Kerbe ist jetzt im Wachbuch. Diesmal mit Ortsangabe.“';
      });
      return;
    }
    if (!result) {
      el('p',tablet && letter
        ? 'Die Pegeltafel nennt die kritische Höhe. Der Brief bestätigt, dass der Bach sie erreicht hat.'
        : tablet
          ? 'Die Pegeltafel nennt die kritische Höhe. Für den jüngsten Wasserstand fehlt dir ein Messbericht.'
          : 'Der Brief nennt die zweite Kerbe. Ohne die alte Pegeltafel weißt du nicht, was diese Höhe für den Weg bedeutet.',scene,'hint');
      button('Veit um eine vorläufige Warnmarke bitten',()=>this.setWarning('provisional')).dataset.choice='true';
    }
    if (tablet && letter) {
      button('Tafel und Brief als Beleg vorlegen',()=>this.setWarning('confirmed')).dataset.choice='true';
    }
  }
};
