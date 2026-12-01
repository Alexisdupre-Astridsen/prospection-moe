/* ---------- mise en page : un tableau de bord, le reste en fenêtres ---------- */
function setView(v){if(v==='equipe'&&!IS_ADMIN)v='auto';
 if(!['auto','reponses','suivi','besoins','reglages','equipe','synthese','plateformes','offre','ref','cons','todo'].includes(v))v='auto';
 const modal=!PAGES.has(v);if(!modal)BASE=v;VIEW=v;
 for(const t of $$('[data-tab]'))t.setAttribute('aria-selected',String(t.dataset.tab===BASE));
 for(const x of $$('.view')){const id=x.id.slice(2);x.hidden=!(id===v||(modal&&id===BASE));x.classList.toggle('as-modal',modal&&id===v)}
 {const bg=$('#md-bg');if(bg)bg.hidden=!modal}document.body.classList.toggle('modal-open',modal);
 try{if(!modal)localStorage.setItem('pmoe-tab',v)}catch(e){}
 renderView();if(modal){const m=$('#v-'+v);m.scrollTop=0;const x=m.querySelector('.md-x');if(x)x.focus()}}
const closeModal=()=>{if(!PAGES.has(VIEW))setView(BASE)};
{const T={todo:'Points remontés par l\'IA',suivi:'Tableau de suivi des prospects',reponses:'Réponses reçues',besoins:'Besoins',plateformes:'Plateformes achats',synthese:'Statistiques par semaine',offre:'Push de l\'offre',ref:'Référencement',cons:'Consultants et DT'};
 for(const[v,t]of Object.entries(T)){const el=$('#v-'+v);if(!el)continue;el.setAttribute('role','dialog');el.setAttribute('aria-label',t);
  el.insertAdjacentHTML('afterbegin',`<div class="md-bar"><span class="md-t">${esc(t)}</span><button type="button" class="btn sm md-x">Fermer ✕</button></div>`)}
 document.body.insertAdjacentHTML('beforeend','<div id="md-bg" hidden></div>');
 document.addEventListener('click',e=>{if(e.target.closest('.md-x')||e.target.id==='md-bg')closeModal()});
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!PANEL&&!PAGES.has(VIEW)){e.stopPropagation();closeModal()}},true);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-set-go]');if(!b)return;const x=SETS[b.dataset.setGo]||SETS.push;openPanel(x[0],x[1],false)});
 const imp=$('#imp1');if(imp)imp.onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)startJob('Import de '+f.name,j=>runImport(j,f))};}

function drawPerso(){const el=$('#hm-perso');if(!el)return;const{calls,bes}=persoData();
 const w=$('#hm-pw');if(w)w.textContent='· semaine du '+new Date(weekStart()).toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit'});
 let CO=0;try{CO=allContacts().filter(c=>callOpen(c)).length}catch(e){}
 const tot=PS_B.reduce((n,[f])=>n+bes[f].length,0),nOpen=BES.filter(besOpen).length;
 el.innerHTML=`<div class="ps-g">
  <button type="button" class="ps-k go" data-det="calls"><span class="lab">Calls réalisés</span><span class="ps-n">${fmt(calls.length)}</span><span class="sub">depuis lundi · ${fmt(CO)} à passer · ouvrir la liste d'appels</span></button>
  <div class="ps-k" style="grid-column:span 2"><div class="lab">Pistes identifiées <span class="mute" style="font-weight:500">· ${fmt(tot)} cette semaine</span></div><div class="ps-steps">${PS_B.map(([f,l])=>`<button type="button" class="ps-s go" data-tab-go="besoins"><span>${esc(l)}</span><b class="ps-n sm">${fmt(bes[f].length)}</b></button>`).join('')}</div>
  <div class="sub" style="margin-top:8px">${pl(nOpen,'piste en cours','pistes en cours')} · <a href="#" data-tab-go="besoins">ouvrir le tableau des besoins</a></div></div></div>`}
const SECTEURS=['Énergie','Aéronautique et défense','Ferroviaire et transports','Industrie','Bâtiment et immobilier','Infrastructures et travaux publics','Eau et environnement','Télécoms et data centers'];
function drawMonProfil(){const P=S.profil||{},res=[...SOCS.entries()].filter(([k,d])=>d&&d.reserve).map(([k,d])=>d.nom||k).sort();
 B().innerHTML=`<form class="set" id="mp-f"><fieldset><legend>Profil</legend><p style="margin:0"><b>${esc(moiNom())}</b> · ${esc(ME)}</p>
  <label class="fld"><span>Secteur principal de prospection</span><select id="mp-sec"><option value="">—</option>${SECTEURS.map(x=>`<option${x===P.secteur?' selected':''}>${esc(x)}</option>`).join('')}</select></label>
  <label class="fld"><span>Autres secteurs</span><input id="mp-sec2" value="${esc(P.autres||'')}" placeholder="Ex. Datacenter, Nucléaire"></label>
  <div class="row"><button class="btn sm gold" id="mp-save">Enregistrer</button></div></fieldset>
 <fieldset><legend>Mails et pièces jointes</legend><div class="row"><button type="button" class="btn sm" data-set-go="push">Mail de push, références et signature</button><button type="button" class="btn sm" data-set-go="relance">Mail de relance</button><button type="button" class="btn sm" data-set-go="cons">Mail consultant (DT)</button><button type="button" class="btn sm" data-set-go="etoffer">Ciblage de la veille</button></div>
  <p class="hint" style="margin:10px 0 0">Présentations jointes à chaque push : <a href="pj/Astridsen%20-%20P%C3%B4le%20ma%C3%AEtrise%20d'oeuvre.pdf" target="_blank" rel="noopener">pôle maîtrise d'œuvre</a> et <a href="pj/Astridsen%20-%20RADAR.pdf" target="_blank" rel="noopener">RADAR</a>.</p></fieldset>
 <fieldset><legend>Mes comptes cibles réservés</legend><p class="hint" style="margin:0 0 8px">Une société réservée t'est attribuée : les autres BM ne peuvent pas la prospecter, et leurs imports l'ignorent. Une par ligne.</p>
  <textarea id="mp-res" rows="4" placeholder="Ex. RTE&#10;SNCF Réseau"></textarea><div class="row" style="margin-top:8px"><button class="btn sm gold" id="mp-resgo">Réserver</button><span class="mute" id="mp-rest"></span></div>
  ${res.length?`<ul class="rs-l">${res.map(x=>`<li class="chip">${esc(x)}</li>`).join('')}</ul>`:'<p class="hint">Aucun compte réservé.</p>'}</fieldset></form>`;
 $('#mp-f').onsubmit=e=>e.preventDefault();
 $('#mp-save').onclick=async()=>{try{await dbRetry(()=>db.doc('config/settings').set({profil:{secteur:$('#mp-sec').value,autres:$('#mp-sec2').value.trim()}},{merge:true}));toast('Profil enregistré')}catch(e){toast('Non enregistré : '+errMsg(e),6000)}};
 $('#mp-resgo').onclick=async()=>{const noms=$('#mp-res').value.split('\n').map(x=>x.trim()).filter(Boolean);if(!noms.length)return;const st=$('#mp-rest');st.textContent='Réservation…';
  const ids=noms.map(slug);let own=new Map();try{const{data}=await sb.rpc('proprietaires',{p_emails:[],p_socs:ids});for(const r of data||[])own.set(r.cle,r)}catch(e){}
  let ok=0;const pris=[];
  for(let i=0;i<noms.length;i++){const sl=ids[i],o=own.get(sl);if(o&&o.owner&&o.owner!==ME){pris.push(noms[i]+' ('+(o.prenom||o.owner)+')');continue}
   const d=SOCS.get(sl);try{if(d)await dbRetry(()=>db.doc('societes/'+sl).set({reserve:true,reserveLe:new Date().toISOString()},{merge:true}));else await dbRetry(()=>db.doc('societes/'+sl).set({nom:noms[i],reserve:true,reserveLe:new Date().toISOString(),contacts:{}}));ok++}catch(e){pris.push(noms[i]+' ('+(e.message||e.code)+')')}}
  $('#mp-res').value='';st.textContent='';toast(`${pl(ok,'compte réservé','comptes réservés')}${pris.length?' · déjà attribués : '+pris.join(', '):''}`,7000);setTimeout(()=>{if(PANEL)drawMonProfil()},800)}}
SETS.profil=['Mon profil de prospection',()=>drawMonProfil()];

/* ---------- appels sur téléphone : une carte par contact, appel et résultat en un geste ---------- */
const PHONE=()=>window.matchMedia('(max-width:700px)').matches;
function drawCalls(part){return PHONE()?drawCallsMobile(part):drawCallsTable(part)}
const CALL_RES=[['messagerie','Messagerie'],['rappeler','À rappeler'],['joint','Joint, sans suite'],['rdv','RDV obtenu'],['pas_interesse','Pas intéressé'],['mauvais_num','Mauvais numéro']];
function drawCallsMobile(part){
 const st=drawCalls.st||(drawCalls.st={q:'',f:'open',tel:false});if(part)st.part=part;st.part=st.part||'offre';st.nm=st.nm||40;
 const L=allContacts().filter(inCallsP[st.part]);
 const F={open:c=>callOpen(c,st.part),todo:c=>!c.callStat||c.callStat==='a_appeler',back:c=>c.callStat==='messagerie'||c.callStat==='rappeler',done:c=>!!c.callStat&&!callOpen(c,st.part)};
 const q=norm(st.q),relD=c=>st.part==='ref'?c.refRelAt:st.part==='cons'?c.consRelAt:c.relAt;
 const rows=L.filter(F[st.f]).filter(c=>!st.tel||c.tel||c.tel2).filter(c=>!q||norm([c.soc,c.prenom,c.nom,c.poste,c.tel,c.callNote].join(' ')).includes(q))
  .sort((a,b)=>(!!(b.tel||b.tel2))-(!!(a.tel||a.tel2))||ts(relD(a))-ts(relD(b))||String(a.soc).localeCompare(String(b.soc)));
 const cnt=k=>L.filter(F[k]).length,tel=t=>String(t).replace(/[^+0-9]/g,'');
 const card=c=>{const id=esc(c._sl)+'|'+esc(c._k),t=c.tel||c.tel2||'',cur=c.callStat||'a_appeler';
  return`<article class="cm">
   <div class="cm-h"><span class="cm-soc">${esc(c.soc||'')}</span><span class="pill p-rel">Relancé ${esc(fdate(relD(c))||'')}</span></div>
   <div class="cm-n">${esc([c.prenom,c.nom].filter(Boolean).join(' ')||c.email)}</div>
   <div class="cm-p">${esc(c.poste||'')}</div>
   ${t?`<a class="cm-call" href="tel:${esc(tel(t))}">${esc(t)}</a>${c.tel&&c.tel2&&c.tel2!==c.tel?`<a class="cm-call cm-call2" href="tel:${esc(tel(c.tel2))}">${esc(c.tel2)}</a>`:''}`:`<div class="cm-none">Pas de numéro · <a href="mailto:${esc(c.email)}">${esc(c.email)}</a></div>`}
   <div class="cm-lab">Résultat de l'appel${c.callAt?` · ${c.callN>1?c.callN+' appels, ':''}dernier le ${esc(fdate(c.callAt))}`:''}</div>
   <div class="cm-res">${CALL_RES.map(([v,l])=>`<button type="button" class="cm-r${cur===v?' on':''}${v==='rdv'?' rdv':''}" data-cs="${id}" data-v="${v}" aria-pressed="${cur===v}">${esc(l)}</button>`).join('')}</div>
   <input class="cm-note" data-cn="${id}" value="${esc(c.callNote||'')}" placeholder="Note : ex. rappeler jeudi matin" aria-label="Note">
   <div class="cm-li"><button class="btn sm" data-lco="${id}">LinkedIn : se connecter</button><label class="chk"><input type="checkbox" data-li="${id}" ${c.liAt?'checked':''}> ${c.liAt?'demande faite le '+esc(fdate(c.liAt)):'demande à faire'}</label></div>
  </article>`};
 B().innerHTML=`<div class="cm-top"><input type="search" id="cq" placeholder="Rechercher une société, un nom…" value="${esc(st.q)}" aria-label="Rechercher">
  <div class="cm-f">${[['open','À traiter'],['todo','Jamais appelés'],['back','À rappeler'],['done','Clos']].map(([v,l])=>`<button type="button" class="cm-fb${st.f===v?' on':''}" data-cf="${v}">${l} <b>${fmt(cnt(v))}</b></button>`).join('')}<button type="button" class="cm-fb${st.tel?' on':''}" id="ct">Avec numéro</button></div></div>
  ${rows.length?rows.slice(0,st.nm).map(card).join(''):'<p class="note">Personne à appeler dans cette sélection.</p>'}
  ${rows.length>st.nm?`<button class="btn" id="cmore" style="width:100%">Afficher ${fmt(Math.min(40,rows.length-st.nm))} de plus (${fmt(rows.length-st.nm)} restants)</button>`:''}`;
 $('#cq').oninput=e=>{st.q=e.target.value;clearTimeout(drawCalls.t);drawCalls.t=setTimeout(()=>{drawCalls();const i=$('#cq');i.focus();i.setSelectionRange(i.value.length,i.value.length)},300)};
 B().querySelectorAll('[data-cf]').forEach(b=>b.onclick=()=>{st.f=b.dataset.cf;st.nm=40;drawCalls()});
 $('#ct').onclick=()=>{st.tel=!st.tel;drawCalls()};
 const m=$('#cmore');if(m)m.onclick=()=>{st.nm+=40;drawCalls()};
 const get=v=>{const[sl,k]=v.split('|');return{...SOCS.get(sl).contacts[k],_sl:sl,_k:k}};
 B().querySelectorAll('[data-cs]').forEach(b=>b.onclick=async()=>{const c=get(b.dataset.cs),cur=c.callStat||'a_appeler',v=cur===b.dataset.v?'a_appeler':b.dataset.v,now=new Date().toISOString();
  const f=v==='a_appeler'?{callStat:v}:{callStat:v,callAt:now,callN:(c.callN||0)+1};if(v==='rdv')f.rdvAt=now;else if(c.callStat==='rdv')f.rdvAt=null;
  b.closest('.cm-res').querySelectorAll('.cm-r').forEach(x=>x.classList.toggle('on',x===b&&v!=='a_appeler'));
  try{await patchContact(c,f);toast((CALL[v]||v)+' : '+[c.prenom,c.nom].filter(Boolean).join(' '));render()}catch(e){toast('Résultat non enregistré, réessaie');drawCalls()}});
 bindLi(get);
 B().querySelectorAll('[data-li]').forEach(i=>i.onchange=async()=>{const c=get(i.dataset.li);try{await patchContact(c,{liAt:i.checked?new Date().toISOString():null});toast(i.checked?'Demande LinkedIn notée':'LinkedIn retiré')}catch(e){toast('Non enregistré, réessaie')}});
 B().querySelectorAll('[data-cn]').forEach(i=>i.onchange=async()=>{const c=get(i.dataset.cn);try{await patchContact(c,{callNote:i.value.trim()});toast('Note enregistrée')}catch(e){toast('Note non enregistrée, réessaie')}})}
