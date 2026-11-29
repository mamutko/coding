// =====================================================================================
//  Accounts and server heroes (README, Saving: Accounts). A player signs in with a link sent by email (Supabase
//  Auth, signInWithOtp; the link brings them back to the game's page, where supabase-js picks up the session) and then keep heroes on the server as
//  well as in this browser: the table mdc1_heroes of the repo's shared Supabase project, one row per hero, each
//  player seeing only their own (row-level security on auth.uid(); supabase/migrations/…_create_mdc1_heroes.sql).
//  Or, for testing, with a PIN (two uppercase letters and four digits, e.g. initials + digits, JS4821): no account, no email;
//  the heroes of that PIN live in the table mdc1_pin_heroes, reached only through database functions that touch the
//  rows of the PIN they are given (…_create_mdc1_pin_heroes.sql). Weak by design (guessable, shared by whoever picks
//  the same PIN); the sign-in box says so.
//  Staying signed in (since v179): either sign-in is kept in this browser until signing out, or until the player comes
//  back more than ACC_IDLE (2 weeks) after last playing (then it is ended, silently). On a public device (the sign-in
//  box's switch) nothing is kept: the sign-in lasts only while this tab is open (sessionStorage; see accInit).
//  A server hero's id is 's:' + its row id; a local hero's id is 'h…' (index.html, readSave). Everything here is
//  best-effort: without a connection the game goes on with its local heroes.
//  Loaded before the game's main script, after net.js (whose netLib loads supabase-js once for both).
// =====================================================================================
const ACC = { sb: null, user: null, heroes: {}, loaded: false, ready: false, email: '', err: '' };
const ACC_TABLE = 'mdc1_heroes';
const isServerId = id => typeof id === 'string' && id.startsWith('s:');
const accName = () => !ACC.user ? '' : ACC.user.pin ? ACC.user.pin.slice(0, 2) + ' (PIN)' : ACC.user.email || 'signed in';
const PIN_KEY = 'crypt-of-endless-night.pin', PIN_RE = /^[A-Z]{2}[0-9]{4}$/;
const ACC_IDLE = 14 * 24 * 3600 * 1000;   // signed out, silently, when the game is opened this long after the last play
const ACTIVE_KEY = 'crypt-of-endless-night.active';   // the time of the last play while signed in (either way)
// Public device: PUB_KEY (localStorage) says the last sign-in was made on a public device (the email link may open in
// another tab, which must know); ALIVE_KEY (sessionStorage) marks the tab the sign-in belongs to. A stored email
// session found on load without ALIVE_KEY in this tab is ended; a public PIN lives in sessionStorage only.
const PUB_KEY = 'crypt-of-endless-night.public', ALIVE_KEY = 'crypt-of-endless-night.alive';
const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; };
const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} return null; };
const accPublic = () => ls(PUB_KEY) === '1';
// arriving from an email sign-in link (its tokens in the address, read by supabase-js): a fresh sign-in, kept
const ACC_ARRIVING = /access_token=|[?&#]code=/.test(location.hash + location.search);
const pinRead = () => { try { return JSON.parse(ss(PIN_KEY) || ls(PIN_KEY)) || null; } catch (e) { return null; } };
const pinWrite = v => { ss(PIN_KEY, null); ls(PIN_KEY, null); if (v) (accPublic() ? ss : ls)(PIN_KEY, JSON.stringify(v)); };
// playing while signed in: note the time (ACC_IDLE is counted from the last time the game was played)
function accTouch() {
  if (!ACC.user) return;
  ls(ACTIVE_KEY, String(Date.now()));
  if (ACC.user.pin) pinWrite({ pin: ACC.user.pin, last: Date.now() });
}
// No call to the server may hang the game (v181): each one gets ACC_WAIT ms, then counts as failed. A PIN's calls go
// through a client of their own (pinDb) that keeps no session: the main client's calls first wait for supabase-js's
// session lock, shared by every tab of the game, which another tab (asleep in the background, say) can hold for long.
const ACC_WAIT = 12000;
const accWait = (pr, ms = ACC_WAIT) => Promise.race([Promise.resolve(pr).catch(e => ({ error: e || { message: 'failed' } })),
  new Promise(res => setTimeout(() => res({ error: { message: 'the server did not answer in time' }, timeout: true }), ms))]);
let PIN_DB = null;
const pinDb = () => PIN_DB || (PIN_DB = window.supabase && window.supabase.createClient ? window.supabase.createClient(NET_CFG.url, NET_CFG.key,
  { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'crypt-of-endless-night.pin-client' } }) : ACC.sb);
// a new sign-in: on a public device or not (the switch in the sign-in box)
function accSetPublic(pub) { ls(PUB_KEY, pub ? '1' : null); if (pub) ss(ALIVE_KEY, '1'); else ss(ALIVE_KEY, null); }

// Load supabase-js and follow the sign-in state: a stored session comes back on load (INITIAL_SESSION), coming back
// from the email's link signs in (SIGNED_IN), signing out clears the server heroes. Their list is (re)loaded only when
// the user actually changes (a token refresh fires this too).
async function accInit() {
  const last = +ls(ACTIVE_KEY) || 0, idle = last && Date.now() - last > ACC_IDLE;
  const p = pinRead();   // a PIN kept from before: forgotten when the last play was more than ACC_IDLE ago
  if (p && (!PIN_RE.test(p.pin) || !(Date.now() - (p.last || 0) <= ACC_IDLE))) pinWrite(null);
  const sb = await netLib(); ACC.ready = true;
  if (!sb) { ACC.err = 'offline'; accChanged(); return; }
  ACC.sb = sb;
  // an email session kept from before: ended when idle too long, or when it was made on a public device in another
  // tab or an earlier browser session (no ALIVE_KEY here); a session arriving now from the link is kept
  try {
    const { data } = await accWait(sb.auth.getSession());
    ACC.session = !!(data && data.session);   // (an email sign-in coming back: ACC.user follows in onAuthStateChange)
    if (data && data.session) {
      if (ACC_ARRIVING) { if (accPublic()) ss(ALIVE_KEY, '1'); ls(ACTIVE_KEY, String(Date.now())); }
      else if (idle || (accPublic() && !ss(ALIVE_KEY))) { await accWait(sb.auth.signOut({ scope: 'local' })); ls(PUB_KEY, null); ls(ACTIVE_KEY, null); ACC.session = false; }
      else if (!last) ls(ACTIVE_KEY, String(Date.now()));   // (signed in before v179: the 2 weeks start now)
    }
  } catch (e) { console.warn('[acc] session check', e); }
  const kept = pinRead(); if (kept) { ACC.user = { id: 'pin', pin: kept.pin }; accLoad(); }
  sb.auth.onAuthStateChange((_ev, session) => {
    const u = session && session.user;
    if (u) { const changed = !ACC.user || ACC.user.id !== u.id; if (ACC.user && ACC.user.pin) pinWrite(null); ACC.user = u; if (changed) accLoad(); }
    else if (!(ACC.user && ACC.user.pin)) { ACC.user = null; ACC.heroes = {}; ACC.loaded = false; accChanged(); }   // (a PIN stays)
  });
  accChanged();
}
// Use a PIN: its heroes are loaded (a new PIN simply has none yet); an email session is ended first
async function accUsePin(pin) {
  pin = (pin || '').trim().toUpperCase();
  if (!PIN_RE.test(pin)) return 'A PIN is two letters and four digits, like JS4821.';
  if (!ACC.sb) return 'No connection to the server.';
  if (ACC.user && !ACC.user.pin) await accWait(ACC.sb.auth.signOut(), 5000);
  ACC.user = { id: 'pin', pin }; accTouch(); await accLoad();   // (accSetPublic was called by the sign-in box)
  if (!ACC.err) return '';
  const err = 'The server could not be reached: ' + ACC.err + '. Try again.';   // not signed in after all
  pinWrite(null); ACC.user = null; ACC.heroes = {}; ACC.loaded = false; ACC.err = ''; accChanged(); return err;
}
function accChanged() { if (typeof titleRefresh === 'function') titleRefresh(); }

// Send a sign-in link to an email address; it returns to this page (the address must be among the project's allowed
// redirect URLs: Supabase dashboard, Authentication, URL Configuration)
async function accSendLink(email) {
  if (!ACC.sb) return 'No connection to the server.';
  const { error } = await accWait(ACC.sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname } }));
  if (error) return error.message || 'The link could not be sent.';
  ACC.email = email; return '';
}
async function accSignOut() {
  ss(ALIVE_KEY, null); ls(ACTIVE_KEY, null);
  if (ACC.user && ACC.user.pin) { pinWrite(null); ls(PUB_KEY, null); ACC.user = null; ACC.heroes = {}; ACC.loaded = false; accChanged(); return; }
  ls(PUB_KEY, null);
  if (ACC.sb) await accWait(ACC.sb.auth.signOut());
}

// The server heroes, as save entries ({ id, name, depth, lvl, saved, hero }) keyed by id, like readSave().heroes
const rowEntry = r => ({ id: 's:' + r.id, name: r.name, depth: r.depth, lvl: r.lvl, saved: Date.parse(r.saved_at) || 0, hero: r.hero });
async function accLoad() {
  ACC.loaded = false; ACC.err = ''; accChanged();
  const pin = ACC.user && ACC.user.pin;
  const { data, error } = await accWait(pin ? pinDb().rpc('mdc1_pin_list', { p_pin: pin }) : ACC.sb.from(ACC_TABLE).select('id,name,lvl,depth,hero,saved_at'));
  if (ACC.user && ACC.user.pin !== pin) return;   // (signed out or switched meanwhile)
  if (error) { ACC.err = error.message || 'The server heroes could not be loaded.'; console.warn('[acc] load', error); }
  ACC.heroes = {}; for (const r of data || []) { const e = rowEntry(r); ACC.heroes[e.id] = e; }
  ACC.loaded = true; accChanged();
}
// Write one (new or changed) server hero: kept here at once, sent to the server; resolves true when it is stored
async function accPut(e) {
  ACC.heroes[e.id] = e;
  if (!ACC.sb || !ACC.user) return false;
  const saved_at = new Date(e.saved || Date.now()).toISOString();
  const { error } = ACC.user.pin
    ? await accWait(pinDb().rpc('mdc1_pin_save', { p_pin: ACC.user.pin, p_id: e.id.slice(2), p_name: e.name, p_lvl: e.lvl, p_depth: e.depth, p_hero: e.hero, p_saved: saved_at }))
    : await accWait(ACC.sb.from(ACC_TABLE).upsert({ id: e.id.slice(2), name: e.name, lvl: e.lvl, depth: e.depth, hero: e.hero, saved_at }));
  accTouch();
  if (error) { console.warn('[acc] save', error); return false; }
  return true;
}
async function accDel(id) {
  delete ACC.heroes[id];
  if (!ACC.sb || !ACC.user) return false;
  const { error } = await accWait(ACC.user.pin ? pinDb().rpc('mdc1_pin_delete', { p_pin: ACC.user.pin, p_id: id.slice(2) })
    : ACC.sb.from(ACC_TABLE).delete().eq('id', id.slice(2)));
  if (error) { console.warn('[acc] delete', error); return false; }
  return true;
}
const newServerId = () => 's:' + (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : r & 3 | 8).toString(16); }));
// while playing signed in, the time of the last play is kept up to date (once a minute)
setInterval(() => { if (typeof G !== 'undefined' && G && G.running) accTouch(); }, 60000);
