import test from 'node:test';
import assert from 'node:assert/strict';
import {readWithSession,LoginRequired,runCycle} from './collector.mjs';
const url='https://www.fencingtimelive.com/events/competitors/'+'C'.repeat(32);
const ok={url,loaded:true,confirmed:true},login={login:true};
function state(){
 let pending=false;
 return {locked:()=>pending,lock:()=>{pending=true},clear:()=>{pending=false}};
}
test('retry the exact protected URL once after Google returns',async()=>{
 const lock=state(),calls=[];
 const page=await readWithSession(url,async u=>{calls.push(u);return calls.length===1?login:ok},async()=>true,lock);
 assert.deepEqual(calls,[url,url]);assert.equal(page,ok);assert.equal(lock.locked(),false);
});
test('no sign-in loop, even after a public page, then manual login resumes import',async()=>{
 const lock=state();let count=0;
 const read=p=>readWithSession(url,async()=>p,async()=>{count++;return false},lock);
 await assert.rejects(read(login),LoginRequired);
 await read({url:'https://www.fencingtimelive.com/',loaded:true});
 await assert.rejects(read(login),LoginRequired);assert.equal(count,1);
 assert.equal(await read(ok),ok);
 await assert.rejects(read(login),LoginRequired);assert.equal(count,2);
});
test('an unsuccessful redirect cannot count as a result',async()=>{
 const lock=state();
 await assert.rejects(readWithSession(url,async()=>login,async()=>true,lock),LoginRequired);
 assert.equal(lock.locked(),true);
});
const ev={id:'a',source_url:url,source_status:'updated'};
for(const stage of ['discovery','event','pending']){
 test('login during '+stage+' preserves results and stops this cycle',async()=>{
  const sent=[];const fail=async()=>{throw new LoginRequired()};
  const schedule={events:[ev,{...ev,id:'done',source_status:'complete'}],pending_events:stage==='pending'?[{id:'p',source_url:url,tournament_schedule:url}]:[]};
  const status=await runCycle(schedule,fail,stage==='event'?fail:async()=> 'updated',fail,async(a,b)=>sent.push(b),()=>{},()=>{});
  assert.equal(status,'login_required');assert.deepEqual(sent.map(s=>s.event_id),stage==='pending'?['a','p']:['a']);
  for(const s of sent)assert.deepEqual(s,{event_id:s.event_id,source_url:url,status:'login_required'});
 });
}
test('ordinary failures are not expired sessions',async()=>{
 const sent=[];
 const status=await runCycle({events:[ev]},null,async()=>{throw Error('offline')},async()=>{},async(a,b)=>sent.push(b),()=>{},()=>{});
 assert.equal(status,'error');assert.equal(sent[0].status,'error');
});
