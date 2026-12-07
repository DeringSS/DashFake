'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { io } = require('socket.io-client');
const { createApp } = require('../server');
const { QUESTIONS } = require('../questions');

const ROOT_DIR = path.join(__dirname, '..');

function onceEvent(socket, eventName, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.off(eventName, onEvent);
      reject(new Error(`Timeout waiting for event "${eventName}"`));
    }, timeoutMs);

    function onEvent(data) {
      clearTimeout(timer);
      resolve(data);
    }

    socket.once(eventName, onEvent);
  });
}

function connectClient(baseUrl) {
  return new Promise((resolve, reject) => {
    const client = io(baseUrl, {
      transports: ['websocket'],
      forceNew: true
    });
    client.once('connect', () => resolve(client));
    client.once('connect_error', reject);
  });
}

function runStaticQualityChecks() {
  const sourceFiles = [
    'server.js',
    'questions.js',
    'public/host.html',
    'public/host.js',
    'public/play.html',
    'public/play.js',
    'public/characters.js',
    'public/media-renderer.js',
    'public/styles.css'
  ];

  const emojiRegex = /\p{Extended_Pictographic}/u;
  for (const rel of sourceFiles) {
    const full = path.join(ROOT_DIR, rel);
    const text = fs.readFileSync(full, 'utf8');
    const emojiMatch = text.match(emojiRegex);
    assert(
      !emojiMatch,
      `Found prohibited emoji "${emojiMatch ? emojiMatch[0] : ''}" in ${rel}`
    );

    if (rel.startsWith('public/') && rel.endsWith('.js')) {
      assert(!text.includes('speechSynthesis'), `speechSynthesis must not appear in ${rel}`);
      assert(!text.includes('videocall'), `videocall must not appear in ${rel}`);
    }
  }
  console.log('✓ Zero emojis, zero speechSynthesis, zero videocall across source files');

  assert.strictEqual(QUESTIONS.length, 10, 'Expected exactly 10 questions');
  const seenCorrectIndexes = new Set();
  const verdictTypes = new Set();
  let voiceCallCount = 0;

  QUESTIONS.forEach((q, idx) => {
    assert(q.pdfSection && q.pdfSection.length > 5, `Q${idx + 1} missing pdfSection`);
    assert(Array.isArray(q.signals) && q.signals.length >= 2, `Q${idx + 1} missing signals`);
    assert.strictEqual(q.options.length, 4, `Q${idx + 1} must have 4 options`);
    seenCorrectIndexes.add(q.correctIndex);
    verdictTypes.add(q.verdictType);

    const lengths = q.options.map((opt) => {
      assert(!/\b(siempre|nunca)\b/i.test(opt), `Q${idx + 1} uses siempre/nunca in "${opt}"`);
      return opt.length;
    });
    const maxLen = Math.max(...lengths);
    const correctLen = lengths[q.correctIndex];
    assert(
      correctLen < maxLen,
      `Q${idx + 1} correct option (${correctLen} chars) must NOT be the longest (${maxLen} chars)`
    );

    if (idx >= 5) {
      assert(q.media, `Q${idx + 1} must include media simulation`);
      assert.strictEqual(
        q.media.simulationLabel,
        'Simulación educativa',
        `Q${idx + 1} must include "Simulación educativa" label`
      );
      if (q.media.kind === 'voice_call') {
        voiceCallCount += 1;
        assert(q.media.callerId, `Q${idx + 1} voice_call missing callerId`);
        assert(q.media.audioSrc && q.media.audioSrc.endsWith('.mp3'), `Q${idx + 1} missing audioSrc`);
      }
    }
  });

  assert.strictEqual(seenCorrectIndexes.size, 4, 'All 4 option slots (0..3) must be used');
  assert(verdictTypes.has('fraud') && verdictTypes.has('legit'), 'Scenarios must mix fraud & legit');
  assert.strictEqual(voiceCallCount, 3, 'Expected 3 voice_call questions');
  console.log('✓ Questions pass anti-bias, PDF grounding, mixed fraud/legit, and voice-call checks');
}

async function runTests() {
  runStaticQualityChecks();

  const { server, closeAll } = createApp({ countdownMs: 40 });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  const sockets = [];
  try {
    // 1. Verify HTTP endpoints, characters.js & neural audio assets
    const httpChecks = [
      '/',
      '/host',
      '/sala/DEEP26',
      '/api/health',
      '/api/network-info',
      `/api/qr?url=${encodeURIComponent(`${baseUrl}/sala/DEEP26`)}`,
      '/characters.js',
      '/media-renderer.js'
    ];
    for (const route of httpChecks) {
      const resp = await fetch(`${baseUrl}${route}`);
      assert.strictEqual(resp.status, 200, `Expected 200 on ${route}, got ${resp.status}`);
      if (route.startsWith('/api/qr')) {
        const json = await resp.json();
        assert(json.dataUrl.startsWith('data:image/png;base64,'), 'QR dataUrl invalid');
      }
    }

    for (const audioPath of ['/assets/audio/call-1.mp3', '/assets/audio/call-2.mp3', '/assets/audio/call-3.mp3']) {
      const resp = await fetch(`${baseUrl}${audioPath}`);
      assert.strictEqual(resp.status, 200, `Expected 200 on ${audioPath}`);
      const buf = Buffer.from(await resp.arrayBuffer());
      assert(buf.length > 15000, `Audio ${audioPath} too small (${buf.length} bytes)`);
    }
    console.log('✓ HTTP routes, QR, character module & 3 neural MP3 files verified (200 OK)');

    // 2. Host connects and initializes room
    const host = await connectClient(baseUrl);
    sockets.push(host);
    const hostStatePromise = onceEvent(host, 'host:state');
    host.emit('host:init', {});
    const hostState = await hostStatePromise;
    assert.strictEqual(hostState.phase, 'LOBBY');
    assert.strictEqual(hostState.totalQuestions, 10);
    const roomCode = hostState.roomCode;
    console.log(`✓ Host initialized room ${roomCode}`);

    // 3. Join 4 players using customized geometric avatar objects + legacy ID fallback
    const customAnaAvatar = {
      shape: 'triangle',
      color: 'magenta',
      eyes: 'star',
      hair: 'spiky',
      mouth: 'grin',
      sparkle: 'starburst'
    };
    const customLuisAvatar = {
      shape: 'diamond',
      color: 'cyan',
      eyes: 'cyber',
      hair: 'mohawk',
      mouth: 'cat',
      sparkle: 'lightning'
    };
    const customSofiaAvatar = {
      shape: 'square',
      color: 'amber',
      eyes: 'happy',
      hair: 'bun',
      mouth: 'smile',
      sparkle: 'halo'
    };

    const specs = [
      { name: 'Ana', avatar: customAnaAvatar, useCode: false, correctUntil: 10 },
      { name: 'Luis', avatar: customLuisAvatar, useCode: true, correctUntil: 8 },
      { name: 'Sofía', avatar: customSofiaAvatar, useCode: false, correctUntil: 6 },
      { name: 'Carlos', avatar: 'agent-4', useCode: true, correctUntil: 3 }
    ];

    const players = [];
    for (const spec of specs) {
      const sock = await connectClient(baseUrl);
      sockets.push(sock);
      const joinedPromise = onceEvent(sock, 'player:joined');
      const hostLobbyPromise = onceEvent(host, 'room:players');
      sock.emit('player:join', {
        roomCode: spec.useCode ? roomCode : '',
        name: spec.name,
        avatar: spec.avatar
      });
      const [joined, hostLobby] = await Promise.all([joinedPromise, hostLobbyPromise]);
      assert.strictEqual(joined.roomCode, roomCode);
      assert.strictEqual(typeof joined.avatar, 'object', 'Sanitized avatar must be an object');
      assert(joined.avatar.shape && joined.avatar.sparkle, 'Avatar object missing geometric keys');
      if (typeof spec.avatar === 'object') {
        assert.deepStrictEqual(joined.avatar, spec.avatar);
      }
      const listed = hostLobby.players.find((p) => p.id === joined.playerId);
      assert(listed, 'Host room:players missing joined player');
      assert.deepStrictEqual(listed.avatar, joined.avatar, 'Host room:players avatar mismatch');
      players.push({ ...spec, avatar: joined.avatar, sock, playerId: joined.playerId });
    }
    console.log('✓ 4 participants joined with customized geometric avatars + legacy sanitization');

    // 4. Duplicate name check
    const dupSock = await connectClient(baseUrl);
    sockets.push(dupSock);
    const dupErrPromise = onceEvent(dupSock, 'player:error');
    dupSock.emit('player:join', { roomCode, name: 'ana', avatar: 'agent-5' });
    const dupErr = await dupErrPromise;
    assert(dupErr.message.includes('uso'), 'Expected duplicate name rejection');
    dupSock.disconnect();
    console.log('✓ Duplicate player name properly rejected');

    // 5. Reconnect check using playerId
    players[0].sock.disconnect();
    const reconnectedSock = await connectClient(baseUrl);
    sockets.push(reconnectedSock);
    const rejoinedPromise = onceEvent(reconnectedSock, 'player:joined');
    reconnectedSock.emit('player:join', {
      roomCode,
      name: 'Ana',
      avatar: players[0].avatar,
      playerId: players[0].playerId
    });
    const rejoined = await rejoinedPromise;
    assert.strictEqual(rejoined.playerId, players[0].playerId);
    assert.deepStrictEqual(rejoined.avatar, players[0].avatar);
    players[0].sock = reconnectedSock;
    console.log('✓ Session reconnection preserved playerId');

    // 6. Start game & play all 10 questions
    const q0Promises = [onceEvent(host, 'game:question'), ...players.map((p) => onceEvent(p.sock, 'game:question'))];
    host.emit('host:start-game');

    for (let qi = 0; qi < QUESTIONS.length; qi += 1) {
      const qEvents = qi === 0
        ? await Promise.all(q0Promises)
        : await Promise.all([onceEvent(host, 'game:question'), ...players.map((p) => onceEvent(p.sock, 'game:question'))]);

      const playerQuestionPayload = qEvents[1];
      const expectedDuration = qi < 5 ? 30 : 40;
      assert.strictEqual(QUESTIONS[qi].durationSec, expectedDuration, `Q${qi + 1} durationSec must be ${expectedDuration}`);
      assert.strictEqual(playerQuestionPayload.durationSec, expectedDuration, `Emitted Q${qi + 1} durationSec must be ${expectedDuration}`);
      assert.strictEqual(playerQuestionPayload.questionIndex, qi);
      assert.strictEqual(playerQuestionPayload.correctIndex, undefined, 'correctIndex must not leak!');
      assert.strictEqual(playerQuestionPayload.signals, undefined, 'signals must not leak before answering!');
      assert.strictEqual(playerQuestionPayload.verdictType, undefined, 'verdictType must not leak!');

      const resultsPromises = [
        onceEvent(host, 'game:results'),
        ...players.map((p) => onceEvent(p.sock, 'game:player-result'))
      ];

      for (let pi = 0; pi < players.length; pi += 1) {
        const p = players[pi];
        const q = QUESTIONS[qi];
        const pickCorrect = qi < p.correctUntil;
        const chosen = pickCorrect ? q.correctIndex : (q.correctIndex + 1) % 4;
        p.sock.emit('player:answer', { questionIndex: qi, optionIndex: chosen });
        if (pi < players.length - 1) {
          await new Promise((r) => setTimeout(r, qi === 0 ? 45 : 10));
        }
      }

      const [hostRes, ...playerResList] = await Promise.all(resultsPromises);
      assert.strictEqual(hostRes.questionIndex, qi);
      assert.strictEqual(hostRes.answeredCount, 4);
      assert(hostRes.pdfSection, 'Host results missing pdfSection');
      assert(Array.isArray(hostRes.signals) && hostRes.signals.length >= 2, 'Host results missing signals');
      assert.strictEqual(playerResList[0].status, 'correct');
      assert(playerResList[0].pdfSection, 'Player result missing pdfSection');
      assert(Array.isArray(playerResList[0].signals) && playerResList[0].signals.length >= 2, 'Player result missing signals');

      if (qi === 0) {
        assert(playerResList[0].pointsEarned >= 500 && playerResList[0].pointsEarned <= 1000, 'Q1 base points out of bounds');
        assert(
          playerResList[0].pointsEarned > playerResList[1].pointsEarned,
          `Faster player Ana (${playerResList[0].pointsEarned}) must outscore slower Luis (${playerResList[1].pointsEarned})`
        );
      }

      if (qi < QUESTIONS.length - 1) {
        host.emit('host:next-question');
      }
    }
    console.log('✓ All 10 questions played, signals & PDF sections delivered after answering');

    // 7. Advance to Final Top-3 Podium
    const podiumPromises = [
      onceEvent(host, 'game:podium'),
      ...players.map((p) => onceEvent(p.sock, 'game:podium'))
    ];
    host.emit('host:next-question');
    const [hostPodium, anaPodium] = await Promise.all(podiumPromises);

    assert.strictEqual(hostPodium.top3.length, 3, 'Top 3 podium must contain 3 winners');
    assert.strictEqual(hostPodium.standings.length, 4, 'Standings must list all 4 players');
    assert.strictEqual(hostPodium.top3[0].name, 'Ana');
    assert.strictEqual(hostPodium.top3[1].name, 'Luis');
    assert.strictEqual(hostPodium.top3[2].name, 'Sofía');
    assert(hostPodium.top3[0].score > hostPodium.top3[1].score);
    assert(hostPodium.top3[1].score > hostPodium.top3[2].score);
    assert.deepStrictEqual(hostPodium.top3[0].avatar, players[0].avatar);
    assert.deepStrictEqual(hostPodium.top3[1].avatar, players[1].avatar);
    assert.strictEqual(anaPodium.me.rank, 1);
    console.log(
      `✓ Top-3 Podium verified: 1° ${hostPodium.top3[0].name} (${hostPodium.top3[0].score}), ` +
        `2° ${hostPodium.top3[1].name} (${hostPodium.top3[1].score}), ` +
        `3° ${hostPodium.top3[2].name} (${hostPodium.top3[2].score})`
    );

    // 8. Reset game back to LOBBY
    const resetPromises = [
      onceEvent(host, 'host:state'),
      ...players.map((p) => onceEvent(p.sock, 'game:reset'))
    ];
    host.emit('host:reset-game');
    const [resetHostState, anaReset] = await Promise.all(resetPromises);
    assert.strictEqual(resetHostState.phase, 'LOBBY');
    assert.strictEqual(resetHostState.playerCount, 4);
    assert(resetHostState.players.every((p) => p.score === 0), 'Scores should reset to 0');
    assert.strictEqual(anaReset.playerCount, 4);
    console.log('✓ Reset game returned all 4 participants cleanly to LOBBY');

    console.log('\nALL END-TO-END TESTS PASSED!');
  } finally {
    sockets.forEach((s) => {
      try {
        s.disconnect();
      } catch (_e) {
        // ignore
      }
    });
    await closeAll();
  }
}

runTests().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});
