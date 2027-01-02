// Shopping list: ticked items move to Pulled, and back; names open the recipe. Same emulator and testsite/ as e2e.mjs.
import {chromium} from 'playwright-core';import fs from 'fs';
const U='http://127.0.0.1:5056/?emulator',run=Date.now();let bad=0;const ok=(c,t)=>{console.log(c?'ok  ':'FAIL',t);if(!c)bad++};
fs.mkdirSync('shots',{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const mk=async who=>{const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();p.setDefaultTimeout(8000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.route('https://accounts.google.com/**',r=>{const q=new URL(r.request().url()).searchParams,e=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),n=Math.floor(Date.now()/1e3);
    r.fulfill({status:302,headers:{location:q.get('redirect_uri')+'?emulator#id_token='+e({alg:'none',typ:'JWT'})+'.'+e({iss:'https://accounts.google.com',aud:q.get('client_id'),sub:who,email:who,email_verified:true,nonce:q.get('nonce'),iat:n,exp:n+3600})+'.&state='+q.get('state')}})});
  await p.goto(U);await p.click('#signb');await p.locator('#recipes .none, #recipes .card').first().waitFor();await p.click('nav [data-t=shop]');return p};
// what the list shows, top to bottom: {heading: [names]}
const list=p=>p.evaluate(()=>{const o={};let h;for(const e of document.querySelectorAll('#shop .grp,#shop .what b')){if(e.matches('.grp'))o[h=e.textContent]=[];else o[h].push(e.textContent)}return o});
const until=async f=>{for(let i=0;i<50;i++){if(await f())return true;await new Promise(r=>setTimeout(r,150))}return false};
const pulled=(p,...n)=>until(async()=>{const l=await list(p),k=Object.keys(l);return JSON.stringify(l.Pulled||[])==JSON.stringify(n)&&(!n.length||k.at(-1)=='Pulled')&&k.filter(x=>x!='Pulled').every(x=>l[x].length&&!l[x].some(y=>n.includes(y)))});
const tap=(p,t)=>p.locator('#shop .item',{hasText:t}).locator('.tick').click();
try{
const who='p'+run+'@example.com',a=await mk(who);
for(const x of['2 lemons','1 onion','2 lb ground beef','1 cup milk']){await a.fill('#extra',x);await a.press('#extra','Enter')}
ok(await until(async()=>await a.locator('#shop .tick').count()==4)&&await pulled(a),'no Pulled section until something is ticked');
await a.waitForTimeout(500); // four quick additions settle a moment after showing
const all=Object.values(await list(a)).flat(),[lemon,onion,milk]=[/lemon/i,/onion/i,/milk/i].map(r=>all.find(x=>r.test(x)));
await tap(a,lemon);ok(await pulled(a,lemon),'a ticked item moves to Pulled, at the bottom');
await tap(a,milk);ok(await pulled(a,milk,lemon),'the latest one is first, and an empty aisle loses its heading');
ok(await a.locator('#prog').textContent()=='2 of 4 pulled','progress counts pulled items');await a.screenshot({path:'shots/pulled.png'});
const c=await mk(who);ok(await pulled(c,milk,lemon),'the same on a second device');
await tap(c,milk);ok(await pulled(a,lemon)&&(await list(a))[Object.keys(await list(a)).find(k=>k!='Pulled')].length>0,'unticking moves it back, on both devices');
await tap(a,onion);await a.waitForTimeout(500);await a.reload();await a.click('nav [data-t=shop]');ok(await pulled(a,onion,lemon),'kept after a reload');
await tap(a,milk);await tap(a,/beef/i);ok(await until(async()=>/Everything on your list is pulled/.test(await a.textContent('#shop'))&&Object.keys(await list(a)).join()=='Pulled'),'says so when everything is pulled');await a.screenshot({path:'shots/pulled-all.png'});
await a.click('[data-a=untick]');ok(await pulled(a),'Untick everything empties Pulled');await a.click('#toast button');ok(await until(async()=>(await list(a)).Pulled?.length==4),'and Undo fills it again');
// names and recipes
fs.writeFileSync('/tmp/pulled-book.json',JSON.stringify({app:'dn-recipes',version:1,docs:{'recipes/tacos':{name:'Tacos',servings:4,ingredients:'1 lb ground beef\n3 limes',steps:'',created:1},'recipes/chili':{name:'Chili',servings:4,ingredients:'1 lb ground beef\n2 cups kidney beans',steps:'',created:1}}}));
await a.click('nav [data-t=settings]');await a.setInputFiles('#bfile','/tmp/pulled-book.json');await a.locator('#acctm',{hasText:'Loaded'}).waitFor();await a.click('nav [data-t=week]');
for(const n of['Tacos','Chili']){await a.locator('[data-a=add]').first().click();await a.locator('#pickb .card',{hasText:n}).first().click()}
await a.click('nav [data-t=shop]');await a.click('[data-a=untick]');await until(async()=>!(await list(a)).Pulled);
const name=(p,t)=>p.locator('#shop .item',{hasText:t}).locator('.what'),open=(p,s)=>p.locator(s).evaluate(e=>e.open),ticks=p=>p.locator('#shop [aria-checked=true]').count();
await a.screenshot({path:'shots/pulled-names.png'});
await name(a,/lime/i).click();ok(await open(a,'#view')&&/Tacos/.test(await a.textContent('#viewb'))&&!await ticks(a),'tapping a name opens its recipe and ticks nothing');await a.click('#view [data-a=close]');ok(await a.isVisible('#p-shop'),'closing it returns to the list');
await name(a,/beef/i).click();ok(await open(a,'#recs')&&!await open(a,'#view')&&await a.locator('#recsb .card').count()==2,'an ingredient of two recipes asks which');await a.screenshot({path:'shots/pulled-which.png'});
await a.locator('#recsb .card',{hasText:'Chili'}).click();ok(!await open(a,'#recs')&&await open(a,'#view')&&/Chili/.test(await a.textContent('#viewb')),'and opens the chosen one');await a.click('#view [data-a=close]');
await name(a,/lemon/i).click();ok(!await open(a,'#view')&&!await open(a,'#recs')&&!await ticks(a),'the name of an item typed in does nothing');
const bx=await a.locator('#shop .item',{hasText:/lime/i}).locator('.tick').boundingBox();ok(bx.width>=44&&bx.height>=44&&bx.x>=0,'the box is easy to hit '+Math.round(bx.width)+'x'+Math.round(bx.height));
await a.locator('#shop .item',{hasText:/lime/i}).locator('.tick').click();ok(await until(async()=>/lime/i.test((await list(a)).Pulled?.[0]))&&!await open(a,'#view'),'the box ticks without opening anything');
await name(a,/lime/i).click();ok(await open(a,'#view'),'names in Pulled open the recipe too');await a.click('#view [data-a=close]');await a.screenshot({path:'shots/pulled-both.png'});
await a.setViewportSize({width:320,height:640});ok(await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'fits a small phone');
ok(!a.errs.length&&!c.errs.length,'no page errors '+[...a.errs,...c.errs].join(' | '));
}catch(e){bad++;console.log('FAIL',e.message.slice(0,400))}
await b.close();console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0)
