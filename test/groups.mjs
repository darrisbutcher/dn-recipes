// Category groups that open and close, and the categories that were taken out. Same emulator and testsite/ as e2e.mjs.
import {chromium} from 'playwright-core';import fs from 'fs';
const U='http://127.0.0.1:5056/?emulator',run=Date.now();let bad=0;const ok=(c,t)=>{console.log(c?'ok  ':'FAIL',t);if(!c)bad++};
fs.mkdirSync('shots',{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'}),who='k'+run+'@example.com';
const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,acceptDownloads:true})).newPage();p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('https://accounts.google.com/**',r=>{const q=new URL(r.request().url()).searchParams,e=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),n=Math.floor(Date.now()/1e3);
  r.fulfill({status:302,headers:{location:q.get('redirect_uri')+'?emulator#id_token='+e({alg:'none',typ:'JWT'})+'.'+e({iss:'https://accounts.google.com',aud:q.get('client_id'),sub:who,email:who,email_verified:true,nonce:q.get('nonce'),iat:n,exp:n+3600})+'.&state='+q.get('state')}})});
const eq=(x,y)=>JSON.stringify(x)==JSON.stringify(y),names=(w='recipes')=>p.locator(`#${w} .card h3`).allTextContents(),heads=async(w='recipes')=>(await p.locator(`#${w} .cat`).allTextContents()).map(x=>x.replace(/\s+/g,' ').trim());
const grp=(k,w='recipes')=>p.locator(`#${w} .cat [data-k="${k}"]`),tab=t=>p.click(`nav [data-t=${t}]`),has=(sel,t)=>p.locator(sel,{hasText:t}).first().waitFor().then(()=>true,()=>false);
const rec=(name,categories,ingredients)=>({name,categories,servings:4,ingredients,steps:'',created:1});
const{categories:_,...single}=rec('Old chili',[],'1 lb beef');
fs.writeFileSync('/tmp/groups.json',JSON.stringify({app:'dn-recipes',version:1,docs:{'recipes/a':rec('Pancakes',['Breakfast'],'2 eggs\n1 cup milk'),'recipes/b':rec('Beef stew',['Dinner','Beef'],'2 lb beef\n3 carrots'),'recipes/c':rec('Bean dip',['Appetizer'],'1 can beans'),'recipes/d':rec('Club sandwich',['LUNCH','dinner'],'2 slices bread\n1 tomato'),'recipes/e':rec('Brownies',['Dessert','Cookies'],'1 cup sugar\n1 cup flour'),'recipes/f':{...single,category:'Dinner'}}}));
try{
await p.goto(U);await p.click('#signb');await has('#recipes','No recipes yet');await tab('settings');await p.setInputFiles('#bfile','/tmp/groups.json');await has('#acctm','Loaded 6');await tab('recipes');
ok(await has('#recipes .cat','No category')&&eq(await heads(),['Breakfast 1','Dessert 1','Beef 1','Cookies 1','No category 3']),'removed categories do not come back from a file '+await heads());
ok(!(await names()).length,'every category starts closed');await p.screenshot({path:'shots/groups-closed.png'});
await grp('').click();ok(eq(await names(),['Bean dip','Club sandwich','Old chili']),'recipes that only had a removed category are under No category');
await grp('beef').click();ok(eq(await names(),['Beef stew','Bean dip','Club sandwich','Old chili'])&&!(await p.locator('#recipes').textContent()).includes('Dinner'),'several can be open, and the removed name is not shown');await p.screenshot({path:'shots/groups-open.png'});
await grp('').focus();await p.keyboard.press('Enter');ok(eq(await names(),['Beef stew'])&&await p.evaluate(()=>document.activeElement.dataset.k)==='','closes again, and keeps the keyboard in place');
await p.locator('#recipes .card',{hasText:'Beef stew'}).click();await p.click('#view [data-a=close]');await tab('week');await tab('recipes');ok(eq(await names(),['Beef stew']),'stays as it was after looking at a recipe');
await p.fill('#find','dip');ok(eq(await names(),['Bean dip']),'a search shows what it found');await grp('').click();ok(!(await names()).length,'and can be closed');await p.fill('#find','');ok(eq(await names(),['Beef stew']),'clearing the search goes back to how it was');
await p.click('#findb');ok(!/Lunch|Dinner|Appetizer/i.test(await p.locator('#findf').textContent()),'removed categories are not among the filters');await p.click('#findf [data-k=dessert]');ok(eq(await names(),['Brownies']),'a filter shows what it found');await p.click('#recipes [data-a=nofilt]');await p.click('#findb');
await p.locator('#recipes .card',{hasText:'Beef stew'}).click();await p.click('#view [data-a=edit]');ok(!/Lunch|Dinner|Appetizer/i.test(await p.locator('#catb').textContent()),'nor in the recipe form');
await p.fill('#f-cat','Dinner, Spicy');await p.press('#f-cat','Enter');ok(await has('#toast','not used any more')&&eq(await p.locator('#catb [aria-pressed=true]').allTextContents(),['Beef','Spicy']),'typing a removed one is explained');await p.click('#eds');await p.waitForSelector('#ed',{state:'hidden'});ok(await has('#viewb','Beef, Spicy'),'the rest is saved');await p.click('#view [data-a=close]');
await tab('week');await p.locator('[data-a=add]').first().click();ok((await heads('pickb')).length==6&&!(await names('pickb')).length,'closed too when choosing for a day');await grp('breakfast','pickb').click();await p.locator('#pickb .card',{hasText:'Pancakes'}).click();ok(await has('#week .meal','Pancakes'),'and a recipe can be picked from one');
await tab('recipes');await p.setViewportSize({width:320,height:640});ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'fits a small phone');
ok(!errs.length,'no page errors '+errs.join(' | '));
}catch(e){bad++;console.log('FAIL',e.message.slice(0,400))}
await b.close();console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0)
