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
let playing=false;
const walk=VoxelWorld.walk();
let movementScene;
function update(){
  if(storageOK) try{writeSave(state);}catch{storageOK=false;}
  if(!playing) render();
}
function objective(){
  if(state.region==='road')return Road.goal();
  if(state.region==='turmhof')return Turmhof.goal();
  if(state.region==='schleuse')return Schleuse.goal();
  if(state.yard)return Werkhof.goal(state.yard);
  if(state.finished) return 'Abgeschlossen · Ein Körper mit Vergangenheit';
  if(state.won) return 'Bring Emil zurück zu Marta am Dorftor.';
  if(state.flags[stolen] || state.flags[promised]) return 'Befreie Emil aus dem Beinhaus.';
  return 'Finde Marta am Dorftor. Klaus braucht einen Körper für Günthers Werkbank.';
}
function currentMap(){
  if(state.region==='road')return Road.content.map;
  if(state.region==='friedhof')return map;
  if(state.region==='turmhof')return Turmhof.map();
  if(state.region==='schleuse')return Schleuse.map();
  return state.yard?Werkhof.content.map:map;
}
function arrive(p,repeated=false){
  const map=currentMap();
  const path=Rules.route(map,state.pos,p);
  if(!path)return;
  walk.move(path,map.width,repeated);
  state.pos=p; state.note=map.places[p]?.[1] || 'Feuchter Kies knirscht unter euren Schuhen.';
  if(state.region==='road')Road.arrive();
}
function sprite(parent,key) {
  const node=el('i','',parent,'sprite actor-'+key);
  node.setAttribute('aria-hidden','true');
  VoxelWorld.actor(node,key,state.yard?.heart);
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
  if(state.yard?.heart)portrait(party,'gunther','Günther');
  if (state.fight && !state.fight.result) {
    party.children[state.fight.turn]?.classList.add('current');
  }
}
function explore(){
  el('h2','Am Friedhofstor'); el('p','W A S D zum Gehen · E zum Ansprechen oder Öffnen.',scene,'hint');
  drawMap(map);
  cemeteryActions();
}
function drawMap(map){
  const grid=el('div','',scene,'map');
  [...map.tiles].forEach((tile,i)=>{
    const place=map.places[i]?.[0] || 'Weg';
    const b=tile==='#'?el('span','',grid,'rock'):button('',()=>arrive(i),grid);
    if(tile==='#')return;
    el('span',place,b);
    b.setAttribute('aria-label',place+' · Feld '+(i+1)); b.classList.toggle('landmark', Boolean(map.places[i])); if(i===state.pos){b.classList.add('here');b.setAttribute('aria-current','location');b.setAttribute('aria-description',state.yard?.won?'Nekromant, Knochen-Klaus und Günther':'Nekromant und Knochen-Klaus');}
  });
  VoxelWorld.mount(grid,map,state,walk);
}
function cemeteryActions(){
  el('p',state.note,scene,'story');
  if(state.pos===4){
    if(state.finished)button('Zum Friedhofsweg',()=>Road.enter('cemetery'));
    button('Mit Marta sprechen',()=>{
      if(state.finished){state.note=state.flags[stolen]?'Marta verschränkt die Arme. „Der Steckbrief bleibt hängen.“':'Marta lächelt. „Emil ist zu Hause. Passt auf euch auf.“';return;}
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
function drawLane(team,u,fallen=null,lane=el('div','',scene,'lane')){
  lane.replaceChildren();
  for(let i=0;i<7;i++){
    const a=team.find(unit=>unit.x===i && (unit.hp>0 || unit===fallen));
    const cell=el('span','',lane,a===u?'active':a?.side || '');
    if(a){
      const look={'Nekromant':'necromancer','Knochen-Klaus':'klaus','Kalkbeißer':'beisser','Kluftassel':'assel'};
      sprite(cell,a.sprite || look[a.name]);
      el('small',a.name+' · '+a.hp+' LP',cell);
    }

  }
  return lane;
}
async function replay(frames){
  const lane=scene.querySelector('.lane');
  const log=scene.querySelector('.story');
  scene.inert=true;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  try {
    for(const frame of frames){
      const actor=frame.team[frame.actor],victim=['hit','heal'].includes(frame.action)?frame.team[frame.target]:null;
      drawLane(frame.team,actor,victim?.hp===0?victim:null,lane);
      log.textContent=frame.log;
      if(reduced)continue;
      const source=lane.children[actor.x].querySelector('.sprite');
      if(!victim){
        await source.animate([{opacity:.55},{opacity:1}],{duration:75}).finished;
        continue;
      }
      const target=lane.children[victim.x].querySelector('.sprite');
      const dx=target.getBoundingClientRect().x-source.getBoundingClientRect().x;
      if(frame.action==='heal'){
        source.dataset.motion='heal';
        await target.animate([{filter:'drop-shadow(0 0 0 #83d6a5)'},{filter:'drop-shadow(0 0 10px #83d6a5) brightness(1.6)'},{filter:'none'}],{duration:420}).finished;
        continue;
      }
      if(actor.name==='Nekromant' || actor.attackName==='Glutwurf'){
        source.dataset.motion='cast';
        const spark=el('i','',lane.children[actor.x],'grave-spark'+(actor.attackName==='Glutwurf'?' ember-spark':''));
        await spark.animate([{transform:'translateX(0)'},{transform:'translateX('+dx+'px)'}],{duration:230}).finished;
        spark.remove();
      }else{
        source.dataset.motion='strike';
        const reach=Math.sign(dx)*Math.min(34,Math.abs(dx)*.45);
        await source.animate([{transform:'none'},{transform:'translateX('+reach+'px) rotate('+Math.sign(dx)*14+'deg)'},{transform:'none'}],{duration:230}).finished;
      }
      delete source.dataset.motion;
      target.dataset.motion='hit';
      await target.animate([{filter:'brightness(2)'},{transform:'translateX('+Math.sign(dx)*5+'px)'},{transform:'none'}],{duration:140}).finished;
      delete target.dataset.motion;
      if(victim.hp===0){
        target.dataset.motion='fall';
        await target.animate([{opacity:1},{transform:'translateY(4px)',opacity:.75},{transform:'translateY(8px)',opacity:0}],{duration:420,fill:'forwards'}).finished;
      }
    }
  }finally{scene.inert=false;playing=false;render();}
}
function takeTurn(kind,target){
  if(playing)return;
  const f=state.fight,frames=[],record=frame=>frames.push(frame);
  if(!Rules.act(f,kind,target,record))return;
  const log=Rules.enemies(f,record);
  if(log.length)f.log=log.join(' ');
  if(frames.length){playing=true;void replay(frames);}
}
function combat(){
  if(state.region==='schleuse' && state.fight.result){Schleuse.battleResult();return;}
  const f=state.fight;
  if(f.result){
    el('h2',f.result==='win'?(state.yard?'Die Esse wird still':'Das Beinhaus schweigt'):'Die Laterne erlischt');
    el('p',f.result==='win' && state.yard?'Der letzte Käfer rollt ins Aschebett. Günther hält die Werkbank fest, als könnte sie sich noch einmal bewegen.':f.result==='win'?'Emil zieht die Knie unter dem Schubkarren hervor. „Darf ich jetzt kündigen?“':'Klaus fällt auseinander. Sein Kiefer klappert noch einmal: „Zweiter Versuch?“',scene,'story');
    button(f.result==='win'?(state.yard?'Mit Günther zurück zur Werkbank':'Emil mitnehmen'):'Kampf erneut beginnen',()=>{
      if(f.result==='loss')state.fight=Rules.battle(state.yard?Werkhof.encounter():chapter.encounter);
      else if(state.yard){state.yard.won=true;state.fight=null;state.pos=19;state.quests['core.quest.heart']='resolved';}
      else{state.won=true;state.fight=null;state.note='Emil stützt sich auf Klaus. Gemeinsam könnt ihr zu Marta zurückkehren.';}
    });return;
  }
  const u=f.team[f.turn];
  el('h2',state.region==='schleuse'?'Im Wasserstollen':state.yard?'Unter der Esse':'Im Beinhaus');el('p','Runde '+f.round+' · '+u.name+' am Zug · '+u.ap+' AP');
  drawLane(f.team,u);
  el('p',f.log,scene,'story');el('p','A/D: Schritt für 1 AP · Angriff 2 AP · Reichweite '+u.range+' Felder · Schaden '+u.damage+' LP',scene,'hint');
  function action(label,kind,target){
    const possible=Rules.act(structuredClone(f),kind,target);
    const b=button(label,()=>takeTurn(kind,target));b.disabled=!possible; if(!possible)b.title='Prüfe Reichweite, freie Felder und verbleibende AP.';
  }
  action('← Schritt','step',u.x-1);action('Schritt →','step',u.x+1);
  f.team.forEach((a,i)=>{if(a.side==='enemy' && a.hp>0)action((u.attackName || (u.range>1?'Grabfunke':'Spatenhieb'))+' gegen '+a.name,'hit',i);});
  if(u.heal)f.team.forEach((ally,i)=>{
    if(ally.side==='party' && ally.hp>0)action('Mooshand · '+ally.name+' heilen','heal',i);
  });
  if(u.heal)el('p','Mooshand: bis zu '+u.heal+' LP für 2 AP · Reichweite '+u.healRange+' Felder',scene,'hint');
  action('Zug beenden','end');
}
function render(){
  scene.replaceChildren(); showParty();
  scene.dataset.view=state.fight?'battle':state.node?'dialogue':(state.finished && !state.yard || state.yard?.won && !state.yard.exploring)?'ending':'explore';
  const currentScene=scene.dataset.view+' / '+(state.region || (state.yard?'werkhof':'friedhof'));
  if(movementScene!==currentScene){
    walk.reset();
    movementScene=currentScene;
  }
  if(state.fight)combat();
  else if(state.region==='road')Road.scene();
  else if(state.region==='friedhof')explore();
  else if(state.region==='turmhof')Turmhof.scene();
  else if(state.region==='schleuse')Schleuse.scene();
  else if(state.yard)Werkhof.scene();
  else if(state.finished){portrait(scene,'emil','Emil');el('h2','Ende der Episode');el('p',state.flags[stolen]?'Emil nimmt Marta in den Arm. Sie lässt euch ziehen, doch am Tor hängt dein Steckbrief. Auf Günthers Werkbank liegt ein Körper ohne Totenschein.':'Emil nimmt Marta in den Arm. Sie überlässt euch den Lehrkörper mit seinem unterschriebenen Totenschein. Am Tor grüßt die Friedhofswache.',scene,'story');el('p','Klaus klappt das Reisebuch zu. „Beim nächsten Mal besorgen wir die Schrauben zuerst.“');button('Zu Fuß zum Werkhof',()=>Road.enter('cemetery'));button('Weiter zu Günthers Werkhof',Werkhof.start);}
  else if(state.node)talk();else explore();
  document.querySelector('#objective').textContent=objective();
  document.querySelector('#ledger').textContent=state.region==='road'?(state.flags[stolen]?'Steckbrief am Bildstock · Der Weg bleibt begehbar':'Martas Zeichen am Bildstock · Der Weg nach Hause'):state.region==='turmhof'?Turmhof.ledger():state.region==='schleuse'?Schleuse.ledger():state.yard?Werkhof.ledger():state.flags[stolen]?'Friedhofswache · Ruf −10 · Steckbrief am Tor':state.flags[promised]?'Marta vertraut euch · Emils Name steht im Reisebuch.':'Gefährte · Knochen-Klaus';
  if(state.harvest){
    document.querySelector('#ledger').textContent+=' · '+Ernte.stock();
    if(!state.harvest.lit)document.querySelector('#objective').textContent+=' · Bring eine Wurzel zum Pegelsteg an der Schleuse.';
  }
  document.querySelector('#save').textContent=storageOK?'Fortschritt wird in diesem Browser gespeichert.':'Browser-Speicher nicht verfügbar. Fortschritt gilt für diese Sitzung.';
}
document.addEventListener('keydown',event=>{
  if(playing || event.ctrlKey || event.altKey || event.metaKey || event.target.closest('input,textarea,select,[contenteditable=true],details'))return;
  const key=event.key.toLowerCase(),dirs={w:[0,-1],a:[-1,0],s:[0,1],d:[1,0]};
  if((state.finished && !state.yard && !['road','friedhof'].includes(state.region)) || (state.yard?.won && !state.yard.exploring) || state.node)return;
  const map=currentMap();
  if(state.fight){
    if(!state.fight.result && (key==='a'||key==='d') && !event.repeat){
      event.preventDefault();
      takeTurn('step',state.fight.team[state.fight.turn].x+(key==='a'?-1:1));update();
    }
    return;
  }
  if(key==='e' && !event.repeat){scene.querySelector(':scope > button:not([data-choice])')?.click();return;}
  if(!dirs[key])return;
  event.preventDefault();
  const [dx,dy]=dirs[key],col=state.pos%map.width+dx,row=Math.floor(state.pos/map.width)+dy;
  const to=row*map.width+col;
  if(col<0 || col>=map.width || row<0 || to>=map.tiles.length || map.tiles[to]==='#')return;
  arrive(to,event.repeat);update();
});
document.querySelector('#restart').onclick=()=>{if(!playing && confirm('Gespeicherten Fortschritt durch eine neue Episode ersetzen?')){state=Rules.fresh(chapter);walk.reset();storageOK=true;update();}};
render();
