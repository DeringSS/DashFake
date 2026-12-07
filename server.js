'use strict';

const crypto = require('crypto');
const http = require('http');
const os = require('os');
const path = require('path');

const express = require('express');
const QRCode = require('qrcode');
const { Server } = require('socket.io');

const { QUESTIONS } = require('./questions');

const DEFAULT_PORT = Number(process.env.PORT) || 3000;
const AVATAR_OPTIONS = {
  shape: ['circle', 'square', 'triangle', 'diamond'],
  color: ['magenta', 'cyan', 'violet', 'emerald', 'amber', 'cobalt'],
  eyes: ['classic', 'cyber', 'happy', 'focused', 'star'],
  hair: ['none', 'spiky', 'tuft', 'mohawk', 'bangs', 'bun'],
  mouth: ['smile', 'grin', 'cool', 'cat', 'surprised'],
  sparkle: ['starburst', 'halo', 'lightning', 'nova', 'prism']
};

const LEGACY_AVATAR_PRESETS = {
  'agent-1': {
    shape: 'circle',
    color: 'cyan',
    eyes: 'classic',
    hair: 'spiky',
    mouth: 'smile',
    sparkle: 'starburst'
  },
  'agent-2': {
    shape: 'triangle',
    color: 'magenta',
    eyes: 'star',
    hair: 'bangs',
    mouth: 'grin',
    sparkle: 'nova'
  },
  'agent-3': {
    shape: 'square',
    color: 'cobalt',
    eyes: 'cyber',
    hair: 'mohawk',
    mouth: 'cool',
    sparkle: 'lightning'
  },
  'agent-4': {
    shape: 'diamond',
    color: 'violet',
    eyes: 'focused',
    hair: 'tuft',
    mouth: 'smile',
    sparkle: 'prism'
  },
  'agent-5': {
    shape: 'circle',
    color: 'amber',
    eyes: 'happy',
    hair: 'bun',
    mouth: 'cat',
    sparkle: 'halo'
  },
  'agent-6': {
    shape: 'square',
    color: 'emerald',
    eyes: 'classic',
    hair: 'spiky',
    mouth: 'surprised',
    sparkle: 'starburst'
  }
};

function sanitizeAvatar(raw) {
  const defaults = LEGACY_AVATAR_PRESETS['agent-1'];
  if (typeof raw === 'string' && LEGACY_AVATAR_PRESETS[raw]) {
    return { ...LEGACY_AVATAR_PRESETS[raw] };
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...defaults };
  }
  const clean = {};
  for (const [key, allowed] of Object.entries(AVATAR_OPTIONS)) {
    clean[key] = typeof raw[key] === 'string' && allowed.includes(raw[key]) ? raw[key] : defaults[key];
  }
  return clean;
}

function generateRoomCode(existingRooms) {
  if (!existingRooms.has('DEEP26')) {
    return 'DEEP26';
  }
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 20; attempt += 1) {
    let code = '';
    for (let i = 0; i < 6; i += 1) {
      code += alphabet[crypto.randomInt(0, alphabet.length)];
    }
    if (!existingRooms.has(code)) {
      return code;
    }
  }
  return `D${Date.now().toString(36).slice(-5).toUpperCase()}`;
}

function getLocalIPv4Addresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (
        iface.family === 'IPv4' &&
        !iface.internal &&
        !iface.address.startsWith('169.254.')
      ) {
        addresses.push({ interface: name, address: iface.address });
      }
    }
  }
  addresses.sort((a, b) => {
    const score = (ip) => (ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : 2);
    return score(a.address) - score(b.address);
  });
  return addresses;
}

function sanitizeQuestionForPlayers(question, index, total) {
  return {
    questionIndex: index,
    totalQuestions: total,
    id: question.id,
    type: question.type,
    badge: question.badge,
    durationSec: question.durationSec,
    prompt: question.prompt,
    media: question.media || null,
    options: question.options
  };
}

function computeStandings(room) {
  const list = Array.from(room.players.values()).map((p) => ({
    id: p.id,
    name: p.name,
    avatar: p.avatar,
    score: p.score,
    streak: p.streak,
    correctCount: p.correctCount,
    totalResponseTimeMs: p.totalResponseTimeMs,
    connected: p.connected
  }));

  list.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
    if (a.totalResponseTimeMs !== b.totalResponseTimeMs) {
      return a.totalResponseTimeMs - b.totalResponseTimeMs;
    }
    return a.name.localeCompare(b.name, 'es');
  });

  return list.map((entry, idx) => ({
    ...entry,
    rank: idx + 1
  }));
}

function createApp(options = {}) {
  const questions = Array.isArray(options.questions) && options.questions.length > 0
    ? options.questions
    : QUESTIONS;
  const countdownMs = typeof options.countdownMs === 'number' ? options.countdownMs : 3000;

  const app = express();
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: { origin: '*' }
  });

  const publicDir = path.join(__dirname, 'public');
  app.use(express.static(publicDir, { index: false }));

  const rooms = new Map();
  let activeRoomCode = null;

  function clearRoomTimers(room) {
    if (room.timer) {
      clearTimeout(room.timer);
      room.timer = null;
    }
    if (room.countdownTimer) {
      clearTimeout(room.countdownTimer);
      room.countdownTimer = null;
    }
    if (room.countdownInterval) {
      clearInterval(room.countdownInterval);
      room.countdownInterval = null;
    }
  }

  function getConnectedPlayers(room) {
    return Array.from(room.players.values()).filter((p) => p.connected);
  }

  function getPublicPlayerList(room) {
    return Array.from(room.players.values())
      .filter((p) => p.connected)
      .map((p) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        score: p.score,
        streak: p.streak
      }));
  }

  function emitLobbyPlayers(room) {
    const players = getPublicPlayerList(room);
    io.to(`host:${room.code}`).emit('room:players', {
      roomCode: room.code,
      players,
      count: players.length
    });
    io.to(`players:${room.code}`).emit('room:player-count', {
      roomCode: room.code,
      count: players.length
    });
  }

  function buildHostState(room) {
    const players = getPublicPlayerList(room);
    const totalQuestions = questions.length;
    const base = {
      roomCode: room.code,
      hostToken: room.hostToken,
      phase: room.phase,
      players,
      playerCount: players.length,
      currentQuestionIndex: room.currentQuestionIndex,
      totalQuestions
    };

    if (room.phase === 'QUESTION' && room.currentQuestionIndex >= 0) {
      const q = questions[room.currentQuestionIndex];
      const answered = countAnsweredForCurrentQuestion(room);
      return {
        ...base,
        question: {
          ...sanitizeQuestionForPlayers(q, room.currentQuestionIndex, totalQuestions),
          startedAt: room.questionStartedAt
        },
        answered,
        totalConnected: players.length
      };
    }

    if (room.phase === 'RESULTS' && room.lastResultsPayload) {
      return {
        ...base,
        results: room.lastResultsPayload
      };
    }

    if (room.phase === 'PODIUM' && room.lastPodiumPayload) {
      return {
        ...base,
        podium: room.lastPodiumPayload
      };
    }

    return base;
  }

  function countAnsweredForCurrentQuestion(room) {
    let answered = 0;
    for (const player of room.players.values()) {
      if (
        player.connected &&
        player.currentAnswer &&
        player.currentAnswer.questionIndex === room.currentQuestionIndex
      ) {
        answered += 1;
      }
    }
    return answered;
  }

  function startCountdownForQuestion(room, questionIndex) {
    clearRoomTimers(room);
    const question = questions[questionIndex];
    if (!question) return;

    room.phase = 'COUNTDOWN';
    room.currentQuestionIndex = questionIndex;
    room.lastResultsPayload = null;

    for (const player of room.players.values()) {
      player.currentAnswer = null;
    }

    const totalSec = Math.max(1, Math.ceil(countdownMs / 1000));
    const countdownPayload = {
      questionIndex,
      totalQuestions: questions.length,
      type: question.type,
      badge: question.badge,
      seconds: totalSec,
      countdownMs
    };

    io.to(`host:${room.code}`).emit('game:countdown', countdownPayload);
    io.to(`players:${room.code}`).emit('game:countdown', countdownPayload);

    if (countdownMs <= 0) {
      beginQuestion(room, questionIndex);
      return;
    }

    room.countdownTimer = setTimeout(() => {
      room.countdownTimer = null;
      beginQuestion(room, questionIndex);
    }, countdownMs);
  }

  function beginQuestion(room, questionIndex) {
    clearRoomTimers(room);
    const question = questions[questionIndex];
    if (!question) return;

    room.phase = 'QUESTION';
    room.currentQuestionIndex = questionIndex;
    room.questionStartedAt = Date.now();

    const durationMs = question.durationSec * 1000;
    const sanitized = sanitizeQuestionForPlayers(question, questionIndex, questions.length);
    const questionPayload = {
      ...sanitized,
      startedAt: room.questionStartedAt
    };

    const connectedCount = getConnectedPlayers(room).length;
    io.to(`host:${room.code}`).emit('game:question', {
      ...questionPayload,
      totalConnected: connectedCount
    });
    io.to(`players:${room.code}`).emit('game:question', questionPayload);

    room.timer = setTimeout(() => {
      room.timer = null;
      finishQuestion(room);
    }, durationMs);
  }

  function finishQuestion(room) {
    if (room.phase !== 'QUESTION') return;
    clearRoomTimers(room);
    room.phase = 'RESULTS';

    const questionIndex = room.currentQuestionIndex;
    const question = questions[questionIndex];
    const durationMs = question.durationSec * 1000;
    const distribution = [0, 0, 0, 0];
    const perPlayerOutcome = new Map();

    for (const player of room.players.values()) {
      const answer = player.currentAnswer;
      const hasAnsweredThis = answer && answer.questionIndex === questionIndex;

      if (hasAnsweredThis && answer.optionIndex >= 0 && answer.optionIndex < 4) {
        distribution[answer.optionIndex] += 1;
        player.totalResponseTimeMs += answer.elapsedMs;

        if (answer.optionIndex === question.correctIndex) {
          const timeRatio = Math.max(0, Math.min(1, (durationMs - answer.elapsedMs) / durationMs));
          const base = Math.round(500 + 500 * timeRatio);
          player.streak += 1;
          const streakBonus = player.streak >= 2 ? Math.min(player.streak - 1, 4) * 50 : 0;
          const pointsEarned = base + streakBonus;
          player.score += pointsEarned;
          player.correctCount += 1;

          perPlayerOutcome.set(player.id, {
            status: 'correct',
            selectedOption: answer.optionIndex,
            pointsEarned
          });
        } else {
          player.streak = 0;
          perPlayerOutcome.set(player.id, {
            status: 'wrong',
            selectedOption: answer.optionIndex,
            pointsEarned: 0
          });
        }
      } else {
        player.streak = 0;
        perPlayerOutcome.set(player.id, {
          status: 'timeout',
          selectedOption: null,
          pointsEarned: 0
        });
      }
    }

    const standings = computeStandings(room);
    const rankById = new Map(standings.map((s) => [s.id, s.rank]));
    const isLastQuestion = questionIndex >= questions.length - 1;
    const answeredCount = distribution.reduce((sum, n) => sum + n, 0);

    const hostResults = {
      questionIndex,
      totalQuestions: questions.length,
      prompt: question.prompt,
      options: question.options,
      correctIndex: question.correctIndex,
      explanation: question.explanation,
      pdfSection: question.pdfSection || question.slideRef,
      slideRef: question.slideRef,
      verdictType: question.verdictType || 'concept',
      signals: Array.isArray(question.signals) ? question.signals : [],
      distribution,
      answeredCount,
      totalPlayers: standings.length,
      top5: standings.slice(0, 5),
      isLastQuestion
    };

    room.lastResultsPayload = hostResults;
    io.to(`host:${room.code}`).emit('game:results', hostResults);

    for (const player of room.players.values()) {
      if (!player.connected || !player.socketId) continue;
      const outcome = perPlayerOutcome.get(player.id) || {
        status: 'timeout',
        selectedOption: null,
        pointsEarned: 0
      };
      io.to(player.socketId).emit('game:player-result', {
        questionIndex,
        isLastQuestion,
        correctIndex: question.correctIndex,
        status: outcome.status,
        selectedOption: outcome.selectedOption,
        pointsEarned: outcome.pointsEarned,
        totalScore: player.score,
        streak: player.streak,
        rank: rankById.get(player.id) || standings.length,
        totalPlayers: standings.length,
        explanation: question.explanation,
        pdfSection: question.pdfSection || question.slideRef,
        verdictType: question.verdictType || 'concept',
        signals: Array.isArray(question.signals) ? question.signals : []
      });
    }
  }

  function showPodium(room) {
    clearRoomTimers(room);
    room.phase = 'PODIUM';
    const standings = computeStandings(room);
    const podiumPayload = {
      roomCode: room.code,
      totalQuestions: questions.length,
      top3: standings.slice(0, 3),
      standings
    };
    room.lastPodiumPayload = podiumPayload;

    io.to(`host:${room.code}`).emit('game:podium', podiumPayload);
    for (const player of room.players.values()) {
      if (!player.connected || !player.socketId) continue;
      const entry = standings.find((s) => s.id === player.id);
      io.to(player.socketId).emit('game:podium', {
        ...podiumPayload,
        me: entry || null
      });
    }
  }

  // HTTP Routes
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', activeRoomCode });
  });

  app.get('/api/network-info', (_req, res) => {
    res.json({
      activeRoomCode,
      ipv4s: getLocalIPv4Addresses()
    });
  });

  app.get('/api/qr', async (req, res) => {
    const targetUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    if (!targetUrl || targetUrl.length > 1024 || !/^https?:\/\//i.test(targetUrl)) {
      res.status(400).json({ error: 'URL inválida para generar código QR.' });
      return;
    }
    try {
      const dataUrl = await QRCode.toDataURL(targetUrl, {
        width: 280,
        margin: 1,
        color: {
          dark: '#1b0745',
          light: '#ffffff'
        }
      });
      res.json({ dataUrl });
    } catch (err) {
      res.status(500).json({ error: 'No se pudo generar el código QR.' });
    }
  });

  app.get('/host', (_req, res) => {
    res.sendFile(path.join(publicDir, 'host.html'));
  });

  app.get(['/', '/sala/:code'], (_req, res) => {
    res.sendFile(path.join(publicDir, 'play.html'));
  });

  // Socket.IO Real-Time Protocol
  io.on('connection', (socket) => {
    socket.on('host:init', (payload = {}, ack) => {
      const requestedToken = typeof payload.hostToken === 'string' ? payload.hostToken.trim() : '';
      let room = null;

      if (requestedToken) {
        for (const existing of rooms.values()) {
          if (existing.hostToken === requestedToken) {
            room = existing;
            break;
          }
        }
      }

      if (!room) {
        const code = generateRoomCode(rooms);
        room = {
          code,
          hostToken: crypto.randomUUID(),
          hostSocketId: socket.id,
          phase: 'LOBBY',
          currentQuestionIndex: -1,
          questionStartedAt: null,
          timer: null,
          countdownTimer: null,
          countdownInterval: null,
          lastResultsPayload: null,
          lastPodiumPayload: null,
          players: new Map()
        };
        rooms.set(code, room);
        activeRoomCode = code;
      } else {
        room.hostSocketId = socket.id;
        activeRoomCode = room.code;
      }

      socket.data.role = 'host';
      socket.data.roomCode = room.code;
      socket.join(`host:${room.code}`);

      const hostState = buildHostState(room);
      socket.emit('host:state', hostState);
      io.emit('system:room-ready', { roomCode: room.code });
      if (typeof ack === 'function') {
        ack({ ok: true, state: hostState });
      }
    });

    socket.on('player:join', (payload = {}, ack) => {
      const rawCode = typeof payload.roomCode === 'string' ? payload.roomCode.trim().toUpperCase() : '';
      const resolvedCode = rawCode || activeRoomCode;
      const room = resolvedCode ? rooms.get(resolvedCode) : null;

      const replyError = (message) => {
        socket.emit('player:error', { message });
        if (typeof ack === 'function') ack({ ok: false, message });
      };

      if (!room) {
        replyError('La sala aún no está abierta. Pídele al anfitrión que abra la pantalla principal.');
        return;
      }

      const rawName = typeof payload.name === 'string' ? payload.name.trim().replace(/\s+/g, ' ') : '';
      const requestedPlayerId = typeof payload.playerId === 'string' ? payload.playerId.trim() : '';
      const avatar = sanitizeAvatar(payload.avatar);

      let player = requestedPlayerId ? room.players.get(requestedPlayerId) : null;

      if (player) {
        if (rawName && rawName.length <= 20) {
          const duplicate = Array.from(room.players.values()).find(
            (other) =>
              other.id !== player.id &&
              other.connected &&
              other.name.toLowerCase() === rawName.toLowerCase()
          );
          if (!duplicate) {
            player.name = rawName;
          }
        }
        if (payload.avatar !== undefined && payload.avatar !== null) {
          player.avatar = sanitizeAvatar(payload.avatar);
        }
        player.connected = true;
        player.socketId = socket.id;
      } else {
        if (!rawName || rawName.length < 1 || rawName.length > 20) {
          replyError('Escribe un nombre de entre 1 y 20 caracteres.');
          return;
        }

        const duplicate = Array.from(room.players.values()).find(
          (other) => other.connected && other.name.toLowerCase() === rawName.toLowerCase()
        );
        if (duplicate) {
          replyError('Ese nombre ya está en uso en esta sala. Prueba con otro apodo.');
          return;
        }

        player = {
          id: crypto.randomUUID(),
          name: rawName,
          avatar,
          socketId: socket.id,
          score: 0,
          streak: 0,
          correctCount: 0,
          totalResponseTimeMs: 0,
          connected: true,
          currentAnswer: null
        };
        room.players.set(player.id, player);
      }

      socket.data.role = 'player';
      socket.data.roomCode = room.code;
      socket.data.playerId = player.id;
      socket.join(`players:${room.code}`);

      const joinedPayload = {
        roomCode: room.code,
        playerId: player.id,
        name: player.name,
        avatar: player.avatar,
        score: player.score,
        streak: player.streak,
        phase: room.phase,
        playerCount: getConnectedPlayers(room).length
      };

      socket.emit('player:joined', joinedPayload);
      emitLobbyPlayers(room);

      // Sync late-joining or reconnecting player with live phase
      if (room.phase === 'COUNTDOWN' && room.currentQuestionIndex >= 0) {
        const q = questions[room.currentQuestionIndex];
        socket.emit('game:countdown', {
          questionIndex: room.currentQuestionIndex,
          totalQuestions: questions.length,
          type: q.type,
          badge: q.badge,
          seconds: 2,
          countdownMs
        });
      } else if (room.phase === 'QUESTION' && room.currentQuestionIndex >= 0) {
        const q = questions[room.currentQuestionIndex];
        const hasAnswered =
          player.currentAnswer && player.currentAnswer.questionIndex === room.currentQuestionIndex;
        socket.emit('game:question', {
          ...sanitizeQuestionForPlayers(q, room.currentQuestionIndex, questions.length),
          startedAt: room.questionStartedAt,
          alreadyAnswered: Boolean(hasAnswered),
          selectedOption: hasAnswered ? player.currentAnswer.optionIndex : null
        });
      } else if (room.phase === 'RESULTS' && room.lastResultsPayload) {
        const standings = computeStandings(room);
        const rankEntry = standings.find((s) => s.id === player.id);
        socket.emit('game:player-result', {
          questionIndex: room.currentQuestionIndex,
          isLastQuestion: room.lastResultsPayload.isLastQuestion,
          correctIndex: room.lastResultsPayload.correctIndex,
          status: 'sync',
          selectedOption: null,
          pointsEarned: 0,
          totalScore: player.score,
          streak: player.streak,
          rank: rankEntry ? rankEntry.rank : standings.length,
          totalPlayers: standings.length,
          explanation: room.lastResultsPayload.explanation,
          pdfSection: room.lastResultsPayload.pdfSection,
          verdictType: room.lastResultsPayload.verdictType,
          signals: room.lastResultsPayload.signals
        });
      } else if (room.phase === 'PODIUM' && room.lastPodiumPayload) {
        const me = room.lastPodiumPayload.standings.find((s) => s.id === player.id) || null;
        socket.emit('game:podium', {
          ...room.lastPodiumPayload,
          me
        });
      }

      if (typeof ack === 'function') {
        ack({ ok: true, joined: joinedPayload });
      }
    });

    socket.on('host:start-game', (_payload = {}, ack) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || socket.data.role !== 'host') return;

      if (room.phase !== 'LOBBY') {
        if (typeof ack === 'function') ack({ ok: false, message: 'La partida ya inició.' });
        return;
      }

      if (getConnectedPlayers(room).length < 1) {
        const msg = 'Espera a que al menos 1 participante se una antes de comenzar.';
        socket.emit('host:error', { message: msg });
        if (typeof ack === 'function') ack({ ok: false, message: msg });
        return;
      }

      startCountdownForQuestion(room, 0);
      if (typeof ack === 'function') ack({ ok: true });
    });

    socket.on('player:answer', (payload = {}, ack) => {
      const room = rooms.get(socket.data.roomCode);
      const player = room ? room.players.get(socket.data.playerId) : null;
      if (!room || !player || socket.data.role !== 'player') return;

      if (room.phase !== 'QUESTION') {
        if (typeof ack === 'function') ack({ ok: false, message: 'No hay pregunta activa.' });
        return;
      }

      const questionIndex = Number(payload.questionIndex);
      const optionIndex = Number(payload.optionIndex);

      if (questionIndex !== room.currentQuestionIndex || ![0, 1, 2, 3].includes(optionIndex)) {
        if (typeof ack === 'function') ack({ ok: false, message: 'Respuesta inválida.' });
        return;
      }

      if (player.currentAnswer && player.currentAnswer.questionIndex === room.currentQuestionIndex) {
        if (typeof ack === 'function') ack({ ok: false, message: 'Ya respondiste esta pregunta.' });
        return;
      }

      const question = questions[room.currentQuestionIndex];
      const durationMs = question.durationSec * 1000;
      const elapsedMs = Math.min(durationMs, Math.max(0, Date.now() - room.questionStartedAt));

      player.currentAnswer = {
        questionIndex: room.currentQuestionIndex,
        optionIndex,
        elapsedMs
      };

      socket.emit('player:answer-ack', {
        questionIndex: room.currentQuestionIndex,
        optionIndex
      });

      const answered = countAnsweredForCurrentQuestion(room);
      const totalConnected = getConnectedPlayers(room).length;

      io.to(`host:${room.code}`).emit('game:answer-count', {
        answered,
        totalConnected
      });

      if (typeof ack === 'function') {
        ack({ ok: true, answered, totalConnected });
      }

      if (totalConnected > 0 && answered >= totalConnected) {
        finishQuestion(room);
      }
    });

    socket.on('host:end-question', () => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || socket.data.role !== 'host') return;
      finishQuestion(room);
    });

    socket.on('host:next-question', () => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || socket.data.role !== 'host') return;
      if (room.phase !== 'RESULTS') return;

      const nextIndex = room.currentQuestionIndex + 1;
      if (nextIndex < questions.length) {
        startCountdownForQuestion(room, nextIndex);
      } else {
        showPodium(room);
      }
    });

    socket.on('host:reset-game', () => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || socket.data.role !== 'host') return;

      clearRoomTimers(room);
      room.phase = 'LOBBY';
      room.currentQuestionIndex = -1;
      room.questionStartedAt = null;
      room.lastResultsPayload = null;
      room.lastPodiumPayload = null;

      for (const [id, player] of room.players.entries()) {
        if (!player.connected) {
          room.players.delete(id);
          continue;
        }
        player.score = 0;
        player.streak = 0;
        player.correctCount = 0;
        player.totalResponseTimeMs = 0;
        player.currentAnswer = null;
      }

      const hostState = buildHostState(room);
      io.to(`host:${room.code}`).emit('host:state', hostState);
      io.to(`players:${room.code}`).emit('game:reset', {
        roomCode: room.code,
        playerCount: getConnectedPlayers(room).length
      });
      emitLobbyPlayers(room);
    });

    socket.on('host:kick-player', (payload = {}) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || socket.data.role !== 'host') return;
      const targetId = typeof payload.playerId === 'string' ? payload.playerId : '';
      const player = room.players.get(targetId);
      if (!player) return;

      if (player.socketId) {
        io.to(player.socketId).emit('player:kicked', {
          message: 'El anfitrión te retiró de la sala.'
        });
        const targetSocket = io.sockets.sockets.get(player.socketId);
        if (targetSocket) {
          targetSocket.leave(`players:${room.code}`);
        }
      }
      room.players.delete(targetId);
      emitLobbyPlayers(room);
    });

    socket.on('disconnect', () => {
      const room = rooms.get(socket.data.roomCode);
      if (!room) return;

      if (socket.data.role === 'player' && socket.data.playerId) {
        const player = room.players.get(socket.data.playerId);
        if (player && player.socketId === socket.id) {
          player.connected = false;
          emitLobbyPlayers(room);

          if (room.phase === 'QUESTION') {
            const answered = countAnsweredForCurrentQuestion(room);
            const totalConnected = getConnectedPlayers(room).length;
            io.to(`host:${room.code}`).emit('game:answer-count', {
              answered,
              totalConnected
            });
            if (totalConnected > 0 && answered >= totalConnected) {
              finishQuestion(room);
            }
          }
        }
      }
    });
  });

  function closeAll() {
    for (const room of rooms.values()) {
      clearRoomTimers(room);
    }
    return new Promise((resolve) => {
      io.close(() => {
        server.close(() => resolve());
      });
    });
  }

  return { app, server, io, rooms, closeAll };
}

function startServer(port = DEFAULT_PORT) {
  const instance = createApp();
  return new Promise((resolve) => {
    instance.server.listen(port, '0.0.0.0', () => {
      const address = instance.server.address();
      resolve({ ...instance, port: address.port });
    });
  });
}

if (require.main === module) {
  startServer(DEFAULT_PORT).then(({ port }) => {
    const ips = getLocalIPv4Addresses();
    console.log(`\n[UTN] Kahoot Deepfake UTN activo en http://localhost:${port}/host`);
    console.log(`[UTN] Enlace directo participantes: http://localhost:${port}/`);
    if (ips.length > 0) {
      console.log(`[UTN] En red local Wi-Fi: http://${ips[0].address}:${port}/host`);
    }
  });
}

module.exports = {
  createApp,
  startServer
};
