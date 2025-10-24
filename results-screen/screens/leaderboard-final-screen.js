import { navigateTo, makeRequest } from '../app.js';

let players = [];
let isAlphabetical = false;

export default function renderScreen2(data) {
	players = data.players || [];

	const app = document.getElementById('app');
	app.innerHTML = `
        <div id="leaderboard-final">
            <h1>MARCO POLO 2.0 - FINAL</h1>
            <div class="winner-announcement">
                <h2>¡FELICITACIONES!</h2>
                <p>El ganador es: <strong>${data.winner.nickname}</strong> con ${data.winner.score} puntos</p>
            </div>
            <div class="controls">
                <button id="sort-alphabetical-btn">Ordenar Alfabéticamente</button>
                <button id="sort-score-btn">Ordenar por Puntuación</button>
                <button id="reset-scores-btn">Reiniciar Juego</button>
            </div>
            <div id="final-leaderboard">
                <h2>Ranking Final</h2>
                <div id="final-players-container">
                    ${renderPlayersList()}
                </div>
            </div>
        </div>
        `;

	const sortAlphabeticalBtn = document.getElementById('sort-alphabetical-btn');
	const sortScoreBtn = document.getElementById('sort-score-btn');
	const resetBtn = document.getElementById('reset-scores-btn');

	sortAlphabeticalBtn.addEventListener('click', () => {
		isAlphabetical = true;
		updateFinalDisplay();
	});

	sortScoreBtn.addEventListener('click', () => {
		isAlphabetical = false;
		updateFinalDisplay();
	});

	resetBtn.addEventListener('click', async () => {
		const result = await makeRequest('/api/game/reset-scores', 'POST');
		if (result.success) {
			navigateTo('/');
		}
	});
}

function renderPlayersList() {
	if (players.length === 0) {
		return '<p>No hay jugadores</p>';
	}

	const sortedPlayers = isAlphabetical
		? [...players].sort((a, b) => a.nickname.localeCompare(b.nickname))
		: [...players].sort((a, b) => b.score - a.score);

	return sortedPlayers
		.map(
			(player, index) => `
    <div class="final-player-card">
      <div class="final-player-info">
        <span class="final-position">${index + 1}</span>
        <span class="final-nickname">${player.nickname}</span>
        <span class="final-score">${player.score} pts</span>
      </div>
    </div>
  `
		)
		.join('');
}

function updateFinalDisplay() {
	const container = document.getElementById('final-players-container');
	container.innerHTML = renderPlayersList();
}
