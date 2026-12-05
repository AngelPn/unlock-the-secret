'use strict';
const inputs = [1,2,3,4].map(i => document.getElementById(`code${i}`));
const storageKey = 'encrypted-love-message-v1';
const result = document.getElementById('result');
const unlock = document.getElementById('unlock');
function decodeShare(value, index) {
  const match = value.trim().match(/^0([1-4])\.([A-Za-z0-9_-]+)$/);
  if (!match || Number(match[1]) !== index + 1) throw new Error('Invalid piece');
  const raw = atob(match[2].replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}
function update() {
  const valid = inputs.map((input, i) => { try { return decodeShare(input.value,i).length > 32; } catch { return false; } });
  const count = valid.filter(Boolean).length;
  document.getElementById('progress').textContent = `${count} of 4 pieces collected`;
  document.querySelectorAll('.progress span').forEach((s,i) => s.classList.toggle('filled',valid[i]));
  unlock.disabled = count !== 4;
  try { localStorage.setItem(storageKey,JSON.stringify(inputs.map(i=>i.value))); } catch {}
  result.hidden = true;
}
function show(title,message,error=false) {
  document.getElementById('resultTitle').textContent=title;
  document.getElementById('message').textContent=message;
  result.classList.toggle('error',error); result.hidden=false;
}
try { const saved=JSON.parse(localStorage.getItem(storageKey)); if(Array.isArray(saved)) inputs.forEach((input,i)=>input.value=typeof saved[i]==='string'?saved[i]:''); } catch {}
inputs.forEach(input=>input.addEventListener('input',update));
document.getElementById('reset').addEventListener('click',()=>{inputs.forEach(i=>i.value='');update();inputs[0].focus();});
document.getElementById('decoder').addEventListener('submit',async event=>{
  event.preventDefault();
  try {
    const shares=inputs.map((input,i)=>decodeShare(input.value,i));
    if (!shares.every(s=>s.length===shares[0].length) || shares[0].length<=32) throw new Error('Length mismatch');
    const payload=Uint8Array.from(shares[0],(v,i)=>v^shares[1][i]^shares[2][i]^shares[3][i]);
    const message=payload.slice(32);
    const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',message));
    if(!digest.every((v,i)=>v===payload[i])) throw new Error('Checksum mismatch');
    show('Secret unlocked ♡',new TextDecoder('utf-8',{fatal:true}).decode(message));
  } catch { show('Not quite yet','Check all four codes and try again. Make sure each piece is in the right field.',true); }
});
update();
