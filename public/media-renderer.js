(function (global) {
  'use strict';

  const SHAPE_ICONS = ['▲', '◆', '●', '■'];

  let audioCtx = null;
  let muted = false;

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

  const SoundFX = {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (muted) {
        SoundFX.stopSpeech();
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
    stopSpeech() {
      if ('speechSynthesis' in global) {
        global.speechSynthesis.cancel();
      }
    }
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === 'string') node.textContent = text;
    return node;
  }

  function pickSpanishVoice() {
    if (!('speechSynthesis' in global)) return null;
    const voices = global.speechSynthesis.getVoices() || [];
    return (
      voices.find((v) => v.lang && v.lang.toLowerCase() === 'es-cr') ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('es-419')) ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('es-mx')) ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('es')) ||
      null
    );
  }

  function speakDeepfakeClip(text, cardEl, btnEl, statusLabelEl) {
    if (muted) {
      if (statusLabelEl) statusLabelEl.textContent = 'Activa el sonido arriba para escucharlo';
      return;
    }

    if (!('speechSynthesis' in global)) {
      cardEl.classList.add('playing');
      playTone(320, 0.15, 'sine', 0.07, 0);
      playTone(340, 0.15, 'sine', 0.07, 0.25);
      setTimeout(() => cardEl.classList.remove('playing'), 1200);
      return;
    }

    const synth = global.speechSynthesis;
    if (cardEl.classList.contains('playing')) {
      synth.cancel();
      cardEl.classList.remove('playing');
      btnEl.textContent = '▶';
      if (statusLabelEl) statusLabelEl.textContent = 'Reproducir audio simulado';
      return;
    }

    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickSpanishVoice();
    if (voice) utterance.voice = voice;
    utterance.lang = (voice && voice.lang) || 'es-CR';
    // Slightly flat cadence + pitch simulates AI voice cloning
    utterance.rate = 0.94;
    utterance.pitch = 0.88;

    utterance.onstart = () => {
      cardEl.classList.add('playing');
      btnEl.textContent = '⏸';
      if (statusLabelEl) statusLabelEl.textContent = 'Reproduciendo voz clonada IA...';
    };

    const resetBtn = () => {
      cardEl.classList.remove('playing');
      btnEl.textContent = '▶';
      if (statusLabelEl) statusLabelEl.textContent = 'Volver a escuchar audio simulado';
    };

    utterance.onend = resetBtn;
    utterance.onerror = resetBtn;
    synth.speak(utterance);
  }

  function buildDeepfakeFaceSvg() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 120 120');
    svg.setAttribute('class', 'fake-face-svg');
    svg.setAttribute('aria-label', 'Rostro simulado con bordes borrosos');

    const head = document.createElementNS(svgNS, 'ellipse');
    head.setAttribute('cx', '60');
    head.setAttribute('cy', '56');
    head.setAttribute('rx', '31');
    head.setAttribute('ry', '38');
    head.setAttribute('fill', '#e2b89b');
    head.setAttribute('stroke', '#38bdf8');
    head.setAttribute('stroke-width', '2.5');
    head.setAttribute('stroke-dasharray', '4 3');
    svg.appendChild(head);

    const shoulders = document.createElementNS(svgNS, 'path');
    shoulders.setAttribute('d', 'M22 118 C22 92, 98 92, 98 118 Z');
    shoulders.setAttribute('fill', '#334155');
    svg.appendChild(shoulders);

    const hair = document.createElementNS(svgNS, 'path');
    hair.setAttribute('d', 'M29 46 C31 18, 89 18, 91 46 C82 32, 38 32, 29 46 Z');
    hair.setAttribute('fill', '#1e293b');
    svg.appendChild(hair);

    const leftEye = document.createElementNS(svgNS, 'ellipse');
    leftEye.setAttribute('cx', '47');
    leftEye.setAttribute('cy', '53');
    leftEye.setAttribute('rx', '4.5');
    leftEye.setAttribute('ry', '3.5');
    leftEye.setAttribute('fill', '#0f172a');
    leftEye.setAttribute('class', 'eye-blink');
    svg.appendChild(leftEye);

    const rightEye = document.createElementNS(svgNS, 'ellipse');
    rightEye.setAttribute('cx', '73');
    rightEye.setAttribute('cy', '53');
    rightEye.setAttribute('rx', '4.5');
    rightEye.setAttribute('ry', '3.5');
    rightEye.setAttribute('fill', '#0f172a');
    rightEye.setAttribute('class', 'eye-blink');
    svg.appendChild(rightEye);

    const mouth = document.createElementNS(svgNS, 'path');
    mouth.setAttribute('d', 'M49 74 Q60 80 71 74');
    mouth.setAttribute('stroke', '#7c2d12');
    mouth.setAttribute('stroke-width', '3');
    mouth.setAttribute('fill', 'none');
    mouth.setAttribute('stroke-linecap', 'round');
    svg.appendChild(mouth);

    return svg;
  }

  function renderAudioSim(container, media) {
    const card = el('div', 'sim-card sim-audio');
    const top = el('div', 'sim-audio-top');
    top.appendChild(el('span', 'sim-sender', `🟢 ${media.platform} · ${media.sender}`));
    top.appendChild(el('span', '', media.time || 'Ahora'));
    card.appendChild(top);

    const bubble = el('div', 'voice-bubble');
    const playBtn = el('button', 'play-voice-btn', '▶');
    playBtn.type = 'button';
    playBtn.title = 'Reproducir audio simulado';

    const eq = el('div', 'eq-bars');
    for (let i = 0; i < 20; i += 1) {
      eq.appendChild(el('div', 'eq-bar'));
    }

    const meta = el('div', '');
    meta.style.textAlign = 'right';
    meta.style.fontSize = '0.82rem';
    const statusText = el('div', '', 'Escuchar audio IA');
    meta.appendChild(statusText);
    meta.appendChild(el('div', '', media.durationLabel || '0:09'));

    playBtn.addEventListener('click', () => {
      speakDeepfakeClip(media.speechText, card, playBtn, statusText);
    });

    bubble.appendChild(playBtn);
    bubble.appendChild(eq);
    bubble.appendChild(meta);
    card.appendChild(bubble);

    if (media.transcript) {
      const tr = el('div', 'transcript-box', `Transcripción: ${media.transcript}`);
      card.appendChild(tr);
    }

    container.appendChild(card);
  }

  function renderVideocallSim(container, media) {
    const card = el('div', 'sim-card sim-videocall');
    const top = el('div', 'videocall-topbar');

    const left = el('span', '');
    left.appendChild(el('span', 'rec-dot'));
    left.appendChild(document.createTextNode(media.caller));
    top.appendChild(left);
    top.appendChild(el('span', '', media.status || 'Video en vivo'));
    card.appendChild(top);

    const stage = el('div', 'videocall-stage');
    const cam = el('div', 'fake-cam-frame');
    cam.appendChild(el('div', 'fake-cam-shadow'));
    cam.appendChild(buildDeepfakeFaceSvg());
    stage.appendChild(cam);

    const info = el('div', '');
    info.appendChild(el('div', 'videocall-quote', media.banner));
    if (Array.isArray(media.clues)) {
      const clues = el('div', 'clue-pills');
      media.clues.forEach((c) => {
        clues.appendChild(el('span', 'clue-pill', `⚠ ${c}`));
      });
      info.appendChild(clues);
    }
    stage.appendChild(info);
    card.appendChild(stage);
    container.appendChild(card);
  }

  function renderVishingSim(container, media) {
    const card = el('div', 'sim-card sim-vishing');
    const header = el('div', 'vishing-header');

    const left = el('div', '');
    left.style.display = 'flex';
    left.style.alignItems = 'center';
    left.style.gap = '14px';
    left.appendChild(el('div', 'call-avatar-ring', '📞'));

    const callerInfo = el('div', '');
    const title = el('div', '', media.caller);
    title.style.fontWeight = '900';
    title.style.fontSize = '1.1rem';
    const sub = el('div', '', media.subtitle || 'Llamada entrante');
    sub.style.fontSize = '0.84rem';
    sub.style.color = '#c4b5fd';
    callerInfo.appendChild(title);
    callerInfo.appendChild(sub);
    left.appendChild(callerInfo);
    header.appendChild(left);

    const playBtn = el('button', 'btn btn-light', '▶ Escuchar llamada');
    playBtn.type = 'button';
    const statusSpan = el('span', '', 'Escuchar');
    playBtn.addEventListener('click', () => {
      speakDeepfakeClip(media.speechText, card, playBtn, statusSpan);
    });
    header.appendChild(playBtn);
    card.appendChild(header);

    if (media.transcript) {
      const tr = el('div', 'transcript-box', `Audio interceptado: ${media.transcript}`);
      card.appendChild(tr);
    }

    if (Array.isArray(media.traits)) {
      const traits = el('div', 'trait-pills');
      media.traits.forEach((t) => traits.appendChild(el('span', 'trait-pill', `🎙️ ${t}`)));
      card.appendChild(traits);
    }

    container.appendChild(card);
  }

  function renderSmishingSim(container, media) {
    const card = el('div', 'sim-card sim-smishing');

    const bubble = el('div', 'sms-bubble');
    bubble.appendChild(el('div', 'sms-sender', `📩 ${media.sender}`));
    bubble.appendChild(el('div', 'sms-text', media.message));
    card.appendChild(bubble);

    const doc = el('div', 'fake-doc-card');
    doc.appendChild(el('div', 'fake-doc-stamp', 'ARCHIVO / IMAGEN ADJUNTA'));
    const docTitle = el('div', '', media.docTitle);
    docTitle.style.fontWeight = '900';
    docTitle.style.color = '#9a3412';
    docTitle.style.marginBottom = '4px';
    doc.appendChild(docTitle);

    const docAmount = el('div', '', media.docAmount);
    docAmount.style.fontWeight = '800';
    docAmount.style.fontSize = '1.1rem';
    doc.appendChild(docAmount);

    const docNote = el('div', '', media.docNote);
    docNote.style.fontSize = '0.82rem';
    docNote.style.color = '#7c2d12';
    docNote.style.marginTop = '6px';
    doc.appendChild(docNote);

    card.appendChild(doc);
    container.appendChild(card);
  }

  function renderMedia(container, media) {
    container.innerHTML = '';
    if (!media) {
      container.classList.add('hidden');
      return;
    }
    container.classList.remove('hidden');

    if (media.kind === 'audio') {
      renderAudioSim(container, media);
    } else if (media.kind === 'videocall' || media.kind === 'videocall_authority') {
      renderVideocallSim(container, media);
    } else if (media.kind === 'vishing') {
      renderVishingSim(container, media);
    } else if (media.kind === 'smishing') {
      renderSmishingSim(container, media);
    }
  }

  global.KahootMedia = {
    SHAPE_ICONS,
    renderMedia
  };
  global.SoundFX = SoundFX;
})(window);
