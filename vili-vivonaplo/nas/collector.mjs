import {unlinkSync,writeFileSync,readFileSync,existsSync,mkdirSync} from 'node:fs';
import {setTimeout as sleep} from 'node:timers/promises';
const API=process.env.VILI_API, TOKEN=process.env.VILI_TOKEN;
const TEST=process.argv.includes('--self-test'),STATE=TEST?'/state/discovery-test-status.json':'/state/status.json';
const testEvents=[];let testUpdates=0;
const log=(status,details={})=>{const value={time:new Date().toISOString(),status,...details};writeFileSync(STATE,JSON.stringify(value));console.log(JSON.stringify(value));};
const isFTL=u=>{try{const x=new URL(u);return x.protocol==='https:'&&['www.fencingtimelive.com','fencingtimelive.com'].includes(x.hostname)}catch{return false}};
async function api(action,body){if(TEST){if(action==='schedule')return {events:testEvents};if(action==='discover'&&body.event_id){const e=testEvents.find(e=>e.id===body.event_id);e.source_url=body.source_url;return {ok:true,id:e.id}}if(action==='discover'){const e={...body,id:'test-'+testEvents.length,source_status:'scanning'};testEvents.push(e);return {ok:true,id:e.id}}if(action==='update'){Object.assign(testEvents.find(e=>e.id===body.event_id),body,{source_status:body.status});testUpdates++;return {ok:true}}throw Error('Unknown test action')}
const r=await fetch(API+'?action=collector-'+action,{method:body?'POST':'GET',headers:{'X-Vili-Collector':TOKEN,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('API '+action+' '+r.status+': '+(await r.text()).slice(0,200));return r.json();}
class CDP {
 constructor(ws){this.ws=ws;this.id=0;this.pending=new Map();ws.addEventListener('message',e=>{const m=JSON.parse(e.data),p=this.pending.get(m.id);if(p){clearTimeout(p.timer);this.pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}});ws.addEventListener('close',()=>{for(const p of this.pending.values()){clearTimeout(p.timer);p.reject(Error('Browser disconnected'))}this.pending.clear()});}
 static async connect(url){const ws=new WebSocket(url);await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true})});return new CDP(ws)}
 call(method,params={}){return new Promise((resolve,reject)=>{const id=++this.id,timer=setTimeout(()=>{this.pending.delete(id);reject(Error('Browser timeout: '+method))},30000);this.pending.set(id,{resolve,reject,timer});this.ws.send(JSON.stringify({id,method,params}))})}
 async evaluate(expression){const r=await this.call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error('Page extraction failed');return r.result.value}
 close(){this.ws.close()}
}
// Only visible competition tables are read; no cookies or account credentials are exported.
export function extractPage(){
 if(!['https://www.fencingtimelive.com','https://fencingtimelive.com'].includes(location.origin))return {loaded:false};
 if(/^\/account\/login\/?$/i.test(location.pathname)||document.querySelector('#loginForm,input[type="password"]'))return {login:true,loaded:false};
 const txt=e=>(e?.innerText||'').trim(),norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toUpperCase();
 const me=s=>norm(s)==='STERMENSZKY VILMOS';
 const fullName=e=>[txt(e.querySelector('.tcln')),txt(e.querySelector('.tcfn'))].join(' ').trim();
 const links=Array.from(document.querySelectorAll('a[href]')).map(a=>({url:a.href,text:txt(a),context:txt(a.closest('tr')||a.parentElement)}));
 const tournaments=Array.from(document.querySelectorAll('tr[data-uniqueid]')).map(r=>({id:r.getAttribute('data-uniqueid'),name:txt(r.cells[0]),location:txt(r.cells[1]),dates:txt(r.cells[2])})).filter(r=>/^[A-F0-9]{32}$/i.test(r.id));
 const out={url:location.href,title:document.title,links,tournaments,login:!!document.querySelector('#loginForm')||location.pathname.startsWith('/account/login'),confirmed:false,rank:null,field_size:null,bouts:[],rows:[],loaded:!document.body.innerText.includes('Loading, please wait')};
 out.pool_results=[];
 if(location.pathname.startsWith('/rounds/seeding/')){
  const entries=Array.from(document.querySelectorAll('#seedList tbody tr')).filter(r=>r.cells.length>=2);
  const numbers=entries.map(r=>Number(txt(r.cells[0])));
  const matches=entries.filter(r=>me(txt(r.cells[1])));
  out.loaded &&= entries.length>=2 && numbers.every(n=>Number.isInteger(n)&&n>=1&&n<=entries.length) && new Set(numbers).size===entries.length;
  if(out.loaded&&matches.length===1){
   out.post_pool={rank:Number(txt(matches[0].cells[0])),size:entries.length,url:location.origin+location.pathname};
   out.confirmed=true;
  }
  return out;
 }
 const results=Array.from(document.querySelectorAll('#resultList tbody tr')).filter(r=>r.cells.length>=3);
 for(const r of results){if(me(txt(r.cells[1]))){const rank=txt(r.cells[0]);if(/^\d+T?$/.test(rank)){out.rank=Number(rank.replace(/T$/,''));out.field_size=results.length;out.confirmed=true;out.rows.push(txt(r));}}}
 if(location.pathname.includes('/pools/results/')&&out.rank!==null){out.pool_results.push({round_id:location.pathname.split('/').pop(),overall_rank:out.rank,overall_size:out.field_size});out.rank=null;out.field_size=null;}
 for(const table of document.querySelectorAll('.poolTable')){
  const rows=Array.from(table.querySelectorAll('tr.poolRow')),mine=rows.find(r=>me(txt(r.querySelector('.poolCompName'))));if(!mine)continue;
  out.poolOpponents=rows.filter(r=>r!==mine).map(r=>txt(r.querySelector(".poolCompName"))).filter(Boolean);
  out.confirmed=true;out.rows.push(txt(mine));const myPos=Number(txt(mine.querySelector('.poolPos')));
  const stats=rows.map(r=>{const c=Array.from(r.cells).slice(-5).map(txt);return {r,v:Number(c[0]),ratio:Number(c[1]),ts:Number(c[2]),tr:Number(c[3]),ind:Number(c[4])}}),mineStats=stats.find(s=>s.r===mine);
  const better=(a,b)=>a.ratio>b.ratio||(a.ratio===b.ratio&&(a.ind>b.ind||(a.ind===b.ind&&a.ts>b.ts)));
  if(stats.every(s=>[s.v,s.ratio,s.ts,s.tr,s.ind].every(Number.isFinite))){const rank=1+stats.filter(s=>better(s,mineStats)).length;out.pool_results.push({round_id:location.pathname.split('/').pop(),opponents:out.poolOpponents,pool_rank:rank,pool_size:rows.length,wins:mineStats.v,touches_scored:mineStats.ts,touches_received:mineStats.tr,provisional:stats.reduce((n,s)=>n+s.v,0)<rows.length*(rows.length-1)/2});}
  for(const opponent of rows){if(opponent===mine)continue;const theirPos=Number(txt(opponent.querySelector('.poolPos'))),my=txt(mine.cells[theirPos+1]),their=txt(opponent.cells[myPos+1]);
   if(!/^[VD]?\d+$/.test(my)||!/^[VD]?\d+$/.test(their))continue;
   out.bouts.push({stage:'Csoport',opponent:txt(opponent.querySelector('.poolCompName')),my_score:Number(my.replace(/^[VD]/,'')),their_score:Number(their.replace(/^[VD]/,''))});
  }
 }
 for(const table of document.querySelectorAll('.elimTableau')){
  const rows=Array.from(table.rows),headers=Array.from(rows[0]?.cells||[]).map(txt);
  for(let col=0;col<headers.length-1;col++){
   const contestants=rows.map(r=>r.cells[col]).filter(c=>c?.querySelector('.tcln'));
   const winners=rows.map(r=>r.cells[col+1]).filter(c=>c?.querySelector('.tcln'));
   const scores=rows.map(r=>r.cells[col+1]?.querySelector('.tsco')).filter(Boolean);
   for(let i=0;i+1<contestants.length;i+=2){const a=fullName(contestants[i]),b=fullName(contestants[i+1]);if(!me(a)&&!me(b))continue;out.confirmed=true;
    const winner=fullName(winners[i/2]||document.createElement('td')),score=txt(scores[i/2]),match=score.match(/^(\d+)\s*-\s*(\d+)/);
    out.rows.push(headers[col]+' | '+a+' | '+b+' | '+winner+' | '+score);
    if(!match||(![norm(a),norm(b)].includes(norm(winner)))||a.includes('BYE')||b.includes('BYE'))continue;
    const won=me(winner);out.bouts.push({stage:headers[col],opponent:me(a)?b:a,my_score:Number(match[won?1:2]),their_score:Number(match[won?2:1])});
   }
  }
 }
 for(const r of document.querySelectorAll('tr')){if(Array.from(r.cells).some(c=>me(txt(c)))){out.confirmed=true;if(out.rows.length<60)out.rows.push(txt(r));}}
 if(location.pathname==='/')out.loaded &&= tournaments.length>0||document.body.innerText.includes('No matching records found');
 if(location.pathname.includes('/pools/scores/'))out.loaded &&= !!document.querySelector('.poolTable');
 if(location.pathname.includes('/tableaus/scores/'))out.loaded &&= !!document.querySelector('.elimTableau');
 if(location.pathname.includes('/events/results/'))out.loaded &&= results.length>0||document.body.innerText.includes('No matching records found');
 out.header=(document.querySelector('header')||document.querySelector('nav'))?.textContent?.trim()||'';
 return out;
}
const extraction='('+extractPage.toString()+')()';
let client=null,targetId=null;
async function browser(){
 if(client)return client;
 const list=await (await fetch('http://127.0.0.1:9222/json/list',{signal:AbortSignal.timeout(5000)})).json();
 // Leave the user's login tab untouched. A separate tab shares the persistent FTL session.
 let savedId=targetId;
 const targetFile=TEST?'/state/test-target-id':'/state/target-id';
 if(!savedId&&existsSync(targetFile))savedId=readFileSync(targetFile,'utf8');
 let target=list.find(t=>t.type==='page'&&t.id===savedId);
 if(!target){target=await(await fetch('http://127.0.0.1:9222/json/new?about:blank',{method:'PUT'})).json();}
 targetId=target.id;writeFileSync(targetFile,targetId);client=await CDP.connect(target.webSocketDebuggerUrl);await client.call('Page.enable');return client;
}
// Runs only on the dedicated collector tab. No credentials or cookies are read.
export function beginGoogleSession(){
 if(location.origin!=='https://www.fencingtimelive.com'||!/^\/account\/login\/?$/i.test(location.pathname))return false;
 const visible=e=>e.getClientRects().length&&!e.disabled;
 if(document.querySelector('iframe[src*="captcha"],.g-recaptcha,.h-captcha,[role="alert"]:not(:empty)'))return false;
 const buttons=[...document.querySelectorAll('button,a[href],input[type="submit"],[role="button"]')].filter(e=>{
  if(!visible(e))return false;
  const desc=[e.innerText,e.title,e.getAttribute('aria-label'),e.getAttribute('value'),e.className,e.id,e.querySelector('img')?.alt,e.querySelector('img')?.getAttribute('src'),e.querySelector('[class*="google"]')?.className].join(' ');
  if(!/\bgoogle\b/i.test(desc)||/register|sign up/i.test(desc))return false;
  const endpoint=e.href||e.getAttribute('formaction')||e.form?.action;
  if(endpoint&&new URL(endpoint,location.href).origin!==location.origin)return false;
  return !e.form?.querySelector('input[type="password"]')||e.type==='button';
 });
 if(buttons.length!==1)return false;
 const remember=[...document.querySelectorAll('input[type="checkbox"]')].filter(e=>/remember/i.test(e.name+' '+e.id+' '+e.labels?.[0]?.innerText));
 if(remember.length===1&&!remember[0].checked&&!remember[0].disabled)remember[0].click();
 buttons[0].click();
 return true;
}
export class LoginRequired extends Error {
 constructor(){super('FTL login required')}
}
const lockFile='/state/google-attempt';
const sessionLock={
 locked:()=>TEST||process.env.FTL_GOOGLE_RECONNECT==='0'||existsSync(lockFile),
 lock:()=>writeFileSync(lockFile,'pending',{flag:'wx'}),
 clear:()=>{if(!TEST&&existsSync(lockFile))unlinkSync(lockFile)}
};
export async function readWithSession(url,read,renew,lock=sessionLock){
 let page=await read(url);
 if(page.login&&!lock.locked()){
  lock.lock();
  if(await renew())page=await read(url);
 }
 if(page.login)throw new LoginRequired();
 // Only a protected page confirms access. The home page may be public.
 if(page.loaded&&isFTL(page.url)&&/^\/(events|pools|tableaus|tournaments)\//i.test(new URL(page.url).pathname)
    &&(page.confirmed||page.links?.some(l=>isFTL(l.url)&&/\/(events|pools|tableaus)\//i.test(new URL(l.url).pathname)))){
  lock.clear();
 }
 return page;
}
async function reconnect(){
 const c=await browser();
 try{
  if(!await c.evaluate('('+beginGoogleSession.toString()+')()'))return false;
  // Wait for the provider to return. Never select an account or approve consent/2FA.
  for(let n=0;n<30;n++){
   await sleep(500);
   const returned=await c.evaluate("location.origin==='https://www.fencingtimelive.com' && !/^[/]account[/]/i.test(location.pathname) && document.readyState==='complete'").catch(()=>false);
   if(returned)return true;
  }
 }catch{}
 return false;
}
async function visit(url){return readWithSession(url,readPage,reconnect)}
export class PageLoadTimeout extends Error {}
async function readPage(url){
 if(!isFTL(url))throw Error('Unapproved source host');const c=await browser();await c.call('Page.navigate',{url});
 const samePage=u=>typeof u==='string'&&u.split('#')[0]===url.split('#')[0];
 let last;for(let n=0;n<80;n++){await sleep(500);try{last=await c.evaluate(extraction);if(last.login){if(n>=2)return last;continue;}if(!samePage(last.url))continue;if(last.loaded&&(last.confirmed||last.links.length>10||last.tournaments.length>0)&&n>=5)return last;}catch{}}
 if(samePage(last?.url)&&last.loaded)return last;throw new PageLoadTimeout('Competition page did not finish loading: '+url);
}
const eventPath=/^\/events\/(?:view|competitors)\/[a-f0-9]{32}\/?$/i;
export function scheduleCandidates(links,category){
 const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const expected=normalize(category);
 const mixed=/\b(mixed|vegyes|smiseni|mix)\b/.test(expected);
 const matchesCategory=label=>{
  if(!/\bu[ -]?11\b/.test(expected)||!/\btor\b/.test(expected)||(!mixed&&!/\bfiu\b/.test(expected)))return true;
  if(!/\b(foil|fleret|fleuret|tor|florett)\b/.test(label))return false;
  const u11=/\bu[ -]?11\b/.test(label);
  const mixedDivision=u11&&/\b(mixed|vegyes|smiseni|mix)\b/.test(label);
  if(mixed)return mixedDivision;
  if(mixedDivision)return true;
  return !/\b(girls?|women|female|lany|no[ik]?|zacky|zakyne|divky|minizacky)\b/.test(label)&&
   (/\bmini[ -]?zaci\b/.test(label)||(u11&&/\b(boys?|men|male|fiu|ferfi|chlapci|zaci)\b/.test(label)));
 };
 const urls=new Set();
 for(const link of links){
  if(!isFTL(link.url))continue;
  const url=new URL(link.url);
  if(!eventPath.test(url.pathname))continue;
  if(!matchesCategory(normalize(link.text))&&!matchesCategory(normalize(link.context)))continue;
  url.pathname=url.pathname.replace('/events/view/','/events/competitors/').replace(/\/$/,'');
  url.search='';url.hash='';
  urls.add(url.href);
 }
 return [...urls];
}
export async function resolveScheduledEvent(event,loadPage,saveSource){
 const schedule=await loadPage(event.tournament_schedule);
 if(schedule.login)return {status:'login_required'};
 const matches=[];
 for(const url of scheduleCandidates(schedule.links,event.category)){
  const page=await loadPage(url);
  if(page.login)return {status:'login_required'};
  if(page.confirmed)matches.push({url,page});
 }
 if(matches.length!==1)return {status:matches.length?'ambiguous':'no_match'};
 const {url,page}=matches[0];
 await saveSource({event_id:event.id,tournament_schedule:event.tournament_schedule,
  source_url:url,fencer_confirmed:true,evidence:{title:page.title,rows:page.rows}});
 return {status:'linked',event:{...event,source_url:url}};
}
export async function readSeeding(tableau,links,load=visit){
 if(!isFTL(tableau))return null;
 const match=new URL(tableau).pathname.match(/^\/tableaus\/scores\/([a-f0-9]{32})\/([a-f0-9]{32})\/?$/i);
 if(!match)return null;
 const expected='/rounds/seeding/'+match[1]+'/'+match[2];
 const valid=u=>isFTL(u)&&new URL(u).pathname.toLowerCase()===expected.toLowerCase();
 const link=links?.find(l=>valid(l.url));
 if(!link)return null;
 const seed=await load(link.url);
 if(seed.login)throw new LoginRequired();
 const p=seed.post_pool;
 if(!seed.confirmed||!seed.loaded||!valid(p?.url)||!Number.isInteger(p.rank)||!Number.isInteger(p.size)||p.size<2||p.rank<1||p.rank>p.size)return null;
 return p;
}
export async function collect(event,load=visit,send=api,report=log){
 let missingSummary=false,postPool=null;
 const first=await load(event.source_url);if(first.login)throw new LoginRequired();
 const eventId=new URL(event.source_url).pathname.split('/').find(x=>/^[A-F0-9]{32}$/i.test(x));
 const urls=[...new Set(first.links.map(l=>l.url).filter(u=>isFTL(u)&&u.includes(eventId)&&/\/(events\/results|pools\/scores|tableaus\/scores)\//.test(u)))];
 let confirmed=first.confirmed,rank=null,field_size=null,bouts=[],evidence=[...(first.rows||[])],pool=0;const poolResults=new Map();
 for(const url of urls){const page=url===event.source_url?first:await load(url);if(page.login)throw new LoginRequired();confirmed ||= page.confirmed;evidence.push(...page.rows);if(page.rank!==null){rank=page.rank;field_size=page.field_size}
  if(!postPool&&url.includes('/tableaus/scores/')&&page.confirmed){
   try{postPool=await readSeeding(url,page.links,load)}
   catch(error){if(error instanceof LoginRequired)throw error;report('seeding_unavailable',{id:event.id})}
  }
  const round=url.includes('/pools/scores/')?++pool:0;bouts.push(...page.bouts.map(b=>({...b,stage:round?'Csoport '+round:b.stage})));
  if(round&&page.poolOpponents?.length)poolResults.set(url.split("/").pop(),{round_id:url.split("/").pop(),round,opponents:page.poolOpponents});
  for(const p of page.pool_results||[])poolResults.set(p.round_id,{...poolResults.get(p.round_id),...p,...(round?{round}: {})});
  if(round){
   const resultUrl=page.links.find(l=>isFTL(l.url)&&l.url.includes('/pools/results/')&&l.url.endsWith('/'+url.split('/').pop()))?.url;
   if(resultUrl)try{
    const result=await load(resultUrl);
    if(result.login)throw new LoginRequired();
    evidence.push(...result.rows);
    for(const p of result.pool_results||[])poolResults.set(p.round_id,{...poolResults.get(p.round_id),...p});
   }catch(error){
    if(!(error instanceof PageLoadTimeout))throw error;
    missingSummary=true;
    report('pool_summary_timeout',{id:event.id,round});
   }
  }
  await sleep(800);
 }
 if(!confirmed){await send('update',{event_id:event.id,source_url:event.source_url,status:'no_results'});return 'no_results'}
 const unique=[...new Map(bouts.map(b=>[JSON.stringify(b),b])).values()];
 const body={event_id:event.id,source_url:event.source_url,status:rank!==null?'complete':'updated',fencer_confirmed:true,evidence:{title:first.title,rows:[...new Set(evidence)].slice(0,60),pool_results:[...poolResults.values()]},rank,field_size};
 if(postPool)body.evidence.post_pool=postPool;
 if(unique.length){body.bouts=unique;body.wins=unique.filter(b=>b.my_score>b.their_score).length;body.losses=unique.filter(b=>b.my_score<b.their_score).length;}
 if(missingSummary)body.status='updated';
 await send('update',body);report('imported',{event:event.name,rank,bouts:unique.length});return body.status;
}
let lastDiscovery=0,discoveryState=null;
async function discover(){
 if(!discoveryState){
 if(TEST&&Date.now()-lastDiscovery<600000)return;
 const home=await visit('https://www.fencingtimelive.com/');if(home.login)throw new LoginRequired();
 const c=await browser(),countries=(process.env.DISCOVERY_COUNTRIES||'HUN,SVK,CZE').split(',');let candidates=[];
 for(const filter of ['Last 10 days','Next 7 days']){
  const clicked=await c.evaluate(`(()=>{const a=Array.from(document.querySelectorAll('a')).find(a=>a.textContent.trim()===${JSON.stringify(filter)});if(!a)return false;a.click();return true})()`);if(!clicked)throw Error('Tournament filter missing: '+filter);
  let page;for(let n=0;n<60;n++){await sleep(500);page=await c.evaluate(extraction);if(page.login)throw new LoginRequired();if(n>=9&&page.loaded)break;}
  if(!page.loaded)throw Error('Tournament list did not finish loading');
  if(TEST)log('discovery_filter',{filter,rows:page.tournaments.length,sample:page.tournaments.slice(0,2)});candidates.push(...page.tournaments);
 }
 const tournaments=[...new Map(candidates.filter(t=>countries.some(country=>t.location.endsWith(country))).map(t=>[t.id,t])).values()].sort((a,b)=>Number(/Šamorín|Samorin|Somorja/i.test(b.location))-Number(/Šamorín|Samorin|Somorja/i.test(a.location)));
 discoveryState={tournaments,events:[],total:tournaments.length,countries};
 }
 const deadline=Date.now()+15000;
 while(Date.now()<deadline){
 if(!discoveryState.events.length){
 const tournament=discoveryState.tournaments.shift();
 if(!tournament){log('discovery_complete',{tournaments:discoveryState.total,countries:discoveryState.countries});discoveryState=null;lastDiscovery=Date.now();return}
  const known=await api('schedule');
 if(known.pending_events?.some(e=>new URL(e.tournament_schedule).pathname.split('/').filter(Boolean).at(-1)?.toLowerCase()===tournament.id.toLowerCase()))continue;
 const dateParts=tournament.dates.match(/[A-Za-z]+ \d{1,2}, \d{4}/g)||[];
  if(dateParts.length&&new Date(dateParts.at(-1)+' 23:59:59 UTC').getTime()<Date.now()-3*86400000)continue;
  const schedule=await visit('https://www.fencingtimelive.com/tournaments/eventSchedule/'+tournament.id);
  discoveryState.events=[...new Set(schedule.links.filter(l=>/\/events\/(view|competitors)\//.test(l.url)).map(l=>l.url.replace('/events/view/','/events/competitors/')))].slice(0,30).map(url=>({url,tournament}));
  continue;
 }
 const {url,tournament}=discoveryState.events.shift();
 const scheduleNow=await api('schedule');const id=url.split('/').pop();if(scheduleNow.events.some(e=>e.source_url.includes(id)))continue;
 const page=await visit(url);if(!page.confirmed)continue;
   const dateText=page.header.match(/(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),\s+([A-Za-z]+ \d{1,2}, \d{4})/);if(!dateText)continue;
   const dt=new Date(dateText[1]+' 12:00:00 UTC');if(!Number.isFinite(dt.getTime()))continue;
   const date=dt.toISOString().slice(0,10),age=(Date.now()-dt.getTime())/86400000;if(age>3||age< -21)continue;
   await api('discover',{name:page.title.slice(0,160),tournament_name:tournament.name.slice(0,100),date,city:tournament.location,source_url:url,fencer_confirmed:true,evidence:{title:page.title,rows:page.rows}});log('discovered',{name:page.title});
 }
}
const completedChecks=new Map();
export async function runCycle(schedule,load,importEvent,search,send,report,reset){
 let errors=0;
 const events=[...schedule.events];
 try{
  for(const pending of schedule.pending_events||[]){
   try{
    const resolved=await resolveScheduledEvent(pending,load,body=>send('discover',body));
    if(resolved.status==='login_required')throw new LoginRequired();
    report('scheduled_'+resolved.status,{event:pending.name});
    if(resolved.event)events.push(resolved.event);
    else if(pending.source_status==='login_required'&&isFTL(pending.source_url))
      await send('update',{event_id:pending.id,source_url:pending.source_url,status:'scanning'});
   }catch(err){
    if(err instanceof LoginRequired)throw err;
    errors++;reset();report('scheduled_error',{event:pending.name,message:err.message});
   }
  }
  for(const e of events){
   if(e.source_status==='complete'&&Date.now()-(completedChecks.get(e.id)||0)<3600000)continue;
   try{
    const status=await importEvent(e);
    if(status==='login_required')throw new LoginRequired();
    if(status==='complete')completedChecks.set(e.id,Date.now());
   }catch(err){
    if(err instanceof LoginRequired)throw err;
    errors++;reset();
    if(e.source_status!=='complete')await send('update',{event_id:e.id,source_url:e.source_url,status:'error',message:err.message}).catch(()=>{});
    report('event_error',{message:err.message});
   }
  }
  await search();
  return errors?'error':'waiting';
 }catch(err){
  if(!(err instanceof LoginRequired))throw err;
  discoveryState=null;lastDiscovery=0;
  // The profile is shared. Stop immediately and do not replace finished results.
  const seen=new Set();
  for(const e of [...events,...(schedule.pending_events||[])]){
   if(seen.has(e.id)||!isFTL(e.source_url)||['complete','login_required'].includes(e.source_status))continue;
   seen.add(e.id);
   await send('update',{event_id:e.id,source_url:e.source_url,status:'login_required'}).catch(()=>report('status_update_failed',{id:e.id}));
  }
  return 'login_required';
 }
}
const minute=60000;
const clock=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Bratislava',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function localTime(ms){
 const p=Object.fromEntries(clock.formatToParts(ms).map(x=>[x.type,x.value]));
 return {date:p.year+'-'+p.month+'-'+p.day,hour:Number(p.hour),minute:Number(p.minute)};
}
export function sleepUntilMorning(ms){
 const {hour}=localTime(ms);
 if(hour>=6&&hour<22)return 0;
 // Advance in UTC minutes so both clock changes wake up at local 06:00.
 let wake=ms-ms%minute+minute;
 while(localTime(wake).hour!==6)wake+=minute;
 return wake-ms;
}
export function planCycle(schedule,ms,lastSlot,lastChecks=new Map()){
 const {date,hour}=localTime(ms);
 const tomorrow=new Date(Date.parse(date+'T12:00Z')+86400000).toISOString().slice(0,10);
 const slot=date+(hour>=18?'-pm':'-am');
 const routine=slot!==lastSlot;
 let mode='idle';
 const active=new Set();
 const due=e=>{
  active.add(e.id);
  if(e.source_status==='complete')return routine;
  if(e.source_status==='login_required'&&e.date!==date&&ms-(lastChecks.get(e.id)??0)>=10*minute)return true;
  if(e.date===date){mode='live';return true}
  if(e.date===tomorrow){
   const start=String(e.start_hint||'').match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
   // No reliable start time: cover the whole preceding day.
   let near=true;
   if(start){
    const boundary=localTime(ms+86400000);
    near=boundary.date>tomorrow||(boundary.date===tomorrow&&boundary.hour*60+boundary.minute>=Number(start[1])*60+Number(start[2]));
   }
   if(near){
    if(mode!=='live')mode='pre';
    return ms-(lastChecks.get(e.id)??0)>=10*minute;
   }
  }
  return routine;
 };
 const events=schedule.events.filter(due),pending_events=(schedule.pending_events||[]).filter(due);
 for(const id of lastChecks.keys())if(!active.has(id))lastChecks.delete(id);
 return {events,pending_events,mode,slot,routine};
}
async function park(){
 if(!client)return;
 try{await client.call('Page.navigate',{url:'about:blank'})}catch{}
 client.close();client=null;
}
const slotFile='/state/last-discovery-slot';
async function main(){
 if(!API||!TOKEN)throw Error('Missing collector configuration');
 mkdirSync('/state',{recursive:true});log('starting',{version:'nas_eco_v1_seeding_v2'});
 let lastSlot=existsSync(slotFile)?readFileSync(slotFile,'utf8').trim():'';
 const lastChecks=new Map();
 let retryAt=0,previousMode='',checkedSlot=lastSlot;
 while(true){
  const started=Date.now(),night=sleepUntilMorning(started);
  if(night){
   discoveryState=null;
   await park();
   log('sleeping',{next_check_seconds:Math.ceil(night/1000)});
   await sleep(Math.max(1000,started+night-Date.now()));
   previousMode='sleeping';continue;
  }
  let interval=10*minute;
  try{
   const schedule=await api('schedule');
   const plan=planCycle(schedule,started,checkedSlot,lastChecks);
   const live=plan.mode==='live';
   if(live)interval=minute;
   // Sweep unrelated tournaments only twice daily. Continue a sweep in bounded slices.
   const searchDue=plan.slot!==lastSlot&&started>=retryAt;
   const targets=[...plan.events,...plan.pending_events];
   const reset=()=>{client?.close();client=null};
   let status='waiting';
   if(targets.length||searchDue){
    status=await runCycle(plan,visit,collect,searchDue?discover:async()=>{},api,log,reset);
    checkedSlot=plan.slot;
    for(const e of targets)lastChecks.set(e.id,started);
    if(searchDue&&status!=='login_required'&&!discoveryState&&lastDiscovery>=started){
     lastSlot=plan.slot;
     writeFileSync(slotFile,lastSlot);
    }
    if(status==='login_required')retryAt=started+10*minute;
   }
   if(discoveryState)interval=minute;
   if(!live&&!discoveryState)await park();
   if(previousMode!==plan.mode||targets.length||searchDue)
    log(status,{mode:plan.mode,events:targets.length,next_check_seconds:interval/1000});
   previousMode=plan.mode;
  }catch(err){
   log('error',{message:err.message});client?.close();client=null;
   discoveryState=null;retryAt=started+10*minute;
  }
  const now=Date.now();
  if(sleepUntilMorning(now))continue;
  const time=localTime(now);
  const boundary=now-now%minute+((time.hour<18?18:22)*60-time.hour*60-time.minute)*minute;
  await sleep(Math.max(1000,Math.min(started+interval,boundary)-now));
 }
}
async function selfTest(){mkdirSync('/state',{recursive:true});log('test_started',{initial_events:0});try{for(let i=0;i<150;i++){await discover();if(!discoveryState&&lastDiscovery)break;}if(discoveryState)throw Error('Discovery test did not finish');for(const e of testEvents)await collect(e);writeFileSync('/state/discovery-test.json',JSON.stringify({finished_at:new Date().toISOString(),initial_events:0,production_writes:0,updates:testUpdates,events:testEvents},null,2));log('test_complete',{events:testEvents.length,updates:testUpdates});}finally{if(client){await client.call('Page.close').catch(()=>{});client.close()}}}
// Optional companion for NAS installations still running the embedded legacy collector.
// Uses a separate tab and a server key limited to missing seedings.
export async function fetchSeedForEvent(event,load=visit){
 const first=await load(event.source_url);
 if(first.login)throw new LoginRequired();
 const id=new URL(event.source_url).pathname.split('/').find(x=>/^[a-f0-9]{32}$/i.test(x));
 if(!id)return null;
 for(const {url} of first.links||[]){
  if(!isFTL(url)||!new URL(url).pathname.toLowerCase().startsWith('/tableaus/scores/'+id.toLowerCase()+'/'))continue;
  const page=await load(url);
  if(page.login)throw new LoginRequired();
  if(!page.confirmed)continue;
  const p=await readSeeding(url,page.links,load);
  if(p)return p;
 }
 return null;
}
async function seedingLoop(){
 if(!API||!TOKEN)throw Error('Missing configuration');
 mkdirSync('/state',{recursive:true});
 log('seeding_v1');
 while(true){
  const night=sleepUntilMorning(Date.now());
  if(night){await sleep(night);continue}
  let minutes=10;
  try{
   const schedule=await api('seeding');
   if(schedule.events.length)minutes=3;
   for(const event of schedule.events){
    const p=await fetchSeedForEvent(event);
    if(!p)continue;
    await api('seeding',{event_id:event.id,source_url:event.source_url,post_pool:p});
    log('seed_verified',{rank:p.rank,size:p.size});
   }
  }catch(error){minutes=10;log(error instanceof LoginRequired?'login_required':'seeding_retry',{message:String(error.message).slice(0,120)})}
  finally{
   if(client){await client.call('Page.close').catch(()=>{});client.close();client=null;targetId=null;}
  }
  await sleep(minutes*minute);
 }
}
if(process.env.VILI_SEED_ONLY==='1')seedingLoop().catch(e=>{console.error(e.message);process.exit(1)});else if(TEST)selfTest().catch(e=>{log('test_error',{message:e.message});process.exit(1)});else if(process.env.VILI_RUN==='1')main().catch(e=>{console.error(e.message);process.exit(1)});


