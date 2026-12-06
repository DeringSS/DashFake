(function () {
  'use strict';

  const socket = io();
  const HOST_TOKEN_KEY = 'kahoot_deepfake_host_token';
  const RING_CIRCUMFERENCE = 163.36;

  const views = {
    lobby: document.getElementById('view-lobby'),
    countdown: document.getElementById('view-countdown'),
    question: document.getElementById('view-question'),
    results: document.getElementById('view-results'),
    podium: document.getElementById('view-podium')
  };

  const confettiCanvas = document.getElementById('confetti-canvas');
  const headerRoomCode = document.getElementById('header-room-code');
  const headerPlayerCount = document.getElementById('header-player-count');
  const muteBtn = document.getElementById('mute-btn');
  const lobbyQrImg = document.getElementById('lobby-qr-img');
  const lobbyRoomCode = document.getElementById('lobby-room-code');
  const lobbyJoinUrl = document.getElementById('lobby-join-url');
  const copyLinkBtn = document.getElementById('copy-link-btn');
  const openPreviewLink = document.getElementById('open-preview-link');
  const lanHelper = document.getElementById('lan-helper');
  const lanHelperText = document.getElementById('lan-helper-text');
  const useLanBtn = document.getElementById('use-lan-btn');
  const startGameBtn = document.getElementById('start-game-btn');
  const hostErrorBanner = document.getElementById('host-error-banner');
  const lobbyPlayersList = document.getElementById('lobby-players-list');

  const cdBadge = document.getElementById('cd-badge');
  const cdProgress = document.getElementById('cd-progress');
  const cdNumber = document.getElementById('cd-number');

  const qTimerRingBox = document.getElementById('q-timer-ring-box');
  const qTimerRing = document.getElementById('q-timer-ring');
  const qTimerBadge = document.getElementById('q-timer-badge');
  const qTimerBar = document.getElementById('q-timer-bar');
  const qProgressPill = document.getElementById('q-progress-pill');
  const qAnswerCount = document.getElementById('q-answer-count');
  const endQuestionBtn = document.getElementById('end-question-btn');
  const qBadge = document.getElementById('q-badge');
  const qPrompt = document.getElementById('q-prompt');
  const hostMediaStage = document.getElementById('host-media-stage');
  const hostOptionsGrid = document.getElementById('host-options-grid');

  const resSlideRef = document.getElementById('res-slide-ref');
  const resAnsweredSummary = document.getElementById('res-answered-summary');
  const resPrompt = document.getElementById('res-prompt');
  const resChart = document.getElementById('res-chart');
  const resOptionsSummary = document.getElementById('res-options-summary');
  const resExplanation = document.getElementById('res-explanation');
  const resLeaderboard = document.getElementById('res-leaderboard');
  const nextQuestionBtn = document.getElementById('next-question-btn');

  const podiumStage = document.getElementById('podium-stage');
  const podiumStandingsBody = document.getElementById('podium-standings-body');
  const resetGameBtn = document.getElementById('reset-game-btn');
  const toastEl = document.getElementById('toast');

  let currentRoomCode = '';
  let currentJoinUrl = '';
  let lanJoinUrl = '';
  let usingLanUrl = false;
  let countdownInterval = null;
  let questionInterval = null;
  let confettiAnimId = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toastEl.classList.add('hidden'), 2600);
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
    if (name !== 'podium') {
      stopConfetti();
    }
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

  async function refreshQrCode(url) {
    currentJoinUrl = url;
    lobbyJoinUrl.textContent = url;
    openPreviewLink.href = url;
    try {
      const resp = await fetch(`/api/qr?url=${encodeURIComponent(url)}`);
      if (resp.ok) {
        const data = await resp.json();
        lobbyQrImg.src = data.dataUrl;
      }
    } catch (_err) {
      // Ignore transient QR fetch error
    }
  }

  async function setupJoinUrls(roomCode) {
    const defaultUrl = `${window.location.origin}/sala/${roomCode}`;
    await refreshQrCode(defaultUrl);

    const hostName = window.location.hostname;
    if (hostName === 'localhost' || hostName === '127.0.0.1') {
      try {
        const resp = await fetch('/api/network-info');
        if (resp.ok) {
          const info = await resp.json();
          if (Array.isArray(info.ipv4s) && info.ipv4s.length > 0) {
            const portPart = window.location.port ? `:${window.location.port}` : '';
            lanJoinUrl = `http://${info.ipv4s[0].address}${portPart}/sala/${roomCode}`;
            lanHelper.classList.remove('hidden');
            lanHelperText.textContent = `Estás en localhost. Para celulares en tu mismo Wi-Fi usa ${lanJoinUrl} (o abre el enlace de túnel/nube).`;
          }
        }
      } catch (_err) {
        // Ignore
      }
    } else {
      lanHelper.classList.add('hidden');
    }
  }

  function renderLobbyPlayers(players) {
    const list = Array.isArray(players) ? players : [];
    headerPlayerCount.textContent = String(list.length);
    startGameBtn.disabled = list.length < 1;

    lobbyPlayersList.innerHTML = '';
    if (list.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-lobby-hint';
      empty.textContent =
        'Esperando autenticación de participantes desde el enlace o código QR...';
      lobbyPlayersList.appendChild(empty);
      return;
    }

    list.forEach((p) => {
      const chip = document.createElement('div');
      chip.className = 'player-chip';

      const avatar = document.createElement('span');
      avatar.textContent = p.avatar || '🕵️';
      const name = document.createElement('span');
      name.textContent = p.name;

      const kickBtn = document.createElement('button');
      kickBtn.type = 'button';
      kickBtn.className = 'chip-kick';
      kickBtn.title = 'Retirar participante';
      kickBtn.textContent = '×';
      kickBtn.addEventListener('click', () => {
        socket.emit('host:kick-player', { playerId: p.id });
      });

      chip.appendChild(avatar);
      chip.appendChild(name);
      chip.appendChild(kickBtn);
      lobbyPlayersList.appendChild(chip);
    });
  }

  function renderOptionTiles(container, options, highlightCorrectIndex = null) {
    container.innerHTML = '';
    (options || []).forEach((optText, idx) => {
      const tile = document.createElement('div');
      tile.className = `option-tile option-${idx}`;
      if (highlightCorrectIndex !== null) {
        tile.classList.add(idx === highlightCorrectIndex ? 'correct-highlight' : 'dimmed');
      }

      const shape = document.createElement('div');
      shape.className = 'option-shape';
      shape.textContent = window.KahootMedia.SHAPE_ICONS[idx];

      const label = document.createElement('div');
      label.textContent = optText;

      tile.appendChild(shape);
      tile.appendChild(label);
      container.appendChild(tile);
    });
  }

  function renderCountdown(payload) {
    clearIntervals();
    showView('countdown');
    cdBadge.textContent = payload.badge || 'PREGUNTA';
    cdBadge.classList.toggle('identify', payload.type === 'identify');
    cdProgress.textContent = `Pregunta ${payload.questionIndex + 1} de ${payload.totalQuestions}`;

    let remaining = payload.seconds || 3;
    cdNumber.textContent = String(remaining);
    window.SoundFX.playTick();

    countdownInterval = setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        cdNumber.textContent = String(remaining);
        window.SoundFX.playTick();
      } else {
        clearInterval(countdownInterval);
        countdownInterval = null;
      }
    }, 1000);
  }

  function renderQuestion(payload) {
    clearIntervals();
    showView('question');
    window.SoundFX.playStart();

    qProgressPill.textContent = `Pregunta ${payload.questionIndex + 1} / ${payload.totalQuestions}`;
    qAnswerCount.textContent = `${payload.answered || 0} / ${payload.totalConnected || 0}`;
    qBadge.textContent = payload.badge || 'DEEPFAKE';
    qBadge.classList.toggle('identify', payload.type === 'identify');
    qPrompt.textContent = payload.prompt;

    window.KahootMedia.renderMedia(hostMediaStage, payload.media);
    renderOptionTiles(hostOptionsGrid, payload.options);

    const durationMs = payload.durationSec * 1000;
    const startedAt = payload.startedAt || Date.now();

    const updateTimer = () => {
      const elapsed = Date.now() - startedAt;
      const remainingMs = Math.max(0, durationMs - elapsed);
      const sec = Math.ceil(remainingMs / 1000);
      const ratio = Math.max(0, Math.min(1, remainingMs / durationMs));
      const pct = ratio * 100;
      const isUrgent = sec <= 5;

      qTimerBadge.textContent = String(sec);
      qTimerBadge.classList.toggle('urgent', isUrgent);
      if (qTimerRingBox) qTimerRingBox.classList.toggle('urgent', isUrgent);
      if (qTimerRing) {
        qTimerRing.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));
      }
      qTimerBar.style.width = `${pct}%`;
      qTimerBar.classList.toggle('urgent', isUrgent);

      if (remainingMs <= 0) {
        clearInterval(questionInterval);
        questionInterval = null;
      }
    };

    updateTimer();
    questionInterval = setInterval(updateTimer, 200);
  }

  function renderResults(payload) {
    clearIntervals();
    showView('results');

    resSlideRef.textContent = payload.slideRef || 'PhishingDeepFake.pdf';
    resAnsweredSummary.textContent = `${payload.answeredCount} / ${payload.totalPlayers} respuestas`;
    resPrompt.textContent = payload.prompt;
    resExplanation.textContent = payload.explanation;

    const maxCount = Math.max(1, ...(payload.distribution || [0]));
    resChart.innerHTML = '';
    (payload.distribution || [0, 0, 0, 0]).forEach((count, idx) => {
      const col = document.createElement('div');
      col.className = 'chart-col';

      const countEl = document.createElement('div');
      countEl.className = 'chart-count';
      countEl.textContent = `${count}${idx === payload.correctIndex ? ' ✓' : ''}`;

      const fill = document.createElement('div');
      fill.className = `chart-fill c${idx}${idx === payload.correctIndex ? ' is-correct' : ''}`;
      const heightPct = count === 0 ? 8 : Math.round((count / maxCount) * 100);
      fill.style.height = `${heightPct}%`;

      const icon = document.createElement('div');
      icon.style.fontWeight = '900';
      icon.textContent = window.KahootMedia.SHAPE_ICONS[idx];

      col.appendChild(countEl);
      col.appendChild(fill);
      col.appendChild(icon);
      resChart.appendChild(col);
    });

    renderOptionTiles(resOptionsSummary, payload.options, payload.correctIndex);

    resLeaderboard.innerHTML = '';
    (payload.top5 || []).forEach((player) => {
      const row = document.createElement('div');
      row.className = `lb-row${player.rank <= 3 ? ` rank-${player.rank}` : ''}`;

      const left = document.createElement('span');
      left.textContent = `#${player.rank} ${player.avatar} ${player.name}`;

      const right = document.createElement('span');
      right.className = 'mono';
      right.textContent = `${player.score} pts`;

      row.appendChild(left);
      row.appendChild(right);
      resLeaderboard.appendChild(row);
    });

    nextQuestionBtn.textContent = payload.isLastQuestion
      ? '🏆 Ver Reporte y Podio Final'
      : 'Siguiente pregunta ➡';
  }

  function buildPodiumColumn(player, placeNum) {
    const col = document.createElement('div');
    col.className = `podium-col place-${placeNum} reveal`;

    const card = document.createElement('div');
    card.className = 'podium-player-card';

    const medalMap = { 1: '🥇', 2: '🥈', 3: '🥉' };
    const avatar = document.createElement('div');
    avatar.className = 'podium-avatar';
    avatar.textContent = player ? `${medalMap[placeNum]} ${player.avatar}` : medalMap[placeNum];

    const name = document.createElement('div');
    name.className = 'podium-name';
    name.textContent = player ? player.name : '—';

    const score = document.createElement('div');
    score.className = 'podium-score';
    score.textContent = player ? `${player.score} pts` : '0 pts';

    card.appendChild(avatar);
    card.appendChild(name);
    card.appendChild(score);

    const block = document.createElement('div');
    block.className = 'podium-block';
    const rankNum = document.createElement('div');
    rankNum.className = 'podium-rank-num';
    rankNum.textContent = String(placeNum);
    const label = document.createElement('div');
    label.style.fontSize = '0.88rem';
    label.textContent = placeNum === 1 ? '1.er Lugar' : placeNum === 2 ? '2.º Lugar' : '3.er Lugar';
    block.appendChild(rankNum);
    block.appendChild(label);

    col.appendChild(card);
    col.appendChild(block);
    return col;
  }

  function startConfetti() {
    confettiCanvas.classList.remove('hidden');
    const ctx = confettiCanvas.getContext('2d');
    const resize = () => {
      confettiCanvas.width = window.innerWidth;
      confettiCanvas.height = window.innerHeight;
    };
    resize();

    const colors = ['#E01FD0', '#2EE6D6', '#FF8AF0', '#7B1FA2', '#FFB800', '#FFFFFF'];
    const pieces = Array.from({ length: 110 }, () => ({
      x: Math.random() * confettiCanvas.width,
      y: Math.random() * -confettiCanvas.height,
      w: 7 + Math.random() * 7,
      h: 10 + Math.random() * 8,
      vy: 2.2 + Math.random() * 3.5,
      vx: -1.2 + Math.random() * 2.4,
      rot: Math.random() * Math.PI * 2,
      vr: -0.08 + Math.random() * 0.16,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    const loop = () => {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      pieces.forEach((p) => {
        p.y += p.vy;
        p.x += p.vx;
        p.rot += p.vr;
        if (p.y > confettiCanvas.height + 20) {
          p.y = -15;
          p.x = Math.random() * confettiCanvas.width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      confettiAnimId = requestAnimationFrame(loop);
    };
    loop();
  }

  function stopConfetti() {
    if (confettiAnimId) {
      cancelAnimationFrame(confettiAnimId);
      confettiAnimId = null;
    }
    confettiCanvas.classList.add('hidden');
  }

  function renderPodium(payload) {
    clearIntervals();
    showView('podium');
    window.SoundFX.playPodium();
    startConfetti();

    const top3 = payload.top3 || [];
    podiumStage.innerHTML = '';
    podiumStage.appendChild(buildPodiumColumn(top3[1] || null, 2));
    podiumStage.appendChild(buildPodiumColumn(top3[0] || null, 1));
    podiumStage.appendChild(buildPodiumColumn(top3[2] || null, 3));

    podiumStandingsBody.innerHTML = '';
    (payload.standings || []).forEach((s) => {
      const tr = document.createElement('tr');
      const tdRank = document.createElement('td');
      tdRank.className = 'mono';
      tdRank.textContent = `#${s.rank}`;
      const tdName = document.createElement('td');
      tdName.textContent = `${s.avatar} ${s.name}`;
      const tdAcc = document.createElement('td');
      tdAcc.className = 'mono';
      tdAcc.textContent = `${s.correctCount} / ${payload.totalQuestions || 10}`;
      const tdScore = document.createElement('td');
      tdScore.className = 'mono';
      tdScore.style.fontWeight = '800';
      tdScore.style.color = '#2EE6D6';
      tdScore.textContent = `${s.score} pts`;

      tr.appendChild(tdRank);
      tr.appendChild(tdName);
      tr.appendChild(tdAcc);
      tr.appendChild(tdScore);
      podiumStandingsBody.appendChild(tr);
    });
  }

  // UI Listeners
  muteBtn.addEventListener('click', () => {
    const isMuted = window.SoundFX.toggleMute();
    muteBtn.textContent = isMuted ? '🔇 Silenciado' : '🔊 Audio';
  });

  copyLinkBtn.addEventListener('click', async () => {
    if (!currentJoinUrl) return;
    try {
      await navigator.clipboard.writeText(currentJoinUrl);
      showToast('¡Enlace copiado! Compártelo con los participantes.');
    } catch (_err) {
      showToast(`Copia este enlace: ${currentJoinUrl}`);
    }
  });

  useLanBtn.addEventListener('click', () => {
    if (!lanJoinUrl || !currentRoomCode) return;
    usingLanUrl = !usingLanUrl;
    const defaultUrl = `${window.location.origin}/sala/${currentRoomCode}`;
    refreshQrCode(usingLanUrl ? lanJoinUrl : defaultUrl);
    useLanBtn.textContent = usingLanUrl ? 'Volver a URL del navegador' : 'Usar enlace Wi-Fi en QR';
  });

  startGameBtn.addEventListener('click', () => {
    hostErrorBanner.classList.add('hidden');
    socket.emit('host:start-game');
  });

  endQuestionBtn.addEventListener('click', () => {
    socket.emit('host:end-question');
  });

  nextQuestionBtn.addEventListener('click', () => {
    socket.emit('host:next-question');
  });

  resetGameBtn.addEventListener('click', () => {
    socket.emit('host:reset-game');
  });

  // Socket Listeners
  socket.on('connect', () => {
    const savedToken = sessionStorage.getItem(HOST_TOKEN_KEY) || '';
    socket.emit('host:init', { hostToken: savedToken });
  });

  socket.on('host:state', (state) => {
    currentRoomCode = state.roomCode;
    sessionStorage.setItem(HOST_TOKEN_KEY, state.hostToken);
    headerRoomCode.textContent = state.roomCode;
    lobbyRoomCode.textContent = state.roomCode;
    setupJoinUrls(state.roomCode);
    renderLobbyPlayers(state.players);

    if (state.phase === 'LOBBY') {
      showView('lobby');
    } else if (state.phase === 'QUESTION' && state.question) {
      renderQuestion({
        ...state.question,
        answered: state.answered,
        totalConnected: state.totalConnected
      });
    } else if (state.phase === 'RESULTS' && state.results) {
      renderResults(state.results);
    } else if (state.phase === 'PODIUM' && state.podium) {
      renderPodium(state.podium);
    }
  });

  socket.on('room:players', (data) => {
    renderLobbyPlayers(data.players);
  });

  socket.on('host:error', (err) => {
    hostErrorBanner.textContent = err.message || 'Ocurrió un error';
    hostErrorBanner.classList.remove('hidden');
  });

  socket.on('game:countdown', (payload) => {
    renderCountdown(payload);
  });

  socket.on('game:question', (payload) => {
    renderQuestion(payload);
  });

  socket.on('game:answer-count', (data) => {
    qAnswerCount.textContent = `${data.answered} / ${data.totalConnected}`;
  });

  socket.on('game:results', (payload) => {
    renderResults(payload);
  });

  socket.on('game:podium', (payload) => {
    renderPodium(payload);
  });
})();
