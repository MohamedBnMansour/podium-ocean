============================================================
             PODIUM OCEAN — NUIT DE L’INFO 2025
============================================================

Projet Full-Stack (React + Node.js + Express + MongoDB Atlas)
Suivi en temps réel d’un classement d’équipes selon 5 défis.

------------------------------------------------------------
1. DESCRIPTION DU PROJET
------------------------------------------------------------

L’objectif est de créer une interface gamifiée affichant :

- Un classement dynamique des équipes
- Une moyenne automatique calculée sur 5 défis par équipe
- Mise à jour en temps réel via une base MongoDB
- Interface type “podium de concours” moderne
- Intégration des bonnes pratiques WCAG (accessibilité)

Chaque équipe possède :
- Nom de l’équipe
- Liste des étudiants
- 5 défis (avec pourcentage de progression)
- Score global calculé automatiquement

------------------------------------------------------------
2. ARCHITECTURE
------------------------------------------------------------

podium-ocean/
 ├─ backend/
 │   ├─ models/
 │   │   └─ Team.js
 │   ├─ server.js
 │   ├─ package.json
 │   └─ .env  (A CREER)
 │
 ├─ frontend/
 │   ├─ src/
 │   └─ public/
 │
 └─ README.txt

------------------------------------------------------------
3. INSTALLATION BACKEND
------------------------------------------------------------

Aller dans le dossier backend :

    cd backend
    npm install

Créer un fichier .env :

    PORT=4100
    MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxxx.mongodb.net/?retryWrites=true&w=majority

IMPORTANT :
- Remplacer USERNAME et PASSWORD par votre utilisateur MongoDB Atlas
- Ne jamais commit le fichier .env sur GitHub

Lancer le backend :

    npm run dev

Serveur accessible :
    http://localhost:4100

------------------------------------------------------------
4. INSTALLATION FRONTEND
------------------------------------------------------------

Aller dans le dossier frontend :

    cd ../frontend
    npm install
    npm start

Application sur :
    http://localhost:3000

------------------------------------------------------------
5. MONGODB ATLAS
------------------------------------------------------------

1. Créer un compte : https://www.mongodb.com/atlas/database
2. Créer un cluster (free)
3. Créer un utilisateur avec mot de passe
4. Ajouter l’accès réseau : 0.0.0.0/0
5. Copier la chaîne de connexion

Exemple fourni (à modifier) :

MONGODB_URI=mongodb+srv://mb7801340:D4mJ4N22eRwl8zgA@cluster0.yexrvsu.mongodb.net/?appName=Cluster0

----------------------------------------
ATTENTION !!
----------------------------------------
Changer cette ligne en remplaçant par :

MONGODB_URI=mongodb+srv://VOTRE_USER:VOTRE_MDP@cluster0.VOTRE_ID.mongodb.net/?retryWrites=true&w=majority

------------------------------------------------------------
6. API REST (POSTMAN)
------------------------------------------------------------

GET    /api/teams
GET    /api/teams/:id
POST   /api/teams
PATCH  /api/teams/:id
PATCH  /api/teams/:id/challenges/:index

Exemple POST (JSON) :

{
  "name": "VR But 10 FPS",
  "students": ["Mohamed", "Wassef", "Chouchen"],
  "challenges": [
    { "title": "Podium de concours", "progress": 0 },
    { "title": "Accessibilité WCAG", "progress": 0 },
    { "title": "Frontend React", "progress": 0 },
    { "title": "Backend Node/Mongo", "progress": 0 },
    { "title": "Gamification", "progress": 0 }
  ]
}

------------------------------------------------------------
7. FONCTIONNALITÉS FRONTEND
------------------------------------------------------------

- Classement trié automatiquement
- Effets visuels animés
- Barres de progression interactives
- Gestion du TOP 3
- Formulaire Admin
- Filtre Leaderboard
- Mode sombre

------------------------------------------------------------
8. DÉPLOIEMENT
------------------------------------------------------------

BACKEND :
    Railway.app, Render.com, VPS, etc.
    Variables à créer : MONGODB_URI

FRONTEND :
    Vercel, Netlify, GitHub Pages

------------------------------------------------------------
9. INFORMATIONS IMPORTANTES
------------------------------------------------------------

- Toujours garder le fichier .env en local
- Ne jamais mettre le mot de passe MongoDB sur GitHub
- Utiliser un utilisateur MongoDB dédié

------------------------------------------------------------
10. AUTEURS / TEAM
------------------------------------------------------------

Projet Nuit de l’Info 2025
Développé par : Mohamed Ben Mansour
Team : VR But 10 FPS

============================================================
FIN DU READ.me
============================================================
