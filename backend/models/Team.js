const mongoose = require('mongoose');

/*
  Structure Team :
  ----------------
  name       : "Team FullStack Ninja"
  students   : ["Mohamed", "Rania", "Taha"]
  challenges : [
    { title: "Podium de concours", progress: 80 },
    { title: "Accessibilité WCAG", progress: 40 },
    { title: "Frontend React",     progress: 60 },
    { title: "Backend Node/Mongo", progress: 70 },
    { title: "Gamification",       progress: 50 }
  ]
*/

// Sous-schema pour un défi
const challengeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    // Progression en pourcentage (0–100)
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    }
  },
  { _id: false } // pas besoin d'id par défi
);

const teamSchema = new mongoose.Schema(
  {
    // Nom de l'équipe
    name: {
      type: String,
      required: true,
      trim: true
    },

    // Liste de noms d'étudiants
    students: {
      type: [String],
      default: []
    },

    // 5 défis choisis avec leur progression
    challenges: {
      type: [challengeSchema],
      default: [],
      validate: {
        validator: function (arr) {
          // on accepte 0 à 5 pour rester flexible,
          // mais pour la Nuit vous pouvez imposer exactement 5
          return arr.length <= 5;
        },
        message: 'Une équipe ne peut pas avoir plus de 5 défis.'
      }
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual : progression moyenne sur tous les défis (0–100)
teamSchema.virtual('overallProgress').get(function () {
  if (!this.challenges || this.challenges.length === 0) return 0;
  const sum = this.challenges.reduce((acc, c) => acc + (c.progress || 0), 0);
  return Math.round(sum / this.challenges.length);
});

module.exports = mongoose.model('Team', teamSchema);
