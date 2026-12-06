'use strict';
const chapter=chapters[0], map=chapter.map, dialogue=chapter.dialogues[0];
const stolen='core.flag.body_stolen', promised='core.flag.body_promised';
const scene=document.querySelector('#scene');
let state=Rules.fresh(chapter), storageOK=true;
try{state=readSave() || state;}catch{storageOK=false;}
function el(tag,text,parent=scene,cls=''){
  const node=document.createElement(tag); node.textContent=text; node.className=cls; parent.append(node); return node;
}
function button(label,fn,parent=scene){const b=el('button',label,parent); b.onclick=()=>{fn(); update();}; return b;}
function update(){
  if(storageOK) try{writeSave(state);}catch{storageOK=false;}
  render();
}
function objective(){
  if(state.finished) return 'Abgeschlossen · Ein Körper mit Vergangenheit';
  if(state.won) return 'Bring Emil zurück zu Marta am Dorftor.';
  if(state.flags[stolen] || state.flags[promised]) return 'Befreie Emil aus dem Beinhaus.';
  return 'Finde Marta am Dorftor. Klaus braucht einen Körper für Günthers Werkbank.';
}
function arrive(p){
  if(!Rules.route(map,state.pos,p)) return;
  state.pos=p; state.note=map.places[p]?.[1] || 'Feuchter Kies knirscht unter euren Schuhen.';
}
function sprite(parent,key) {
  const node=el('i','',parent,'sprite actor-'+key);
  node.setAttribute('aria-hidden','true');
  return node;
}
function portrait(parent, key, name) {
  const figure = el('figure', '', parent, 'portrait ' + key);
  sprite(figure,key); el('figcaption', name, figure);
}
function showParty() {
  const party = document.querySelector('#party');
  party.replaceChildren();
  portrait(party, 'necromancer', 'Nekromant');
  portrait(party, 'klaus', 'Knochen-Klaus');
  if (state.fight && !state.fight.result) {
    party.children[state.fight.turn]?.classList.add('current');
  }
}
function explore(){
  el('h2','Am Friedhofstor'); el('p','Wähle ein Feld zum Gehen. Orte lassen sich vor Ort untersuchen.',scene,'hint');
  const grid=el('div','',scene,'map');
  [...map.tiles].forEach((tile,i)=>{
    const place=map.places[i]?.[0] || 'Weg';
    const b=tile==='#'?el('span','',grid,'rock'):button('',()=>arrive(i),grid);
    const ground=el('canvas','',b,'ground');
    ground.setAttribute('aria-hidden','true');
    PixelTiles.paint(ground,map,i);
    if(tile==='#')return;
    if(i===4)sprite(b,'marta');
    if(i===state.pos){sprite(b,'klaus');sprite(b,'necromancer');}
    el('span',place,b);
    b.setAttribute('aria-label',place+' · Feld '+(i+1)); b.classList.toggle('landmark', Boolean(map.places[i])); if(i===state.pos){b.classList.add('here');b.setAttribute('aria-current','location');}
  });
  el('p',state.note,scene,'story');
  if(state.pos===4){
    button('Mit Marta sprechen',()=>{
      if(state.won){
        state.finished=true;state.quests['core.quest.body']='resolved';
      }else if(state.flags[promised]) state.note='Marta drückt dir eine Laterne in die Hand. „Emil fürchtet das Dunkel. Sag ihm, ich warte.“';
      else state.node=state.flags[stolen]?'remember':dialogue.entry;
    });
  }
  if(state.pos===14){
    button('Beinhaus öffnen',()=>{
      if(state.won) state.note='Die leeren Panzer liegen still. Emil wartet auf den Heimweg.';
      else if(state.flags[promised] || state.flags[stolen]) state.fight=Rules.battle(chapter.encounter);
      else state.note='Das Tor ist verriegelt. Marta am Dorftor trägt den Schlüssel.';
    });
  }
}
function talk(){
  const node=dialogue.nodes.find(n=>n.id===state.node);
  portrait(scene, 'marta', 'Marta'); el('h2','Marta, die Totengräberin');el('p',node.text,scene,'story');
  const group=el('div','',scene,'choices');
  for(const c of Rules.choices(state,node)) button(c.text,()=>{
    Rules.choose(state,c);
    if(!state.node)state.note=state.flags[stolen]?'Marta hängt einen Steckbrief ans Tor. Am gestohlenen Gürtel klimpert der Schlüssel zum Beinhaus. Drinnen ruft Emil um Hilfe.':state.flags[promised]?'Marta schließt das Beinhaus auf. „Bring Emil heil zurück.“':'Marta bleibt bei ihrem Schubkarren.';
  },group);
}
function combat(){
  const f=state.fight;
  if(f.result){
    el('h2',f.result==='win'?'Das Beinhaus schweigt':'Die Laterne erlischt');
    el('p',f.result==='win'?'Emil zieht die Knie unter dem Schubkarren hervor. „Darf ich jetzt kündigen?“':'Klaus fällt auseinander. Sein Kiefer klappert noch einmal: „Zweiter Versuch?“',scene,'story');
    button(f.result==='win'?'Emil mitnehmen':'Kampf erneut beginnen',()=>{
      if(f.result==='loss')state.fight=Rules.battle(chapter.encounter);
      else{state.won=true;state.fight=null;state.note='Emil stützt sich auf Klaus. Gemeinsam könnt ihr zu Marta zurückkehren.';}
    });return;
  }
  const u=f.team[f.turn];
  el('h2','Im Beinhaus');el('p','Runde '+f.round+' · '+u.name+' am Zug · '+u.ap+' AP');
  const lane=el('div','',scene,'lane');
  for(let i=0;i<7;i++){
    const a=f.team.find(unit=>unit.x===i && unit.hp>0);
    const cell=el('span','',lane,a===u?'active':a?.side || '');
    if(a){
      const look={'Nekromant':'necromancer','Knochen-Klaus':'klaus','Kalkbeißer':'beisser','Kluftassel':'assel'};
      sprite(cell,look[a.name]);
      el('small',a.name+' · '+a.hp+' LP',cell);
    }

  }
  el('p',f.log,scene,'story');el('p','Schritt 1 AP · Angriff 2 AP · Reichweite '+u.range+' Felder · Schaden '+u.damage+' LP',scene,'hint');
  function action(label,kind,target){
    const possible=Rules.act(structuredClone(f),kind,target);
    const b=button(label,()=>{if(Rules.act(f,kind,target)){const log=Rules.enemies(f);if(log.length)f.log=log.join(' ');}});b.disabled=!possible; if(!possible)b.title='Prüfe Reichweite, freie Felder und verbleibende AP.';
  }
  action('← Schritt','step',u.x-1);action('Schritt →','step',u.x+1);
  f.team.forEach((a,i)=>{if(a.side==='enemy' && a.hp>0)action((u.range>1?'Grabfunke':'Spatenhieb')+' gegen '+a.name,'hit',i);});
  action('Zug beenden','end');
}
function render(){
  scene.replaceChildren(); showParty();
  scene.dataset.view=state.finished?'ending':state.fight?'battle':state.node?'dialogue':'explore';
  if(state.finished){portrait(scene,'emil','Emil');el('h2','Ende der Episode');el('p',state.flags[stolen]?'Emil nimmt Marta in den Arm. Sie lässt euch ziehen, doch am Tor hängt dein Steckbrief. Auf Günthers Werkbank liegt ein Körper ohne Totenschein.':'Emil nimmt Marta in den Arm. Sie überlässt euch den Lehrkörper mit seinem unterschriebenen Totenschein. Am Tor grüßt die Friedhofswache.',scene,'story');el('p','Klaus klappt das Reisebuch zu. „Beim nächsten Mal besorgen wir die Schrauben zuerst.“');}
  else if(state.fight)combat();else if(state.node)talk();else explore();
  document.querySelector('#objective').textContent=objective();
  document.querySelector('#ledger').textContent=state.flags[stolen]?'Friedhofswache · Ruf −10 · Steckbrief am Tor':state.flags[promised]?'Marta vertraut euch · Emils Name steht im Reisebuch.':'Gefährte · Knochen-Klaus';
  document.querySelector('#save').textContent=storageOK?'Fortschritt wird in diesem Browser gespeichert.':'Browser-Speicher nicht verfügbar. Fortschritt gilt für diese Sitzung.';
}
document.querySelector('#restart').onclick=()=>{if(confirm('Gespeicherten Fortschritt durch eine neue Episode ersetzen?')){state=Rules.fresh(chapter);storageOK=true;update();}};
render();
