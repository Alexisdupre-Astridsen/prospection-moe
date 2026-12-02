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

/* ---------- visite guidée ---------- */
const TOUR=[
 ['#t-auto','Bienvenue dans SONAR',"Ton tableau de bord se lit de haut en bas : tes prospects, ce que l'IA envoie pour toi, les retours, puis ce que tu reprends en main."],
 ['#v-auto .legend','Qui fait quoi',"« À toi » marque une action pour toi. « IA » marque ce que l'IA fait seule : un clic sur ces cases ouvre leur réglage."],
 ['#hm-eq .pv-card','Veille de marché',"Ton secteur, tes cibles et ta zone. « Paramétrer la veille » règle le ciblage, « Éditer la veille » ouvre les offres repérées où proposer un consultant."],
 ['#pv-etoffer','Étoffer la liste',"Demande à l'IA d'ajouter des prospects selon ton ciblage, à sa prochaine vague. Les sociétés et les contacts d'un autre BM sont ignorés."],
 ['#hm-eq [data-set-go="profil"]','Ton profil',"Ton secteur, tes mails de push et de relance, les présentations jointes et tes comptes réservés : une société réservée ne peut pas être prospectée par un autre BM."],
 ['#hm-eq .pv-me','Mes prospects',"Tous tes prospects par étape. Un clic sur une étape ouvre le tableau filtré ; « À appeler » ouvre directement la liste d'appels."],
 ['#au-top',"Envois de l'IA","L'IA envoie push, relances, demandes de référencement et DT depuis ta boîte, du lundi au vendredi. Tu peux la mettre en pause ou relancer une vague."],
 ['#hm-kpi',"Réglages de l'IA","Chaque case ouvre son mail type, ses références Astridsen et ses pièces jointes."],
 ['#v-auto [data-set-go="test"]','Mail test',"Choisis push, relance, référencement ou DT consultant : tu vois le rendu, et l'IA t'envoie le mail dans ta boîte à sa prochaine vague, avec ta signature et les pièces jointes."],
 ['#hm-ret','Retour des pushs',"Les réponses qui attendent ta réponse, celles où tu attends leur retour, et les points que l'IA te remonte : rendez-vous, questions, validations Mailinblack."],
 ['#hm-perso','Prendre le relais',"Après la relance, c'est à toi : la liste d'appels (sur téléphone, un bouton Appeler par contact) et tes pistes, suivies par étape."],
 ['#t-reglages','Réglages',"Ton profil, la liste des références Astridsen, la cadence et le journal des vagues de l'IA. Tu peux relancer cette visite depuis le bouton « Visite guidée »."],
 ['#t-equipe','Équipe',"Réservé aux administrateurs : créer les profils et attribuer les comptes, pour qu'un prospect n'ait qu'un seul BM."]];
let TOUR_I=-1;
function tourStop(){TOUR_I=-1;const t=$('#tour');if(t)t.remove();window.removeEventListener('resize',tourPlace);try{localStorage.setItem('sonar-tour-'+ME,'1')}catch(e){}}
function tourStart(){closePanel();if(VIEW!=='auto')setView('auto');TOUR_I=-1;tourGo(1)}
function tourGo(d){let i=TOUR_I+d;while(i>=0&&i<TOUR.length){const el=$(TOUR[i][0]);if(el&&el.offsetParent!==null&&!el.hidden)break;i+=d}
 if(i<0||i>=TOUR.length)return tourStop();TOUR_I=i;
 if(!$('#tour'))document.body.insertAdjacentHTML('beforeend',`<div id="tour" role="dialog" aria-modal="true" aria-labelledby="tour-t"><div class="tour-hl"></div><div class="tour-c"><div class="tour-n"></div><h3 id="tour-t"></h3><p></p><div class="tour-b"><button type="button" class="btn sm" data-tour="stop">Quitter</button><span style="flex:1"></span><button type="button" class="btn sm" data-tour="-1">Précédent</button><button type="button" class="btn sm gold" data-tour="1">Suivant</button></div></div></div>`);
 const T=$('#tour'),[sel,ti,tx]=TOUR[i],vis=TOUR.filter(s=>{const e=$(s[0]);return e&&e.offsetParent!==null&&!e.hidden});
 T.querySelector('.tour-n').textContent=`${vis.findIndex(s=>s[0]===sel)+1} / ${vis.length}`;T.querySelector('h3').textContent=ti;T.querySelector('p').textContent=tx;
 const last=!TOUR.slice(i+1).some(s=>{const e=$(s[0]);return e&&e.offsetParent!==null&&!e.hidden});
 T.querySelector('[data-tour="1"]').textContent=last?'Terminer':'Suivant';T.querySelector('[data-tour="-1"]').disabled=i===0;
 $(sel).scrollIntoView({block:'center',behavior:'auto'});requestAnimationFrame(tourPlace);window.addEventListener('resize',tourPlace);
 T.querySelector('[data-tour="1"]').focus()}
function tourPlace(){if(TOUR_I<0)return;const T=$('#tour'),el=$(TOUR[TOUR_I][0]);if(!T||!el)return;const r=el.getBoundingClientRect(),hl=T.querySelector('.tour-hl'),c=T.querySelector('.tour-c'),pad=6;
 Object.assign(hl.style,{top:(r.top-pad)+'px',left:(r.left-pad)+'px',width:(r.width+2*pad)+'px',height:(r.height+2*pad)+'px'});
 if(window.innerWidth<=700){c.style.cssText='';return}
 const cw=Math.min(380,window.innerWidth-24),below=r.bottom+pad+12,above=r.top-pad-12;c.style.width=cw+'px';
 c.style.left=Math.max(12,Math.min(r.left,window.innerWidth-cw-12))+'px';
 const ch=c.offsetHeight;if(below+ch<window.innerHeight-8){c.style.top=below+'px'}else if(above-ch>8){c.style.top=(above-ch)+'px'}else{c.style.top=Math.max(8,window.innerHeight-ch-12)+'px'}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tour]');if(b){const v=b.dataset.tour;v==='stop'?tourStop():tourGo(+v);return}if(e.target.closest('#b-tour,[data-tour-go]'))tourStart()});
window.addEventListener('keydown',e=>{if(TOUR_I<0)return;if(e.key==='Escape'){e.stopPropagation();tourStop()}else if(e.key==='ArrowRight')tourGo(1);else if(e.key==='ArrowLeft')tourGo(-1)},true);
window.addEventListener('scroll',()=>{if(TOUR_I>=0)tourPlace()},{passive:true});
function tourAuto(n=0){try{if(localStorage.getItem('sonar-tour-'+ME))return}catch(e){return}setTimeout(()=>{if(!READY&&n<20)return tourAuto(n+1);if(READY&&VIEW==='auto'&&!PANEL&&TOUR_I<0)tourStart()},1500)}

/* ---------- mail test envoyé à soi-même ---------- */
function drawTestMail(kind){kind=kind||drawTestMail.k||'push';drawTestMail.k=kind;
 const A=allContacts().filter(c=>c.email&&!c.excl),K0=(CONS||[]).filter(k=>k.dtId),K=K0.find(k=>k.id===drawTestMail.kid)||K0[0];
 const ex={push:A.find(c=>{try{return toPush(c)}catch(e){return false}}),relance:A.find(c=>c.pushAt&&!c.relAt),ref:A.find(c=>c.refAt)}[kind]||A[0]||{soc:'Exemple SA',civ:'Monsieur',prenom:'Jean',nom:'Martin',email:'exemple@exemple.fr'};
 let m=null;try{m=kind==='push'?pushMail(ex):kind==='relance'?relMail(ex):kind==='ref'?refMail(ex):K?consMail(ex,K):null}catch(e){m=null}
 if(m){try{const sg=sigHtml();if(sg)m={...m,body:m.body.split(sg).join('')}}catch(e){}}
 const pj={push:"Présentations pôle maîtrise d'œuvre et RADAR",relance:'aucune : la relance répond au premier mail',ref:"Présentation pôle maîtrise d'œuvre",cons:K?(K.dtNom||'DT du consultant'):'—'}[kind];
 const T=(ORDRES||[]).filter(o=>String(o.type||'').startsWith('test_')).slice(0,4),setK={push:'push',relance:'relance',ref:'push',cons:'cons'}[kind];
 B().innerHTML=`<div class="set">
  <p class="note" style="margin-top:0">Le test part de ta boîte vers <b>${esc(ME)}</b> à la prochaine vague de l'IA, avec ta signature et les vraies pièces jointes. Le mail est rédigé comme pour ${esc([ex.civ,ex.prenom,ex.nom].filter(Boolean).join(' ')||'un prospect')}${ex.soc?` (${esc(ex.soc)})`:''}.</p>
  <div class="cm-f" style="flex-wrap:wrap" role="radiogroup" aria-label="Type de mail">${[['push','Push'],['relance','Relance'],['ref','Demande de référencement'],['cons','Push DT consultant']].map(([v,l])=>`<button type="button" class="cm-fb${kind===v?' on':''}" data-tk="${v}" role="radio" aria-checked="${kind===v}">${l}</button>`).join('')}</div>
  ${kind==='cons'&&K0.length>1?`<label class="fld" style="margin-top:10px"><span>Consultant</span><select id="tm-k">${K0.map(k=>`<option value="${esc(k.id)}"${K&&k.id===K.id?' selected':''}>${esc(consName(k))}</option>`).join('')}</select></label>`:''}
  <div style="margin-top:12px">${m?mailBlock(m):'<p class="warn">Aucun consultant avec un DT : dépose un DT avant de tester ce mail.</p>'}</div>
  <p class="note">Ta signature Outlook habituelle est ajoutée à l'envoi. Pièce jointe : ${esc(pj)}</p>
  <div class="row"><button class="btn primary" id="tm-go" ${m?'':'disabled'}>M'envoyer ce test</button><button class="btn" data-set-go="${setK}">Modifier ce mail</button></div>
  ${T.length?`<p class="note" style="margin-top:14px">Derniers tests : ${T.map(o=>`${esc({test_push:'push',test_relance:'relance',test_ref:'référencement',test_consultant:'DT'}[o.type]||o.type)} du ${esc(fdate(o.demandeLe))} · ${o.statut==='fait'?'envoyé':'en attente de la prochaine vague'}`).join(' ; ')}</p>`:''}</div>`;
 B().querySelectorAll('[data-tk]').forEach(b=>b.onclick=()=>drawTestMail(b.dataset.tk));
 const ks=$('#tm-k');if(ks)ks.onchange=()=>{drawTestMail.kid=ks.value;drawTestMail('cons')};
 $('#tm-go').onclick=async e=>{const b=e.target;b.disabled=true;b.textContent='Enregistrement…';const t=kind==='cons'?'consultant':kind;
  const id=new Date().toISOString().replace(/[^0-9]/g,'').slice(0,14)+'-test-'+t;
  try{await dbRetry(()=>db.doc('ordres/'+id).set({type:'test_'+t,statut:'en_attente',demandeLe:new Date().toISOString(),nb:1,emails:[ex.email],destinataires:[ME],objet:'[TEST] '+m.subject,html:m.body,pj,
    ...(kind==='cons'&&K?{consultantId:K.id,consultant:consName(K),dtId:K.dtId||'',dtNom:K.dtNom||''}:{})}));
   toast('Test enregistré : il arrivera dans ta boîte à la prochaine vague de l\'IA',6000);drawTestMail(kind)}
  catch(err){toast('Test non enregistré : '+errMsg(err),6000);b.disabled=false;b.textContent="M'envoyer ce test"}}}
SETS.test=['Envoyer un mail test',()=>drawTestMail()];

/* ---------- marque : écho sonar au clic ---------- */
{const w=$('#wm');if(w)w.onclick=()=>{w.classList.remove('ping');void w.offsetWidth;w.classList.add('ping');clearTimeout(w._t);w._t=setTimeout(()=>w.classList.remove('ping'),2200)}}

/* ---------- mise à jour : prévenir quand une nouvelle version est en ligne ---------- */
{const BUILD='__BUILD__';
 async function majVerif(){try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const{v}=await r.json();
  if(v&&v!==BUILD&&!$('#maj')){document.body.insertAdjacentHTML('beforeend',`<div id="maj" role="status"><span>Une nouvelle version de SONAR est en ligne.</span><button type="button" class="btn sm gold" id="maj-go">Mettre à jour</button></div>`);
   $('#maj-go').onclick=()=>location.replace(location.pathname+'?v='+encodeURIComponent(v))}}catch(e){}}
 setTimeout(majVerif,4000);setInterval(majVerif,3*60e3);document.addEventListener('visibilitychange',()=>{if(!document.hidden)majVerif()})}

/* ---------- journal des erreurs de l'appli (pour diagnostiquer à distance) ---------- */
{const sent=new Set();
 function logErr(msg,stack){try{if(!sb||!ME)return;const k=String(msg).slice(0,200);if(sent.has(k)||sent.size>20)return;sent.add(k);
  sb.from('docs').insert({scope:ME,coll:'erreurs',id:new Date().toISOString()+'-'+Math.random().toString(36).slice(2,6),data:{msg:k,stack:String(stack||'').slice(0,1500),vue:VIEW,ua:navigator.userAgent,build:(typeof BUILD!=='undefined'?BUILD:''),url:location.href}}).then(()=>{},()=>{})}catch(e){}}
 window.addEventListener('error',e=>logErr(e.message,e.error&&e.error.stack));
 window.addEventListener('unhandledrejection',e=>logErr('promesse : '+((e.reason&&e.reason.message)||e.reason),e.reason&&e.reason.stack));
 window.__logErr=logErr}
