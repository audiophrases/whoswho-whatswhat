// Part counts from the shared HelloChat / PinPlay CUP_AVATAR catalog.
export const avatarCounts=Object.freeze({head:17,skin:20,hairColor:25,hair:29,eyes:37,mouth:41,glasses:17,shirt:28,hat:29});
export function randomLook(random=Math.random){const look=Object.fromEntries(Object.entries(avatarCounts).map(([k,n])=>[k,Math.floor(random()*n)]));if(random()<.5)look.glasses=0;if(random()<.4)look.hat=0;return look;}
export function cleanLook(value){if(!value||typeof value!=='object'||Array.isArray(value))return randomLook();return Object.fromEntries(Object.entries(avatarCounts).map(([k,n])=>[k,Number.isInteger(value[k])&&value[k]>=0&&value[k]<n?value[k]:0]));}
