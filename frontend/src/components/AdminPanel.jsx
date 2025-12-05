import React, { useMemo, useState } from 'react';

const API_URL = 'http://localhost:4100/api';

const defaultChallengeTitles = [
  'Podium de concours',
  'Accessibilité WCAG',
  'Frontend React',
  'Backend Node/Mongo',
  'Gamification'
];

const AdminPanel = ({ teams, onChange }) => {
  // --- Formulaire création équipe ---
  const [createForm, setCreateForm] = useState({
    name: '',
    studentsText: '',
    challenges: defaultChallengeTitles.map((t) => ({
      title: t,
      progress: 0
    }))
  });
  const [createError, setCreateError] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  const handleCreateFieldChange = (e) => {
    const { name, value } = e.target;
    setCreateForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleChallengeTitleChange = (index, value) => {
    setCreateForm((prev) => {
      const updated = [...prev.challenges];
      updated[index] = { ...updated[index], title: value };
      return { ...prev, challenges: updated };
    });
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setCreateError('');

    if (!createForm.name.trim()) {
      setCreateError("Le nom de l'équipe est obligatoire.");
      return;
    }

    // transformer texte étudiants -> tableau
    const students = createForm.studentsText
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const challenges = createForm.challenges
      .filter((ch) => ch.title.trim().length > 0)
      .slice(0, 5);

    const payload = {
      name: createForm.name.trim(),
      students,
      challenges
    };

    try {
      setCreateLoading(true);
      const res = await fetch(`${API_URL}/teams`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Erreur création équipe');
      }

      setCreateForm({
        name: '',
        studentsText: '',
        challenges: defaultChallengeTitles.map((t) => ({
          title: t,
          progress: 0
        }))
      });

      onChange && onChange();
    } catch (err) {
      console.error(err);
      setCreateError(err.message || 'Erreur serveur');
    } finally {
      setCreateLoading(false);
    }
  };

  // --- Formulaire mise à jour défi ---
  const [updateTeamId, setUpdateTeamId] = useState('');
  const [updateChallengeIndex, setUpdateChallengeIndex] = useState('0');
  const [updateProgress, setUpdateProgress] = useState('50');
  const [updateError, setUpdateError] = useState('');
  const [updateLoading, setUpdateLoading] = useState(false);

  const selectedTeam = useMemo(
    () => teams.find((t) => t._id === updateTeamId),
    [teams, updateTeamId]
  );

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    setUpdateError('');

    if (!updateTeamId) {
      setUpdateError("Choisis d'abord une équipe.");
      return;
    }

    const idx = parseInt(updateChallengeIndex, 10);
    const prog = Number(updateProgress);

    if (Number.isNaN(idx) || idx < 0 || idx > 4) {
      setUpdateError('Index de défi invalide (0 à 4).');
      return;
    }

    if (Number.isNaN(prog) || prog < 0 || prog > 100) {
      setUpdateError('La progression doit être entre 0 et 100.');
      return;
    }

    try {
      setUpdateLoading(true);
      const res = await fetch(
        `${API_URL}/teams/${updateTeamId}/challenges/${idx}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ progress: prog })
        }
      );

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Erreur mise à jour défi');
      }

      onChange && onChange();
    } catch (err) {
      console.error(err);
      setUpdateError(err.message || 'Erreur serveur');
    } finally {
      setUpdateLoading(false);
    }
  };

  return (
    <div className="grid">
      {/* Création d'équipe */}
      <form className="form" onSubmit={handleCreateSubmit}>
        <h3>Créer une nouvelle équipe</h3>

        <label>
          Nom de l’équipe
          <input
            type="text"
            name="name"
            value={createForm.name}
            onChange={handleCreateFieldChange}
            required
          />
        </label>

        <label>
          Étudiants (un par ligne ou séparés par des virgules)
          <textarea
            name="studentsText"
            rows={4}
            placeholder="Mohamed&#10;Rania&#10;Taha"
            value={createForm.studentsText}
            onChange={handleCreateFieldChange}
          />
        </label>

        <div>
          <strong>Défis (max 5)</strong>
        </div>
        {createForm.challenges.map((ch, index) => (
          <label key={index}>
            Défi {index + 1}
            <input
              type="text"
              value={ch.title}
              onChange={(e) =>
                handleChallengeTitleChange(index, e.target.value)
              }
            />
          </label>
        ))}

        {createError && <p className="error">{createError}</p>}

        <button type="submit" disabled={createLoading}>
          {createLoading ? 'Création…' : 'Créer l’équipe'}
        </button>
      </form>

      {/* Mise à jour progression défi */}
      <form className="form" onSubmit={handleUpdateSubmit}>
        <h3>Mettre à jour la progression d’un défi</h3>

        <label>
          Équipe
          <select
            value={updateTeamId}
            onChange={(e) => setUpdateTeamId(e.target.value)}
          >
            <option value="">-- Sélectionner une équipe --</option>
            {teams.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Défi
          <select
            value={updateChallengeIndex}
            onChange={(e) => setUpdateChallengeIndex(e.target.value)}
          >
            {selectedTeam &&
            selectedTeam.challenges &&
            selectedTeam.challenges.length > 0 ? (
              selectedTeam.challenges.map((ch, idx) => (
                <option key={idx} value={idx}>
                  {idx + 1} – {ch.title}
                </option>
              ))
            ) : (
              <>
                <option value="0">0 – (défi 1)</option>
                <option value="1">1 – (défi 2)</option>
                <option value="2">2 – (défi 3)</option>
                <option value="3">3 – (défi 4)</option>
                <option value="4">4 – (défi 5)</option>
              </>
            )}
          </select>
        </label>

        <label>
          Progression (%)
          <input
            type="number"
            min="0"
            max="100"
            value={updateProgress}
            onChange={(e) => setUpdateProgress(e.target.value)}
          />
        </label>

        {updateError && <p className="error">{updateError}</p>}

        <button type="submit" disabled={updateLoading}>
          {updateLoading ? 'Mise à jour…' : 'Mettre à jour le défi'}
        </button>
      </form>
    </div>
  );
};

export default AdminPanel;
