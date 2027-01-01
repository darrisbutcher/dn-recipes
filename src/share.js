/* ---- sharing: each account has its own recipes, and can open those of anyone who invited it ---- */
let box=null,people=[],offers=[],sharing=null;
const away=()=>!!box&&box.uid!=user.uid,BOX=()=>'dn-open-'+user.uid,HID=()=>'dn-hide-'+user.uid;
const stored=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
/* Changing whose recipes are open starts the page again, so nothing from the last one is left on screen. Unsent changes are kept. */
function openBox(b){if(b)localStorage.setItem(BOX(),JSON.stringify(b));else localStorage.removeItem(BOX());location.reload()}
let left=false;
function leave(){if(left)return;left=true;sessionStorage.setItem('dn-note',box.owner+' is no longer sharing with you. These are your own recipes.');openBox(null)}
function share(){
  const b=stored(BOX(),null);box=b?.uid&&b.uid!=user.uid?b:{uid:user.uid};
  const note=sessionStorage.getItem('dn-note');if(note){sessionStorage.removeItem('dn-note');toast(note)}
  sharing=cloud.sharing(user.uid,user.email,()=>{$('shm').textContent='That change was not saved. Try again.'});
  sharing.invited(l=>{people=l;drawShare()},()=>{});
  sharing.offers((l,cached)=>{offers=l.filter(o=>o.uid!=user.uid);if(away()&&!cached&&!offers.some(o=>o.uid==box.uid))return leave();drawShare()},()=>{});
  drawShare()}
function drawShare(){
  const hid=stored(HID(),[]),open=o=>`<button class="ghost" data-a="openbox" data-id="${esc(o.uid)}">Open their recipes</button>`,others=offers.filter(o=>o.uid!=box.uid);
  put('inv',(away()?`<div class="inv">You are in the recipes of <b>${esc(box.owner)}</b>. Changes you make show up for them too.<div class="row"><button class="link" data-a="mybox">Go to my own</button></div></div>`:'')+
    others.filter(o=>!hid.includes(o.uid)).map(o=>`<div class="inv"><b>${esc(o.owner)}</b> shared their recipes, plans and shopping lists with you.<div class="row"><button class="go" data-a="openbox" data-id="${esc(o.uid)}">Open them</button><button class="link" data-a="hidebox" data-id="${esc(o.uid)}">Not now</button></div></div>`).join(''));
  put('shb',(away()?`<p>You are in the recipes of <b style="overflow-wrap:anywhere">${esc(box.owner)}</b>. A backup saved or loaded now is for those.</p><div class="acts"><button class="ghost" data-a="mybox">Go to my own recipes</button></div>`:
      '<p class="soft">People you invite sign in with their own Google account. They can see and change all your recipes, plans and shopping lists.</p>'+(people.length?'<ul id="shl">'+people.map(e=>`<li class="row"><span class="fill">${esc(e)}</span><button class="link" data-a="uninvite" data-id="${esc(e)}" aria-label="Stop sharing with ${esc(e)}">Remove</button></li>`).join('')+'</ul>':''))+
    others.map(o=>`<p style="margin-top:16px"><b style="overflow-wrap:anywhere">${esc(o.owner)}</b> shares with you.</p><div class="acts" style="margin-top:8px">${open(o)}</div>`).join(''));
  $('shf').hidden=away()}
Object.assign(acts,{
  openbox:b=>{const o=offers.find(o=>o.uid==b.dataset.id);if(o)openBox(o)},mybox:()=>openBox(null),
  hidebox:b=>{localStorage.setItem(HID(),JSON.stringify([...stored(HID(),[]),b.dataset.id]));drawShare();toast('You can open them later under Account and sharing.')},
  uninvite:async b=>{const e=b.dataset.id;if(!navigator.onLine)return $('shm').textContent='You are offline. Connect, then remove them.';
    try{await sharing.remove(e);$('shm').textContent=e+' can no longer open your recipes.'}catch{$('shm').textContent='Not removed. Check your connection and try again.'}}});
$('shf').onsubmit=async ev=>{ev.preventDefault();const e=$('sh-e').value.trim().toLowerCase(),m=t=>{$('shm').textContent=t};
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))return m('Type their whole email address.');
  if(e==user.email.toLowerCase())return m('That is your own account.');
  if(people.includes(e))return m(e+' is already invited.');
  if(people.length>=20)return m('You can share with up to 20 people.');
  if(!navigator.onLine)return m('You are offline. Connect, then invite them.');
  $('shi').disabled=true;m('');
  try{await sharing.add(e);$('sh-e').value='';
    const u=location.origin+location.pathname;
    $('shm').innerHTML=`${esc(e)} is invited. The app does not email them, so send them the link yourself.<br><a href="mailto:${esc(encodeURIComponent(e))}?subject=${encodeURIComponent('My recipes')}&amp;body=${encodeURIComponent('I shared my recipes and shopping list with you. Open '+u+' and sign in with Google as '+e+'.')}">Write them an email</a>`}
  catch(x){m(x?.code=='permission-denied'?'Not invited. Sharing is not switched on in the database yet.':'Not invited. Check your connection and try again.')}
  $('shi').disabled=false};
