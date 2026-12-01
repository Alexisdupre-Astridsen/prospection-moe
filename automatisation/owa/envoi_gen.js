const SN=localStorage.cl_signom||'';if(!SN)throw 'cl_signom manquant';const ed=[...document.querySelectorAll('[contenteditable=true]')].find(e=>e.innerText.includes('Bonjour'));
const t=ed.innerText,b=document.body.innerText;const L=t.trim().split('\n');
const iB=t.indexOf('Bien cordialement'),iS=t.indexOf(SN);
const c={img:[...ed.querySelectorAll('img')].filter(i=>i.getBoundingClientRect().width>20).length>=1,noCord:!/^\s*Cordialement,\s*$/m.test(t),one:t.split(SN).length===2,name:L[0].includes(NAME),first:(t.match(/Bonjour/g)||[]).length===1&&t.trim().startsWith('Bonjour'),sigAfter:iB>0&&iS>iB,need:(NEED||[]).every(x=>b.includes(x)),not:!(NOT||[]).some(x=>b.includes(x))};
const ok=Object.values(c).every(Boolean);
if(ok){if(SEND)document.querySelector('button[aria-label="Envoyer"]').click()}
return JSON.stringify({ok,bad:Object.keys(c).filter(k=>!c[k])})
