import React, { useEffect, useState } from 'react';
import Leaderboard from './components/Leaderboard';
import AdminPanel from './components/AdminPanel';
import './App.css';
const API_URL = 'http://localhost:4100/api';

const App = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTeams = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetch(`${API_URL}/teams`);
      if (!res.ok) {
        throw new Error('Erreur lors du chargement des équipes');
      }
      const data = await res.json();
      setTeams(data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Erreur serveur');
    } finally {
      setLoading(false);
    }
  };
  

  useEffect(() => {
    fetchTeams();
    const interval = setInterval(fetchTeams, 5000); // refresh auto
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <a href="#main" className="skip-link">
        Aller au contenu principal
      </a>

      <header className="header">
        <h1>Podium de concours – Nuit de l’Info</h1>
        <p className="subtitle">
          Thème : <span className="theme">Développement Web Full-Stack</span>
        </p>
      </header>

      <main id="main" className="main" role="main">
        <section aria-labelledby="leaderboard-title" className="card">
          <header className="card-header">
            <h2 id="leaderboard-title">Classement en temps réel</h2>
            <p className="card-desc">
              Podium dynamique des équipes, basé sur la progression moyenne de
              leurs 5 défis.
            </p>
          </header>

          {loading && <p>Chargement des équipes…</p>}
          {error && <p className="error">{error}</p>}

          {!loading && !error && (
            <Leaderboard teams={teams} />
          )}
        </section>

        <section aria-labelledby="admin-title" className="card">
          <header className="card-header">
            <h2 id="admin-title">Panneau d’animation (orga/jury)</h2>
            <p className="card-desc">
              Crée une équipe, définis ses défis et mets à jour la progression
              en direct pendant la Nuit.
            </p>
          </header>

          <AdminPanel teams={teams} onChange={fetchTeams} />
        </section>
      </main>

      <footer className="footer">
        <p>
          Projet « Podium de concours » – Nuit de l’Info. Interface responsive
          et accessible (navigation clavier, contraste, aria-live).
        </p>
      </footer>
    </>
  );
};

export default App;
