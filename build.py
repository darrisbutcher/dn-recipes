s=open('src/original.html').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
import re
s,k=re.subn(r'<meta name="claude:search"[^>]*>\n','',s); assert k==1
r('content="width=device-width,initial-scale=1">','''content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#08301c">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png">
<meta name="apple-mobile-web-app-title" content="DN Recipes"><meta name="apple-mobile-web-app-capable" content="yes">''')
r('[hidden]{display:none!important}','''[hidden]{display:none!important}
header,#net{padding-top:max(22px,env(safe-area-inset-top))}#net{padding-top:max(10px,env(safe-area-inset-top))}#net:not([hidden])~section>header{padding-top:22px}.dtop{padding-top:max(8px,env(safe-area-inset-top))}
nav{padding-bottom:env(safe-area-inset-bottom)}main{padding-bottom:calc(110px + env(safe-area-inset-bottom))}#toast{bottom:calc(82px + env(safe-area-inset-bottom))}
body:not(.in)>nav,body:not(.in)>section:not(#p-sign),body.in>#p-sign{display:none}
#signf{max-width:420px;padding-top:20px}#signf .go{width:100%;margin-top:20px}
#signm,#acctm{font-weight:600;min-height:24px;margin-top:12px}
.acts{display:grid;gap:10px;margin-top:20px}''')
r('<section id="p-recipes">','''<section id="p-sign">
<header><div class="wrap"><h1>DN Recipes</h1><p>Your recipes, plans and shopping lists, on every device you sign in on.</p></div></header>
<main class="wrap"><p id="signw" class="soft" style="padding:32px 0;text-align:center">Opening your recipes…</p>
<div id="signf" hidden><h2>Sign in</h2><p class="soft" style="margin-top:8px">Use your Google account to open your recipes.</p>
<button class="go" id="signb" data-a="google">Sign in with Google</button><p id="signm" role="alert"></p></div></main></section>

<section id="p-recipes">''')
r('</div></nav>','''<button data-a="tab" data-t="settings"><svg viewBox="0 0 24 24"><path d="M4 7h7M17 7h3M4 17h3M13 17h7"/><circle cx="14" cy="7" r="3"/><circle cx="10" cy="17" r="3"/></svg>Settings</button>
</div></nav>''')
r('grid-template-columns:repeat(3,1fr);padding-block:4px','grid-template-columns:repeat(4,1fr);padding-block:4px')
r("for(const t of['recipes','week','shop'])","for(const t of['recipes','week','shop','settings'])")
r("function go(t){tab=t;","function go(t){if(t=='settings'&&tab!=t)$('acctm').textContent=$('shm').textContent='';tab=t;")
r('<nav aria-label="Main">','''<section id="p-settings" hidden>
<header><div class="wrap"><h1>Settings</h1></div></header>
<main class="wrap"><h3 class="grp">Account</h3><p class="soft">Signed in as</p><p id="acctw" style="font-weight:600;overflow-wrap:anywhere"></p>
<h3 class="grp">Backup</h3><p class="soft">A backup is one file with all your recipes, plans and lists. Loading one adds what is in it. Where you already have the same recipe or dates, the backup replaces them.</p>
<div class="acts"><button class="ghost" data-a="backup">Save a backup file</button><button class="ghost" data-a="restore">Load a backup file</button></div><input id="bfile" type="file" accept=".json,application/json" hidden aria-label="Backup file">
<p id="acctm" role="status"></p><p style="margin-top:24px"><button class="link" data-a="out">Sign out</button></p></main></section>

<nav aria-label="Main">''')
r('<script id="logic">','<script src="config.js"></script>\n<script src="cloud.js"></script>\n<script id="logic">')
# saving
a=s.index('function live(path){'); b=s.index('async function write(f)')
s=s[:a]+'''function live(path){
  const o={path,data:{},ready:false,dirty:false,busy:false};let t=0;
  /* Saving replaces the whole document, so an old copy from this device is only editable when the server is out of reach. */
  o.stop=db.doc(path).onSnapshot(s=>{
    if(!s.metadata.fromCache){clearTimeout(t);o.ready=true;online()}
    else if(!o.ready&&!t)t=setTimeout(async()=>{const k=await db.doc(path).known();o.seen=true;o.ready||=k;draw()},navigator.onLine?2500:0);
    o.data=clone(s.data()||{});if(o==set&&follow)home();draw()},lost);
  return o}
/* part: only what changed, so someone else's change to the rest of the document is kept */
function save(o,part){draw();const d=db.doc(o.path);return(part?d.merge(part):d.set(clone(o.data))).catch(refused)}
const day=(o,w)=>({days:{[w]:clone(o.data.days[w])}});
'''+s[b:]
r('''const online=()=>{clearTimeout(slowT);slowT=0;if(failed)net('')};''','''const online=()=>{clearTimeout(slowT);slowT=0;if(failed&&(failed!=OFF||navigator.onLine))net('')};
const OFF='You are offline. Changes are kept on this device and sent when you are back.';
const refused=()=>toast('That change was not saved. Check your connection and try again.');''')
r('''const lost=()=>{clearTimeout(slowT);net('Lost''','''const lost=e=>{clearTimeout(slowT);net(e?.code=='permission-denied'?'The database refused this account. Its rules may not be set up yet.':'Lost''')
r('''function step(b,n){''','''Object.assign(acts,{
  google:async()=>{const b=$('signb');if(!navigator.onLine){$('signm').textContent='You are offline. Connect, then sign in.';return}
    b.disabled=true;$('signm').textContent='';try{await cloud.toGoogle(window.GOOGLE_CLIENT_ID)}catch(e){$('signm').textContent=why(e);b.disabled=false}},
  out:async()=>{await cloud.signOut();location.reload()},
  backup:async()=>{try{
      const docs={};for(const c of KINDS)for(const d of await db.collection(c).all())docs[c+'/'+d.id]=d.data();
      const f=new File([JSON.stringify({app:'dn-recipes',version:1,saved:new Date().toISOString(),docs},null,1)],'dn-recipes-backup-'+iso(new Date)+'.json',{type:'application/json'});
      if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))await navigator.share({files:[f]});
      else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
      const lack=Object.keys(docs).filter(k=>k.startsWith('recipes/')&&docs[k].photo&&!docs[k.replace('recipes','photos')]).length;
      $('acctm').textContent=lack?`Backup made, but ${lack} photo${lack==1?' is':'s are'} only in it at a small size. Connect and save it again to get ${lack==1?'it':'them'} in full.`:'Backup made.'}
    catch(e){if(e?.name!='AbortError')$('acctm').textContent='The backup was not made. Check your connection and try again.'}},
  restore:()=>$('bfile').click()});
const KINDS=['recipes','photos','weeks','lists','settings'];
/* Only keeps what the app itself would have written */
function readBackup(text){
  const j=JSON.parse(text);if(j?.app!='dn-recipes'||!j.docs)throw 0;const out=[],T=(v,n)=>String(v??'').slice(0,n),I=(v,a,b)=>Math.min(b,Math.max(a,Math.round(+v)||a));
  for(const[p,v]of Object.entries(j.docs)){let m;if(!v||typeof v!='object')continue;
    if(/^recipes\\/[\\w-]{1,80}$/.test(p)){if(v.name&&v.ingredients)out.push([p,{name:T(v.name,120),categories:catsOf(v).slice(0,20),servings:I(v.servings,1,99),ingredients:T(v.ingredients,5e4),steps:T(v.steps,1e5),sample:!!v.sample,created:+v.created||Date.now(),...(jpeg(v.photo,SMALL)&&{photo:v.photo})}])}
    else if(/^photos\\/[\\w-]{1,80}$/.test(p)){if(jpeg(v.full,FULL)&&jpeg(j.docs[p.replace('photos','recipes')]?.photo,SMALL))out.push([p,{full:v.full}])}
    else if(/^weeks\\/\\d{4}-\\d\\d-\\d\\d$/.test(p)){const days={};for(const[d,ms]of Object.entries(v.days||{}))if(/^[0-6]$/.test(d)&&Array.isArray(ms))days[d]=ms.map(x=>({r:T(x?.r,80),s:I(x?.s,1,99)}));out.push([p,{days}])}
    else if(/^lists\\/\\d{4}-\\d\\d-\\d\\d$/.test(p))out.push([p,{extras:[].concat(v.extras||[]).map(x=>({t:T(x?.t,300)})),checked:[].concat(v.checked||[]).map(x=>({k:T(x?.k,300),a:T(x?.a,300)}))}]);
    else if(p=='settings/favorites'){const ids=[].concat(v.ids||[]).filter(x=>/^[\\w-]{1,80}$/.test(x));if(ids.length)out.push([p,{ids}])}
    else if(p=='settings/plan'&&/^\\d{4}-\\d\\d-\\d\\d$/.test(v.start))out.push([p,{start:v.start,days:I(v.days,1,MAX)}])}
  return out}
$('bfile').onchange=async()=>{const f=$('bfile').files[0];$('bfile').value='';if(!f)return;let all;
  try{all=readBackup(await f.text());if(!all.length)throw 0}catch{$('acctm').textContent='That file is not a DN Recipes backup.';return}
  /* a backup from before photos, or one without the larger copy, leaves the photo that is here now */
  const has=new Set(all.map(x=>x[0]));
  for(const[p,v]of[...all]){if(!p.startsWith('recipes/'))continue;const id=p.slice(8),now=R(id)?.photo;
    if(!v.photo){if(now)v.photo=now}else if(!has.has('photos/'+id)&&now&&now!=v.photo)all.push(['photos/'+id,null])}
  const n=all.filter(x=>x[0].startsWith('recipes/')).length,at=all.findIndex(x=>x[0]=='settings/favorites'),stars=at<0?null:all.splice(at,1)[0][1].ids;
  /* stars in the file are added to the ones that are here now */
  try{await db.putAll(all);if(stars)await db.doc('settings/favorites').merge({ids:Cloud.plus(...stars)});$('acctm').textContent=`Loaded ${n} recipe${n==1?'':'s'}, with any plans and lists in the file.`}catch{$('acctm').textContent='The backup was not loaded. Check your connection and try again.'}};
let cloud=null,user=null;
const why=e=>({'access_denied':'Sign-in was cancelled.','stale':'That sign-in took too long. Try again.','auth/network-request-failed':'Could not connect. Check your connection and try again.','auth/operation-not-allowed':'Google sign-in is turned off in Firebase, under Authentication.','auth/user-disabled':'This account has been turned off.','auth/admin-restricted-operation':'New accounts are turned off for this app.'}[e?.code]||'That did not work. Try again in a moment.');
addEventListener('pageshow',()=>{$('signb').disabled=false});
function step(b,n){''')
r('plans.every(o=>o.ready||o.data.days)||!(set?.ready||set?.data.start)','plans.every(o=>o.ready||o.seen||o.data.days)||!(set?.ready||set?.seen||set?.data.start)')
r("toast(failed||'Still loading","toast(failed==OFF?'You are offline, and this device has not seen these dates yet. Connect once to change them.':failed||'Still loading")
# start
a=s.index('/* ---- start ---- */'); b=s.index('}\n</script></body></html>')
s=s[:a]+'''/* ---- start ---- */
function boot(){
  const wait=t=>{$('signw').textContent=t;$('signw').hidden=!t;$('signf').hidden=!!t},here=/^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname);
  const config=window.FIREBASE_CONFIG;if(!config)return wait('This app is not connected to Firebase yet.');
  cloud=Cloud.connect(config,here&&new URLSearchParams(location.search).has('emulator'));
  /* The app has a new address. Changes still waiting on this device are sent first, because they can't come along.
     When that or the new address is out of reach, the app opens here as before and tries again next time. */
  const moved=window.MOVED?.[location.hostname],later=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(no,ms))]);
  async function move(){if(!moved||!navigator.onLine)return false;
    try{$('signw').textContent='Opening the app at its new address…';await later(cloud.settled(),15000);await later(fetch(moved,{mode:'no-cors',cache:'no-store'}),8000);location.replace(moved);return true}catch{return false}}
  let back=cloud.fromGoogle().catch(e=>{$('signm').textContent=why(e)});
  cloud.onUser(async u=>{
    if(!u){if(user)return location.reload();await back;if(!user&&!cloud.signedIn()&&!await move()&&!user)wait('');return}
    if(user)return;user=u;if(await move())return;$('acctw').textContent=u.email;document.body.classList.add('in');draw();open()})}
function open(){
  slowT=setTimeout(()=>net(navigator.onLine?'Your saved recipes are taking a while. Check your connection.':OFF),navigator.onLine?10000:0);
  db=cloud.database(user.uid,refused);
  db.collection('recipes').onSnapshot(q=>{if(q.metadata.fromCache&&!q.size&&navigator.onLine)return;if(!q.metadata.fromCache)online();gotRecipes=true;recipes=q.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>String(a.name).localeCompare(String(b.name)));draw();if($('pick').open)drawPick()},lost);
  favs=live('settings/favorites');set=live('settings/plan');follow?home():openPlan()}
addEventListener('offline',()=>{if(user)net(OFF)});addEventListener('online',()=>{if(failed==OFF)net('')});
boot();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
'''+s[b:]
# sharing
r('<main class="wrap" id="recipes">','<div class="wrap" id="inv"></div>\n<main class="wrap" id="recipes">')
r('Use your Google account to open your recipes.','Use your Google account to open your recipes. If someone invited you, use the account they invited.')
r('#signm,#acctm{','#inv:not(:empty){padding-top:14px}.inv{background:var(--field);border-radius:14px;padding:12px 14px;overflow-wrap:anywhere}.inv .row{margin-top:8px;flex-wrap:wrap}.inv+.inv{margin-top:8px}#shm{font-weight:600;margin-top:12px;overflow-wrap:anywhere}#shl li{border-bottom:1px solid var(--line)}#shl span{overflow-wrap:anywhere}#shm a{color:var(--red);display:inline-block;padding:10px 0}\n#signm,#acctm{')
r('<h3 class="grp">Backup</h3>','<h3 class="grp">Sharing</h3><div id="shb"></div>\n<form id="shf"><label for="sh-e">Invite someone by their Google email</label><div class="row"><input id="sh-e" class="fill" type="email" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="name@gmail.com"><button class="go" id="shi">Invite</button></div></form><div id="shm" role="status"></div>\n<h3 class="grp">Backup</h3>')
r("const lost=e=>{","const lost=e=>{if(away()&&e?.code=='permission-denied')return leave();")
r("db=cloud.database(user.uid,refused);","share();db=cloud.database(box.uid,refused);")
r("let cloud=null,user=null;",open('src/share.js').read()+"let cloud=null,user=null;")
open('docs/index.html','w').write(s)
