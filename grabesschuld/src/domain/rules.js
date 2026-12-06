const Rules = (() => {
  const fresh = chapter => ({version:1, pos:0, flags:{...chapter.flags}, reputation:{}, quests:{}, node:null, fight:null, won:false, finished:false, note:'Klaus rückt seinen Kiefer zurecht. „Wenn Marta fragt: Ich bin dein Assistent.“'});
  function choices(state,node) {
    return node.choices.filter(c => (c.conditions || []).every(k => state.flags[k.id] === k.value));
  }
  function choose(state,choice) {
    for (const effect of choice.effects || []) {
      if(effect.type==='set_flag') state.flags[effect.id]=effect.value;
      if(effect.type==='add_reputation') state.reputation[effect.id]=(state.reputation[effect.id] || 0)+effect.amount;
      if(effect.type==='set_quest_state') state.quests[effect.id]=effect.value;
    }
    state.node=choice.next || null;
  }
  function route(map,start,end) {
    const queue=[start], previous=new Map([[start,null]]);
    for(let i=0;i<queue.length;i++){
      const position=queue[i];
      if(position===end){
        const path=[];
        for(let tile=end;tile!==null;tile=previous.get(tile))path.push(tile);
        return path.reverse();
      }
      for(const next of [position-1,position+1,position-map.width,position+map.width]){
        if(next<0 || next>=map.tiles.length || previous.has(next) || map.tiles[next]==='#')continue;
        const distance=Math.abs(next%map.width-position%map.width)+Math.abs(Math.floor(next/map.width)-Math.floor(position/map.width));
        if(distance!==1)continue;
        previous.set(next,position);
        queue.push(next);
      }
    }
    return null;
  }
  function battle(spec) {
    return {team:spec.map(unit=>({...unit, maxHp:unit.hp, ap:4})),turn:0,round:1,result:null,log:'Unter den Platten kratzt etwas.'};
  }
  function act(f,action,target,record) {
    if(f.result) return false;
    const u=f.team[f.turn], v=f.team[target], distance=v?Math.abs(u.x-v.x):0;
    if(action==='end'){
      u.ap=0;
    } else if(action==='step'){
      if(u.ap<1 || Math.abs(u.x-target)!==1 || target<0 || target>6 || f.team.some(a=>a.hp>0 && a.x===target)) return false;
      u.x=target; u.ap--; f.log=u.name+' rückt vor.';
    } else if(action==='hit'){
      if(!v || v.hp<=0 || v.side===u.side || distance>u.range || u.ap<2) return false;
      v.hp=Math.max(0,v.hp-u.damage); u.ap-=2; f.log=u.name+' trifft '+v.name+' für '+u.damage+' LP.';
    } else if(action==='heal'){
      if(!u.heal || !v || v.side!==u.side || v.hp<=0 || v.hp>=v.maxHp || distance>u.healRange || u.ap<2) return false;
      const restored=Math.min(u.heal,v.maxHp-v.hp);
      v.hp+=restored; u.ap-=2;
      f.log=u.name+' heilt '+v.name+' um '+restored+' LP.';
    } else return false;
    if(record && action!=='end') record({action,actor:f.turn,target,team:structuredClone(f.team),log:f.log});
    if(!f.team.some(a=>a.side!==u.side && a.hp>0)) f.result=u.side==='party'?'win':'loss';
    if(!u.ap && !f.result){
      do { f.turn=(f.turn+1)%f.team.length; if(!f.turn) f.round++; } while(f.team[f.turn].hp===0);
      f.team[f.turn].ap=4;
    }
    return true;
  }
  function enemies(f,record){
    const lines=[];
    while(!f.result && f.team[f.turn].side==='enemy'){
      const u=f.team[f.turn], prey=f.team.filter(a=>a.side==='party' && a.hp>0).sort((a,b)=>Math.abs(a.x-u.x)-Math.abs(b.x-u.x))[0];
      if(act(f,'hit',f.team.indexOf(prey),record) || act(f,'step',u.x+Math.sign(prey.x-u.x),record)) lines.push(f.log);
      else act(f,'end');
    }
    return lines;
  }
  return {fresh,choices,choose,route,battle,act,enemies};
})();
if(typeof module!=='undefined') module.exports=Rules;
