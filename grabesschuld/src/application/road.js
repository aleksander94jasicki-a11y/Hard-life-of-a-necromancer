const Road = {
  content: chapters.find(chapter=>chapter.id==='core.chapter.road'),
  enter(from) {
    state.region='road';
    state.pos=from==='yard'?18:1;
    state.note=from==='yard'
      ? 'Hinter der Werkhoftür führt die alte Fahrspur zwischen niedrigen Mauern zum Friedhof zurück.'
      : 'Klaus schultert den Spaten. Vom Friedhofstor führt eine alte Fahrspur bis zu Günthers Werkhof.';
  },
  arrive() {
    if(state.pos===0){
      state.region='friedhof';
      state.pos=4;
      state.note=state.flags[stolen]
        ? 'Am Friedhofstor hängt noch dein Steckbrief. Marta erkennt euch sofort.'
        : 'Am Friedhofstor nickt Marta euch zu. Ihr Lieferschein ist noch gültig.';
      return;
    }
    if(state.pos===19){
      if(!state.yard)Werkhof.start();
      delete state.region;
      state.pos=0;
      state.note=state.yard.ticket
        ? 'Emils Lieferschein liegt griffbereit. Der Weg endet an Günthers Hoftor.'
        : 'Am Hoftor hängt dein Steckbrief. Klaus dreht ihn um. Im Schrott liegt noch Kupfer.';
    }
  },
  scene() {
    el('h2','Der alte Friedhofsweg');
    el('p','W A S D zum Gehen · E zum Untersuchen. Die Tore an den Enden führen direkt weiter.',scene,'hint');
    drawMap(this.content.map);
    el('p',state.note,scene,'story');
    if(state.pos===7)button('Den Bildstock ansehen',()=>{
      state.note=state.flags[stolen]
        ? 'Unter der leeren Nische klebt eine frische Abschrift deines Steckbriefs. Klaus liest: „Lebend abzugeben. Das ist aber unhöflich.“'
        : 'Zwischen den Wurzeln liegt ein kleiner Tonbecher. Marta hat „Für Heimkehrer“ eingeritzt. Klaus richtet ihn wieder auf.';
    });
    if(state.pos===13)button('Das Weglicht ansehen',()=>{
      state.note='Ein Eisenkasten schützt die kleine Flamme vor dem feuchten Wind. Im Wachs stecken schwarze Fichtennadeln. Jemand hält diesen Weg noch offen.';
    });
  },
  goal() {
    return 'Folge der Fahrspur zum Werkhof oder gehe zum Friedhofstor zurück.';
  }
};
