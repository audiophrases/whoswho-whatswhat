import {renderAvatarSvg,renderFaceSvg} from '/vendor/avatars.js';

// HelloChat's wardrobe categories, catalog, presets and random-combination rules.
const categories=[['character','Character'],['head','Head'],['skin','Skin tone'],['hair','Hair style'],['hairColor','Hair color'],['eyes','Eyes'],['mouth','Mouth'],['shirt','Outfit'],['glasses','Glasses'],['hat','Hats']];
const keys=categories.slice(1).map(([k])=>k);
const catalog=()=>window.CUP_AVATAR;
const length=k=>k==='skin'?catalog().skins.length:k==='hairColor'?catalog().hairColors.length:catalog().parts[k].length;
function randomCombination(){const look=Object.fromEntries(keys.map(k=>[k,Math.floor(Math.random()*length(k))]));if(Math.random()<.5)look.glasses=0;if(Math.random()<.4)look.hat=0;return look;}
export function avatarFace(look){return `<span class="player-avatar" aria-hidden="true">${renderFaceSvg(look||{})}</span>`;}
export function mountAvatarPicker(host){
  if(!host||!catalog())return ()=>undefined;
  let look=randomCombination();let preset=-1;try{const saved=JSON.parse(sessionStorage.getItem('ww-avatar')||'null');if(saved&&keys.every(k=>Number.isInteger(saved[k])&&saved[k]>=0&&saved[k]<length(k)))look=Object.fromEntries(keys.map(k=>[k,saved[k]]));}catch{}
  host.innerHTML=`<details class="wardrobe"><summary><span class="wardrobe-mini" aria-hidden="true"></span><span class="wardrobe-heading"><strong>Your character</strong><small>Customize your detective avatar</small></span><span class="wardrobe-chevron" aria-hidden="true">›</span></summary><div class="wardrobe-body"><div class="wardrobe-side"><div class="wardrobe-preview" aria-label="Your character preview"></div><button type="button" class="btn outline sm" data-random-avatar>🎲 Surprise me</button></div><div class="wardrobe-controls">${categories.map(([k,label])=>`<div class="wardrobe-control"><button type="button" class="avatar-step" data-part="${k}" data-direction="-1" aria-label="Previous ${label}">‹</button><span>${label}<small data-part-count="${k}"></small></span><button type="button" class="avatar-step" data-part="${k}" data-direction="1" aria-label="Next ${label}">›</button></div>`).join('')}</div></div></details>`;
  function update(){host.querySelector('.wardrobe-mini').innerHTML=renderFaceSvg(look);host.querySelector('.wardrobe-preview').innerHTML=renderAvatarSvg(look);for(const k of keys)host.querySelector(`[data-part-count="${k}"]`).textContent=`${look[k]+1}/${length(k)}`;host.querySelector('[data-part-count="character"]').textContent=preset<0?'Custom':`${preset+1}/${catalog().presets.length}`;}
  host.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-random-avatar')){look=randomCombination();preset=-1;update();return;}const k=b.dataset.part;if(!k)return;const direction=Number(b.dataset.direction);if(k==='character'){const presets=catalog().presets;preset=(Math.max(0,preset)+direction+presets.length)%presets.length;look=Object.fromEntries(keys.map(key=>[key,presets[preset].avatar[key]||0]));}else{look={...look,[k]:(look[k]+direction+length(k))%length(k)};preset=-1;}update();});
  update();return ()=>{try{sessionStorage.setItem('ww-avatar',JSON.stringify(look));}catch{}return {...look};};
}
