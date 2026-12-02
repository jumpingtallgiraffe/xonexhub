/* Landing page simulator, shared by index.html and ko/index.html.
   The phone runs the real XoneX hub UI (app/index.html, a copy of tonex_hub/static with a mock hub in app/mock-hub.js).
   This file builds the rig around that phone (coach, Chocolate Plus, readout), drives the app's own tab buttons as
   the copy scrolls, runs the gig silence comparison and the copy buttons. Vanilla JS. */
(() => {
  "use strict";
  const root = document.documentElement;
  const KO = root.lang === "ko";
  const BASE = KO ? "../" : "";
  const IMG = BASE + "img/";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const desk = matchMedia("(min-width: 1080px)");
  const APP_W = 384;   // CSS px width of the Galaxy A15 the store screenshots come from; the app is drawn at it and scaled

  /* ===== strings: demo microcopy; holdChange is the app's own hint (i18n.js hint.gigHold), used to spot a tap ===== */
  const STR = {
    en: {
      demo: "Demo", frame: "XoneX hub app, demo", holdChange: "Hold to change",
      r: { playing: "Playing", group: "Footswitch group", vol: "Master volume", locked: "Locked", unlocked: "Unlocked", silence: "Gig silence",
        waiting: "Waiting for A to D", kept: "Messages come in, the amp stays quiet", went: "The message ping blasted out of the amp" },
      silent: "Silent", normal: "Normal", notifApp: "", notif: "New message", notify: "Send a notification", real: "Real screenshot",
      pedal: "Chocolate Plus footswitch, demo", grpDown: "A+B, group down", grpUp: "C+D, group up", group: "Group",
      setDone: "Set done.", again: "Play again",
      steps: ["Tap 2B once. Nothing changes.", "Now hold 2B for the verse.", "Hold 2C for the chorus.", "Step to the next song with C+D.",
        "The sound stays. Now press A.", "Hold the lock to unlock the volume.", "Press − to bring it down.", "Tap the lock to lock it again.",
        "In the editor, turn any knob.", "Hold STORE to keep it on the pedal.", "Turn a knob again, then hold REVERT."],
    },
    ko: {
      demo: "데모", frame: "XoneX hub 앱 데모", holdChange: "꾹 눌러 바꿔요",
      r: { playing: "지금 소리", group: "풋스위치 그룹", vol: "마스터 볼륨", locked: "잠김", unlocked: "풀림", silence: "공연 무음",
        waiting: "A~D를 기다리는 중", kept: "카톡이 와도 앰프는 조용해요", went: "카톡 소리가 앰프로 그대로 터졌어요" },
      silent: "무음", normal: "평소대로", notifApp: "카톡", notif: "새 메시지", notify: "알림 보내기", real: "실제 스크린샷",
      pedal: "초콜릿 플러스 풋스위치 데모", grpDown: "A+B 같이 누르기, 그룹 내림", grpUp: "C+D 같이 누르기, 그룹 올림", group: "그룹",
      setDone: "세트 끝.", again: "다시 하기",
      steps: ["2B를 톡 눌러 보세요. 안 바뀝니다.", "이제 2B를 꾹 눌러 벌스로 가요.", "2C를 꾹 눌러 코러스로 갑니다.", "다음 곡은 C+D를 같이 눌러 넘겨요.",
        "소리는 그대로입니다. 이제 A를 밟아요.", "자물쇠를 꾹 눌러 볼륨을 풀어요.", "−를 눌러 볼륨을 내립니다.", "자물쇠를 톡 눌러 다시 잠가요.",
        "편집 화면에서 노브를 하나 돌려 보세요.", "저장을 꾹 눌러 페달에 남겨요.", "노브를 한 번 더 돌린 뒤 되돌리기를 꾹 눌러요."],
    },
  };
  const s = STR[KO ? "ko" : "en"];
  const label = (row) => Math.floor(row / 4) + 1 + "ABCD"[row % 4];

  /* ===== copy buttons in the join steps (before the rig: they work even if the rig cannot) ===== */
  document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    const url = b.dataset.copy, lbl = b.querySelector("span"), was = b.dataset.label || lbl.textContent;
    b.dataset.label = was;
    let ok = false;
    try { await navigator.clipboard.writeText(url); ok = true; } catch (_) {
      const ta = document.createElement("textarea"); ta.value = url; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); try { ok = document.execCommand("copy"); } catch (__) { ok = false; } ta.remove();
    }
    if (!ok) return;
    lbl.textContent = b.dataset.done; b.classList.add("ok");
    setTimeout(() => { lbl.textContent = was; b.classList.remove("ok"); }, 1800);
  }));

  /* ===== the rig ===== */
  const rig = document.getElementById("rig");
  if (!rig) return;

  const ICON = {
    msg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/></svg>',
    bellOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 9.5-4.9M18 11v5l2 2H8"/><path d="M10 21h4M3 3l18 18"/></svg>',
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10 18.5h4"/></svg>',
  };

  rig.innerHTML = `
  <div class="coach" data-v="coachBox" tabindex="-1"><span class="demo-tag">${s.demo}</span><span class="coach-n" data-v="coachN"></span><p data-v="coach"></p><button class="btn btn--sm again" type="button" data-again hidden>${s.again}</button></div>
  <div class="phone" data-v="phone">
    <div class="screen">
      <div class="app" data-v="app">
        <iframe data-v="frame" title="${s.frame}" src="${BASE}app/index.html"></iframe>
        <img class="real" data-v="real" alt="" hidden>
      </div>
      <span class="handle" aria-hidden="true"></span>
      <div class="notif" data-v="notif" aria-hidden="true"><span class="ic">${ICON.msg}</span><span class="ntx">${s.notifApp ? `<b>${s.notifApp}</b>` : ""}<span>${s.notif}</span></span><span class="snd" data-v="notifSnd"></span></div>
    </div>
  </div>
  <div class="choc" role="group" aria-label="${s.pedal}">
    <div class="choc-l"><span class="choc-name">Chocolate Plus<small>${s.demo}</small></span>
      <div class="choc-grp"><button class="grp" type="button" data-g="-1" aria-label="${s.grpDown}" aria-keyshortcuts="["><span class="chord">A+B</span><kbd>[</kbd></button>
        <div class="led" data-v="led" aria-hidden="true"><b data-v="disp">02A</b></div>
        <button class="grp" type="button" data-g="1" aria-label="${s.grpUp}" aria-keyshortcuts="]"><span class="chord">C+D</span><kbd>]</kbd></button></div></div>
    <div class="choc-sw">${"ABCD".split("").map((c, k) => `<button class="sw" type="button" data-k="${k}" aria-keyshortcuts="${k + 1}"><span class="cap"></span><b>${c}</b><kbd>${k + 1}</kbd></button>`).join("")}</div>
  </div>
  <div class="side">
    <dl class="readout">
      <div><dt>${s.r.playing}</dt><dd data-v="rPlay"></dd></div>
      <div><dt>${s.r.group}</dt><dd><span data-v="rGroup"></span><em data-v="rWait"></em></dd></div>
      <div><dt>${s.r.vol}</dt><dd data-v="rVol"></dd></div>
      <div><dt>${s.r.silence}</dt><dd><span data-v="rSil"></span><em data-v="rNotif"></em></dd></div>
    </dl>
    <div class="side-btns">
      <button class="sbig" type="button" data-notify>${ICON.bell}<span>${s.notify}</span></button>
      <button class="sbig" type="button" data-real aria-pressed="false">${ICON.eye}<span>${s.real}</span></button>
    </div>
  </div>
  <p class="sr-only" aria-live="polite" data-v="live"></p>`;

  const $ = (sel, r = rig) => r.querySelector(sel);
  const $$ = (sel, r = rig) => Array.from(r.querySelectorAll(sel));
  const V = (k) => $(`[data-v="${k}"]`);
  const setText = (k, t) => { const el = V(k); if (el && el.textContent !== t) el.textContent = t; };
  const appEl = V("app"), frame = V("frame"), phoneEl = V("phone");

  /* the app is drawn at 384 CSS px and scaled into the phone's screen (below its status strip), so it lays out as on a phone */
  function fit() {
    const w = appEl.clientWidth, h = appEl.clientHeight;
    if (!w || !h) return;
    const k = w / APP_W;
    frame.style.transform = `scale(${k})`;
    frame.style.height = `${Math.ceil(h / k)}px`;
  }
  if ("ResizeObserver" in window) new ResizeObserver(fit).observe(appEl);
  fit();

  /* ===== state on the page: the pedal's own group and last letter, the coach's step, the overlay ===== */
  const ui = { group: 2, letter: 0, step: 0, real: false, screen: "gig", unlocked: false };
  let app = null;    // { win, doc, mock } once the frame's mock hub is ready
  let view = null;   // the hub's last state view
  const playingGroup = () => (view ? Math.floor(view.row / 4) + 1 : 2);

  let liveTimer = 0;
  function say(t) { const el = V("live"); el.textContent = ""; clearTimeout(liveTimer); liveTimer = setTimeout(() => { el.textContent = t; }, 60); }

  /* ===== the coach's short gig: each step is done when its check passes on an event ===== */
  const STEPS = [
    (e) => e.type === "hint" && e.key === "gigHold",
    (e) => e.type === "view" && e.next.row === 5,
    (e) => e.type === "view" && e.next.row === 6,
    (e) => e.type === "group" && ui.group !== playingGroup(),
    (e) => e.type === "press",
    (e) => e.type === "lock" && e.unlocked,
    (e) => e.type === "view" && !!e.prev && e.next.globals.master_volume < e.prev.globals.master_volume,
    (e) => e.type === "lock" && !e.unlocked,
    // 9 to 11 run in the editor, on the mock hub's own events: a knob change (set), a finished STORE (write), a change then a finished REVERT
    (e) => e.type === "view" && op(e) === "set",
    (e) => e.type === "view" && op(e) === "write",
    (e) => { if (e.type === "view" && op(e) === "set") ui.turned = true; return e.type === "view" && op(e) === "revert" && ui.turned; },
  ];
  const op = (e) => (e.info && e.info.op) || "";
  const EDIT_FROM = 8;   // from step 9 the coach keeps the app on its EDITOR tab
  const editing = () => ui.step >= EDIT_FROM && ui.step < STEPS.length;
  function event(e) {
    if (ui.step >= STEPS.length || !STEPS[ui.step](e)) return;
    ui.step++;
    if (ui.step === EDIT_FROM) { ui.turned = false; showScreen("editor"); }
    renderSteps();
    say(ui.step < STEPS.length ? s.steps[ui.step] : s.setDone);
  }

  /* ===== the app frame: wait for its mock hub, then listen ===== */
  frame.addEventListener("load", async () => {
    let win, doc;
    try { win = frame.contentWindow; doc = frame.contentDocument; } catch (_) { return; }   // not same origin: the app still runs, unlinked
    if (!win || !doc || !win.XoneXMock) return;
    await win.XoneXMock.ready;
    app = { win, doc, mock: win.XoneXMock };
    view = app.mock.view();
    app.mock.subscribe(onView);
    const hint = doc.getElementById("hint"), gig = doc.getElementById("gig");
    new MutationObserver(() => {
      if (!hint.classList.contains("hidden") && hint.textContent === s.holdChange) event({ type: "hint", key: "gigHold" });
    }).observe(hint, { attributes: true, attributeFilter: ["class"], childList: true, characterData: true, subtree: true });
    ui.unlocked = gig.classList.contains("vol-unlocked");
    new MutationObserver(() => {
      const u = gig.classList.contains("vol-unlocked");
      if (u !== ui.unlocked) { ui.unlocked = u; event({ type: "lock", unlocked: u }); }
      render();
    }).observe(gig, { attributes: true, attributeFilter: ["class"] });
    new MutationObserver(renderReal).observe(doc.body, { attributes: true, attributeFilter: ["data-tab"] });
    win.addEventListener("scroll", () => { if (ui.real) renderReal(); }, { passive: true });
    doc.addEventListener("keydown", pedalKeys);
    // desktop: the copy drives the pinned phone, so a mouse wheel over the phone scrolls the page, never the app inside
    doc.addEventListener("wheel", (e) => {
      if (!desk.matches || e.ctrlKey || !e.deltaY) return;
      e.preventDefault();
      const px = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      window.scrollBy({ top: px, left: 0, behavior: "instant" });
    }, { passive: false });
    showScreen(ui.screen);
    hushFromApp();
    render();
  });

  function onView(v, info) {
    if (info && info.op === "buzz") { buzz(); return; }
    if (!v) return;
    const prev = view;
    view = v;
    if (prev && prev.row !== v.row) {
      say(`${label(v.row)} ${v.name}`);
      const el = V("rPlay"); el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
    }
    if (!prev || prev.phone.silence !== v.phone.silence) hushFromApp();
    event({ type: "view", prev, next: v, info });
    render();
  }

  function buzz() {   // the app's "done" buzz on a finished hold: the phone gives a small shake
    if (reduced.matches) return;
    phoneEl.classList.remove("buzz"); void phoneEl.offsetWidth; phoneEl.classList.add("buzz");
  }

  /** Switch the app by its own buttons: GIG opens the gig screen, the others are tabs. */
  function showScreen(name) {
    ui.screen = name;
    if (!app) return;
    const d = app.doc, el = (id) => d.getElementById(id);
    const gigOn = !el("gig").classList.contains("hidden");
    if (name === "gig") { if (!gigOn) el("tab-gig").click(); renderReal(); return; }
    if (gigOn) el("gig-exit").click();
    const tab = name.startsWith("setup") ? "setup" : name;
    if (d.body.dataset.tab !== tab) el("tab-" + tab).click();
    if (tab === "setup") {
      const h = el("setup-conn").previousElementSibling, head = d.querySelector("header");
      const top = name === "setup-lower" ? Math.max(0, h.getBoundingClientRect().top + app.win.scrollY - head.offsetHeight - 20) : 0;
      app.win.scrollTo({ top, behavior: reduced.matches ? "auto" : "smooth" });
    }
    renderReal();
  }
  function appScreen() {
    if (!app) return ui.screen;
    const d = app.doc;
    if (!d.getElementById("gig").classList.contains("hidden")) return "gig";
    const t = d.body.dataset.tab || "editor";
    if (t !== "setup") return t;
    return d.getElementById("setup-conn").previousElementSibling.getBoundingClientRect().top < app.win.innerHeight * 0.5 ? "setup-lower" : "setup-top";
  }

  /* ===== render ===== */
  function render() {
    const pending = !!view && ui.group !== playingGroup();
    setText("disp", `0${ui.group}${"ABCD"[ui.letter]}`);
    V("led").classList.toggle("pending", pending);
    sws.forEach((c, i) => c.classList.toggle("is-lit", i === ui.letter));
    setText("rGroup", String(ui.group)); setText("rWait", pending ? s.r.waiting : "");
    if (view) {
      setText("rPlay", `${label(view.row)} ${view.name}`);
      const vol = view.globals && view.globals.master_volume != null ? view.globals.master_volume.toFixed(1) : "";
      setText("rVol", `${vol} ${ui.unlocked ? s.r.unlocked : s.r.locked}`);
      setText("rSil", view.phone.silence === "on" ? s.silent : s.normal);
    }
    renderReal();
    renderSteps();
  }

  function renderSteps() {
    const done = ui.step >= STEPS.length;
    setText("coachN", done ? "" : `${ui.step + 1}/${STEPS.length}`);
    setText("coach", done ? s.setDone : s.steps[ui.step]);
    $$("[data-again]").forEach((el) => { el.hidden = !done; });
  }

  /* real screenshot overlay: the matching capture of the current app screen */
  const SHOTS = { gig: "1-gig", presets: "2-presets", editor: "3-editor", "setup-top": "4-setup", "setup-lower": "5-chocolate" };
  function renderReal() {
    const img = V("real");
    $("[data-real]").setAttribute("aria-pressed", String(ui.real));
    if (!ui.real) { img.hidden = true; return; }
    const shot = SHOTS[appScreen()] || SHOTS.gig;
    const base = `${IMG}${KO ? "ko" : "en"}-${shot}`;
    if (img.dataset.k !== base) {
      const twin = document.querySelector(`img:not(.real)[src$="${shot}-480.webp"]`);   // the page's own copy carries the alt text
      img.alt = twin ? twin.alt : "";
      img.dataset.k = base; img.src = `${base}-480.webp`; img.srcset = `${base}-480.webp 480w, ${base}-960.webp 960w`; img.sizes = "360px";
    }
    img.hidden = false;
  }

  /* ===== the Chocolate Plus: A to D send program #(4 x group + letter); A+B and C+D only step the pedal's group ===== */
  const sws = $$(".sw");
  const down = (els) => els.forEach((el) => { el.classList.add("hit"); setTimeout(() => el.classList.remove("hit"), 160); });
  function fire(k) {
    ui.letter = k;
    if (app) app.mock.program((ui.group - 1) * 4 + k);   // 1A = #1 ... 5D = #20; the phone follows
    event({ type: "press", k });
    render();
  }
  function stepGroup(dir) {
    ui.group = ((ui.group - 1 + dir + 5) % 5) + 1;   // 5 groups, wraps
    down(dir < 0 ? [sws[0], sws[1]] : [sws[2], sws[3]]);
    event({ type: "group" });
    render();
    say(`${s.group} ${ui.group}`);
  }
  /* two switches of a pair pressed within 140 ms count as the chord, as on the pedal */
  let pendingSw = null;
  function press(k) {
    down([sws[k]]);
    if (pendingSw && pendingSw.k === (k ^ 1)) { clearTimeout(pendingSw.timer); pendingSw = null; stepGroup(k < 2 ? -1 : 1); return; }
    if (pendingSw) { clearTimeout(pendingSw.timer); const p = pendingSw.k; pendingSw = null; fire(p); }
    pendingSw = { k, timer: setTimeout(() => { pendingSw = null; fire(k); }, 140) };
  }
  sws.forEach((c, k) => {
    c.addEventListener("pointerdown", (e) => { if (e.button === 0) press(k); });
    c.addEventListener("click", (e) => { if (e.detail === 0) press(k); });   // keyboard and switch access
    c.addEventListener("contextmenu", (e) => e.preventDefault());
  });
  $$("[data-g]").forEach((b) => b.addEventListener("click", () => { down([b]); stepGroup(+b.dataset.g); }));
  // keys: 1 to 4 press A to D, [ and ] step the footswitch group (also while the app in the phone has focus)
  function pedalKeys(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const t = e.target;
    if (t && t.closest && t.closest("input, textarea, select, [contenteditable], [role='slider'], summary")) return;
    const k = "1234".indexOf(e.key);
    if (k >= 0) { e.preventDefault(); press(k); return; }
    if (e.key === "[" || e.key === "]") { e.preventDefault(); stepGroup(e.key === "]" ? 1 : -1); }
  }
  document.addEventListener("keydown", pedalKeys);

  /* ===== side: a phone notification over the app, and the real screenshot ===== */
  let notifTimer = 0;
  function notify() {
    const silent = !view || view.phone.silence === "on";
    const n = V("notif"); V("notifSnd").innerHTML = silent ? ICON.bellOff : ICON.bell;
    n.classList.remove("show"); void n.offsetWidth; n.classList.add("show");
    const msg = silent ? s.r.kept : s.r.went;
    setText("rNotif", msg); say(msg);
    clearTimeout(notifTimer); notifTimer = setTimeout(() => { n.classList.remove("show"); setText("rNotif", ""); }, 3200);
  }
  $("[data-notify]").addEventListener("click", notify);
  $("[data-real]").addEventListener("click", () => { ui.real = !ui.real; renderReal(); });

  // play again: the hub, the pedal and the app's lock back to the start
  $("[data-again]").addEventListener("click", () => {
    ui.step = 0; ui.group = 2; ui.letter = 0;
    if (app) {
      app.mock.reset();
      showScreen("gig");
      if (app.doc.getElementById("gig").classList.contains("vol-unlocked")) app.doc.getElementById("gig-lock").click();   // a tap locks
    }
    render(); say(s.steps[0]);
    V("coachBox").focus({ preventScroll: true });   // the button just hid itself: keep keyboard focus on the coach
  });

  /* ===== desktop: the copy drives the phone. The block in the middle of the viewport picks the app screen and lights up. ===== */
  const chapters = Array.from(document.querySelectorAll("[data-screen]"));
  let lastChapter = null;
  if ("IntersectionObserver" in window && chapters.length) {
    const io = new IntersectionObserver((entries) => {
      if (!desk.matches) return;
      entries.forEach((en) => {
        if (!en.isIntersecting || en.target === lastChapter) return;
        lastChapter = en.target;
        chapters.forEach((c) => c.classList.toggle("active", c === en.target));
        if (!editing()) showScreen(en.target.dataset.screen);   // the coach holds the editor during steps 9 to 11
      });
    }, { rootMargin: "-46% 0px -46% 0px" });
    chapters.forEach((c) => io.observe(c));
  }
  // phones and tablets: "Try it on the demo" switches the app and brings the phone into view
  document.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => {
    showScreen(b.dataset.go);
    rig.scrollIntoView({ behavior: reduced.matches ? "auto" : "smooth", block: "start" });
  }));

  /* ===== gig silence: Normal and Silent compared. It plays by itself each time it scrolls into view: one
     notification in Normal reaching the amp, then one in Silent kept out. Reduced motion: both outcomes, no motion. ===== */
  const hush = document.querySelector("[data-hush]");
  let hushSet = () => {};
  function hushFromApp() { if (view) hushSet(view.phone.silence === "on" ? "silent" : "normal", true); }
  if (hush) {
    const lanes = { normal: hush.querySelector('[data-lane="normal"]'), silent: hush.querySelector('[data-lane="silent"]') };
    const segBtns = Array.from(hush.querySelectorAll("[data-mode]"));
    const live = hush.querySelector("[data-hush-live]");
    const PLAY_MS = { normal: 1300, silent: 800 };   // the burst lands at about 0.5 s; the rest is the burst playing out
    let mode = "silent", timers = [], ran = false, playing = false;
    const motion = () => !reduced.matches;
    const clear = () => { timers.forEach(clearTimeout); timers = []; playing = false; Object.values(lanes).forEach((el) => el.classList.remove("is-running", "is-ringing")); };
    const outText = (w) => lanes[w].querySelector(".lane__out").textContent.trim();
    hushSet = (m, fromApp) => {
      mode = m;
      segBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
      Object.entries(lanes).forEach(([k, el]) => el.classList.toggle("is-active", k === m));
      if (!fromApp && app) app.mock.setSilence(m);   // the app's own Silent / Normal follows
    };
    const reset = (el) => el.classList.remove("is-shown", "is-running", "is-ringing");
    function play(w) {
      const el = lanes[w];
      if (!motion()) { el.classList.add("is-shown"); live.textContent = outText(w); return 0; }
      reset(el); void el.offsetWidth;
      el.classList.add("is-running", "is-ringing", "is-shown");
      timers.push(setTimeout(() => el.classList.remove("is-ringing"), 380));
      timers.push(setTimeout(() => { el.classList.remove("is-running"); live.textContent = outText(w); }, PLAY_MS[w]));
      return PLAY_MS[w];
    }
    function compare() {
      clear();
      if (!motion()) { Object.values(lanes).forEach((el) => el.classList.add("is-shown")); return; }
      Object.values(lanes).forEach(reset);
      playing = true;
      hushSet("normal");
      const t = play("normal");
      timers.push(setTimeout(() => { hushSet("silent"); const u = play("silent"); timers.push(setTimeout(() => { playing = false; }, u)); }, t + 700));
    }
    function applyMotion() {
      hush.classList.toggle("motion-off", !motion());
      if (!motion()) { clear(); Object.values(lanes).forEach((el) => { el.classList.remove("is-running", "is-ringing"); el.classList.add("is-shown"); }); }
      else if (!ran) Object.values(lanes).forEach(reset);   // the outcomes wait for their notification
    }
    applyMotion();
    reduced.addEventListener("change", applyMotion);
    hushSet("silent", true);
    // the toggle is the only control: each press sets the mode and plays its outcome at once
    segBtns.forEach((b) => b.addEventListener("click", () => { clear(); hushSet(b.dataset.mode); play(b.dataset.mode); }));
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        // every time the panel comes back into view: Normal, then Silent; never restarted while it plays
        if (!entries.some((en) => en.isIntersecting) || playing || !motion()) return;
        ran = true;
        compare();
      }, { threshold: 0.6 });
      io.observe(hush.querySelector(".hush__lanes"));
    }
  }

  render();
})();
