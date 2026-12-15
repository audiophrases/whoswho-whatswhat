// A secret is revealed only while a pointer or keyboard key is held.
let seenRound='',active=null;
export const hideSecretCard=()=>active?.hide();
window.addEventListener('blur',hideSecretCard);
window.addEventListener('pagehide',hideSecretCard);
document.addEventListener('visibilitychange',()=>{if(document.hidden)hideSecretCard();});
window.addEventListener('pointerup',e=>{if(active?.pointerId===e.pointerId)hideSecretCard();},true);
window.addEventListener('pointercancel',e=>{if(active?.pointerId===e.pointerId)hideSecretCard();},true);
window.addEventListener('keyup',e=>{if(active?.key===e.key)hideSecretCard();},true);
export function mountSecretCard(button,round,faceHtml){
  if(!button)return;
  const cover='<span class="secret-back" aria-hidden="true"><span>?</span><i>🔒</i></span><span class="secret-copy"><span class="label">YOUR SECRET CARD</span><strong>Press &amp; hold to peek</strong><small>Release to hide</small></span>';
  function showCover(){const wasRevealed=button.classList.contains('is-revealed');button.innerHTML=cover;if(wasRevealed)button.querySelector('.secret-back').classList.add('flip-back');button.classList.remove('is-revealed');button.classList.toggle('needs-peek',seenRound!==round);button.setAttribute('aria-label','Your secret card. Press and hold to peek. Release to hide.');}
  function reveal(pointerId=null,key=null){if(!button.isConnected||document.hidden||active)return;seenRound=round;button.classList.remove('needs-peek');button.classList.add('is-revealed');button.innerHTML=faceHtml;button.setAttribute('aria-label','Secret card revealed. Release to hide.');active={pointerId,key,hide(){active=null;showCover();if(pointerId!==null&&button.hasPointerCapture(pointerId)){try{button.releasePointerCapture(pointerId);}catch{}}}};}
  showCover();
  button.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||active)return;e.preventDefault();button.focus({preventScroll:true});try{button.setPointerCapture(e.pointerId);}catch{}reveal(e.pointerId);});
  button.addEventListener('pointermove',e=>{if(active?.pointerId!==e.pointerId)return;const r=button.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hideSecretCard();});
  button.addEventListener('lostpointercapture',hideSecretCard);
  button.addEventListener('pointerleave',e=>{if(active?.pointerId===e.pointerId)hideSecretCard();});
  button.addEventListener('keydown',e=>{if(e.key!==' '&&e.key!=='Enter')return;e.preventDefault();if(!e.repeat)reveal(null,e.key);});
  button.addEventListener('blur',hideSecretCard);
  button.addEventListener('contextmenu',e=>e.preventDefault());
  button.addEventListener('dragstart',e=>{e.preventDefault();hideSecretCard();});
  button.addEventListener('click',e=>e.preventDefault());
}
