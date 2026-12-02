// Pure UI math for the ToneX hub phone page. No DOM, no network.

import { t } from "./i18n.js?v=20261202a";   // same URL as the page's import: one dictionary module, bumped together

export const KNOB_SWEEP = 270; // degrees, -135..+135

export function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

export function valueToAngle(v, min, max) {
  const t = max === min ? 0 : (clamp(v, min, max) - min) / (max - min);
  return -KNOB_SWEEP / 2 + t * KNOB_SWEEP;
}

export function angleToValue(a, min, max) {
  const t = (clamp(a, -KNOB_SWEEP / 2, KNOB_SWEEP / 2) + KNOB_SWEEP / 2) / KNOB_SWEEP;
  return min + t * (max - min);
}

// The lit arc as [from, to] angles (from < to), or null when the knob is at rest.
// It starts at the minimum, or at `center` for a ± control (input trim lights out from 0 dB).
export function knobArc(v, min, max, center = null) {
  const a = valueToAngle(v, min, max);
  const rest = center == null ? -KNOB_SWEEP / 2 : valueToAngle(center, min, max);
  if (a === rest) return null;
  return a < rest ? [a, rest] : [rest, a];
}

// Edits not yet STOREd: the live params differ from the row's stored copy (the snapshot
// REVERT goes back to). Without a stored copy nothing can be compared, so false.
export function unsavedEdits(params, storeParams) {
  if (!params || !storeParams) return false;
  const n = Math.min(params.length, storeParams.length);
  for (let i = 0; i < n; i++) {
    const a = params[i], b = storeParams[i];
    if (typeof a === "number" && typeof b === "number" && Math.abs(a - b) > 1e-3) return true;
  }
  return false;
}

// The edits on the old row were thrown away by a preset change (footswitch or PRESETS): the page says so once
// (UX walkthrough 2026-11-17 #1). Not for the demo starting or ending, nor a lost ToneX (no new preset).
export function editsLost(prev, view) {
  if (!prev || !view || prev.row == null || view.row == null || prev.row === view.row) return false;
  if ((prev.demo === true) !== (view.demo === true)) return false;
  const stored = (prev.snapshots || []).includes(prev.row) ? prev.store_params : null;
  return unsavedEdits(prev.params, stored);
}

// Vertical drag: moving the finger up (dy < 0) raises the value; the full range
// spans `travelPx` pixels.
export function dragToValue(startValue, dy, min, max, travelPx) {
  const span = max - min;
  return clamp(startValue + (-dy / travelPx) * span, min, max);
}

export function snap(v, kind, min, max) {
  v = clamp(v, min, max);
  if (kind === "switch" || kind === "select") return Math.round(v);
  const span = max - min;
  return span <= 20 ? Math.round(v * 10) / 10 : Math.round(v);
}

// Round to a control's own step (0.1, 0.5, 1) inside [min, max]; the decimals are
// trimmed so 0.1 + 0.2 shows and sends as 0.3.
export function snapToStep(v, step, min, max) {
  const n = Math.round(clamp(v, min, max) / step) * step;
  const decimals = (String(step).split(".")[1] || "").length;
  return clamp(Number(n.toFixed(decimals)), min, max);
}

export function formatValue(v, kind) {
  if (kind === "switch") return v >= 0.5 ? "ON" : "OFF";
  if (Math.abs(v - Math.round(v)) < 1e-6) return String(Math.round(v));
  return v.toFixed(1);
}

export function pcLabel(pc) {
  return `${Math.floor(pc / 4) + 1}${String.fromCharCode(65 + (pc % 4))}`;
}

export function pcLabelsForRow(map, row) {
  if (!map) return [];
  return Object.keys(map)
    .map(Number)
    .filter((pc) => map[pc] === row)
    .sort((a, b) => a - b)
    .map(pcLabel);
}

// Header title text. Pedal names are 1-32 chars, so they pass whole and the .name CSS 2-line clamp
// puts the ellipsis only where two lines really overflow; the cap is just a guard.
export function formatName(name, max = 32) {
  if (!name) return "—";
  return name.length > max ? name.slice(0, max - 1) + "…" : name;
}

export const CAB_TYPE_INDEX = 24; // 2 = cab disabled

export function shouldApplyReadback(heldIndex, idx) {
  return heldIndex !== idx;
}

// Hold-to-confirm progress (0..1) after `elapsedMs` of a `thresholdMs` hold.
export function holdProgress(elapsedMs, thresholdMs = 800) {
  return clamp(elapsedMs / thresholdMs, 0, 1);
}

// WebSocket.readyState 1 = OPEN is the only state we may send in.
export function isSendable(readyState) {
  return readyState === 1;
}


// A footswitch recall while a knob is held: every in-flight edit belongs to the
// old row and must be dropped, not sent to the new one.
export function shouldAbortDrag(prevRow, newRow) {
  return prevRow != null && newRow != null && prevRow !== newRow;
}

// Two quick taps on a knob open the numeric entry; a drag never counts as a tap.
export function isDoubleTap(prevUpMs, nowMs, moved, windowMs = 300) {
  return !moved && prevUpMs > 0 && nowMs - prevUpMs < windowMs;
}

// A view can only confirm a send that the hub has had time to flush (debounce 80 ms).
export function acceptsConfirmation(sentAtMs, nowMs, minGapMs = 100) {
  return sentAtMs == null || nowMs - sentAtMs >= minGapMs;
}

// A view settles our last set `sent` ({ at, value }): after the flush gap as before, or sooner when the pedal
// already reads back the very value we sent (the demo echoes within 100 ms; main 2026-11-17).
export function confirmsSend(sent, nowMs, confirmed, viewValue, minGapMs = 100) {
  if (!sent) return false;
  if (acceptsConfirmation(sent.at, nowMs, minGapMs)) return true;
  return confirmed === true && typeof viewValue === "number" && typeof sent.value === "number"
    && Math.abs(viewValue - sent.value) <= 1e-3 * Math.max(1, Math.abs(sent.value));
}

// ---------------------------------------------------------------------------
// Block tabs (desktop TONEX Editor layout): one strip, one panel per block.
// ---------------------------------------------------------------------------
export const BLOCK_TABS = [
  { key: "gate",   label: "Gate",       power: 1,    prepost: 0 },
  { key: "amp",    label: "Amp",        power: 18,   prepost: 10 },
  { key: "delay",  label: "Delay",      power: 95,   prepost: 94 },
  { key: "reverb", label: "Reverb",     power: 37,   prepost: 36 },
  { key: "comp",   label: "Comp",       power: 6,    prepost: 5 },
  { key: "mod",    label: "Mod",        power: 64,   prepost: 63 },
  { key: "cab",    label: "Cab",        power: null, prepost: null },
];

// Human labels for SELECT/SWITCH params whose numbers mean something.
export const MODEL_LABELS = {
  24: ["Tone model", "VIR", "Off"],    // 2 = cab disabled (enum TonexCabinetTypes)
  38: ["Spring 1", "Spring 2", "Spring 3", "Spring 4", "Room", "Plate"],
  65: ["Chorus", "Tremolo", "Phaser", "Flanger", "Rotary"],
  96: ["Digital", "Tape"],
  101: ["Normal", "Ping-pong"],
  107: ["Normal", "Ping-pong"],
};

// Per-block control lists. Entries are indexes or [index, "small"]; model-dependent
// blocks map the current model value to its own list.
const REVERB_MODELS = [[39, 40, 41, 42], [43, 44, 45, 46], [47, 48, 49, 50], [51, 52, 53, 54], [55, 56, 57, 58], [59, 60, 61, 62]];
const MOD_MODELS = [[66, 67, 68, 69, 70], [71, 72, 73, 74, 75, 76], [77, 78, 79, 80, 81], [82, 83, 84, 85, 86, 87], [88, 89, 90, 91, 92, 93]];
const DELAY_MODELS = [[97, 98, 99, 100, 101, 102], [103, 104, 105, 106, 107, 108]];

function pick(v, lists) {
  const i = Math.max(0, Math.min(lists.length - 1, Math.round(v || 0)));
  return lists[i];
}

export function panelFor(block, params) {
  const p = (i) => (params && params.length > i ? params[i] : 0);
  let list;
  switch (block) {
    case "gate": list = [2, 3, 4]; break;
    case "comp": list = [7, 8, 9]; break;
    case "amp": list = [21, 20, 11, 13, 16, 35, 34, 22, [12, "small"], [15, "small"], [14, "small"], [17, "small"]]; break;
    case "cab": list = Math.round(p(24)) === 1 ? [24, 25, 26, 27, 28, 29, 30, 31, 32, 33] : [24]; break;
    case "mod": list = [65, ...pick(p(65), MOD_MODELS)]; break;
    case "delay": list = [96, ...pick(p(96), DELAY_MODELS)]; break;
    case "reverb": list = [38, ...pick(p(38), REVERB_MODELS)]; break;
    default: list = [];
  }
  // Note (time signature) is only meaningful while Sync is on, and the pedal does
  // not acknowledge writes to it otherwise (fw 1.3.17): hide it like the desktop editor.
  const sync = syncIndexFor(block, params);
  if (sync != null && p(sync) < 0.5) list = list.filter((e) => !TS_INDEXES.has(Array.isArray(e) ? e[0] : e));
  return list.map((e) => (Array.isArray(e) ? { index: e[0], size: e[1] } : { index: e, size: "big" }));
}
const TS_INDEXES = new Set([67, 72, 78, 83, 89, 98, 104]);

// Per-block metadata mirroring the desktop editor: accent color token, model
// select index, sync switch index (model-dependent ones resolved in panelFor).
export const BLOCK_META = {
  gate:   { color: "--c-block-gate",   model: null, sync: null, position: ["First", "Post"] },
  amp:    { color: "--c-block-amp",    model: null, sync: null, position: ["EQ pre", "EQ post"] },
  cab:    { color: "--c-block-cab",    model: 24,   sync: null, position: null },
  comp:   { color: "--c-block-comp",   model: null, sync: null, position: ["Pre", "Post"] },
  mod:    { color: "--c-block-mod",    model: 65,   sync: 66,   position: ["Pre", "Post"] },
  delay:  { color: "--c-block-delay",  model: 96,   sync: 97,   position: ["Pre", "Post"] },
  reverb: { color: "--c-block-reverb", model: 38,   sync: null, position: ["Post", "Last"] },
};

export function positionLabels(block) {
  return BLOCK_META[block] ? BLOCK_META[block].position : null;
}

// Sync switch index for the active model (mod/delay models each have their own).
const MOD_SYNC = [66, 71, 77, 82, 88];
const DELAY_SYNC = [97, 103];
export function syncIndexFor(block, params) {
  const p = (i) => (params && params.length > i ? params[i] : 0);
  if (block === "mod") return MOD_SYNC[Math.max(0, Math.min(4, Math.round(p(65))))];
  if (block === "delay") return DELAY_SYNC[Math.max(0, Math.min(1, Math.round(p(96))))];
  return null;
}

/** Library row name as the pedal stores it: 1-32 printable ASCII characters (no Hangul, no control chars). */
export function validateName(raw, lang = "en") {
  const name = String(raw ?? "").trim();
  if (!name) return { ok: false, error: t("name.empty", {}, lang) };
  if (name.length > 32) return { ok: false, error: t("name.long", {}, lang) };
  if (!/^[\x20-\x7E]+$/.test(name)) return { ok: false, error: t("name.ascii", {}, lang) };
  return { ok: true, name };
}

/** Rows offered as a paste target for "copy tone": all 20, the source row disabled. */
export function copyTargets(names, map, srcRow) {
  const out = [];
  for (let row = 0; row < 20; row++) {
    const pcs = pcLabelsForRow(map, row);
    out.push({ row, pc: pcs[0] || "—", idx: "#" + (row + 1), name: (names && names[row]) || "", disabled: row === srcRow });
  }
  return out;
}

export function copyConfirmText(dstRow, dstName, srcName, lang = "en") {
  return t("copy.confirm", { n: dstRow + 1, dst: dstName || t("copy.empty", {}, lang), src: srcName }, lang);
}

/** A press counts as a tap only if the finger moved less than maxPx (a brush or a scroll must not recall a row). */
export function isTapGesture(dx, dy, maxPx = 8) {
  return Math.hypot(dx, dy) <= maxPx;
}

/** CAB has no power switch: the cab type (param 24) is 0 tone model, 1 VIR, 2 disabled. */
export const CAB_OFF = 2;
export function cabIsOn(params) {
  return !(params && params.length > CAB_TYPE_INDEX && Math.round(params[CAB_TYPE_INDEX]) === CAB_OFF);
}
/** Value to send for the CAB power button: off = disabled; on = the cab type used before it was turned off. */
export function cabToggleValue(params, lastOnType) {
  return cabIsOn(params) ? CAB_OFF : (lastOnType === 0 || lastOnType === 1 ? lastOnType : 0);
}

/** The pedal's global cab-sim bypass (read-only here): when on, no preset's cab is heard. */
export function cabBypassed(view) {
  return !!(view && view.cab_bypass === true);
}

/** CAB tab colour: only when a cab is set AND the pedal is not bypassing cabs globally (what is actually heard). */
export function cabTabLit(params, view) {
  return cabIsOn(params) && !cabBypassed(view);
}

/* ---- pedal globals (SETUP > PEDAL); keys and ranges match the hub's `global` op ---- */
export const GLOBAL_CONTROLS = [
  { key: "master_volume", label: "Master volume", kind: "range", min: 0, max: 10, step: 0.1, unit: "" },
  { key: "input_trim", label: "Input trim", kind: "range", min: -15, max: 15, step: 0.5, unit: "dB" },
  { key: "tuning_ref", label: "Tuning ref", kind: "range", min: 415, max: 465, step: 1, unit: "Hz" },
  // Not "Global …": the CAB screen's GLOBAL BYPASS badge already means "cab sim off on the pedal" (UI UX review).
  { key: "bypass", label: "Pedal bypass", kind: "switch" },
  { key: "cab_bypass", label: "Cab sim bypass", kind: "switch" },
  { key: "direct_monitor", label: "Direct monitoring", kind: "switch" },
];

export function formatGlobal(key, value, lang = "en") {
  if (value === null || value === undefined) return "—";
  if (typeof value === "boolean") return t(value ? "sw.on" : "sw.off", {}, lang);
  if (key === "master_volume") return value.toFixed(1);
  if (key === "input_trim") return `${value > 0 ? "+" : ""}${value.toFixed(1)} dB`;
  if (key === "tuning_ref") return `${Math.round(value)} Hz`;
  return String(value);
}

/**
 * Text to confirm before sending, or null: the switches that change the whole sound (UI UX review).
 * Direct monitoring off mutes the ToneX while the phone (USB) is attached; pedal bypass on sends the dry signal;
 * cab sim bypass changes the sound either way (into a PA it must be off, into a real cab it must be on).
 */
export function globalConfirmText(key, newValue, lang = "en") {
  if (key === "direct_monitor" && newValue === false) return t("confirm.directOff", {}, lang);
  if (key === "bypass" && newValue === true) return t("confirm.bypassOn", {}, lang);
  if (key === "cab_bypass") return t(newValue ? "confirm.cabBypassOn" : "confirm.cabBypassOff", {}, lang);
  return null;
}

/** The red button of that question. */
export function globalConfirmYes(newValue, lang = "en") {
  return t(newValue ? "btn.turnOn" : "btn.turnOff", {}, lang);
}

/** Did the pedal report back what we sent? Numbers match within half a step (float32 read-backs). */
export function globalMatches(sent, seen, step = 0) {
  if (seen === null || seen === undefined) return false;
  if (typeof sent === "boolean") return sent === seen;
  return Math.abs(seen - sent) < step / 2 + 1e-9;
}

/** A view must not move the control the user is holding (activeKey), only the others. */
export function shouldApplyGlobal(activeKey, key) {
  return activeKey !== key;
}
// ---------------------------------------------------------------------------
// SETUP > About > Licenses: the license files NOTICE.md names, in order of first mention, once each.
// ---------------------------------------------------------------------------
export function legalFiles(noticeText) {
  return [...new Set(noticeText.match(/licenses\/[\w.-]+\.txt/g) || [])];
}

// ---------------------------------------------------------------------------
// SETUP > Backup (M4): read a picked file in the page before anything is sent; the hub validates it fully.
// ---------------------------------------------------------------------------
const notABackup = (lang) => ({ ok: false, error: t("backup.notBackup", {}, lang) });
const isPlainObject = (x) => x !== null && typeof x === "object" && !Array.isArray(x);

export function summarizeBackup(text, lang = "en") {
  let data;
  try { data = JSON.parse(text); } catch (e) { return notABackup(lang); }
  if (!isPlainObject(data)) return notABackup(lang);
  const snaps = data.snapshots ?? {}, map = data.pc_map ?? {};
  if (!isPlainObject(snaps) || !isPlainObject(map)) return notABackup(lang);
  return { ok: true, rows: Object.keys(snaps).length, map: Object.keys(map).length,
           savedAt: typeof data.saved_at === "string" ? data.saved_at : null };
}


// ---- gig silence (2026-11-16): the phone hub adds view.phone; the PC hub has none, so its SETUP stays as it was.

/** Whether the page should take a screen wake lock: not on the phone, which holds the screen only while the ToneX is in. */
export function pageHoldsScreen(view) {
  return !(view && view.phone);
}

/** SETUP > Hub > Keep awake. The phone keeps the screen on itself while the ToneX is plugged in. */
export function keepAwakeText(view, wakeStatus, lang = "en") {
  if (view && view.phone) return t("wake.phone", {}, lang);
  return t(wakeStatus === "held" ? "wake.held" : wakeStatus === "unavailable" ? "wake.unavailable"
    : wakeStatus === "denied" ? "wake.denied" : "wake.tap", {}, lang);
}

// ---- Gig ready rows (phone only). UI UX review 2026-11-17: one line of [label] [short status] [button], tone ok
// (green) / warn (amber) / idle (grey), and a small note below when there is something to explain. Null on the PC hub.
const row = (status, tone, note = null, button = null) => ({ status, tone, note, button });
// Gig silence's choice row: the page draws [Silent | Normal] with `mode` lit; no status word, no button
const choice = (mode, tone, note) => ({ status: null, tone, note, button: null, mode });
// a row whose texts are dictionary keys: status, note and button label looked up in `lang`
const krow = (lang, status, tone, note = null, button = null) =>
  row(t(status, {}, lang), tone, note && t(note, {}, lang), button && { label: t(button[0], {}, lang), op: button[1] });

/** Gig ready > Gig silence. */
export function silenceRow(view, lang = "en") {
  const s = view && view.phone && view.phone.silence;
  if (!s) return null;
  if (view.demo === true) return row(null, "idle", t("demo.silenceNote", {}, lang));   // never on in the demo (spec §3.6)
  switch (s) {
    // SETUP > Gig silence can be switched off and on (user 2026-11-17)
    // on / off (unplugged) / disabled: a [Silent | Normal] choice (user 2026-11-16) instead of status + button
    case "on": return choice("silent", "ok", null);
    case "off": return choice("silent", "idle", t("gr.silence.unpluggedNote", {}, lang));
    case "disabled": return choice("normal", "idle", t("gr.silence.disabledNote", {}, lang));
    case "needs_access": return krow(lang, "gr.needsAccess", "warn", null, ["btn.allow", "silence_access"]);
    // the app never switches a paused rule back on by itself
    case "paused": return krow(lang, "gr.paused", "warn", "gr.silence.pausedNote", ["btn.silenceAgain", "silence_resume"]);
    case "failed": return krow(lang, "gr.failed", "warn", "gr.seeLog", ["btn.tryAgain", "silence_resume"]);
    case "rule_off": return krow(lang, "gr.silence.ruleOff", "warn", "gr.silence.ruleOffNote");
    default: return row(s, "warn");
  }
}

/**
 * The Foot dot: "off", "wait" (linked, no press heard yet: press once to confirm) or "on". Only the phone hub reports
 * presses (view.phone.foot_heard), so the PC hub keeps its two states.
 */
export function footState(view) {
  if (!(view && view.connected && view.connected.midi)) return "off";
  return view.phone && view.phone.foot_heard === false ? "wait" : "on";
}

/**
 * SETUP > Connections > Footswitch: one line, never wrapped (user 2026-11-17: "한 번 밟아 / 확인" looked bad). The press
 * hint is a note below; the battery is in the header already.
 */
export function footRow(view, lang = "en") {
  const dot = footState(view);
  if (dot === "off") return { dot, text: t("conn.notFound", {}, lang), note: null };
  return { dot, text: "Chocolate Plus", note: dot === "wait" ? t("conn.pressOnce", {}, lang) : null };
}

/** The header's footswitch battery. Low (20% or less) turns the % red: no warning bar for it (user 2026-11-17). */
export const FOOT_BATTERY_LOW = 20;
export function footBattery(view) {
  const b = view && view.battery;
  if (b == null) return { text: "", low: false };
  return { text: b + "%", low: b <= FOOT_BATTERY_LOW };
}

/**
 * Android Back (review 2026-11-17 P0): what to close, top layer first — an input being typed in, a sheet, gig mode,
 * a tab other than the EDITOR — or null when nothing is open (the app then goes to the background).
 */
export function backAction({ input, sheet, gig, tab }) {
  if (input) return "input";
  if (sheet) return "sheet";
  if (gig) return "gig";
  return tab && tab !== "editor" ? "tab" : null;
}

/** The largest whole font size from max down to min for which fits(size) is true; min if none (user 2026-11-17: names
 * shrink to fit their box instead of ending in "…"). */
export function fitFontSize(fits, max, min) {
  for (let s = max; s > min; s--) if (fits(s)) return s;
  return min;
}

/* ---- Demo mode and tutorial (spec docs/superpowers/specs/2026-11-17-demo-mode-and-tutorial-design.md §5.2) ---- */

/** [Try the demo]: the phone app only (the PC hub has no demo), while offered and not already in the demo. */
export function demoOfferShown(view) {
  return !!(view && view.phone && view.phone.demo_offer !== false && view.demo === false);
}

/** "ToneX connected — demo ended": only on the step from a demo view to a real one that says so. The hub keeps
 * demo_ended on every later view, and a page opened after the fact must not show it. */
export function demoEndedNotice(prev, view) {
  return !!(prev && prev.demo === true && view && view.demo === false && view.demo_ended === "connected");
}

/** The tutorial opens by itself once: a phone hub, a real (not demo) view, nothing stored yet, not seen before. */
export function tutorialAutoShow(view, seen) {
  return !seen && !!view && !!view.phone && view.demo === false && !(view.snapshots || []).length;
}

/** An open "End the demo?" sheet is stale once the demo is over by other means (review 2026-11-17). */
export function demoAskStale(prev, view) {
  return !!(prev && prev.demo === true && view && view.demo !== true);
}

/** The tutorial's last-card [Try the demo]: only while a demo can start, redrawn on every view (review 2026-11-17). */
export function tutDemoShown(view) {
  return demoOfferShown(view) && !(view.connected && view.connected.pedal);
}

/** SETUP's top demo row (review 2026-11-17 #7): in the demo (to end it), or while a demo can start. Never a greyed
 * button with a ToneX connected. */
export function setupDemoShown(view) {
  return !!(view && view.phone) && (view.demo === true || tutDemoShown(view));
}

/** Android Back in the tutorial: the card before, or null on the first card (close it). */
export function tutBack(idx) {
  return idx > 0 ? idx - 1 : null;
}

/** The tutorial's cards, in order (spec §3.9): text keys in i18n.js. */
export const TUTORIAL_CARDS = ["usb", "foot", "presets", "editor", "gig", "silence"]
  .map((k) => ({ key: k, title: `tut.${k}.title`, text: `tut.${k}.text` }));

/** The hub row and header dot: the PC hub only. In the phone app the page and the hub are one app (user 2026-11-17). */
export function showsHub(view) {
  return !!view && !view.phone;
}


/** Gig ready > ToneX USB (view.phone.usb: allowed / not_allowed / absent). */
export function usbRow(view, lang = "en") {
  const p = view && view.phone;
  const u = p && p.usb;
  if (!u) return null;
  if (u === "absent") return krow(lang, "gr.usb.absent", "idle");
  if (u === "not_allowed") return krow(lang, "gr.notAllowed", "warn", null, ["btn.allow", "usb_allow"]);
  // The permission only, not Always open / asks each time (user 2026-11-17): the app cannot read whether Always open
  // was ticked (view.phone.usb_auto is a guess), and a gig needs the permission, not the convenience. Android hides the
  // Always open box for an audio-capture USB device unless the app holds the microphone permission: that gets a hint.
  // Allowed shows no row (user 2026-11-17): only the hint, with no status word, when the microphone is missing.
  if (p.mic === false) return row(null, "idle", t("gr.usb.micNote", {}, lang), { label: t("btn.allow", {}, lang), op: "usb_remember" });
  return null;
}

/** Gig ready > Bluetooth: the permission the footswitch needs. */
export function bluetoothRow(view, lang = "en") {
  const b = view && view.phone && view.phone.bluetooth;
  if (!b) return null;
  if (b !== "allowed") return krow(lang, "gr.notAllowed", "warn", "gr.bt.cantConnect", ["btn.allow", "bt_allow"]);
  // No footswitch saved or paired yet: the app scans for one (first use, 2026-11-17); pairing works too.
  if (view.phone.foot_known === false) return krow(lang, "gr.bt.noFoot", "warn", "gr.bt.noFootNote", ["btn.pair", "bt_pair"]);
  return null;   // allowed: nothing to do, no row (user 2026-11-17)
}

/**
 * The one header bar (UI UX review 2026-11-17: stacked bars pushed the editor off the screen). Most urgent first:
 * hub offline, then a ToneX the app may not open (it explains the missing pedal and has a fix), pedal missing, the
 * store unreadable, an unfinished Chocolate setup. Red for a lost link, amber for "needs setting up". Gig silence is
 * not here (user 2026-11-17): SETUP shows its state.
 */
export function headerBar(view, offline, lang = "en", closed = new Set()) {
  const kind = barKinds(view, offline).find((k) => !closed.has(k.kind));
  return kind ? { kind: kind.kind, text: t("bar." + kind.kind, {}, lang), tone: kind.tone } : null;
}

/** Every bar that applies now, most urgent first. Offline: only the hub one (the view is stale). */
function barKinds(view, offline) {
  if (offline) return [{ kind: "hub", tone: "danger" }];
  // the demo must always show (spec 2026-11-17 §3.2): first after a lost hub, and it has no ✕ (the page hides it)
  if (view && view.demo === true) return [{ kind: "demo", tone: "demo" }];
  const out = [], add = (kind, tone) => out.push({ kind, tone });
  const p = (view && view.phone) || {};
  const pedal = !!(view && view.connected && view.connected.pedal);
  if (p.usb === "not_allowed") add("usb", "warn");
  if (view && view.connected && !pedal) add("pedal", "danger");
  if (view && view.store_error) add("store", "warn");
  const c = p.chocolate;
  if (c && c.pending && !CHOC_RUNNING.has(c.state)) add("chocolate", "warn");
  return out;
}

/**
 * The bar's ✕ (user 2026-11-17): the kinds closed by the user that still apply. A cleared problem is forgotten, so it
 * shows again if it comes back. While offline nothing is forgotten: a short hub drop must not bring closed bars back.
 */
export function keepClosed(closed, view, offline) {
  if (offline) return new Set(closed);
  const now = new Set(barKinds(view, false).map((k) => k.kind));
  return new Set([...closed].filter((k) => now.has(k) && k !== "demo"));   // the demo band cannot be closed
}

/* ---- SETUP > Chocolate (spec 2026-11-16): write the XoneX layout to the footswitch over Bluetooth. Phone only. ---- */
const CHOC_RUNNING = new Set(["backing_up", "writing", "verifying"]);


/** The SETUP > Chocolate row (view.phone.chocolate), or null on the PC hub. Its note has one line per fact. */
export function chocolateRow(view, lang = "en") {
  const c = view && view.phone && view.phone.chocolate;
  if (!c) return null;
  const T = (k, p = {}) => t(k, p, lang);
  const write = (key) => ({ label: T(key), op: "chocolate_write" });
  const layout = T("choc.layout");
  let r;
  switch (c.state) {
    case "backing_up": return row(T("choc.saving"), "idle");
    case "writing": return row(T("choc.writing", { pct: Math.round((100 * c.sent) / (c.total || 1)) }), "idle");
    case "verifying": return row(T("choc.checking"), "idle");
    case "done": r = row(T("choc.done"), "ok", null, write("btn.write")); break;
    case "failed": r = row(T("gr.failed"), "warn", c.error, write("btn.tryAgain")); break;   // c.error: the hub's English detail
    case "ask_no_backup": r = row(T("choc.noBackup"), "warn", c.error, { label: T("btn.writeAnyway"), op: "chocolate_write_nobackup" }); break;
    default: r = c.pending ? row(T("choc.unfinished"), "warn", layout, write("btn.tryAgain"))
      : row(T("choc.notWritten"), "idle", layout, write("btn.write"));
  }
  const lines = [r.note];
  if (c.backup) lines.push(T("choc.oldSettings", { file: `Download/XoneX hub/${c.backup}` }));
  lines.push(chocolateFirmwareNote(c, lang));
  if (!(view.connected && view.connected.midi)) {   // keep why it failed and where the original is (phone check)
    lines.push(T("choc.connectFoot"));
    r.button = null;
  }
  if (view.demo === true) { lines.push(T("demo.chocNote")); r.button = null; }   // the hub refuses it (spec §3.6)
  r.note = lines.filter(Boolean).join("\n") || null;
  return r;
}

function chocolateFirmwareNote(c, lang = "en") {
  if (!c.device || c.known !== false) return null;
  return c.device === "unknown version" ? t("choc.fwUnknown", {}, lang) : t("choc.fwUntested", { fw: c.device }, lang);
}

/** The sheet a Chocolate row button opens, and the message its yes sends. */
export function chocolateConfirm(op, view = null, lang = "en") {
  const T = (k, p = {}) => t(k, p, lang);
  if (op === "chocolate_write_nobackup") {
    return { title: T("choc.sheet.noBackupTitle"), text: T("choc.sheet.noBackupText"),
      yes: T("btn.writeAnyway"), msg: { op: "chocolate_write", skip_backup: true } };
  }
  const c = view && view.phone && view.phone.chocolate;
  const firmware = c && c.device && c.known === false ? " " + T("choc.sheet.fw", { fw: c.device }) : "";
  return { title: T("choc.sheet.title"), text: T("choc.sheet.text") + firmware, yes: T("btn.write"), msg: { op: "chocolate_write" } };
}


export function importConfirmText(nowRows, s, lang = "en") {
  const rows = (n) => t(n === 1 ? "import.row1" : "import.rows", { n }, lang);
  const saved = s.savedAt ? t("import.saved", { at: `${s.savedAt.slice(0, 10)} ${s.savedAt.slice(11, 16)}` }, lang) : "";
  return t("import.confirm", { now: rows(nowRows), file: rows(s.rows), saved }, lang);
}
