// Favorite stars: marking, filtering, syncing, sharing, editing, deleting and backups. Same emulator and testsite/ as e2e.mjs.
import {chromium} from 'playwright-core';import fs from 'fs';
const U='http://127.0.0.1:5056/?emulator',run=Date.now();let bad=0;const ok=(c,t)=>{console.log(c?'ok  ':'FAIL',t);if(!c)bad++};
fs.mkdirSync('shots',{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const mk=async who=>{const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,acceptDownloads:true})).newPage();p.setDefaultTimeout(8000);p.errs=[];await p.addInitScript(()=>new MutationObserver(()=>document.querySelectorAll('.cat [aria-expanded=false]').forEach(b=>b.click())).observe(document,{childList:true,subtree:true})); // every category open; groups.mjs checks the closing
  p.on('pageerror',e=>p.errs.push(e.message));
  await p.route('https://accounts.google.com/**',r=>{const q=new URL(r.request().url()).searchParams,e=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),n=Math.floor(Date.now()/1e3);
    r.fulfill({status:302,headers:{location:q.get('redirect_uri')+'?emulator#id_token='+e({alg:'none',typ:'JWT'})+'.'+e({iss:'https://accounts.google.com',aud:q.get('client_id'),sub:who,email:who,email_verified:true,nonce:q.get('nonce'),iat:n,exp:n+3600})+'.&state='+q.get('state')}})});
  await p.goto(U);await p.click('#signb');await p.locator('#recipes .none, #recipes .card').first().waitFor();return p};
const has=(p,sel,t)=>p.locator(sel,t?{hasText:t}:{}).first().waitFor().then(()=>true,()=>false);
const until=async f=>{for(let i=0;i<50;i++){if(await f())return true;await new Promise(r=>setTimeout(r,150))}return false};
const star=(p,n)=>p.locator(`#recipes [aria-label="Favorite ${n}"]`).first(),on=async(p,n)=>await star(p,n).getAttribute('aria-pressed')=='true';
const names=(p,w='recipes')=>p.locator(`#${w} .card h3`).allTextContents(),eq=(x,y)=>JSON.stringify(x)==JSON.stringify(y);
const tab=(p,t)=>p.click(`nav [data-t=${t}]`),load=async(p,f)=>{await tab(p,'settings');await p.setInputFiles('#bfile',f);const r=await has(p,'#acctm','Loaded');await tab(p,'recipes');return r};
const file=(f,docs)=>fs.writeFileSync(f,JSON.stringify({app:'dn-recipes',version:1,docs}));
const rec=(name,categories,ingredients,servings=4)=>({name,categories,servings,ingredients,steps:'',created:1});
const book={'recipes/chili':rec('Chili',['Side dish','Beef'],'2 lb ground beef\n2 tomatoes\n1 onion',6),'recipes/pancakes':rec('Pancakes',['Breakfast'],'2 cups flour\n2 eggs\n1 cup milk'),'recipes/soup':rec('Green soup',['Side dish'],'1 bunch kale\n2 potatoes'),'recipes/salmon':rec('Baked salmon',['Side dish','Seafood'],'1 lb salmon\n1 lemon',2)};
try{
const am='a'+run+'@example.com',gm='g'+run+'@example.com',a=await mk(am);file('/tmp/fav-book.json',book);ok(await load(a,'/tmp/fav-book.json'),'recipes loaded');await has(a,'#recipes .card','Chili');
await a.click('#finds');ok(await has(a,'#recipes','No favorites yet'),'says how to start when nothing has a star');await a.click('#recipes [data-a=nofilt]');
await star(a,'Chili').click();await star(a,'Pancakes').click();
ok(await on(a,'Chili')&&await on(a,'Pancakes')&&!await on(a,'Green soup')&&!await a.locator('#view').isVisible(),'stars go on without opening the recipe');
ok(await a.locator('#recipes [aria-label="Favorite Chili"][aria-pressed=true]').count()==2,'a recipe in two categories shows its star in both');await a.screenshot({path:'shots/fav-list.png'});
await a.click('#finds');ok(eq([...new Set(await names(a))].sort(),['Chili','Pancakes'])&&await has(a,'#recipes .found','2 of 4')&&await a.locator('#findb').textContent()=='Filters','one tap shows only favorites');await a.screenshot({path:'shots/fav-only.png'});
await a.click('#findb');await a.click('#findf [data-k=beef]');ok(eq(await names(a),['Chili']),'works together with the other filters');await a.click('#recipes [data-a=nofilt]');await a.click('#findb');ok((await names(a)).length==6&&await a.getAttribute('#finds','aria-pressed')=='false','clear filters');
await a.click('#finds');await star(a,'Pancakes').click();ok(!(await names(a)).includes('Pancakes'),'taking a star off removes it from favorites');await a.click('#toast button');ok(await until(async()=>(await names(a)).includes('Pancakes')),'and Undo brings it back');await a.click('#finds');
await a.locator('#recipes .card',{hasText:'Green soup'}).first().click();await a.click('#viewf');ok(await a.getAttribute('#viewf','aria-pressed')=='true','star on the open recipe');await a.screenshot({path:'shots/fav-open.png'});
await a.click('#view [data-a=edit]');await a.fill('#f-name','Kale soup');await a.click('#eds');await a.waitForSelector('#ed',{state:'hidden'});ok(await has(a,'#viewb','Kale soup')&&await a.getAttribute('#viewf','aria-pressed')=='true','editing keeps the star');await a.click('#view [data-a=close]');
await tab(a,'week');await a.locator('[data-a=add]').first().click();ok(await a.locator('#pickb .card').count()==6&&await a.locator('#pickb .star.on').count()==4,'stars show when choosing for a day');await a.click('#pfinds');ok(eq([...new Set(await names(a,'pickb'))].sort(),['Chili','Kale soup','Pancakes']),'and favorites can be picked from there');await a.click('#pick [data-a=close]');await tab(a,'recipes');
await load(a,'/tmp/fav-book.json');ok(await has(a,'#recipes .card','Green soup')&&await on(a,'Chili')&&await on(a,'Green soup'),'loading the recipes again keeps the stars');
await tab(a,'settings');const[d]=await Promise.all([a.waitForEvent('download'),a.click('[data-a=backup]')]);await d.saveAs('/tmp/fav-bk.json');await tab(a,'recipes');
const g=await mk(gm);await load(g,'/tmp/fav-book.json');await has(g,'#recipes .card','Chili');await star(g,'Baked salmon').click();await load(g,'/tmp/fav-bk.json');
ok(await until(async()=>await on(g,'Chili')&&await on(g,'Baked salmon')),'a backup brings its stars and adds them to the ones already there');
await tab(a,'settings');await a.fill('#sh-e',gm);await a.click('#shi');await has(a,'#shm','is invited');await tab(a,'recipes');await g.click('#inv [data-a=openbox]');
ok(await until(async()=>await star(g,'Chili').count()&&await on(g,'Chili')&&!await on(g,'Baked salmon')),'an invited person sees the shared stars, not their own');
await a.context().setOffline(true);await star(a,'Baked salmon').click();await star(g,'Chili').click();await g.waitForTimeout(500);await a.context().setOffline(false);
ok(await until(async()=>await on(g,'Baked salmon')&&!await on(a,'Chili')&&await on(a,'Baked salmon')&&!await on(g,'Chili')),'stars changed by two people at once are both kept');
await a.reload();ok(await has(a,'#recipes .card','Chili')&&await until(()=>on(a,'Baked salmon')),'stars are there after a reload');
await a.setViewportSize({width:320,height:640});ok(await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'fits a small phone');await a.screenshot({path:'shots/fav-small.png'});
ok(!a.errs.length&&!g.errs.length,'no page errors '+[...a.errs,...g.errs].join(' | '));
}catch(e){bad++;console.log('FAIL',e.message.slice(0,400))}
await b.close();console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0)
