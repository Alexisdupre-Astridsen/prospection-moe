# Étape de build : tableau de bord unique, les autres parties s'ouvrent en fenêtre (exécuté par build.py)
rep("function setView(v){if(v==='equipe'&&!IS_ADMIN)v='auto';","function setView0(v){if(v==='equipe'&&!IS_ADMIN)v='auto';")
rep('aria-controls="v-auto">Accueil</button>','aria-controls="v-auto">Tableau de bord</button>')
for t in ['reponses','suivi','besoins','plateformes']:  # onglets remplacés par des fenêtres
    rep(f'<button class="tab" role="tab" id="t-{t}" data-tab="{t}" aria-controls="v-{t}">',f'<button class="tab" role="tab" id="t-{t}" data-tab="{t}" aria-controls="v-{t}" hidden>')
a=s.find('<section class="view" id="v-auto"');z=s.find('<section class="view" id="v-suivi"')
if a<0 or z<a: raise SystemExit('tableau de bord introuvable')
s=s[:a]+(here/'src/dashboard.html').read_text(encoding='utf-8')+s[z:]
rep(""" const k=(n,lab,sub,o={})=>`<${o.go?`button type="button" data-tab-go="${o.go}"`:'div'} class="hm-k${o.go?' go':''}${o.alert?' alert':''}"><span class="num">${n}</span><span class="lab">${esc(lab)}</span><span class="sub">${esc(sub)}</span></${o.go?'button':'div'}>`;""",
""" const k=(n,lab,sub,o={})=>{const a=o.go?`data-tab-go="${o.go}"`:o.set?`data-set-go="${o.set}"`:o.det?`data-det="${o.det}"`:'',tag=o.who?`<span class="tag ${o.who}">${o.who==='ia'?'IA':'À toi'}</span>`:'';return`<${a?`button type="button" ${a}`:'div'} class="hm-k${a?' go':''}${o.alert?' alert':''}${o.who?' w-'+o.who:''}">${tag}<span class="num">${n}</span><span class="lab">${esc(lab)}</span><span class="sub">${esc(sub)}</span></${a?'button':'div'}>`};""")
rep("""el.innerHTML=[k(fmt(s.push||0),'Push envoyés',`objectif ${fmt(obj)} · ${Math.round(100*(s.push||0)/Math.max(1,obj))} %`),k(fmt(rel),'Relances',`push ${fmt(s.relance||0)} · réf. ${fmt(s.relance_ref||0)} · DT ${fmt(s.relance_cons||0)}`),k(fmt(s.ref||0),'Demandes de référencement','envoyées par l\\'IA'),k(fmt(s.cons||0),'Push consultants (DT)','envoyés par l\\'IA')].join('');""",
"""el.innerHTML=[k(fmt(s.push||0),'Push envoyés',`objectif ${fmt(obj)} · ${Math.round(100*(s.push||0)/Math.max(1,obj))} % · régler le mail et les PJ`,{set:'push',who:'ia'}),k(fmt(rel),'Relances',`push ${fmt(s.relance||0)} · réf. ${fmt(s.relance_ref||0)} · DT ${fmt(s.relance_cons||0)} · régler`,{set:'relance',who:'ia'}),k(fmt(s.ref||0),'Demandes de référencement','régler le mail de référencement',{set:'push',who:'ia'}),k(fmt(s.cons||0),'Push consultants (DT)','régler le mail et les DT',{set:'cons',who:'ia'})].join('');""")
rep("""k(fmt(todo),'À répondre','réponses qui attendent ta réponse',{go:'reponses',alert:todo>0}),k(fmt(nW),'Attente retour','tu as répondu, on attend leur retour',{go:'reponses'}),
   k(fmt(tr),'Transférés automatiquement',`${fmt(s.rep_transfert||0)} remerciements · ${fmt(s.redir||0)} remplaçants`),k(fmt(bnc),'Non remis','adresses écartées',{alert:bnc>0})]""",
"""k(fmt(todo),'À répondre','réponses qui attendent ta réponse',{go:'reponses',alert:todo>0,who:'bm'}),k(fmt(nW),'Attente retour','tu as répondu, on attend leur retour',{go:'reponses',who:'bm'}),
   k(fmt(tr),'Transférés automatiquement',`${fmt(s.rep_transfert||0)} remerciements · ${fmt(s.redir||0)} remplaçants`,{who:'ia'}),k(fmt(bnc),'Non remis','adresses écartées automatiquement',{alert:bnc>0,who:'ia'})]""")
rep('</style>\n<script>new MutationObserver', (here/'src/layout.css').read_text(encoding='utf-8')+'</style>\n<script>new MutationObserver')
for t,lab in [('synthese','Statistiques'),('offre',"Push de l'offre"),('ref','Référencement'),('cons','Consultants')]:
    rep(f'aria-controls="v-{t}" style="display:none">{lab}</button>',f'aria-controls="v-{t}" style="display:none" hidden>{lab}</button>')
rep("""<p class="hint" style="margin:0 0 10px">Ta connexion Outlook ne permet pas d'attacher un fichier : chaque document part en lien. Colle un lien de partage SharePoint ou OneDrive ouvert aux personnes extérieures.</p>""",
 """<p class="hint" style="margin:0 0 10px">L'IA joint à chaque push les deux présentations PDF : <a href="pj/Astridsen%20-%20P%C3%B4le%20ma%C3%AEtrise%20d'oeuvre.pdf" target="_blank" rel="noopener">pôle maîtrise d'œuvre</a> et <a href="pj/Astridsen%20-%20RADAR.pdf" target="_blank" rel="noopener">RADAR</a>. Les liens ci-dessous, s'il y en a, s'ajoutent dans le texte du mail.</p>""")
rep("function drawPerso(){const el=$('#hm-perso');","function drawPerso0(){const el=$('#hm-perso');")
rep("""  $('#hm-ret').innerHTML=[k(fmt(todo),'À répondre','réponses qui attendent ta réponse',{go:'reponses',alert:todo>0,who:'bm'}),k(fmt(nW),'Attente retour','tu as répondu, on attend leur retour',{go:'reponses',who:'bm'}),
   k(fmt(tr),'Transférés automatiquement',`${fmt(s.rep_transfert||0)} remerciements · ${fmt(s.redir||0)} remplaçants`,{who:'ia'}),k(fmt(bnc),'Non remis','adresses écartées automatiquement',{alert:bnc>0,who:'ia'})].join('')}""",
"""  {const nT=((AU&&AU.state&&AU.state.aTraiter)||[]).length;
  $('#hm-ret').innerHTML=[k(fmt(todo),'À répondre','réponses qui attendent ta réponse',{go:'reponses',alert:todo>0,who:'bm'}),k(fmt(nW),'Attente retour','tu as répondu, on attend leur retour',{go:'reponses',who:'bm'}),k(fmt(nT),'Points remontés par l\\'IA','rendez-vous, questions, validations à faire',{go:'todo',alert:nT>0,who:'bm'})].join('');
  const ri=$('#hm-ret-i');if(ri)ri.innerHTML=`<span class="tag ia">IA</span>Pour info : ${fmt(tr)} transférés automatiquement (${fmt(s.rep_transfert||0)} remerciements, ${fmt(s.redir||0)} remplaçants) · ${fmt(bnc)} non remis, adresses écartées`}}""")
rep('<div class="sv-wrap"><table class="sv-t">','<div class="sv-wrap"><table class="sv-t stack">')
rep("function drawCalls(part){\n const st=drawCalls.st","function drawCallsTable(part){\n const st=drawCalls.st")
rep('<div class="sync"><span class="who" id="who" hidden></span>','<div class="sync"><span class="who" id="who" hidden></span><button class="btn sm" id="b-tour" type="button">Visite guidée</button>')
