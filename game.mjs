import { randomInt, randomBytes } from 'node:crypto';
export const token = () => randomBytes(24).toString('base64url');
export const clean = (x, max=80) => typeof x === 'string' ? x.trim().slice(0,max) : '';
export const norm = x => String(x).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const fail = message => { throw Object.assign(new Error(message), {status:400}); };
const AUX = /^(?:is|are|am|was|were|do|does|did|can|could|has|have|had|will|would|should|may|might|must|shall)\b/i;
export function isQuestion(text) { return AUX.test(text.trim()) && /\?$/.test(text.trim()) && (text.match(/\?/g)||[]).length===1 && norm(text).split(' ').length>=3 && !/\bor\b/i.test(text); }
export function validateDeck(d) {
 if (!d || typeof d !== 'object' || !Array.isArray(d.cards) || d.cards.length<6 || d.cards.length>36) fail('A deck needs 6–36 cards.');
 const title=clean(d.title,60); if(!title) fail('Give the deck a title.');
 const seen=new Set(); const ids=new Set();
 const cards=d.cards.map((c,i)=>{const word=clean(c.word,65); if(!word||seen.has(norm(word))) fail('Every card needs a different word.'); seen.add(norm(word)); const id=/^[a-zA-Z0-9_-]{1,60}$/.test(c.id||'')?c.id:`card-${i+1}`; if(ids.has(id)) fail('Duplicate card ID.'); ids.add(id); const image=clean(c.image,2000); if(image&&!/^\/media\/[a-f0-9]{64}\.(?:gif|jpg|png)$/.test(image)&&!/^https:\/\//.test(image)) fail('Use an HTTPS image or an uploaded picture.'); const look=c.look&&typeof c.look==='object'?Object.fromEntries(Object.entries({head:17,skin:20,hairColor:25,hair:29,eyes:37,mouth:41,glasses:17,shirt:28,hat:29}).map(([k,n])=>[k,Number.isInteger(c.look[k])&&c.look[k]>=0&&c.look[k]<n?c.look[k]:0])):undefined; return {id,word,emoji:clean(c.emoji,32)||'❔',image,look,source:clean(c.source,1000),hint:clean(c.hint,150)};});
 return {id:/^[a-zA-Z0-9_-]{1,60}$/.test(d.id||'')?d.id:token().slice(0,12),title,kind:['people','animals','objects','actions','places','mixed'].includes(d.kind)?d.kind:'mixed',level:['A1','A2','B1','B2'].includes(d.level)?d.level:'A1',starters:Array.isArray(d.starters)?d.starters.map(x=>clean(x,100)).filter(Boolean).slice(0,8):[],cards};
}
export function createMatch(deck, players, options={}) {
 if(players.length!==2||players[0].id===players[1].id) fail('Two different players required.');
 const a=randomInt(deck.cards.length); let b=randomInt(deck.cards.length-1); if(b>=a)b++;
 return {id:token().slice(0,16),deck:structuredClone(deck),players:players.map(p=>({id:p.id,name:p.name})),secret:[deck.cards[a].id,deck.cards[b].id],crossed:[[],[]],asked:[0,0],wrong:[0,0],turn:randomInt(2),phase:'ask',messages:[],winner:null,version:0,ready:[false,false],options:{minQuestions:Math.min(5,Math.max(0,Number(options.minQuestions??2)||0)),maxGuesses:Math.min(10,Math.max(1,Number(options.maxGuesses??3)||3))},created:Date.now()};
}
export function playerIndex(m,id){const i=m.players.findIndex(p=>p.id===id); if(i<0) fail('Not your game.'); return i;}
export function viewMatch(m,id){const i=playerIndex(m,id); const card=x=>m.deck.cards.find(c=>c.id===x); return {id:m.id,deck:m.deck,me:m.players[i].name,opponent:m.players[1-i].name,mine:card(m.secret[i]),crossed:m.crossed[i],asked:m.asked[i],wrong:m.wrong[i],maxGuesses:m.options.maxGuesses,minQuestions:m.options.minQuestions,phase:m.phase==='finished'?'finished':m.phase==='answer'?(m.turn===i?'wait':'answer'):(m.turn===i?'ask':'wait'),pending:m.phase==='answer'?m.messages.at(-1)?.text:null,messages:m.messages.map(x=>({text:x.text,type:x.type,mine:x.by===i,by:x.by<0?'Game':m.players[x.by].name})),result:m.phase==='finished'?(m.winner===null?'draw':m.winner===i?'win':'lose'):null,reveal:m.phase==='finished'?card(m.secret[1-i]):null,ready:m.ready[i],version:m.version};}
export function applyMove(m,id,action,value,expectedVersion){const i=playerIndex(m,id); if(action==='cross'){if(m.phase==='finished')fail('Round finished.'); if(!m.deck.cards.some(c=>c.id===value))fail('Unknown card.'); const a=m.crossed[i]; m.crossed[i]=a.includes(value)?a.filter(x=>x!==value):[...a,value]; return;}
 if(m.phase==='finished'){if(action==='rematch'){m.ready[i]=true;return;}fail('Round finished.');}
 if(expectedVersion!==m.version)fail('The turn changed. Try again.');
 if(action==='ask'){if(m.phase!=='ask'||m.turn!==i)fail('Wait for your turn.');if(!isQuestion(value))fail('Ask one yes/no question. Start with Is, Does, Can, Have… and finish with ?');m.messages.push({by:i,type:'question',text:value});m.asked[i]++;m.phase='answer';}
 else if(action==='answer'){if(m.phase!=='answer'||m.turn===i)fail('Wait for a question.');if(!['Yes','No','Not sure'].includes(value))fail('Choose Yes, No or Not sure.');m.messages.push({by:i,type:'answer',text:value});m.turn=i;m.phase='ask';}
 else if(action==='guess'){if(m.phase!=='ask'||m.turn!==i)fail('Guess on your turn.');if(m.asked[i]<m.options.minQuestions)fail(`Ask ${m.options.minQuestions} questions first.`);const c=m.deck.cards.find(c=>c.id===value);if(!c||m.crossed[i].includes(c.id))fail('Choose a remaining card.');m.messages.push({by:i,type:'guess',text:`I think it is ${c.word}!`});if(value===m.secret[1-i]){m.winner=i;m.phase='finished';}else{m.wrong[i]++;m.crossed[i].push(value);m.messages.push({by:-1,type:'system',text:'Not quite!'});if(m.wrong[i]>=m.options.maxGuesses){m.winner=1-i;m.phase='finished';}else m.turn=1-i;}}
 else fail('Unknown move.');m.version++;
}
