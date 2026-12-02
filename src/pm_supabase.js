/* ---------- base partagée (Supabase) ---------- */
/*DECL*/
const SB_URL='https://nftqxmvwzvbrxmchtezt.supabase.co',SB_KEY='sb_publishable_1QmtCKGsOBXvpORjfPUl7w_XTfYwkJj';
const PERSO=new Set(['config','auto','ordres']);
let VIEWAS='',sb=null,PROFIL=null,IS_ADMIN=false,EQUIPE=[],REFS_EQ=[],RT='',STATS_EQ=null,STARTED=false;
const DBX={c:new Map(),L:new Set(),loaded:false,last:''},emitT={},EQ={socs:null,acces:null,f:'',q:'',sel:new Set()};
const PAGES=new Set(['auto','reglages','equipe']);let BASE='auto';
/*FINDECL*/
function moiNom(){return PROFIL?[PROFIL.prenom,PROFIL.nom].filter(Boolean).join(' '):ME}
function moiPrenom(){return(PROFIL&&PROFIL.prenom)||ME}
function sbErr(e){const m=String((e&&(e.message||e.msg||e.error_description))||e||'erreur');const o={code:'unknown',message:m};
 if((e&&e.code==='P0002')||m==='not_found')o.code='not-found';
 else if(e&&e.code==='P0001')o.code='failed-precondition';
 else if(/row-level security|permission denied/i.test(m)){o.code='permission-denied';o.message='Action refusée : donnée réservée à un autre profil'}
 else if(/jwt|token/i.test(m))o.code='needs_reauth';
 else if(/fetch|network|timeout|load failed/i.test(m))o.code='unavailable';
 return o}
function scopeOf(coll){return PERSO.has(coll)?(VIEWAS||ME):'shared'}
function bucket(coll,scope){const k=(scope||scopeOf(coll))+'|'+coll;let m=DBX.c.get(k);if(!m)DBX.c.set(k,m=new Map());return m}
function mineRow(coll,r){return coll!=='societes'||r.owner===(VIEWAS||ME)}
function fire(l){try{const m=bucket(l.coll);
 if(l.id!=null){const r=m.get(l.id);l.cb({id:l.id,exists:!!r,data:()=>r?JSON.parse(JSON.stringify(r.data)):undefined,metadata:{fromCache:false}})}
 else{const docs=[];for(const[id,r]of m)if(mineRow(l.coll,r))docs.push({id,data:()=>r.data});l.cb({docs,size:docs.length,empty:!docs.length,metadata:{fromCache:false}})}}catch(e){console.error(e)}}
function emit(coll){if(!DBX.loaded)return;clearTimeout(emitT[coll]);emitT[coll]=setTimeout(()=>{for(const l of DBX.L)if(l.coll===coll)fire(l);if(coll==='societes')eqSoon()},120)}
function listen(l){DBX.L.add(l);if(DBX.loaded)setTimeout(()=>fire(l),0);return()=>DBX.L.delete(l)}
function putRow(r){if(!r||!r.coll)return false;const m=bucket(r.coll,r.scope),o=m.get(r.id);if(o&&(o.version||0)>(r.version||0))return false;
 m.set(r.id,{data:r.data||{},owner:r.owner||'',version:r.version||0,maj:r.maj_le||''});if(r.maj_le&&r.maj_le>DBX.last)DBX.last=r.maj_le;return true}
function docRef(path){const p=String(path).split('/'),coll=p[0],id=p.slice(1).join('/'),scope=scopeOf(coll);
 async function write(d,mode){if(VIEWAS&&VIEWAS!==ME)throw{code:'permission-denied',message:'Lecture seule : tu consultes le profil de '+nomP(VIEWAS)};const data=JSON.parse(JSON.stringify(d==null?{}:d));
  const{data:res,error}=await sb.rpc('doc_write',{p_scope:scope,p_coll:coll,p_id:id,p_data:data,p_mode:mode});
  if(error)throw sbErr(error);
  const m=bucket(coll),o=m.get(id);
  m.set(id,{data:mode==='set'?data:deepMerge(o?o.data:{},data),owner:(res&&res.owner)||(o&&o.owner)||'',version:(res&&res.version)||((o&&o.version)||0)+1,maj:new Date().toISOString()});
  emit(coll);return res}
 return{id,path,
  set:(d,o)=>write(d,o&&o.merge?'merge':'set'),
  update:d=>write(d,'update'),
  async delete(){if(VIEWAS&&VIEWAS!==ME)throw{code:'permission-denied',message:'Lecture seule'};const{error}=await sb.from('docs').delete().eq('scope',scope).eq('coll',coll).eq('id',id);if(error)throw sbErr(error);bucket(coll).delete(id);emit(coll)},
  async get(){const r=bucket(coll).get(id);return{id,exists:!!r,data:()=>r?JSON.parse(JSON.stringify(r.data)):undefined}},
  onSnapshot:(cb,eb)=>listen({coll,id,cb,eb})}}
var DB={doc:docRef,collection:coll=>({doc:id=>docRef(coll+'/'+id),onSnapshot:(cb,eb)=>listen({coll,cb,eb})})};
var COLS='scope,coll,id,owner,data,version,maj_le';
async function loadAll(){let from=0;for(;;){const{data,error}=await sb.from('docs').select(COLS).in('scope',['shared',VIEWAS]).order('scope').order('coll').order('id').range(from,from+499);
 if(error)throw sbErr(error);for(const r of data)putRow(r);if(data.length<500)break;from+=500}}
async function poll(){if(!DBX.loaded)return;try{const since=new Date(ts(DBX.last||0)-5000).toISOString();
 const{data,error}=await sb.from('docs').select(COLS).in('scope',['shared',VIEWAS]).gt('maj_le',since).order('maj_le').limit(500);if(error)return;
 const C=new Set();for(const r of data)if(putRow(r))C.add(r.coll);C.forEach(emit)}catch(e){}}
async function resync(){try{const seen=new Set();let from=0;for(;;){const{data,error}=await sb.from('docs').select('scope,coll,id').in('scope',['shared',VIEWAS]).order('scope').order('coll').order('id').range(from,from+999);if(error)return;
  for(const r of data)seen.add(r.scope+'|'+r.coll+'|'+r.id);if(data.length<1000)break;from+=1000}
 const C=new Set();for(const[k,m]of DBX.c)for(const id of[...m.keys()])if(!seen.has(k+'|'+id)){m.delete(id);C.add(k.slice(k.indexOf('|')+1))}
 C.forEach(emit);poll()}catch(e){}}
function rtStart(){sb.channel('docs-'+Math.random().toString(36).slice(2)).on('postgres_changes',{event:'*',schema:'public',table:'docs'},p=>{
  if(p.eventType==='DELETE'){const o=p.old||{};if(o.coll&&o.id!=null&&bucket(o.coll,o.scope).delete(o.id))emit(o.coll);return}
  const r=p.new;if(!r||!r.coll||(r.scope!=='shared'&&r.scope!==VIEWAS))return;
  if(r.data==null){poll();return}
  if(putRow(r))emit(r.coll)}).subscribe(st=>{RT=st})}

/* ---------- un prospect = un profil : vérification avant import ---------- */
async function filtreProprio(groups,job){
 const socs=Object.keys(groups),emails=[];
 for(const sl of socs){const C=(groups[sl]||{}).contacts||{};for(const c of Object.values(C))if(c&&typeof c==='object'&&c.email)emails.push(String(c.email).toLowerCase().trim())}
 if(!socs.length)return;const own=new Map();
 for(let i=0;i<Math.max(socs.length,emails.length);i+=400){const{data,error}=await sb.rpc('proprietaires',{p_emails:emails.slice(i,i+400),p_socs:socs.slice(i,i+400)});if(error)throw sbErr(error);for(const r of data||[])own.set(r.type+':'+r.cle,r)}
 let skip=0,nb=0;const qui=new Set();
 const bo=c=>{try{const e=String(c.email||'').toLowerCase().trim();if(e&&((BOOND&&BOOND.emails&&BOOND.emails.has(e))||(BFILE&&BFILE.he&&BFILE.he.has(fnv('e:'+e)))))return true;const k=bKey(c.prenom,c.nom,c.soc);return!!(k&&((BOOND&&BOOND.noms&&BOOND.noms.has(k))||(BFILE&&BFILE.n&&BFILE.n.has(k))))}catch(e){return false}};
 for(const sl of socs){const C=(groups[sl]||{}).contacts||{};for(const k of Object.keys(C)){const c=C[k];if(c&&typeof c==='object'&&c.email&&bo({...c,soc:c.soc||groups[sl].nom})){delete C[k];nb++}}}
 if(nb){const t=`${pl(nb,'contact ignoré','contacts ignorés')} : déjà dans Boond`;if(job&&job.log)job.log(t);toast(t,6000)}
 for(const sl of socs){const o=own.get('societe:'+sl);
  if(o&&o.owner&&o.owner!==ME){skip+=Object.keys((groups[sl]||{}).contacts||{}).length||1;qui.add(o.prenom||o.owner);delete groups[sl];continue}
  const C=(groups[sl]||{}).contacts||{};for(const k of Object.keys(C)){const c=C[k];if(!c||typeof c!=='object'||!c.email)continue;const r=own.get('email:'+String(c.email).toLowerCase().trim());
   if(r&&r.owner&&r.owner!==ME){delete C[k];skip++;qui.add(r.prenom||r.owner)}}}
 if(skip){const t=`${pl(skip,'prospect ignoré','prospects ignorés')} : déjà ${skip>1?'attribués':'attribué'} à ${[...qui].join(', ')}`;if(job&&job.log)job.log(t);toast(t,6000)}}

/* ---------- références Astridsen (liste gérée par les admins) ---------- */
function refKey(x){return norm(x).replace(/^(la|le|les|l)\s+|^l'/,'').replace(/[^a-z0-9]+/g,' ').trim()}
function refsJoin(a){return a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' et '+a[a.length-1]}
function refsPick(v){const L=REFS_EQ,kv=' '+norm(v).replace(/[^a-z0-9]+/g,' ')+' ';
 return L.map(x=>({x,i:kv.indexOf(' '+refKey(x)+' ')})).filter(o=>o.i>=0&&refKey(o.x)).sort((a,b)=>a.i-b.i).map(o=>o.x).filter((x,i,a)=>a.indexOf(x)===i).slice(0,3)}
function refsOk(v){if(!REFS_EQ.length)return v;const a=refsPick(v);return refsJoin(a.length?a:REFS_EQ.slice(0,3))}
function refsRows(text){const rows=[];let star=null;for(const l of String(text||'').split('\n')){const i=l.indexOf('=');if(i<0)continue;const k=l.slice(0,i).trim(),v=l.slice(i+1).trim();const r={k,v:refsPick(v),hors:REFS_EQ.length?v:''};
  if(r.hors){const a=refsPick(v);r.hors=v.split(/\s*,\s*|\s+et\s+/).map(x=>x.trim()).filter(x=>x&&!a.some(y=>refKey(y)===refKey(x))).join(', ')}
  if(k==='*')star=r;else if(k)rows.push(r)}
 return[star||{k:'*',v:REFS_EQ.slice(0,3),hors:''},...rows]}
function refsCompile(R){return R.map(r=>({k:r.k,v:r.v.filter(Boolean)})).filter(r=>r.k&&r.v.length).map(r=>`${r.k} = ${refsJoin(r.v)}`).join('\n')}
function rfRow(r){const sel=v=>`<select data-rf aria-label="Référence">${['',...REFS_EQ].map(x=>`<option value="${esc(x)}"${x===v?' selected':''}>${x?esc(x):'—'}</option>`).join('')}</select>`;
 return`<div class="rf-row" data-rk="${r.k==='*'?'*':''}">${r.k==='*'?'<b>Par défaut</b>':`<input data-rf-k value="${esc(r.k)}" placeholder="Mot du secteur (ex. Datacenter)" aria-label="Secteur">`}${[0,1,2].map(i=>sel(r.v[i]||'')).join('')}${r.k==='*'?'<span></span>':'<button type="button" class="icon" data-rf-rm aria-label="Retirer">✕</button>'}${r.hors?`<span class="rf-hors">Hors liste, retiré : ${esc(r.hors)}</span>`:''}</div>`}
function refsEditor(text){const R=refsRows(text);
 if(!REFS_EQ.length)return`<p class="hint">La liste des références Astridsen n'est pas encore chargée.</p><textarea data-k="push.refs" hidden>${esc(text||'')}</textarea>`;
 return`<div class="rf-ed"><p class="hint" style="margin:0 0 10px">Jusqu'à trois références, choisies dans la liste Astridsen (gérée par les administrateurs dans Réglages). Une ligne par secteur si besoin : le mot saisi est cherché dans le secteur du prospect.</p><div class="rf-rows">${R.map(rfRow).join('')}</div><button type="button" class="btn sm" data-rf-add>Ajouter un secteur</button><textarea data-k="push.refs" hidden>${esc(refsCompile(R))}</textarea></div>`}
function rfSync(ed){const R=[...ed.querySelectorAll('.rf-row')].map(r=>({k:r.dataset.rk==='*'?'*':String((r.querySelector('[data-rf-k]')||{}).value||'').replace(/[=\n]/g,' ').trim(),v:[...new Set([...r.querySelectorAll('[data-rf]')].map(s=>s.value).filter(Boolean))]}));
 const t=ed.querySelector('textarea[data-k]');t.value=refsCompile(R);t.dispatchEvent(new Event('input',{bubbles:true}))}
document.addEventListener('change',e=>{const ed=e.target.closest&&e.target.closest('.rf-ed');if(ed)rfSync(ed)});
document.addEventListener('input',e=>{const ed=e.target.closest&&e.target.closest('.rf-ed');if(ed&&e.target.matches('[data-rf-k]'))rfSync(ed)});
document.addEventListener('click',e=>{const ed=e.target.closest&&e.target.closest('.rf-ed');if(!ed)return;
 if(e.target.closest('[data-rf-add]'))ed.querySelector('.rf-rows').insertAdjacentHTML('beforeend',rfRow({k:'',v:[]}));
 else if(e.target.closest('[data-rf-rm]')){e.target.closest('.rf-row').remove();rfSync(ed)}});

/* ---------- Réglages : mon profil et liste des références ---------- */
function drawProfil(){const h=$('#pf-host');if(!h||!PROFIL||h.contains(document.activeElement))return;
 const au=(AU&&AU.state)||{},last=au.derniereVague||au.lastRun||au.majLe||'';
 h.innerHTML=`<div class="pf-g"><div><div class="mute" style="font-size:13px">Profil</div><b style="font-size:20px">${esc(moiNom())}</b><div>${esc(ME)} · ${IS_ADMIN?'administrateur':'membre'}</div></div>
  <div><div class="mute" style="font-size:13px">Envois</div><div>Tes push partent de ta boîte Outlook, par ton automatisation Claude (Chrome + Outlook).${last?` Dernière vague : ${esc(fdate(last))}.`:''}</div></div></div>
  <div class="row" style="margin-top:12px"><button class="btn sm" data-set-go="push">Mail type, références, référencement et signature</button><button class="btn sm" data-set-go="relance">Relances</button><button class="btn sm" data-set-go="cons">Mail consultant (DT)</button><button class="btn sm" data-set-go="etoffer">Ciblage des prospects</button><button class="btn sm" data-set-go="obj">Objectifs</button><button class="btn sm" data-tour-go>Visite guidée</button><button class="btn sm" id="pf-out">Se déconnecter</button></div>`;
 $('#pf-out').onclick=logout;
 drawRefsEq()}
function drawRefsEq(){const h=$('#rf-host');if(!h||h.contains(document.activeElement))return;const L=REFS_EQ;
 h.innerHTML=`<p class="note" style="margin:0 0 10px">Les push citent trois de ces références (« notamment pour … »). ${IS_ADMIN?'Toi seul, en tant qu\'administrateur, peux modifier la liste ; chaque profil choisit ensuite ses trois références dans « Mail type, références et signature ».':'Liste gérée par les administrateurs. Choisis tes trois références dans « Mail type, références et signature ».'}</p>
  <div class="chips">${L.map((x,i)=>`<span class="chip">${esc(x)}${IS_ADMIN?`<button type="button" data-rf-del="${i}" aria-label="Retirer ${esc(x)}">✕</button>`:''}</span>`).join('')||'<span class="mute">Aucune référence.</span>'}</div>
  ${IS_ADMIN?`<form class="row" id="rf-addf" style="margin-top:12px"><input id="rf-new" placeholder="Ex. la SNCF, Amazon…" aria-label="Nouvelle référence" style="min-height:38px;border:1px solid var(--line);border-radius:10px;padding:0 10px;background:var(--panel);min-width:240px"><button class="btn sm gold">Ajouter</button></form><p class="hint" style="margin:8px 0 0">Écris la référence telle qu'elle doit apparaître dans le mail, article compris (« la RATP »).</p>`:''}`;
 if(!IS_ADMIN)return;
 const save=async L2=>{try{await dbRetry(()=>db.doc('equipe/references').set({liste:L2,majPar:ME}));toast('Liste des références enregistrée')}catch(e){toast('Non enregistré : '+errMsg(e),6000)}};
 h.querySelectorAll('[data-rf-del]').forEach(b=>b.onclick=()=>save(L.filter((x,i)=>i!==+b.dataset.rfDel)));
 $('#rf-addf').onsubmit=e=>{e.preventDefault();const v=$('#rf-new').value.trim();if(!v)return;if(L.some(x=>refKey(x)===refKey(v)))return toast('Déjà dans la liste');$('#rf-new').value='';save([...L,v])}}

/* ---------- Accueil : prospects de l'équipe ---------- */
async function loadStatsEq(){try{const{data,error}=await sb.rpc('stats_equipe');if(!error){STATS_EQ=data||[];if(VIEW==='auto')drawEqKpi();if(VIEW==='equipe')drawEquipe()}}catch(e){}}
function eqSoon(){clearTimeout(eqSoon.t);eqSoon.t=setTimeout(loadStatsEq,4000)}
function drawEqKpi(){const el=$('#hm-eq');if(!el||el.contains(document.activeElement))return;const T=STATS_EQ,E=S.etoffer||{},P=S.profil||{};
 const A=allContacts().filter(c=>c.email),cnt={};for(const c of A){let k='afaire';try{k=svStage(c)}catch(e){}cnt[k]=(cnt[k]||0)+1}
 const st=[['afaire','Pas encore contactés'],['push','Push envoyés'],['relance','Relancés'],['appel','À appeler'],['rep','Ont répondu'],['rdv','RDV']].map(([k,l])=>[k,l,cnt[k]||0]);
 const L=A.filter(c=>!c.excl);
 const tot=T?T.reduce((a,r)=>a+(+r.prospects||0),0):null,nOff=(OFF||[]).filter(offOpen).length;
 const fonc=String(E.fonctions||'').split(',').map(x=>x.trim()).filter(Boolean);
 el.innerHTML=`<div class="pv-card"><h3>Veille de marché</h3><dl>
   <dt>Secteur</dt><dd>${esc(P.secteur||'à choisir dans ton profil')}</dd>
   <dt>Cibles</dt><dd>${fonc.length?esc(fonc.slice(0,3).join(', '))+(fonc.length>3?` et ${fonc.length-3} autres`:''):'à définir'}</dd>
   <dt>Zone</dt><dd>${E.cp?esc(E.cp)+(E.rayon?' · '+esc(E.rayon)+' km':''):'France'}</dd>
   <dt>Offres repérées</dt><dd>${fmt(nOff)} à exploiter</dd></dl>
  <div class="pv-b"><button class="btn sm" data-set-go="etoffer">Paramétrer la veille</button><button class="btn sm" id="pv-veille">Éditer la veille</button><button class="btn sm gold" id="pv-etoffer">Étoffer la liste</button><button class="btn sm" data-set-go="profil">Paramétrer mon profil</button></div></div>
 <div class="pv-me"><button type="button" class="pv-hd" data-svgo="all"><span class="num">${fmt(L.length)}</span><span class="lab">${VIEWAS!==ME?'Prospects de '+esc(nomP(VIEWAS)):'Mes prospects'}</span><span class="sub">${tot!=null?`Équipe : ${fmt(tot)} prospects · `:''}ouvrir le tableau de suivi</span></button>
  <span class="pv-steps">${st.map(([k,l,v])=>`<button type="button" class="pv-st${k==='appel'&&v?' hot':''}" data-svgo="${k}">${esc(l)}<b>${fmt(v)}</b></button>`).join('')}</span>
  ${cnt.bounce||cnt.excl?`<span class="sub">${fmt(cnt.bounce||0)} non remis · ${fmt(cnt.excl||0)} écartés (Boond, exclusions)</span>`:''}</div>`;
 $('#pv-veille').onclick=()=>{setView('cons');setTimeout(()=>{const t=$('#off-t');if(t)t.scrollIntoView({block:'start'})},120)};
 $('#pv-etoffer').onclick=demanderEtoffer;
 el.querySelectorAll('[data-svgo]').forEach(b=>b.onclick=()=>{const k=b.dataset.svgo;if(k==='appel'){openDet('calls');return}drawSuivi.st=Object.assign(drawSuivi.st||{part:'',q:'',n:200},{f:k,n:200});setView('suivi')})}
async function demanderEtoffer(){const id=new Date().toISOString().replace(/[:.]/g,'-')+'-etoffer';
 if((ORDRES||[]).some(o=>o.type==='etoffer'&&o.statut==='a_faire'))return toast('Une demande est déjà en attente : l\'IA étoffera la liste à la prochaine vague');
 try{await dbRetry(()=>db.doc('ordres/'+id).set({type:'etoffer',statut:'a_faire',creeLe:new Date().toISOString(),nb:+(S.etoffer&&S.etoffer.nb)||50,secteur:(S.profil||{}).secteur||'',par:ME}));toast('Demande envoyée : l\'IA étoffera ta liste à la prochaine vague',6000)}
 catch(e){toast('Demande non envoyée : '+errMsg(e),6000)}}

/* ---------- onglet Équipe (admins) : profils et attribution des comptes ---------- */
async function loadEquipe(){const[a,b,c]=await Promise.all([sb.rpc('societes_equipe'),sb.rpc('acces_crees'),sb.from('profils').select('*').order('prenom')]);
 if(!a.error)EQ.socs=a.data||[];EQ.acces=b.error?null:new Map((b.data||[]).map(r=>[r.email,r]));if(!c.error)EQUIPE=c.data||[];drawEquipe(true)}
function nomP(e){const p=EQUIPE.find(x=>x.email===e);return p?[p.prenom,p.nom].filter(Boolean).join(' '):(e||'Non attribuée')}
function drawEquipe(force){const h=$('#eq-host');if(!h||!IS_ADMIN)return;if(!force&&h.contains(document.activeElement))return;
 if(!EQ.socs){h.innerHTML='<p class="mute">Chargement…</p>';loadEquipe();return}
 const S2=STATS_EQ||[],st=e=>S2.find(r=>r.email===e)||{},actifs=EQUIPE.filter(p=>p.actif);
 const opt=(v,sel)=>`<option value="${esc(v)}"${v===sel?' selected':''}>${esc(nomP(v))}</option>`;
 const q=norm(EQ.q),list=EQ.socs.filter(s=>(EQ.f===''||(EQ.f==='_'?!s.owner:s.owner===EQ.f))&&(!q||norm(s.nom+' '+s.id).includes(q)));
 h.innerHTML=`<section class="obj" aria-labelledby="eq-p-t"><div class="obj-h"><h2 id="eq-p-t">Profils</h2></div>
  <table class="eq-t"><thead><tr><th>Nom</th><th>Adresse</th><th>Rôle</th><th>Accès</th><th style="text-align:right">Sociétés</th><th style="text-align:right">Prospects</th><th style="text-align:right">Poussés</th><th></th></tr></thead><tbody>
  ${EQUIPE.map(p=>{const a=EQ.acces&&EQ.acces.get(p.email),s=st(p.email);return`<tr${p.actif?'':' style="opacity:.55"'}><td><b>${esc([p.prenom,p.nom].filter(Boolean).join(' '))}</b></td><td>${esc(p.email)}</td><td>${p.role==='admin'?'Administrateur':'Membre'}</td><td>${!p.actif?'Désactivé':a?`Créé${a.derniere_connexion?' · vu le '+esc(fdate(a.derniere_connexion)):''}`:'Pas encore créé'}</td><td style="text-align:right">${fmt(+s.societes||0)}</td><td style="text-align:right">${fmt(+s.prospects||0)}</td><td style="text-align:right">${fmt(+s.pousses||0)}</td>
   <td>${p.email===ME?'':`<div class="row" style="gap:6px;flex-wrap:nowrap">${p.actif?`<button class="btn sm" data-voir="${esc(p.email)}">Voir son profil</button>`:''}<button class="btn sm" data-eq-act="${esc(p.email)}">${p.actif?'Désactiver':'Réactiver'}</button>${a?`<button class="btn sm" data-eq-reinit="${esc(p.email)}">Réinitialiser l'accès</button>`:''}</div>`}</td></tr>`}).join('')}</tbody></table>
  <form id="eq-add" class="eq-add"><input id="eq-pr" placeholder="Prénom" required aria-label="Prénom"><input id="eq-no" placeholder="Nom" required aria-label="Nom"><input id="eq-em" type="email" placeholder="prenom.nom@astridsen.com" required aria-label="Adresse"><select id="eq-ro" aria-label="Rôle"><option value="membre">Membre</option><option value="admin">Administrateur</option></select><button class="btn sm gold">Créer le profil</button></form>
  <p class="hint" style="margin:8px 0 0">Une fois le profil créé, la personne ouvre la page, choisit « Première connexion » et crée son mot de passe avec cette adresse. « Réinitialiser l'accès » supprime son mot de passe : elle le recrée de la même façon.</p></section>
 <section class="obj" aria-labelledby="eq-s-t"><div class="obj-h"><h2 id="eq-s-t">Attribution des comptes <span class="mute" style="font-size:15px;font-weight:500">· ${pl(EQ.socs.length,'société')}</span></h2></div>
  <p class="note" style="margin:0 0 10px">Chaque société, et donc chacun de ses prospects, appartient à un seul profil : lui seul la voit dans ses listes et lui envoie des push. Un import ignore les sociétés et les adresses déjà attribuées à quelqu'un d'autre.</p>
  <div class="row" style="margin-bottom:10px"><select id="eq-f" aria-label="Filtrer par profil"><option value="">Tous les profils</option>${EQUIPE.map(p=>opt(p.email,EQ.f)).join('')}<option value="_"${EQ.f==='_'?' selected':''}>Non attribuées</option></select><input type="search" id="eq-q" value="${esc(EQ.q)}" placeholder="Rechercher une société" style="min-height:36px;border:1px solid var(--line);border-radius:10px;padding:0 10px;background:var(--panel);min-width:220px">
   <span class="mute" id="eq-n">${EQ.sel.size?pl(EQ.sel.size,'société sélectionnée','sociétés sélectionnées'):''}</span><select id="eq-to" aria-label="Attribuer à">${actifs.map(p=>opt(p.email,'')).join('')}</select><button class="btn sm gold" id="eq-go">Attribuer la sélection</button></div>
  <table class="eq-t"><thead><tr><th style="width:34px"><input type="checkbox" id="eq-all" aria-label="Tout sélectionner"></th><th>Société</th><th>Attribuée à</th><th style="text-align:right">Prospects</th><th style="text-align:right">Poussés</th></tr></thead><tbody>
  ${list.slice(0,400).map(s=>`<tr><td><input type="checkbox" data-eq-s="${esc(s.id)}"${EQ.sel.has(s.id)?' checked':''} aria-label="${esc(s.nom)}"></td><td>${esc(s.nom)}</td><td><select data-eq-o="${esc(s.id)}" aria-label="Attribuer ${esc(s.nom)}">${s.owner?'':'<option value="" selected>Non attribuée</option>'}${actifs.map(p=>opt(p.email,s.owner)).join('')}</select></td><td style="text-align:right">${fmt(+s.prospects||0)}</td><td style="text-align:right">${fmt(+s.pousses||0)}</td></tr>`).join('')}</tbody></table>
  ${list.length>400?`<p class="note">${fmt(list.length-400)} autres : affine la recherche.</p>`:''}</section>`;
 const attrib=async(ids,owner)=>{if(!ids.length)return toast('Sélectionne au moins une société');
  const{data,error}=await sb.rpc('attribuer',{p_ids:ids,p_owner:owner});if(error)return toast('Attribution impossible : '+sbErr(error).message,7000);
  toast(`${pl(+data||0,'société attribuée','sociétés attribuées')} à ${nomP(owner)}`);EQ.sel.clear();await loadEquipe();loadStatsEq();resync()};
 $('#eq-f').onchange=e=>{EQ.f=e.target.value;EQ.sel.clear();drawEquipe(true)};
 $('#eq-q').oninput=e=>{EQ.q=e.target.value;clearTimeout(drawEquipe.t);drawEquipe.t=setTimeout(()=>{drawEquipe(true);const x=$('#eq-q');x.focus();x.setSelectionRange(x.value.length,x.value.length)},250)};
 $('#eq-all').onchange=e=>{for(const s of list.slice(0,400))e.target.checked?EQ.sel.add(s.id):EQ.sel.delete(s.id);drawEquipe(true)};
 h.querySelectorAll('[data-eq-s]').forEach(c=>c.onchange=()=>{c.checked?EQ.sel.add(c.dataset.eqS):EQ.sel.delete(c.dataset.eqS);$('#eq-n').textContent=EQ.sel.size?pl(EQ.sel.size,'société sélectionnée','sociétés sélectionnées'):''});
 h.querySelectorAll('[data-eq-o]').forEach(s=>s.onchange=()=>attrib([s.dataset.eqO],s.value));
 $('#eq-go').onclick=()=>attrib([...EQ.sel],$('#eq-to').value);
 h.querySelectorAll('[data-voir]').forEach(b=>b.onclick=()=>{try{sessionStorage.setItem('sonar-voir',b.dataset.voir)}catch(e){}location.reload()});
 h.querySelectorAll('[data-eq-act]').forEach(b=>b.onclick=async()=>{const p=EQUIPE.find(x=>x.email===b.dataset.eqAct);if(!p)return;
  const{error}=await sb.from('profils').update({actif:!p.actif}).eq('email',p.email);if(error)return toast('Non enregistré : '+sbErr(error).message,6000);toast(p.actif?'Profil désactivé':'Profil réactivé');loadEquipe();loadStatsEq()});
 h.querySelectorAll('[data-eq-reinit]').forEach(b=>b.onclick=async()=>{const e=b.dataset.eqReinit;if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='Confirmer la réinitialisation';setTimeout(()=>{b.dataset.ok='';b.textContent="Réinitialiser l'accès"},5000);return}
  const{error}=await sb.rpc('reinit_acces',{p_email:e});if(error)return toast('Impossible : '+sbErr(error).message,6000);toast('Accès réinitialisé : '+nomP(e)+' recrée son mot de passe avec « Première connexion »',7000);loadEquipe()});
 $('#eq-add').onsubmit=async e=>{e.preventDefault();const em=$('#eq-em').value.trim().toLowerCase();if(!/@/.test(em))return toast('Adresse invalide');
  const{error}=await sb.from('profils').insert({email:em,prenom:$('#eq-pr').value.trim(),nom:$('#eq-no').value.trim(),role:$('#eq-ro').value,actif:true});
  if(error)return toast('Profil non créé : '+(/duplicate/.test(error.message)?'cette adresse a déjà un profil':sbErr(error).message),6000);toast('Profil créé');loadEquipe();loadStatsEq()}}


/* ---------- reprise des données de l'ancienne appli claude.ai (admin) ---------- */
async function importAncien(){const st=$('#im-st'),b=$('#im-go');let d;
 try{d=JSON.parse($('#im-t').value)}catch(e){st.textContent='Texte illisible : colle l\'export complet copié depuis l\'ancienne appli.';return}
 if(!d||!d.collections)return st.textContent='Ce texte n\'est pas un export de l\'ancienne appli.';
 const autres=new Set();{const{data}=await sb.rpc('societes_equipe');for(const r of data||[])if(r.owner&&r.owner!==ME)autres.add(r.id)}
 const rows=[];let skip=0;
 for(const[c,L]of Object.entries(d.collections))for(const x of L||[]){if(!x||x.id==null)continue;if(c==='societes'&&autres.has(String(x.id))){skip++;continue}
  rows.push({scope:PERSO.has(c)?ME:'shared',coll:c,id:String(x.id),owner:c==='societes'?ME:null,data:x.data||{}})}
 if(d.boondFile)rows.push({scope:'shared',coll:'fichiers',id:'boond',owner:null,data:d.boondFile});
 b.disabled=true;let n=0;
 try{for(let i=0;i<rows.length;i+=40){const part=rows.slice(i,i+40);const{error}=await sb.from('docs').upsert(part,{onConflict:'scope,coll,id'});if(error)throw sbErr(error);n+=part.length;st.textContent=`${fmt(n)} / ${fmt(rows.length)} documents repris…`}
  st.textContent=`${fmt(n)} documents repris${skip?` · ${pl(skip,'société ignorée','sociétés ignorées')} (déjà attribuées à un autre profil)`:''}.`;$('#im-t').value='';
  await resync();loadBoondFile();loadStatsEq();EQ.socs=null;drawEquipe(true)}
 catch(e){st.textContent='Reprise interrompue après '+fmt(n)+' documents : '+(e.message||e.code)+'. Relance l\'import : il reprend sans doublon.'}
 finally{b.disabled=false}}
/* ---------- connexion ---------- */
function showLogin(msg,err){const f=$('#login');f.hidden=false;$('#lg-msg').textContent=msg||'Connecte-toi avec ton adresse Astridsen.';$('#lg-msg').classList.toggle('err',!!err);$('#sync-t').textContent='Non connecté';setTimeout(()=>$('#lg-e').focus(),50)}
async function logout(){try{await sb.auth.signOut()}catch(e){}location.reload()}
function loginBind(){const go=async create=>{const email=$('#lg-e').value.trim().toLowerCase(),password=$('#lg-p').value;
  if(!/@/.test(email))return showLogin('Saisis ton adresse mail.',true);if(password.length<8)return showLogin('Le mot de passe doit faire au moins 8 caractères.',true);
  $('#lg-go').disabled=$('#lg-new').disabled=true;$('#lg-msg').classList.remove('err');$('#lg-msg').textContent=create?'Création de ton accès…':'Connexion…';
  try{const r=create?await sb.auth.signUp({email,password}):await sb.auth.signInWithPassword({email,password});
   if(r.error){const m=String(r.error.message||'');
    if(create&&/already|registered|exists/i.test(m))return showLogin('Cet accès existe déjà : connecte-toi avec ton mot de passe.',true);
    if(create&&/database error|profil/i.test(m))return showLogin('Aucun profil actif pour cette adresse : demande à un administrateur de te créer dans l\'onglet Équipe.',true);
    if(/confirm/i.test(m))return showLogin('Adresse pas encore confirmée : l\'administrateur doit désactiver la confirmation par mail dans Supabase.',true);
    return showLogin(create?'Accès non créé : '+m:'Adresse ou mot de passe incorrect.',true)}
   if(!r.data.session)return showLogin('Accès créé, mais Supabase attend une confirmation par mail : l\'administrateur doit désactiver cette confirmation.',true);
   $('#lg-p').value='';start(r.data.session)}
  catch(e){showLogin('Serveur injoignable : réessaie dans un moment.',true)}finally{$('#lg-go').disabled=$('#lg-new').disabled=false}};
 $('#lg-f').onsubmit=e=>{e.preventDefault();go(false)};$('#lg-new').onclick=()=>go(true);
 $('#lg-forgot').onclick=()=>showLogin('Demande à un administrateur de réinitialiser ton accès (onglet Équipe), puis choisis « Première connexion » pour recréer ton mot de passe.')}

/* ---------- démarrage ---------- */
async function start(session){if(STARTED)return;STARTED=true;
 ME=String(session.user.email||'').toLowerCase();$('#login').hidden=true;$('#sync-t').textContent='Chargement…';
 const{data:pr,error:pe}=await sb.from('profils').select('*').eq('email',ME).maybeSingle();
 if(pe||!pr||!pr.actif){STARTED=false;await sb.auth.signOut();return showLogin(pr&&!pr.actif?'Ton profil est désactivé : contacte un administrateur.':'Aucun profil actif pour '+ME+' : demande à un administrateur de te créer.',true)}
 PROFIL=pr;IS_ADMIN=pr.role==='admin';document.body.classList.add('gh');
 {const{data}=await sb.from('profils').select('*').order('prenom');EQUIPE=data||[]}
 {let v='';try{v=sessionStorage.getItem('sonar-voir')||''}catch(e){}VIEWAS=(v&&v!==ME&&EQUIPE.some(p=>p.email===v&&p.actif))?v:ME;
  if(VIEWAS!==ME){document.body.classList.add('ro');$('main').insertAdjacentHTML('afterbegin',`<div class="ro-ban" role="status">Tu consultes le profil de <b>${esc(nomP(VIEWAS))}</b> en lecture seule : rien ne peut y être modifié. <button type="button" class="btn sm" id="ro-back">Revenir à mon profil</button></div>`);$('#ro-back').onclick=()=>{try{sessionStorage.removeItem('sonar-voir')}catch(e){}location.reload()}}}
 DEF.push.signature=[moiNom(),'Astridsen',ME,'7 rue de Magdebourg – 75116 Paris','www.astridsen.com'].join('\n');DEF.push.testA=ME;
 if(IS_ADMIN){$('#im-host').hidden=false;$('#im-go').onclick=importAncien}
 {const oth=EQUIPE.filter(p=>p.actif&&p.email!==ME);$('#who').innerHTML=`<b>${esc(moiNom())}</b>${oth.length?`<select id="voir" aria-label="Profil affiché"><option value="">Mon profil</option>${oth.map(p=>`<option value="${esc(p.email)}"${VIEWAS===p.email?' selected':''}>Voir : ${esc(nomP(p.email))}</option>`).join('')}</select>`:''}`;const vs=$('#voir');if(vs)vs.onchange=()=>{try{vs.value?sessionStorage.setItem('sonar-voir',vs.value):sessionStorage.removeItem('sonar-voir')}catch(e){}location.reload()}}$('#who').hidden=false;$('#t-equipe').hidden=!IS_ADMIN;
 db=DB;
 try{await loadAll()}catch(e){$('#sync-t').textContent='Lecture des données impossible';toast('Lecture des données impossible : '+e.message,8000);return}
 DBX.loaded=true;rtStart();setInterval(poll,60e3);setInterval(resync,10*60e3);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});
 loadBoondFile();loadStatsEq();setInterval(loadStatsEq,3*60e3);
 db.doc('equipe/references').onSnapshot(sn=>{REFS_EQ=sn.exists?(sn.data().liste||[]).filter(Boolean):[];if(VIEW==='reglages')drawRefsEq()});
 let got=0;const tm=setTimeout(()=>{if(!READY)$('#sync-t').textContent='Les données tardent à arriver…'},10000);
 const ready=()=>{if(++got<3)return;if(!READY){READY=true;clearTimeout(tm);render()}};
 db.doc('config/settings').onSnapshot(sn=>{S=deepMerge(JSON.parse(JSON.stringify(DEF)),sn.exists?sn.data():{});ready.s||(ready.s=1,ready());render()},e=>{ready.s||(ready.s=1,ready())});
 db.collection('ordres').onSnapshot(sn=>{ORDRES=sn.docs.map(x=>({id:x.id,...x.data()})).sort((a,b)=>String(b.id).localeCompare(String(a.id)));if(PANEL&&PANEL.live)PANEL.draw();if(AU&&AU.state)auDraw()},e=>{});
 db.collection('offres').onSnapshot(sn=>{OFF=sn.docs.map(x=>({...x.data(),id:x.id}));drawOffres()},e=>{});
 db.collection('besoins').onSnapshot(sn=>{BES=sn.docs.map(x=>({id:x.id,...x.data()}));render();drawBesSyn()},e=>{});
 db.collection('consultants').onSnapshot(sn=>{CONS=sn.docs.map(x=>({id:x.id,...x.data()})).sort((a,b)=>ts(b.addedAt)-ts(a.addedAt));render();if(PANEL&&PANEL.live)PANEL.draw()},e=>{});
 db.collection('boond').onSnapshot(sn=>{setBoond(sn.docs.map(x=>({id:x.id,...x.data()})));render()},e=>{});
 db.doc('config/meta').onSnapshot(sn=>{META={...(sn.exists?sn.data():{})};ready.m||(ready.m=1,ready());render()},e=>{ready.m||(ready.m=1,ready())});
 db.collection('societes').onSnapshot(sn=>{const next=new Map();for(const x of sn.docs){next.set(x.id,x.data());known.add(x.id)}
  for(const[sl,v]of SOCS)if(!next.has(sl)&&pend.has(sl)&&!known.has(sl))next.set(sl,v);SOCS=next;ready.c||(ready.c=1,ready());render()},
  e=>{toast('Lecture des données impossible : '+(e.message||e.code));ready.c||(ready.c=1,ready())});
 auInit();if(!PAGES.has(VIEW))setView('auto');tourAuto();
 sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT')location.reload()});
 window.__pm={version:1,
  moi:()=>({email:ME,prenom:PROFIL.prenom,nom:PROFIL.nom,role:PROFIL.role}),
  pret:()=>READY&&DBX.loaded,
  temps_reel:()=>RT,
  doc:path=>{const p=String(path).split('/'),r=bucket(p[0]).get(p.slice(1).join('/'));return r?JSON.parse(JSON.stringify(r.data)):null},
  ids:coll=>[...bucket(coll).entries()].filter(([id,r])=>mineRow(coll,r)).map(([id])=>id),
  ecrire:(path,data,merge)=>dbRetry(()=>docRef(path).set(data,{merge:!!merge})),
  maj:(path,patch)=>dbRetry(()=>docRef(path).update(patch)),
  reglages:()=>JSON.parse(JSON.stringify(S)),
  references:()=>REFS_EQ.slice(),
  contact:email=>{const e=String(email||'').toLowerCase().trim(),c=allContacts().find(x=>String(x.email||'').toLowerCase().trim()===e);return c?JSON.parse(JSON.stringify(c)):null},
  contacts:()=>allContacts().map(c=>JSON.parse(JSON.stringify(c))),
  marquer:async(email,fields)=>{const e=String(email||'').toLowerCase().trim(),c=allContacts().find(x=>String(x.email||'').toLowerCase().trim()===e);if(!c)throw new Error('Contact introuvable dans tes prospects : '+email);await patchContact(c,fields);return true},
  plan:async()=>{const t0=(window.__pm.doc('auto/plan')||{}).at||'';auPlan(true);for(let i=0;i<40;i++){await sleep(250);const p=window.__pm.doc('auto/plan');if(p&&p.at&&p.at!==t0)return p}return window.__pm.doc('auto/plan')},
  ajouter:async(list,source)=>{const IDX=index(),groups={};let n=0,deja=0;
   for(const x of list||[]){const e=String(x.email||'').toLowerCase().trim(),soc=String(x.soc||'').trim();if(!e||!soc||!/@/.test(e))continue;if(IDX.get(ekey(e))){deja++;continue}
    const sl=slug(soc),k=ekey(e);groups[sl]=groups[sl]||{nom:(SOCS.get(sl)||{}).nom||soc,contacts:{}};
    groups[sl].contacts[k]={soc,prenom:x.prenom||'',nom:x.nom||'',poste:x.poste||x.titre||'',secteur:x.secteur||(x.dc?'Datacenter':''),accroche:x.accroche||'',civ:x.civ||'',email:e,source:source||'claude',addedAt:new Date().toISOString()};IDX.set(k,{sl,k});n++}
   const logs=[];await writeGrouped(groups,{log:t=>logs.push(t)},'Ajout');
   const ok=Object.values(groups).reduce((a,g)=>a+Object.keys(g.contacts||{}).length,0);return{ajoutes:ok,deja,ignores:n-ok,notes:logs}},
  libres:async noms=>{const L=(noms||[]).map(n=>({nom:n,sl:slug(n)}));const{data,error}=await sb.rpc('proprietaires',{p_emails:[],p_socs:L.map(x=>x.sl)});if(error)throw sbErr(error);
   const own=new Map((data||[]).map(r=>[r.cle,r]));return L.map(x=>{const o=own.get(x.sl),bs=(()=>{try{return boondSocKnown({soc:x.nom})}catch(e){return false}})();return{nom:x.nom,libre:!(o&&o.owner&&o.owner!==ME),proprietaire:o&&o.owner&&o.owner!==ME?(o.prenom||o.owner):'',boond:!!bs}})},
  stats:()=>{try{return auStats()}catch(e){return null}},
  rafraichir:()=>poll()}}
async function loadBoondFile(){try{const r=bucket('fichiers','shared').get('boond');if(!r)return;const d=r.data||{};const sp=v=>new Set(String(v||'').split('\n').filter(Boolean));
 BFILE={he:sp(d.he),n:sp(d.n),s:sp(d.s),importLe:d.importLe,fichiers:d.fichiers||[],nContacts:d.nContacts||0};if(typeof render==='function'&&READY)render()}catch(e){}}
(async()=>{
 if(!window.supabase||!window.supabase.createClient){$('#sync-t').textContent='Bibliothèque Supabase introuvable (supabase.js)';return}
 sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'pmoe-auth'}});
 loginBind();
 let s=null;try{const{data}=await sb.auth.getSession();s=data&&data.session}catch(e){}
 if(s)start(s);else showLogin();
})();
