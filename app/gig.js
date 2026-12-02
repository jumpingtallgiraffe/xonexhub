// Gig mode (spec 2026-11-16-landscape-and-gig-mode-design.md): the preset, its number and the facts that can ruin a
// song, readable from 1-1.5 m. Pure: index.html draws it and owns the taps.
import { BLOCK_TABS, BLOCK_META, MODEL_LABELS, pcLabel, cabTabLit, footState, footBattery } from "./ui-core.js?v=20261202a";
import { t } from "./i18n.js?v=20261202a";   // same URLs as the page's imports: one module each

const NONE = "—";

/** What the gig screen shows for `view` (null before the first view). */
export function gigScreen(view, offline, lang = "en") {
  const v = view || {};
  const names = v.names || {};   // {row: name}: the hub sends rows 0-19 (an array works the same)
  const row = Number.isInteger(v.row) ? v.row : null;
  const p = (i) => (v.params && v.params.length > i ? v.params[i] : 0);
  const bank = row == null ? null : Math.floor(row / 4) * 4;
  const slots = [0, 1, 2, 3].map((i) => {
    const r = bank == null ? null : bank + i;
    const exists = r != null && names[r] != null;
    return { row: r, label: r == null ? NONE : pcLabel(r), name: exists ? names[r] || NONE : NONE, cur: r != null && r === row, exists };
  });
  const blocks = BLOCK_TABS.map((b) => {
    const meta = BLOCK_META[b.key];
    const on = b.key === "cab" ? cabTabLit(v.params, v) : p(b.power) >= 0.5;
    const labels = meta.model != null && b.key !== "cab" ? MODEL_LABELS[meta.model] : null;
    const type = on && labels ? labels[Math.round(p(meta.model))] ?? null : null;
    return { key: b.key, label: b.label.toUpperCase(), on, type, color: meta.color };
  });
  const pedal = !!(v.connected && v.connected.pedal);
  const footSt = footState(v), foot = footSt !== "off";   // "wait": linked, no press heard yet
  return {
    label: row == null ? NONE : pcLabel(row),
    num: row == null ? "" : "#" + (row + 1),   // as the header chip: "2A" over "#5"
    name: row != null && names[row] ? names[row] : NONE,
    slots, blocks,
    dots: { hub: !offline, pedal, foot: footSt },
    battery: v.battery ?? null,
    band: gigBand(v, offline, pedal, foot, lang),
    volume: v.globals && v.globals.master_volume != null ? v.globals.master_volume : null,
  };
}

function gigBand(v, offline, pedal, foot, lang) {
  // offline: the rest of the view is stale, so say only that
  if (offline) return { tone: "danger", text: t("gig.lost.hub", {}, lang) };
  const lost = [], warn = [];
  if (!pedal) lost.push(t("gig.lost.pedal", {}, lang));
  if (!foot) lost.push(t("gig.lost.foot", {}, lang));
  if (foot && footBattery(v).low) warn.push(t("gig.battery", { n: v.battery }, lang));   // a lost footswitch's battery is stale
  const s = v.phone && v.phone.silence;
  if (pedal && s && s !== "on" && v.demo !== true) warn.push(t("gig.silence", {}, lang));   // no ToneX: the silence state adds nothing; never on in the demo
  // the demo always shows, and first: a lost footswitch in the demo is about the demo (review 2026-11-17)
  const all = [...(v.demo === true ? [t("gig.demo", {}, lang)] : []), ...lost, ...warn];
  const tone = lost.length ? "danger" : v.demo === true ? "demo" : "warn";
  return all.length ? { tone, text: all.join(" · ") } : null;
}

/** Hold times (review 2026-11-17 P0): a tap that only brushes a slot or [−]/[+] does nothing mid-song. */
export const GIG_SLOT_HOLD_MS = 300;

/** SETUP turns that hold off (tester 11-22, user 12-02); `stored` is the page's "gigHold" value. On by default. */
export function gigSlotHoldOn(stored) {
  return stored !== "0";
}
/** Whether a click on a gig tile switches: keyboard / switch access always, a touch tap only with the hold off. */
export function gigSlotTapSwitches(holdOn, keyboard) {
  return keyboard || !holdOn;
}

/**
 * Master volume lock (user 2026-11-17, instead of a hold on [−]/[+]): a tap on the lock locks the volume, a hold
 * of GIG_UNLOCK_HOLD_MS unlocks it. A tap on a locked lock says how to unlock (an i18n key).
 */
export const GIG_UNLOCK_HOLD_MS = 800;
export function gigLockAfter(locked, gesture) {
  if (gesture === "hold") return { locked: false, hint: null };
  return { locked: true, hint: locked ? "gig.unlockHint" : null };
}

/** Master volume after one [−]/[+] step (dir -1 or 1): 0.1 a step (user 2026-11-17), 0-10. */
export function gigVolumeStep(value, dir) {
  if (value == null) return null;
  return Math.min(10, Math.max(0, Math.round(value * 10 + dir) / 10));
}
