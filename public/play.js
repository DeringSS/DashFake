(function () {
  'use strict';

  const socket = io();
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
  const avatarPreviewStage = document.getElementById('avatar-preview-stage');
  const avatarRandomBtn = document.getElementById('avatar-random-btn');
  const builderQuickRow = document.getElementById('builder-quick-row');
  const builderTabs = document.getElementById('builder-tabs');
  const builderPanel = document.getElementById('builder-panel');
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
  const playerLockedIcon = document.getElementById('player-locked-icon');

  const pResultBanner = document.getElementById('p-result-banner');
  const pResultAvatar = document.getElementById('p-result-avatar');
  const pResultIcon = document.getElementById('p-result-icon');
  const pResultTitle = document.getElementById('p-result-title');
  const pResultPoints = document.getElementById('p-result-points');
  const pResultRank = document.getElementById('p-result-rank');
  const pResultPdfSection = document.getElementById('p-result-pdf-section');
  const pResultExplanation = document.getElementById('p-result-explanation');
  const pResultSignals = document.getElementById('p-result-signals');

  const pPodiumFullbody = document.getElementById('p-podium-fullbody');
  const pPodiumMedal = document.getElementById('p-podium-medal');
  const pPodiumHeadline = document.getElementById('p-podium-headline');
  const pPodiumStats = document.getElementById('p-podium-stats');
  const pPodiumTop3 = document.getElementById('p-podium-top3');

  const BUILDER_TABS = [
    { id: 'shape', label: 'Figura' },
    { id: 'face', label: 'Rostro' },
    { id: 'hair', label: 'Pelo' },
    { id: 'sparkle', label: 'Destello' }
  ];

  function loadSavedAvatar() {
    const raw = sessionStorage.getItem(PLAYER_AVATAR_KEY);
    if (!raw) return window.CyberCharacters.normalizeAvatar('agent-1');
    try {
      const parsed = JSON.parse(raw);
      return window.CyberCharacters.normalizeAvatar(parsed);
    } catch (_err) {
      return window.CyberCharacters.normalizeAvatar(raw);
    }
  }

  let selectedAvatar = loadSavedAvatar();
  let currentPlayerAvatar = { ...selectedAvatar };
  let activeBuilderTab = 'shape';
  let sparklePreview = false;
  let hasJoined = false;
  let activeQuestionIndex = -1;
  let countdownInterval = null;
  let questionInterval = null;

  if (urlRoomCode) {
    joinRoomSubtitle.textContent = `NODO ${urlRoomCode} · Autentica tu terminal para iniciar la misión.`;
    playerHeaderSub.textContent = `NODO ${urlRoomCode}`;
  }

  if (playerLockedIcon) {
    playerLockedIcon.innerHTML = '';
    playerLockedIcon.appendChild(window.CyberIcons.icon('lock', 'svg-xl'));
  }

  function persistSelectedAvatar() {
    sessionStorage.setItem(PLAYER_AVATAR_KEY, JSON.stringify(selectedAvatar));
  }

  function renderAvatarPreview() {
    avatarPreviewStage.innerHTML = '';
    avatarPreviewStage.appendChild(
      window.CyberCharacters.createAvatar(selectedAvatar, {
        view: 'normal',
        size: 'preview',
        expression: 'idle',
        sparklePreview
      })
    );
  }

  function createPillGroup(title, groupKey, items, onPickExtra) {
    const block = document.createElement('div');
    block.className = 'builder-group';
    const label = document.createElement('div');
    label.className = 'builder-group-label';
    label.textContent = title;
    block.appendChild(label);

    const grid = document.createElement('div');
    grid.className = 'opt-pill-grid';
    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `opt-pill${selectedAvatar[groupKey] === item.id ? ' active' : ''}`;
      btn.setAttribute('data-group', groupKey);
      btn.setAttribute('data-value', item.id);
      btn.textContent = item.label;
      btn.addEventListener('click', () => {
        selectedAvatar[groupKey] = item.id;
        persistSelectedAvatar();
        if (onPickExtra) onPickExtra();
        renderAvatarPreview();
        renderBuilderPanel();
      });
      grid.appendChild(btn);
    });
    block.appendChild(grid);
    return block;
  }

  function createSwatchGroup(title, groupKey, items, colorResolver) {
    const block = document.createElement('div');
    block.className = 'builder-group';
    const label = document.createElement('div');
    label.className = 'builder-group-label';
    label.textContent = title;
    block.appendChild(label);

    const row = document.createElement('div');
    row.className = 'color-swatch-row';
    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `color-swatch${selectedAvatar[groupKey] === item.id ? ' active' : ''}`;
      btn.setAttribute('data-group', groupKey);
      btn.setAttribute('data-value', item.id);
      btn.title = item.label;
      btn.setAttribute('aria-label', item.label);
      btn.style.background = colorResolver(item);
      btn.addEventListener('click', () => {
        selectedAvatar[groupKey] = item.id;
        persistSelectedAvatar();
        renderAvatarPreview();
        renderBuilderPanel();
      });
      row.appendChild(btn);
    });
    block.appendChild(row);
    return block;
  }

  function renderQuickPresets() {
    builderQuickRow.innerHTML = '';
    const title = document.createElement('span');
    title.className = 'quick-label';
    title.textContent = 'Estilos:';
    builderQuickRow.appendChild(title);

    window.CyberCharacters.PRESETS.forEach((preset) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-chip';
      btn.setAttribute('data-preset-id', preset.id);
      btn.textContent = preset.name;
      btn.addEventListener('click', () => {
        selectedAvatar = { ...preset.config };
        persistSelectedAvatar();
        renderAvatarPreview();
        renderBuilderPanel();
      });
      builderQuickRow.appendChild(btn);
    });
  }

  function renderBuilderTabs() {
    builderTabs.innerHTML = '';
    BUILDER_TABS.forEach((tab) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.className = `builder-tab${tab.id === activeBuilderTab ? ' active' : ''}`;
      btn.setAttribute('data-tab', tab.id);
      btn.setAttribute('aria-selected', tab.id === activeBuilderTab ? 'true' : 'false');
      btn.textContent = tab.label;
      btn.addEventListener('click', () => {
        activeBuilderTab = tab.id;
        if (tab.id === 'sparkle') {
          sparklePreview = true;
          renderAvatarPreview();
        }
        renderBuilderTabs();
        renderBuilderPanel();
      });
      builderTabs.appendChild(btn);
    });
  }

  function renderBuilderPanel() {
    const schema = window.CyberCharacters.SCHEMA;
    builderPanel.innerHTML = '';

    if (activeBuilderTab === 'shape') {
      builderPanel.appendChild(createPillGroup('Figura geométrica', 'shape', schema.shape));
      builderPanel.appendChild(
        createSwatchGroup('Color neón', 'color', schema.color, (c) => c.mid)
      );
    } else if (activeBuilderTab === 'face') {
      builderPanel.appendChild(createPillGroup('Ojos', 'eyes', schema.eyes));
      builderPanel.appendChild(createPillGroup('Boca', 'mouth', schema.mouth));
    } else if (activeBuilderTab === 'hair') {
      builderPanel.appendChild(createPillGroup('Estilo de pelo', 'hair', schema.hair));
    } else {
      builderPanel.appendChild(
        createPillGroup('Destello animado en podio', 'sparkle', schema.sparkle, () => {
          sparklePreview = true;
        })
      );
      const previewToggle = document.createElement('button');
      previewToggle.type = 'button';
      previewToggle.id = 'sparkle-test-btn';
      previewToggle.className = `btn btn-ghost${sparklePreview ? ' active-toggle' : ''}`;
      previewToggle.textContent = sparklePreview
        ? 'Ocultar animación de destello'
        : 'Probar destello de podio';
      previewToggle.addEventListener('click', () => {
        sparklePreview = !sparklePreview;
        renderAvatarPreview();
        renderBuilderPanel();
      });
      builderPanel.appendChild(previewToggle);
    }
  }

  function initAvatarBuilder() {
    renderAvatarPreview();
    renderQuickPresets();
    renderBuilderTabs();
    renderBuilderPanel();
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
      window.SoundFX.stopActiveMedia();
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

  function renderSignalsBox(container, signals, verdictType) {
    if (!container) return;
    const list = Array.isArray(signals) ? signals : [];
    container.innerHTML = '';
    if (list.length === 0) {
      container.classList.add('hidden');
      return;
    }

    container.className = `signals-box ${verdictType || 'concept'}`;
    const heading = document.createElement('div');
    heading.className = 'signals-title';

    let iconName = 'shield';
    let headingText = 'CLAVES DEL ESCENARIO';
    if (verdictType === 'fraud') {
      iconName = 'alertTriangle';
      headingText = 'SEÑALES QUE DELATABAN EL FRAUDE';
    } else if (verdictType === 'legit') {
      iconName = 'shieldCheck';
      headingText = 'SEÑALES DE COMUNICACIÓN LEGÍTIMA';
    }

    heading.appendChild(window.CyberIcons.icon(iconName, 'svg-sm'));
    const hSpan = document.createElement('span');
    hSpan.textContent = headingText;
    heading.appendChild(hSpan);
    container.appendChild(heading);

    const ul = document.createElement('ul');
    ul.className = 'signals-list';
    list.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      ul.appendChild(li);
    });
    container.appendChild(ul);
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
      shape.appendChild(window.KahootMedia.createOptionShapeEl(idx));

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
    pResultIcon.innerHTML = '';
    pResultAvatar.innerHTML = '';

    let charExpression = 'idle';
    if (payload.status === 'correct') {
      pResultBanner.classList.add('correct');
      pResultIcon.appendChild(window.CyberIcons.icon('shieldCheck', 'svg-xl'));
      pResultTitle.textContent = 'ACCESO CONCEDIDO';
      pResultPoints.textContent = `+${payload.pointsEarned} pts`;
      charExpression = 'happy';
      window.SoundFX.playCorrect();
    } else if (payload.status === 'wrong') {
      pResultBanner.classList.add('wrong');
      pResultIcon.appendChild(window.CyberIcons.icon('xCircle', 'svg-xl'));
      pResultTitle.textContent = 'ACCESO DENEGADO';
      void pResultTitle.offsetWidth;
      pResultTitle.classList.add('glitch-active');
      pResultPoints.textContent = '+0 pts';
      charExpression = 'alert';
      window.SoundFX.playWrong();
    } else if (payload.status === 'timeout') {
      pResultBanner.classList.add('timeout');
      pResultIcon.appendChild(window.CyberIcons.icon('clock', 'svg-xl'));
      pResultTitle.textContent = 'ACCESO DENEGADO · TIEMPO AGOTADO';
      void pResultTitle.offsetWidth;
      pResultTitle.classList.add('glitch-active');
      pResultPoints.textContent = '+0 pts';
      charExpression = 'alert';
    } else {
      pResultBanner.classList.add('locked');
      pResultIcon.appendChild(window.CyberIcons.icon('chart', 'svg-xl'));
      pResultTitle.textContent = 'ESPERANDO SIGUIENTE RONDA';
      pResultPoints.textContent = `${payload.totalScore} pts`;
    }

    pResultAvatar.appendChild(
      window.CyberCharacters.createAvatar(currentPlayerAvatar, {
        view: 'normal',
        size: 'md',
        expression: charExpression
      })
    );

    const streakTxt = payload.streak >= 2 ? ` · Racha ${payload.streak}` : '';
    pResultRank.textContent = `Puesto #${payload.rank} de ${payload.totalPlayers}${streakTxt}`;
    pResultPdfSection.textContent = `Fuente PDF: ${payload.pdfSection || 'PhishingDeepFake.pdf'}`;
    pResultExplanation.textContent = payload.explanation || '';
    renderSignalsBox(pResultSignals, payload.signals, payload.verdictType);
  }

  function renderPodium(payload) {
    clearIntervals();
    showView('podium');

    const me = payload.me;
    pPodiumMedal.innerHTML = '';
    if (pPodiumFullbody) pPodiumFullbody.innerHTML = '';

    const rankNum = me ? me.rank : 0;
    if (pPodiumFullbody) {
      pPodiumFullbody.appendChild(
        window.CyberCharacters.createAvatar(me ? me.avatar : currentPlayerAvatar, {
          view: 'podium',
          size: 'podium-player',
          place: rankNum,
          expression: 'happy'
        })
      );
    }

    if (me) {
      playerScorePill.textContent = `${me.score} pts`;
      if (me.rank === 1) {
        pPodiumMedal.appendChild(window.CyberIcons.icon('medal1', 'svg-lg gold'));
        pPodiumHeadline.textContent = '1.er LUGAR · NIVEL ÉLITE';
      } else if (me.rank === 2) {
        pPodiumMedal.appendChild(window.CyberIcons.icon('medal2', 'svg-lg silver'));
        pPodiumHeadline.textContent = '2.º LUGAR · ANALISTA SENIOR';
      } else if (me.rank === 3) {
        pPodiumMedal.appendChild(window.CyberIcons.icon('medal3', 'svg-lg bronze'));
        pPodiumHeadline.textContent = '3.er LUGAR · PODIO DE SEGURIDAD';
      } else {
        pPodiumMedal.appendChild(window.CyberIcons.icon('shieldCheck', 'svg-lg'));
        pPodiumHeadline.textContent = `PUESTO FINAL #${me.rank}`;
      }
      pPodiumStats.textContent = `Puntaje: ${me.score} pts · Amenazas neutralizadas: ${me.correctCount} / ${payload.totalQuestions || 10}`;
    } else {
      pPodiumMedal.appendChild(window.CyberIcons.icon('trophy', 'svg-lg gold'));
      pPodiumHeadline.textContent = 'REPORTE FINAL COMPLETADO';
      pPodiumStats.textContent = '';
    }

    pPodiumTop3.innerHTML = '';
    (payload.top3 || []).forEach((entry) => {
      const row = document.createElement('div');
      row.className = `lb-row rank-${entry.rank}`;
      const left = document.createElement('div');
      left.className = 'lb-left';
      if (entry.rank <= 3) {
        left.appendChild(window.CyberIcons.icon(`medal${entry.rank}`, 'svg-sm'));
      } else {
        const rk = document.createElement('span');
        rk.className = 'mono';
        rk.textContent = `#${entry.rank}`;
        left.appendChild(rk);
      }
      left.appendChild(
        window.CyberCharacters.createAvatar(entry.avatar || 'agent-1', {
          view: 'normal',
          size: 'xs'
        })
      );
      const nameEl = document.createElement('span');
      nameEl.textContent = entry.name;
      left.appendChild(nameEl);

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
    playerMuteBtn.innerHTML = '';
    playerMuteBtn.appendChild(
      window.CyberIcons.icon(isMuted ? 'volumeOff' : 'volumeOn', 'svg-sm')
    );
  });

  if (avatarRandomBtn) {
    avatarRandomBtn.addEventListener('click', () => {
      selectedAvatar = window.CyberCharacters.randomAvatar();
      persistSelectedAvatar();
      renderAvatarPreview();
      renderBuilderPanel();
    });
  }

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
    const serverHasGeometricAvatar =
      data.avatar &&
      typeof data.avatar === 'object' &&
      typeof data.avatar.shape === 'string' &&
      typeof data.avatar.color === 'string';
    currentPlayerAvatar = serverHasGeometricAvatar
      ? window.CyberCharacters.normalizeAvatar(data.avatar)
      : window.CyberCharacters.normalizeAvatar(selectedAvatar);
    selectedAvatar = { ...currentPlayerAvatar };
    persistSelectedAvatar();
    sessionStorage.setItem(PLAYER_ID_KEY, data.playerId);
    sessionStorage.setItem(PLAYER_NAME_KEY, data.name);

    const agentMeta = window.CyberCharacters.getAgentMeta(currentPlayerAvatar);
    playerHeaderSub.textContent = `NODO ${data.roomCode} · ${data.name} · ${agentMeta.role}`;
    playerScorePill.textContent = `${data.score} pts`;

    waitAvatar.innerHTML = '';
    waitAvatar.appendChild(
      window.CyberCharacters.createAvatar(currentPlayerAvatar, {
        view: 'normal',
        size: 'lg'
      })
    );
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

  initAvatarBuilder();
})();
