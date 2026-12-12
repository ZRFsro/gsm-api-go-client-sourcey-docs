(()=>{
  const current=document.querySelector('meta[name="app-version"]')?.content;
  let pendingCheck=null,available=null,lastFocus=null,dismissedVersion=null;
  const dialog=document.createElement('dialog');
  dialog.className='update-dialog';
  dialog.setAttribute('aria-labelledby','update-title');
  dialog.innerHTML='<h2 id="update-title">Frissíthető a vívónapló</h2><p>A frissítés megnyitja az új verziót.</p><p class="update-error" role="status"></p><div class="actions"><button type="button" class="secondary" data-later>Később</button><button type="button" data-refresh>Frissítés most</button></div>';
  document.body.append(dialog);
  const manual=document.getElementById('checkAppUpdate');
  const manualStatus=document.getElementById('appUpdateStatus');
  manual.onclick=async()=>{
    manual.disabled=true;manualStatus.textContent='Ellenőrzés…';
    const ok=await check(true);
    manual.disabled=false;
    manualStatus.textContent=!ok?'Az ellenőrzés sikertelen. Próbáld újra.':available===current?'Az alkalmazás naprakész.':'';
  };
  const button=dialog.querySelector('[data-refresh]'),error=dialog.querySelector('.update-error');
  function close(){dismissedVersion=available;dialog.close();lastFocus?.focus?.()}
  dialog.querySelector('[data-later]').onclick=close;
  dialog.addEventListener('cancel',event=>{event.preventDefault();close()});
  async function latest(){
    const url=new URL('./index.html',location.href);url.searchParams.set('version-check',Date.now());
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),12000);
    let html;
    try{
      const response=await fetch(url,{cache:'no-store',signal:controller.signal});
      if(!response.ok)throw Error('Nem sikerült letölteni az új verziót. Próbáld újra.');
      html=await response.text();
    }finally{clearTimeout(timeout)}
    const version=html.match(/<meta name="app-version" content="([^"]+)"/i)?.[1];
    if(!version)throw Error('A frissítés még nem elérhető. Próbáld újra később.');
    return version;
  }
  let checkedAt = 0;
  async function check(force=false){
    if (!force && available===current && Date.now()-checkedAt<60000) return true;
    if(document.hidden||!navigator.onLine)return false;
    pendingCheck ||= latest().finally(()=>{pendingCheck=null});
    try{
      available=await pendingCheck;
      checkedAt=Date.now();
      if(available!==current&&!document.querySelector('dialog[open]')&&(force||available!==dismissedVersion)){
        lastFocus=document.activeElement;error.textContent='';dialog.showModal();button.focus();
      }
      return true;
    }catch{return false}
  }
  button.onclick=async()=>{
    button.disabled=true;button.textContent='Frissítés…';error.textContent='';
    try{
      available=await latest();
      if('serviceWorker' in navigator){const registration=await navigator.serviceWorker.getRegistration();registration?.update().catch(()=>{})}
      const url=new URL('./index.html',location.href);url.searchParams.set('app-update',available+'-'+Date.now());
      url.hash=location.hash;
      location.replace(url.href);
    }catch(e){error.textContent=e.message;button.disabled=false;button.textContent='Újrapróbálás'}
  };
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});
    navigator.serviceWorker.addEventListener('controllerchange',()=>check());
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
  document.addEventListener('close',event=>{if(event.target!==dialog&&available&&available!==current)check()},true);
  window.addEventListener('online',()=>check());
  window.addEventListener('pageshow',event=>{if(event.persisted)check()});
  setInterval(check,6*60*60*1000);
  // A fresh online navigation already fetched index.html. Check again on resume.
})();
