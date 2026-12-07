(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  const ICON_PATHS = {
    shield: [
      { tag: 'path', d: 'M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z' }
    ],
    shieldCheck: [
      { tag: 'path', d: 'M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z' },
      { tag: 'path', d: 'M9 12l2 2 4-4' }
    ],
    shieldAlert: [
      { tag: 'path', d: 'M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z' },
      { tag: 'line', x1: 12, y1: 8, x2: 12, y2: 13 },
      { tag: 'circle', cx: 12, cy: 16.5, r: 0.8, fill: 'currentColor' }
    ],
    lock: [
      { tag: 'rect', x: 3, y: 11, width: 18, height: 11, rx: 2 },
      { tag: 'path', d: 'M7 11V7a5 5 0 0110 0v4' }
    ],
    unlock: [
      { tag: 'rect', x: 3, y: 11, width: 18, height: 11, rx: 2 },
      { tag: 'path', d: 'M7 11V7a5 5 0 019.9-1' }
    ],
    fingerprint: [
      { tag: 'path', d: 'M12 11c0 3.5-1 6.8-2.75 9.57' },
      { tag: 'path', d: 'M5.8 18.5A13.9 13.9 0 008 11a4 4 0 118 0c0 1-.07 2-.2 3' },
      { tag: 'path', d: 'M13.68 20.8A21.9 21.9 0 0015.17 17' },
      { tag: 'path', d: 'M19 18.1c.65-2.26 1-4.66 1-7.1A8 8 0 008 4.07' },
      { tag: 'path', d: 'M3 15.36c.64-1.32 1-2.8 1-4.36 0-1.46.39-2.82 1.07-4' }
    ],
    terminal: [
      { tag: 'polyline', points: '4 17 10 11 4 5' },
      { tag: 'line', x1: 12, y1: 19, x2: 20, y2: 19 }
    ],
    volumeOn: [
      { tag: 'polygon', points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5' },
      { tag: 'path', d: 'M15.54 8.46a5 5 0 010 7.07' },
      { tag: 'path', d: 'M19.07 4.93a10 10 0 010 14.14' }
    ],
    volumeOff: [
      { tag: 'polygon', points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5' },
      { tag: 'line', x1: 23, y1: 9, x2: 17, y2: 15 },
      { tag: 'line', x1: 17, y1: 9, x2: 23, y2: 15 }
    ],
    users: [
      { tag: 'path', d: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2' },
      { tag: 'circle', cx: 9, cy: 7, r: 4 },
      { tag: 'path', d: 'M23 21v-2a4 4 0 00-3-3.87' },
      { tag: 'path', d: 'M16 3.13a4 4 0 010 7.75' }
    ],
    copy: [
      { tag: 'rect', x: 9, y: 9, width: 13, height: 13, rx: 2 },
      { tag: 'path', d: 'M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1' }
    ],
    externalLink: [
      { tag: 'path', d: 'M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6' },
      { tag: 'polyline', points: '15 3 21 3 21 9' },
      { tag: 'line', x1: 10, y1: 14, x2: 21, y2: 3 }
    ],
    wifi: [
      { tag: 'path', d: 'M5 12.55a11 11 0 0114.08 0' },
      { tag: 'path', d: 'M1.42 9a16 16 0 0121.16 0' },
      { tag: 'path', d: 'M8.53 16.11a6 6 0 016.95 0' },
      { tag: 'circle', cx: 12, cy: 20, r: 1, fill: 'currentColor' }
    ],
    play: [
      { tag: 'polygon', points: '6 4 20 12 6 20 6 4', fill: 'currentColor' }
    ],
    replay: [
      { tag: 'polyline', points: '1 4 1 10 7 10' },
      { tag: 'path', d: 'M3.51 15a9 9 0 102.13-9.36L1 10' }
    ],
    phoneIncoming: [
      { tag: 'polyline', points: '16 2 16 8 22 8' },
      { tag: 'line', x1: 23, y1: 1, x2: 16, y2: 8 },
      { tag: 'path', d: 'M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.79 19.79 0 012.12 4.18 2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z' }
    ],
    phoneAnswer: [
      { tag: 'path', d: 'M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.79 19.79 0 012.12 4.18 2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z' }
    ],
    phoneHangup: [
      { tag: 'path', d: 'M10.68 13.31a16 16 0 003.41 2.6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92v3a2 2 0 01-2.18 2A19.79 19.79 0 013.07 10.61' },
      { tag: 'line', x1: 2, y1: 2, x2: 22, y2: 22 }
    ],
    captions: [
      { tag: 'rect', x: 2, y: 4, width: 20, height: 16, rx: 2 },
      { tag: 'path', d: 'M10 10.5a2 2 0 100 3' },
      { tag: 'path', d: 'M16.5 10.5a2 2 0 100 3' }
    ],
    check: [
      { tag: 'polyline', points: '20 6 9 17 4 12' }
    ],
    xCircle: [
      { tag: 'circle', cx: 12, cy: 12, r: 10 },
      { tag: 'line', x1: 15, y1: 9, x2: 9, y2: 15 },
      { tag: 'line', x1: 9, y1: 9, x2: 15, y2: 15 }
    ],
    clock: [
      { tag: 'circle', cx: 12, cy: 12, r: 10 },
      { tag: 'polyline', points: '12 6 12 12 16 14' }
    ],
    chart: [
      { tag: 'line', x1: 18, y1: 20, x2: 18, y2: 10 },
      { tag: 'line', x1: 12, y1: 20, x2: 12, y2: 4 },
      { tag: 'line', x1: 6, y1: 20, x2: 6, y2: 14 }
    ],
    trophy: [
      { tag: 'path', d: 'M6 9H4.5a2.5 2.5 0 010-5H6' },
      { tag: 'path', d: 'M18 9h1.5a2.5 2.5 0 000-5H18' },
      { tag: 'path', d: 'M4 22h16' },
      { tag: 'path', d: 'M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22' },
      { tag: 'path', d: 'M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22' },
      { tag: 'path', d: 'M18 2H6v7a6 6 0 0012 0V2z' }
    ],
    medal1: [
      { tag: 'circle', cx: 12, cy: 14, r: 7 },
      { tag: 'polyline', points: '8.21 8.21 7 2 17 2 15.79 8.21' },
      { tag: 'path', d: 'M12 11v6' },
      { tag: 'path', d: 'M10.5 12.5L12 11' }
    ],
    medal2: [
      { tag: 'circle', cx: 12, cy: 14, r: 7 },
      { tag: 'polyline', points: '8.21 8.21 7 2 17 2 15.79 8.21' },
      { tag: 'path', d: 'M10 12.5a2 2 0 113.5 1.5L10 17h4' }
    ],
    medal3: [
      { tag: 'circle', cx: 12, cy: 14, r: 7 },
      { tag: 'polyline', points: '8.21 8.21 7 2 17 2 15.79 8.21' },
      { tag: 'path', d: 'M10.2 11.5h3.3l-1.7 2a1.7 1.7 0 11-1.6 2.5' }
    ],
    refresh: [
      { tag: 'polyline', points: '23 4 23 10 17 10' },
      { tag: 'path', d: 'M20.49 15a9 9 0 11-2.12-9.36L23 10' }
    ],
    arrowRight: [
      { tag: 'line', x1: 5, y1: 12, x2: 19, y2: 12 },
      { tag: 'polyline', points: '12 5 19 12 12 19' }
    ],
    flame: [
      { tag: 'path', d: 'M12 2c1.5 3.5 4 5.2 4 9a4 4 0 11-8 0c0-2 1-4 2-5.5-.2 1.8.8 3 2 3.5-1-2.2 0-4.5 0-7z' }
    ],
    mail: [
      { tag: 'rect', x: 2, y: 4, width: 20, height: 16, rx: 2 },
      { tag: 'polyline', points: '22 6 12 13 2 6' }
    ],
    message: [
      { tag: 'path', d: 'M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z' }
    ],
    alertTriangle: [
      { tag: 'path', d: 'M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z' },
      { tag: 'line', x1: 12, y1: 9, x2: 12, y2: 13 },
      { tag: 'circle', cx: 12, cy: 17, r: 0.7, fill: 'currentColor' }
    ],
    info: [
      { tag: 'circle', cx: 12, cy: 12, r: 10 },
      { tag: 'line', x1: 12, y1: 16, x2: 12, y2: 12 },
      { tag: 'circle', cx: 12, cy: 8, r: 0.7, fill: 'currentColor' }
    ],
    shuffle: [
      { tag: 'polyline', points: '16 3 21 3 21 8' },
      { tag: 'line', x1: 4, y1: 20, x2: 21, y2: 3 },
      { tag: 'polyline', points: '21 16 21 21 16 21' },
      { tag: 'line', x1: 15, y1: 15, x2: 21, y2: 21 },
      { tag: 'line', x1: 4, y1: 4, x2: 9, y2: 9 }
    ],
    opt0: [
      { tag: 'polygon', points: '12 4 21 19 3 19', fill: 'currentColor' }
    ],
    opt1: [
      { tag: 'polygon', points: '12 3 21 12 12 21 3 12', fill: 'currentColor' }
    ],
    opt2: [
      { tag: 'circle', cx: 12, cy: 12, r: 8, fill: 'currentColor' }
    ],
    opt3: [
      { tag: 'rect', x: 5, y: 5, width: 14, height: 14, rx: 2, fill: 'currentColor' }
    ]
  };

  function icon(name, extraClass = '') {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', `svg-icon${extraClass ? ` ${extraClass}` : ''}`);

    const shapes = ICON_PATHS[name] || ICON_PATHS.shield;
    shapes.forEach((item) => {
      const { tag, ...attrs } = item;
      const el = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs)) {
        el.setAttribute(k, String(v));
      }
      svg.appendChild(el);
    });
    return svg;
  }

  function createOptionShapeEl(idx) {
    return icon(`opt${idx}`, 'opt-svg');
  }

  let audioCtx = null;
  let muted = false;
  let activeAudioEl = null;
  let activeRingTimer = null;
  let activeCallTimer = null;

  function ensureAudioCtx() {
    if (muted) return null;
    const AudioContextClass = global.AudioContext || global.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type, volume, delay = 0) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const startAt = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, startAt);
    gain.gain.setValueAtTime(volume || 0.08, startAt);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + duration);
  }

  function playPhoneRingBurst() {
    if (muted) return;
    playTone(440, 0.36, 'sine', 0.045, 0);
    playTone(480, 0.36, 'sine', 0.045, 0);
    playTone(440, 0.36, 'sine', 0.045, 0.45);
    playTone(480, 0.36, 'sine', 0.045, 0.45);
  }

  const SoundFX = {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (muted) {
        SoundFX.stopRingtone();
        if (activeAudioEl) {
          activeAudioEl.muted = true;
        }
      } else if (activeAudioEl) {
        activeAudioEl.muted = false;
      }
      return muted;
    },
    playTick() {
      playTone(680, 0.06, 'triangle', 0.05);
    },
    playStart() {
      playTone(523.25, 0.14, 'triangle', 0.09, 0);
      playTone(659.25, 0.14, 'triangle', 0.09, 0.11);
      playTone(783.99, 0.24, 'triangle', 0.1, 0.22);
    },
    playLock() {
      playTone(480, 0.1, 'sine', 0.08, 0);
      playTone(640, 0.12, 'sine', 0.08, 0.08);
    },
    playCorrect() {
      playTone(523.25, 0.12, 'triangle', 0.1, 0);
      playTone(659.25, 0.12, 'triangle', 0.1, 0.1);
      playTone(783.99, 0.26, 'triangle', 0.11, 0.2);
    },
    playWrong() {
      playTone(220, 0.18, 'sawtooth', 0.07, 0);
      playTone(175, 0.28, 'sawtooth', 0.07, 0.16);
    },
    playPodium() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => playTone(n, 0.28, 'triangle', 0.1, idx * 0.14));
    },
    startRingtone() {
      SoundFX.stopRingtone();
      if (muted) return;
      playPhoneRingBurst();
      activeRingTimer = setInterval(playPhoneRingBurst, 2200);
    },
    stopRingtone() {
      if (activeRingTimer) {
        clearInterval(activeRingTimer);
        activeRingTimer = null;
      }
    },
    stopActiveMedia() {
      SoundFX.stopRingtone();
      if (activeCallTimer) {
        clearInterval(activeCallTimer);
        activeCallTimer = null;
      }
      if (activeAudioEl) {
        try {
          activeAudioEl.pause();
          activeAudioEl.currentTime = 0;
        } catch (_err) {
          // ignore
        }
        activeAudioEl = null;
      }
      document.querySelectorAll('.char-portrait.is-speaking').forEach((node) => {
        node.classList.remove('is-speaking');
      });
    }
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === 'string') node.textContent = text;
    return node;
  }

  function formatSec(totalSec) {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function appendSimBanner(card, labelText, metaText) {
    const bar = el('div', 'sim-edu-bar');
    const tag = el('span', 'sim-edu-tag');
    tag.appendChild(icon('info', 'svg-sm'));
    tag.appendChild(el('span', '', (labelText || 'Simulación educativa').toUpperCase()));
    bar.appendChild(tag);
    if (metaText) {
      bar.appendChild(el('span', 'sim-edu-meta mono', metaText));
    }
    card.appendChild(bar);
    return bar;
  }

  function renderVoiceCallSim(container, media) {
    SoundFX.stopActiveMedia();

    const card = el('div', 'sim-card sim-voice-call state-incoming');
    const topBar = appendSimBanner(card, media.simulationLabel, 'LLAMADA ENTRANTE');
    const statusPill = topBar.querySelector('.sim-edu-meta');

    const body = el('div', 'voice-call-layout');

    // Left: Caller illustrated portrait + ringing halo
    const avatarWrap = el('div', 'voice-caller-visual');
    const ringHalo = el('div', 'voice-ring-halo');
    const portrait = global.CyberCharacters
      ? global.CyberCharacters.createPortrait(media.callerId || 'caller-1', {
          size: 'caller',
          expression: 'idle'
        })
      : el('div', 'char-portrait size-caller');
    ringHalo.appendChild(portrait);
    avatarWrap.appendChild(ringHalo);

    const timerReadout = el('div', 'call-timer mono', '00:00');
    avatarWrap.appendChild(timerReadout);
    body.appendChild(avatarWrap);

    // Right: Caller metadata, waveform, action buttons, optional subtitles
    const infoCol = el('div', 'voice-call-info');

    const headerRow = el('div', 'voice-caller-meta');
    const nameRow = el('div', 'voice-caller-name');
    nameRow.appendChild(icon('phoneIncoming', 'svg-sm call-state-icon'));
    nameRow.appendChild(el('span', '', media.caller));
    headerRow.appendChild(nameRow);
    headerRow.appendChild(el('div', 'voice-caller-role', media.role || 'Llamada de voz'));
    headerRow.appendChild(el('div', 'voice-caller-phone mono', media.phone || '+506 2000-0000'));
    infoCol.appendChild(headerRow);

    // 24-bar audio waveform
    const waveBox = el('div', 'voice-waveform');
    for (let i = 0; i < 24; i += 1) {
      const bar = el('span', 'wave-bar');
      bar.style.setProperty('--bar-delay', `${(i % 6) * 0.09}s`);
      waveBox.appendChild(bar);
    }
    const waveDuration = el('span', 'wave-duration mono', media.durationLabel || '0:25');
    waveBox.appendChild(waveDuration);
    infoCol.appendChild(waveBox);

    // Real HTML5 <audio> element with preloaded neural voice MP3
    const audioEl = document.createElement('audio');
    audioEl.className = 'sim-call-audio';
    audioEl.preload = 'auto';
    audioEl.src = media.audioSrc;
    audioEl.muted = SoundFX.isMuted();
    activeAudioEl = audioEl;
    infoCol.appendChild(audioEl);

    const statusNote = el('div', 'voice-status-note', 'Tono de llamada activo. Presiona Contestar para escuchar el audio.');
    infoCol.appendChild(statusNote);

    // Action Buttons
    const actionsRow = el('div', 'voice-call-actions');

    const answerBtn = el('button', 'btn btn-call-answer', '');
    answerBtn.type = 'button';
    answerBtn.appendChild(icon('phoneAnswer', 'svg-sm'));
    answerBtn.appendChild(el('span', '', 'Contestar'));

    const hangupBtn = el('button', 'btn btn-call-hangup', '');
    hangupBtn.type = 'button';
    hangupBtn.appendChild(icon('phoneHangup', 'svg-sm'));
    hangupBtn.appendChild(el('span', '', 'Colgar'));

    const replayBtn = el('button', 'btn btn-accent hidden', '');
    replayBtn.type = 'button';
    replayBtn.appendChild(icon('replay', 'svg-sm'));
    replayBtn.appendChild(el('span', '', 'Repetir audio'));

    const ringBtn = el('button', 'btn btn-ghost', '');
    ringBtn.type = 'button';
    ringBtn.appendChild(icon('volumeOn', 'svg-sm'));
    ringBtn.appendChild(el('span', '', 'Tono'));

    const captionsBtn = el('button', 'btn btn-ghost', '');
    captionsBtn.type = 'button';
    captionsBtn.setAttribute('aria-expanded', 'false');
    captionsBtn.appendChild(icon('captions', 'svg-sm'));
    captionsBtn.appendChild(el('span', '', 'Subtítulos'));

    actionsRow.appendChild(answerBtn);
    actionsRow.appendChild(replayBtn);
    actionsRow.appendChild(hangupBtn);
    actionsRow.appendChild(ringBtn);
    actionsRow.appendChild(captionsBtn);
    infoCol.appendChild(actionsRow);

    // Optional collapsible subtitles
    const subtitlesBox = el('div', 'call-subtitles hidden');
    subtitlesBox.appendChild(el('div', 'subtitles-label mono', 'SUBTÍTULOS OPCIONALES'));
    subtitlesBox.appendChild(el('div', 'subtitles-text', media.transcript || ''));
    infoCol.appendChild(subtitlesBox);

    body.appendChild(infoCol);
    card.appendChild(body);
    container.appendChild(card);

    let callSeconds = 0;

    function startCallClock() {
      if (activeCallTimer) clearInterval(activeCallTimer);
      callSeconds = 0;
      timerReadout.textContent = '00:00';
      activeCallTimer = setInterval(() => {
        callSeconds += 1;
        timerReadout.textContent = formatSec(callSeconds);
      }, 1000);
    }

    function stopSpeakingVisuals(nextStateClass, stateLabel, noteText) {
      card.classList.remove('state-incoming', 'state-active', 'playing');
      if (nextStateClass) card.classList.add(nextStateClass);
      portrait.classList.remove('is-speaking');
      statusPill.textContent = stateLabel;
      statusNote.textContent = noteText;
      if (activeCallTimer) {
        clearInterval(activeCallTimer);
        activeCallTimer = null;
      }
    }

    function playNeuralCallAudio() {
      SoundFX.stopRingtone();
      ringBtn.classList.add('hidden');
      answerBtn.classList.add('hidden');
      replayBtn.classList.remove('hidden');
      hangupBtn.classList.remove('hidden');

      card.classList.remove('state-incoming', 'state-ended');
      card.classList.add('state-active', 'playing');
      statusPill.textContent = 'EN LLAMADA';
      statusNote.textContent = SoundFX.isMuted()
        ? 'Audio silenciado en la barra superior. Activa el sonido para escuchar.'
        : 'Escuchando llamada en curso...';

      portrait.classList.add('is-speaking');
      startCallClock();

      try {
        audioEl.currentTime = 0;
        audioEl.muted = SoundFX.isMuted();
        const playPromise = audioEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            statusNote.textContent = 'Presiona "Repetir audio" para iniciar la reproducción.';
            portrait.classList.remove('is-speaking');
            card.classList.remove('playing');
          });
        }
      } catch (_err) {
        statusNote.textContent = 'Presiona "Repetir audio" para escuchar.';
      }
    }

    audioEl.addEventListener('ended', () => {
      if (activeAudioEl === audioEl) {
        stopSpeakingVisuals(
          'state-ended',
          'AUDIO FINALIZADO',
          'Llamada reproducida. Puedes repetir el audio o abrir subtítulos antes de responder.'
        );
      }
    });

    answerBtn.addEventListener('click', () => {
      playNeuralCallAudio();
    });

    replayBtn.addEventListener('click', () => {
      playNeuralCallAudio();
    });

    hangupBtn.addEventListener('click', () => {
      SoundFX.stopRingtone();
      try {
        audioEl.pause();
        audioEl.currentTime = 0;
      } catch (_err) {
        // ignore
      }
      ringBtn.classList.add('hidden');
      answerBtn.classList.add('hidden');
      replayBtn.classList.remove('hidden');
      stopSpeakingVisuals(
        'state-ended',
        'LLAMADA FINALIZADA',
        'Colgaste la llamada. Si lo necesitas, usa "Repetir audio" o "Subtítulos" para revisar detalles.'
      );
    });

    ringBtn.addEventListener('click', () => {
      SoundFX.startRingtone();
    });

    captionsBtn.addEventListener('click', () => {
      const hidden = subtitlesBox.classList.toggle('hidden');
      captionsBtn.setAttribute('aria-expanded', hidden ? 'false' : 'true');
      captionsBtn.classList.toggle('active-toggle', !hidden);
    });

    // Gentle ringtone attempt when incoming call view appears
    SoundFX.startRingtone();
  }

  function renderEmailSim(container, media) {
    SoundFX.stopActiveMedia();

    const card = el('div', 'sim-card sim-email');
    appendSimBanner(card, media.simulationLabel, media.timestamp || 'Correo recibido');

    const headerGrid = el('div', 'email-headers');

    const fromRow = el('div', 'email-header-row');
    fromRow.appendChild(icon('mail', 'svg-sm'));
    fromRow.appendChild(el('span', 'email-label', 'De:'));
    fromRow.appendChild(el('span', 'email-val mono', `${media.fromName} <${media.fromEmail}>`));
    headerGrid.appendChild(fromRow);

    const toRow = el('div', 'email-header-row');
    toRow.appendChild(el('span', 'email-label', 'Para:'));
    toRow.appendChild(el('span', 'email-val mono', media.toEmail || 'equipo@empresa-ficticia.cr'));
    headerGrid.appendChild(toRow);

    const subjRow = el('div', 'email-header-row');
    subjRow.appendChild(el('span', 'email-label', 'Asunto:'));
    subjRow.appendChild(el('span', 'email-subject', media.subject));
    headerGrid.appendChild(subjRow);

    card.appendChild(headerGrid);
    card.appendChild(el('div', 'email-body', media.body));

    if (media.referenceNote) {
      const ref = el('div', 'sim-ref-note mono', media.referenceNote);
      card.appendChild(ref);
    }

    container.appendChild(card);
  }

  function renderMessageSim(container, media) {
    SoundFX.stopActiveMedia();

    const card = el('div', 'sim-card sim-message');
    appendSimBanner(card, media.simulationLabel, `${media.platform || 'SMS'} · ${media.timestamp || 'Ahora'}`);

    const bubble = el('div', 'msg-bubble');
    const senderRow = el('div', 'msg-sender');
    senderRow.appendChild(icon('message', 'svg-sm'));
    senderRow.appendChild(el('span', 'mono', media.sender));
    bubble.appendChild(senderRow);

    bubble.appendChild(el('div', 'msg-body', media.message));
    card.appendChild(bubble);

    if (media.referenceNote) {
      card.appendChild(el('div', 'sim-ref-note mono', media.referenceNote));
    }

    container.appendChild(card);
  }

  function renderMedia(container, media) {
    container.innerHTML = '';
    if (!media) {
      SoundFX.stopActiveMedia();
      container.classList.add('hidden');
      return;
    }
    container.classList.remove('hidden');

    if (media.kind === 'voice_call') {
      renderVoiceCallSim(container, media);
    } else if (media.kind === 'email_sim') {
      renderEmailSim(container, media);
    } else if (media.kind === 'message_sim') {
      renderMessageSim(container, media);
    }
  }

  global.CyberIcons = {
    icon,
    createOptionShapeEl
  };

  global.KahootMedia = {
    createOptionShapeEl,
    renderMedia
  };

  global.SoundFX = SoundFX;
})(window);
