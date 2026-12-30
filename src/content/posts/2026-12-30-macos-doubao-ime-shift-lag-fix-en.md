---
title: "Debugging macOS Doubao IME Shift-to-English Stutter: From Millisecond Logs to a Non-Blocking Local Switcher"
description: "Tracing a 2.6-second macOS keyboard stall triggered by Doubao IME's Shift-to-English switch using CGGetEventTapList, sample, and unified logs, then fixing it without changing muscle memory via a lightweight listenOnly Swift utility (ShiftIMSwitcher)."
date: 2026-12-30T15:10:00+08:00
permalink: "/en/2026/12/30/macos-doubao-ime-shift-lag-fix/"
lang: "en"
translationKey: "macos-doubao-ime-shift-lag-fix"
categories: ["Engineering"]
tags: ["macOS", "IME", "Swift", "CGEventTap", "Performance"]
---

While coding and messaging on macOS recently, I kept running into a maddeningly specific input stutter:

Typing would start smoothly—**the first few characters landed on screen normally, then right after tapping `Shift` to switch to English and hitting `-` or subsequent keys, the keyboard froze for two to three seconds** before recovering. Rebooting macOS and clearing high-CPU background processes did not make it go away.

One clue stood out immediately: **switching to Apple's built-in Pinyin or any other input method eliminated the stall completely; it only happened when using Doubao IME (`DoubaoIme` v1.2.1) and tapping `Shift` to switch into English.** Still, I liked Doubao's Chinese lexicon and predictions—and I had zero desire to rewire a decade of "tap `Shift` to toggle Chinese/English" muscle memory.

This post walks through how I traced the stall down to the millisecond using macOS system diagnostics, what turned out to be blocking the keyboard pipeline, and how I fixed it locally with a tiny, non-blocking Swift daemon: **[ShiftIMSwitcher](https://github.com/Lellansin/shift-im-switcher)**.

---

## 1. Skip the Guesswork: Audit the macOS Keyboard Pipeline

When keyboard input stutters on macOS, it is tempting to blame high memory compression, Bluetooth interference, or heavy Electron apps. Instead of guessing, I checked the input path from the bottom up:

1. **Hardware / HID layer**: Built-in keyboard (`Apple Internal Keyboard / Trackpad`, transport `FIFO`), zero kernel HID errors—ruling out hardware and Bluetooth immediately.
2. **Global event taps (`CGEventTap`)**: Any macOS process granted Accessibility or Input Monitoring permission can install a global `CGEventTap`. If registered in synchronous blocking mode (`options = 0`, i.e., `defaultTap`), **`WindowServer` must wait synchronously for that process's callback to return before delivering each keystroke to the frontmost app**.
3. **IME process sampling (`sample`) and unified logs (`/usr/bin/log show`)**.

A few lines of Swift calling `CGGetEventTapList` immediately exposed every global keyboard tap active on the machine:

```swift
import CoreGraphics

var count: UInt32 = 0
CGGetEventTapList(0, nil, &count)
var list = [CGEventTapInformation](repeating: CGEventTapInformation(), count: Int(count))
CGGetEventTapList(count, &list, &count)

for tap in list {
    print("pid=\(tap.tappingProcess) tapPoint=\(tap.tapPoint.rawValue) options=\(tap.options.rawValue) enabled=\(tap.enabled) mask=0x\(String(tap.eventsOfInterest, radix: 16))")
}
```

The output pointed straight at the primary bottleneck—**`DoubaoIme` alone registered four low-level `kCGHIDEventTap` hooks (`tapPoint=0`), two of which were synchronous blocking taps (`options=0`) intercepting every `keyDown` and `keyUp` event**:

```text
pid=557 tapPoint=0 options=1 enabled=true mask=0x6001c4a   # listenOnly
pid=557 tapPoint=0 options=0 enabled=true mask=0x46001c0a  # synchronous blocking!
pid=557 tapPoint=0 options=0 enabled=true mask=0xc00       # synchronous blocking keyDown|keyUp!
pid=557 tapPoint=0 options=1 enabled=true mask=0x640105e   # listenOnly
```

A 1-second `sample` capture of `DoubaoIme` also showed its main thread spending **~113 ms** synchronously inside a single `InputMethodKit` event callback (`-[_IMKServerLegacy handleEvent_Common:...]`) constructing AppKit controls (`NSButton`, etc.) inline.

---

## 2. Millisecond Forensics: What Happened During Those 2.6 Seconds?

Seeing blocking taps wasn't enough—I wanted proof of what actually stalled during the exact "type prefix → tap `Shift` → type `-`" sequence. Querying `/usr/bin/log show` across `WindowServer` (`KeyboardEvent`) and `DoubaoIme` (`InputMethodKit`) around the reproduction timestamp produced a slow-motion replay:

```bash
/usr/bin/log show --start "2026-12-30 09:57:22" --end "2026-12-30 09:57:29" --style compact --predicate '
  (process == "WindowServer" AND (category == "KeyboardEvent" OR eventMessage CONTAINS "window 414"))
  OR process == "DoubaoIme"
'
```

Trimming the noise revealed the exact timeline:

```text
# 1. Typing 4 letters in Pinyin mode: 5–9 ms per keystroke, completely smooth
09:57:22.809 KEY_DOWN -> DoubaoIme: Setting marked text
09:57:22.929 KEY_DOWN -> DoubaoIme: Setting marked text
09:57:23.021 KEY_DOWN -> DoubaoIme: Setting marked text
09:57:23.184 KEY_DOWN -> DoubaoIme: Setting marked text

# 2. Tapping Shift (commit raw ASCII prefix & switch to English mode)
09:57:23.362 FLAGS_CHANGED (Shift down)
09:57:23.454 FLAGS_CHANGED (Shift up)
09:57:23.457 DoubaoIme: Inserting text          # commits ASCII prefix
09:57:23.458 DoubaoIme: Setting marked text     # clears composition
09:57:23.466 DoubaoIme: UIIntelligenceSupport XPC Session canceled
09:57:23.482 DoubaoIme: UIIntelligenceSupport XPC Session created & connected
09:57:23.529 WindowServer: updated window 414 from "hidden" to "visible"  # CN/EN toast pops up

# 3. 💥 A 2.63-second total blackout: zero KeyDown events reach WindowServer EventDelivery
#    Meanwhile WindowServer logs `_CGXPackagesSetWindowConstraints: Invalid window` every ~260 ms

# 4. 2.63 s later, 3 KeyDown events burst out within 14 ms (two in the exact same millisecond)
09:57:26.155 KEY_DOWN(NEW) -> DoubaoIme: GetAttributedString x9   (no Inserting text)
09:57:26.169 KEY_DOWN(SEQ)
09:57:26.169 KEY_DOWN(SEQ) -> DoubaoIme: GetAttributedString x9   (no Inserting text)
09:57:26.611 WindowServer: updated window 414 from "visible" to "none"
```

Putting the logs alongside binary inspection exposed three compounding causes:

1. **Doubao's `Shift` switch is a "soft switch", not native `ABC`**  
   Tapping `Shift` never switches macOS back to the native `ABC` layout. Instead, you stay inside `DoubaoIme`'s internal English mode (`enMode`). Every English keystroke still passes synchronously through its **two blocking `kCGHIDEventTap` hooks**, and once inside InputMethodKit, **Doubao fires 4–9 synchronous `Get attributed string for range` IPC calls to the host app on every single keypress** to inspect surrounding context.
2. **A fragile `Shift` state machine colliding with UI & XPC work on the main thread**  
   Inspecting symbols inside the binary shows a dedicated stack around `Shift` switching (`ShiftKeyEventCoalescer`, `shiftTapCancelGlobalMonitor_`, `shiftSwitchCompletedReleaseDebounce_`, and even a `KeyboardShiftSwitchFailureReporter`). In the exact few milliseconds after releasing `Shift`, `DoubaoIme`'s main thread simultaneously commits text, pops up a CN/EN indicator toast (`window 414`, which triggers repeated `_CGXPackagesSetWindowConstraints: Invalid window` errors in `WindowServer` on macOS 26), and tears down/recreates its `UIIntelligenceSupport` XPC session. Because the same process owns synchronous blocking `kCGHIDEventTap` hooks, any stall on that path blocks subsequent keys *upstream* of `WindowServer` delivery.
3. **Immediate punctuation (`-`) inside Electron editors amplifies the stall**  
   Pressing `-` right after `Shift`—while the indicator window is still alive and the mode transition is settling—caused Doubao to run 9 context reads against the Electron host without emitting `Inserting text`, leaving the keys stuck or dropped until the window dismissed and the queue flushed.

---

## 3. Reframing the Fix: Keep `Shift`, Replace the "Soft Switch" with a Real OS Switch

Once the root cause was clear, the architectural fix became obvious:

- **If you don't care about `Shift`**: Disable Doubao's built-in `Shift` toggle and use `Caps Lock` or `⌃Space` to switch between Doubao (Chinese) and native macOS `ABC`. English typing bypasses third-party IMK entirely.
- **If you want to keep tapping `Shift`**:  
  Still **disable Doubao's built-in "Shift to switch Chinese/English"**, then run a minimal, **non-blocking** local Swift daemon that intercepts solo `Shift` taps and calls macOS's native `TISSelectInputSource` API to perform a **true OS-level switch** between Doubao and native `ABC`.

Comparing the two pipelines side by side:

```mermaid
flowchart LR
  subgraph Before["Before: Doubao Built-In Soft Shift Switch"]
    K1["Physical Keystroke"] --> T1["DoubaoIme Blocking kCGHIDEventTap<br/>(options=0)"]
    T1 --> WS1["WindowServer"]
    WS1 --> IMK1["DoubaoIme English Mode (enMode)<br/>4-9 Context IPCs/Key + Toast/XPC Churn"]
    IMK1 --> App1["Target App (Stalls & Buffered Bursts)"]
  end

  subgraph After["After: ShiftIMSwitcher Non-Blocking True Switch"]
    K2["Physical Keystroke"] --> WS2["WindowServer (Zero-Block Passthrough)"]
    WS2 -.->|"listenOnly (options=1)<br/>Solo Shift -> TISSelectInputSource"| SW["ShiftIMSwitcher"]
    WS2 -->|"English: Native ABC"| App2["Target App (Direct, No IMK)"]
    WS2 -->|"Chinese: Doubao Pinyin"| App2
  end
```

---

## 4. Implementation: Four Key Design Choices in ShiftIMSwitcher

I packaged the solution as a small, dependency-free open-source utility on GitHub:

> **GitHub Repository**: [https://github.com/Lellansin/shift-im-switcher](https://github.com/Lellansin/shift-im-switcher)

The entire daemon is ~260 lines of plain Swift compiled into a native ARM64 binary (~30 MB RSS, `0.0%` idle CPU). Four details matter most in practice:

### 1. Strictly `.listenOnly` (`options=1`)—Never Become the Next Bottleneck

Since we are fixing a problem caused by blocking event taps, our own daemon must never sit synchronously in the keyboard path:

```swift
CGEvent.tapCreate(
    tap: .cgSessionEventTap,
    place: .tailAppendEventTap,
    options: .listenOnly, // Passive side-channel tap; never blocks WindowServer
    eventsOfInterest: mask,
    callback: callback,
    userInfo: selfPtr
)
```

Even if `ShiftIMSwitcher` were ever paused or stalled, `WindowServer` will never wait a single microsecond for it.

### 2. Clean Solo-`Shift` Detection Without Breaking Chords

The tap observes `flagsChanged`, `keyDown`, mouse button presses, and scroll events:
- Pressing Left `Shift` (`keyCode = 56`) or Right `Shift` (`keyCode = 60`) by itself starts a timer;
- Any intervening `keyDown` (`Shift + A`, `Shift + -`), mouse click/scroll (`Shift + select` or horizontal scroll), or other modifier (`⌘ / ⌃ / ⌥ / Fn`) cancels the candidate tap immediately;
- Only a clean press-and-release lasting `5 ms – 350 ms` with no interfering events and outside an `80 ms` debounce window triggers a switch.

### 3. The Tricky UX Case: Committing Mid-Composition ASCII on `Shift`

A constant workflow when coding is typing an English identifier like `foo` while still in Pinyin mode, tapping `Shift` to commit `foo` verbatim, and immediately typing `-bar`.

If you blindly call `TISSelectInputSource(ABC)` while the Pinyin candidate bar is open, some IMEs commit the first Chinese candidate instead of the raw ASCII letters.

To detect whether the candidate bar is actually open **without** polling heavy `AXUIElement` trees, I leaned on a zero-overhead observation:

> When Doubao IME is idle, `CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements])` returns **0** on-screen windows owned by Doubao. When Pinyin composition is active, its candidate bar appears as an on-screen window at `layer >= 1000` (specifically `2147483629`).

That makes the handoff both fast and safe:
- When switching from Doubao to `ABC` **while the candidate bar is visible**:
  1. Synthesize a `Return` key press tagged with a custom `eventSourceUserData` marker (Doubao commits the raw ASCII buffer on `Return`, and our tap ignores events carrying our marker);
  2. After `25 ms`, call `TISSelectInputSource` to switch to `com.apple.keylayout.ABC`.
- When the candidate bar is **not** visible: switch straight to `ABC`—so it never accidentally sends a chat message or inserts a newline.

### 4. Standard `.app` Bundle + LaunchAgent for Clean TCC Permissions

macOS Accessibility permissions work far more reliably with a proper `.app` bundle than with a bare CLI binary. `scripts/install.sh` handles the full lifecycle automatically:
1. Compiles `Sources/main.swift` with `swiftc -O` into `~/Applications/ShiftIMSwitcher.app` (`LSUIElement = true`, invisible in both Dock and menu bar);
2. Ad-hoc signs the bundle with a stable `CFBundleIdentifier`;
3. Generates an XML-safe `~/Library/LaunchAgents/com.lellansin.shift-im-switcher.plist` (via `plistlib` + `plutil -lint`) and bootstraps it with `launchctl`;
4. On first run without Accessibility permission, prompts macOS once and polls `AXIsProcessTrusted()` every 1.5 s—as soon as you flip the toggle in System Settings, the `.listenOnly` tap attaches automatically with no restart needed.

---

## 5. Setup & Results

If you hit similar `Shift`-switch stutters with Doubao IME (or Squirrel/Rime, Sogou, etc.) on macOS:

1. Ensure native **ABC** is enabled under **System Settings → Keyboard → Input Sources**;
2. Turn **off** your IME's built-in "Shift to switch Chinese/English" toggle;
3. Clone and install:

```bash
git clone https://github.com/Lellansin/shift-im-switcher.git
cd shift-im-switcher
bash scripts/install.sh
```

For other CJK input methods, list your enabled input source IDs and pass them via environment variables:

```bash
~/Applications/ShiftIMSwitcher.app/Contents/MacOS/ShiftIMSwitcher --list-sources

CHINESE_ID="im.rime.inputmethod.Squirrel.Hans" \
CANDIDATE_OWNER="Squirrel,鼠须管" \
bash scripts/install.sh
```

Checking `~/.local/state/shift-im-switcher.log` after testing rapid "Pinyin prefix → `Shift` → `-` → English code" sequences confirmed both normal switches and mid-composition commits work cleanly:

```text
Installed non-blocking listenOnly CGEventTap successfully
Candidate bar visible -> posting Return to commit raw text, then switching to ABC
Switch: DoubaoIme (committed) -> ABC
Switch: ABC -> DoubaoIme
```

`CGGetEventTapList` confirmed `options=1` (`listenOnly`), CPU stayed at `0.0%`, the 2.6-second freeze vanished completely, and `Shift` feels identical to before.

---

## Takeaways

1. **Measure the macOS input stack before blaming hardware or memory**: `CGGetEventTapList` reveals synchronous blocking hooks (`options=0`) in one second, and `WindowServer`'s `KeyboardEvent` unified logs let you tell immediately whether keystrokes are stalling upstream of `WindowServer` or inside IMK / the host app.
2. **Don't route English typing through a third-party CJK IMK server when native `ABC` is one API call away**: Combining a passive `listenOnly` listener with `TISSelectInputSource` preserves your `Shift` habit while eliminating third-party English-mode IPC overhead altogether.
