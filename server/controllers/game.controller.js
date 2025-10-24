const playersDb = require('../db/players.db');
const { emitEvent, emitToSpecificClient } = require('../services/socket.service');

const joinGame = async (req, res) => {
	try {
		const { nickname, socketId } = req.body;
		playersDb.addPlayer(nickname, socketId);

		const gameData = playersDb.getGameData();
		emitEvent('userJoined', gameData);

		res.status(200).json({ success: true, players: gameData.players });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
};

const startGame = async (req, res) => {
	try {
		const playersWithRoles = playersDb.assignPlayerRoles();

		playersWithRoles.forEach((player) => {
			emitToSpecificClient(player.id, 'startGame', player.role);
		});

		res.status(200).json({ success: true });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
};

const notifyMarco = async (req, res) => {
	try {
		const { socketId } = req.body;

		const rolesToNotify = playersDb.findPlayersByRole(['polo', 'polo-especial']);

		rolesToNotify.forEach((player) => {
			emitToSpecificClient(player.id, 'notification', {
				message: 'Marco!!!',
				userId: socketId,
			});
		});

		res.status(200).json({ success: true });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
};

const notifyPolo = async (req, res) => {
	try {
		const { socketId } = req.body;

		const rolesToNotify = playersDb.findPlayersByRole('marco');

		rolesToNotify.forEach((player) => {
			emitToSpecificClient(player.id, 'notification', {
				message: 'Polo!!',
				userId: socketId,
			});
		});

		res.status(200).json({ success: true });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
};

const selectPolo = async (req, res) => {
	try {
		const { socketId, poloId } = req.body;

		const myUser = playersDb.findPlayerById(socketId);
		const poloSelected = playersDb.findPlayerById(poloId);
		const allPlayers = playersDb.getAllPlayers();

		if (poloSelected.role === 'polo-especial') {
			playersDb.updatePlayerScore(socketId, 50);
			playersDb.updatePlayerScore(poloId, -10);

			allPlayers.forEach((player) => {
				emitToSpecificClient(player.id, 'notifyGameOver', {
					message: `El marco ${myUser.nickname} ha ganado, ${poloSelected.nickname} ha sido capturado`,
				});
			});
		} else {
			playersDb.updatePlayerScore(socketId, -10);
			playersDb.updatePlayerScore(poloId, 10);

			allPlayers.forEach((player) => {
				emitToSpecificClient(player.id, 'notifyGameOver', {
					message: `El marco ${myUser.nickname} ha perdido`,
				});
			});
		}

		const gameData = playersDb.getGameData();
		emitEvent('scoresUpdated', gameData);

		const winner = playersDb.getAllPlayers().find((player) => player.score >= 100);
		if (winner) {
			const sortedPlayers = playersDb.getPlayersSortedByScore();
			const finalGameData = { players: sortedPlayers, winner };
			emitEvent('gameWon', finalGameData);
		}

		res.status(200).json({ success: true });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
};

const getLeaderboard = async (req, res) => {
	try {
		const sortedPlayers = playersDb.getPlayersSortedByScore();
		res.status(200).json({ success: true, players: sortedPlayers });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
};

const getLeaderboardAlphabetical = async (req, res) => {
	try {
		const sortedPlayers = playersDb.getPlayersSortedAlphabetically();
		res.status(200).json({ success: true, players: sortedPlayers });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
};

const resetScores = async (req, res) => {
	try {
		playersDb.resetAllScores();
		const gameData = playersDb.getGameData();
		emitEvent('scoresReset', gameData);
		res.status(200).json({ success: true, players: gameData.players });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
};

const checkWinner = async (req, res) => {
	try {
		const players = playersDb.getAllPlayers();
		const winner = players.find((player) => player.score >= 100);

		if (winner) {
			const sortedPlayers = playersDb.getPlayersSortedByScore();
			const gameData = { players: sortedPlayers, winner };
			emitEvent('gameWon', gameData);
			res.status(200).json({ success: true, winner: true, gameData });
		} else {
			res.status(200).json({ success: true, winner: false });
		}
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
};

module.exports = {
	joinGame,
	startGame,
	notifyMarco,
	notifyPolo,
	selectPolo,
	getLeaderboard,
	getLeaderboardAlphabetical,
	resetScores,
	checkWinner,
};
