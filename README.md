# SONAR — prospection de l'équipe Astridsen

Outil de prospection d'Astridsen (push, relances, référencement, DT consultants, besoins), partagé entre plusieurs profils. En pendant de RADAR, l'outil de pilotage des projets.

- **Page** : `index.html`, publiée par GitHub Pages (branche `main`, dossier racine).
- **Données** : base Supabase, accessible seulement après connexion. Le dépôt ne contient aucune donnée de prospection.
- **Un prospect = un profil** : chaque société (et ses prospects) appartient à un seul profil. Chacun ne voit et ne pousse que ses prospects. Un import ignore les sociétés et adresses déjà attribuées à quelqu'un d'autre. Les administrateurs réattribuent les comptes dans l'onglet Équipe.
- **Références** : la liste des références Astridsen citées dans les push est gérée par les administrateurs (Réglages). Chaque profil y choisit ses trois références, par secteur s'il le souhaite.
- **Envois** : chaque profil fait tourner sa propre automatisation Claude (Chrome + Outlook), décrite dans [AUTOMATISATION.md](AUTOMATISATION.md). Les push partent de sa boîte.

## Arrivée d'une nouvelle personne
1. Un administrateur crée son profil dans l'onglet **Équipe** (prénom, nom, adresse Astridsen, rôle).
2. La personne ouvre la page, choisit **Première connexion : créer mon mot de passe** avec son adresse.
3. Dans **Réglages**, elle choisit ses références et vérifie son mail type.
4. Elle crée dans son Claude la tâche programmée décrite dans AUTOMATISATION.md.

Mot de passe oublié : un administrateur clique sur « Réinitialiser l'accès » dans l'onglet Équipe, puis la personne recrée son mot de passe.

## Fichiers
- `index.html` : l'appli (générée).
- `supabase.js` : bibliothèque supabase-js 2.120.0 (copie locale).
- `src/pm_supabase.js` et `build.py` : couche Supabase et génération de `index.html` à partir de l'appli d'origine.
- `AUTOMATISATION.md` et `automatisation/owa/` : consigne et scripts Outlook web de l'automatisation de chaque profil.
- `pj/` : présentations jointes aux push.
