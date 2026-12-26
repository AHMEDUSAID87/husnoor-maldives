import {checkDemoLogin,createDemoSession,validDemoSession,clearDemoSession} from './demo-auth.mjs';
function goToEntry(){
  window.location.replace(window.location.pathname+window.location.search);
}
function renderLogin(){
 document.title='HUSNOOR | Staff review demo';
 document.body.className='github-demo-login';
 document.body.innerHTML=`<main class="demo-entry"><a class="demo-back" href="../">Back to HUSNOOR website</a><div class="demo-brand"><span class="demo-brand-mark"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 5v14h14M9 15l4-5 3 2 4-6" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg></span>HUSNOOR</div><section class="demo-login-card"><p class="demo-kicker">OPERATIONS · STAFF REVIEW</p><h1>Admin login</h1><p>Enter the temporary demo credentials to review Accounting and Project Planner.</p><form id="demo-login-form"><label>Username<input name="username" autocomplete="username" maxlength="100" required></label><label>Password<input name="password" type="password" autocomplete="current-password" maxlength="100" required></label><p class="demo-error" id="demo-login-error" role="alert" hidden></p><button type="submit">Sign in</button></form><div class="demo-warning"><strong>Public practice-only draft</strong><span>This demonstration login is not access control. The source is publicly available. Do not enter real business, financial, or personal records.</span></div></section><footer>HUSNOOR · Accounting &amp; Project Planner</footer></main>`;
 const form=document.querySelector('#demo-login-form'),error=document.querySelector('#demo-login-error');
 form.addEventListener('submit',e=>{
   e.preventDefault();const values=new FormData(form);
   if(!checkDemoLogin(String(values.get('username')),String(values.get('password')))){error.textContent='Incorrect demo username or password.';error.hidden=false;return}
   try{createDemoSession(sessionStorage);goToEntry()}catch{error.textContent='This browser is blocking session storage. Please allow it to use the demo.';error.hidden=false}
 });
}
function unauthenticated(){try{return !validDemoSession(sessionStorage)}catch{return true}}
if(unauthenticated())renderLogin();
else{
 document.addEventListener('submit',e=>{if(e.target.matches('.demo-logout')){e.preventDefault();clearDemoSession(sessionStorage);goToEntry()}},true);
 await import('./ledger-ui.mjs');
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&unauthenticated())goToEntry()});
}
