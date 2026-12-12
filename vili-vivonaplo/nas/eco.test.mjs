import test from 'node:test';
import assert from 'node:assert/strict';
import {sleepUntilMorning,planCycle} from './collector.mjs';
const ms=Date.parse, day='2026-12-12', morning=day+'-am';
const race={id:'race',date:day},pre={id:'pre',date:'2026-12-13',start_hint:'2026-12-13 10:00 CET'};
const done={...race,id:'done',source_status:'complete'};
const at=time=>ms(day+'T'+time+':00+01:00');
test('night, precise wake-up and DST transitions',()=>{
 assert.equal(sleepUntilMorning(at('21:59')),0);
 assert.equal(sleepUntilMorning(at('22:00')),8*3600000);
 assert.equal(sleepUntilMorning(at('06:00')),0);
 assert.equal(sleepUntilMorning(ms('2026-03-28T22:00:00+01:00')),7*3600000);
 assert.equal(sleepUntilMorning(ms('2026-10-24T22:00:00+02:00')),9*3600000);
});
test('idle activity occurs in two slots, no second sweep after restart',()=>{
 const schedule={events:[done,{id:'far',date:'2026-12-19'}]};
 const first=planCycle(schedule,at('06:00'),'');
 assert.equal(first.events.length,2);
 assert.equal(planCycle(schedule,at('17:59'),first.slot).events.length,0);
 const last=planCycle(schedule,at('18:00'),first.slot);
 assert.equal(last.events.length,2);
 assert.equal(planCycle(schedule,at('21:59'),last.slot).routine,false);
});
test('24 hour threshold, pending and unknown start times',()=>{
 const schedule={events:[],pending_events:[pre]};
 assert.equal(planCycle(schedule,at('09:59'),morning).pending_events.length,0);
 assert.equal(planCycle(schedule,at('10:00'),morning).mode,'pre');
 assert.equal(planCycle({events:[{...pre,start_hint:null}]},at('06:01'),morning).events.length,1);
});
test('live polling does not multiply tomorrow’s checks or reimport finished events',()=>{
 const schedule={events:[done,race,pre]},checks=new Map([['pre',at('10:00')]]);
 const now=planCycle(schedule,at('10:09'),morning,checks);
 assert.equal(now.mode,'live');assert.deepEqual(now.events,[race]);
 assert.deepEqual(planCycle(schedule,at('10:10'),morning,checks).events,[race,pre]);
});
test('no events and only completed events return to idle',()=>{
 for(const events of [[],[done]])assert.equal(planCycle({events},at('10:01'),morning).mode,'idle');
});
