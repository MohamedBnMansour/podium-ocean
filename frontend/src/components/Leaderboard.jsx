import React, { useState, useMemo } from 'react';

const Leaderboard = ({ teams }) => {
  const [selectedTeamId, setSelectedTeamId] = useState('all');

  const visibleTeams = useMemo(() => {
    if (!teams) return [];
    if (selectedTeamId === 'all') return teams;
    return teams.filter((t) => t._id === selectedTeamId);
  }, [teams, selectedTeamId]);

  if (!teams || teams.length === 0) {
    return (
      <div className="leaderboard">
        <p>Aucune équipe pour le moment.</p>
      </div>
    );
  }

  return (
    <>
      {/* Barre de filtre */}
      <div className="leaderboard-filter">
        <label>
          Afficher :
          <select
            value={selectedTeamId}
            onChange={(e) => setSelectedTeamId(e.target.value)}
          >
            <option value="all">Toutes les équipes</option>
            {teams.map((team) => (
              <option key={team._id} value={team._id}>
                {team.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="leaderboard" aria-live="polite">
        {visibleTeams.map((team, index) => {
          const overall = team.overallProgress ?? 0;

          return (
            <article
              key={team._id}
              className="team-row"
              role="group"
              aria-label={`Rang ${index + 1}, équipe ${team.name}, progression moyenne ${overall} %`}
            >
              <div className="team-rank">{index + 1}</div>

              <div className="team-info">
                <div>
                  <span className="team-name">{team.name}</span>
                  {index === 0 && <span className="badge">🥇 En tête</span>}
                  {index === 1 && <span className="badge">🥈 2ème place</span>}
                  {index === 2 && <span className="badge">🥉 3ème place</span>}
                </div>

                {team.students && team.students.length > 0 && (
                  <div className="team-students">
                    <strong>Étudiants :</strong> {team.students.join(', ')}
                  </div>
                )}

                <div className="challenges-list">
                  {team.challenges &&
                    team.challenges.map((ch, i) => (
                      <div key={i} className="challenge-item">
                        <span className="challenge-title">{ch.title} :</span>
                        <span> {ch.progress}%</span>
                        <div className="progress-bar">
                          <div
                            className="progress-fill"
                            style={{
                              width: `${Math.max(
                                0,
                                Math.min(100, ch.progress || 0)
                              )}%`,
                              background: team.color || '#0ea5e9'
                            }}
                          />
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              <div className="team-score">
                Moyenne : {overall}%<br />
                <small>{team.challenges?.length || 0} défis</small>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
};

export default Leaderboard;
