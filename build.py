#!/usr/bin/env python3
"""Construit index.html (version GitHub Pages + Supabase) à partir de l'appli claude.ai.
Usage : python3 build.py <source index.html>  → écrit ./index.html"""
import sys, pathlib
here=pathlib.Path(__file__).parent
src=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/home/claude/app/index.html').read_text(encoding='utf-8')
s=src
def rep(old,new,n=1):
    global s
    c=s.count(old)
    if c!=n: raise SystemExit(f'Motif trouvé {c} fois (attendu {n}) : {old[:90]!r}')
    s=s.replace(old,new)

# 1. styles
CSS=r'''
.login{position:fixed;inset:0;z-index:60;background:var(--band);display:grid;place-items:center;padding:20px;overflow:auto}
.lg-card{background:var(--panel);color:var(--ink);border-radius:16px;padding:28px 26px;width:min(440px,100%);display:grid;gap:14px;box-shadow:0 20px 60px rgba(0,0,0,.25)}
.lg-card h2{margin:0;font-size:32px;font-weight:800;line-height:1.05}.lg-card h2 span{color:var(--gold)}
.lg-card label{display:grid;gap:6px;font-weight:600;font-size:14px}
.lg-card input{min-height:44px;border:1px solid var(--line);border-radius:10px;padding:0 12px;background:var(--bg)}
.lg-b{display:flex;gap:10px;flex-wrap:wrap}.lg-msg{margin:0;font-size:14px;color:var(--mute)}.lg-msg.err{color:var(--red);font-weight:600}
.lk{background:none;border:0;padding:0;color:var(--mute);text-decoration:underline;cursor:pointer;justify-self:start;font-size:14px}
.who{display:inline-flex;align-items:center;gap:8px}.who b{color:#f3f0e6;font-weight:700}
body.gh #b-sync,body.gh #b-start,body.gh #start,body.gh #ex-host{display:none!important}
.eq-t{width:100%;border-collapse:collapse}.eq-t td,.eq-t th{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left;font-size:14px;vertical-align:middle}
.eq-t select,.eq-add input,.eq-add select,#eq-f,#eq-to{min-height:36px;border:1px solid var(--line);border-radius:8px;padding:0 8px;background:var(--panel)}
.eq-add{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.eq-add input{min-width:150px}
.rf-row{display:grid;grid-template-columns:minmax(130px,1.1fr) repeat(3,minmax(110px,1fr)) 36px;gap:8px;align-items:center;margin-bottom:8px}
.rf-row input,.rf-row select{min-height:38px;border:1px solid var(--line);border-radius:8px;padding:0 8px;background:var(--panel);width:100%}
.rf-hors{grid-column:1/-1;color:var(--red);font-size:13px}.rf-lab>span{display:block;font-weight:600;margin-bottom:6px}
.chips{display:flex;flex-wrap:wrap;gap:8px}.chip{display:inline-flex;gap:6px;align-items:center;border:1px solid var(--line);border-radius:999px;padding:4px 12px;background:var(--soft);font-size:14px}
.chip button{background:none;border:0;cursor:pointer;color:var(--mute);padding:0 0 0 2px;font-size:13px}
.pf-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}
@media (max-width:700px){.rf-row{grid-template-columns:1fr 1fr}.eq-t{font-size:13px}}
'''
rep('</style>\n<script>new MutationObserver', CSS+'</style>\n<script>new MutationObserver')

# 2. bibliothèque Supabase (copie locale)
rep('<div class="toast" id="toast" hidden></div>\n\n<script>\n{', '<div class="toast" id="toast" hidden></div>\n<script src="supabase.js"></script>\n<script>\n{')

# 3. écran de connexion, profil dans le bandeau, onglet Équipe
rep('<body>\n', '''<body>
<div class="login" id="login" hidden><form class="lg-card" id="lg-f" novalidate>
 <h2 class="lg-wm">SONAR</h2><p class="lg-sub">Prospection Astridsen</p>
 <p class="lg-msg" id="lg-msg">Connecte-toi avec ton adresse Astridsen.</p>
 <label>Adresse mail<input type="email" id="lg-e" autocomplete="username" required></label>
 <label>Mot de passe<input type="password" id="lg-p" autocomplete="current-password" required minlength="8"></label>
 <div class="lg-b"><button class="btn gold" type="submit" id="lg-go">Se connecter</button><button class="btn" type="button" id="lg-new">Première connexion : créer mon mot de passe</button></div>
 <button type="button" class="lk" id="lg-forgot">Mot de passe oublié ?</button>
</form></div>
''')
rep('<div class="sync"><span id="chrome-st"', '<div class="sync"><span class="who" id="who" hidden></span><span id="chrome-st"')
rep('''aria-controls="v-reglages">Réglages</button>''', '''aria-controls="v-reglages">Réglages</button>
  <button class="tab" role="tab" id="t-equipe" data-tab="equipe" aria-controls="v-equipe" hidden>Équipe</button>''')
rep('''<section class="view" id="v-reglages" role="tabpanel" aria-labelledby="t-reglages" hidden>
''', '''<section class="view" id="v-equipe" role="tabpanel" aria-labelledby="t-equipe" hidden><div id="eq-host"></div>
  <details class="obj rg-more" id="im-host" hidden><summary>Reprendre les données de l'ancienne appli (claude.ai)</summary>
   <p class="note">Dans l'ancienne appli : Réglages › « Passage à la version équipe » › Préparer, puis Copier. Colle le texte ici et importe. Les sociétés arrivent attribuées à toi ; réglages, cadence, ordres et journal arrivent dans ton profil ; besoins, consultants, offres et liste Boond sont partagés avec l'équipe. Relancer l'import ne crée pas de doublon.</p>
   <textarea id="im-t" rows="5" placeholder="Colle ici l'export" aria-label="Export de l'ancienne appli" style="width:100%;border:1px solid var(--line);border-radius:10px;padding:10px;background:var(--panel)"></textarea>
   <div class="row" style="margin-top:8px"><button class="btn sm gold" id="im-go">Importer</button><span id="im-st" class="mute"></span></div></details></section>
<section class="view" id="v-reglages" role="tabpanel" aria-labelledby="t-reglages" hidden>
  <section class="obj" aria-labelledby="pf-t"><div class="obj-h"><h2 id="pf-t">Mon profil</h2></div><div id="pf-host"></div></section>
  <section class="obj" aria-labelledby="rf-t"><div class="obj-h"><h2 id="rf-t">Références Astridsen</h2></div><div id="rf-host"></div></section>
''')
rep('''<section class="obj" aria-labelledby="hm-k-t">''', '''<section class="obj" aria-labelledby="hm-eq-t"><div class="obj-h"><h2 id="hm-eq-t">Prospects</h2></div><div id="hm-eq" class="hm-g4"></div></section>
  <section class="obj" aria-labelledby="hm-k-t">''')

# 3b. pas de coordonnées personnelles dans le fichier public (remplies au démarrage depuis le profil)
rep('testA:"alexis.dupre@astridsen.com, abdeljalil.alami@astridsen.com",','testA:"",')
rep('signature:"Alexis DUPRE\\nResponsable pôle MOE - Energie\\n+33 6 49 11 28 66\\nalexis.dupre@astridsen.com\\n7 rue de Magdebourg – 75116 Paris\\nwww.astridsen.com",','signature:"",')
# 3c. nouveau nom : SONAR (prospection de l'équipe Astridsen, en pendant de RADAR)
rep('<title>Prospection MOE</title>','<title>SONAR · prospection Astridsen</title>\n<link rel="icon" type="image/svg+xml" href="favicon.svg">\n<link rel="icon" type="image/png" sizes="32x32" href="favicon-32.png">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">')
rep('<h1>Prospection <span>MOE</span></h1>','<h1>SONAR <span>prospection</span></h1>')
s=s.replace("l'appli Prospection MOE","SONAR").replace("sur la tâche « Prospection MOE »","sur ta tâche de prospection")
# 4. utilisateur connecté au lieu d'une adresse fixe
JS=(here/'src/pm_supabase.js').read_text(encoding='utf-8')
DECL=JS[JS.index('/*DECL*/'):JS.index('/*FINDECL*/')+len('/*FINDECL*/')]
JS=JS.replace(DECL,'/* déclarations placées en tête du script */')
rep("const ME='alexis.dupre@astridsen.com', OWN='@astridsen.com';", "let ME=''; const OWN='@astridsen.com';\n"+DECL)
rep("<b>De :</b> Alexis Dupre &lt;${ME}&gt;", "<b>De :</b> ${esc(moiNom())} &lt;${ME}&gt;")
rep("Tu aides Alexis Dupré, responsable du pôle maîtrise d'œuvre (MOE) d'Astridsen,", "Tu aides ${moiNom()}, du pôle maîtrise d'œuvre (MOE) d'Astridsen,")
rep("- next : la prochaine action concrète pour Alexis, en une phrase.", "- next : la prochaine action concrète pour ${moiPrenom()}, en une phrase.")
rep("ajoutePar:o.ajoutePar||'alexis'", "ajoutePar:o.ajoutePar||ME")
rep("[...new Set(['Alexis Dupré','Abdeljalil Alami','Damien Leclair',", "[...new Set([...EQUIPE.map(p=>[p.prenom,p.nom].filter(Boolean).join(' ')),'Abdeljalil Alami','Damien Leclair',")
rep("let s=n+t+' Alexis Dupré';", "let s=n+t+' '+moiNom();")
rep("Bien cordialement,\\nAlexis Dupré`", "Bien cordialement,\\n${moiNom()}`")
rep("depuis le compte d'Alexis Dupré.\"", "depuis le compte de \"+moiNom()+\".\"")

# 5. Boond : liste lue dans la base (plus de fichier public)
i=s.find("(async()=>{try{const r=await fetch('boond.json'"); j=s.find('\n',i)
if i<0: raise SystemExit('boond.json introuvable')
s=s[:i]+'/* liste Boond : chargée depuis la base (loadBoondFile) */'+s[j:]

# 6. références imposées par la liste de l'équipe
rep("function refsFor(sect){", "function refsFor(sect){return refsOk(refsRaw(sect))}\nfunction refsRaw(sect){")
rep("${field('Références citées selon le secteur','push.refs',P.refs,'area','Une ligne par secteur : « mot du secteur = références ». La ligne « * = … » sert par défaut.')}",
    "<div class=\"rf-lab\"><span>Références citées</span>${refsEditor(P.refs)}</div>")

# 7. un prospect = un profil
rep("""async function writeGrouped(groups,job,label){
 const keys=Object.keys(groups);""", """async function writeGrouped(groups,job,label){
 try{await filtreProprio(groups,job)}catch(e){job&&job.log&&job.log('Vérification des attributions impossible : '+(e.message||e.code))}
 const keys=Object.keys(groups);""")
rep("""  else{await db.doc('societes/'+sl).set(SOCS.get(sl));known.add(sl)}
 }));
 pend.set(sl,p);return p}""", """  else{await db.doc('societes/'+sl).set(SOCS.get(sl));known.add(sl)}
 })).catch(e=>{if(e&&(e.code==='failed-precondition'||e.code==='permission-denied')){toast(e.message,6000);if(!known.has(sl)){SOCS.delete(sl);render()}}throw e});
 pend.set(sl,p);return p}""")

# 8. vues : Équipe, Réglages, Accueil
rep("function setView(v){if(!['auto','reponses','suivi','besoins','reglages','synthese','plateformes','offre','ref','cons'].includes(v))v='auto';",
    "function setView(v){if(v==='equipe'&&!IS_ADMIN)v='auto';if(!['auto','reponses','suivi','besoins','reglages','equipe','synthese','plateformes','offre','ref','cons'].includes(v))v='auto';")
rep(" if(VIEW==='reglages')return;\n", " if(VIEW==='reglages'){drawProfil();return}\n if(VIEW==='equipe'){drawEquipe();return}\n")
rep("function drawHome(){const el=$('#hm-kpi');", "function drawHome(){drawEqKpi();const el=$('#hm-kpi');")
rep("case'capability_disabled':case'not_granted':return'Les connecteurs ne sont pas disponibles dans cette vue : ouvre la page depuis claude.ai.';",
    "case'capability_disabled':case'not_granted':return'Outlook et Lusha ne sont pas reliés à cette page : cette action passe par ton automatisation Claude (Chrome + Outlook).';")
rep("$('#sync-t').textContent=META.lastSync?'Outlook synchronisé le '+fdate(META.lastSync):'Outlook pas encore synchronisé';",
    "$('#sync-t').textContent=META.lastSync?'Outlook synchronisé le '+fdate(META.lastSync):'Outlook : synchronisé par ton automatisation Claude';")

# 8b. l'export vers la version équipe n'a de sens que dans l'ancienne appli
x=s.find('/* ---------- transfert direct vers SONAR (Supabase) ---------- */');x=x if x>=0 else s.find('/* ---------- export vers la version équipe ---------- */');y=s.find('/* ---------- démarrage ---------- */')
if 0<=x<y: s=s[:x]+s[y:]
x=s.find('<details class="obj rg-more" id="ex-host">');y=s.find('</details>',x)
if x>=0: s=s[:x]+s[y+len('</details>'):]
x=s.find('<div class="banner" id="ts-ban">');y=s.find('<div class="banner" id="start"',x)
if x>=0: s=s[:x]+s[y:]
# 8c. tableau de bord unique
exec((here/'src/build_layout.py').read_text(encoding='utf-8'))
# 9. démarrage Supabase à la place de claude.use
a=s.find('/* ---------- démarrage ---------- */'); b=s.rfind('\n}\n</script>')
if a<0 or b<a: raise SystemExit('bloc de démarrage introuvable')
s=s[:a]+JS+'\n'+(here/'src/pm_layout.js').read_text(encoding='utf-8')+s[b:]

for bad in ['claude.use(',"fetch('boond.json'","'alexis.dupre@astridsen.com'"]:
    if bad in s: raise SystemExit('reste : '+bad)
import time as _t
BUILD=_t.strftime('%Y%m%d%H%M%S')
s=s.replace("const BUILD='__BUILD__'","const BUILD='"+BUILD+"'")
(here/'version.json').write_text('{"v":"'+BUILD+'"}\n',encoding='utf-8')
(here/'index.html').write_text(s,encoding='utf-8')
print('index.html', len(s), 'octets')
