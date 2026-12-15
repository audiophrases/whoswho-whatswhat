import {renderGoogleButton} from '/vendor/google.js';

// A class PIN determines whether guest access is permitted. Identity is always
// verified by the server via PinPlay, never by trusting browser profile data.
export function mountStudentLogin(form,api,accept){
  const pin=form.elements.pin,name=form.elements.name,guest=form.querySelector('#guest-fields'),google=form.querySelector('#google-button'),status=form.querySelector('#sign-in-status'),error=form.querySelector('#form-error'),submit=form.querySelector('#guest-submit');
  let revision=0,timer,busy=false,allowed=false;
  const showError=message=>{error.textContent=message;};
  const getPin=()=>pin.value.trim();
  async function join(data){if(busy)return;busy=true;pin.disabled=true;submit.disabled=true;showError('');try{accept(await api('join',{pin:getPin(),...data}));}catch(e){if(form.isConnected)showError(e.message);}finally{busy=false;pin.disabled=false;submit.disabled=!allowed;}}
  async function check(){const current=++revision;const code=getPin();allowed=false;name.required=false;guest.hidden=true;submit.disabled=true;google.replaceChildren();showError('');if(!/^\d{6}$/.test(code)){status.textContent='Enter your teacher’s six-digit PIN.';return;}status.textContent='Checking class…';try{const config=await api('student/config',{pin:code});if(!form.isConnected||current!==revision)return;allowed=config.allowGuests===true;guest.hidden=!allowed;submit.disabled=!allowed;name.required=allowed;const secure=window.isSecureContext&&(['localhost','127.0.0.1','[::1]'].includes(location.hostname)||location.protocol==='https:');if(!secure){status.textContent=allowed?'Guest access is enabled. Google sign-in needs the secure class link.':'This class requires Google. Ask your teacher for the HTTPS class link.';return;}if(!config.loginEnabled){status.textContent=allowed?'Google sign-in is unavailable. You can join as a guest.':'Google sign-in is unavailable. Ask your teacher.';return;}status.textContent='Sign in with your school Google account.';await renderGoogleButton(google,config.googleClientId,credential=>{if(form.isConnected&&revision===current&&getPin()===code)void join({googleIdToken:credential});});}catch(e){if(form.isConnected&&current===revision){status.textContent='';showError(e.message);}}}
  pin.addEventListener('input',()=>{clearTimeout(timer);revision++;allowed=false;name.required=false;guest.hidden=true;submit.disabled=true;google.replaceChildren();status.textContent='Checking class PIN…';timer=setTimeout(check,250);});
  form.addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();if(allowed&&name.value.trim())void join({name:name.value.trim()});});
  void check();
}
