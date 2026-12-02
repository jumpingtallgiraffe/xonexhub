// Korean / English texts for the hub page (spec docs/superpowers/specs/2026-11-16-language-switch-design.md).
// Pedal terms (knob, block and model names, Pre/Post, Sync, the BYPASS badge, the SETUP Pedal names) are not
// here: they stay English in both languages, like the TONEX pedal and IK's own apps.
// Keys are dotted by area; {name} placeholders are filled by t(). Korean: short, "~해요" for sentences.

export const STRINGS = {
  // header
  "hdr.store": { en: "Store", ko: "저장" },
  "hdr.revert": { en: "Revert", ko: "되돌리기" },
  "hdr.hub": { en: "Hub", ko: "허브" },
  "hdr.pedal": { en: "ToneX", ko: "ToneX" },
  "hdr.foot": { en: "Foot", ko: "페달" },

  // header bar (one at a time; Korean as short as the English)
  "bar.hub": { en: "HUB OFFLINE · reconnecting", ko: "허브 끊김 · 다시 연결 중" },
  "bar.usb": { en: "ToneX USB needs permission · tap", ko: "ToneX USB 허용 필요 · 탭" },
  "bar.pedal": { en: "TONEX NOT CONNECTED", ko: "ToneX 연결 안 됨" },
  "bar.store": { en: "Couldn't read stored values · tap", ko: "저장한 값을 읽지 못했어요 · 탭" },
  "bar.chocolate": { en: "Chocolate setup unfinished · tap", ko: "Chocolate 설정 미완료 · 탭" },
  "bar.close": { en: "Close", ko: "닫기" },
  "bar.demo": { en: "DEMO MODE · tap to end", ko: "데모 모드 · 탭해서 끝내기" },
  "gig.demo": { en: "DEMO MODE", ko: "데모 모드" },
  "demo.try": { en: "Try the demo", ko: "데모로 둘러보기" },
  "demo.end": { en: "End demo", ko: "데모 끝내기" },
  "demo.endTitle": { en: "End the demo?", ko: "데모를 끝낼까요?" },
  "demo.endText": { en: "What you changed in the demo is discarded and the app goes back to normal.", ko: "데모에서 바꾼 값은 사라지고 원래 앱 화면으로 돌아가요." },
  "demo.offerTitle": { en: "Try it without a ToneX", ko: "ToneX 없이 둘러보기" },
  "demo.offerText": { en: "Look around every screen with a demo — no ToneX One needed. Nothing you do there touches your real presets.", ko: "ToneX One 없이도 데모로 모든 화면을 둘러볼 수 있어요. 데모에서 한 일은 실제 프리셋에 남지 않아요." },
  "demo.ended": { en: "ToneX connected — demo ended", ko: "ToneX가 연결돼서 데모를 끝냈어요" },
  "demo.label": { en: "Demo mode", ko: "데모 모드" },
  "demo.offerLabel": { en: "Show demo buttons", ko: "데모 버튼 표시" },
  "demo.backupLabel": { en: "Export · Import", ko: "내보내기 · 가져오기" },
  "demo.on": { en: "On", ko: "켬" },
  "demo.off": { en: "Off", ko: "끔" },
  "demo.offerNote": { en: "Off hides the demo buttons. It turns off by itself once a ToneX has been connected.", ko: "끄면 데모 버튼이 숨겨져요. ToneX를 한 번 연결하면 저절로 꺼져요." },
  "demo.silenceNote": { en: "Not in the demo. With a ToneX connected, it keeps phone sounds out of the PA during a gig.", ko: "데모에서는 켜지지 않아요. ToneX를 연결하면 공연 중 폰 소리가 PA로 나가지 않게 막아요." },
  "demo.chocNote": { en: "Can't be set up during the demo", ko: "데모 중에는 설정할 수 없어요" },
  "demo.backupNote": { en: "Backups are off during the demo", ko: "데모 중에는 백업을 쓸 수 없어요" },
  "tut.skip": { en: "Skip", ko: "건너뛰기" },
  "tut.skipHint": { en: "Find it again in SETUP › About", ko: "설정 › 정보에서 다시 볼 수 있어요" },
  "tut.prev": { en: "Back", ko: "이전" },
  "tut.next": { en: "Next", ko: "다음" },
  "tut.start": { en: "Start", ko: "시작하기" },
  "tut.demo": { en: "Try the demo", ko: "데모로 해 보기" },
  "tut.replay": { en: "Show the tutorial again", ko: "튜토리얼 다시 보기" },
  "tut.usb.title": { en: "Connect the ToneX", ko: "ToneX 연결" },
  "tut.usb.text": { en: "Plug the ToneX One into the phone with a USB cable. When Android asks, tick Always open and it opens by itself from then on.", ko: "ToneX One을 USB 케이블로 폰에 꽂으세요. Android가 물으면 '항상 열기'를 체크하세요. 다음부터는 바로 열려요." },
  "tut.foot.title": { en: "Connect the footswitch", ko: "페달 연결" },
  "tut.foot.text": { en: "Switch the Chocolate Plus on near the phone: the app finds it by itself. Set up its buttons once in SETUP › Chocolate.", ko: "Chocolate Plus를 폰 가까이에서 켜면 앱이 알아서 찾아 연결해요. 버튼 설정은 설정 › Chocolate에서 한 번만 하면 돼요." },
  "tut.presets.title": { en: "Presets 1A–5D", ko: "프리셋 1A–5D" },
  "tut.presets.text": { en: "There are 20 presets, 1A to 5D. Pick one in PRESETS or step on the footswitch.", ko: "프리셋은 1A부터 5D까지 20개예요. 프리셋 탭에서 고르거나 페달을 밟아 바꿔요." },
  "tut.editor.title": { en: "Edit and store", ko: "편집과 저장" },
  "tut.editor.text": { en: "Pick a block and turn its knobs. Changes stay in the ToneX only when you hold STORE.", ko: "블록을 골라 노브를 돌리세요. 바꾼 값은 저장 버튼을 꾹 눌러야 ToneX에 남아요." },
  "tut.gig.title": { en: "Gig mode", ko: "공연 화면" },
  "tut.gig.text": { en: "GIG shows the preset big enough to read from a distance. Hold a tile to switch; hold the lock to change the volume.", ko: "공연 버튼을 누르면 멀리서도 보이는 큰 화면이 떠요. 타일을 꾹 눌러 바꾸고, 볼륨은 자물쇠를 꾹 눌러 푼 뒤 바꿔요." },
  "tut.silence.title": { en: "Gig silence", ko: "공연 무음" },
  "tut.silence.text": { en: "With a ToneX connected, calls, alarms and notifications stay out of the PA. Switch it in SETUP › Connections.", ko: "ToneX를 연결하면 전화, 알람, 알림 소리가 PA로 나가지 않게 막아요. 설정 › 연결에서 켜고 끌 수 있어요." },
  // buttons
  "btn.allow": { en: "Allow", ko: "허용" },
  "btn.turnOn": { en: "Turn on", ko: "켜기" },
  "btn.turnOff": { en: "Turn off", ko: "끄기" },
  "btn.silenceAgain": { en: "Silence again", ko: "다시 무음" },
  "btn.tryAgain": { en: "Try again", ko: "다시 시도" },
  "btn.pair": { en: "Pair", ko: "페어링" },
  "btn.write": { en: "Set up", ko: "설정하기" },
  "btn.writeAnyway": { en: "Set up anyway", ko: "그래도 설정" },
  // switch values (SETUP Pedal)
  "sw.on": { en: "ON", ko: "켬" },
  "sw.off": { en: "OFF", ko: "끔" },
  // preset name
  "name.empty": { en: "Name is empty", ko: "이름이 비어 있어요" },
  "name.long": { en: "Max 32 characters", ko: "32자까지 쓸 수 있어요" },
  "name.ascii": { en: "ASCII letters, digits and symbols only", ko: "영문, 숫자, 기호만 쓸 수 있어요" },
  // copy tone
  "copy.confirm": { en: "#{n} '{dst}' will be overwritten with the tone of '{src}'.", ko: "#{n} '{dst}'에 '{src}'의 톤을 덮어써요." },
  "copy.empty": { en: "(empty)", ko: "(비어 있음)" },
  // SETUP Pedal confirm questions (the pedal names stay English)
  "confirm.directOff": { en: "Turning this off silences the ToneX while the phone is plugged in over USB. Turn it off?", ko: "끄면 폰이 USB로 연결된 동안 ToneX에서 소리가 안 나요. 끌까요?" },
  "confirm.bypassOn": { en: "Turning this on skips every effect: the ToneX sends your dry guitar only. Turn it on?", ko: "켜면 ToneX가 모든 효과를 건너뛰고 원음만 내보내요. 켤까요?" },
  "confirm.cabBypassOn": { en: "Turning this on switches off the ToneX cab simulation. Turn it on?", ko: "켜면 ToneX의 캐비닛 시뮬레이션이 꺼져요. 켤까요?" },
  "confirm.cabBypassOff": { en: "Turning this off switches the ToneX cab simulation back on. Turn it off?", ko: "끄면 ToneX의 캐비닛 시뮬레이션이 다시 켜져요. 끌까요?" },
  // backup
  "backup.notBackup": { en: "Not a backup file.", ko: "백업 파일이 아니에요." },
  "import.row1": { en: "{n} preset", ko: "{n}개" },
  "import.rows": { en: "{n} presets", ko: "{n}개" },
  "import.saved": { en: ", saved {at}", ko: ", {at} 저장" },
  "import.confirm": { en: "Replace the stored values? Now: {now}. File: {file}{saved}.", ko: "저장값을 바꿀까요? 지금: {now}. 파일: {file}{saved}." },
  // keep awake
  "wake.phone": { en: "while ToneX is plugged in", ko: "ToneX가 연결된 동안" },
  "wake.held": { en: "screen kept on", ko: "화면 켜 둠" },
  "wake.unavailable": { en: "not available on http — set the phone screen timeout to max", ko: "http에서는 안 돼요 — 폰 화면 꺼짐 시간을 최대로" },
  "wake.denied": { en: "refused by the browser", ko: "브라우저가 거부함" },
  "wake.tap": { en: "tap the screen once", ko: "화면을 한 번 탭하세요" },
  // Gig ready rows
  "gr.notAllowed": { en: "Not allowed", ko: "허용 안 됨" },
  "gr.needsAccess": { en: "Needs access", ko: "권한 필요" },
  "gr.paused": { en: "Paused", ko: "잠시 꺼짐" },
  "gr.failed": { en: "Failed", ko: "실패" },
  "gr.seeLog": { en: "See the app log", ko: "앱 로그를 확인하세요" },
  "silence.silent": { en: "Silent", ko: "무음" },
  "silence.normal": { en: "Normal", ko: "평소대로" },
  "gr.silence.unpluggedNote": { en: "Goes silent when the ToneX is plugged in", ko: "ToneX를 연결하면 무음이 돼요" },
  "hint.storeHold": { en: "Hold to store", ko: "길게 눌러 저장해요" },
  "hint.revertHold": { en: "Hold to revert", ko: "길게 눌러 되돌려요" },
  "hint.gigHold": { en: "Hold to change", ko: "꾹 눌러 바꿔요" },
  "copy.sent": { en: "Copying the tone to #{n}…", ko: "#{n}에 톤을 복사하고 있어요" },
  "rename.sent": { en: "Renamed", ko: "이름을 바꿨어요" },
  "rename.cancelled": { en: "Rename cancelled", ko: "이름 바꾸기를 취소했어요" },
  "presets.legend": { en: "Stored with STORE — REVERT goes back to it", ko: "저장한 프리셋 — 되돌리기로 이 상태로 돌아가요" },
  "gr.silence.disabledNote": { en: "Phone sounds can reach the PA", ko: "폰 소리가 PA로 나갈 수 있어요" },
  "gr.silence.pausedNote": { en: "Do Not Disturb was turned off", ko: "방해 금지가 꺼졌어요" },
  "gr.silence.ruleOff": { en: "Off in phone settings", ko: "폰 설정에서 꺼짐" },
  "gr.silence.ruleOffNote": { en: "Switch the XoneX hub rule back on in Do Not Disturb", ko: "방해 금지 설정에서 XoneX hub 규칙을 다시 켜세요" },
  "gr.usb.absent": { en: "Not plugged in", ko: "연결 안 됨" },
  "gr.usb.micNote": { en: "Allow Microphone (never used) so Android offers Always open when you plug in. Tick it and the ToneX opens by itself.",
                      ko: "마이크를 허용하면(쓰지 않아요) 꽂을 때 '항상 열기'가 나와요. 체크하면 다음부터 바로 열려요." },
  "gr.bt.cantConnect": { en: "Footswitch can't connect", ko: "페달을 연결할 수 없어요" },
  "gr.bt.noFoot": { en: "No footswitch yet", ko: "페달 없음" },
  "gr.bt.noFootNote": { en: "Switch the Chocolate on near the phone, or pair it", ko: "Chocolate를 폰 가까이에서 켜거나 페어링하세요" },
  // SETUP Chocolate
  "choc.layout": { en: "Sets the 20 footswitch buttons (4 × 5 groups) to recall presets #1–#20", ko: "페달 버튼 20개(4개 × 5그룹)가 프리셋 #1–#20을 부르도록 맞춰요" },
  "choc.saving": { en: "Saving its settings…", ko: "설정 저장 중…" },
  "choc.writing": { en: "Setting up {pct}%", ko: "설정 중 {pct}%" },
  "choc.checking": { en: "Checking…", ko: "확인 중…" },
  "choc.done": { en: "Done", ko: "설정 완료" },
  "choc.noBackup": { en: "Couldn't back up its settings", ko: "원래 설정을 백업하지 못했어요" },
  "choc.unfinished": { en: "Last setup unfinished", ko: "지난 설정이 끝나지 않았어요" },
  "choc.notWritten": { en: "Not set up yet", ko: "아직 설정 안 함" },
  "choc.oldSettings": { en: "Old settings: {file}", ko: "원래 설정: {file}" },
  "choc.connectFoot": { en: "Connect the footswitch to set it up", ko: "설정하려면 페달을 연결하세요" },
  "choc.fwUnknown": { en: "Firmware version unknown: not tested with this app", ko: "펌웨어 버전을 알 수 없어요: 이 앱으로 시험하지 않았어요" },
  "choc.fwUntested": { en: "Firmware {fw} was not tested with this app", ko: "펌웨어 {fw}는 이 앱으로 시험하지 않았어요" },
  "choc.sheet.noBackupTitle": { en: "Set up without a backup?", ko: "백업 없이 설정할까요?" },
  "choc.sheet.noBackupText": { en: "Its current settings could not be backed up. Setting up now loses them.", ko: "원래 설정을 백업하지 못했어요. 지금 설정하면 원래 설정은 사라져요." },
  "choc.sheet.title": { en: "Chocolate button setup", ko: "Chocolate 버튼 설정" },
  "choc.sheet.text": { en: "This erases the Chocolate's current settings and sets its buttons for this app. Its current settings are kept as a file in Download/XoneX hub/.", ko: "Chocolate의 지금 설정을 지우고 이 앱용 버튼 설정으로 바꿔요. 지금 설정은 Download/XoneX hub/에 파일로 남겨 둬요." },
  "choc.sheet.fw": { en: "This Chocolate's firmware ({fw}) was not tested with this app.", ko: "이 Chocolate의 펌웨어({fw})는 이 앱으로 시험하지 않았어요." },

  // header (aria / title)
  "hdr.storeHold": { en: "Store (hold)", ko: "저장 (길게 누르기)" },
  "edit.lost": { en: "Changes not stored were discarded", ko: "저장하지 않은 변경은 사라졌어요" },
  "hdr.storeHoldDirty": { en: "Store (hold) — unsaved changes", ko: "저장 (길게 누르기) — 저장 안 한 변경 있음" },
  "hdr.revertHold": { en: "Revert (hold)", ko: "되돌리기 (길게 누르기)" },
  "hdr.renameAria": { en: "Rename preset", ko: "프리셋 이름 바꾸기" },
  "hdr.rename": { en: "Rename", ko: "이름 바꾸기" },
  "hdr.copyAria": { en: "Copy this tone to another preset", ko: "이 톤을 다른 프리셋에 복사" },
  "hdr.copy": { en: "Copy tone", ko: "톤 복사" },
  "hdr.nameAria": { en: "Preset name", ko: "프리셋 이름" },
  // bottom tabs
  "nav.main": { en: "Main", ko: "메인" },
  "nav.editor": { en: "Editor", ko: "에디터" },
  "nav.presets": { en: "Presets", ko: "프리셋" },
  "nav.setup": { en: "Setup", ko: "설정" },
  "nav.gig": { en: "Gig", ko: "공연" },
  // gig mode (spec 2026-11-16): short words, read from 1-1.5 m
  "gig.exit": { en: "Edit", ko: "편집" },
  "gig.lost.hub": { en: "HUB LOST", ko: "허브 끊김" },
  "gig.lost.pedal": { en: "TONEX LOST", ko: "ToneX 끊김" },
  "gig.lost.foot": { en: "FOOTSWITCH LOST", ko: "페달 끊김" },
  "gig.battery": { en: "Footswitch battery {n}%", ko: "페달 배터리 {n}%" },
  "gig.silence": { en: "Phone sounds can reach the PA", ko: "폰 소리가 PA로 나갈 수 있어요" },
  "gig.volDown": { en: "Master volume down", ko: "마스터 볼륨 내리기" },
  "gig.volUp": { en: "Master volume up", ko: "마스터 볼륨 올리기" },
  "gig.lock": { en: "Volume lock", ko: "볼륨 잠금" },
  "gig.unlockHint": { en: "Hold the lock to unlock", ko: "자물쇠를 꾹 눌러 풀어요" },
  // SETUP headings and Hub card
  "setup.h.pedal": { en: "ToneX", ko: "ToneX" },
  "setup.h.conn": { en: "Connections", ko: "연결" },
  "setup.h.backup": { en: "Backup", ko: "백업" },
  "setup.h.hub": { en: "Hub", ko: "허브" },
  "setup.h.about": { en: "About", ko: "정보" },
  "setup.address": { en: "Address", ko: "주소" },
  "setup.wake": { en: "Keep awake", ko: "화면 켜 두기" },
  "setup.gigHold": { en: "Hold to switch in GIG", ko: "공연 화면 꾹 눌러 바꾸기" },
  "setup.lang.label": { en: "Language", ko: "언어" },
  "lang.auto": { en: "Auto", ko: "자동" },
  // About (license texts themselves stay English)
  "about.p1": { en: "Unofficial app. Not affiliated with, endorsed by, or supported by IK Multimedia. TONEX is a trademark of IK Multimedia Production S.r.l.", ko: "비공식 앱이에요. IK Multimedia와 관계가 없고, IK Multimedia가 보증하거나 지원하지 않아요. TONEX는 IK Multimedia Production S.r.l.의 상표예요." },
  "about.p2": { en: "ToneX firmware updates may change the USB protocol and break this app without notice.", ko: "ToneX 펌웨어가 업데이트되면 USB 프로토콜이 바뀌어 이 앱이 예고 없이 작동하지 않을 수 있어요." },
  "about.p3": { en: "Not affiliated with M-VAVE. Writing the Chocolate Plus settings from this app is at your own risk.", ko: "M-VAVE와 관계가 없어요. 이 앱으로 Chocolate Plus 설정을 쓰는 것은 사용자 책임이에요." },
  "about.p4": { en: "USB protocol knowledge from TonexOneController by Greg Smith (Apache-2.0) and tonex_controller by vit3k (MIT). Full texts: NOTICE.md and licenses/ in the app package.", ko: "USB 프로토콜 정보는 Greg Smith의 TonexOneController(Apache-2.0)와 vit3k의 tonex_controller(MIT)에서 왔어요. 전문: 앱 패키지의 NOTICE.md와 licenses/." },
  "about.licenses": { en: "Licenses", ko: "라이선스" },
  "about.privacy": { en: "Privacy", ko: "개인정보처리방침" },
  "about.saveLog": { en: "Save log", ko: "로그 저장" },
  "legal.loadFail": { en: "Could not load {name}.", ko: "{name}을(를) 불러오지 못했어요." },
  // sheets
  "btn.back": { en: "Back", ko: "뒤로" },
  "btn.overwrite": { en: "Overwrite", ko: "덮어쓰기" },
  "btn.cancel": { en: "Cancel", ko: "취소" },
  "btn.ok": { en: "OK", ko: "확인" },
  "btn.close": { en: "Close", ko: "닫기" },
  "btn.change": { en: "Change", ko: "바꾸기" },
  "btn.keep": { en: "Keep", ko: "유지" },
  "btn.replace": { en: "Replace", ko: "바꾸기" },
  "copy.title": { en: "Copy tone", ko: "톤 복사" },
  "copy.sub": { en: "From #{n} '{name}'. Pick the preset to overwrite.", ko: "#{n} '{name}'에서 복사해요. 덮어쓸 프리셋을 고르세요." },
  "copy.hint": { en: "The copy keeps the original name. To rename it, recall that preset and tap the pencil.", ko: "복사본은 원래 이름을 그대로 써요. 이름을 바꾸려면 그 프리셋을 불러와 연필을 누르세요." },
  // EDITOR
  "eq.more": { en: "EQ Hz / Q", ko: "EQ Hz / Q" },
  "eq.hide": { en: "Hide Hz / Q", ko: "Hz / Q 숨기기" },
  "num.sign": { en: "Change sign", ko: "부호 바꾸기" },
  "aria.model": { en: "{block} model", ko: "{block} 모델" },
  "aria.power": { en: "{block} power", ko: "{block} 전원" },
  "aria.cabBypass": { en: "Cab (global bypass)", ko: "Cab (글로벌 바이패스)" },
  "aria.down": { en: "{name} down", ko: "{name} 내리기" },
  "aria.up": { en: "{name} up", ko: "{name} 올리기" },
  "cab.off": { en: "Off", ko: "끔" },
  // SETUP Connections
  "conn.hub": { en: "Hub", ko: "허브" },
  "conn.pedal": { en: "ToneX", ko: "ToneX" },
  "conn.foot": { en: "Footswitch", ko: "페달" },
  "conn.connected": { en: "connected", ko: "연결됨" },
  "conn.reconnecting": { en: "reconnecting…", ko: "다시 연결 중…" },
  "conn.notFound": { en: "not found", ko: "찾을 수 없음" },
  "conn.pressOnce": { en: "Press it once to confirm the link", ko: "한 번 밟으면 연결이 확인돼요" },
  "foot.change.title": { en: "Change footswitch", ko: "페달 바꾸기" },
  "foot.change.text": { en: "Forget this footswitch and look for another? Switch the new one on near the phone. Press Change again to go back to this one.", ko: "이 페달을 잊고 다른 페달을 찾을까요? 새 페달을 폰 가까이에서 켜세요. 다시 바꾸기를 누르면 이 페달로 돌아와요." },
  // SETUP Pedal
  "pedal.na": { en: "Not on this ToneX", ko: "이 ToneX에는 없어요" },
  // SETUP Backup
  "bk.stored": { en: "Stored presets", ko: "저장한 프리셋" },
  "bk.none": { en: "none", ko: "없음" },
  "bk.storeError": { en: "Saved values could not be read — the hub started empty. Restore a backup, or keep the current values.", ko: "저장값을 읽지 못해서 허브가 빈 상태로 시작했어요. 백업을 가져오거나 지금 값을 유지하세요." },
  "bk.auto": { en: "Auto backup", ko: "자동 백업" },
  "bk.failed": { en: "failed: {err}", ko: "실패: {err}" },
  "bk.noneYet": { en: "none yet", ko: "아직 없음" },
  "bk.export": { en: "Export", ko: "내보내기" },
  "bk.import": { en: "Import", ko: "가져오기" },
  "bk.keep": { en: "Keep current values", ko: "지금 값 유지" },
  "bk.keepText": { en: "Use the values the hub has now and stop the warning? The unreadable file stays on the device.", ko: "허브의 지금 값을 쓰고 경고를 끌까요? 읽지 못한 파일은 기기에 남아 있어요." },
  "bk.importTitle": { en: "Import backup", ko: "백업 가져오기" },
  "bk.readFail": { en: "Could not read the file.", ko: "파일을 읽지 못했어요." },
  "bk.importFailed": { en: "Import failed", ko: "가져오기 실패" },
  "bk.noAnswer": { en: "the hub did not answer.", ko: "허브가 응답하지 않았어요." },
  // SETUP Gig ready / Chocolate row labels
  "gr.label.usb": { en: "USB", ko: "USB" },   // under the ToneX row
  "gr.label.bt": { en: "Bluetooth", ko: "블루투스" },
  "gr.label.silence": { en: "Gig silence", ko: "공연 무음" },
  "silence.offTitle": { en: "Switch Gig silence to Normal", ko: "공연 무음을 평소대로 바꾸기" },
  "silence.offText": { en: "In Normal, calls, alarms and notifications can come out of the ToneX into the PA. Switch to Normal?", ko: "평소대로 두면 전화, 알람, 알림 소리가 ToneX를 거쳐 PA로 나갈 수 있어요. 바꿀까요?" },
  "choc.label": { en: "Buttons", ko: "버튼" },
  // error strip
  "err.tapClose": { en: "tap to close", ko: "탭해서 닫기" },
  "err.hubOffline": { en: "Hub offline", ko: "허브 끊김" },
  "err.failed": { en: "{action} failed", ko: "{action} 실패" },
  "err.generic": { en: "The hub could not do that", ko: "허브가 요청을 처리하지 못했어요" },
  "err.op.set": { en: "Value change", ko: "값 변경" },
  "err.op.recall": { en: "Recall", ko: "불러오기" },
  "err.op.write": { en: "Store", ko: "저장" },
  "err.op.revert": { en: "Revert", ko: "되돌리기" },
  "err.op.rename": { en: "Rename", ko: "이름 변경" },
  "err.op.copy": { en: "Tone copy", ko: "톤 복사" },
  "err.op.global": { en: "ToneX setting", ko: "ToneX 설정" },
  "err.op.keep_store": { en: "Keep values", ko: "값 유지" },
  "err.op.lang": { en: "Language", ko: "언어 설정" },
  "err.op.usb_allow": { en: "USB permission", ko: "USB 권한" },
  "err.op.usb_remember": { en: "USB permission", ko: "USB 권한" },
  "err.op.bt_allow": { en: "Bluetooth permission", ko: "블루투스 권한" },
  "err.op.bt_pair": { en: "Pairing", ko: "페어링" },
  "err.op.silence_off": { en: "Gig silence", ko: "공연 무음" },
  "err.op.silence_on": { en: "Gig silence", ko: "공연 무음" },
  "err.op.silence_access": { en: "Gig silence", ko: "공연 무음" },
  "err.op.silence_resume": { en: "Gig silence", ko: "공연 무음" },
  "err.op.foot_change": { en: "Footswitch change", ko: "페달 바꾸기" },
  "err.op.chocolate_write": { en: "Chocolate setup", ko: "Chocolate 설정" },
  "err.op.demo": { en: "Demo", ko: "데모" },
  "err.op.demo_offer": { en: "Demo setting", ko: "데모 설정" },
};

/** "ko" or "en": a fixed setting wins; "auto" (or nothing) follows the phone or browser language. */
export function resolveLang(setting, navLang) {
  if (setting === "ko" || setting === "en") return setting;
  return String(navLang || "").toLowerCase().startsWith("ko") ? "ko" : "en";
}

/** The text of `key` in `lang` with {placeholders} filled; a missing key shows as itself (the tests catch it). */
export function t(key, params = {}, lang = "en") {
  const entry = STRINGS[key];
  if (!entry) {
    if (typeof console !== "undefined") console.warn(`i18n: no text for ${key}`);
    return key;
  }
  const text = entry[lang] ?? entry.en;
  return text.replace(/\{(\w+)\}/g, (m, name) => (params && name in params ? String(params[name]) : m));
}

/** Fill the fixed texts under `root`: data-i18n (text), data-i18n-aria (aria-label), data-i18n-title (title). */
export function applyStatic(root, lang) {
  for (const el of root.querySelectorAll("[data-i18n]")) el.textContent = t(el.dataset.i18n, {}, lang);
  for (const el of root.querySelectorAll("[data-i18n-aria]")) el.setAttribute("aria-label", t(el.dataset.i18nAria, {}, lang));
  for (const el of root.querySelectorAll("[data-i18n-title]")) el.title = t(el.dataset.i18nTitle, {}, lang);
}

/** The language to draw in before the first view: the one this device used last (so "English on a Korean
 * phone" never flashes Korean at start), else the phone or browser language. */
export function startLang(storedHint, navLang) {
  return storedHint === "ko" || storedHint === "en" ? storedHint : resolveLang("auto", navLang);
}

/** A hub error "<op>: <detail>" as a translated lead ("Rename failed") plus the hub's English detail. */
export function errorText(msg, lang = "en") {
  const m = /^([a-z_]+): ([\s\S]*)$/.exec(String(msg ?? ""));
  if (m && STRINGS["err.op." + m[1]]) {
    return { lead: t("err.failed", { action: t("err.op." + m[1], {}, lang) }, lang), detail: m[2] };
  }
  return { lead: t("err.generic", {}, lang), detail: String(msg ?? "") };
}

/** The SETUP Language row needs a hub that stores the setting (an older Android build sends no `lang`). */
export function langRowVisible(view) {
  return !!(view && "lang" in view);
}
