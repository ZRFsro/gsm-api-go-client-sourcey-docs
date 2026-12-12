import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {beginGoogleSession,extractPage} from '../nas/collector.mjs';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
try{
 const page=await browser.newPage();
 const form='<input name="RememberMe" type="checkbox"><button type="button" class="btn-google" onclick="this.textContent=\'clicked\'">Google</button>';
 await page.route('**/*',r=>r.fulfill({contentType:'text/html',body:form}));
 for(const host of ['example.org','www.fencingtimelive.com']){
  await page.goto('https://'+host+'/account/login');
  const expected=host==='www.fencingtimelive.com';
  assert.equal(await page.evaluate(beginGoogleSession),expected);
  assert.equal(await page.locator('input').isChecked(),expected);
  assert.equal(await page.locator('button').innerText(),expected?'clicked':'Google');
  assert.deepEqual(await page.evaluate(extractPage),expected?{loaded:false,login:true}:{loaded:false});
 }
 for(const body of [form+form,form+'<div class="g-recaptcha"></div>', '<a href="https://example.org">Google</a>', '<form><input type="password"><button>Google</button></form>']){
  await page.setContent(body);
  assert.equal(await page.evaluate(beginGoogleSession),false);
 }
 console.log('FTL sign-in controls verified on simulated pages');
}finally{await browser.close()}
