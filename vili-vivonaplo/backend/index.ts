import {createClient} from "npm:@supabase/supabase-js@2.95.0";
const sb=createClient(Deno.env.get("SUPABASE_URL")||"",JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}").default||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||"",{auth:{persistSession:false,autoRefreshToken:false}});
const PAGE="<!doctype html><html lang=\"hu\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><meta name=\"robots\" content=\"noindex,nofollow,noarchive\"><title>Vili vívónaplója</title><style>\n*{box-sizing:border-box}body{margin:0;background:#f5f7fa;color:#173048;font:15px/1.5 -apple-system,BlinkMacSystemFont,\"Segoe UI\",Arial,sans-serif}button,input,textarea,select{font:inherit}button{border:0;border-radius:9px;background:#245980;color:white;padding:11px 15px;font-weight:600;cursor:pointer}button.secondary{background:#e8eef4;color:#23425c}button.red{background:#ffeced;color:#9f3040}button:disabled{opacity:.5}a{color:#155b91}.shell{max-width:1060px;padding:0 18px;margin:auto}header{background:#102940;color:white;padding:17px 0}.head{display:flex;align-items:center;gap:12px}.logo{height:43px;width:43px;background:#e9bd73;border-radius:12px;color:#19364d;display:grid;place-items:center;font:900 26px Georgia}.brand{font-weight:800;font-size:20px}.brand small{display:block;color:#bbcfdf;letter-spacing:.12em;font-size:10px;font-weight:500}.spacer{flex:1}.hero{background:linear-gradient(120deg,#15324b,#2f5f80);padding:47px 0;color:white}.hero h1{font:700 clamp(34px,5vw,51px)/1.1 Georgia,serif;margin:9px 0}.hero h1 em{color:#f1c981;font-weight:400}.hero p{color:#c9dce9;max-width:510px}.eyebrow{font-size:11px;letter-spacing:.2em;font-weight:800;color:#edc786}.main{padding-top:24px;padding-bottom:60px}.card{background:white;border:1px solid #dde5ed;border-radius:15px;box-shadow:0 4px 25px #1232;padding:21px}.login{max-width:450px;margin:15px auto;padding:30px}.login h2{font-size:26px;margin:0 0 6px}.muted{color:#657a8b;font-size:13px}.field{display:grid;gap:5px;font-weight:600;font-size:13px;margin:10px 0}.field input,.field textarea,.field select{border:1px solid #cddae5;border-radius:9px;padding:10px 11px;background:#fcfdff;max-width:100%;min-width:0}.field textarea{min-height:82px}.field.full{grid-column:1/-1}.metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.metric{background:white;border:1px solid #e1e8ef;border-radius:14px;padding:16px}.metric strong{font-size:28px;display:block;margin:4px 0}.tabs{display:flex;gap:8px;flex-wrap:wrap;margin:24px 0}.tabs button{background:white;border:1px solid #dce5ee;color:#244963}.tabs button.active{background:#1a496b;color:white}.topline{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.topline h2{margin:0}.list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px;margin-top:18px}.event h3{font-size:21px;line-height:1.2;margin:9px 0}.tag{border-radius:50px;background:#fff0d5;color:#95621e;display:inline-block;padding:4px 10px;font-size:12px;font-weight:700}.meta{font-size:13px;color:#657b8d}.chips{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}.chips span{background:#eef4f8;border-radius:7px;padding:4px 7px;font-size:12px}.actions{display:flex;gap:8px;flex-wrap:wrap;border-top:1px solid #e5ecf1;padding-top:13px;margin-top:16px}.actions button{font-size:13px;padding:8px 11px}.gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:15px}.pic{position:relative;background:white;border-radius:12px;overflow:hidden;border:1px solid #e5ebef}.pic img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover}.pic p{margin:8px;font-size:12px}.pic button{position:absolute;right:8px;top:8px;padding:5px;font-size:11px}.overlay{position:fixed;inset:0;background:#091d2ccc;display:grid;place-items:center;padding:14px;z-index:5}.dialog{max-height:94vh;overflow:auto;width:min(700px,100%)}.dialog header{background:transparent;color:#173048;padding:0;display:flex;align-items:center}.dialog header h2{margin:0}.formgrid{display:grid;grid-template-columns:1fr 1fr;gap:7px 14px}.bar{background:#e6eef3;height:11px;border-radius:10px;overflow:hidden}.bar i{display:block;background:#dfac57;height:100%}.chartrow{display:grid;grid-template-columns:145px 1fr 60px;gap:10px;align-items:center;margin:9px 0}.toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#112e47;color:white;padding:13px 17px;border-radius:10px;z-index:20}.hidden,[hidden]{display:none!important}.footer{text-align:center;color:#71869a;font-size:12px;border-top:1px solid #dce5ed;padding:24px}.danger{color:#a52b3e}.split{display:flex;justify-content:space-between;gap:9px;align-items:center}@media(max-width:700px){.metrics{grid-template-columns:repeat(2,1fr)}.list,.formgrid{grid-template-columns:1fr}.field.full{grid-column:1}.gallery{grid-template-columns:repeat(2,1fr)}.chartrow{grid-template-columns:85px 1fr 60px}.brand{font-size:17px}.login{padding:21px}.hero{padding:35px 0}}\n</style></head><body><header><div class=\"shell head\"><div class=\"logo\">V</div><div class=\"brand\">Vili vívónaplója<small>CSALÁDI VÍVÓARCHÍVUM</small></div><div class=\"spacer\"></div><span id=\"role\" style=\"font-size:12px\"></span><button id=\"logout\" class=\"secondary\" hidden>Kilépés</button></div></header>\n<div class=\"hero\"><div class=\"shell\"><div class=\"eyebrow\">🤺 VERSENYEK · EREDMÉNYEK · EMLÉKEK</div><h1>Minden asszó<br><em>egy új történet.</em></h1><p>Vili vívóversenyei, eredményei és a legszebb pillanatok – egy helyen, a család számára.</p></div></div>\n<div class=\"shell main\">\n<section id=\"loginBox\" class=\"card login\"><div style=\"font-size:35px\">🔐</div><h2>Családi belépés</h2><p class=\"muted\">A szülő szerkeszthet, a nagyszülők saját jelszavukkal megnézhetik az eredményeket és a fotókat.</p><form id=\"loginForm\"><label class=\"field\">Hozzáférés<select id=\"loginRole\"><option value=\"family\">Család / nagyszülők</option><option value=\"admin\">Szülő – szerkesztés</option></select></label><label class=\"field\">Jelszó<input id=\"loginPass\" type=\"password\" required autocomplete=\"current-password\"></label><p class=\"danger\" id=\"loginError\" hidden></p><button style=\"width:100%;margin-top:10px\" type=\"submit\">Belépés</button></form></section>\n<div id=\"workspace\" hidden><div class=\"metrics\"><div class=\"metric\"><span class=\"muted\">Versenyek</span><strong id=\"metricEvents\">0</strong></div><div class=\"metric\"><span class=\"muted\">Legjobb helyezés</span><strong id=\"metricRank\">—</strong></div><div class=\"metric\"><span class=\"muted\">Győzelmek</span><strong id=\"metricWins\">—</strong></div><div class=\"metric\"><span class=\"muted\">Fényképek</span><strong id=\"metricPhotos\">0</strong></div></div><nav class=\"tabs\"><button class=\"active\" data-tab=\"events\">🏆 Versenyek</button><button data-tab=\"photos\">📸 Fotók</button><button data-tab=\"progress\">📈 Fejlődés</button><button id=\"settingsTab\" data-tab=\"settings\" hidden>⚙️ Beállítások</button></nav><div class=\"topline\"><div><h2 id=\"viewTitle\">Versenyek</h2><div id=\"viewSubtitle\" class=\"muted\">A legutóbbi eredmények elöl</div></div><button id=\"newEvent\" hidden>+ Új verseny</button></div><div id=\"content\"></div></div></div><div class=\"footer\">Vili vívónaplója · Privát családi archívum · Fencing Time Live eredménylinkek</div>\n<div class=\"overlay\" id=\"editModal\" hidden><div class=\"dialog card\"><header><h2 id=\"modalTitle\">Új verseny</h2><div class=\"spacer\"></div><button type=\"button\" class=\"secondary\" data-close=\"editModal\">✕</button></header><form id=\"editForm\"><input type=\"hidden\" id=\"eventId\"><div class=\"formgrid\"><label class=\"field full\">Verseny neve*<input id=\"eventName\" maxlength=\"160\" required></label><label class=\"field\">Dátum*<input id=\"eventDate\" type=\"date\" required></label><label class=\"field\">Helyszín<input id=\"eventCity\"></label><label class=\"field\">Korosztály / fegyvernem<input id=\"eventCategory\"></label><label class=\"field\">Helyezés<input id=\"eventRank\" type=\"number\" min=\"1\"></label><label class=\"field\">Indulók száma<input id=\"eventField\" type=\"number\" min=\"1\"></label><label class=\"field\">Győzelmek<input id=\"eventWins\" type=\"number\" min=\"0\"></label><label class=\"field\">Vereségek<input id=\"eventLosses\" type=\"number\" min=\"0\"></label><label class=\"field full\">Hivatalos eredménylink<input id=\"eventSource\" type=\"url\"></label><label class=\"field full\">Élmények, megjegyzések<textarea id=\"eventNotes\"></textarea></label><label class=\"field full\">Asszók: szakasz | ellenfél | Vili pontja | ellenfél pontja, soronként<textarea id=\"eventBouts\" placeholder=\"Csoport | Nagy Bence | 5 | 3\"></textarea></label></div><div class=\"actions\"><button id=\"deleteEvent\" class=\"red\" type=\"button\" hidden>Verseny törlése</button><div class=\"spacer\"></div><button class=\"secondary\" data-close=\"editModal\" type=\"button\">Mégse</button><button type=\"submit\">Mentés</button></div></form></div></div>\n<div class=\"overlay\" id=\"photoModal\" hidden><div class=\"dialog card\" style=\"max-width:480px\"><div class=\"split\"><h2>Fotók feltöltése</h2><button class=\"secondary\" data-close=\"photoModal\">✕</button></div><p id=\"photoEvent\" class=\"muted\"></p><input type=\"file\" id=\"photoInput\" accept=\"image/*\" multiple><p class=\"muted\">A fotókat feltöltés előtt automatikusan kisebb méretre alakítjuk.</p><div id=\"uploadProgress\" class=\"muted\"></div><button id=\"uploadBtn\">Fotók feltöltése</button></div></div><div class=\"toast\" id=\"toast\" hidden></div>\n<script>\n(()=>{'use strict';const $=id=>document.getElementById(id),ROOT='https://dcmmpkjfgjaqdzhzmzuh.supabase.co/functions/v1/vili-vivonaplo';let role='',events=[],tab='events',photoEventId='';\nconst esc=s=>String(s??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]||'&#39;'));const date=d=>d?new Date(d+'T12:00:00').toLocaleDateString('hu-HU',{year:'numeric',month:'long',day:'numeric'}):'';const value=id=>$(id).value.trim(),number=id=>value(id)===''?null:Number(value(id));\nfunction notify(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('toast').hidden=true,3500)}\nasync function api(action,method='GET',body){let r=await fetch(ROOT+'?action='+encodeURIComponent(action),{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(sessionStorage.getItem('vili_token')?{'Authorization':'Bearer '+sessionStorage.getItem('vili_token')}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store',credentials:'omit'}),j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'Hiba: '+r.status);return j}\nfunction showRole(next){role=next;$('loginBox').hidden=!!next;$('workspace').hidden=!next;$('logout').hidden=!next;$('role').textContent=next==='admin'?'Szerkesztő':next==='family'?'Család':'';$('newEvent').hidden=next!=='admin';$('settingsTab').hidden=next!=='admin';if(next)reload()}\nasync function reload(){try{events=(await api('events')).events;render()}catch(e){notify(e.message)}}\nfunction eventCard(e){let tags=['🏅 '+(e.rank?e.rank+'. hely':'Helyezés nincs rögzítve')];if(e.field_size)tags.push(e.field_size+' induló');if(e.wins!=null)tags.push(e.wins+' győzelem');tags.push('📷 '+(e.photos||[]).length);let link=e.source_url&&String(e.source_url).startsWith('https://')?'<a href=\"'+esc(e.source_url)+'\" target=\"_blank\" rel=\"noopener noreferrer\">Hivatalos eredmények ↗</a>':'';return '<article class=\"card event\"><div class=\"split\"><span class=\"tag\">'+esc(e.category||'Tőrvívás')+'</span><span class=\"meta\">'+esc(date(e.date))+'</span></div><h3>'+esc(e.name)+'</h3><p class=\"meta\">📍 '+esc(e.city||'Helyszín nincs megadva')+'</p><div class=\"chips\">'+tags.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>'+(e.notes?'<p class=\"muted\">'+esc(e.notes).slice(0,400)+'</p>':'')+(Array.isArray(e.bouts)&&e.bouts.length?'<details><summary>Asszók ('+e.bouts.length+')</summary>'+e.bouts.map(b=>'<p class=\"meta\">'+esc(b.stage)+' · '+esc(b.opponent)+' · '+esc(b.my_score??'?')+':'+esc(b.their_score??'?')+'</p>').join('')+'</details>':'')+'<div class=\"actions\">'+link+(role==='admin'?'<button class=\"secondary\" data-edit=\"'+esc(e.id)+'\">Szerkesztés</button><button class=\"secondary\" data-photo=\"'+esc(e.id)+'\">+ Fotók</button>':'')+'</div></article>'}\nfunction render(){document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));$('metricEvents').textContent=events.length;let ranks=events.filter(e=>e.rank!=null&&e.rank>0);$('metricRank').textContent=ranks.length?Math.min(...ranks.map(e=>e.rank))+'.':'—';let wins=events.filter(e=>e.wins!=null);$('metricWins').textContent=wins.length?wins.reduce((s,e)=>s+e.wins,0):'—';$('metricPhotos').textContent=events.reduce((s,e)=>s+(e.photos||[]).length,0);$('viewTitle').textContent=({events:'Versenynapló',photos:'Fotóalbum',progress:'Fejlődés',settings:'Beállítások'})[tab];$('viewSubtitle').textContent=({events:'A legújabb versenyektől visszafelé.',photos:'Emlékek versenyenként.',progress:'Rögzített helyezések.',settings:'Jelszavak kezelése.'})[tab];$('newEvent').hidden=role!=='admin'||tab!=='events';let c=$('content');if(tab==='events')c.innerHTML=events.length?'<div class=\"list\">'+events.map(eventCard).join('')+'</div>':'<p class=\"card\">Még nincs verseny rögzítve.</p>';\nif(tab==='photos'){let p=events.flatMap(e=>(e.photos||[]).map(x=>({...x,name:e.name,date:e.date})));c.innerHTML=p.length?'<div class=\"gallery\">'+p.map(x=>'<div class=\"pic\"><img loading=\"lazy\" src=\"'+esc(x.signedUrl||'')+'\" alt=\"Versenyfotó\"><p>'+esc(x.name)+' · '+esc(date(x.date))+'</p>'+(role==='admin'?'<button class=\"red\" data-delphoto=\"'+esc(x.id)+'\">Törlés</button>':'')+'</div>').join('')+'</div>':'<p class=\"card\">Még nincs feltöltött fénykép.</p>'}\nif(tab==='progress')c.innerHTML='<div class=\"card\" style=\"margin-top:16px\">'+(ranks.length?ranks.slice().reverse().map(x=>'<div class=\"chartrow\"><span class=\"muted\">'+esc(x.date)+'</span><span class=\"bar\"><i style=\"width:'+Math.max(5,100-Math.min(x.rank,50)*2)+'%\"></i></span><b>'+esc(x.rank)+'. hely</b></div>').join(''):'Még nincs ellenőrzött helyezés az archívumban.')+'</div>';\nif(tab==='settings')c.innerHTML=role==='admin'?'<div class=\"card\" style=\"margin-top:16px\"><h3>Jelszó módosítása</h3><p class=\"muted\">A család csak olvashat, szülői jelszóval lehet szerkeszteni. Jelszócsere után az adott felhasználók kijelentkeztetésre kerülnek.</p><form id=\"passwordForm\"><label class=\"field\">Melyik jelszó?<select id=\"passRole\"><option value=\"family\">Nagyszülők / család</option><option value=\"admin\">Szülő</option></select></label><label class=\"field\">Új jelszó (legalább 10 karakter)<input id=\"passNew\" type=\"password\" minlength=\"10\" required autocomplete=\"new-password\"></label><button>Módosítás</button></form></div>':'';\ndocument.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openEdit(b.dataset.edit));document.querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>openPhotos(b.dataset.photo));document.querySelectorAll('[data-delphoto]').forEach(b=>b.onclick=()=>deletePhoto(b.dataset.delphoto));if($('passwordForm'))$('passwordForm').onsubmit=changePassword}\nfunction modal(id,visible){$(id).hidden=!visible;document.body.style.overflow=visible?'hidden':''}\nfunction openEdit(id){let e=events.find(e=>e.id===id)||{date:new Date().toISOString().slice(0,10)};$('modalTitle').textContent=id?'Verseny szerkesztése':'Új verseny';$('eventId').value=id||'';for(let [name,key] of Object.entries({eventName:'name',eventDate:'date',eventCity:'city',eventCategory:'category',eventRank:'rank',eventField:'field_size',eventWins:'wins',eventLosses:'losses',eventSource:'source_url',eventNotes:'notes'}))$(name).value=e[key]??'';$('eventBouts').value=(e.bouts||[]).map(b=>[b.stage,b.opponent,b.my_score??'',b.their_score??''].join(' | ')).join('\\n');$('deleteEvent').hidden=!id;modal('editModal',true)}\nasync function saveEvent(ev){ev.preventDefault();let b={id:value('eventId')||undefined,name:value('eventName'),date:value('eventDate'),city:value('eventCity'),category:value('eventCategory'),rank:number('eventRank'),field_size:number('eventField'),wins:number('eventWins'),losses:number('eventLosses'),source_url:value('eventSource'),notes:value('eventNotes'),bouts:value('eventBouts').split('\\n').map(line=>{let p=line.split('|').map(s=>s.trim());return {stage:p[0]||'',opponent:p[1]||'',my_score:p[2]===''||p[2]==null?null:Number(p[2]),their_score:p[3]===''||p[3]==null?null:Number(p[3])}}).filter(p=>p.stage||p.opponent||p.my_score!=null||p.their_score!=null)};try{await api('save-event','POST',b);modal('editModal',false);await reload();notify('Verseny elmentve')}catch(e){notify(e.message)}}\nfunction openPhotos(id){photoEventId=id;$('photoInput').value='';$('photoEvent').textContent=events.find(e=>e.id===id)?.name||'';$('uploadProgress').textContent='';modal('photoModal',true)}\nasync function compress(file){let bm=await createImageBitmap(file),scale=Math.min(1,1500/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(bm.width*scale));c.height=Math.max(1,Math.round(bm.height*scale));c.getContext('2d').drawImage(bm,0,0,c.width,c.height);bm.close?.();let blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.75));if(!blob)throw Error('Képhiba');return new Promise((resolve,reject)=>{let reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=()=>reject(Error('A kép nem olvasható'));reader.readAsDataURL(blob)})}\nasync function upload(){let files=Array.from($('photoInput').files);if(!files.length)return notify('Válassz képet');$('uploadBtn').disabled=true;try{for(let i=0;i<files.length;i++){$('uploadProgress').textContent='Feltöltés '+(i+1)+'/'+files.length;await api('add-photo','POST',{event_id:photoEventId,base64:await compress(files[i])})}modal('photoModal',false);await reload();notify(files.length+' kép feltöltve')}catch(e){notify(e.message)}finally{$('uploadBtn').disabled=false}}\nasync function deletePhoto(id){if(!confirm('Törlöd ezt a képet?'))return;try{await api('delete-photo','POST',{id});await reload();notify('Kép törölve')}catch(e){notify(e.message)}}\nasync function changePassword(e){e.preventDefault();let which=value('passRole'),password=value('passNew');if(!confirm('Módosítsuk a jelszót?'))return;try{await api('change-password','POST',{role:which,new_password:password});notify('Jelszó módosítva');if(which==='admin'){sessionStorage.removeItem('vili_token');showRole('')}}catch(e){notify(e.message)}}\n$('loginForm').onsubmit=async e=>{e.preventDefault();let b=e.submitter;b.disabled=true;$('loginError').hidden=true;try{let j=await api('login','POST',{role:value('loginRole'),password:value('loginPass')});sessionStorage.setItem('vili_token',j.token);$('loginPass').value='';showRole(j.role)}catch(e){$('loginError').textContent=e.message;$('loginError').hidden=false}finally{b.disabled=false}};\n$('logout').onclick=async()=>{try{await api('logout','POST',{})}catch{}sessionStorage.removeItem('vili_token');showRole('')};$('newEvent').onclick=()=>openEdit(null);$('editForm').onsubmit=saveEvent;$('uploadBtn').onclick=upload;\n$('deleteEvent').onclick=async()=>{let id=value('eventId');if(!confirm('Biztosan törlöd a versenyt és minden fotóját?'))return;try{await api('delete-event','POST',{id});modal('editModal',false);await reload();notify('Verseny törölve')}catch(e){notify(e.message)}};\ndocument.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>modal(b.dataset.close,false));document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});document.querySelectorAll('.overlay').forEach(b=>b.onclick=e=>{if(e.target===b)modal(b.id,false)});\napi('whoami').then(j=>showRole(j.role||'')).catch(()=>showRole(''));\n})();\n</script></body></html>";
const cors={"Access-Control-Allow-Origin":"https://zrfsro.github.io","Access-Control-Allow-Headers":"Authorization, Content-Type","Access-Control-Allow-Methods":"GET, POST, OPTIONS","Vary":"Origin"};
const h={"Cache-Control":"no-store, private","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY","Content-Security-Policy":"default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"};
function json(data:any,status=200,extra:Record<string,string>={}){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...h,...cors,...extra}})}
function err(message:string,status=403){return json({error:message},status)}
const hx=(bytes:Uint8Array)=>[...bytes].map(b=>b.toString(16).padStart(2,"0")).join("");
function unhex(s:string){return new Uint8Array((s.match(/.{2}/g)||[]).map(x=>parseInt(x,16)))}
async function sha(s:string){return hx(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))))}
async function derive(p:string,salt:string,iter:number){let key=await crypto.subtle.importKey("raw",new TextEncoder().encode(p),"PBKDF2",false,["deriveBits"]);return hx(new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:unhex(salt),iterations:iter},key,256)))}
function secureEq(a:string,b:string){let diff=a.length^b.length;for(let i=0;i<Math.max(a.length,b.length);i++)diff|=(a.charCodeAt(i)||0)^(b.charCodeAt(i)||0);return diff===0}
function token(req:Request){let authHeader=req.headers.get("authorization")||"";if(authHeader.startsWith("Bearer "))return authHeader.slice(7);let item=(req.headers.get("cookie")||"").split(";").map(s=>s.trim()).find(s=>s.startsWith("vili_session="));return item?item.slice("vili_session=".length):""}
function ck(tok:string,age:number){return "vili_session="+tok+"; Path=/functions/v1/vili-vivonaplo; HttpOnly; Secure; SameSite=Lax; Max-Age="+age}
async function checkLoginLimit(req:Request,role:string){
 const raw=req.headers.get("cf-connecting-ip")||req.headers.get("x-real-ip")||req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
 if(!raw)return {key:null,row:null,blocked:false};
 const key=await sha(raw.slice(0,100)+"|"+role);
 const {data,error}=await sb.from("web_login_attempts").select("failed_count,window_started,blocked_until").eq("client_hash",key).maybeSingle();
 if(error)throw error;
 return {key,row:data,blocked:!!data?.blocked_until&&Date.parse(data.blocked_until)>Date.now()};
}
async function failedLoginAttempt(limit:any){
 if(!limit.key)return;
 const now=Date.now(),within=limit.row?.window_started&&now-Date.parse(limit.row.window_started)<15*60*1000;
 const failed_count=(within?Number(limit.row.failed_count):0)+1;
 const blocked_until=failed_count>=8?new Date(now+15*60*1000).toISOString():null;
 const {error}=await sb.from("web_login_attempts").upsert({client_hash:limit.key,failed_count,window_started:within?limit.row.window_started:new Date(now).toISOString(),blocked_until},{onConflict:"client_hash"});
 if(error)throw error;
}
async function auth(req:Request){let t=token(req);if(t.length!==64||!Array.from(t).every(c=>"0123456789abcdef".includes(c)))return null;let q=await sb.from("web_sessions").select("role").eq("token_hash",await sha(t)).gt("expires_at",new Date().toISOString()).maybeSingle();if(q.error)throw q.error;return q.data?.role||null}
const uid=(v:any)=>typeof v==="string"&&v.length===36&&Array.from(v).every(c=>"0123456789abcdefABCDEF-".includes(c));
function num(v:any){if(v===null||v===undefined||v==="")return null;let n=Number(v);if(!Number.isInteger(n)||n<0||n>99999)throw Error("Hibás számérték");return n}
async function photoList(album: string | null, metadataOnly: boolean) {
 if (metadataOnly) {
  const {data,error} = await sb.from("photos").select("id,event_id").order("created_at",{ascending:false});
  if (error) throw error;
  return data || [];
 }
 let query = sb.from("photos").select("id,event_id,caption,created_at,storage_path").order("created_at",{ascending:false});
 if (album) query = query.eq("event_id",album);
 const {data,error} = await query;
 if (error) throw error;
 const rows = data || [];
 if (!rows.length) return [];

 const bucket = sb.storage.from("vili-photos");
 const links = new Map<string,string>();
 for (let i=0; i<rows.length; i+=100) {
  const paths = rows.slice(i,i+100).map(row=>row.storage_path);
  const batch = await bucket.createSignedUrls(paths,900);
  if (batch.error) throw batch.error;
  for (const file of batch.data || []) {
   if (file.path && file.signedUrl) links.set(file.path,file.signedUrl);
  }
 }
 return rows.map(({id,event_id,caption,created_at,storage_path})=>({
  id,event_id,caption,created_at,signedUrl:links.get(storage_path) || ""
 }));
}

async function main(req:Request):Promise<Response>{
let u=new URL(req.url),a=u.searchParams.get("action")||"";
if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{...cors}});
if(req.method==="GET"&&!a)return new Response(PAGE,{headers:{"Content-Type":"text/html; charset=utf-8",...h}});
if(req.method==="POST"&&req.headers.get("origin")&&req.headers.get("origin")!==u.origin&&req.headers.get("origin")!=="https://zrfsro.github.io")return err("Nem engedélyezett kérés",403);
if(a.startsWith("collector-"))return await collectorAction(req,a);
if(req.method==="POST"&&a==="login"){
 const b=await req.json().catch(()=>({}));
 if(!["admin","family"].includes(b.role)||typeof b.password!=="string"||b.password.length>200)return err("Hibás jelszó",401);
 const limit=await checkLoginLimit(req,b.role);
 if(limit.blocked)return err("Túl sok hibás próbálkozás. Próbáld újra 15 perc múlva.",429);
 const {data:acc,error:er}=await sb.from("web_access_accounts").select("*").eq("role",b.role).maybeSingle();
 if(er)throw er;
 if(!acc||!secureEq(await derive(b.password,acc.password_salt,acc.iterations),acc.password_hash)){
  await failedLoginAttempt(limit);return err("Hibás jelszó",401);
 }
 if(limit.key)await sb.from("web_login_attempts").delete().eq("client_hash",limit.key);
 const t=hx(crypto.getRandomValues(new Uint8Array(32))),age=b.role==="admin"?1209600:2592000;
 const {error}=await sb.from("web_sessions").insert({token_hash:await sha(t),role:b.role,expires_at:new Date(Date.now()+age*1000).toISOString()});
 if(error)throw error;
 return json({role:b.role,token:t},200,{"Set-Cookie":ck(t,age)});
}
let role=await auth(req);
if(req.method==="GET"&&a==="whoami")return json({role});
if(req.method==="POST"&&a==="logout"){let t=token(req);if(t)await sb.from("web_sessions").delete().eq("token_hash",await sha(t));return json({ok:true},200,{"Set-Cookie":ck("",0)})}
if(!role)return err("Jelentkezz be a jelszóval.",401);
if (req.method==="GET" && a==="album") {
 const album = u.searchParams.get("id");
 if (!uid(album)) return err("Érvénytelen album.",400);
 return json({photos:await photoList(album,false)});
}
if (req.method==="GET" && a==="events") {
 // Earlier installed clients expect the photo links in the event response.
 const [races,photos,device,live] = await Promise.all([
  sb.from("events").select("*").order("date",{ascending:false}),
  photoList(null,u.searchParams.get("photos")==="metadata"),
  sb.from("ftl_collector_keys").select("last_used_at,active").eq("key_name","synology").maybeSingle(),
  sb.from("event_live_updates").select("*").order("created_at",{ascending:false}).limit(500)
 ]);
 if (races.error) throw races.error;
 if (live.error) throw live.error;
 const events = (races.data || []).map(event=>({
  ...event, photos:[] as typeof photos, live_updates:[] as NonNullable<typeof live.data>
 }));
 const byId = new Map(events.map(event=>[event.id,event] as const));
 for (const photo of photos) byId.get(photo.event_id)?.photos.push(photo);
 for (const update of live.data || []) {
  const items = byId.get(update.event_id)?.live_updates;
  if (items && items.length<20) items.push(update);
 }
 return json({events,role,collector:{
  last_seen:device.data?.last_used_at || null,configured:!!device.data?.active
 }});
}
if(req.method==="GET"&&a==="photo"){let id=u.searchParams.get("id");if(!uid(id))return err("Hibás fotó",400);let p=await sb.from("photos").select("storage_path").eq("id",id).maybeSingle();if(!p.data)return err("Fotó nem található",404);let f=await sb.storage.from("vili-photos").download(p.data.storage_path);if(f.error||!f.data)return err("Fotó nem található",404);return new Response(await f.data.arrayBuffer(),{headers:{"Content-Type":"image/jpeg",...h}})}
if(role!=="admin")return err("Csak szülő szerkeszthet",403);
if(req.method==="POST"&&a==="live-update"){
 const b=await req.json();if(!uid(b.event_id)||!["waiting","pool","break","tableau","finished"].includes(b.phase))return err("Válassz versenyt és érvényes szakaszt.",400);
 if(b.update_id!==undefined&&(!uid(b.update_id)||typeof b.opponent!=="string"||!b.opponent.trim()||
    !["pool","tableau"].includes(b.phase)||![b.my_score,b.their_score].every(value=>Number.isInteger(value)&&value>=0&&value<=99)))
  return err("Érvénytelen asszóeredmény",400);
 const score=(v:any)=>{const n=num(v);if(n!==null&&n>99)throw Error("Hibás pontszám");return n};
 const record={event_id:b.event_id,phase:b.phase,current_text:safeStr(b.current_text,500),next_text:safeStr(b.next_text,500),opponent:safeStr(b.opponent,180),strip:safeStr(b.strip,60),my_score:score(b.my_score),their_score:score(b.their_score)};
 if(!record.current_text.trim())return err("Írd le röviden, mi történik most.",400);
 if(b.update_id!==undefined){
  const saved=await sb.from("event_live_updates").upsert({...record,id:b.update_id},{onConflict:"id",ignoreDuplicates:true}).select("id").maybeSingle();
  if(saved.error)throw saved.error;
  if(!saved.data){
   const existing=await sb.from("event_live_updates").select("id").eq("id",b.update_id)
    .eq("event_id",record.event_id).eq("opponent",record.opponent).eq("phase",record.phase)
    .eq("my_score",record.my_score).eq("their_score",record.their_score).maybeSingle();
   if(existing.error)throw existing.error;
   if(!existing.data)return err("Ehhez az asszóhoz már eltérő eredmény van mentve. Frissítsd az élő naplót.",409);
  }
  return json({ok:true,id:b.update_id});
 }
 const r=await sb.from("event_live_updates").insert(record).select("id").single();if(r.error)throw r.error;return json({ok:true,id:r.data.id});
}
if(req.method==="POST"&&a==="save-event"){let b=await req.json();if(typeof b.name!=="string"||!b.name.trim()||b.name.length>160||typeof b.date!=="string"||b.date.length!==10||!Array.from(b.date).every(c=>"0123456789-".includes(c)))return err("Név és érvényes dátum kötelező",400);let link=String(b.source_url||"");if(link&&(!link.startsWith("https://")||link.length>1200))return err("Csak HTTPS link használható",400);
let record={name:b.name.trim(),date:b.date,city:String(b.city||"").slice(0,240),category:String(b.category||"").slice(0,120),rank:num(b.rank),field_size:num(b.field_size),wins:num(b.wins),losses:num(b.losses),source_url:link,notes:String(b.notes||"").slice(0,8000),bouts:Array.isArray(b.bouts)?b.bouts.slice(0,100).map((x:any)=>({stage:String(x.stage||"").slice(0,90),opponent:String(x.opponent||"").slice(0,180),my_score:num(x.my_score),their_score:num(x.their_score)})):[],updated_at:new Date().toISOString()};
if (b.id && !uid(b.id)) return err("Hibás versenyazonosító",400);
const changes = b.id && Array.isArray(b.changed)
 ? Object.fromEntries(Object.entries(record).filter(([key])=>key==="updated_at" || b.changed.includes(key)))
 : record;
const query = b.id ? sb.from("events").update(changes).eq("id",b.id) : sb.from("events").insert(record);
const result = await query.select("id").single();
if (result.error) throw result.error;
return json({ok:true,id:result.data.id});
}
if(req.method==="POST"&&a==="delete-event"){let b=await req.json();if(!uid(b.id))return err("Hibás verseny",400);let ps=await sb.from("photos").select("storage_path").eq("event_id",b.id);if(ps.data?.length)await sb.storage.from("vili-photos").remove(ps.data.map(x=>x.storage_path));let r=await sb.from("events").delete().eq("id",b.id);if(r.error)throw r.error;return json({ok:true})}
if(req.method==="POST"&&a==="add-photo"){let b=await req.json();if(!uid(b.event_id)||typeof b.base64!=="string"||b.base64.length>4200000)return err("Érvénytelen fotó",400);let bytes=Uint8Array.from(atob(b.base64),c=>c.charCodeAt(0));if(bytes.length<100||bytes.length>3000000||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)return err("Csak 3 MB alatti JPEG képet lehet feltölteni",400);let p=b.event_id+"/"+crypto.randomUUID()+".jpg",up=await sb.storage.from("vili-photos").upload(p,bytes,{contentType:"image/jpeg",upsert:false});if(up.error)throw up.error;let add=await sb.from("photos").insert({event_id:b.event_id,storage_path:p});if(add.error){await sb.storage.from("vili-photos").remove([p]);throw add.error}return json({ok:true})}
if(req.method==="POST"&&a==="optimize-photo"){
 const b=await req.json();if(!uid(b.id)||typeof b.base64!=="string"||b.base64.length>350000)return err("Érvénytelen fotó",400);
 const bytes=Uint8Array.from(atob(b.base64),c=>c.charCodeAt(0));if(bytes.length<100||bytes.length>256000||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)return err("Legfeljebb 250 KB-os JPEG szükséges",400);
 const found=await sb.from("photos").select("id,event_id,storage_path").eq("id",b.id).maybeSingle();if(found.error)throw found.error;const photo=found.data;if(!photo)return err("Fotó nem található",404);
 const old=await sb.storage.from("vili-photos").download(photo.storage_path);if(old.error)throw old.error;if(!old.data||bytes.length>=old.data.size)return json({ok:true,skipped:true});
 const path=photo.event_id+"/"+crypto.randomUUID()+".jpg";const up=await sb.storage.from("vili-photos").upload(path,bytes,{contentType:"image/jpeg",upsert:false});if(up.error)throw up.error;
 const change=await sb.from("photos").update({storage_path:path}).eq("id",photo.id).eq("storage_path",photo.storage_path).select("id").maybeSingle();
 if(change.error||!change.data){await sb.storage.from("vili-photos").remove([path]);if(change.error)throw change.error;return err("A fotó közben megváltozott",409)}
 const removed=await sb.storage.from("vili-photos").remove([photo.storage_path]);return json({ok:true,before:old.data.size,after:bytes.length,cleanup_pending:!!removed.error});
}
if(req.method==="POST"&&a==="delete-photo"){let b=await req.json();if(!uid(b.id))return err("Hibás képazonosító",400);let p=await sb.from("photos").select("storage_path").eq("id",b.id).maybeSingle();if(!p.data)return err("Fotó nem található",404);let del=await sb.from("photos").delete().eq("id",b.id);if(del.error)throw del.error;await sb.storage.from("vili-photos").remove([p.data.storage_path]);return json({ok:true})}
if(req.method==="POST"&&a==="change-password"){let b=await req.json();if(!["admin","family"].includes(b.role)||typeof b.new_password!=="string"||b.new_password.length<10||b.new_password.length>128)return err("Legalább 10 karakteres jelszó szükséges",400);let salt=hx(crypto.getRandomValues(new Uint8Array(20))),hash=await derive(b.new_password,salt,210000);let r=await sb.from("web_access_accounts").update({password_salt:salt,password_hash:hash,updated_at:new Date().toISOString()}).eq("role",b.role);if(r.error)throw r.error;await sb.from("web_sessions").delete().eq("role",b.role);return json({ok:true},200,b.role==="admin"?{"Set-Cookie":ck("",0)}:{})}
return err("Ismeretlen kérés",404);
}

async function collectorOK(req:Request,action:string){
  const tok=req.headers.get("X-Vili-Collector")||"";
  if(tok.length<32||tok.length>200)return false;
  const hash=await sha(tok);
  const {data,error}=await sb.from("ftl_collector_keys").select("key_name").eq("token_sha256",hash).eq("active",true).maybeSingle();
  if(error||!data)return false;
  if((data.key_name==="nas-seeding-v1")!==(action==="collector-seeding"))return false;
  await sb.from("ftl_collector_keys").update({last_used_at:new Date().toISOString()}).eq("key_name",data.key_name).then(()=>{});
  return true;
}
function safeStr(v:unknown,limit=300){return String(v??"").slice(0,limit)}
function isFTL(v:unknown){try{const u=new URL(String(v));return u.protocol==="https:"&&["www.fencingtimelive.com","fencingtimelive.com"].includes(u.hostname)}catch{return false}}
function preserveCompleteBouts(previous:any, change:any) {
 if(previous.source_status!=="complete" || !Array.isArray(previous.bouts) || !previous.bouts.length) return;
 if(!Array.isArray(change.bouts) || change.bouts.length<previous.bouts.length) {
  delete change.bouts;
  delete change.wins;
  delete change.losses;
 }
 if(change.source_evidence?.pool_results && Array.isArray(previous.source_evidence?.pool_results)){
  const pools=change.source_evidence.pool_results;
  for(const old of previous.source_evidence.pool_results){
   if(!old.round_id)continue;
   const pool=pools.find((p:any)=>p.round_id===old.round_id);
   if(!pool){pools.push(old);continue;}
   for(const key of ["round","strip","pool_number","pool_size","pool_rank","overall_rank","overall_size","wins","touches_scored","touches_received"]){
    if(pool[key]==null && old[key]!=null)pool[key]=old[key];
   }
   if(!pool.opponents?.length && old.opponents?.length)pool.opponents=old.opponents;
  }
 }
}
function verifiedSeed(p:any,source:string){
 if(!p||!isFTL(p.url)||!isFTL(source))return null;
 const url=new URL(p.url);
 const path=url.pathname.match(/^\/rounds\/seeding\/([a-f0-9]{32})\/[a-f0-9]{32}$/i);
 const id=new URL(source).pathname.split('/').find(x=>/^[a-f0-9]{32}$/i.test(x));
 if(!id||!path||path[1].toLowerCase()!==id.toLowerCase()||!Number.isInteger(p.rank)||!Number.isInteger(p.size)||p.rank<1||p.rank>p.size||p.size<2||p.size>99999)return null;
 return {rank:p.rank,size:p.size,url:url.origin+url.pathname,source:'ftl_seeding',verified_at:new Date().toISOString(),label:'A főtábla előtti összesített kiemelés'};
}
function cleanEvidence(value:any){
 const rows=Array.isArray(value?.rows)?value.rows.slice(0,80).map((r:any)=>safeStr(r,220)):[];
 const title=safeStr(value?.title,180);
 const pool_results=Array.isArray(value?.pool_results)?value.pool_results.slice(0,12).map((p:any)=>({round:num(p.round),round_id:safeStr(p.round_id,40),opponents:Array.isArray(p.opponents)?p.opponents.slice(0,30).map((name:any)=>safeStr(name,130)).filter(Boolean):[],pool_rank:num(p.pool_rank),pool_size:num(p.pool_size),overall_rank:num(p.overall_rank),overall_size:num(p.overall_size),wins:num(p.wins),touches_scored:num(p.touches_scored),touches_received:num(p.touches_received),provisional:p.provisional===true})):[];
 return {title,rows,pool_results,source:"Fencing Time Live",observed_at:new Date().toISOString()};
}
function isFTLSchedule(v:unknown){return isFTL(v)&&/^\/tournaments\/eventSchedule\/[a-f0-9]{32}\/?$/i.test(new URL(String(v)).pathname)}
function isSamorinMiniFoilCup(title:string, city:string){
 const normalize=(value:string)=>value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 const competition=normalize(title);
 const location=normalize(city+" "+title);
 return /\b(samorin|somorja)\b/.test(location)
  && /\b(sp|slovensky\s+pohar|slovak(?:ian)?\s+cup|szlovak\s+kupa)\b/.test(competition)
  && /\b(u[ -]?11|mini[ -]?(?:ziaci|zaci|ziakov|ziak))\b/.test(competition)
  && /\b(foil|fleuret|fleret|tor|floret)\b/.test(competition)
  && !/\b(girls?|women|female|lany|noi|ziacky|zacky|miniziacky|minizacky)\b/.test(competition);
}
async function collectorAction(req:Request,action:string){
 if(!await collectorOK(req,action))return err("Érvénytelen adatgyűjtő-jogosultság",401);
 if(action==="collector-seeding"){
   const from=new Date(Date.now()-4*86400000).toISOString().slice(0,10);
   const until=new Date(Date.now()+3600000).toISOString().slice(0,10);
   const {data,error}=await sb.from("events").select("id,date,source_url,source_evidence,source_status,updated_at,source_checked_at").gte("date",from).lte("date",until);
   if(error)throw error;
   const targets=(data||[]).filter((e:any)=>{
     const p=e.source_evidence?.post_pool;
     return isFTL(e.source_url)&&!isFTLSchedule(e.source_url)&&
       e.source_checked_at&&e.updated_at&&(e.source_status==="complete"||e.source_evidence?.pool_results?.length)&&
       (!p?.rank||p.source==="pool_results"||(p.source==="ftl_seeding"&&!p.verified_at));
   });
   if(req.method==="GET")return json({events:targets.map(({id,source_url})=>({id,source_url}))});
   if(req.method!=="POST")return err("Hibás metódus",405);
   const b=await req.json();
   const e=targets.find((x:any)=>x.id===b.event_id&&x.source_url===b.source_url);
   if(!e)return err("A verseny már nem vár kiemelésre",409);
   const p=verifiedSeed(b.post_pool,e.source_url);
   if(!p)return err("Érvénytelen kiemelés",400);
   const prev=e.source_evidence?.post_pool;
   if(prev?.source==="ftl_seeding"&&(prev.rank!==p.rank||prev.size!==p.size))return err("Eltérő kiemelés",409);
   const value={...e.source_evidence,post_pool:{...prev,...p,verified_at:new Date().toISOString()}};
   const saved=await sb.from("events").update({source_evidence:value}).eq("id",e.id).eq("source_url",e.source_url)
     .eq("updated_at",e.updated_at).eq("source_checked_at",e.source_checked_at).select("id").maybeSingle();
   if(saved.error)throw saved.error;
   return saved.data?json({ok:true}):err("Időközben változott a verseny",409);
 }
 if(action==="collector-schedule"){
   const now=new Date();
   const start=new Date(now.getTime()-3*86400000).toISOString().slice(0,10);
   const end=new Date(now.getTime()+21*86400000).toISOString().slice(0,10);
   const {data,error}=await sb.from("events").select("id,name,date,city,category,source_url,source_status,start_hint:source_evidence->>schedule,tournament_schedule:source_evidence->>ftl_tournament_schedule").gte("date",start).lte("date",end).order("date");
   if(error)throw error;
   const events=(data||[]).filter((e:any)=>isFTL(e.source_url)&&!isFTLSchedule(e.source_url));
   const pending_events=(data||[]).map((e:any)=>isFTLSchedule(e.source_url)?{...e,tournament_schedule:e.source_url}:e).filter((e:any)=>isFTLSchedule(e.tournament_schedule)&&(!isFTL(e.source_url)||isFTLSchedule(e.source_url)));
   return json({events,pending_events,server_time:now.toISOString()});
 }
 if(action==="collector-discover"){
   if(req.method!=="POST")return err("Hibás metódus",405);
   const body=await req.json();
   if(body.event_id!==undefined){
      const url=safeStr(body.source_url,1200);
      if(!uid(body.event_id)||!isFTLSchedule(body.tournament_schedule)||body.fencer_confirmed!==true||
       !isFTL(url)||!/^\/events\/competitors\/[a-f0-9]{32}$/i.test(new URL(url).pathname))
       return err("Hiányzó igazolt versenyadat",400);
      const {data:event,error:findError}=await sb.from("events").select("source_url,source_evidence").eq("id",body.event_id).maybeSingle();
      if(findError)throw findError;
      if(!event||(isFTLSchedule(event.source_url)?event.source_url:event.source_evidence?.ftl_tournament_schedule)!==body.tournament_schedule)return err("A programhivatkozás nem egyezik",409);
      if(event.source_url===url)return json({ok:true,id:body.event_id,existing:true});
      if(isFTL(event.source_url)&&!isFTLSchedule(event.source_url))return err("A versenyszám már hozzá van rendelve",409);
      const duplicate=await sb.from("events").select("id").eq("source_url",url).neq("id",body.event_id).limit(1);
      if(duplicate.error)throw duplicate.error;
      if(duplicate.data?.length)return err("A versenyszám már szerepel a naplóban",409);
      let update=sb.from("events").update({source_url:url}).eq("id",body.event_id);
      if(!isFTLSchedule(event.source_url))update=update.eq("source_evidence->>ftl_tournament_schedule",body.tournament_schedule);
      update=event.source_url===null?update.is("source_url",null):update.eq("source_url",event.source_url);
      const {data,error}=await update.select("id").maybeSingle();
      if(error)throw error;
      if(!data)return err("A verseny közben módosult",409);
      return json({ok:true,id:data.id});
   }
   if(!isFTL(body.source_url)||!body.fencer_confirmed||safeStr(body.name,160).length<4||!/^\d{4}-\d{2}-\d{2}$/.test(body.date||""))return err("Hiányzó igazolt versenyadat",400);
   const url=safeStr(body.source_url,1200);
   const existing=await sb.from("events").select("id").eq("source_url",url).maybeSingle();
   if(existing.error)throw existing.error;
   if(existing.data)return json({ok:true,id:existing.data.id,existing:true});
   const title=safeStr(body.name,160).trim();
   const city=safeStr(body.city,180);
   const category=safeStr(body.category,100).trim();
   if(/^\/events\/competitors\/[a-f0-9]{32}$/i.test(new URL(url).pathname)&&isSamorinMiniFoilCup(title+" "+category+" "+safeStr(body.tournament_name,100),city)){
      const {data:planned,error:planError}=await sb.from("events").select("id,source_url").eq("date",body.date).eq("source_evidence->>ftl_discovery","sk-cup-samorin-u11").maybeSingle();
      if(planError)throw planError;
      if(planned){
         if(isFTL(planned.source_url))return err("A versenyszám már hozzá van rendelve",409);
         let change=sb.from("events").update({source_url:url,source_status:"scanning"}).eq("id",planned.id);
         change=planned.source_url===null?change.is("source_url",null):change.eq("source_url",planned.source_url);
         const {data:linked,error:linkError}=await change.select("id,source_url").maybeSingle();
         if(linkError)throw linkError;
         if(linked?.source_url===url)return json({ok:true,id:linked.id,existing:true});
         const {data:current,error:currentError}=await sb.from("events").select("source_url").eq("id",planned.id).maybeSingle();
         if(currentError)throw currentError;
         if(current?.source_url===url)return json({ok:true,id:planned.id,existing:true});
         return err("A verseny közben módosult",409);
      }
   }
   const separator=category?-1:title.indexOf(" - ");
   const name=separator<0?title:title.slice(separator+3).trim()||title;
   const division=separator<0?category:safeStr(title.slice(0,separator),100).trim();
   const {data,error}=await sb.from("events").insert({name,date:body.date,city,category:division,source_url:url,source_status:"scanning",source_evidence:cleanEvidence(body.evidence)}).select("id").single();
   if(error)throw error;return json({ok:true,id:data.id,existing:false});
 }
 if(action==="collector-update"){
   if(req.method!=="POST")return err("Hibás metódus",405);
   const b=await req.json();
   if(!uid(b.event_id)||!isFTL(b.source_url))return err("Hibás versenyazonosító vagy forrás",400);
   const {data:e,error:findError}=await sb.from("events").select("id,source_url,source_status,source_evidence,bouts").eq("id",b.event_id).maybeSingle();
   if(findError||!e||e.source_url!==b.source_url)return err("Forrásazonosító nem egyezik",400);
   const acceptable=["awaiting_login","scanning","updated","complete","login_required","no_results","error"];
   if(!acceptable.includes(b.status))return err("Hibás forrásállapot",400);
   if(e.source_status==="complete" && !["updated","complete"].includes(b.status))return json({ok:true,status:"complete"});
   const change:any={source_checked_at:new Date().toISOString(),source_status:b.status,source_last_error:b.status==="error"?safeStr(b.message,300):null};
   if(b.status==="updated"||b.status==="complete"){
      if(b.fencer_confirmed!==true)return err("A vívó azonosítása hiányzik",400);
      const ev=cleanEvidence(b.evidence);
      const prior=e.source_evidence||{};
      const seeded=verifiedSeed(b.evidence?.post_pool,e.source_url);
      // A partial source response can omit a table that was already imported.
      change.source_evidence={...prior,...ev,
        ...(seeded&&(!prior.post_pool?.rank||['ftl_seeding','pool_results'].includes(prior.post_pool.source))?{post_pool:seeded}:{}),
        rows:ev.rows.length?ev.rows:prior.rows||[],
        pool_results:ev.pool_results.length?ev.pool_results.map((pool:any)=>{
          const old=prior.pool_results?.find((p:any)=>p.round===pool.round&&p.source==="FTL screenshot");
          if(!old||pool.opponents.length)return pool;
          return {...pool,opponents:old.opponents,pool_number:old.pool_number,strip:old.strip,source:old.source};
        }):prior.pool_results||[]};
      if(e.source_status==="complete"&&b.status==="updated")change.source_status="complete";
      if(b.rank!==null&&b.rank!==undefined)change.rank=num(b.rank);
      if(b.field_size!==null&&b.field_size!==undefined)change.field_size=num(b.field_size);
      if(b.wins!==null&&b.wins!==undefined)change.wins=num(b.wins);
      if(b.losses!==null&&b.losses!==undefined)change.losses=num(b.losses);
      if(Array.isArray(b.bouts)&&b.bouts.length){
        change.bouts=b.bouts.slice(0,100).map((x:any)=>({stage:safeStr(x.stage,70),opponent:safeStr(x.opponent,130),my_score:num(x.my_score),their_score:num(x.their_score)}));
      }
      const obs=Array.isArray(b.observations)?b.observations.slice(0,60).map((x:any)=>({stage:safeStr(x.stage,60),raw:safeStr(x.raw,220)})):ev.rows.map((raw:string)=>({stage:"",raw}));
      preserveCompleteBouts(e,change);
      const fingerprint=await sha(JSON.stringify(obs)+JSON.stringify({rank:change.rank??null,bouts:change.bouts??null}));
      const up=await sb.from("ftl_observations").upsert({event_id:e.id,content_hash:fingerprint,source_url:e.source_url,observations:obs},{onConflict:"event_id,content_hash",ignoreDuplicates:true});
      if(up.error)throw up.error;
      change.source_updated_at=new Date().toISOString();
   }
   const result=await sb.from("events").update(change).eq("id",e.id);
   if(result.error)throw result.error;
   return json({ok:true,status:change.source_status});
 }
 return err("Ismeretlen adatgyűjtő-művelet",404);
}

Deno.serve(async req=>{try{return await main(req)}catch(e){console.error("vili-failure",e);return err("Szerverhiba. Próbáld újra.",500)}});

