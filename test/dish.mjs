// Photos of the finished dish: adding, changing, removing, syncing, sharing, deleting and backups. Same emulator and testsite/ as e2e.mjs.
import {chromium} from 'playwright-core';import fs from 'fs';
const U='http://127.0.0.1:5056/?emulator',run=Date.now();let bad=0;const ok=(c,t)=>{console.log(c?'ok  ':'FAIL',t);if(!c)bad++};
fs.mkdirSync('shots',{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const mk=async who=>{const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,acceptDownloads:true})).newPage();p.setDefaultTimeout(8000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.route('https://accounts.google.com/**',r=>{const q=new URL(r.request().url()).searchParams,e=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),n=Math.floor(Date.now()/1e3);
    r.fulfill({status:302,headers:{location:q.get('redirect_uri')+'?emulator#id_token='+e({alg:'none',typ:'JWT'})+'.'+e({iss:'https://accounts.google.com',aud:q.get('client_id'),sub:who,email:who,email_verified:true,nonce:q.get('nonce'),iat:n,exp:n+3600})+'.&state='+q.get('state')}})});
  await p.goto(U);await p.click('#signb');await p.locator('#recipes .none').waitFor();return p};
const has=(p,sel,t)=>p.locator(sel,t?{hasText:t}:{}).first().waitFor().then(()=>true,()=>false),gone=(p,sel)=>p.locator(sel).first().waitFor({state:'detached'}).then(()=>true,()=>false);
const until=async f=>{for(let i=0;i<40;i++){if(await f())return true;await new Promise(r=>setTimeout(r,150))}return false};
const wide=(p,sel)=>p.evaluate(s=>document.querySelector(s)?.naturalWidth||0,sel);
// a phone-sized picture, 3024 x 4032, and a smaller red one
const art=await b.newPage({viewport:{width:1512,height:2016},deviceScaleFactor:2});
const dots=[...Array(150)].map((_,i)=>{const a=i*2.4,r=Math.sqrt(i)*36;return`<ellipse cx="${756+Math.cos(a)*r}" cy="${1000+Math.sin(a)*r}" rx="${40+i%5*9}" ry="${26+i%3*8}" transform="rotate(${i*47} ${756+Math.cos(a)*r} ${1000+Math.sin(a)*r})" fill="${['#b5371f','#7d3f28','#d9a05b','#4f9a3a','#f1c84c'][i%5]}"/>`}).join('');
await art.setContent(`<body style="margin:0;background:repeating-linear-gradient(92deg,#8a5a35 0 60px,#7b4f2e 60px 66px,#946340 66px 150px)"><svg width="1512" height="2016"><circle cx="770" cy="1030" r="640" fill="#0005"/><circle cx="756" cy="1000" r="630" fill="#f4efe6"/><circle cx="756" cy="1000" r="490" fill="#8f2f1c"/>${dots}</svg>`);
await art.screenshot({path:'/tmp/dish.jpg',type:'jpeg',quality:95});await art.setViewportSize({width:300,height:200});await art.setContent('<body style="background:#c00">');await art.screenshot({path:'/tmp/red.png'});await art.close();fs.writeFileSync('/tmp/not.jpg','no picture');
const add=async(p,n)=>{await p.click('#p-recipes header [data-a=new]');await p.fill('#f-name',n);await p.fill('#f-ing','2 lb ground beef\n2 onions')},save=async p=>{await p.click('#eds');await p.waitForSelector('#ed',{state:'hidden'})};
const open=(p,n)=>p.locator('#recipes .card',{hasText:n}).click(),shut=p=>p.click('#view [data-a=close]'),edit=p=>p.click('#view [data-a=edit]');
const sized=p=>p.waitForFunction(()=>!document.querySelector('#dishi').hidden&&!document.querySelector('#eds').disabled);
const backup=async(p,f)=>{await p.click('#recipes [data-a=acct]');const[d]=await Promise.all([p.waitForEvent('download'),p.click('[data-a=backup]')]);await d.saveAs(f);await has(p,'#acctm','made');await p.click('#acct [data-a=close]');return JSON.parse(fs.readFileSync(f)).docs};
const load=async(p,f)=>{await p.click('#recipes [data-a=acct]');await p.setInputFiles('#bfile',f);const r=await has(p,'#acctm','Loaded');await p.click('#acct [data-a=close]');return r};
try{
const am='a'+run+'@example.com',gm='g'+run+'@example.com',a=await mk(am);
await add(a,'Plain soup');await save(a);await add(a,'Chili');
await a.setInputFiles('#f-dish','/tmp/not.jpg');ok(await has(a,'#dishm','could not be opened'),'a file that is no picture is explained');
await a.setInputFiles('#f-dish','/tmp/dish.jpg');await sized(a);ok(await a.locator('#scan').isHidden()&&await a.inputValue('#f-name')=='Chili','the dish photo leaves the written recipe alone');
await a.locator('#dishi').scrollIntoViewIfNeeded();await a.screenshot({path:'shots/dish-form.png'});
await a.click('#edx');ok(await has(a,'#err','unsaved'),'a new photo counts as an unsaved change');await save(a);
ok(await has(a,'#recipes .card:has-text("Chili") img.pic')&&await has(a,'#recipes .card:has-text("Plain soup") svg'),'photo in the list, drawing where there is none');await a.screenshot({path:'shots/dish-list.png'});
await open(a,'Chili');ok(await until(async()=>await wide(a,'#viewp img')==1050),'the larger photo shows with the recipe');await a.screenshot({path:'shots/dish-view.png'});await shut(a);
await open(a,'Plain soup');ok(!await a.locator('#viewp img').count()&&await has(a,'#viewb .hero svg'),'a recipe without a photo looks as before');await shut(a);
const docs=await backup(a,'/tmp/dish-backup.json'),rec=Object.entries(docs).find(([k,v])=>v.name=='Chili'),id=rec[0].slice(8),full=docs['photos/'+id].full;
console.log('     stored sizes',rec[1].photo.length,full.length);ok(rec[1].photo.length<1e5&&full.length<4e5,'stored small');
ok(!Buffer.from(full.split(',')[1],'base64').includes('Exif'),'nothing about place or camera is kept');
// edits that do not touch the photo keep it
await open(a,'Chili');await edit(a);await a.fill('#f-steps','Simmer.');await save(a);await shut(a);ok((await backup(a,'/tmp/x.json'))['photos/'+id].full==full&&await has(a,'#recipes img.pic'),'other edits keep the photo');
// plan
await a.click('nav [data-t=week]');await a.locator('[data-a=add]').first().click();await a.locator('#pickb .card',{hasText:'Chili'}).click();ok(await has(a,'#week .meal img.pic'),'photo on the plan');await a.click('nav [data-t=recipes]');
// delete and undo
await open(a,'Chili');await edit(a);await a.click('#eddel');ok(await gone(a,'#recipes img.pic'),'deleted');ok(!(Object.keys(await backup(a,'/tmp/x.json')).some(k=>k.startsWith('photos/'))),'its photo is deleted too');
await a.click('#toast button:has-text("Undo")');await has(a,'#recipes img.pic');ok((await backup(a,'/tmp/x.json'))['photos/'+id]?.full==full,'undo brings both back');
// sharing
const g=await mk(gm);await a.click('#recipes [data-a=acct]');await a.fill('#sh-e',gm);await a.click('#shi');await has(a,'#shm','is invited');await a.click('#acct [data-a=close]');
await g.click('#inv [data-a=openbox]');await has(g,'#recipes','Chili');await open(g,'Chili');ok(await until(async()=>await wide(g,'#viewp img')==1050),'an invited person sees it');
await edit(g);await g.setInputFiles('#f-dish','/tmp/red.png');await sized(g);
await open(a,'Chili');await edit(a);await a.fill('#f-steps','Simmer longer.');await save(g);await until(async()=>await wide(a,'#viewp img')==600);await save(a);
ok(await until(async()=>await wide(a,'#viewp img')==600),'their new photo reaches the owner, and an edit made meanwhile keeps it');
await edit(a);await a.click('#dishx');ok(await a.locator('#dishi').isHidden(),'remove');await save(a);ok(await until(async()=>!await a.locator('#viewp img').count()),'removed from the recipe');ok(!(await(shut(a),backup(a,'/tmp/none.json')))['photos/'+id],'and from the database');
// backups
const c=await mk('c'+run+'@example.com');ok(await load(c,'/tmp/dish-backup.json')&&await has(c,'#recipes img.pic'),'backup with a photo loads in another account');
await open(c,'Chili');ok(await until(async()=>await wide(c,'#viewp img')==1050),'with the larger photo');await shut(c);
ok(await load(c,'/tmp/none.json')&&await has(c,'#recipes img.pic'),'a backup from before photos leaves the photo there');
const evil=JSON.parse(fs.readFileSync('/tmp/dish-backup.json'));evil.docs[rec[0]].photo='x" onerror="window.hit=1';evil.docs['recipes/bad']={...rec[1],name:'Bad',photo:'data:image/svg+xml,<svg/>'};fs.writeFileSync('/tmp/evil.json',JSON.stringify(evil));
const e=await mk('e'+run+'@example.com');await load(e,'/tmp/evil.json');await has(e,'#recipes','Bad');ok(!await e.locator('#recipes img').count()&&!await e.evaluate(()=>window.hit),'anything but a plain picture is ignored');
// offline
await c.context().setOffline(true);await add(c,'Camp stew');await c.setInputFiles('#f-dish','/tmp/red.png');await sized(c);await save(c);ok(await has(c,'#recipes .card:has-text("Camp stew") img.pic'),'a photo can be added offline');
await c.context().setOffline(false);
for(const[n,p]of Object.entries({a,g,c,e}))ok(!p.errs.length,n+' no page errors '+p.errs.slice(0,3).join(' | '));
}catch(e){bad++;console.log('FAIL',e.message.slice(0,500))}
await b.close();console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0)
