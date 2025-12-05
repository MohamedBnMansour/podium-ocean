require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const Team = require('./models/Team');

const app = express();
const PORT = process.env.PORT || 4000;

// ---------- Middlewares ----------
app.use(cors());
app.use(express.json());

// ---------- Connexion MongoDB ----------
mongoose
mongoose
  .connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('✅ MongoDB connecté à Atlas');

    // Seed de base si aucune équipe
    const count = await Team.countDocuments();
    if (count === 0) {
      await seedInitialTeams();
      console.log('🌱 Données de démo insérées');
    }
  })
  .catch((err) => {
    console.error('❌ Erreur MongoDB:', err);
  });

// ---------- Seed ----------
async function seedInitialTeams() {
  const teams = [
    {
      name: 'Night Coders',
      students: ['Mohamed', 'Rania', 'Taha', 'Amine'],
      challenges: [
        { title: 'Podium de concours', progress: 50 },
        { title: 'Accessibilité WCAG', progress: 20 },
        { title: 'Frontend React', progress: 30 },
        { title: 'Backend Node/Mongo', progress: 40 },
        { title: 'Gamification', progress: 10 }
      ]
    },
    {
      name: 'FullStack Ninjas',
      students: ['Sana', 'Malek', 'Omar'],
      challenges: [
        { title: 'Podium de concours', progress: 70 },
        { title: 'Accessibilité WCAG', progress: 35 },
        { title: 'Frontend React', progress: 60 },
        { title: 'Backend Node/Mongo', progress: 55 },
        { title: 'Gamification', progress: 45 }
      ]
    },
    {
      name: 'Ocean Devs',
      students: ['Youssef', 'Marwa', 'Nidhal'],
      challenges: [
        { title: 'Podium de concours', progress: 30 },
        { title: 'Accessibilité WCAG', progress: 25 },
        { title: 'Frontend React', progress: 20 },
        { title: 'Backend Node/Mongo', progress: 35 },
        { title: 'Gamification', progress: 15 }
      ]
    }
  ];

  await Team.insertMany(teams);
}

// ---------- Routes API ----------

// Santé de l'API
app.get('/', (req, res) => {
  res.send('Podium de concours – API backend');
});

// GET /api/teams : liste des équipes triées par progression globale
app.get('/api/teams', async (req, res) => {
  try {
    let teams = await Team.find().lean({ virtuals: true });

    // on trie en JS par overallProgress décroissant, puis par updatedAt
    teams.sort((a, b) => {
      const diff = (b.overallProgress || 0) - (a.overallProgress || 0);
      if (diff !== 0) return diff;
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });

    res.json(teams);
  } catch (err) {
    console.error('Erreur GET /api/teams', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/teams/:id : détails d'une équipe
app.get('/api/teams/:id', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id).lean({ virtuals: true });
    if (!team) {
      return res.status(404).json({ error: 'Équipe non trouvée' });
    }
    res.json(team);
  } catch (err) {
    console.error('Erreur GET /api/teams/:id', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// POST /api/teams : créer une équipe
app.post('/api/teams', async (req, res) => {
  try {
    const { name, students, challenges } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Le nom de l’équipe est requis.' });
    }

    // Option : imposer exactement 5 défis
    if (challenges && challenges.length > 5) {
      return res
        .status(400)
        .json({ error: 'Une équipe ne peut pas avoir plus de 5 défis.' });
    }

    const team = await Team.create({
      name,
      students: students || [],
      challenges: challenges || []
    });

    res.status(201).json(team);
  } catch (err) {
    console.error('Erreur POST /api/teams', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// PATCH /api/teams/:id : mettre à jour les infos générales (nom, étudiants, défis)
app.patch('/api/teams/:id', async (req, res) => {
  try {
    const { name, students, challenges } = req.body;

    const update = {};
    if (name !== undefined) update.name = name;
    if (students !== undefined) update.students = students;
    if (challenges !== undefined) {
      if (challenges.length > 5) {
        return res
          .status(400)
          .json({ error: 'Une équipe ne peut pas avoir plus de 5 défis.' });
      }
      update.challenges = challenges;
    }

    const team = await Team.findByIdAndUpdate(req.params.id, update, {
      new: true
    }).lean({ virtuals: true });

    if (!team) {
      return res.status(404).json({ error: 'Équipe non trouvée' });
    }

    res.json(team);
  } catch (err) {
    console.error('Erreur PATCH /api/teams/:id', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// PATCH /api/teams/:id/challenges/:index
// Met à jour la progression d'un défi précis (index 0–4)
app.patch('/api/teams/:id/challenges/:index', async (req, res) => {
  try {
    const { progress } = req.body;
    const index = parseInt(req.params.index, 10);

    if (Number.isNaN(index) || index < 0 || index > 4) {
      return res.status(400).json({
        error: 'Index de défi invalide (doit être entre 0 et 4).'
      });
    }

    if (typeof progress !== 'number') {
      return res
        .status(400)
        .json({ error: 'Le champ progress (Number) est requis.' });
    }

    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ error: 'Équipe non trouvée' });
    }

    if (!team.challenges[index]) {
      return res.status(404).json({
        error: `Aucun défi à l’index ${index} pour cette équipe.`
      });
    }

    // clamp 0–100
    const clamped = Math.max(0, Math.min(100, progress));
    team.challenges[index].progress = clamped;
    await team.save();

    const updated = await Team.findById(req.params.id).lean({ virtuals: true });
    res.json(updated);
  } catch (err) {
    console.error('Erreur PATCH /api/teams/:id/challenges/:index', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Backend en écoute sur http://localhost:${PORT}`);
});
