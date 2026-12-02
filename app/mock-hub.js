/* Landing page copy only: a mock hub that stands in for the phone's local server.
   The app UI in this folder is the real one (tonex_hub/static, paths patched). It talks to its hub over a WebSocket;
   this classic script runs before the app's module and replaces WebSocket with a socket that answers the app's ops
   the way the Android hub does (android/.../hub/Hub.kt, server/Ops.kt, demo/DemoPedal.kt): recall, set, write,
   revert, rename, copy, global, gig silence, footswitch change, Chocolate set up and the backup routes.
   The landing page drives it through window.XoneXMock (footswitch presses, gig silence, reset). */
(() => {
  "use strict";

  /* ---- the landing page's language decides the app's ---- */
  let pageLang = "en";
  try { pageLang = window.parent.document.documentElement.lang === "ko" ? "ko" : "en"; }
  catch (e) { pageLang = String(navigator.language || "").toLowerCase().startsWith("ko") ? "ko" : "en"; }

  /* ---- storage in memory: every visit starts on the gig screen, locked, and never touches the page's storage ---- */
  const START = { lang: pageLang, tab: "editor", gig: "1", gigVolLock: "1", blk: "amp", tutSeen: "1", eqfine: "0" };
  const mem = new Map(Object.entries(START));
  const memStore = {
    getItem: (k) => (mem.has(String(k)) ? mem.get(String(k)) : null),
    setItem: (k, v) => { mem.set(String(k), String(v)); },
    removeItem: (k) => { mem.delete(String(k)); },
    clear: () => mem.clear(),
    key: (i) => [...mem.keys()][i] ?? null,
    get length() { return mem.size; },
  };
  try { Object.defineProperty(window, "localStorage", { configurable: true, get: () => memStore }); } catch (e) { /* the app copes */ }

  /* ---- scrollIntoView in a frame also scrolls the page around it (PRESETS centres the current row on every tab
     switch): here it scrolls this document only, so the landing page never jumps when the copy drives a tab ---- */
  Element.prototype.scrollIntoView = function (arg) {
    const r = this.getBoundingClientRect(), vh = window.innerHeight;
    const block = arg && typeof arg === "object" ? arg.block || "start" : arg === false ? "end" : "start";
    let top = window.scrollY + r.top;
    if (block === "center") top -= (vh - r.height) / 2;
    else if (block === "end") top -= vh - r.height;
    else if (block === "nearest") { if (r.top >= 0 && r.bottom <= vh) return; if (r.bottom > vh) top -= vh - r.height; }
    window.scrollTo({ top: Math.max(0, top), behavior: arg && arg.behavior === "smooth" ? "smooth" : "auto" });
  };

  /* ---- the app buzzes on a finished hold (MainActivity's XoneXHaptic); here the page may shake the phone ---- */
  const listeners = new Set();
  const tell = (view, info) => { for (const fn of listeners) { try { fn(view, info); } catch (e) { console.error(e); } } };
  window.XoneXHaptic = { confirm() { tell(null, { op: "buzz" }); } };

  /* ---- presets: the store sample names, plain names after. Values follow the parameter table (params.json):
     a range not given sits mid-range, a switch or select at its minimum, as in DemoPedal.demoPresets. ---- */
  const SONGS = [["TEEN SPIRIT", ["Riff", "Verse", "Chorus", "Solo"]], ["PLUG IN BABY", ["Fuzz Riff", "Verse", "Chorus", "Solo"]],
    ["Song 3", ["Riff", "Verse", "Chorus", "Solo"]], ["Song 4", ["Riff", "Verse", "Chorus", "Solo"]], ["Song 5", ["Riff", "Verse", "Chorus", "Solo"]]];
  const REVERB = ["Spring 1", "Spring 2", "Spring 3", "Spring 4", "Room", "Plate"], MOD = ["Chorus", "Tremolo", "Phaser", "Flanger", "Rotary"], DELAY = ["Digital", "Tape"];
  // [gate, delay, reverb, comp, mod]: 0 = off, a model name = on with that model
  const BLOCKS = [
    [1, 0, "Room", 0, 0], [0, 0, "Room", 1, "Chorus"], [1, 0, "Room", 0, 0], [1, "Tape", "Plate", 0, 0],
    [0, "Digital", "Spring 3", 1, "Chorus"], [0, 0, "Spring 3", 1, 0], [1, "Digital", "Spring 3", 0, 0], [1, "Digital", "Plate", 1, 0],
    [0, 0, "Spring 1", 0, "Tremolo"], [0, 0, "Spring 1", 1, 0], [1, "Tape", "Room", 0, 0], [1, "Tape", "Room", 0, "Phaser"],
    [0, 0, "Spring 2", 1, 0], [0, 0, "Spring 2", 0, "Rotary"], [1, "Digital", "Plate", 0, 0], [1, "Digital", "Plate", 0, "Flanger"],
    [1, 0, "Room", 0, 0], [0, 0, "Spring 4", 1, "Chorus"], [1, "Tape", "Spring 4", 0, 0], [1, "Tape", "Plate", 1, 0],
  ];
  // amp: Volume, Gain, Bass, Mid, Treble, Depth, Presence, Mix (21, 20, 11, 13, 16, 35, 34, 22). Row 5 (2A) is the screenshot.
  const AMP = (row) => {
    if (row === 4) return [4.6, 3.6, 3.5, 4.6, 4, 5, 7.7, 64];
    const part = row % 4, song = Math.floor(row / 4);
    const gain = [5.5, 3.5, 6.5, 7.5][part] + [0, 0, -1, 1, 0.5][song];
    return [5 + (row % 3) * 0.2, gain, 5 - (row % 2) * 0.5, [5, 4.5, 6, 6.5][part], 5.5 + (song % 2) * 0.5, 5, 5.5 + part * 0.5, part === 1 ? 80 : 100];
  };
  const STORED = new Set([0, 1, 2, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15]);   // 14 stored, as on the backup screenshot
  const GLOBAL_KEYS = ["master_volume", "input_trim", "tuning_ref", "bypass", "cab_bypass", "direct_monitor"];
  const BOOL_GLOBALS = new Set(["bypass", "cab_bypass", "direct_monitor"]);

  let table = null;   // params.json "params"
  const clamp = (i, v) => Math.min(table[i].max, Math.max(table[i].min, v));
  function basePreset(row) {
    const p = table.map((x) => (x.kind === "range" ? (x.min + x.max) / 2 : x.min));
    const set = (o) => { for (const [k, v] of Object.entries(o)) p[+k] = clamp(+k, v); };
    // the knobs a player leaves at sane places
    set({ 2: -60, 3: 75, 4: -60, 7: -20, 8: 0, 9: 15, 12: 300, 14: 0.7, 15: 750, 17: 2500, 26: 5, 33: 0 });
    for (const b of [39, 43, 47, 51, 55, 59]) set({ [b]: 4.5, [b + 1]: 20, [b + 2]: 0, [b + 3]: 25 });
    set({ 68: 1.2, 69: 40, 70: 5, 73: 5, 74: 5, 75: 50, 76: 6, 79: 2, 80: 50, 81: 5, 84: 0.6, 85: 50, 86: 40, 87: 5, 90: 200, 91: 150, 92: 60, 93: 5 });
    set({ 99: 420, 100: 35, 102: 25, 105: 300, 106: 30, 108: 20 });
    const [vol, gain, bass, mid, treble, depth, pres, mix] = AMP(row);
    set({ 18: 1, 21: vol, 20: gain, 11: bass, 13: mid, 16: treble, 35: depth, 34: pres, 22: mix, 10: row === 4 ? 1 : row % 2 });
    const [gate, delay, reverb, comp, mod] = BLOCKS[row];
    set({ 1: gate ? 1 : 0, 6: comp ? 1 : 0 });
    set({ 95: delay ? 1 : 0, 96: Math.max(0, DELAY.indexOf(delay)) });
    set({ 37: reverb ? 1 : 0, 38: Math.max(0, REVERB.indexOf(reverb)), 36: 0 });
    set({ 64: mod ? 1 : 0, 65: Math.max(0, MOD.indexOf(mod)) });
    set({ 24: 0 });   // cab: the tone model's own; the pedal-wide cab sim bypass is on, as in the screenshots
    return p.map((v) => Math.round(v * 1000) / 1000);
  }

  /* ---- hub state ---- */
  let S = null;
  const pad = (n) => String(n).padStart(2, "0");
  const stamp = (d = new Date()) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  const savedAt = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  function fresh() {
    const rows = SONGS.flatMap(([song, parts], g) => parts.map((part, i) => {
      const row = g * 4 + i, base = basePreset(row);
      return { name: `${song} / ${part}`, base, snap: STORED.has(row) ? base.slice() : null };
    }));
    return {
      rows, row: 4, live: rows[4].base.slice(), confirmed: {},
      midi: true, footHeard: true, footKnown: true, battery: 31,
      globals: { master_volume: 5.2, input_trim: 2.5, tuning_ref: 440, bypass: false, cab_bypass: true, direct_monitor: true },
      silence: "on", demoOffer: false, lang: pageLang, storeError: null,
      backup: { auto: true, last: "2026-11-17T18:12:00", error: null },
      choc: { state: "done", sent: 0, total: 0, device: "FootCtrlPlus_016", known: true, pending: false, backup: "chocolate-before-20261116-214703.fcp", error: null },
    };
  }

  function view() {
    const cur = S.rows[S.row];
    const names = {}, map = {};
    S.rows.forEach((r, i) => { names[i] = r.name; map[i] = i; });
    return {
      type: "state",
      connected: { pedal: true, midi: S.midi },
      battery: S.midi ? S.battery : null,
      globals: { ...S.globals },
      cab_bypass: S.globals.cab_bypass,
      row: S.row, name: cur.name, params: S.live.slice(), confirmed: { ...S.confirmed },
      has_snapshot: !!cur.snap, map, names,
      snapshots: S.rows.map((r, i) => (r.snap ? i : -1)).filter((i) => i >= 0),
      store_params: cur.snap ? cur.snap.slice() : null,
      store_error: S.storeError, lang: S.lang,
      backup: { ...S.backup },
      phone: { silence: S.silence, usb: "allowed", usb_auto: true, mic: true, foot_heard: S.footHeard, bluetooth: "allowed",
        foot_known: S.footKnown, demo_offer: S.demoOffer, chocolate: { ...S.choc } },
      demo: false,
    };
  }

  /* ---- the socket ---- */
  const sockets = new Set();
  let lastInfo = null;
  function deliver(sock, obj) { setTimeout(() => { if (sock.readyState === 1 && sock.onmessage) sock.onmessage({ data: JSON.stringify(obj) }); }, 0); }
  function broadcast(info = null) {
    if (!S) return;
    const v = view();
    for (const s of sockets) deliver(s, v);
    lastInfo = info;
    tell(v, info || {});
  }
  // slider writes: debounced like Hub.kt (80 ms after the last, at least every 150 ms while a knob turns)
  let flushTimer = 0, flushSince = 0;
  function scheduleFlush() {
    const now = performance.now();
    if (!flushSince) flushSince = now;
    if (flushTimer && now - flushSince >= 150) return;
    clearTimeout(flushTimer);
    flushTimer = setTimeout(() => { flushTimer = 0; flushSince = 0; broadcast({ op: "set" }); }, 80);
  }
  function dropPending() { clearTimeout(flushTimer); flushTimer = 0; flushSince = 0; }

  const fail = (msg) => { throw new Error(msg); };
  const int = (m, k) => { const v = m[k]; if (typeof v !== "number" || !Number.isInteger(v)) fail(m[k] == null ? `missing field '${k}'` : `field '${k}' must be an integer`); return v; };
  const later = (fn, ms) => setTimeout(fn, ms);

  function recall(row, why = "recall") {
    if (!(row >= 0 && row <= 19)) fail(`row out of range: ${row}`);
    dropPending();
    const r = S.rows[row];
    S.row = row; S.live = (r.snap || r.base).slice(); S.confirmed = {};
    later(() => broadcast({ op: why, row }), 60);   // a USB read and the snapshot write
  }

  let chocTimers = [];
  function chocolateWrite(skipBackup) {
    if (!S.midi) fail("footswitch not connected");
    chocTimers.forEach(clearTimeout); chocTimers = [];
    const c = S.choc, total = 20;
    Object.assign(c, { state: skipBackup ? "writing" : "backing_up", sent: 0, total, pending: true, error: null });
    broadcast({ op: "chocolate_write" });
    let t = skipBackup ? 0 : 600;
    for (let i = 1; i <= total; i += 4) {
      t += 260;
      const sent = Math.min(total, i + 3);
      chocTimers.push(later(() => { Object.assign(c, { state: "writing", sent }); broadcast({ op: "chocolate" }); }, t));
    }
    chocTimers.push(later(() => { c.state = "verifying"; broadcast({ op: "chocolate" }); }, t + 300));
    chocTimers.push(later(() => {
      Object.assign(c, { state: "done", pending: false, backup: skipBackup ? c.backup : `chocolate-before-${stamp()}.fcp` });
      broadcast({ op: "chocolate" });
    }, t + 900));
  }

  let footTimer = 0;
  function handle(m) {
    const op = typeof m.op === "string" ? m.op : null;
    if (!op) return { type: "error", msg: `unknown op ${JSON.stringify(m.op ?? null)}` };
    try {
      switch (op) {
        case "set": {
          const index = int(m, "index"), value = m.value;
          if (typeof value !== "number" || !Number.isFinite(value)) fail("value must be finite");
          if (index < 0 || index >= table.length) return null;
          S.live[index] = clamp(index, value);
          S.confirmed[index] = true;
          scheduleFlush();
          return null;
        }
        case "recall": recall(int(m, "row")); return null;
        case "write": {
          const r = S.rows[S.row];
          r.snap = S.live.slice(); S.confirmed = {};
          S.backup.last = savedAt();   // every save leaves a backup on the phone
          later(() => broadcast({ op: "write", row: S.row }), 40);
          return null;
        }
        case "revert": {
          dropPending();
          const r = S.rows[S.row];
          S.live = (r.snap || r.base).slice(); S.confirmed = {};
          later(() => broadcast({ op: "revert", row: S.row }), 60);
          return null;
        }
        case "rename": {
          const row = int(m, "row"), name = typeof m.name === "string" ? m.name.trim() : fail("field 'name' must be a string");
          if (!(row >= 0 && row <= 19)) fail(`row out of range: ${row}`);
          if ([...name].length < 1 || [...name].length > 32) fail("preset name must be 1..32 characters");
          if (!/^[\x00-\x7F]*$/.test(name)) fail("preset name must be ASCII (no Korean)");
          S.rows[row].name = name;
          later(() => broadcast({ op: "rename", row }), 120);
          return null;
        }
        case "copy": {
          const src = int(m, "src"), dst = int(m, "dst");
          if (!(src >= 0 && src <= 19 && dst >= 0 && dst <= 19 && src !== dst)) fail(`bad copy ${src} -> ${dst}`);
          const from = src === S.row ? S.live : (S.rows[src].snap || S.rows[src].base);
          Object.assign(S.rows[dst], { base: from.slice(), snap: null, name: S.rows[src].name });
          if (dst === S.row) { S.live = from.slice(); S.confirmed = {}; }
          later(() => broadcast({ op: "copy", src, dst }), 300);
          return null;
        }
        case "global": {
          const key = typeof m.key === "string" ? m.key : fail("missing field 'key'");
          if (!GLOBAL_KEYS.includes(key)) fail(`unknown global '${key}'`);
          let v = m.value;
          if (BOOL_GLOBALS.has(key)) { if (typeof v !== "boolean") fail(`${key} must be true or false`); }
          else if (typeof v !== "number" || !Number.isFinite(v)) fail(`${key} must be a number`);
          if (key === "master_volume") v = Math.round(Math.min(10, Math.max(0, v)) * 10) / 10;
          if (key === "input_trim") v = Math.round(Math.min(15, Math.max(-15, v)) * 2) / 2;
          if (key === "tuning_ref") v = Math.round(Math.min(465, Math.max(415, v)));
          S.globals[key] = v;
          later(() => broadcast({ op: "global", key }), 90);
          return null;
        }
        case "keep_store": S.storeError = null; broadcast({ op }); return null;
        case "lang": {
          const v = String(m.value);
          if (!["auto", "ko", "en"].includes(v)) fail("lang must be auto, ko or en");
          S.lang = v; broadcast({ op }); return null;
        }
        case "silence_on": S.silence = "on"; broadcast({ op, silence: "silent" }); return null;
        case "silence_off": S.silence = "disabled"; broadcast({ op, silence: "normal" }); return null;
        case "silence_access": case "silence_resume": case "usb_allow": case "bt_allow": case "usb_remember": case "bt_pair":
          broadcast({ op }); return null;
        case "foot_change": {
          // the app forgets this footswitch and looks again; the same Chocolate, still switched on, comes back
          clearTimeout(footTimer);
          Object.assign(S, { midi: false, footHeard: false, footKnown: false });
          broadcast({ op });
          footTimer = later(() => { Object.assign(S, { midi: true, footHeard: false, footKnown: true }); broadcast({ op: "foot_found" }); }, 1800);
          return null;
        }
        case "chocolate_write": chocolateWrite(m.skip_backup === true); return null;
        case "demo":
          if (typeof m.value !== "boolean") fail("value must be true or false");
          if (m.value) fail("ToneX is connected");
          return null;
        case "demo_offer":
          if (typeof m.value !== "boolean") fail("value must be true or false");
          S.demoOffer = m.value; broadcast({ op }); return null;
        default: return { type: "error", msg: `unknown op '${op}'` };
      }
    } catch (e) {
      return { type: "error", msg: `${op}: ${e.message}` };
    }
  }

  const ready = fetch("params.json").then((r) => r.json()).then((j) => { table = j.params; S = fresh(); });

  class MockSocket {
    constructor(url) {
      this.url = url; this.readyState = 0; this.protocol = ""; this.extensions = ""; this.binaryType = "blob";
      this.onopen = null; this.onmessage = null; this.onclose = null; this.onerror = null;
      ready.then(() => {
        if (this.readyState !== 0) return;
        this.readyState = 1; sockets.add(this);
        if (this.onopen) this.onopen({ type: "open" });
        deliver(this, view());
      });
    }
    send(text) {
      if (this.readyState !== 1) throw new DOMException("not open", "InvalidStateError");
      let m; try { m = JSON.parse(text); } catch (e) { deliver(this, { type: "error", msg: "bad json" }); return; }
      const reply = handle(m || {});
      if (reply) deliver(this, reply);
    }
    close() {
      if (this.readyState === 3) return;
      this.readyState = 3; sockets.delete(this);
      if (this.onclose) setTimeout(() => this.onclose({ type: "close", code: 1000 }), 0);
    }
    addEventListener() {} removeEventListener() {}
  }
  Object.assign(MockSocket, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3 });
  window.WebSocket = MockSocket;

  /* ---- the backup routes: Export downloads this mock's store, Import replaces it (Backup.kt's checks) ---- */
  function backupJson() {
    const snapshots = {}, names = {}, pc_map = {};
    S.rows.forEach((r, i) => { if (r.snap) snapshots[i] = r.snap.slice(); names[i] = r.name; });
    return JSON.stringify({ app: "XoneX hub", saved_at: savedAt(), snapshots, names, pc_map }, null, 1);
  }
  function importBackup(text) {
    let root; try { root = JSON.parse(text); } catch (e) { fail("not a backup file"); }
    if (!root || typeof root !== "object" || Array.isArray(root)) fail("not a backup file");
    const sec = (k) => { const s = root[k] ?? {}; if (!s || typeof s !== "object" || Array.isArray(s)) fail(`'${k}' is not an object`); return s; };
    const slot = (k, what) => { if (!/^[0-9]+$/.test(k) || +k > 19) fail(`${what} '${k}' is not 0..19`); return +k; };
    const snaps = {}, names = {};
    for (const [k, v] of Object.entries(sec("snapshots"))) {
      const row = slot(k, "row");
      if (!Array.isArray(v) || v.length !== table.length || !v.every((x) => typeof x === "number" && Number.isFinite(x))) fail(`row ${row} does not hold ${table.length} values`);
      snaps[row] = v.slice();
    }
    for (const [k, v] of Object.entries(sec("names"))) { const row = slot(k, "row"); if (typeof v !== "string") fail(`name of row ${row} is not text`); names[row] = v; }
    sec("pc_map");
    S.rows.forEach((r, i) => { r.snap = snaps[i] ? snaps[i] : null; if (names[i] != null) r.name = names[i]; });
    S.storeError = null;
    broadcast({ op: "import" });
    return Object.keys(snaps).length;
  }
  const realFetch = window.fetch.bind(window);
  window.fetch = (input, init = {}) => {
    const url = typeof input === "string" ? input : input.url;
    if (/\/api\/backup$/.test(url) && String(init.method || "GET").toUpperCase() === "POST") {
      const json = (o, status) => Promise.resolve(new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } }));
      return ready.then(() => {
        try { return json({ ok: true, rows: importBackup(String(init.body)), map: 0 }, 200); }
        catch (e) { return json({ ok: false, error: e.message }, 400); }
      });
    }
    return realFetch(input, init);
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href="/api/backup"], a[href="/api/log"]');
    if (!a) return;
    e.preventDefault();
    if (a.getAttribute("href") !== "/api/backup" || !S) return;
    const blob = new Blob([backupJson()], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob); link.download = `XoneX-hub-backup-${stamp()}.json`;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 4000);
  }, true);

  /* ---- fonts: the app fits names to their boxes on resize; refit once Roboto / Noto Sans KR are in ---- */
  const refit = () => window.dispatchEvent(new Event("resize"));
  if (document.fonts) { document.fonts.addEventListener("loadingdone", refit); document.fonts.ready.then(refit); }

  /* ---- what the landing page uses ---- */
  window.XoneXMock = {
    ready,
    view: () => (S ? view() : null),
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    /** A Chocolate Plus press: program change #pc (0 = 1A ... 19 = 5D), as Hub.submitProgram. */
    program(pc) {
      if (!S || !S.midi || !(pc >= 0 && pc <= 19)) return false;
      const first = !S.footHeard;
      S.footHeard = true;
      recall(pc, "program");
      if (first) broadcast({ op: "foot_heard" });
      return true;
    },
    /** Gig silence from the page: "silent" or "normal" (the app's own control asks first; the page does not). */
    setSilence(mode) {
      if (!S) return;
      const want = mode === "normal" ? "disabled" : "on";
      if (S.silence === want) return;
      S.silence = want; broadcast({ op: "silence_page", silence: mode === "normal" ? "normal" : "silent" });
    },
    reset() { if (!S) return; dropPending(); chocTimers.forEach(clearTimeout); clearTimeout(footTimer); S = fresh(); broadcast({ op: "reset" }); },
    get lastInfo() { return lastInfo; },
  };
})();
