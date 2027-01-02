// Cooking for more people on the recipe page. Same emulator and testsite/ as e2e.mjs.
import {chromium} from 'playwright-core';import fs from 'fs';
const U='http://127.0.0.1:5056/?emulator',who='s'+Date.now()+'@example.com';let bad=0;const ok=(c,t)=>{console.log(c?'ok  ':'FAIL',t);if(!c)bad++};
fs.mkdirSync('shots',{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'}),p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage(),errs=[];p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>new MutationObserver(()=>document.querySelectorAll('.cat [aria-expanded=false]').forEach(b=>b.click())).observe(document,{childList:true,subtree:true}));
await p.route('https://accounts.google.com/**',r=>{const q=new URL(r.request().url()).searchParams,e=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),n=Math.floor(Date.now()/1e3);
  r.fulfill({status:302,headers:{location:q.get('redirect_uri')+'?emulator#id_token='+e({alg:'none',typ:'JWT'})+'.'+e({iss:'https://accounts.google.com',aud:q.get('client_id'),sub:who,email:who,email_verified:true,nonce:q.get('nonce'),iat:n,exp:n+3600})+'.&state='+q.get('state')}})});
const rec=(name,servings,ingredients,steps)=>({name,categories:['Beef'],servings,ingredients,steps,created:1});
fs.writeFileSync('/tmp/scale-book.json',JSON.stringify({app:'dn-recipes',version:1,docs:{'recipes/chili':rec('Weeknight Chili',4,'1 lb. 90% lean ground beef\n1 large onion, diced\n2-3 cloves garlic\n1 14.5 oz can diced tomatoes\n1 1/3 C beef broth\n½ tsp cumin\nsalt to taste','Brown the beef with the onion for 8 minutes.\nAdd 1 C of the broth and simmer.'),'recipes/stew':rec('Stew',30,'2 lb beef','')}}));
const has=(sel,t)=>p.locator(sel,t?{hasText:t}:{}).first().waitFor().then(()=>true,()=>false),chips=()=>p.locator('#viewb .serv button').allTextContents(),on=()=>p.locator('#viewb .serv [aria-pressed=true]').textContent(),lines=()=>p.locator('#viewb .ing li').allTextContents(),eq=(x,y)=>JSON.stringify(x)==JSON.stringify(y);
const open=n=>p.locator('#recipes .card',{hasText:n}).first().click(),pick=n=>p.locator('#viewb .serv button',{hasText:new RegExp('^'+n+'$')}).click();
try{
await p.goto(U);await p.click('#signb');await p.locator('#recipes .none, #recipes .card').first().waitFor();
await p.click('nav [data-t=settings]');await p.setInputFiles('#bfile','/tmp/scale-book.json');await has('#acctm','Loaded');await p.click('nav [data-t=recipes]');await has('#recipes .card','Chili');
await open('Chili');const as=await lines();ok(eq(await chips(),['4','8','12','16'])&&await on()=='4','a recipe for 4 offers 4, 8, 12 and 16');ok(as[0]=='1 lb. 90% lean ground beef'&&!await p.locator('#viewb',{hasText:'still for'}).count(),'opens as written');
await pick(8);ok(await on()=='8'&&eq(await lines(),['2 lb. 90% lean ground beef','2 large onion, diced','4-6 cloves garlic','2 14.5 oz cans diced tomatoes','2⅔ C beef broth','1 tsp cumin','salt to taste']),'8 doubles the amounts');
ok(await has('#viewb','Ingredients for 8')&&await has('#viewb','still for 4'),'says what the amounts and the directions are for');ok(await p.evaluate(()=>document.activeElement.dataset.k=='2'),'the tapped choice keeps its place');await p.screenshot({path:'shots/serv-8.png'});
await p.locator('#viewb .days button').first().click();ok(await has('#toast','for 8'),'adding it to the plan says it is for 8');
await pick(4);ok(eq(await lines(),as),'and back to the original');await p.click('#view [data-a=edit]');ok(await p.inputValue('#f-serv')=='4'&&(await p.inputValue('#f-ing')).startsWith('1 lb. 90%'),'the saved recipe is not changed');await p.click('#edx');await pick(16);await p.click('#view [data-a=close]');
await open('Chili');ok(await on()=='4','opens at the original again');await p.click('#view [data-a=close]');
await p.click('nav [data-t=shop]');ok(await has('#shop .item','2 lb')&&await has('#shop .item','2⅔ cups')||await has('#shop .item','2 2/3 cups'),'the shopping list buys for 8');await p.click('nav [data-t=recipes]');
await open('Stew');ok(eq(await chips(),['30','60','90','120']),'steps follow the recipe');await pick(120);await p.locator('#viewb .days button').nth(1).click();ok(await has('#toast','for 99'),'the plan stops at 99');
await p.setViewportSize({width:320,height:640});ok(await p.evaluate(()=>document.querySelector('#view').scrollWidth<=innerWidth),'fits a small phone');
ok(!errs.length,'no page errors '+errs.join(' | '));
}catch(e){bad++;console.log('FAIL',e.message.slice(0,400))}
await b.close();console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0)
