import assert from 'node:assert/strict';
import test from 'node:test';
import {resolveScheduledEvent, scheduleCandidates} from './collector.mjs';

const host = 'https://www.fencingtimelive.com';
const eventUrl = (id, action = 'competitors') => host + '/events/' + action + '/' + id.repeat(32);
const boys = eventUrl('a');
const second = eventUrl('b');
const scheduleUrl = host + '/tournaments/eventSchedule/' + 'c'.repeat(32) + '#today';
const event = {id:'existing-opava', category:'U11 fiú tőr', tournament_schedule:scheduleUrl};
const links = [
 {url:eventUrl('a','view'),text:'Fleret – Mini žáci'},
 {url:boys,text:'Competitors',context:'U-11 Boys Foil'},
 {url:eventUrl('d'),text:'U11 Girls Foil'},
 {url:eventUrl('e'),text:'U13 Boys Foil'},
 {url:eventUrl('f'),text:'U11 Boys Epee'},
 {url:'https://example.test/events/view/' + 'a'.repeat(32),text:'U11 Boys Foil'}
];

test('finds the correct division and normalizes duplicate links',()=>{
 assert.deepEqual(scheduleCandidates(links,event.category),[boys]);
});

test('accepts U11 mixed foil for the boys listing and confirms the fencer before linking',async()=>{
 const mixed=eventUrl('b');
 const schedule=[...links,{url:mixed,text:'U-11 Mixed Foil'},{url:eventUrl('9'),text:'U-13 Mixed Foil'}];
 assert.deepEqual(scheduleCandidates(schedule,event.category),[boys,mixed]);
 assert.deepEqual(scheduleCandidates(schedule,'U11 vegyes tőr'),[mixed]);
 const saved=[];
 const result=await resolveScheduledEvent(event,async url=>url===scheduleUrl?{links:schedule}:
  {confirmed:url===mixed,title:'U-11 Mixed Foil',rows:['STERMENSZKY Vilmos']},body=>saved.push(body));
 assert.equal(result.event.source_url,mixed);
 assert.equal(saved[0].event_id,event.id);
});

test('binds only the confirmed competition to the original journal entry',async()=>{
 const visited=[], saved=[];
 const result=await resolveScheduledEvent(event,async url=>{
  visited.push(url);
  return url===scheduleUrl?{links}:{confirmed:true,title:'Mini žáci – Fleret',rows:['STERMENSZKY Vilmos']};
 },body=>saved.push(body));
 assert.deepEqual(visited,[scheduleUrl,boys]);
 assert.equal(result.event.source_url,boys);
 assert.equal(saved.length,1);
 assert.equal(saved[0].event_id,event.id);
 assert.equal(saved[0].fencer_confirmed,true);
});

test('retries without writing when the name is absent, login expired or two competitions match',async()=>{
 const noWrite=()=>assert.fail('No source should be written');
 for(const [page,status,extra] of [
  [{confirmed:false},'no_match',[]],
  [{login:true},'login_required',[]],
  [{confirmed:true},'ambiguous',[{url:second,text:'U11 Boys Foil'}]]
 ]){
  const found=await resolveScheduledEvent(event,async url=>url===scheduleUrl?{links:[...links,...extra]}:page,noWrite);
  assert.deepEqual(found,{status});
 }
});

import {readWithSession,LoginRequired} from './collector.mjs';
import {runCycle} from './collector.mjs';
import {collect,PageLoadTimeout} from './collector.mjs';
test('slow optional pool summary retains scores and final rank; login still stops writes',async()=>{
 const origin='https://www.fencingtimelive.com', id='A'.repeat(32);
 const source_url=origin+'/events/competitors/'+id;
 const scores=origin+'/pools/scores/'+id+'/R1', final=origin+'/events/results/'+id;
 const bout={opponent:'Example',my_score:5,their_score:2};
 const base={rows:[],bouts:[],rank:null,confirmed:true};
 const writes=[];
 const run=summary=>collect({id:1,source_url},async url=>{
  if(url===source_url)return {...base,links:[{url:scores},{url:final}]};
  if(url===scores)return {...base,bouts:[bout],links:[{url:scores.replace('/scores/','/results/')}]};
  if(url===final)return {...base,rank:3,field_size:20};
  return summary();
 },async(_,body)=>writes.push(body),()=>{});
 await assert.rejects(run(()=>({login:true})),LoginRequired);
 await assert.rejects(run(()=>{throw Error('offline')}),/offline/);
 assert.equal(writes.length,0);
 assert.equal(await run(()=>{throw new PageLoadTimeout()}),'updated');
 assert.equal(writes[0].rank,3);
 assert.deepEqual(writes[0].bouts,[{...bout,stage:'Csoport 1'}]);
 assert.equal(await run(()=>({...base,pool_results:[{round_id:'R1',overall_rank:4}]})),'complete');
 assert.equal(writes[1].evidence.pool_results[0].overall_rank,4);
});
test('login failure preserves completed events and avoids duplicate warnings', async()=>{
 const item=(id,source_status)=>({id,source_status,source_url:boys});
 const schedule={events:[item(1,'updated'),item(2,'complete'),item(3,'login_required')]};
 const writes=[];
 const result=await runCycle(schedule,assert.fail,async()=>{throw new LoginRequired()},assert.fail,
  async(action,body)=>writes.push([action,body]),assert.fail,assert.fail);
 assert.equal(result,'login_required');
 assert.deepEqual(writes,[['update',{event_id:1,source_url:boys,status:'login_required'}]]);
});
test('one attempt across cycles, rearm only on confirmed access',async()=>{
 let held=false,n=0;const lock={locked:()=>held,lock:()=>held=true,clear:()=>held=false};
 const url='https://www.fencingtimelive.com/events/competitors/'+ 'a'.repeat(32);
 for(let i=0;i<3;i++)await assert.rejects(readWithSession(url,async()=>({login:true}),async()=>{n++;return false},lock),LoginRequired);
 assert.equal(n,1);
 await readWithSession(url,async()=>({url,loaded:true,confirmed:true}),null,lock);
 assert.equal(held,false);
});

import {extractPage,readSeeding} from './collector.mjs';
const seedOrigin='https://www.fencingtimelive.com',pair='A'.repeat(32)+'/'+'B'.repeat(32);
const tableau=seedOrigin+'/tableaus/scores/'+pair, seedUrl=seedOrigin+'/rounds/seeding/'+pair;
const expected={rank:11,size:18,url:seedUrl};
function seedFixture(bad=false){
 const rows=Array.from({length:18},(_,i)=>({cells:[{innerText:String(i+1)},{innerText:i===10?'STERMENSZKY Vilmos':'Other'},{innerText:'6'}]}));
 if(bad)rows.pop();
 return Function('location','document','return ('+extractPage.toString()+')()')(new URL(seedUrl),{
  querySelector:()=>null,body:{innerText:''},querySelectorAll:s=>s==='#seedList tbody tr'?rows:[]});
}
test('uses Seed, not Rank or the last pool position',async()=>{
 const page=seedFixture();
 assert.deepEqual(page.post_pool,expected);
 assert.equal(page.rank,null);
 const links=[{url:seedUrl.slice(0,-32)+'C'.repeat(32)},{url:seedUrl}];
 assert.deepEqual(await readSeeding(tableau,links,async u=>{assert.equal(u,seedUrl);return page}),expected);
 assert.equal(await readSeeding(tableau,links.slice(0,1),assert.fail),null);
 assert.equal(await readSeeding(tableau,links,async()=>({...page,confirmed:false})),null);
 assert.equal(await readSeeding(tableau,links,async()=>({...page,post_pool:{...expected,rank:19}})),null);
 await assert.rejects(readSeeding(tableau,links,async()=>({login:true})),LoginRequired);
});
test('sends a verified seeding separately from final results',async()=>{
 const source_url=seedOrigin+'/events/competitors/'+pair.split('/')[0];
 const base={confirmed:true,rows:[],bouts:[],rank:null,links:[]};
 const writes=[];
 await collect({source_url,id:'test'},async u=>u===source_url?{...base,links:[{url:tableau}]}:u===tableau?{...base,links:[{url:seedUrl}]}:seedFixture(),async(_,b)=>writes.push(b),()=>{});
 assert.deepEqual(writes[0].evidence.post_pool,expected);
 assert.equal(writes[0].rank,null);
});

import {fetchSeedForEvent} from './collector.mjs';
test('companion ignores unrelated tableau and reads exact seed for this event',async()=>{
 const source_url=seedOrigin+'/events/competitors/'+pair.split('/')[0], seen=[];
 const p=await fetchSeedForEvent({source_url},async url=>{
  seen.push(url);
  if(url===source_url)return {links:[{url:tableau.replace('A'.repeat(32),'F'.repeat(32))},{url:tableau}]};
  if(url===tableau)return {confirmed:true,links:[{url:seedUrl}]};
  return seedFixture();
 });
 assert.deepEqual(seen,[source_url,tableau,seedUrl]);
 assert.deepEqual(p,expected);
});
