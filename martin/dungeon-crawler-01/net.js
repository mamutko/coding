// =====================================================================================
//  The Rift's network (multiplayer.md §4; README, The Rift: Playing together). Browsers in the same realm find each
//  other through Supabase Realtime (presence: who is in the realm; broadcast: the WebRTC handshake) and then talk
//  directly over WebRTC data channels: "ev" (reliable, ordered: hello, snapshot, bye) and "st" (unreliable,
//  unordered: each hero's state 15 times a second, monster states, pings). A silent peer is lost and redialled, not dropped.
//  Loaded before the game's main script; nothing here runs until a hero comes to the portal.
// =====================================================================================
const NET_CFG = {
  url: 'https://qifgxysuhskscrjjwzfm.supabase.co', key: 'sb_publishable_dJ7DGbkXPYOiD4YipTXEog_vx_FhOot',   // the repo's shared project (public key)
  lib: 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/dist/umd/supabase.min.js',
  ice: [{ urls: 'stun:stun.l.google.com:19302' }],
  max: 6,            // players in one realm
  syncWait: 1500,    // ms to wait for the presence list after subscribing
  raceWait: 700,     // ms after showing ourselves, to spot someone who founded the same realm at the same moment
  connectWait: 10000,// ms to reach the realm's elder and get its snapshot
  rate: 66,          // ms between state messages (about 15 a second; also the heartbeat)
  drop: 3000,        // ms of silence after which a peer counts as lost: we try to reconnect, the game goes on
  lostMax: 30000,    // ms a lost peer is waited for (its hero faded, its monsters still) before it counts as gone
  gone: 10000,       // … or this long, once it is no longer in the realm's presence list (closed its tab)
  redial: 3000,      // ms between reconnection attempts (the younger of the two dials, as at the start)
  ping: 2000,        // ms between clock pings
  delay: 100,        // ms other heroes are drawn in the past (interpolated between their states)
  away: 60000,       // ms a hidden tab stays in the Rift (its hero away) before it leaves
  chunk: 16000,      // characters per snapshot piece
};
const NET = { loot: new Map(), mons: new Map(), monN: 0, sb: null, libP: null, ch: null, topic: null, me: null, since: 0, peers: new Map(), on: false, timer: null, snapIn: null,
  tracked: null, dots: [], gone: new Set(), taken: new Set(), droppedAt: new Map() };
const netNow = () => performance.now();

function netLib() {   // load supabase-js once; resolves to the client, or null if it cannot be loaded
  if (NET.libP) return NET.libP;
  NET.libP = new Promise(res => {
    if (window.supabase) return res(window.supabase);
    const s = document.createElement('script'); s.src = NET_CFG.lib; s.onload = () => res(window.supabase || null); s.onerror = () => res(null);
    document.head.appendChild(s); setTimeout(() => res(window.supabase || null), 8000);
  }).then(lib => { if (lib && !NET.sb) try { NET.sb = lib.createClient(NET_CFG.url, NET_CFG.key); } catch (e) { NET.sb = null; } return NET.sb; });
  return NET.libP;
}
const presenceList = () => NET.ch ? Object.values(NET.ch.presenceState()).map(a => a[0]).filter(Boolean) : [];

// Open the realm's channel (without showing ourselves) and read who is there: resolves to the list of players
// ({ peer, name, lvl, look, depth, since }) or null when there is no connection. The channel stays open for netJoin.
async function netPeek(realmId) {
  const sb = await netLib(); if (!sb) return null;
  const topic = 'rift:' + realmId;
  if (NET.ch && NET.topic === topic) return presenceList();
  await netClose();
  if (!NET.me) NET.me = Math.random().toString(36).slice(2, 10);
  NET.topic = topic;
  const ch = NET.ch = sb.channel(topic, { config: { presence: { key: NET.me }, broadcast: { self: false } } });
  ch.on('broadcast', { event: 'sig' }, ({ payload: p }) => { if (p && p.to === NET.me) netSignal(p); });
  ch.on('presence', { event: 'sync' }, () => { NET.synced = true; });
  NET.synced = false;
  const ok = await new Promise(res => { ch.subscribe(st => { if (st === 'SUBSCRIBED') { res(true); if (NET.tracked && NET.ch === ch) ch.track(NET.tracked).catch(() => {}); } else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') res(false); }); setTimeout(() => res(false), 6000); });
  if (!ok) { await netClose(); return null; }
  // the first sync can come before the list has arrived: wait the whole time, or until someone shows up
  const t0 = netNow(); while (netNow() - t0 < NET_CFG.syncWait && !presenceList().some(p => p.peer !== NET.me)) await new Promise(r => setTimeout(r, 50));
  return presenceList().filter(p => p.peer !== NET.me);
}
async function netClose() {   // leave the channel and every connection
  for (const p of NET.peers.values()) netDropPeer(p, true);
  NET.peers.clear(); NET.mons.clear(); NET.loot.clear(); NET.on = false; clearInterval(NET.timer); NET.timer = null; NET.tracked = null; NET.dots = []; NET.gone = new Set(); NET.taken = new Set(); NET.droppedAt = new Map(); NET.dup = 0; NET.tried = null; NET.mid = null;
  if (NET.ch) { const ch = NET.ch; NET.ch = null; NET.topic = null; try { await ch.untrack(); } catch (e) {} try { await NET.sb.removeChannel(ch); } catch (e) {} }
}

// Join the realm: show ourselves in its presence; with nobody older there we found it (resolves { role: 'founder' }),
// else connect to everyone older than us and get the snapshot from the elder ({ role: 'joiner', snap }). Null: no
// connection (play alone).
async function netJoin(realmId, me) {
  const others0 = await netPeek(realmId); if (others0 == null) return null;
  NET.since = Date.now();
  const tr = Object.assign({ peer: NET.me, since: NET.since }, me);
  try { await NET.ch.track(tr); } catch (e) { await netClose(); return null; }
  NET.tracked = tr;   // (shown again whenever the channel comes back after a break: see netPeek)
  await new Promise(r => setTimeout(r, NET_CFG.raceWait));
  const older = presenceList().filter(p => p.peer !== NET.me && (p.since < NET.since || p.since === NET.since && p.peer < NET.me));
  netStart();
  if (!older.length) return { role: 'founder' };
  if (older.length >= NET_CFG.max) { await netClose(); return { role: 'full' }; }
  // connect to every older player (younger ones connect to us), then ask the eldest for the snapshot
  for (const p of older) netConnect(p, true);
  const elder = older.slice().sort((a, b) => a.since - b.since || (a.peer < b.peer ? -1 : 1))[0];
  const snap = await new Promise(res => {
    NET.snapIn = { from: elder.peer, parts: [], res };
    const ask = setInterval(() => { const ep = NET.peers.get(elder.peer); if (ep && ep.ev && ep.ev.readyState === 'open') { clearInterval(ask); netSend(ep, { t: 'snapReq' }); } }, 100);
    setTimeout(() => { clearInterval(ask); res(null); }, NET_CFG.connectWait);
  });
  NET.snapIn = null;
  if (!snap) { await netClose(); return { role: 'unreachable', name: elder.name }; }
  return { role: 'joiner', snap };
}
const netLeave = () => { for (const p of NET.peers.values()) netSend(p, { t: 'bye' }); return netClose(); };

// ---- WebRTC: one connection per pair. The younger player makes the offer; the handshake goes over the channel.
function netPeer(info) {
  let p = NET.peers.get(info.peer);
  if (!p) { p = { id: info.peer, info, pc: null, ev: null, st: null, last: netNow(), off: 0, rtt: 0, hero: null, pend: [], gen: 0,
    n: { rx: 0, tx: 0, rxB: 0, txB: 0, fail: 0, late: 0, lost: 0, back: 0, redial: 0 }, rate: null, lastSt: 0, lost: 0 }; NET.peers.set(info.peer, p); }
  return p;
}
// A connection, new or again (gen: which attempt; the handshake's messages carry it, so a late one for an
// earlier attempt is ignored). Reconnecting keeps everything else about the peer: its hero, its monsters, its loot.
function netConnect(info, offer, gen) {
  const p = netPeer(info);
  if (p.pc) { const old = p.pc; old.onicecandidate = old.onconnectionstatechange = old.ondatachannel = null; try { old.close(); } catch (e) {} }
  p.gen = gen || p.gen + 1; p.ev = p.st = p.fx = null; p.helloSent = false; p.pend = p.pend.filter(c => c.g === p.gen);
  const pc = p.pc = new RTCPeerConnection({ iceServers: NET_CFG.ice }), g = p.gen;
  pc.onicecandidate = e => { if (e.candidate) netSig(p.id, 'ice', e.candidate.toJSON(), g); };
  pc.onconnectionstatechange = () => { if (p.pc === pc && pc.connectionState === 'failed' && !p.hero) netDropPeer(p); };   // (in the game: lost, redialled; see netTick)
  const wire = (dc) => { dc.onmessage = e => netMsg(p, e.data);
    if (dc.label === 'ev') { p.ev = dc; dc.onopen = () => netHello(p); if (dc.readyState === 'open') netHello(p); } else if (dc.label === 'fx') p.fx = dc; else p.st = dc; };
  if (offer) {   // ev: reliable, ordered; st: states, lossy; fx: what is only seen (FX_MSG), lossy
    wire(pc.createDataChannel('ev')); wire(pc.createDataChannel('st', { ordered: false, maxRetransmits: 0 })); wire(pc.createDataChannel('fx', { ordered: false, maxRetransmits: 0 }));
    pc.createOffer().then(o => pc.setLocalDescription(o)).then(() => netSig(p.id, 'offer', pc.localDescription.toJSON(), g)).catch(() => { if (!p.hero) netDropPeer(p); });
  } else pc.ondatachannel = e => { if (p.pc === pc) wire(e.channel); };
  return p;
}
const netSig = (to, k, d, g) => { if (NET.ch) NET.ch.send({ type: 'broadcast', event: 'sig', payload: { to, from: NET.me, k, d, g } }); };
// Is p younger than us (in the realm later)? The younger one dials.
const netYounger = p => { const s = p.info && p.info.since; return s != null && (s > NET.since || s === NET.since && p.id > NET.me); };
function netRedial(p) { p.redialAt = netNow(); p.n.redial++; netConnect(p.info, true); }
async function netSignal(m) {   // a handshake message for us
  if (!NET.on) return;
  let p = NET.peers.get(m.from);
  try {
    const g = m.g || 1;
    if (m.k === 'offer') {
      if (NET.peers.size >= NET_CFG.max - 1 && !p) return;
      if (p && p.pc && g < p.gen) return;   // an old attempt's
      const info = p && p.info && p.info.since != null ? p.info : presenceList().find(q => q.peer === m.from) || { peer: m.from, name: 'Someone' };
      p = netConnect(info, false, g); const pc = p.pc;
      await pc.setRemoteDescription(m.d); const a = await pc.createAnswer(); await pc.setLocalDescription(a);
      netSig(m.from, 'answer', pc.localDescription.toJSON(), g);
      for (const c of p.pend.splice(0)) if (c.g === g) await pc.addIceCandidate(c.d);
    } else if (m.k === 'answer' && p && p.pc && g === p.gen) { const pc = p.pc; await pc.setRemoteDescription(m.d); for (const c of p.pend.splice(0)) if (c.g === g) await pc.addIceCandidate(c.d); }
    else if (m.k === 'ice' && p && p.pc && g === p.gen && p.pc.remoteDescription) await p.pc.addIceCandidate(m.d);
    else if (m.k === 'ice' && (!p || g >= p.gen)) netPeer(p ? p.info : { peer: m.from }).pend.push({ g, d: m.d });
  } catch (e) { console.warn('[net] signal', m.k, e); }
}
// Which channel: states and pings on st, the seen-only events on fx (a lost one is just not seen; nothing waits
// behind it), everything that changes the game on ev
const ST_MSG = new Set(['st', 'ms', 'ping', 'pong']), FX_MSG = new Set(['hx', 'hd', 'sw', 'arw', 'ma', 'bolt']);
function netSend(p, m) {
  const dc = ST_MSG.has(m.t) ? p.st : FX_MSG.has(m.t) ? p.fx || p.ev : p.ev;
  if (dc && dc.readyState === 'open') try { const d = JSON.stringify(m); dc.send(d); p.n.tx++; p.n.txB += d.length; return; } catch (e) {}
  if (p.n) p.n.fail++;   // (not open: lost, or still connecting)
}
// A seen-only event, to each player whose hero is within FX_NEAR tiles of it (of any point from x0,y0 to x1,y1:
// a projectile's flight); a player whose hero we have not placed yet gets it anyway
const FX_NEAR = 20;
function netFx(msg, x0, y0, x1 = x0, y1 = y0, skip = null) {
  if (!netOn()) return;
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
  for (const p of NET.peers.values()) {
    if (p.id === skip) continue;
    const e = p.hero;
    if (e) { const k = L > 0 ? Math.max(0, Math.min(1, ((e.x - x0) * dx + (e.y - y0) * dy) / L)) : 0;
      if (Math.hypot(e.x - x0 - dx * k, e.y - y0 - dy * k) > FX_NEAR) continue; }
    netSend(p, msg);
  }
}
function netDropPeer(p, quiet) {
  if (NET.peers.get(p.id) === p) NET.peers.delete(p.id);
  if (!quiet && p.hero) NET.droppedAt.set(p.id, netNow());   // (for a merge if we meet again: see groupSize)
  try { p.pc && p.pc.close(); } catch (e) {}
  if (p.hero && G && G.heroes) { const i = G.heroes.indexOf(p.hero); if (i >= 0) G.heroes.splice(i, 1);
    if (!quiet && G.rift) log(p.hero.name + ' has left the Rift.', '#b49ae6'); }
  p.hero = null;
  // its loot passes to the eldest player left (everyone works out the same one)
  if (G && G.rift) { const el = netElder(); for (const x of NET.loot.values()) if (x.owner === p.id) x.owner = el === NET.me ? undefined : el; }
  // its monsters never fade: the eldest player left decides for everyone who runs them (handover, netShare). Until
  // the decision comes they stand still (orphans).
  if (!quiet && G && G.rift && G.monsters) {
    const mine = G.monsters.filter(m => m.owner === p.id && !m.dead); for (const m of mine) m.orphan = netNow();
    if (mine.length && netElder() === NET.me) netHandover(netShare(mine, [NET.me, ...NET.peers.keys()]));
  }
}
// Who takes over monsters (multiplayer.md §7): one chasing a hero still here goes to that hero's player (the fight
// goes on); the rest go one by one to whichever of `to` (player ids) runs the fewest live monsters then, so the load
// is spread evenly. A monster is never left without an owner.
function netShare(list, to) {
  const n = new Map(to.map(id => [id, 0]));
  for (const m of G.monsters) if (!m.dead && m.nid && !list.includes(m)) { const o = m.owner || NET.me; if (n.has(o)) n.set(o, n.get(o) + 1); }
  const out = [], rest = [];
  for (const m of list) { const t = m.owner ? m.tg : tgtId(m.tgt);
    if (m.state === 'chase' && t && n.has(t)) { out.push([m.nid, t]); n.set(t, n.get(t) + 1); } else rest.push(m); }
  for (const m of rest) { let best = null; for (const [id, c] of n) if (best === null || c < n.get(best)) best = id;
    out.push([m.nid, best]); n.set(best, n.get(best) + 1); }
  return out;
}
// Keeping the load even (REBAL): every 5 s the eldest player looks at how many live monsters each player in touch
// runs (not away, not lost); while the busiest runs more than the least busy by over max(4, 15 % of the average), a
// few of the busiest's idle monsters (not chasing, not frozen; those farthest from every hero first, so the change
// is out of sight) are handed to the least busy, at most `batch` at a time.
const REBAL = { every: 5000, min: 4, frac: 0.15, batch: 6 };
function netRebalance(now) {
  if (now - (NET.rebT || 0) < REBAL.every || !G.rift || NET.awaySince || netElder() !== NET.me) return; NET.rebT = now;
  const ps = [NET.me, ...[...NET.peers.values()].filter(q => q.hero && !q.lost && !q.hero.away).map(q => q.id)]; if (ps.length < 2) return;
  const n = new Map(ps.map(id => [id, 0])), live = G.monsters.filter(m => !m.dead && m.nid && !m.orphan);
  for (const m of live) { const o = m.owner || NET.me; if (n.has(o)) n.set(o, n.get(o) + 1); }
  const sorted = [...n].sort((a, b) => b[1] - a[1]), [hi, hc] = sorted[0], [lo, lc] = sorted[sorted.length - 1];
  const avg = live.length / ps.length; if (hc - lc <= Math.max(REBAL.min, REBAL.frac * avg)) return;
  const far = m => Math.min(...G.heroes.map(e => Math.hypot(e.x - m.x, e.y - m.y)));
  const pick = live.filter(m => (m.owner || NET.me) === hi && m.state !== 'chase' && !m.frozen).sort((a, b) => far(b) - far(a)).slice(0, Math.min(REBAL.batch, Math.floor((hc - lc) / 2)));
  if (pick.length) { netHandover(pick.map(m => [m.nid, lo])); NET.rebal = (NET.rebal || 0) + pick.length; }
}
// Handing monsters over: [[id, new owner], …], applied here and sent to all
function netHandover(a) { netEach({ t: 'handover', a }); netApplyHandover(a); }
// One of ours that another player runs from now on: a copy, carried on from where it stands until its states come
function toCopy(m, o, d) { m.owner = o; m.ax = d ? d.x : m.x; m.ay = d ? d.y : m.y; m.at = netNow(); m.tx = m.ty = m.tg = null; m.sp = 0; m.path = []; m.windup = 0; }
function netApplyHandover(a) {
  let ours = 0;
  for (const [i, o] of a) {
    const m = NET.mons.get(i); if (!m || m.dead || o == null) continue; m.orphan = null;
    if (o === NET.me) {   // ours now: its AI runs here, from where it stands, after whoever it was after
      const was = m.owner; delete m.owner; m.path = []; m.repath = 0; m.cd = Math.max(m.cd, 0.6); m.windup = 0;
      if (m.state === 'chase') { ours++; if (m.tg) m.tgt = heroById(m.tg); } else if (was) m.wander = 1 + rnd() * 3; }
    else if (!m.owner) toCopy(m, o);   // (one of ours handed away)
    else m.owner = o;
  }
  if (ours && G.rift) log((ours === 1 ? 'A monster that was after you is' : ours + ' monsters that were after you are') + ' yours to fight now.', '#a99c86');
}
// Our tab hidden: a hidden tab cannot run its monsters, so it hands them all over at once (netShare among the
// others: those fighting another hero to that hero's player, the rest spread evenly); our hero is "away" (faded,
// left alone) until we come back; after NET_CFG.away ms it leaves the Rift (netTick).
function netHide(hidden) {
  if (!NET.on || !G || !G.rift) return;
  if (hidden) {
    if (NET.awaySince) return; NET.awaySince = netNow();
    const others = [...NET.peers.keys()]; if (!others.length) return;
    const list = G.monsters.filter(m => !m.owner && m.nid && !m.dead);
    if (list.length) netHandover(netShare(list, others));
  } else NET.awaySince = 0;
}
document.addEventListener('visibilitychange', () => netHide(document.hidden));

// ---- Messages
function netHello(p) {
  if (p.helloSent) return; p.helloSent = true;
  const h = G.hero; netSend(p, { t: 'hello', name: h.name, lvl: h.lvl, look: h.look || 'hero', since: NET.since });
  if (!G.rift) return;
  p.myW = groupSize(p.id);   // our side's weight in this merge, frozen as sent (both sides compare the same two numbers)
  netSend(p, { t: 'sync', w: p.myW, a: G.monsters.filter(m => !m.owner && m.nid && !m.dead).map(monDesc),   // (back together after a break,
    l: [...NET.loot.values()].filter(x => !x.owner && lootHere(x)).map(x => x.nid) });                      //  or meeting again after a split)
  netWorldSend(p, false, true);   // and the world's state: doors, used objects, taken and floor loot
}
// Merging two views of the world (after a break or a split): the side with more players wins a conflict (each side's
// group: its player and those it is connected to, other than the one it merges with); equal groups, the player in
// the Rift first. Both games work out the same answer from the same two numbers.
// (only the players we were already with when we lost touch with that one (NET.droppedAt): merging with several
// players one after the other, one met again a moment ago was not on our side and must not tip the next merge)
const groupSize = except => { const cut = NET.droppedAt.get(except) ?? Infinity;
  return 1 + [...NET.peers.values()].filter(q => q.id !== except && q.hero && !q.lost && (q.metAt ?? 0) < cut).length; };
function theyWin(p, theirW) {
  const mine = p.myW || groupSize(p.id), theirs = theirW || 1;
  return mine !== theirs ? theirs > mine : olderOf(NET.me, p.id) !== NET.me;
}
// This Rift's map (an id the founder makes, handed on in the snapshot): shown in our presence, so that only players
// on the same map find each other again after a split (two who founded the realm at the same moment never merge)
function netMapId(mid) {
  NET.mid = mid || Math.random().toString(36).slice(2, 10);
  if (NET.tracked && NET.ch) { NET.tracked.mid = NET.mid; NET.ch.track(NET.tracked).catch(() => {}); }
}
// The older of two players (in the Rift first): the one who keeps a monster or a piece of loot both believe they run
const olderOf = (a, b) => { const s = id => id === NET.me ? NET.since : (NET.peers.get(id) && NET.peers.get(id).info && NET.peers.get(id).info.since) ?? Infinity;
  return s(a) < s(b) || s(a) === s(b) && a < b ? a : b; };
// Back together (after a break, or meeting again after the network split us): the monsters and loot p runs, as it
// has them. A monster both of us run (each took it over while apart) stays with the older player: the younger
// silently drops it (a copy now, eased from where it stood). One we think a third player runs goes to the older of the
// two claimants. Monsters we know died are told back (`gone`); p's that it no longer has died meanwhile; any we never
// heard of appear.
function netSync(p, a, l, w) {
  p.theirW = w; const them = theyWin(p, w);
  const ids = new Set(a.map(d => d.i)), dead = [];
  for (const m of G.monsters) if (m.owner === p.id && !m.dead && !ids.has(m.nid)) { m.dead = true; m.deathT = 0; m.faded = true; NET.mons.delete(m.nid); }
  for (const d of a) {
    if (NET.gone.has(d.i)) { dead.push(d.i); continue; }
    const m = NET.mons.get(d.i);
    if (!m) { netAddMonster(d, p.id); continue; }
    m.orphan = null;
    if (!m.owner) { if (them) { toCopy(m, p.id, d); m.hp = d.hp; NET.dup = (NET.dup || 0) + 1; } }   // both ran it: the winning side keeps it
    else if (m.owner === p.id || them) {   // (one we think another of our group runs: the winning side's claim stands)
      if (m.owner !== p.id) NET.dup = (NET.dup || 0) + 1; m.owner = p.id; m.ax = d.x; m.ay = d.y; m.at = netNow(); m.hp = d.hp; m.tx = m.ty = m.tg = null; m.sp = 0; }
  }
  for (const i of l || []) { const x = NET.loot.get(i); if (!x) continue;
    if (x.owner !== p.id && them) x.owner = p.id; }
  if (dead.length) netSend(p, { t: 'gone', a: dead });
}
function netGone(a) {   // monsters p runs that we know died while we were apart: gone (no experience, no loot)
  for (const i of a) { NET.gone.add(i); const m = NET.mons.get(i); if (m && !m.dead) { m.dead = true; m.deathT = 0; m.faded = true; m.hp = 0; } NET.mons.delete(i); }
}
function netMsg(p, data) {
  let m; try { m = JSON.parse(data); } catch (e) { return; }
  const now = netNow(); p.last = now; p.n.rx++; p.n.rxB += data.length;
  if (p.lost) { p.lost = 0; p.n.back++; if (p.hero) { p.hero.lost = false; log('In touch with ' + p.hero.name + ' again.', '#b49ae6'); } }
  switch (m.t) {
    case 'hello': {
      p.info = Object.assign(p.info || {}, { name: m.name, lvl: m.lvl, look: m.look, since: m.since }); p.hello = m;   // (its hero appears in netFrame, once we are in the Rift)
      break; }
    case 'st': if (p.lastSt && now - p.lastSt > NET_CFG.rate * 4 + 200) p.n.late++; p.lastSt = now; if (p.hero) remoteState(p, m); break;
    case 'sync': if (G.rift && G.map) netSync(p, m.a, m.l, m.w); break;
    case 'is': netWorldMerge(p, m); break;   // the world's state, to merge (doors, used, taken, floor loot)
    case 'ih': if (G.rift && m.h !== worldHash()) netWorldSend(p, true); break;   // fingerprints differ: exchange
    case 'gone': if (G.rift) netGone(m.a); break;
    case 'ping': netSend(p, { t: 'pong', a: m.a, b: netNow() }); break;
    case 'pong': { const now = netNow(), rtt = now - m.a, off = m.b + rtt / 2 - now;   // their clock = ours + off
      p.rtt = p.rtt ? p.rtt * 0.8 + rtt * 0.2 : rtt; p.rttMin = Math.min(p.rttMin || 1e9, rtt); p.off = p.offN ? p.off * 0.8 + off * 0.2 : off; p.offN = (p.offN || 0) + 1; break; }
    case 'snapReq': { const s = JSON.stringify(riftSnapshot()), n = Math.ceil(s.length / NET_CFG.chunk);
      for (let i = 0; i < n; i++) netSend(p, { t: 'snap', i, n, d: s.slice(i * NET_CFG.chunk, (i + 1) * NET_CFG.chunk) }); break; }
    case 'snap': { const S = NET.snapIn; if (!S || S.from !== p.id) break; S.parts[m.i] = m.d;
      if (S.parts.filter(x => x != null).length === m.n) { try { S.res(JSON.parse(S.parts.join(''))); } catch (e) { S.res(null); } } break; }
    case 'bye': netDropPeer(p); break;
    case 'spawn': for (const d of m.a) { netAddMonster(d, p.id); netDot(NET.mons.get(d.i)); } if (G.map && m.rooms) for (const r of m.rooms) G.map.claims.add(r);
      if (G.map) for (const o of m.objs || []) if (!NET.loot.has(o.nid)) { o.owner = p.id; G.objects.push(o); NET.loot.set(o.nid, o); if (o.block) G.map.block[o.y * G.map.w + o.x] = 1; }
      break;
    case 'ms': netMonStates(p, m); break;
    case 'hit': { const mo = NET.mons.get(m.i); if (mo && !mo.owner) { netTakeHit(mo, m.v, m.c, m.f, p.id); netDot(mo); } break; }
    case 'hx': { const mo = NET.mons.get(m.i); if (mo && !mo.dead) { netSeeHit(mo, m.v, m.c, m.f); netDot(mo); } break; }   // someone else struck it: seen only
    case 'wk': if (G.map) netWoken(m.a); break;   // another player's monster woke ours near it
    case 'ma': { const mo = NET.mons.get(m.i); if (mo && mo.owner && !mo.dead) { mo.lunge = 1; netDot(mo); } break; }   // its owner says it struck
    case 'kn': { const mo = NET.mons.get(m.i); if (mo && !mo.owner && !mo.dead && !mo.parts) mo.kb = { vx: m.vx, vy: m.vy, t: KNOCK_T }; break; }
    case 'sw': { const e = p.hero; if (e) { e.swing = { t: 0, dur: m.du || 0.24, ang: m.a, arc: m.r, back: m.b || 0, reach: m.rc }; e.lunge = 1; sfx('swing', { kind: m.k, x: e.x, y: e.y }); } break; }
    case 'arw': if (G.map) { G.proj.push({ type: 'arrow', x: m.x, y: m.y, vx: m.vx, vy: m.vy, life: m.l, dmg: 0, friendly: true, ghost: true }); if (p.hero) sfx('bow', { x: m.x, y: m.y }); } break;   // seen only
    case 'hd': { const e = p.hero; if (e) { e.hitT = 0.15; floatText(e.x, e.y, '-' + m.v, m.f ? '#ff9a40' : '#ff5a4a', 0.9, 16); } break; }   // their hero was hurt
    case 'died': { NET.gone.add(m.i); const mo = NET.mons.get(m.i); if (mo) { netDot(mo); netRemoteDied(mo, m.xp && m.xp[NET.me] || 0); } break; }
    case 'frz': { const mo = NET.mons.get(m.i); if (!mo || mo.dead) break; freezeMonster(mo, m.dl, m.du);
      if (!mo.owner) for (const q of NET.peers.values()) if (q !== p) netSend(q, m);   // ours: tell the others too
      break; }
    case 'ph': if (G.rift && G.rift.pvp && !G.dead && !NET.awaySince) { damageHero(m.v, { lvl: m.lvl, pvp: m.n }); if (m.c) log((m.n || 'Someone') + ' landed a critical blow on you!', '#ff6a5a'); } break;   // another hero struck ours (blades drawn)
    case 'hh': if (G.rift && !G.dead && !NET.awaySince) damageHero(m.v, { lvl: m.lvl }); break;   // one of their monsters struck our hero
    case 'handover': netApplyHandover(m.a); break;
    case 'ice': if (G.map) { frostPatch(m.x, m.y, m.s); sfx('frostcast', { x: m.x, y: m.y }); } break;   // another player's scroll of frost: the same ice here
    case 'bomb': G.proj.push({ type: 'bomb', x: m.x0, y: m.y0, x0: m.x0, y0: m.y0, tx: m.tx, ty: m.ty, z: 44, t: 0, dur: m.dur, peak: m.pk, life: 1, rot: rnd() * 6, spin: 8, ghost: true }); break;   // seen only
    case 'fire': if (G.map) { const f = newFire(m.x, m.y); f.owner = p.id; G.fires.push(f); } break;   // its thrower decides what it burns
    case 'drop': netGotDrop(m, p.id); netDot(NET.loot.get(m.i)); break;
    case 'take': netDot(NET.loot.get(m.i)); netTakeReq(m, p); break;
    case 'took': netDot(NET.loot.get(m.i)); netTook(m); break;
    case 'use': netDot(NET.loot.get(m.i)); netUseReq(m, p); break;
    case 'used': netDot(NET.loot.get(m.i)); netUsed(m); break;
    case 'door': if (G.rift) { const o = NET.loot.get(m.i); if (o && o.type === 'door') { netDot(o); netDoorSet(o, !!m.o, m.v, true); } } break;   // its owner's word
    case 'dq': if (G.rift) { const o = NET.loot.get(m.i); if (o && o.type === 'door' && !o.owner) netDoorReq(o, !!m.o, p); } break;   // a player asks to open or close one of our doors
    case 'bolt': if (G.map) { G.proj.push({ type: 'bolt', x: m.x, y: m.y, vx: m.vx, vy: m.vy, life: m.l, dmg: 0, friendly: false, ghost: true }); sfx('bolt', { x: m.x, y: m.y }); netDot({ x: m.x, y: m.y }); } break;   // seen only: its owner decides what it hits
  }
}
// every NET_CFG.rate ms (a timer, so it goes on at least once a second in a background tab): our hero's state to
// everyone, clock pings, and dropping peers gone silent
function netStart() { NET.on = true; clearInterval(NET.timer); NET.timer = setInterval(netTick, NET_CFG.rate); }
function netTick() {
  if (!NET.on || RA.busy) return;
  if (!G || !G.rift || G.dead) { netLeave(); return; }   // died, or left for another game: out of the realm
  const h = G.hero, now = netNow();
  const st = { t: 'st', c: now, x: +h.x.toFixed(3), y: +h.y.toFixed(3), d: h.dir, m: h.moving ? 1 : 0, hp: Math.round(h.hp), mh: Math.round(h.st.maxHp),
    dy: h.dyingT != null ? 1 : 0, l: h.look || 'hero', lv: h.lvl, aw: NET.awaySince ? 1 : 0 };
  if (NET.awaySince && now - NET.awaySince > NET_CFG.away) {   // away too long: out of the Rift (saved on the surface)
    NET.awaySince = 0; log('The Rift let you go.', '#b49ae6'); leaveRift(); return; }
  const orph = G.monsters.filter(m => m.orphan && !m.dead && now - m.orphan > 4000);   // no decision came (the decider left too?): the eldest now decides again
  if (orph.length) { for (const m of orph) m.orphan = now; if (netElder() === NET.me) netHandover(netShare(orph, [NET.me, ...NET.peers.keys()])); }
  netRebalance(now);
  // meeting again: a player in the realm (its presence) we have no connection with, older than us, is dialled (the
  // younger dials, as at the start), at most every 10 s each: after a split, the two halves of the realm find each other
  if (NET.ch && now - (NET.seekT || 0) > 3000) { NET.seekT = now; const tried = NET.tried || (NET.tried = new Map());
    for (const q of presenceList()) if (q.peer !== NET.me && !NET.peers.has(q.peer) && q.since != null && q.mid && q.mid === NET.mid && (q.since < NET.since || q.since === NET.since && q.peer < NET.me)
      && NET.peers.size < NET_CFG.max - 1 && now - (tried.get(q.peer) || -1e9) > 10000) { tried.set(q.peer, now); netConnect(q, true); } }
  for (const p of [...NET.peers.values()]) {
    const quiet = now - p.last;
    if (!p.hero) { if (quiet > NET_CFG.connectWait) netDropPeer(p); }   // never made it into the game
    else if (quiet > NET_CFG.drop) {   // lost: their hero fades and is left alone, their monsters wait; we try to reconnect
      if (!p.lost) { p.lost = now; p.n.lost++; p.hero.lost = true; log('Lost touch with ' + p.hero.name + '… reconnecting.', '#b49ae6'); }
      const here = !NET.ch || presenceList().some(q => q.peer === p.id);
      if (quiet > NET_CFG.lostMax || !here && now - p.lost > NET_CFG.gone) { netDropPeer(p); continue; }
      if (netYounger(p) ? false : !p.redialAt || now - p.redialAt > NET_CFG.redial) netRedial(p);
    }
    netSend(p, st);
    if (!p.pinged || now - p.pinged > NET_CFG.ping) { p.pinged = now; netSend(p, { t: 'ping', a: now }); }
    netPace(p, now); netSendMons(p, now); netWorldCheck(p, now);
  }
}
addEventListener('pagehide', () => { if (NET.on) { for (const p of NET.peers.values()) netSend(p, { t: 'bye' }); } });

// ---- Other heroes: drawn like the hero, interpolated NET_CFG.delay ms in the past between their last states
function remoteHero(p, m) {
  const o = G.objects.find(q => q.type === 'portal');
  const e = { remote: true, peer: p.id, name: m.name, lvl: m.lvl, look: m.look, x: o ? o.x + 1.6 : 1, y: o ? o.y + 1.6 : 1, r: 0.28, dir: 0, anim: 0,
    moving: false, hp: 1, maxHp: 1, dyingT: null, lunge: 0, hitT: 0, ironT: 0, buf: [], swing: null, using: null };
  if (m.look && m.look !== 'hero') loadCast(m.look);
  return e;
}
function remoteState(p, m) {
  const e = p.hero; e.buf.push(m); if (e.buf.length > 30) e.buf.shift();
  e.hp = m.hp; e.maxHp = m.mh; e.lvl = m.lv; if (m.l !== e.look) { e.look = m.l; if (m.l !== 'hero') loadCast(m.l); }
  e.dyingT = m.dy ? 0.5 : null; e.away = !!m.aw;
}
function netFrame(dt) {   // every frame: move the other heroes to where they were NET_CFG.delay ms ago (their clock)
  if (!G || !G.heroes) return;
  for (const p of NET.peers.values()) {
    if (!p.hero && p.hello && G.rift && G.map) { p.hero = remoteHero(p, p.hello); p.metAt = netNow(); G.heroes.push(p.hero); log(p.hello.name + ' (level ' + p.hello.lvl + ') is in the Rift.', '#b49ae6'); }
    const e = p.hero; if (!e) continue;
    e.lunge = Math.max(0, e.lunge - dt * 5); e.hitT = Math.max(0, e.hitT - dt);   // its swing, lunge and hurt flash play out here
    if (e.swing && (e.swing.t += dt) >= e.swing.dur) e.swing = null;
    if (!e.buf.length) continue;
    const t = netNow() + p.off - NET_CFG.delay, b = e.buf;
    let i = b.length - 1; while (i > 0 && b[i - 1].c > t) i--;
    let x, y, s = b[i];
    if (i > 0 && b[i].c >= t) { const a = b[i - 1], k = Math.max(0, Math.min(1, (t - a.c) / Math.max(1, b[i].c - a.c))); x = a.x + (b[i].x - a.x) * k; y = a.y + (b[i].y - a.y) * k; s = k < 0.5 ? a : b[i]; }
    else { const a = b[Math.max(0, i - 1)], dtm = Math.min(250, t - s.c), v = s.c > a.c ? (dtm / (s.c - a.c)) : 0; x = s.x + (s.x - a.x) * v; y = s.y + (s.y - a.y) * v; }   // late: carry on for at most 250 ms
    const step = Math.hypot(x - e.x, y - e.y); e.x = x; e.y = y; e.dir = s.d; e.moving = !!s.m;
    if (e.moving) { const lk = heroLook(e); e.anim += step * (META.characters[lk].fpt || 2) / lookScale(lk); }
  }
}
function drawRemoteLabels() {   // a name and a small life bar over each other hero (after the light)
  if (!G || !G.heroes) return;
  for (const e of G.heroes) if (e.remote) {
    const [sx, sy] = iso(e.x, e.y), y = sy - 128;
    ctx.font = '13px "IM Fell English", serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.strokeText(e.name, sx, y); ctx.fillStyle = '#c9b0f0'; ctx.fillText(e.name, sx, y);
    const k = Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));
    ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(sx - 20, y + 4, 40, 4); ctx.fillStyle = e.dyingT != null ? '#ff3020' : '#7fd17f'; ctx.fillRect(sx - 20, y + 4, 40 * k, 4);
  }
}

// =====================================================================================
//  Monsters in the Rift (multiplayer.md §5–6). Each monster has a network id (m.nid, "<peer>.<n>"); one we own has
//  no m.owner and runs its AI here; one another player owns has m.owner (their peer id) and is only predicted from
//  their states (remoteMonster). Hits on it go to its owner, who decides its life and its death (and shares out
//  its experience); its owner's monsters strike other heroes by telling those heroes' players.
// =====================================================================================
// How often a monster whose intent hasn't changed is sent again to a player (PACE): every pace.ival ms × 1 / its
// distance weight, adapted to that player's connection twice a second (netPace). Struggling (messages piling up
// to send, the ping well above its best, late heartbeats, or lost): ×1.5, up to max; calm for calm s: one more
// re-send a second (rate +step/s, i.e. 1000 / ival + step) each half second, back up to min (one state tick):
// from max to min in about 8 s. Fewer monsters a tick while slower (batch × min / ival, at least 8). Intent
// changes (state, path step, target, windup, frozen) are always sent at once.
const PACE = { min: 66, max: 600, up: 1.5, step: 1, calm: 2, every: 500, buffered: 16384 };
function netPace(p, now) {
  if (!p.pace) p.pace = { ival: PACE.min, t: now, calm: 0, late: p.n.late, why: '' };
  const q = p.pace; if (now - q.t < PACE.every) return; q.t = now;
  const buf = Math.max(p.st ? p.st.bufferedAmount : 0, p.ev ? p.ev.bufferedAmount : 0, p.fx ? p.fx.bufferedAmount : 0);
  const why = p.lost ? 'lost' : buf > PACE.buffered ? 'queue ' + Math.round(buf / 1024) + ' kB' : p.rttMin && p.rtt > p.rttMin * 2 + 50 ? 'ping up' : p.n.late > q.late ? 'late heartbeats' : '';
  q.late = p.n.late;
  if (why) { q.ival = Math.min(PACE.max, q.ival * PACE.up); q.calm = 0; q.why = why; }
  else if ((q.calm += PACE.every / 1000) >= PACE.calm) { q.ival = Math.max(PACE.min, 1000 / (1000 / q.ival + PACE.step)); if (q.ival === PACE.min) q.why = ''; }
}
const MON_NET = { batch: 25, near: 14, mid: 30, wNear: 1, wMid: 0.3, wFar: 0.05, snap: 2, blend: 8, share: 0.25, credit: 30 };
const netOn = () => NET.on && G && G.rift && NET.peers.size > 0;
function netOwnAll() {   // our monsters, floor items and loot objects (chests, urns, bones, gold) get ids
  for (const m of G.monsters) if (!m.nid) { m.nid = NET.me + '.' + (++NET.monN); NET.mons.set(m.nid, m); }
  for (const o of G.objects) if (o.gm && !o.guard) o.guard = o.gm.nid;   // a guardian's chest: its boss, by id (realm.js)
  for (const fi of G.items) if (!fi.nid) { fi.nid = NET.me + '.' + (++NET.monN); NET.loot.set(fi.nid, fi); }
  for (const o of G.objects) if ((LOOT_OBJ.has(o.type) || o.type === 'door') && !o.nid) { o.nid = NET.me + '.' + (++NET.monN); o.v = o.v || 0; NET.loot.set(o.nid, o); }   // (doors too: everything with a state has an owner)
}
const monDesc = m => ({ i: m.nid, o: m.owner || NET.me, ty: m.type, x: +m.x.toFixed(2), y: +m.y.toFixed(2), d: m.lvl, c: m.champ ? 1 : 0, b: m.boss ? 1 : 0,
  n: m.name, mh: m.maxHp, hp: Math.round(m.hp), st: m.state });
function netAddMonster(d, from) {   // a monster another player brought (or, in a snapshot, any monster not ours)
  if (NET.mons.has(d.i) || NET.gone.has(d.i) || !G.map) return;
  const m = makeMonster(d.ty, d.x, d.y, d.d, !!d.b, !!d.c, !d.c);
  Object.assign(m, { nid: d.i, owner: d.o === NET.me ? from : d.o, name: d.n, maxHp: d.mh, hp: d.hp, state: d.st || 'idle', ax: d.x, ay: d.y, at: netNow() });
  G.monsters.push(m); NET.mons.set(d.i, m);
}
// ---- Sending our monsters' states: for each player, the most stale ones, weighted by how near they are to that
// player's hero; one whose intent changed (state, path step, target) goes first
const tgtId = e => !e ? null : e === G.hero ? NET.me : e.peer;
function monIntent(m) {   // where it is heading: its next path step, or (walking straight at a hero) that hero
  const tg = m.state === 'chase' ? m.tgt : null;
  const wp = m.path && m.path.length ? m.path[0] : null;
  return { tx: wp ? +wp[0].toFixed(2) : null, ty: wp ? +wp[1].toFixed(2) : null, tg: tgtId(tg) };
}
function netSendMons(p, now) {
  if (!G.rift || !p.ev || p.ev.readyState !== 'open') return;
  const e = p.hero, sent = p.monSent || (p.monSent = new Map()), cand = [];
  for (const m of G.monsters) {
    if (m.owner || !m.nid || m.dead) continue;
    const it = monIntent(m), sig = m.state + '|' + it.tx + '|' + it.ty + '|' + it.tg + '|' + (m.windup > 0 ? 1 : 0) + '|' + (m.frozen ? 1 : 0);
    const last = sent.get(m.nid), dd = e ? Math.hypot(m.x - e.x, m.y - e.y) : 99;
    const w = dd < MON_NET.near ? MON_NET.wNear : dd < MON_NET.mid ? MON_NET.wMid : MON_NET.wFar;
    // an intent change goes first, but only within FX_NEAR of that player's hero (what it can see); farther, the
    // new intent waits for the monster's turn by distance like any state
    const pr = !last || last.sig !== sig && dd <= FX_NEAR ? Infinity : (now - last.t) * w;
    cand.push([pr, m, it, sig]);
  }
  cand.sort((a, b) => b[0] - a[0]);
  const a = [];
  const ival = p.pace ? p.pace.ival : PACE.min, batch = Math.max(8, Math.round(MON_NET.batch * PACE.min / ival));
  for (const [pr, m, it, sig] of cand.slice(0, batch)) {
    if (pr < ival * 0.9) break;   // sent less than the pace × weight ago: nothing new (0.9: the tick's own jitter)
    sent.set(m.nid, { t: now, sig });
    a.push([m.nid, +m.x.toFixed(2), +m.y.toFixed(2), Math.round(m.hp), m.state === 'chase' ? 1 : 0, it.tx, it.ty, it.tg, +(m.speed * (m.chargeT > 0 ? CHARGE.mult : 1)).toFixed(2), m.windup > 0 ? 1 : 0, m.dir]);
  }
  if (a.length) netSend(p, { t: 'ms', c: now, a });
}
// ---- Receiving: the owner's latest state; the copy is drawn where that state says it would be by now
function netMonStates(p, msg) {
  for (const [i, x, y, hp, ch, tx, ty, tg, sp, wu, dir] of msg.a) {
    const m = NET.mons.get(i); if (!m || !m.owner || m.dead) continue;
    m.ax = x; m.ay = y; m.at = netNow(); m.tx = tx; m.ty = ty; m.tg = tg; m.sp = sp; m.hp = hp; m.wu = wu; m.netDir = dir;
    m.state = ch ? 'chase' : 'idle';
    if (Math.hypot(m.x - x, m.y - y) > MON_NET.snap) { m.x = x; m.y = y; }
    netDot(m);
  }
}
const heroById = id => id == null ? null : id === NET.me ? G.hero : G.heroes.find(e => e.remote && e.peer === id) || null;
function monReckon(m, t) {   // its state's position carried on along its intent for t seconds
  let x = m.ax, y = m.ay, gx = m.tx, gy = m.ty, stop = 0.05;
  if (gx == null && m.tg) { const e = heroById(m.tg); if (e) { gx = e.x; gy = e.y; stop = m.r + 0.28 + (m.b.reach || 0.5) * 0.8; } }
  if (gx == null || !m.sp) return [x, y, false];
  const dx = gx - x, dy = gy - y, d = Math.hypot(dx, dy), go = Math.min(Math.max(0, d - stop), m.sp * t);
  return go > 0.01 ? [x + dx / d * go, y + dy / d * go, true] : [x, y, false];
}
function remoteMonster(m, dt) {   // called from updateMonster for a monster another player owns
  m.hitT = Math.max(0, m.hitT - dt); m.lunge = Math.max(0, m.lunge - dt * 4);
  if (m.dead) { m.deathT += dt; return; }
  if (m.orphan) { m.moving = false; return; }   // its owner left: it waits for the handover
  if (m.thaw > 0) m.thaw -= dt;
  if (frozenTick(m, dt)) return;
  if (m.ax == null) return;
  const t = Math.min(1, (netNow() - m.at) / 1000), [x, y, mv] = monReckon(m, t), k = Math.min(1, dt * MON_NET.blend);
  const ox = m.x, oy = m.y; m.x += (x - m.x) * k; m.y += (y - m.y) * k;
  m.moving = mv && Math.hypot(m.x - ox, m.y - oy) > 0.002;
  if (m.moving) setDir(m, m.x - ox, m.y - oy); else if (m.netDir != null) m.dir = m.netDir;
  m.windup = m.wu ? 0.1 : 0;
}
// ---- Hits
function netHit(m, v, crit, fire) {   // our hero struck a monster another player owns: its owner applies it, the rest see it
  const c = crit ? 1 : 0, f = fire ? 1 : 0, p = NET.peers.get(m.owner);
  if (p) netSend(p, { t: 'hit', i: m.nid, v, c, f });
  netFx({ t: 'hx', i: m.nid, v, c, f }, m.x, m.y, m.x, m.y, m.owner);
  m.hp = Math.max(1, m.hp - v);   // until its owner's next state says
}
function netShowHit(m, v, crit, fire) { if (m.nid) netFx({ t: 'hx', i: m.nid, v, c: crit ? 1 : 0, f: fire ? 1 : 0 }, m.x, m.y); }   // our hero struck one of ours: the others see it
function netSeeHit(m, v, crit, fire) {   // another player's hero struck a monster (not ours to apply): the number, the flash, the sparks
  m.hitT = fire ? 0.1 : 0.14;
  floatText(m.x, m.y, crit ? v + '!' : '' + v, fire ? '#ff9a40' : crit ? '#ffd36a' : '#f2e6d0', 0.8, crit ? 20 : 15);
  if (!fire) { for (let i = 0; i < 5; i++) G.fx.push({ type: 'spark', x: m.x, y: m.y, vx: (rnd() - 0.5) * 3, vy: (rnd() - 0.5) * 3, z: 40 + rnd() * 20, vz: 60 + rnd() * 60, t: 0, dur: 0.45, color: m.type === 'wraith' ? '120,255,170' : '170,20,20' });
    sfx('hit', { mat: HIT_MAT[m.type], x: m.x, y: m.y }); }
}
// What our hero does, seen by the others (drawn on its copy there): a swing, an arrow, being hurt
function netSwing(h) { netFx({ t: 'sw', a: +h.swing.ang.toFixed(3), r: +h.swing.arc.toFixed(3), rc: h.swing.reach, b: h.swing.back || undefined, du: h.swing.dur, k: weaponOf(h).kind }, h.x, h.y); }
function netKnock(m, vx, vy) { const p = NET.peers.get(m.owner); if (p) netSend(p, { t: 'kn', i: m.nid, vx: +vx.toFixed(2), vy: +vy.toFixed(2) }); }   // our flail threw another player's monster: its owner throws it
function netArrow(a) { netFx({ t: 'arw', x: +a.x.toFixed(2), y: +a.y.toFixed(2), vx: +a.vx.toFixed(2), vy: +a.vy.toFixed(2), l: +a.life.toFixed(2) }, a.x, a.y, a.x + a.vx * a.life, a.y + a.vy * a.life); }
function netHurt(v, fire) { netFx({ t: 'hd', v, f: fire ? 1 : 0 }, G.hero.x, G.hero.y); }
// One of ours woke (sighting or a hit) next to other players' monsters: the wake rules (WAKES) run here, but those
// monsters run in their owners' games, so each owner is asked to wake its own (`wk`, one message per owner)
function netWake(list) {
  if (!netOn()) return;
  const by = new Map(); for (const o of list) { if (!by.has(o.owner)) by.set(o.owner, []); by.get(o.owner).push(o.nid); }
  for (const [ow, a] of by) { const p = NET.peers.get(ow); if (p) netSend(p, { t: 'wk', a }); }
}
function netWoken(a) { for (const i of a) { const o = NET.mons.get(i); if (o && !o.owner && !o.dead && o.state === 'idle' && !o.calm) { chase(o); netDot(o); } } }
// ---- Player against player (a sword on the dial: G.rift.pvp). Our blow or arrow on another hero: rolled here, sent
// to its player (`ph`: the raw damage, crit, our level and name), whose game takes it through its armor
// (damageHero) and shows the number to all (`hd`); we see the sparks and hear it at once.
const pvpTarget = e => !!(e && e.remote && G.rift && G.rift.pvp && !e.away && !e.lost && G.heroes.includes(e));   // can be struck (and clicked)
const pvpTargets = () => G.rift && G.rift.pvp && netOn() ? G.heroes.filter(pvpTarget) : [];
function netPvpHit(e, raw, crit) {
  const p = NET.peers.get(e.peer); if (!p) return;
  netSend(p, { t: 'ph', v: Math.round(raw), c: crit ? 1 : 0, lvl: G.hero.lvl, n: G.hero.name });
  e.hitT = 0.15; sfx('hit', { mat: 'flesh', x: e.x, y: e.y });
  for (let i = 0; i < 5; i++) G.fx.push({ type: 'spark', x: e.x, y: e.y, vx: (rnd() - 0.5) * 3, vy: (rnd() - 0.5) * 3, z: 40 + rnd() * 20, vz: 60 + rnd() * 60, t: 0, dur: 0.45, color: '170,20,20' });
}
function netStrike(m) { if (m.nid && !m.owner) netFx({ t: 'ma', i: m.nid }, m.x, m.y); }   // a monster of ours struck (its lunge)
function credit(m, who, v) { const c = m.dmgBy || (m.dmgBy = {}), e = c[who] || (c[who] = { v: 0, t: 0 }); e.v += v; e.t = G.time; }
function netTakeHit(m, v, crit, fire, from) {   // another player's hero struck one of our monsters (already through its armor)
  if (m.dead) return;
  m.hp -= v; m.hitT = fire ? 0.1 : 0.14; m.lastHit = G.time; credit(m, from, v);
  floatText(m.x, m.y, crit ? v + '!' : '' + v, fire ? '#ff9a40' : crit ? '#ffd36a' : '#f2e6d0', 0.8, crit ? 20 : 15);
  if (m.hp > 0) monsterVoice(m, 'hurt');
  alert(m, true);
  if (m.hp <= 0) killMonster(m);
}
// The experience of a monster we own that died: shared by those who hurt it in the last MON_NET.credit s, each by
// its share of the damage, but at least MON_NET.share of it. Returns our own share (all of it with no one else).
function netKillShares(m) {
  const c = m.dmgBy || {}, live = Object.entries(c).filter(([k, e]) => G.time - e.t <= MON_NET.credit && (k === 'me' || NET.peers.has(k)));
  const tot = live.reduce((s, [, e]) => s + e.v, 0);
  if (m.nid) NET.gone.add(m.nid);
  if (!netOn() || !live.some(([k]) => k !== 'me') || tot <= 0) { if (netOn() && m.nid) netEach({ t: 'died', i: m.nid }); return m.xp; }
  const xp = {}; for (const [k, e] of live) xp[k === 'me' ? NET.me : k] = Math.max(1, Math.round(m.xp * Math.max(MON_NET.share, e.v / tot)));
  netEach({ t: 'died', i: m.nid, xp });
  return xp[NET.me] || 0;
}
const netEach = msg => { for (const p of NET.peers.values()) netSend(p, msg); };
function netRemoteDied(m, xp) {   // a monster another player owns died (its owner says)
  if (m.dead) return;
  m.dead = true; m.deathT = 0; m.hp = 0; m.frozen = null; m.windup = 0; NET.gone.add(m.nid);
  if (m.type === 'skeleton' || m.type === 'ghoul') monsterVoice(m, 'die'); else sfx('die', { x: m.x, y: m.y });
  if (xp > 0) { G.hero.kills++; gainXp(xp); floatText(m.x, m.y - 0.3, '+' + xp + ' xp', '#c9b37a', 1.1, 13); }
  NET.mons.delete(m.nid);
}
// Which hero a monster we own goes for: the one it is after while it still can (alive, in the Rift, within 20
// tiles), unless another is less than 60 % as far; when choosing, the nearest it can see within 8.5 tiles, else
// the nearest. Our own hero when alone.
function pickTarget(m) {
  const hs = G.heroes.filter(e => e === G.hero ? !G.dead && !NET.awaySince : e.remote && !e.away && !e.lost);   // (an away or lost hero is left alone)
  if (!hs.length) return G.hero;
  if (hs.length === 1) return hs[0];
  const d = e => Math.hypot(e.x - m.x, e.y - m.y);
  let best = null, bd = 1e9; for (const e of hs) { const v = d(e); if (v < bd) { bd = v; best = e; } }
  const cur = m.tgt && hs.includes(m.tgt) ? m.tgt : null;
  if (cur && d(cur) < 20 && !(bd < 0.6 * d(cur))) return cur;
  if (!cur) { let seen = null, sd = 1e9; for (const e of hs) { const v = d(e); if (v < 8.5 && v < sd && los(m.x, m.y, e.x, e.y)) { sd = v; seen = e; } } if (seen) best = seen; }
  return best;
}
function hitHero(e, raw, m) {   // a monster we own strikes a hero: ours, or another player's (their browser applies it)
  if (!e.remote) return damageHero(raw, m);
  const p = NET.peers.get(e.peer); if (p) netSend(p, { t: 'hh', v: raw, lvl: m.lvl });
}
function netFreeze(m, dl, du) {   // our frost froze a monster: tell its owner (who tells the others), or, ours, everyone
  if (!netOn() || !m.nid) return;
  const msg = { t: 'frz', i: m.nid, dl, du };
  if (m.owner) { const p = NET.peers.get(m.owner); if (p) netSend(p, msg); } else netEach(msg);
}

// =====================================================================================
//  Loot in the Rift (multiplayer.md §5): floor items, gold, chests, urns and bones belong to whoever brought them
//  (dropped, rolled from their monster or chest, or placed in their rooms) and are seen by all. Taking or opening one
//  another player owns asks that player first; the first to ask gets it. The owner tells everyone the outcome.
// =====================================================================================
const LOOT_OBJ = new Set(['chest', 'urn', 'bones', 'gold']);
const itemOut = it => JSON.parse(JSON.stringify(it));
function netElder() {   // the player in the Rift longest (ourselves included)
  let id = NET.me, since = NET.since;
  for (const p of NET.peers.values()) { const s = p.info && p.info.since; if (s != null && (s < since || s === since && p.id < id)) { since = s; id = p.id; } }
  return id;
}
function netDropped(fi, o) {   // dropItem / dropGold made something of ours: an id, and the others see it
  if (!G || !G.rift || !NET.me) return;
  const x = fi || o; x.nid = NET.me + '.' + (++NET.monN); NET.loot.set(x.nid, x);
  if (!netOn()) return;
  if (fi) netEach({ t: 'drop', i: fi.nid, it: itemOut(fi.item), x: +fi.x.toFixed(2), y: +fi.y.toFixed(2) });
  else netEach({ t: 'drop', i: o.nid, gold: o.amount, x: +o.fx.toFixed(2), y: +o.fy.toFixed(2) });
}
function netGotDrop(m, owner) {   // something another player dropped
  if (!G.map || NET.loot.has(m.i) || NET.taken.has(m.i)) return;
  if (m.gold != null) { const o = { type: 'gold', x: Math.floor(m.x), y: Math.floor(m.y), fx: m.x, fy: m.y, amount: m.gold, used: false, block: false, nid: m.i, owner }; G.objects.push(o); NET.loot.set(m.i, o); }
  else { const fi = { item: m.it, x: m.x, y: m.y, t: rnd() * 6, nid: m.i, owner }; G.items.push(fi); NET.loot.set(m.i, fi); }
}
const lootHere = x => G.items.includes(x) || G.objects.includes(x);
function lootGone(x) {   // off the floor everywhere it shows
  const i = G.items.indexOf(x); if (i >= 0) G.items.splice(i, 1);
  if (x.type === 'gold') { const j = G.objects.indexOf(x); if (j >= 0) G.objects.splice(j, 1); }
  NET.loot.delete(x.nid); NET.taken.add(x.nid);
}
// Before act0: true when the deed is another player's to grant (we asked), or must not happen
function netAct(ref) {
  if (!netOn()) return false;
  const x = ref.r; if (!x || !x.nid || !x.owner) return false;
  if (ref.kind === 'item') {
    if (!G.items.includes(x)) return true;
    const it = x.item, fits = h => h.inv.includes(null) || (it.slot === 'use' && stackOf(it.pot, it.depth)) || (isBomb(it) && bombStack());
    if (!fits(G.hero)) { log('Your pack is full.', '#e06a5a'); return true; }
    if (!x.asked || G.time - x.asked > 2) { x.asked = G.time; x.equip = !!ref.equip; netSendOwner(x, { t: 'take', i: x.nid }); }
    return true;
  }
  if (x.type === 'door') {   // another player's door: open or close it here at once, and ask its owner, whose word is final
    act0(ref); netSendOwner(x, { t: 'dq', i: x.nid, o: x.open ? 1 : 0 }); return true; }
  if (x.type === 'gold') { if (!x.asked || G.time - x.asked > 2) { x.asked = G.time; netSendOwner(x, { t: 'take', i: x.nid }); } return true; }
  if (LOOT_OBJ.has(x.type)) {
    if (x.used) return true;
    if (x.type === 'chest' && chestSealed(x)) return false;   // (sealed: act0 says so)
    if (!x.asked || G.time - x.asked > 2) { x.asked = G.time; netSendOwner(x, { t: 'use', i: x.nid }); }
    return true;
  }
  return false;
}
function netSendOwner(x, msg) { const p = NET.peers.get(x.owner); if (p) netSend(p, msg); }
// After act0 on something of ours (or nobody's): tell the others what changed
function netActed(ref, was) {
  const x = ref.r; if (!x) return;
  if (x.type === 'door' && x.nid && G.rift) { if (!!was.open !== !!x.open) netDoorSay(x); return; }   // (its version goes up even alone, for whoever joins later)
  if (!netOn()) return;
  if (ref.kind === 'item') { if (was && !G.items.includes(x) && x.nid) { netEach({ t: 'took', i: x.nid, to: NET.me }); NET.loot.delete(x.nid); NET.taken.add(x.nid); } return; }
  if (x.type === 'gold') { if (was.here && !G.objects.includes(x) && x.nid) { netEach({ t: 'took', i: x.nid, to: NET.me }); NET.loot.delete(x.nid); NET.taken.add(x.nid); } return; }
  if (LOOT_OBJ.has(x.type) && !was.used && x.used && x.nid) netEach({ t: 'used', i: x.nid, by: NET.me });
}
function netTakeReq(m, p) {   // another player asks for something of ours lying on the floor: the first to ask gets it
  const x = NET.loot.get(m.i);
  if (!x || x.owner || !lootHere(x)) { netSend(p, { t: 'took', i: m.i, to: null }); return; }
  lootGone(x); netEach({ t: 'took', i: m.i, to: p.id });
  if (x.type !== 'gold') log((p.info && p.info.name || 'Someone') + ' picked up ' + x.item.name + '.', '#a99c86');
}
function netTook(m) {   // the owner says who got it
  const x = NET.loot.get(m.i); if (!x) return;
  if (m.to === null) { x.asked = 0; if (!lootHere(x)) NET.loot.delete(m.i); log('Someone was quicker.', '#a99c86'); return; }
  if (m.to !== NET.me) { lootGone(x); return; }
  if (x.type === 'gold') { lootGone(x); G.hero.gold += x.amount; queueHand(false, { gold: x.amount }); floatText(G.hero.x, G.hero.y, '+' + x.amount + ' gold', '#e3c060', 0.9, 14); refreshUI(); return; }
  x.item.id = nextId++;   // ours now: an id of our own
  NET.loot.delete(m.i); NET.taken.add(m.i); act0({ kind: 'item', r: x, equip: x.equip });
  if (G.items.includes(x)) { delete x.owner; x.asked = 0; netDropped(x); }   // no room after all: it lies at our feet, ours
}
function netUseReq(m, p) {   // another player opens one of our chests (breaks an urn, searches bones): the first one does
  const o = NET.loot.get(m.i); if (!o || o.owner || !lootHere(o)) return;
  if (o.used) { netSend(p, { t: 'used', i: o.nid, by: null }); return; }   // already opened: the asker catches up at once
  act0({ kind: 'obj', r: o }, true);   // we roll what is in it (and drop it: the drops are ours, seen by all)
  if (o.used) netEach({ t: 'used', i: o.nid, by: p.id });
}
function netUsed(m) {   // someone opened a chest, broke an urn or searched bones
  const o = NET.loot.get(m.i); if (!o || o.used) return;
  o.used = true; o.asked = 0;
  const d = G.depth, mine = m.by === NET.me;
  if (o.type === 'chest') { sfx('chest', { x: o.x, y: o.y }); if (mine) { gainXp((o.boss ? 15 : 6) * d); log('The chest creaks open.', '#c9a45c'); } }
  else if (o.type === 'urn') { G.map.block[o.y * G.map.w + o.x] = 0; sfx('urn', { x: o.x, y: o.y }); if (mine) gainXp(2 * d);
    for (let i = 0; i < 8; i++) G.fx.push({ type: 'spark', x: o.x + 0.5, y: o.y + 0.5, vx: (rnd() - 0.5) * 3, vy: (rnd() - 0.5) * 3, z: 20, vz: 80, t: 0, dur: 0.5, color: '140,120,90' }); }
  else if (o.type === 'bones' && mine) { gainXp(d); log('You search the bones.', '#a99c86'); }
}

// =====================================================================================
//  The debug overlay's multiplayer part (Ctrl+D; README, Debug): for us and each other player, the ping, the
//  monsters and loot each one runs, messages in and out, failed sends, late heartbeats, losses and reconnections;
//  and, while the overlay is open, a green dot for 0.2 s on each monster or object a message just came about.
// =====================================================================================
const netDbgOn = () => { const el = document.getElementById('debug'); return !!el && !el.classList.contains('hidden'); };
function netDot(x) { if (x && x.x != null && G && G.map && netDbgOn()) NET.dots.push({ r: x, t: netNow() }); }
function drawNetDots() {   // (blue over each monster of ours, under the green; both half see-through, so overlaps show)
  const now = netNow(); NET.dots = NET.dots.filter(d => now - d.t < 200);
  const dot = (r, col) => { const ob = r.type && !r.b && r.fx == null && Number.isInteger(r.x), [sx, sy] = iso(ob ? r.x + 0.5 : r.x, ob ? r.y + 0.5 : r.y);
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(sx, sy - (r.b ? 60 : 24), 8, 0, 7); ctx.fill(); ctx.stroke(); };
  ctx.save(); ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1.5;
  for (const m of G.monsters) if (!m.owner && m.nid && !m.dead) dot(m, 'rgba(60,140,255,0.55)');
  const seen = new Set();
  for (const d of NET.dots) { if (seen.has(d.r)) continue; seen.add(d.r); dot(d.r, 'rgba(53,255,90,0.55)'); }
  ctx.restore();
}
// … and on the minimap (redrawn every 50 ms while there are green dots: see update)
function drawNetDotsMini(c) {
  const now = netNow(); NET.dots = NET.dots.filter(d => now - d.t < 200);
  c.fillStyle = 'rgba(60,140,255,0.55)'; for (const m of G.monsters) if (!m.owner && m.nid && !m.dead) c.fillRect(m.x - 1.5, m.y - 1.5, 3, 3);
  c.fillStyle = 'rgba(53,255,90,0.55)'; for (const d of NET.dots) c.fillRect(d.r.x - 1.5, d.r.y - 1.5, 3, 3);
}
// the pace (PACE) to this player: a swatch from green (66 ms) to red (600 ms), the interval and why it last slowed
function paceText(p) {
  const v = p.pace ? p.pace.ival : PACE.min, k = Math.max(0, Math.min(1, (v - PACE.min) / (PACE.max - PACE.min)));
  return '&nbsp;&nbsp;<span style="display:inline-block;width:28px;height:9px;border-radius:2px;vertical-align:middle;background:hsl(' + Math.round(120 * (1 - k)) + ',85%,48%)"></span> '
    + 'monster re-send every ' + Math.round(v) + ' ms' + (p.pace && p.pace.why ? ' (' + p.pace.why + ')' : '');
}
function netDbgText() {
  if (!NET.on || !G || !G.rift) return NET.on ? 'net: connecting…' : '';
  const mons = id => G.monsters.filter(m => !m.dead && m.nid && (id === NET.me ? !m.owner : m.owner === id)).length;
  const objs = id => { let n = 0; for (const x of NET.loot.values()) if ((id === NET.me ? !x.owner : x.owner === id) && lootHere(x) && !x.used) n++; return n; };
  const rows = ['<b>' + (G.hero.name || 'You') + '</b> (you) · ' + mons(NET.me) + ' monsters · ' + objs(NET.me) + ' objects' + (netElder() === NET.me ? ' · elder' : '')];
  const now = netNow();
  const r = p => p.rate ? ' · <b>' + p.rate.rx + '/s in, ' + p.rate.tx + '/s out</b> (' + (p.rate.rxB / 1024).toFixed(1) + ' / ' + (p.rate.txB / 1024).toFixed(1) + ' kB/s)' : '';
  let tin = 0, tout = 0; for (const p of NET.peers.values()) if (p.rate) { tin += p.rate.rx; tout += p.rate.tx; }
  rows[0] += ' · ' + tin + ' msgs/s in, ' + tout + '/s out';
  for (const p of NET.peers.values()) {
    const n = p.n, nm = p.hero ? p.hero.name : p.info && p.info.name || p.id, st = p.lost ? '<span style="color:#ff7a6a">lost ' + ((now - p.lost) / 1000).toFixed(0) + ' s</span>' : p.hero ? 'ok' : 'connecting';
    rows.push('<b>' + nm + '</b> · ' + st + ' · ping ' + (p.rtt ? Math.round(p.rtt) + ' ms' : '–') + ' · ' + mons(p.id) + ' monsters · ' + objs(p.id) + ' objects' + r(p) + '<br>' + paceText(p) + '<br>'
      + '&nbsp;&nbsp;msgs in ' + n.rx + ' / out ' + n.tx + ' · failed sends ' + n.fail + ' · late heartbeats ' + n.late + ' · lost ' + n.lost + ' · back ' + n.back + ' · redials ' + n.redial
      + ' · last heard ' + Math.round(now - p.last) + ' ms ago');
  if (NET.rebal) rows.push('monsters rebalanced (by us): ' + NET.rebal);
  if (NET.dup) rows.push('double control resolved: ' + NET.dup + ' monsters');
  if (NET.fixed) rows.push('world state repaired: ' + NET.fixed + ' doors, objects or items');
  }
  return rows.join('<br>');
}
setInterval(() => {   // messages and bytes a second, each player, over the last second
  for (const p of NET.peers.values()) { const n = p.n, o = p.prevN || n;
    p.rate = { rx: n.rx - (o.rx || 0), tx: n.tx - (o.tx || 0), rxB: n.rxB - (o.rxB || 0), txB: n.txB - (o.txB || 0) }; p.prevN = Object.assign({}, n); }
}, 1000);
setInterval(() => { const el = document.getElementById('dbgNet'); if (!el || !netDbgOn()) return; const t = netDbgText(); if (el.innerHTML !== t) el.innerHTML = t; el.style.display = t ? '' : 'none'; }, 250);

// ---- Doors (owned like loot). Its owner decides its state, numbered by a version (o.v) only the owner raises; any
// state with a higher version wins wherever it comes from (so a third player can pass it on).
function netMonDoor(o) {   // one of our monsters opened a door: ours, say so; another player's, ask its owner
  if (o.owner && netOn()) netSendOwner(o, { t: 'dq', i: o.nid, o: 1 }); else netDoorSay(o);
}
function netDoorSay(o) { o.v = (o.v || 0) + 1; if (netOn()) netEach({ t: 'door', i: o.nid, o: o.open ? 1 : 0, v: o.v }); }
function netDoorSet(o, open, v, sound) {   // a state for it, numbered v: taken if newer than ours (or the same number from its owner, which settles a guess of ours)
  if (v < (o.v || 0)) return false;
  o.v = v; if (o.open === open) return false;
  setDoor(o, open); if (sound) sfx('door', { x: o.x, y: o.y });
  return true;
}
function netDoorReq(o, want, p) {   // another player opened or closed one of our doors on its screen: we decide
  if (o.open !== want && !(o.open && doorBusy(o))) { setDoor(o, want); sfx('door', { x: o.x, y: o.y }); netDoorSay(o); }
  else netSend(p, { t: 'door', i: o.nid, o: o.open ? 1 : 0, v: o.v || 0 });   // no change (already so, or someone in the way): it gets ours back
}

// =====================================================================================
//  World state kept in step (README, Playing together: Keeping the world in step). Everything with a state has an
//  owner. Chests, urns and bones only get used and loot only gets taken, so "used" and "taken" always win; a door
//  goes back and forth, so its newest version (raised only by its owner) wins. Each game passes on everything it
//  knows, whoever owns it (floor loot with its owner), so a third player can carry an owner's word. Exchanged in full
//  (`is`) on every (re)connection, and whenever the fingerprint every 10 s (`ih`, ITEM_SYNC) differs; any two
//  connected games agree within about 10 s, whatever messages were lost.
// =====================================================================================
const ITEM_SYNC = 10000;
function worldState() {
  const d = [], u = [], f = [], all = [];
  for (const o of G.objects) { if (o.type === 'door' && o.nid) d.push([o.nid, o.open ? 1 : 0, o.v || 0]); else if (o.nid && LOOT_OBJ.has(o.type) && o.used) u.push(o.nid); }
  for (const x of NET.loot.values()) if ((x.type === 'gold' || !x.type) && lootHere(x)) { all.push(x.nid);
    const o = x.owner || NET.me;
    f.push(x.type === 'gold' ? { i: x.nid, o, gold: x.amount, x: +(x.fx ?? x.x + 0.5).toFixed(2), y: +(x.fy ?? x.y + 0.5).toFixed(2) } : { i: x.nid, o, it: itemOut(x.item), x: +x.x.toFixed(2), y: +x.y.toFixed(2) }); }
  return { d, u, f, all, g: [...NET.taken] };
}
function worldHash() {   // a fingerprint of what both sides should agree on
  const w = worldState(), s = [w.d.map(e => e.join(':')).sort().join(';'), w.u.sort().join(';'), w.all.sort().join(';'), w.g.sort().join(';')].join('|');
  let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36) + '.' + s.length;
}
function netWorldSend(p, ask, merge) { if (!G.rift) return; const w = worldState(); netSend(p, { t: 'is', d: w.d, u: w.u, f: w.f, g: w.g, ask: ask ? 1 : 0, mg: merge ? p.myW : 0 }); p.n.isync = (p.n.isync || 0) + 1; }
function netWorldMerge(p, m) {
  if (!G.rift || !G.map) return;
  let n = 0;
  if (m.mg) {   // a merge: each door takes the winning side's state, numbered above both sides' versions (the same on both)
    const them = theyWin(p, m.mg);
    for (const [i, open, v] of m.d || []) { const o = NET.loot.get(i); if (!o || o.type !== 'door') continue;
      const top = Math.max(v, o.v || 0), want = them ? !!open : o.open, differ = !!open !== o.open;
      o.v = top + (differ ? 1 : 0); if (want !== o.open) { setDoor(o, want); n++; } }
  } else for (const [i, open, v] of m.d || []) { const o = NET.loot.get(i);
    if (o && o.type === 'door' && (v > (o.v || 0) || v === (o.v || 0) && p.id === o.owner && !!open !== o.open) && netDoorSet(o, !!open, v, false)) n++; }
  for (const i of m.u) { const o = NET.loot.get(i); if (o && !o.used) { o.used = true; o.asked = 0; if (o.type === 'urn') G.map.block[o.y * G.map.w + o.x] = 0; n++; } }
  for (const i of m.g) { if (NET.taken.has(i)) continue; NET.taken.add(i); const x = NET.loot.get(i); if (x && lootHere(x)) { lootGone(x); n++; } else NET.loot.delete(i); }
  for (const d of m.f) if (!NET.loot.has(d.i) && !NET.taken.has(d.i) && d.o !== NET.me) { netGotDrop(d, d.o || p.id); n++; }
  if (n) NET.fixed = (NET.fixed || 0) + n;
  if (m.ask) netWorldSend(p, false);
}
function netWorldCheck(p, now) {   // every ITEM_SYNC ms: our fingerprint, to compare
  if (!G.rift || !p.hero || p.lost || now - (p.ihT || 0) < ITEM_SYNC) return;
  p.ihT = now; netSend(p, { t: 'ih', h: worldHash() });
}
