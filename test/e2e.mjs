import {chromium} from 'playwright-core';import fs from 'fs';
const U='http://127.0.0.1:5056/?emulator',mail='t'+Date.now()+'@example.com';let bad=0;
const ok=(c,t)=>{console.log(c?'ok  ':'FAIL',t);if(!c)bad++};
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const mk=async()=>{const c=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true});const p=await c.newPage();p.setDefaultTimeout(8000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>m.type()=='error'&&!/fonts|ERR_|Failed to load|Could not reach Cloud/.test(m.text())&&p.errs.push(m.text()));await p.route('https://accounts.google.com/**',r=>{const q=new URL(r.request().url()).searchParams;p.asked=q;
  const e=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),n=Math.floor(Date.now()/1e3);
  const tok=e({alg:'none',typ:'JWT'})+'.'+e({iss:'https://accounts.google.com',aud:q.get('client_id'),sub:p.who,email:p.who,email_verified:true,nonce:q.get('nonce'),iat:n,exp:n+3600})+'.';
  const h=p.cancel?'error=access_denied&state='+q.get('state'):'id_token='+tok+'&state='+(p.forge?'nope':q.get('state'));
  r.fulfill({status:302,headers:{location:q.get('redirect_uri')+'?emulator#'+h}})});await p.goto(U);return p};
const tab=(p,t)=>p.click(`nav [data-t=${t}]`);
const sign=async(p,m)=>{p.who=m;await p.click('#signb')};
const has=(p,sel,t)=>p.locator(sel,{hasText:t}).first().waitFor({timeout:8000}).then(()=>true,()=>false);
try{
const a=await mk();await a.waitForSelector('#signf:visible');await a.screenshot({path:'shots/sign.png'});
a.cancel=1;await sign(a,mail);ok(await has(a,'#signm','cancelled'),'cancelled sign-in is explained');
a.cancel=0;a.forge=1;await sign(a,mail);ok(await has(a,'#signm','took too long'),'an answer this device did not ask for is refused');
a.forge=0;await sign(a,mail);ok(await has(a,'#recipes','No recipes yet'),'Google sign-in opens an empty app');ok(!/id_token/.test(a.url()),'token is gone from the address');ok(a.asked.get('response_type')=='id_token'&&a.asked.get('redirect_uri')=='http://127.0.0.1:5056/','asks Google correctly');
for(const[n,i]of[['Tacos','1 lb ground beef\n1 onion'],['Chili','2 lb ground beef\n2 onions']]){await a.click('#p-recipes header [data-a=new]');await a.fill('#f-name',n);await a.fill('#f-ing',i);await a.click('#eds');await a.waitForSelector('#ed',{state:'hidden'})}
await tab(a,'week');for(const n of['Tacos','Chili']){await a.locator('[data-a=add]').first().click();await a.locator('#pickb .card',{hasText:n}).click()}
await tab(a,'shop');ok(await has(a,'#shop .amt','3 lb'),'beef combined to 3 lb');await a.screenshot({path:'shots/shop.png'});
const p2=await mk();await sign(p2,mail);ok(await has(p2,'#recipes','Chili'),'second device sees the recipes');
await tab(p2,'shop');await a.locator('[data-a=tick]').first().click();ok(await p2.locator('[aria-checked=true]').first().waitFor().then(()=>1,()=>0),'tick syncs live');
const o=await mk();await sign(o,'o'+mail);ok(await has(o,'#recipes','No recipes yet'),'another account sees nothing');
// backup, then load into other account
await a.click('nav [data-t=recipes]');await a.click('[data-a=acct]');await a.screenshot({path:'shots/acct.png'});const[d]=await Promise.all([a.waitForEvent('download'),a.click('[data-a=backup]')]);await d.saveAs('/tmp/bk.json');ok(Object.keys(JSON.parse(fs.readFileSync('/tmp/bk.json')).docs).length>=4,'backup file holds everything');await a.click('#acct [data-a=close]');
await o.click('[data-a=acct]');await o.setInputFiles('#bfile','/tmp/bk.json');ok(await has(o,'#acctm','Loaded 2 recipes'),'backup loads');await o.click('#acct [data-a=close]');ok(await has(o,'#recipes','Tacos'),'loaded recipes appear');
await o.click('[data-a=acct]');fs.writeFileSync('/tmp/junk.json','{}');await o.setInputFiles('#bfile','/tmp/junk.json');ok(await has(o,'#acctm','not a DN Recipes'),'wrong file is refused');
await o.click('[data-a=out]');ok(await o.waitForSelector('#signf:visible').then(()=>1,()=>0),'sign out');
// offline: change, reload without a connection, reconnect
await a.evaluate(()=>navigator.serviceWorker.ready);await a.reload();await has(a,'#recipes','Chili');await tab(a,'shop');await has(a,'#shop','onion');
await a.context().setOffline(true);ok(await has(a,'#net','offline'),'offline notice');await a.fill('#extra','2 lemons');await a.press('#extra','Enter');ok(await has(a,'#shop','Lemons'),'offline add');await a.waitForTimeout(+process.env.W||0);
await a.reload();ok(await has(a,'#recipes','Chili'),'opens offline after reload');await tab(a,'shop');ok(await has(a,'#shop','Lemons'),'offline change kept after reload');
ok(!await p2.locator('#shop',{hasText:'Lemons'}).count(),'not on other device yet');
await a.context().setOffline(false);ok(await p2.locator('#shop',{hasText:'Lemons'}).waitFor({timeout:30000}).then(()=>1,()=>0),'sent after reconnect');
// sharing by email: a owns, g is invited, o is not
const friend='g'+mail,g=await mk();await sign(g,friend);await has(g,'#recipes','No recipes yet');
await tab(a,'recipes');await a.click('#recipes [data-a=acct]');await a.fill('#sh-e',mail);await a.click('#shi');ok(await has(a,'#shm','your own account'),'cannot invite yourself');
await a.fill('#sh-e',' '+friend.toUpperCase());await a.click('#shi');ok(await has(a,'#shm','is invited'),'invite by email');ok(await has(a,'#shl',friend),'invited person is listed');await a.screenshot({path:'shots/invite.png'});
ok(await has(g,'#inv',mail),'invited person sees the offer live');ok(!await g.locator('#recipes',{hasText:'Chili'}).count(),'and nothing opens by itself');await g.screenshot({path:'shots/offer.png'});
await g.click('#inv [data-a=openbox]');ok(await has(g,'#recipes','Chili'),'invited person opens the recipes');await g.screenshot({path:'shots/shared.png'});
await a.click('#acct [data-a=close]');await tab(a,'shop');await tab(g,'shop');ok(await has(g,'#shop .amt','3 lb'),'sees the same list');
const row=(p,t)=>p.locator('#shop .tick',{hasText:t}),on=(p,t)=>p.locator('#shop .tick[aria-checked=true]',{hasText:t}).waitFor({timeout:15000}).then(()=>1,()=>0);
if(await row(a,'Onion').getAttribute('aria-checked')=='true')await row(a,'Onion').click();await g.locator('#shop .tick[aria-checked=false]',{hasText:'Onion'}).waitFor();
await a.context().setOffline(true);await row(a,'Lemons').click();await a.fill('#extra','5 limes');await a.press('#extra','Enter');await row(g,'Onion').click();await g.fill('#extra','bread');await g.press('#extra','Enter');await g.waitForTimeout(500);await a.context().setOffline(false);
ok(await on(g,'Lemons')&&await on(a,'Onion')&&await on(g,'Onion')&&await on(a,'Lemons'),'ticks made apart are both kept');ok(await has(a,'#shop','Bread')&&await has(g,'#shop','Limes')&&await has(a,'#shop','Limes'),'items added apart are both kept');
await row(g,'Lemons').click();ok(await a.locator('#shop .tick[aria-checked=false]',{hasText:'Lemons'}).waitFor().then(()=>1,()=>0),'untick reaches the owner');
await tab(g,'week');await g.locator('[data-a=more]').first().click();await tab(a,'week');ok(await has(a,'#week .step','5 servings'),'plan change reaches the owner');
await tab(g,'recipes');await g.click('#p-recipes header [data-a=new]');await g.fill('#f-name','Friend soup');await g.fill('#f-ing','1 leek');await g.click('#eds');await tab(a,'recipes');ok(await has(a,'#recipes','Friend soup'),'recipe added by the invited person reaches the owner');
await g.reload();ok(await has(g,'#recipes','Chili'),'shared recipes stay open after reload');
await g.click('#inv [data-a=mybox]');ok(await has(g,'#recipes','No recipes yet'),'back to own recipes, still separate');await g.click('#inv [data-a=openbox]');await has(g,'#recipes','Chili');
await a.click('#recipes [data-a=acct]');await a.click('[data-a=uninvite]');ok(await has(a,'#shm','no longer'),'owner removes them');
ok(await has(g,'#recipes','No recipes yet'),'removed person is sent back to their own');ok(!await g.locator('#inv .inv').count(),'and the offer is gone');
for(const[n,p]of Object.entries({a,p2,o,g}))ok(!p.errs.length,n+' no page errors '+p.errs.slice(0,3).join(' | '));
}catch(e){bad++;console.log('FAIL',e.message.slice(0,400))}
await b.close();console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0)
