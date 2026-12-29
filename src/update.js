// Looks for a newer release on load and whenever the player comes back to the game.
import {VERSION} from './version.js';
const live=/\.github\.io$|^localhost$/.test(location.hostname);
let found=null,busy=false;
export async function check(){
  if(!live||busy||found)return found;busy=true;
  try{const r=await fetch('./src/version.js?t='+Date.now(),{cache:'no-store'}),v=r.ok&&(await r.text()).match(/VERSION='([^']+)'/)?.[1];if(v&&v!==VERSION)found=v}catch{} // offline: play the saved copy
  busy=false;return found}
export function apply(){ // tries once per release, so a slow site can never cause a reload loop
  if(!found)return false;try{if(sessionStorage.getItem('otter-update')===found)return false;sessionStorage.setItem('otter-update',found)}catch{return false}
  location.reload();return true}
if(live&&'serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
export {VERSION};
