/* ---------- mise en page : un tableau de bord, le reste en fenêtres ---------- */
function setView(v){if(v==='equipe'&&!IS_ADMIN)v='auto';
 if(!['auto','reponses','suivi','besoins','reglages','equipe','synthese','plateformes','offre','ref','cons'].includes(v))v='auto';
 const modal=!PAGES.has(v);if(!modal)BASE=v;VIEW=v;
 for(const t of $$('[data-tab]'))t.setAttribute('aria-selected',String(t.dataset.tab===BASE));
 for(const x of $$('.view')){const id=x.id.slice(2);x.hidden=!(id===v||(modal&&id===BASE));x.classList.toggle('as-modal',modal&&id===v)}
 {const bg=$('#md-bg');if(bg)bg.hidden=!modal}document.body.classList.toggle('modal-open',modal);
 try{if(!modal)localStorage.setItem('pmoe-tab',v)}catch(e){}
 renderView();if(modal){const m=$('#v-'+v);m.scrollTop=0;const x=m.querySelector('.md-x');if(x)x.focus()}}
const closeModal=()=>{if(!PAGES.has(VIEW))setView(BASE)};
{const T={suivi:'Liste des prospects',reponses:'Réponses reçues',besoins:'Besoins',plateformes:'Plateformes achats',synthese:'Statistiques par semaine',offre:'Push de l\'offre',ref:'Référencement',cons:'Consultants et DT'};
 for(const[v,t]of Object.entries(T)){const el=$('#v-'+v);if(!el)continue;el.setAttribute('role','dialog');el.setAttribute('aria-label',t);
  el.insertAdjacentHTML('afterbegin',`<div class="md-bar"><span class="md-t">${esc(t)}</span><button type="button" class="btn sm md-x">Fermer ✕</button></div>`)}
 document.body.insertAdjacentHTML('beforeend','<div id="md-bg" hidden></div>');
 document.addEventListener('click',e=>{if(e.target.closest('.md-x')||e.target.id==='md-bg')closeModal()});
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!PANEL&&!PAGES.has(VIEW)){e.stopPropagation();closeModal()}},true);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-set-go]');if(!b)return;const x=SETS[b.dataset.setGo]||SETS.push;openPanel(x[0],x[1],false)});
 const imp=$('#imp1');if(imp)imp.onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)startJob('Import de '+f.name,j=>runImport(j,f))};}
