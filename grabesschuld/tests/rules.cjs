const assert=require('node:assert/strict');
const rules=require('../src/domain/rules.js');
const chapter=require('../content/core/chapter01.json');
const state=rules.fresh(chapter), node=chapter.dialogues[0].nodes[0];
const theft=rules.choices(state,node).find(c=>c.next==='theft');
rules.choose(state,theft);
assert.equal(state.reputation['core.faction.gravekeepers'],-10);
assert(!rules.choices(state,node).includes(theft));
assert(rules.route(chapter.map,0,14));
assert(!rules.route(chapter.map,0,3));
const f=rules.battle(chapter.encounter);
assert(!rules.act(f,'hit',2));
assert(!rules.act(f,'step',2));
assert(rules.act(f,'step',1));
assert(!rules.act(f,'step',2));
assert(rules.act(f,'hit',2));
assert.equal(f.team[0].ap,1);
assert(!rules.act(f,'hit',2));
assert(rules.act(f,'end'));
assert.equal(f.turn,1);
console.log('PASS movement, choices, one-time effects, turn and AP');
const healerFight=rules.battle([
  {name:'Günther',side:'party',hp:16,x:0,range:1,damage:3,heal:4,healRange:3},
  {name:'Klaus',side:'party',hp:13,x:2,range:1,damage:4},
  {name:'Käfer',side:'enemy',hp:9,x:4,range:2,damage:2}
]);
assert(!rules.act(healerFight,'heal',1)); // Full health preserves AP.
assert.equal(healerFight.team[0].ap,4);
healerFight.team[1].hp=11;
assert(rules.act(healerFight,'heal',1));
assert.equal(healerFight.team[1].hp,13); // Healing stops at the original maximum.
assert.equal(healerFight.team[0].ap,2);
assert(!rules.act(healerFight,'heal',2));
healerFight.team[1].hp=0;
assert(!rules.act(healerFight,'heal',1)); // Healing cannot revive a fallen ally.
healerFight.team[1].hp=7;
healerFight.team[1].x=5;
assert(!rules.act(healerFight,'heal',1));
healerFight.team[1].x=2;
assert(rules.act(healerFight,'heal',1));
assert.equal(healerFight.turn,1);
console.log('PASS healing: AP, team, health cap, range and fallen allies');

// A click past the blocked top-row tile must follow the corridor around it.
assert.deepEqual(rules.route(chapter.map,2,4),[2,7,8,9,4]);
assert.equal(rules.route(chapter.map,2,3),null);
