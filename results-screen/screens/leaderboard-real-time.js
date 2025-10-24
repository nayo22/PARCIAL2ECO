import { navigateTo, socket, makeRequest } from '../app.js';

let players = [];

export default function renderScreen1() {
	const app = document.getElementById('app');
	app.innerHTML = `
      <div id="leaderboard-real-time">
        <h1>MARCO POLO 2.0 - RESULTADOS</h1>
        <div class="controls">
          <button id="reset-scores-btn">Reiniciar Puntuaciones</button>
        </div>
        <div id="players-list">
          <h2>Jugadores Conectados</h2>
          <div id="players-container">
            <p>Cargando jugadores...</p>
          </div>
        </div>
      </div>
      `;

	loadPlayers();

	socket.on('userJoined', (data) => {
		players = data.players;
		updatePlayersDisplay();
	});

	socket.on('scoresUpdated', (data) => {
		players = data.players;
		updatePlayersDisplay();
	});

	socket.on('scoresReset', (data) => {
		players = data.players;
		updatePlayersDisplay();
	});

	socket.on('gameWon', (data) => {
		navigateTo('/screen2', data);
	});

	const resetBtn = document.getElementById('reset-scores-btn');
	resetBtn.addEventListener('click', async () => {
		const result = await makeRequest('/api/game/reset-scores', 'POST');
		if (result.success) {
			players = result.players;
			updatePlayersDisplay();
		}
	});
}

async function loadPlayers() {
	const result = await makeRequest('/api/game/leaderboard', 'GET');
	if (result.success) {
		players = result.players;
		updatePlayersDisplay();
	}
}

function updatePlayersDisplay() {
	const container = document.getElementById('players-container');

	if (players.length === 0) {
		container.innerHTML = '<p>No hay jugadores conectados</p>';
		return;
	}

	const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

	container.innerHTML = sortedPlayers
		.map(
			(player, index) => `
    <div class="player-card">
      <div class="player-info">
        <span class="position">${index + 1}</span>
        <span class="nickname">${player.nickname}</span>
        <span class="score">${player.score} pts</span>
      </div>
    </div>
  `
		)
		.join('');
}
