const storageKey='hard-to-be-a-necromancer.grabesschuld.v1';
function readSave(){
  const raw=localStorage.getItem(storageKey);
  if(!raw) return null;
  const s=JSON.parse(raw);
  if(s.version!==1 || !Number.isInteger(s.pos) || !s.flags || !s.quests) throw Error('Unbekannter Spielstand');
  return s;
}
function writeSave(state){localStorage.setItem(storageKey,JSON.stringify(state));}
