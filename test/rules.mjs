// Direct requests against the rules, without the app
const A='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo',D='http://127.0.0.1:8080/v1/projects/demo-recipes/databases/(default)/documents/';
const mk=async()=>{const r=await(await fetch(A,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:'r'+Math.random()+'@example.com',password:'abcdef1',returnSecureToken:true})})).json();return[r.localId,r.idToken]};
const q=async(m,p,t)=>(await fetch(D+p,{method:m,headers:{'content-type':'application/json',...(t&&{authorization:'Bearer '+t})},body:m=='PATCH'?'{"fields":{"x":{"stringValue":"1"}}}':undefined})).status;
const[u,t]=await mk(),[,t2]=await mk();let bad=0;
for(const[m,p,tk,w,n]of[['PATCH',`users/${u}/recipes/a`,t,200,'owner writes'],['GET',`users/${u}/recipes/a`,t,200,'owner reads'],['GET',`users/${u}/recipes/a`,t2,403,'other account reads'],['PATCH',`users/${u}/recipes/a`,t2,403,'other account writes'],['DELETE',`users/${u}/recipes/a`,t2,403,'other account deletes'],['GET',`users/${u}/recipes`,t2,403,'other account lists'],['GET',`users/${u}/recipes/a`,null,403,'signed out reads'],['PATCH',`users/${u}/recipes/a`,null,403,'signed out writes'],['PATCH','stuff/a',t,403,'outside own area']]){const s=await q(m,p,tk);if(s!=w)bad++;console.log(s==w?'ok  ':'FAIL',n,s)}
process.exit(bad?1:0)
