// Direct requests against the rules, without the app
const A='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:',D='http://127.0.0.1:8080/v1/projects/demo-recipes/databases/(default)/documents';
const post=async(u,b,t)=>fetch(u,{method:'POST',headers:{'content-type':'application/json',...(t&&{authorization:'Bearer '+t})},body:JSON.stringify(b)});
const run=Date.now(),b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
// a Google account (verified email), and a password account that only claims an email
const google=async n=>{const email=n+run+'@example.com',r=await(await post(A+'signInWithIdp?key=demo',{postBody:'providerId=google.com&id_token='+b64({alg:'none'})+'.'+b64({iss:'https://accounts.google.com',sub:email,email,email_verified:true})+'.',requestUri:'http://localhost',returnSecureToken:true})).json();return{u:r.localId,t:r.idToken,email}};
const claims=async email=>{const r=await(await post(A+'signUp?key=demo',{email,password:'abcdef1',returnSecureToken:true})).json();return{u:r.localId,t:r.idToken,email}};
const q=async(m,p,t,f)=>(await fetch(D+'/'+p,{method:m,headers:{'content-type':'application/json',...(t&&{authorization:'Bearer '+t})},body:m=='PATCH'?JSON.stringify({fields:f||{x:{stringValue:'1'}}}):undefined})).status;
const list=(owner,...e)=>({owner:{stringValue:owner},emails:{arrayValue:{values:e.map(s=>({stringValue:s}))}}});
const find=async(t,e)=>{const r=await post(D+':runQuery',{structuredQuery:{from:[{collectionId:'shares'}],...(e&&{where:{fieldFilter:{field:{fieldPath:'emails'},op:'ARRAY_CONTAINS',value:{stringValue:e}}}})}},t);return r.status==200?(await r.json()).filter(x=>x.document).length:r.status};
let bad=0;const is=(n,s,w)=>{if(s!==w)bad++;console.log(s===w?'ok  ':'FAIL',n,s)};
const o=await google('owner'),f=await google('friend'),x=await google('stranger'),late='late'+run+'@example.com',fake=await claims(late),R=`users/${o.u}/recipes/a`,S='shares/'+o.u;
for(const[n,m,p,t,w,d]of[
  ['owner writes','PATCH',R,o.t,200],['owner reads','GET',R,o.t,200],
  ['not invited reads','GET',R,f.t,403],['not invited writes','PATCH',R,f.t,403],['not invited deletes','DELETE',R,f.t,403],['not invited lists','GET',`users/${o.u}/recipes`,f.t,403],
  ['signed out reads','GET',R,null,403],['signed out writes','PATCH',R,null,403],['owner writes a photo','PATCH',`users/${o.u}/photos/a`,o.t,200],['not invited reads a photo','GET',`users/${o.u}/photos/a`,f.t,403],['signed out reads a photo','GET',`users/${o.u}/photos/a`,null,403],['outside own area','PATCH','stuff/a',o.t,403],
  ['stranger invites themselves','PATCH',S,x.t,403,list(x.email,x.email)],['owner cannot pose as another email','PATCH',S,o.t,403,list(x.email,f.email)],
  ['owner invites','PATCH',S,o.t,200,list(o.email,f.email,late)],
  ['invited reads','GET',R,f.t,200],['invited reads a photo','GET',`users/${o.u}/photos/a`,f.t,200],['invited lists','GET',`users/${o.u}/recipes`,f.t,200],['invited writes','PATCH',R,f.t,200],['invited writes a plan','PATCH',`users/${o.u}/weeks/2027-01-03`,f.t,200],
  ['invited cannot invite others','PATCH',S,f.t,403,list(o.email,f.email,x.email)],['invited cannot delete the share','DELETE',S,f.t,403],
  ['stranger still blocked','GET',R,x.t,403],['stranger cannot see who is invited','GET',S,x.t,403],['unverified email blocked','GET',R,fake.t,403],
  ['owner cannot read the invited account','GET',`users/${f.u}/recipes/a`,o.t,403]])is(n,await q(m,p,t,d),w);
is('invited finds the share',await find(f.t,f.email),1);is('stranger finds nothing',await find(x.t,x.email),0);
is('stranger cannot search by another email',await find(x.t,f.email),403);is('nobody lists all shares',await find(f.t),403);is('unverified cannot search',await find(fake.t,late),403);
is('owner removes them',await q('PATCH',S,o.t,list(o.email)),200);is('removed reads',await q('GET',R,f.t),403);is('removed writes',await q('PATCH',R,f.t),403);is('removed finds nothing',await find(f.t,f.email),0);
process.exit(bad?1:0)
