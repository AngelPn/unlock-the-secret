'use strict';
const inputs = [1,2,3,4].map(i => document.getElementById(`code${i}`));
const storageKey = 'aes-gcm-love-message-v2';
const encryptedPayload = '_ODSbbgt1fG5A9_9aDdGVIhTo2-thhxPXCHoCVZcbYBUaUNgq6KsN6yzIwEHCxY-YEDbKlfzO5CcEpS1pT7euEjncQoUMb921nFFC2ahSldIFI6fZs7tHwwHYPiTDz4wjmarv0-8Jc1k3tPsEB-5EZ4SoJAjcm2cxA6VIbulqG-rk2MBXSQUrbk86a4XJfF5gqZBisupZVMqdLmvRJEtHaP6Ajet-Qr--NW8GhqUTklqCsV0fjl9XGlwNUkogPn4aKpQFPey1ZKyirBRXiLgv0o5ne-y8nH73kPSHOAZ8WBtPISsmBI7GqBGYlTqdbQKhjoV2QnfCwrVUryb13bcoVVbusBJe52c9t1j5oTuKlKU9l1QXhv6E8k8cURjA8PWGmK9ppK1hSPoseQpjziZnRqrPB9L0b18WhdLf7T-UUOm1ueepSAA1jM1OiofEdSz2LE1aNDGjvgkmf34gVGheT6mi3qKALeD_Dv4jUJ7fvyf4TathiRnDFeuOGCYlzcI5jkb82a38WtP';
const result = document.getElementById('result');
const unlock = document.getElementById('unlock');
function decodeShare(value, index) {
  const match = value.trim().match(/^0([1-4])([0-9A-Fa-f]{8})$/);
  if (!match || Number(match[1]) !== index + 1) throw new Error('Invalid piece');
  return Uint8Array.from(match[2].match(/../g), byte => parseInt(byte, 16));
}
function decodeBase64Url(value) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - base64.length % 4) % 4);
  const raw = atob(padded);
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}
function update() {
  const valid = inputs.map((input, i) => { try { return decodeShare(input.value,i).length === 4; } catch { return false; } });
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
    if (!shares.every(s=>s.length===4)) throw new Error('Invalid key pieces');
    const key=Uint8Array.from(shares.flatMap(share=>Array.from(share)));
    if (!encryptedPayload) throw new Error('Encrypted payload not configured');
    const payload=decodeBase64Url(encryptedPayload);
    if (payload.length<28) throw new Error('Invalid encrypted payload');
    const nonce=payload.slice(0,12);
    const ciphertext=payload.slice(12);
    const cryptoKey=await crypto.subtle.importKey('raw',key,{name:'AES-GCM'},false,['decrypt']);
    const plaintext=await crypto.subtle.decrypt({name:'AES-GCM',iv:nonce},cryptoKey,ciphertext);
    show('Secret unlocked ♡',new TextDecoder('utf-8',{fatal:true}).decode(plaintext));
  } catch { show('Not quite yet','Check all four codes and try again. Make sure each piece is in the right field.',true); }
});
update();
