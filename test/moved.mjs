// The old address forwards to the new one, after sending changes that were made offline. Same emulator and testsite/ as e2e.mjs.
// 127.0.0.1 plays the old address and localhost the new one.
import {chromium} from 'playwright-core';import fs from 'fs';
const O='http://127.0.0.1:5056/?emulator',N='http://localhost:5056/?emulator',who='m'+Date.now()+'@example.com';let bad=0;const ok=(c,t)=>{console.log(c?'ok  ':'FAIL',t);if(!c)bad++};
const cfg=fs.readFileSync('testsite/config.js','utf8');
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const mk=async()=>{const c=await b.newContext({viewport:{width:390,height:844}}),p=await c.newPage();p.setDefaultTimeout(8000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await c.route('https://accounts.google.com/**',r=>{const q=new URL(r.request().url()).searchParams,e=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),n=Math.floor(Date.now()/1e3);
    r.fulfill({status:302,headers:{location:q.get('redirect_uri')+'?emulator#id_token='+e({alg:'none',typ:'JWT'})+'.'+e({iss:'https://accounts.google.com',aud:q.get('client_id'),sub:who,email:who,email_verified:true,nonce:q.get('nonce'),iat:n,exp:n+3600})+'.&state='+q.get('state')}})});
  return[c,p]};
const sign=async p=>{await p.click('#signb');await p.locator('#recipes .none, #recipes .card').first().waitFor()};
const add=async(p,n)=>{await p.click('#p-recipes header [data-a=new]');await p.fill('#f-name',n);await p.fill('#f-ing','1 egg');await p.click('#eds');await p.waitForSelector('#ed',{state:'hidden'})};
const has=(p,t)=>p.locator('#recipes',{hasText:t}).first().waitFor().then(()=>true,()=>false);
const at=(p,h)=>p.waitForURL(u=>u.hostname==h,{timeout:8000}).then(()=>true,()=>false);
const move=on=>fs.writeFileSync('testsite/config.js',cfg+(on?`\nwindow.MOVED={"127.0.0.1":"${N}"};`:''));
try{
  move(0);const[c,p]=await mk();await p.goto(O);await sign(p);await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await add(p,'Online soup');
  // a phone with the old app saved on it, used offline
  await c.setOffline(true);await p.reload();ok(await has(p,'Online soup'),'the saved old app opens offline');await add(p,'Offline stew');
  move(1);await p.reload();ok(await has(p,'Offline stew')&&new URL(p.url()).hostname=='127.0.0.1','offline, the old address keeps working');
  await c.setOffline(false);await p.goto(O);ok(await at(p,'localhost'),'back online, the saved old app forwards');
  const[,q]=await mk();await q.goto(N);await sign(q);ok(await has(q,'Offline stew'),'the change made offline arrived before forwarding');
  const[,r]=await mk();await r.goto(O);ok(await at(r,'localhost'),'a signed-out visitor is forwarded');ok(await r.locator('#signb').waitFor().then(()=>1,()=>0),'and can sign in there');
  // new address out of reach
  move(0);const[d,s]=await mk();await s.goto(O);await sign(s);move(1);await d.route('http://localhost:5056/**',x=>x.abort());await s.goto(O);ok(await has(s,'Online soup')&&new URL(s.url()).hostname=='127.0.0.1','the app opens at the old address when the new one is out of reach');
  ok(![...p.errs,...q.errs,...r.errs,...s.errs].length,'no script errors '+[...p.errs,...q.errs,...r.errs,...s.errs]);
}catch(e){console.log('FAIL',e.message);bad++}finally{move(0);await b.close()}
console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0);
