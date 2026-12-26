// Demonstration-only check. A public GitHub Pages site cannot enforce authentication.
const storageKey='husnoor-public-demo-expiry-v1';
const duration=8*60*60*1000;
export function checkDemoLogin(username,password){return username==='admin'&&password==='admin'}
export function createDemoSession(storage,now=Date.now()){storage.setItem(storageKey,String(now+duration))}
export function validDemoSession(storage,now=Date.now()){try{const expiry=Number(storage.getItem(storageKey));return Number.isFinite(expiry)&&expiry>now&&expiry<=now+duration+60000}catch{return false}}
export function clearDemoSession(storage){try{storage.removeItem(storageKey)}catch{}}
