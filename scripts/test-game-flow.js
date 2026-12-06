'use strict';

const assert = require('assert');
const { io } = require('socket.io-client');
const { createApp } = require('../server');
const { QUESTIONS } = require('../questions');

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

async function runTests() {
  const { server, closeAll } = createApp({ countdownMs: 40 });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  const sockets = [];
  try {
    // 1. Verify HTTP endpoints
    const httpChecks = [
      '/',
      '/host',
      '/sala/DEEP26',
      '/api/health',
      '/api/network-info',
      `/api/qr?url=${encodeURIComponent(`${baseUrl}/sala/DEEP26`)}`
    ];
    for (const route of httpChecks) {
      const resp = await fetch(`${baseUrl}${route}`);
      assert.strictEqual(resp.status, 200, `Expected 200 on ${route}, got ${resp.status}`);
      if (route.startsWith('/api/qr')) {
        const json = await resp.json();
        assert(json.dataUrl.startsWith('data:image/png;base64,'), 'QR dataUrl invalid');
      }
    }
    console.log('✓ HTTP routes & QR endpoint verified (200 OK)');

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

    // 3. Join 4 players (2 via empty roomCode auto-binding, 2 via explicit roomCode)
    const specs = [
      { name: 'Ana', avatar: '🕵️', useCode: false, correctUntil: 10 },
      { name: 'Luis', avatar: '🛡️', useCode: true, correctUntil: 8 },
      { name: 'Sofía', avatar: '🦊', useCode: false, correctUntil: 6 },
      { name: 'Carlos', avatar: '🤖', useCode: true, correctUntil: 3 }
    ];

    const players = [];
    for (const spec of specs) {
      const sock = await connectClient(baseUrl);
      sockets.push(sock);
      const joinedPromise = onceEvent(sock, 'player:joined');
      sock.emit('player:join', {
        roomCode: spec.useCode ? roomCode : '',
        name: spec.name,
        avatar: spec.avatar
      });
      const joined = await joinedPromise;
      assert.strictEqual(joined.roomCode, roomCode);
      players.push({ ...spec, sock, playerId: joined.playerId });
    }
    console.log('✓ 4 participants joined directly via link/room binding');

    // 4. Duplicate name check
    const dupSock = await connectClient(baseUrl);
    sockets.push(dupSock);
    const dupErrPromise = onceEvent(dupSock, 'player:error');
    dupSock.emit('player:join', { roomCode, name: 'ana', avatar: '⚡' });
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
      avatar: '🕵️',
      playerId: players[0].playerId
    });
    const rejoined = await rejoinedPromise;
    assert.strictEqual(rejoined.playerId, players[0].playerId);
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
      assert.strictEqual(playerQuestionPayload.correctIndex, undefined, 'correctIndex must not leak to players!');

      const resultsPromises = [
        onceEvent(host, 'game:results'),
        ...players.map((p) => onceEvent(p.sock, 'game:player-result'))
      ];

      // Submit answers staggered so Ana finishes strictly faster than Luis on Q1 for speed-bonus verification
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
      assert.strictEqual(playerResList[0].status, 'correct');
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
    console.log('✓ All 10 questions played & scored cleanly');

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
  console.error('❌ Test failed:', err);
  process.exit(1);
});
