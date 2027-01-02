import {chromium} from 'playwright-core';import fs from 'fs';
const U='http://127.0.0.1:5056/?emulator',mail='t'+Date.now()+'@example.com';let bad=0;
const ok=(c,t)=>{console.log(c?'ok  ':'FAIL',t);if(!c)bad++};
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const mk=async()=>{const c=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true});const p=await c.newPage();p.setDefaultTimeout(8000);await p.addInitScript(()=>new MutationObserver(()=>document.querySelectorAll('.cat [aria-expanded=false]').forEach(b=>b.click())).observe(document,{childList:true,subtree:true})); // every category open; groups.mjs checks the closing
  p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>m.type()=='error'&&!/Estimating resolution|diacritics|fonts|ERR_|Failed to load|Could not reach Cloud/.test(m.text())&&p.errs.push(m.text()));await p.route('https://accounts.google.com/**',r=>{const q=new URL(r.request().url()).searchParams;p.asked=q;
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
await a.click('nav [data-t=recipes]');await a.click('nav [data-t=settings]');ok(await a.locator('#acctw').textContent()==mail&&await a.locator('section:visible').count()==1&&await a.locator('nav [aria-current=page]').textContent()=='Settings','account and backup are in the Settings tab');await a.screenshot({path:'shots/acct.png'});const[d]=await Promise.all([a.waitForEvent('download'),a.click('[data-a=backup]')]);await d.saveAs('/tmp/bk.json');ok(Object.keys(JSON.parse(fs.readFileSync('/tmp/bk.json')).docs).length>=4,'backup file holds everything');await a.click('nav [data-t=recipes]');
await o.click('nav [data-t=settings]');await o.setInputFiles('#bfile','/tmp/bk.json');ok(await has(o,'#acctm','Loaded 2 recipes'),'backup loads');await o.click('nav [data-t=recipes]');ok(await has(o,'#recipes','Tacos'),'loaded recipes appear');
await o.click('nav [data-t=settings]');fs.writeFileSync('/tmp/junk.json','{}');await o.setInputFiles('#bfile','/tmp/junk.json');ok(await has(o,'#acctm','not a DN Recipes'),'wrong file is refused');
await o.click('[data-a=out]');ok(await o.waitForSelector('#signf:visible').then(()=>1,()=>0),'sign out');
// categories and filters, with recipes saved before categories existed
const c=await mk(),cm='c'+mail;await sign(c,cm);await has(c,'#recipes','No recipes yet');
const users=await(await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/demo-recipes/accounts:query',{method:'POST',headers:{authorization:'Bearer owner','content-type':'application/json'},body:'{}'})).json(),uid=users.userInfo.find(u=>u.email==cm).localId;
const old=(id,name,n,ing,one)=>fetch(`http://127.0.0.1:8080/v1/projects/demo-recipes/databases/(default)/documents/users/${uid}/recipes/${id}`,{method:'PATCH',headers:{authorization:'Bearer owner','content-type':'application/json'},body:JSON.stringify({fields:{name:{stringValue:name},servings:{integerValue:n},ingredients:{stringValue:ing},steps:{stringValue:''},sample:{booleanValue:false},created:{integerValue:1},...(one&&{category:{stringValue:one}})}})});
await old('o1','Old stew',6,'2 lb beef\n1 onion\n3 carrots\n1 potato\n1 leek\n1 turnip');await old('o2','Old toast',2,'2 slices bread\n1 tbsp butter');
ok(await has(c,'#recipes','Old stew')&&await has(c,'#recipes','Old toast')&&!await c.locator('#recipes .cat').count(),'older recipes show as a plain list');
const names=()=>c.locator('#recipes h3').allTextContents(),heads=async()=>(await c.locator('#recipes .cat').allTextContents()).map(x=>x.replace(/ \d+$/,'')),eq=(x,y)=>JSON.stringify(x)==JSON.stringify(y);
const add=async(n,cat,chip)=>{await c.click('#p-recipes header [data-a=new]');await c.fill('#f-name',n);await c.fill('#f-ing','1 egg\n1 cup milk');chip?await c.click(`#catb [data-k="${cat}"]`):await c.fill('#f-cat',cat);await c.click('#eds');await c.waitForSelector('#ed',{state:'hidden'});await has(c,'#recipes',n)};
await add('Pancakes','Breakfast',true);await add('Fajitas','Taco <night>');await add('Nachos',' taco   <NIGHT> ');await add('Omelet','breakfast');
ok(eq(await heads(),['Breakfast','Taco <night>','No category']),'grouped, own names kept, spellings joined '+await heads());ok(eq(await names(),['Omelet','Pancakes','Fajitas','Nachos','Old stew','Old toast']),'every recipe once, in order');
await c.screenshot({path:'shots/groups.png',fullPage:true});
await c.click('#findb');const f=(i,k,w='find')=>c.click(`#${w}f [data-i=${i}][data-k="${k}"]`);
await f('cat','breakfast');await f('cat','');ok(eq(await names(),['Omelet','Pancakes','Old stew','Old toast'])&&await has(c,'#findb','(2)'),'two categories at once');
await f('serv','5-99');ok(eq(await names(),['Old stew']),'serves filter');await c.screenshot({path:'shots/filters.png',fullPage:true});await f('size','5');ok(await has(c,'#recipes','No match'),'no match with filters');
await c.click('#recipes [data-a=nofilt]');ok((await names()).length==6&&await c.locator('#findb').textContent()=='Filters','clear filters');
await f('size','5');ok(!(await names()).includes('Old stew')&&(await names()).length==5,'ingredient count filter');await c.click('#recipes [data-a=nofilt]');
await c.fill('#find','onion beef');ok(eq(await names(),['Old stew']),'search words in any order');await c.fill('#find','night');ok(eq(await names(),['Fajitas','Nachos']),'search finds a category');await c.fill('#find','');
await tab(c,'week');await c.locator('[data-a=add]').first().click();ok(eq((await c.locator('#pickb .cat').allTextContents()).length,3),'choosing for a day is grouped');await c.click('#pfindb');await f('cat','breakfast','pfind');await c.screenshot({path:'shots/pick.png'});ok(await c.locator('#pickb .card').count()==2,'choosing for a day can be filtered');await c.locator('#pickb .card',{hasText:'Omelet'}).click();
await tab(c,'recipes');await f('plan','on');ok(eq(await names(),['Omelet']),'on the plan');await f('plan','off');ok((await names()).length==5&&!(await names()).includes('Omelet'),'not on the plan');await f('plan','off');
await c.locator('#recipes .card',{hasText:'Old stew'}).click();await c.click('#view [data-a=edit]');await c.click('#catb [data-k="Side dish"]');await c.screenshot({path:'shots/edit.png'});await c.click('#eds');await c.waitForSelector('#ed',{state:'hidden'});ok(await has(c,'#viewb','Serves 6 · Side dish'),'older recipe given a category');await c.click('#view [data-a=close]');
ok(eq(await heads(),['Breakfast','Side dish','Taco <night>','No category']),'and it moves to its group');
await c.click('nav [data-t=settings]');const[d2]=await Promise.all([c.waitForEvent('download'),c.click('[data-a=backup]')]);await d2.saveAs('/tmp/bk2.json');await c.click('nav [data-t=recipes]');
const c2=await mk();await sign(c2,'d'+mail);await has(c2,'#recipes','No recipes yet');await c2.click('nav [data-t=settings]');await c2.setInputFiles('#bfile','/tmp/bk2.json');await has(c2,'#acctm','Loaded 6');await c2.click('nav [data-t=recipes]');ok(await has(c2,'#recipes .cat','Taco <night>'),'backup keeps categories');
// several categories on one recipe; o3 was saved when a recipe had one
await old('o3','Old chili',4,'1 lb beef','Side dish');ok(await has(c,'#recipes .card','Old chili')&&eq(await heads(),['Breakfast','Side dish','Taco <night>','No category']),'a recipe with the older single category keeps it');
const openEdit=async n=>{await c.locator('#recipes .card',{hasText:n}).first().click();await c.click('#view [data-a=edit]')},saved=async()=>{await c.click('#eds');await c.waitForSelector('#ed',{state:'hidden'});await c.click('#view [data-a=close]')},chip=k=>c.click(`#catb [data-k="${k}"]`);
await openEdit('Old chili');ok(await c.getAttribute('#catb [data-k="Side dish"]','aria-pressed')=='true','and it is picked in the form');await chip('Beef');await c.fill('#f-cat','spicy, TACO <night>');await c.press('#f-cat','Enter');ok(await c.locator('#catb [aria-pressed=true]').count()==4&&!await c.inputValue('#f-cat'),'several picked and typed at once');await c.screenshot({path:'shots/edit.png'});await chip('Taco <night>');await saved();
await openEdit('Old stew');await chip('Chicken');await saved();
ok(eq(await heads(),['Breakfast','Side dish','Beef','Chicken','spicy','Taco <night>','No category'])&&(await names()).filter(n=>n=='Old chili').length==3,'listed under each of its categories '+await heads());
await f('cat','side dish');ok(eq(await names(),['Old chili','Old stew']),'filter by meal');await f('cat','beef');ok(eq(await names(),['Old chili'])&&eq(await heads(),['Side dish']),'meal and protein together, listed once');await f('cat','chicken');ok(eq(await names(),['Old chili','Old stew']),'either of two proteins');await c.click('#recipes [data-a=nofilt]');
await openEdit('Old chili');await chip('Beef');await c.click('#edx');ok(await has(c,'#err','unsaved'),'changed categories count as unsaved');await c.click('#edx');await c.click('#view [data-a=close]');ok((await heads()).includes('Beef'),'and are dropped with Discard');
await c.click('nav [data-t=settings]');const[d3]=await Promise.all([c.waitForEvent('download'),c.click('[data-a=backup]')]);await d3.saveAs('/tmp/bk3.json');await c.click('nav [data-t=recipes]');
await c2.click('nav [data-t=settings]');await c2.setInputFiles('#bfile','/tmp/bk3.json');await has(c2,'#acctm','Loaded 7');await c2.click('nav [data-t=recipes]');ok(await has(c2,'#recipes .card','Side dish, Beef, spicy'),'backup keeps every category');
// the text of a written recipe, sorted into the form
const val=i=>c2.inputValue('#f-'+i),card='Nana <b>rolls</b>\nServes 12\n2 cups flour\n1 tsp salt\nMix well and bake 20 minutes.';
await c2.click('#p-recipes header [data-a=new]');await c2.click('#scanb');
const draw=(t,bad)=>c2.evaluate(([t,bad])=>{const k=document.createElement('canvas');k.width=1200;k.height=900;const g=k.getContext('2d');g.fillStyle='#f4efe0';g.fillRect(0,0,1200,900);g.fillStyle='#222';g.font='40px Georgia,serif';t.split('\n').forEach((l,i)=>g.fillText(l,80,100+i*64));return k.toDataURL()},[t]).then(u=>Buffer.from(u.split(',')[1],'base64')),shot=(n,x)=>c2.setInputFiles('#f-shot',{name:n,mimeType:'image/png',buffer:x}),done=t=>c2.locator('#scanm',{hasText:t}).waitFor({timeout:30000}).then(()=>true,()=>false);
await shot('bad.png',Buffer.from('junk'));ok(await done('could not be opened')&&await c2.locator('#shot').isHidden(),'a file that is not a photo is explained');
await shot('blank.png',await draw(''));ok(await done('No recipe could be read')&&await c2.locator('#shoti').isVisible(),'a photo without a recipe is explained');
const outside=[];c2.on('request',q=>/^https?:/.test(q.url())&&!q.url().startsWith('http://127.0.0.1')&&outside.push(q.url()));
await shot('card.png',await draw('Lemon Rice\nServes 6\n2 cups rice\n1 lemon\nDirections\nBoil the rice, then add the lemon.'));ok(await done('Filled in')&&await c2.inputValue('#f-name')=='Lemon Rice'&&await c2.inputValue('#f-serv')=='6'&&await c2.inputValue('#f-ing')=='2 cups rice\n1 lemon'&&await c2.inputValue('#f-steps')=='Boil the rice, then add the lemon.','a photo of a printed recipe fills in the form');ok(!outside.filter(u=>!/fonts\.g/.test(u)).length,'and the photo goes nowhere '+outside);
await c2.screenshot({path:'shots/read.png'});await c2.click('#unscan');await c2.fill('#f-scan','');
await c2.context().grantPermissions(['clipboard-read','clipboard-write']);await c2.bringToFront();
const copyPic=async t=>c2.evaluate(async u=>{const b=await(await fetch(u)).blob();await navigator.clipboard.write([new ClipboardItem({'image/png':b})])},'data:image/png;base64,'+(await draw(t)).toString('base64'));
await copyPic('Plain Eggs\n2 eggs\nBoil the eggs for 8 minutes.');await c2.click('[data-a=paste]');ok(await done('Filled in')&&await c2.inputValue('#f-ing')=='2 eggs','pasting a picture with the button reads it');await c2.click('#unscan');await c2.fill('#f-scan','');
await c2.click('#f-scan');await c2.keyboard.press('Control+V');ok(await done('Filled in')&&await c2.inputValue('#f-ing')=='2 eggs','pasting a picture in the box reads it');await c2.click('#unscan');await c2.fill('#f-scan','');
await c2.evaluate(()=>navigator.clipboard.writeText('1 cup rice\nBoil it.'));await c2.click('[data-a=paste]');ok(await has(c2,'#scanm','Filled in')&&await c2.inputValue('#f-ing')=='1 cup rice','pasting text with the button fills in the form');
await c2.click('#unscan');await c2.fill('#f-scan','');await c2.click('#f-scan');await c2.keyboard.press('Control+V');ok(await c2.inputValue('#f-scan')=='1 cup rice\nBoil it.','text pastes in the box');await c2.fill('#f-scan','');
await c2.click('[data-a=sort]');ok(await has(c2,'#scanm','Scan or paste'),'an empty box is explained');await c2.screenshot({path:'shots/scan.png'});
await c2.fill('#f-scan',card);await c2.click('[data-a=sort]');ok(await has(c2,'#scanm','Filled in')&&await val('name')=='Nana <b>rolls</b>'&&await val('serv')=='12'&&await val('ing')=='2 cups flour\n1 tsp salt'&&await val('steps')=='Mix well and bake 20 minutes.','scanned text fills in the form');
await c2.screenshot({path:'shots/scanned.png'});ok(!await c2.locator('#recipes',{hasText:'Nana'}).count(),'nothing is saved yet');
await c2.click('#unscan');ok(await val('scan')==card&&!await val('ing')&&!await val('name')&&await val('serv')=='4','undo puts the text back');await c2.click('[data-a=sort]');
await c2.click('#scanb');await c2.fill('#f-scan','Ingredients\n1 egg');await c2.click('[data-a=sort]');ok(await has(c2,'#scanm','Added below')&&await val('ing')=='2 cups flour\n1 tsp salt\n1 egg'&&await val('serv')=='12','a second page is added, nothing is lost');
await c2.click('#eds');ok(await has(c2,'#recipes','Nana <b>rolls</b>'),'and it saves like any recipe');
// the same photo button with Google's AI, using a stand-in for it
await c2.evaluate(()=>{window.PHOTO_READER={models:['one','two']}});
let asks=[],answer=()=>({});await c2.route('https://firebasevertexai.googleapis.com/**',r=>{const q=r.request(),model=q.url().match(/models\/([^:]+)/)[1],x=answer(model);asks.push({model,body:q.postDataJSON(),auth:q.headers().authorization});
  r.fulfill({status:x.status||200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(x.status?{error:{code:x.status,message:'no'}}:{candidates:[{index:0,finishReason:'STOP',content:{role:'model',parts:[{text:JSON.stringify(x)}]}}]})})});
const rolls={name:'Nana <i>buns</i>',servings:12,ingredients:['For the dough:','2 cups flour','[?] tsp salt'],directions:['Mix.','Bake at 375 F.']},page=await draw('Lemon Rice\nServes 6\n2 cups rice\n1 lemon\nDirections\nBoil the rice, then add the lemon.');
await c2.click('#p-recipes header [data-a=new]');await c2.click('#scanb');ok(await has(c2,'#scanp','sent to Google'),'says where the photo goes');
answer=()=>({name:'',servings:0,ingredients:[],directions:[]});await shot('x.png',page);ok(await done('No recipe could be read'),'the AI finding no recipe is explained');
asks=[];answer=m=>m=='one'?{status:429}:rolls;await shot('x.png',page);ok(await done('marked [?]')&&await val('name')==rolls.name&&await val('serv')=='12'&&await val('ing')==rolls.ingredients.join('\n')&&await val('steps')=='Mix.\nBake at 375 F.','the AI fills in every field');
const im=asks[0].body.contents[0].parts.find(x=>x.inlineData).inlineData;ok(asks.map(x=>x.model).join()=='one,two'&&im.mimeType=='image/jpeg'&&/^Firebase .{20}/.test(asks[1].auth||''),'past one limit the next model is asked, as the signed-in account');
await c2.click('#unscan');ok(!await val('ing')&&(await val('scan')).includes('2 cups flour'),'undo works for it too');await c2.fill('#f-scan','');
answer=()=>({status:429});await shot('x.png',page);ok(await done('free limit for now')&&await val('name')=='Lemon Rice','past every limit the device reads it');await c2.click('#edx');await c2.click('#edx');
// offline: change, reload without a connection, reconnect
await a.evaluate(()=>navigator.serviceWorker.ready);await a.reload();await has(a,'#recipes','Chili');await tab(a,'shop');await has(a,'#shop','onion');
await a.context().setOffline(true);ok(await has(a,'#net','offline'),'offline notice');await a.fill('#extra','2 lemons');await a.press('#extra','Enter');ok(await has(a,'#shop','Lemons'),'offline add');await a.waitForTimeout(+(process.env.W??500)); // Firestore stores the change a moment after showing it. W=0 reloads at once and loses it now and then.
await a.reload();ok(await has(a,'#recipes','Chili'),'opens offline after reload');await tab(a,'shop');ok(await has(a,'#shop','Lemons'),'offline change kept after reload');
ok(!await p2.locator('#shop',{hasText:'Lemons'}).count(),'not on other device yet');
await a.context().setOffline(false);ok(await p2.locator('#shop',{hasText:'Lemons'}).waitFor({timeout:30000}).then(()=>1,()=>0),'sent after reconnect');
// sharing by email: a owns, g is invited, o is not
const friend='g'+mail,g=await mk();await sign(g,friend);await has(g,'#recipes','No recipes yet');
await tab(a,'recipes');await a.click('nav [data-t=settings]');await a.fill('#sh-e',mail);await a.click('#shi');ok(await has(a,'#shm','your own account'),'cannot invite yourself');
await a.fill('#sh-e',' '+friend.toUpperCase());await a.click('#shi');ok(await has(a,'#shm','is invited'),'invite by email');ok(await has(a,'#shl',friend),'invited person is listed');await a.screenshot({path:'shots/invite.png'});
ok(await has(g,'#inv',mail),'invited person sees the offer live');ok(!await g.locator('#recipes',{hasText:'Chili'}).count(),'and nothing opens by itself');await g.screenshot({path:'shots/offer.png'});
await g.click('#inv [data-a=openbox]');ok(await has(g,'#recipes','Chili'),'invited person opens the recipes');await g.screenshot({path:'shots/shared.png'});
await a.click('nav [data-t=recipes]');await tab(a,'shop');await tab(g,'shop');ok(await has(g,'#shop .amt','3 lb'),'sees the same list');
const row=(p,t)=>p.locator('#shop .item',{hasText:t}).locator('.tick'),on=(p,t)=>p.locator('#shop .item:has([aria-checked=true])',{hasText:t}).waitFor({timeout:15000}).then(()=>1,()=>0);
if(await row(a,'Onion').getAttribute('aria-checked')=='true')await row(a,'Onion').click();await g.locator('#shop .item:has([aria-checked=false])',{hasText:'Onion'}).waitFor();
await a.context().setOffline(true);await row(a,'Lemons').click();await a.fill('#extra','5 limes');await a.press('#extra','Enter');await row(g,'Onion').click();await g.fill('#extra','bread');await g.press('#extra','Enter');await g.waitForTimeout(500);await a.context().setOffline(false);
ok(await on(g,'Lemons')&&await on(a,'Onion')&&await on(g,'Onion')&&await on(a,'Lemons'),'ticks made apart are both kept');ok(await has(a,'#shop','Bread')&&await has(g,'#shop','Limes')&&await has(a,'#shop','Limes'),'items added apart are both kept');
await row(g,'Lemons').click();ok(await a.locator('#shop .item:has([aria-checked=false])',{hasText:'Lemons'}).waitFor().then(()=>1,()=>0),'untick reaches the owner');
await tab(g,'week');await g.locator('[data-a=more]').first().click();await tab(a,'week');ok(await has(a,'#week .step','5 servings'),'plan change reaches the owner');
await tab(g,'recipes');await g.click('#p-recipes header [data-a=new]');await g.fill('#f-name','Friend soup');await g.fill('#f-ing','1 leek');await g.click('#eds');await tab(a,'recipes');ok(await has(a,'#recipes','Friend soup'),'recipe added by the invited person reaches the owner');
await g.reload();ok(await has(g,'#recipes','Chili'),'shared recipes stay open after reload');
await g.click('#inv [data-a=mybox]');ok(await has(g,'#recipes','No recipes yet'),'back to own recipes, still separate');await g.click('#inv [data-a=openbox]');await has(g,'#recipes','Chili');
await a.click('nav [data-t=settings]');await a.click('[data-a=uninvite]');ok(await has(a,'#shm','no longer'),'owner removes them');
ok(await has(g,'#recipes','No recipes yet'),'removed person is sent back to their own');ok(!await g.locator('#inv .inv').count(),'and the offer is gone');
for(const[n,p]of Object.entries({a,p2,o,c,c2,g}))ok(!p.errs.length,n+' no page errors '+p.errs.slice(0,3).join(' | '));
}catch(e){bad++;console.log('FAIL',e.message.slice(0,400))}
await b.close();console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0)
