import assert from 'node:assert/strict';
import WebSocket from 'ws';
import { createGameServer } from '../server.mjs';

function connectClient(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    const queue = [];
    const waiters = [];
    ws.on('message', (buf) => {
      const msg = JSON.parse(buf.toString('utf8'));
      if (waiters.length > 0) {
        const w = waiters.shift();
        w(msg);
      } else {
        queue.push(msg);
      }
    });
    ws.nextMsg = (pred = () => true, timeoutMs = 4000) =>
      new Promise((res, rej) => {
        const timer = setTimeout(() => rej(new Error('Timeout waiting for WS message')), timeoutMs);
        const check = (m) => {
          if (pred(m)) {
            clearTimeout(timer);
            res(m);
          } else {
            waiters.push(check);
          }
        };
        while (queue.length > 0) {
          const item = queue.shift();
          if (pred(item)) {
            clearTimeout(timer);
            res(item);
            return;
          }
        }
        waiters.push(check);
      });
    ws.sendJson = (obj) => ws.send(JSON.stringify(obj));
    ws.on('open', () => resolve(ws));
    ws.on('error', reject);
  });
}

async function run() {
  const { server } = createGameServer({ port: 0, host: '127.0.0.1' });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  const wsUrl = `ws://127.0.0.1:${port}/ws`;

  const c1 = await connectClient(wsUrl);
  const c2 = await connectClient(wsUrl);

  // 1. P1 creates room (moon)
  c1.sendJson({ type: 'create_room', name: 'Alice', trait: 'moon' });
  const s1Create = await c1.nextMsg((m) => m.type === 'room_state');
  assert.equal(s1Create.yourPid, 'p1');
  const code = s1Create.room.code;
  assert.equal(code.length, 4);

  // 2. P2 joins room (judgement)
  c2.sendJson({ type: 'join_room', code, name: 'Bob', trait: 'judgement' });
  const s2Join = await c2.nextMsg((m) => m.type === 'room_state');
  const s1Join = await c1.nextMsg((m) => m.type === 'room_state');
  assert.equal(s2Join.yourPid, 'p2');
  assert.equal(s1Join.room.seats.p2.name, 'Bob');

  // 3. P2 toggles ready -> P1 starts match
  c2.sendJson({ type: 'update_setup', ready: true });
  await c2.nextMsg((m) => m.type === 'room_state' && m.room.seats.p2.ready);
  await c1.nextMsg((m) => m.type === 'room_state' && m.room.seats.p2.ready);

  c1.sendJson({ type: 'start_remote_match' });
  const m1Start = await c1.nextMsg((m) => m.type === 'room_state' && m.match);
  const m2Start = await c2.nextMsg((m) => m.type === 'room_state' && m.match);
  assert.equal(m1Start.match.phase, 'declare_judgement'); // Bob is Judgement!
  assert.equal(m1Start.match.players.p2.hand.length, 10); // Open hand visible to Alice!
  assert.equal(m2Start.match.players.p1.hand.length, 10); // Open hand visible to Bob!

  // Verify initial 60-card deckList is publicly inspectable, while remaining undrawn deck cards are STRICTLY null/hidden!
  const p2DeckTotal = Object.values(m1Start.match.players.p2.deckList).reduce((a, b) => a + b, 0);
  assert.equal(p2DeckTotal, 60);
  assert.equal(m1Start.match.players.p2.deck.length, 50);
  assert.equal(m1Start.match.players.p2.deck.every((x) => x === null), true);

  // 4. Bob declares next round judgement secretly
  c2.sendJson({ type: 'declare_judgement', slotIndex: 2, theme: 'forbid_heal' });
  const m1Decl = await c1.nextMsg((m) => m.type === 'room_state' && m.match.phase === 'placement');
  const m2Decl = await c2.nextMsg((m) => m.type === 'room_state' && m.match.phase === 'placement');
  assert.equal(m1Decl.match.players.p2.judgement.nextTheme, null); // Secret theme NOT leaked to Alice!
  assert.equal(m2Decl.match.players.p2.judgement.nextTheme, 'forbid_heal'); // Visible to Bob himself!

  // 5. Alice locks in 5 slots first -> verify Bob CANNOT see Alice's 5 cards OR deduce them from Alice's remaining hand!
  const aliceOriginalHandUids = m1Decl.match.players.p1.hand.map((c) => c.uid);
  const aliceSlots = m1Decl.match.players.p1.hand.slice(0, 5).map((c) => ({ cardUid: c.uid, shieldElement: 'fire' }));
  c1.sendJson({ type: 'submit_placement', slots: aliceSlots });
  const m2AfterP1Lock = await c2.nextMsg((m) => m.type === 'room_state' && m.match.lockedStatus.p1 === true);
  assert.equal(m2AfterP1Lock.match.placements.p1, null); // Strictly hidden before simultaneous reveal!
  assert.equal(m2AfterP1Lock.match.players.p1.hand.length, 10); // Opponent MUST still see all 10 open cards (no remaining-5 leak!)
  assert.deepEqual(
    m2AfterP1Lock.match.players.p1.hand.map((c) => c.uid),
    aliceOriginalHandUids
  );

  // 6. Bob locks in 5 slots -> Simultaneous Reveal!
  const bobSlots = m2Decl.match.players.p2.hand.slice(0, 5).map((c) => ({ cardUid: c.uid, shieldElement: 'dark' }));
  c2.sendJson({ type: 'submit_placement', slots: bobSlots });
  const m1Rev = await c1.nextMsg((m) => m.type === 'room_state' && m.match.phase === 'resolving');
  const m2Rev = await c2.nextMsg((m) => m.type === 'room_state' && m.match.phase === 'resolving');
  assert.equal(m1Rev.match.placements.p2.length, 5);
  assert.equal(m2Rev.match.placements.p1.length, 5);

  // 7. Step resolve Slot 1 & Resolve All -> both clients match identically
  c1.sendJson({ type: 'step_resolve' });
  const m1Step = await c1.nextMsg((m) => m.type === 'room_state' && m.match.slotReports.length === 1);
  const m2Step = await c2.nextMsg((m) => m.type === 'room_state' && m.match.slotReports.length === 1);
  assert.equal(m1Step.match.players.p1.hp, m2Step.match.players.p1.hp);
  assert.equal(m1Step.match.players.p2.hp, m2Step.match.players.p2.hp);

  c2.sendJson({ type: 'resolve_all' });
  const m1End = await c1.nextMsg((m) => m.type === 'room_state' && (m.match.phase === 'round_end' || m.match.phase === 'finished'));
  const m2End = await c2.nextMsg((m) => m.type === 'room_state' && (m.match.phase === 'round_end' || m.match.phase === 'finished'));
  assert.equal(m1End.match.slotReports.length, 5);
  assert.equal(m2End.match.slotReports.length, 5);

  // 8. Two-player next_round confirmation & ping/pong
  c1.sendJson({ type: 'ping' });
  const pong = await c1.nextMsg((m) => m.type === 'pong');
  assert.equal(pong.type, 'pong');

  if (m1End.match.phase === 'round_end') {
    c1.sendJson({ type: 'next_round' });
    const waitReady = await c2.nextMsg((m) => m.type === 'room_state' && m.match.nextRoundReady.p1 === true);
    assert.equal(waitReady.match.round, 1); // still round 1 until p2 confirms!
    c2.sendJson({ type: 'next_round' });
    const r2 = await c1.nextMsg((m) => m.type === 'room_state' && m.match.round === 2);
    assert.equal(r2.match.history.length, 1); // Round 1 history preserved!
  }

  // 9. Reconnect test: Bob closes WS and reconnects with saved token
  const bobToken = s2Join.token;
  c2.close();
  await c1.nextMsg((m) => m.type === 'room_state' && m.room.seats.p2.connected === false);
  const c2Re = await connectClient(wsUrl);
  c2Re.sendJson({ type: 'join_room', code, token: bobToken });
  const m2Re = await c2Re.nextMsg((m) => m.type === 'room_state');
  assert.equal(m2Re.yourPid, 'p2');
  assert.ok(m2Re.match.round >= 1);

  c1.close();
  c2Re.close();
  server.close();
  console.log('PASS: All authoritative WebSocket multiplayer tests (create/join/secrecy/reveal/resolve/reconnect)!');
  process.exit(0);
}

run().catch((err) => {
  console.error('FAIL:', err);
  process.exit(1);
});
