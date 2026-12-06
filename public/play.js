(function () {
  'use strict';

  const socket = io();
  const AVATARS = ['🕵️', '🛡️', '🤖', '🦊', '🦉', '🚀', '⚡', '🧠', '🎭', '🔐'];
  const RING_CIRCUMFERENCE = 163.36;

  const PLAYER_ID_KEY = 'kahoot_deepfake_player_id';
  const PLAYER_NAME_KEY = 'kahoot_deepfake_player_name';
  const PLAYER_AVATAR_KEY = 'kahoot_deepfake_player_avatar';

  const pathMatch = window.location.pathname.match(/^\/sala\/([A-Za-z0-9_-]+)/i);
  const urlRoomCode = pathMatch ? pathMatch[1].toUpperCase() : '';

  const views = {
    join: document.getElementById('p-view-join'),
    waiting: document.getElementById('p-view-waiting'),
    countdown: document.getElementById('p-view-countdown'),
    question: document.getElementById('p-view-question'),
    result: document.getElementById('p-view-result'),
    podium: document.getElementById('p-view-podium')
  };

  const playerHeaderSub = document.getElementById('player-header-sub');
  const playerScorePill = document.getElementById('player-score-pill');
  const playerMuteBtn = document.getElementById('player-mute-btn');

  const joinRoomSubtitle = document.getElementById('join-room-subtitle');
  const joinForm = document.getElementById('join-form');
  const avatarPicker = document.getElementById('avatar-picker');
  const playerNameInput = document.getElementById('player-name-input');
  const joinError = document.getElementById('join-error');

  const waitAvatar = document.getElementById('wait-avatar');
  const waitName = document.getElementById('wait-name');
  const waitCountText = document.getElementById('wait-count-text');

  const pCdBadge = document.getElementById('p-cd-badge');
  const pCdProgress = document.getElementById('p-cd-progress');
  const pCdNumber = document.getElementById('p-cd-number');

  const pTimerRingBox = document.getElementById('p-timer-ring-box');
  const pTimerRing = document.getElementById('p-timer-ring');
  const pTimerBadge = document.getElementById('p-timer-badge');
  const pTimerBar = document.getElementById('p-timer-bar');
  const pProgressPill = document.getElementById('p-progress-pill');
  const pQBadge = document.getElementById('p-q-badge');
  const pQPrompt = document.getElementById('p-q-prompt');
  const playerMediaStage = document.getElementById('player-media-stage');
  const playerOptionsGrid = document.getElementById('player-options-grid');
  const playerLockedBox = document.getElementById('player-locked-box');

  const pResultBanner = document.getElementById('p-result-banner');
  const pResultIcon = document.getElementById('p-result-icon');
  const pResultTitle = document.getElementById('p-result-title');
  const pResultPoints = document.getElementById('p-result-points');
  const pResultRank = document.getElementById('p-result-rank');
  const pResultExplanation = document.getElementById('p-result-explanation');

  const pPodiumMedal = document.getElementById('p-podium-medal');
  const pPodiumHeadline = document.getElementById('p-podium-headline');
  const pPodiumStats = document.getElementById('p-podium-stats');
  const pPodiumTop3 = document.getElementById('p-podium-top3');

  let selectedAvatar = sessionStorage.getItem(PLAYER_AVATAR_KEY) || AVATARS[0];
  let hasJoined = false;
  let activeQuestionIndex = -1;
  let countdownInterval = null;
  let questionInterval = null;

  if (urlRoomCode) {
    joinRoomSubtitle.textContent = `NODO ${urlRoomCode} · Autentica tu terminal para iniciar la misión.`;
    playerHeaderSub.textContent = `NODO ${urlRoomCode}`;
  }

  function renderAvatarPicker() {
    avatarPicker.innerHTML = '';
    AVATARS.forEach((emo) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `avatar-opt${emo === selectedAvatar ? ' active' : ''}`;
      btn.textContent = emo;
      btn.addEventListener('click', () => {
        selectedAvatar = emo;
        renderAvatarPicker();
      });
      avatarPicker.appendChild(btn);
    });
  }

  function showView(name) {
    Object.keys(views).forEach((key) => {
      const section = views[key];
      const active = key === name;
      section.classList.toggle('hidden', !active);
      if (active) {
        section.classList.remove('view-animate');
        void section.offsetWidth;
        section.classList.add('view-animate');
      }
    });
    if (name !== 'question') {
      window.SoundFX.stopSpeech();
    }
  }

  function clearIntervals() {
    if (countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
    if (questionInterval) {
      clearInterval(questionInterval);
      questionInterval = null;
    }
  }

  function submitJoin(name, avatar, playerId) {
    joinError.classList.add('hidden');
    socket.emit('player:join', {
      roomCode: urlRoomCode,
      name,
      avatar,
      playerId: playerId || ''
    });
  }

  function lockAnswerUI(selectedOption) {
    const buttons = playerOptionsGrid.querySelectorAll('button.option-tile');
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      btn.classList.toggle('selected-tile', idx === selectedOption);
      btn.classList.toggle('dimmed', idx !== selectedOption);
    });
    playerLockedBox.classList.remove('hidden');
  }

  function renderCountdown(payload) {
    clearIntervals();
    showView('countdown');
    pCdBadge.textContent = payload.badge || 'DEEPFAKE';
    pCdBadge.classList.toggle('identify', payload.type === 'identify');
    pCdProgress.textContent = `Pregunta ${payload.questionIndex + 1} de ${payload.totalQuestions}`;

    let remaining = payload.seconds || 3;
    pCdNumber.textContent = String(remaining);

    countdownInterval = setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        pCdNumber.textContent = String(remaining);
      } else {
        clearInterval(countdownInterval);
        countdownInterval = null;
      }
    }, 1000);
  }

  function renderQuestion(payload) {
    clearIntervals();
    showView('question');
    activeQuestionIndex = payload.questionIndex;

    pProgressPill.textContent = `${payload.questionIndex + 1} / ${payload.totalQuestions}`;
    pQBadge.textContent = payload.badge || 'DEEPFAKE';
    pQBadge.classList.toggle('identify', payload.type === 'identify');
    pQPrompt.textContent = payload.prompt;

    window.KahootMedia.renderMedia(playerMediaStage, payload.media);
    playerLockedBox.classList.add('hidden');

    playerOptionsGrid.innerHTML = '';
    (payload.options || []).forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `option-tile option-${idx}`;

      const shape = document.createElement('div');
      shape.className = 'option-shape';
      shape.textContent = window.KahootMedia.SHAPE_ICONS[idx];

      const label = document.createElement('div');
      label.textContent = optText;

      btn.appendChild(shape);
      btn.appendChild(label);

      btn.addEventListener('click', () => {
        window.SoundFX.playLock();
        lockAnswerUI(idx);
        socket.emit('player:answer', {
          questionIndex: activeQuestionIndex,
          optionIndex: idx
        });
      });

      playerOptionsGrid.appendChild(btn);
    });

    if (payload.alreadyAnswered && payload.selectedOption !== null) {
      lockAnswerUI(payload.selectedOption);
    }

    const durationMs = payload.durationSec * 1000;
    const startedAt = payload.startedAt || Date.now();

    const updateTimer = () => {
      const elapsed = Date.now() - startedAt;
      const remainingMs = Math.max(0, durationMs - elapsed);
      const sec = Math.ceil(remainingMs / 1000);
      const ratio = Math.max(0, Math.min(1, remainingMs / durationMs));
      const pct = ratio * 100;
      const isUrgent = sec <= 5;

      pTimerBadge.textContent = String(sec);
      pTimerBadge.classList.toggle('urgent', isUrgent);
      if (pTimerRingBox) pTimerRingBox.classList.toggle('urgent', isUrgent);
      if (pTimerRing) {
        pTimerRing.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));
      }
      pTimerBar.style.width = `${pct}%`;
      pTimerBar.classList.toggle('urgent', isUrgent);

      if (remainingMs <= 0) {
        clearInterval(questionInterval);
        questionInterval = null;
      }
    };

    updateTimer();
    questionInterval = setInterval(updateTimer, 200);
  }

  function renderResult(payload) {
    clearIntervals();
    showView('result');
    playerScorePill.textContent = `${payload.totalScore} pts`;

    pResultTitle.classList.remove('glitch-active');
    pResultBanner.className = 'feedback-banner';
    if (payload.status === 'correct') {
      pResultBanner.classList.add('correct');
      pResultIcon.textContent = '🛡️';
      pResultTitle.textContent = 'ACCESO CONCEDIDO';
      pResultPoints.textContent = `+${payload.pointsEarned} pts`;
      window.SoundFX.playCorrect();
    } else if (payload.status === 'wrong') {
      pResultBanner.classList.add('wrong');
      pResultIcon.textContent = '⛔';
      pResultTitle.textContent = 'ACCESO DENEGADO';
      void pResultTitle.offsetWidth;
      pResultTitle.classList.add('glitch-active');
      pResultPoints.textContent = '+0 pts';
      window.SoundFX.playWrong();
    } else if (payload.status === 'timeout') {
      pResultBanner.classList.add('timeout');
      pResultIcon.textContent = '⏱️';
      pResultTitle.textContent = 'ACCESO DENEGADO · TIEMPO AGOTADO';
      void pResultTitle.offsetWidth;
      pResultTitle.classList.add('glitch-active');
      pResultPoints.textContent = '+0 pts';
    } else {
      pResultBanner.classList.add('locked');
      pResultIcon.textContent = '📊';
      pResultTitle.textContent = 'ESPERANDO SIGUIENTE RONDA';
      pResultPoints.textContent = `${payload.totalScore} pts`;
    }

    const streakTxt = payload.streak >= 2 ? ` · Racha 🔥 ${payload.streak}` : '';
    pResultRank.textContent = `Puesto #${payload.rank} de ${payload.totalPlayers}${streakTxt}`;
    pResultExplanation.textContent = payload.explanation || '';
  }

  function renderPodium(payload) {
    clearIntervals();
    showView('podium');

    const me = payload.me;
    if (me) {
      playerScorePill.textContent = `${me.score} pts`;
      if (me.rank === 1) {
        pPodiumMedal.textContent = '🥇';
        pPodiumHeadline.textContent = '1.er LUGAR · NIVEL ÉLITE';
      } else if (me.rank === 2) {
        pPodiumMedal.textContent = '🥈';
        pPodiumHeadline.textContent = '2.º LUGAR · ANALISTA SENIOR';
      } else if (me.rank === 3) {
        pPodiumMedal.textContent = '🥉';
        pPodiumHeadline.textContent = '3.er LUGAR · PODIO DE SEGURIDAD';
      } else {
        pPodiumMedal.textContent = '🛡️';
        pPodiumHeadline.textContent = `PUESTO FINAL #${me.rank}`;
      }
      pPodiumStats.textContent = `Puntaje: ${me.score} pts · Amenazas neutralizadas: ${me.correctCount} / ${payload.totalQuestions || 10}`;
    } else {
      pPodiumMedal.textContent = '🏆';
      pPodiumHeadline.textContent = 'REPORTE FINAL COMPLETADO';
      pPodiumStats.textContent = '';
    }

    const medals = { 1: '🥇', 2: '🥈', 3: '🥉' };
    pPodiumTop3.innerHTML = '';
    (payload.top3 || []).forEach((entry) => {
      const row = document.createElement('div');
      row.className = `lb-row rank-${entry.rank}`;
      const left = document.createElement('span');
      left.textContent = `${medals[entry.rank] || `#${entry.rank}`} ${entry.avatar} ${entry.name}`;
      const right = document.createElement('span');
      right.className = 'mono';
      right.textContent = `${entry.score} pts`;
      row.appendChild(left);
      row.appendChild(right);
      pPodiumTop3.appendChild(row);
    });
  }

  // Events
  playerMuteBtn.addEventListener('click', () => {
    const isMuted = window.SoundFX.toggleMute();
    playerMuteBtn.textContent = isMuted ? '🔇' : '🔊';
  });

  joinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = playerNameInput.value.trim();
    if (!name) return;
    submitJoin(name, selectedAvatar, '');
  });

  socket.on('connect', () => {
    const savedId = sessionStorage.getItem(PLAYER_ID_KEY);
    const savedName = sessionStorage.getItem(PLAYER_NAME_KEY);
    if (savedId && savedName) {
      submitJoin(savedName, selectedAvatar, savedId);
    }
  });

  socket.on('system:room-ready', () => {
    if (!hasJoined && !joinError.classList.contains('hidden')) {
      joinError.classList.add('hidden');
    }
  });

  socket.on('player:error', (err) => {
    joinError.textContent = err.message || 'No se pudo autenticar en la sala.';
    joinError.classList.remove('hidden');
  });

  socket.on('player:joined', (data) => {
    hasJoined = true;
    sessionStorage.setItem(PLAYER_ID_KEY, data.playerId);
    sessionStorage.setItem(PLAYER_NAME_KEY, data.name);
    sessionStorage.setItem(PLAYER_AVATAR_KEY, data.avatar);

    playerHeaderSub.textContent = `NODO ${data.roomCode} · ${data.avatar} ${data.name}`;
    playerScorePill.textContent = `${data.score} pts`;
    waitAvatar.textContent = data.avatar;
    waitName.textContent = data.name;
    waitCountText.textContent = `Agentes conectados: ${data.playerCount}`;

    if (data.phase === 'LOBBY') {
      showView('waiting');
    }
  });

  socket.on('room:player-count', (data) => {
    waitCountText.textContent = `Agentes conectados: ${data.count}`;
  });

  socket.on('game:countdown', (payload) => {
    if (!hasJoined) return;
    renderCountdown(payload);
  });

  socket.on('game:question', (payload) => {
    if (!hasJoined) return;
    renderQuestion(payload);
  });

  socket.on('player:answer-ack', (ack) => {
    lockAnswerUI(ack.optionIndex);
  });

  socket.on('game:player-result', (payload) => {
    if (!hasJoined) return;
    renderResult(payload);
  });

  socket.on('game:podium', (payload) => {
    if (!hasJoined) return;
    renderPodium(payload);
  });

  socket.on('game:reset', (data) => {
    clearIntervals();
    playerScorePill.textContent = '0 pts';
    waitCountText.textContent = `Agentes conectados: ${data.playerCount}`;
    if (hasJoined) {
      showView('waiting');
    }
  });

  socket.on('player:kicked', (data) => {
    clearIntervals();
    hasJoined = false;
    sessionStorage.removeItem(PLAYER_ID_KEY);
    sessionStorage.removeItem(PLAYER_NAME_KEY);
    showView('join');
    joinError.textContent = data.message || 'Acceso revocado por el anfitrión.';
    joinError.classList.remove('hidden');
  });

  renderAvatarPicker();
})();
