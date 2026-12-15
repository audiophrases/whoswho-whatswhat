import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {avatarCounts,cleanLook,randomLook} from '../shared/avatar-look.mjs';
test('avatar validation matches the original HelloChat catalog',()=>{const c={window:{}};vm.runInNewContext(readFileSync(new URL('../public/cup/avatar-parts.js',import.meta.url),'utf8'),c);const d=c.window.CUP_AVATAR;assert.deepEqual(avatarCounts,{...Object.fromEntries(Object.entries(d.parts).map(([k,v])=>[k,v.length])),skin:d.skins.length,hairColor:d.hairColors.length});for(const preset of d.presets)assert.deepEqual(cleanLook(preset.avatar),Object.fromEntries(Object.keys(avatarCounts).map(k=>[k,preset.avatar[k]||0])));});
test('avatar values are bounded and injected fields removed',()=>{assert.equal(cleanLook({head:900,skin:'5',hair:4,html:'<script>'}).head,0);assert.equal(cleanLook({hair:4}).hair,4);assert.equal(cleanLook({skin:'5'}).skin,0);assert.equal('html' in cleanLook({html:'bad'}),false);for(let i=0;i<100;i++){const look=randomLook();assert.deepEqual(cleanLook(look),look);}});
