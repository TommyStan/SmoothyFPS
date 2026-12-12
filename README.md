<div align="center">

<img src="assets/cover.png" alt="Smoothy FPS Cover Banner" width="100%" />

# Smoothy FPS

**Flat Frame Times. Built for Gamers.**

Empirical Windows 11 frame-time analyzer, 10 Hz stutter root-cause diagnostic tool, guided UE4/UE5 `Engine.ini` A/B tweak tester, and VRR-safe RivaTuner Statistics Server (RTSS) FPS-cap optimizer powered by Intel's open-source **PresentMon**.

[![Official Website](https://img.shields.io/badge/Website-tommystan.github.io%2FSmoothyFPS-38bdf8?style=for-the-badge)](https://tommystan.github.io/SmoothyFPS/)
[![Download v1.0.0](https://img.shields.io/badge/Download-v1.0.0%20(Win11%20x64)-22c55e?style=for-the-badge)](https://github.com/TommyStan/SmoothyFPS/releases/download/v1.0.0/SmoothyFPS-v1.0.0-win-x64.zip)
[![Watch 30s Promo](https://img.shields.io/badge/Watch-30s%20Promo%20Video-a855f7?style=for-the-badge)](https://tommystan.github.io/SmoothyFPS/#promo)
[![Anti-Cheat Safe](https://img.shields.io/badge/Anti--Cheat-Guardrail%20Enabled-22c55e?style=for-the-badge)](#anti-cheat-safety--transparency)

</div>

---

## 30-Second Promo Video & App Preview

> **[▶ Watch the 30-Second Promo Video (with Music) on the Live Website](https://tommystan.github.io/SmoothyFPS/#promo)** · **[Direct MP4 Download](https://tommystan.github.io/SmoothyFPS/assets/promo.mp4)**

<p align="center">
  <a href="https://tommystan.github.io/SmoothyFPS/#promo">
    <img src="assets/preview.png" alt="Smoothy FPS — Live Capture, VRR Cap Tiers, Frame-Time Timeline, and 10 Hz Stutter Attribution (Click to watch 30s video)" width="100%" />
  </a>
</p>

<p align="center">
  <img src="assets/showcase.png" alt="Smoothy FPS Showcase Card" width="460" />
</p>

---

## Download & Verification

| Item | Details |
| :--- | :--- |
| **Official Website** | **[https://tommystan.github.io/SmoothyFPS/](https://tommystan.github.io/SmoothyFPS/)** |
| **Latest Release** | **[SmoothyFPS-v1.0.0-win-x64.zip](https://github.com/TommyStan/SmoothyFPS/releases/download/v1.0.0/SmoothyFPS-v1.0.0-win-x64.zip)** (`69.7 MB`, self-contained — no `.NET` install required) |
| **Release Page** | [GitHub Releases — v1.0.0](https://github.com/TommyStan/SmoothyFPS/releases/tag/v1.0.0) |
| **SHA-256 Checksum** | `B30DE59A7E74783B837C37C6368DB48D31D7B8C04306F739C7796013E35E2803` |

Verify your download integrity in PowerShell before running:
```powershell
(Get-FileHash .\SmoothyFPS-v1.0.0-win-x64.zip -Algorithm SHA256).Hash
```

---

## Core Pillars

- **Empirical Frame Pacing (PresentMon ETW):** Captures real frame presentation intervals (`MsBetweenPresents`, `MsCPUBusy`, `MsGPUBusy`, `Dropped`) without synthetic estimates. Computes Average FPS, Median, Jitter (`StdDev ms`), **1% Low** (`1000 / P99`), **0.1% Low** (`1000 / P99.9`), Minor Hitches (`> 2x median`), Severe Stutters (`> 3x median`), Stutters/Min, and CPU-Bound vs. GPU-Bound %.
- **VRR-Safe Smart Cap Advisor:** Detects your primary monitor's exact refresh rate via Win32 `EnumDisplaySettings` and automatically clamps all three recommended RTSS FPS cap tiers to **`RefreshRate - 3`** (toggleable) so G-Sync / FreeSync never disengages:
  - **Ultra-Flat Cap** (`1000 / P99.3`)
  - **Balanced Cap** (`1000 / P98.5`)
  - **Max Sustained Cap** (`1000 / P95.0`)
- **10 Hz Stutter Root-Cause Attribution:** Runs in parallel with PresentMon at `10 Hz` and aligns every hitch (`> 2x median`) to its `±150 ms` telemetry window to classify spikes into:
  1. **VRAM Pressure** — Dedicated VRAM `>= 90%` of GPU capacity via Windows PDH (`\GPU Process Memory(*)\Dedicated Usage`) and 64-bit GPU VRAM registry detection.
  2. **Asset Streaming / Drive I/O** — Target game disk read spike `>= 25 MB/s` or page-fault burst via Win32 process I/O & memory counters.
  3. **Background App Contention** — Non-game background CPU spike `>= 15%`, recording the exact culprit `.exe` name.
  4. **Shader Compilation / Engine Hitch** — Isolated frame spike under steady VRAM, disk I/O, and background CPU load.
  - Produces a plain-English **Cap Effectiveness Verdict** explaining whether locking FPS flattens pacing or if VRAM/shader hitches exceed the frame budget regardless of cap.

---

## Complete Feature Suite

| Module | What It Does |
| :--- | :--- |
| **Live Capture & PresentMon Auto-Installer** | Downloads the official `GameTechDev/PresentMon` x64 CLI into `./bin/PresentMon.exe`, triggers timed 30s–300s captures via a configurable global hotkey (`F9`) with audio start/stop beeps, auto-detects the foreground game, and renders hardware-accelerated **ScottPlot 5** frame-time charts. |
| **Multi-Run A/B Compare & Result Cards** | Persists every run as structured JSON in `./runs/`. Overlays up to **4 runs** on synchronized Timeline and Percentile Tail (`50th → 99.9th`) plots, calculates `%` deltas vs. baseline, supports **Multi-Pass Run Averaging** (2–4 captures of the same game), exports CSVs, and renders **watermark-free 1280×760 dark PNG Result Cards**. |
| **Guided UE4/UE5 `Engine.ini` Tweak Tester** | Guides a 2-pass **Baseline → Apply Tweak → Tweaked Run → Automated Keep/Revert Verdict** workflow. Auto-scans `%LOCALAPPDATA%` for Unreal Engine `Engine.ini` files, **always writes a timestamped `.bak` backup to `./backups/` before editing**, includes 5 safe UE presets (`bSmoothFrameRate=False`, Async Shader Cache, dynamic 50% VRAM `r.Streaming.PoolSize`, `s.AsyncLoadingTimeLimit=2.0`, GC interval tuning), and offers 1-click restore. |
| **Game Profiles & RTSS Manager** | Reads/writes `<GameExe>.cfg` in RTSS's `Profiles` directory (cloning `ProfileTemplates\Global` automatically if missing) with `[Framerate]` `Limit=<fps>` and `LimitDenominator=1`. Store per-game caps, tweaks, and notes with a 1-click **Activate / Restore Original** toggle. |
| **Opt-In Single-Player Process Helper** | Optional High Priority, Core-Group Pinning, and background app throttling strictly for explicitly user-whitelisted single-player `.exe` profiles — automatically reverting every process priority and affinity on game exit. |
| **Known Game Fixes & Shader Cache Helper** | Local searchable fix database (`Data/known_fixes.json`) covering DXVK wrappers, UE4/UE5 configs, and competitive VRR pacing guides, plus a built-in DirectX / NVIDIA / AMD / Intel shader cache scanner and 1-click cleanup helper. |
| **Windows Smoothness Audit** | Audits and safely toggles Power Plan, DWM MPO (`OverlayTestMode`), Xbox GameDVR, Windows OS VRR (`VRROptimizeEnable`), Game Mode, inspects HVCI / Core Isolation status, and runs a live scanner flagging background apps consuming **`> 2%` CPU** or **`> 800 MB` RAM**. |

---

## Anti-Cheat Safety & Transparency

Smoothy FPS strictly separates read-only telemetry & configuration files from process-level modifications:

| Category | Behavior |
| :--- | :--- |
| **Always Safe on Every Game** | Intel PresentMon ETW capture, 10 Hz system/VRAM/CPU monitoring, RTSS `.cfg` FPS caps, VRR `RefreshRate - 3` clamping, Multi-Run Comparison, PNG/CSV export, and Windows Smoothness Audit. No DLL injection or game memory tampering. |
| **Strictly Blocked on Anti-Cheat Titles** | Process priority and CPU affinity modifications are **opt-in single-player only** and hard-blocked on both an explicit blocklist (`VALORANT-Win64-Shipping.exe`, `Discovery.exe`, `RainbowSix.exe`, `bf6.exe`, `EasyAntiCheat`, `vgc.exe`, `BEService.exe`, `cs2.exe`, `r5apex.exe`, `RustClient.exe`, etc.) and any executable whose directory contains anti-cheat folders/DLLs (`EasyAntiCheat`, `BattlEye`, `EAAntiCheat`). |

---

## Quick Start (3 Steps)

1. **Extract & Fetch PresentMon:** Unzip `SmoothyFPS-v1.0.0-win-x64.zip`, launch `SmoothyFPS.exe` as Administrator, and click **Install / Update PresentMon** once to download Intel's official PresentMon CLI.
2. **Press `F9` In-Game:** Jump into your game and press `F9` (no Alt-Tab needed). Smoothy FPS plays a brief start/stop beep, captures 60 seconds of ETW frame times + 10 Hz system telemetry, and diagnoses every stutter.
3. **Apply Cap & A/B Verify:** Click **Apply Cap to RTSS** on your preferred VRR-clamped cap tier, run a second pass, and compare your before/after 1% Lows and Percentile Tail Curve in **Compare & Cards**.

---

## FAQ

<details open>
<summary><strong>Why does Windows SmartScreen show a warning on first launch?</strong></summary>

Independent Windows utilities without a commercial EV code-signing certificate trigger Windows Defender SmartScreen's *"Windows protected your PC"* prompt by default. Verify the download using the SHA-256 checksum above, then click **More info → Run anyway**.
</details>

<details>
<summary><strong>Why does Smoothy FPS request Administrator privileges?</strong></summary>

Two Windows requirements need elevation: Intel's **PresentMon** reads Windows ETW kernel presentation events, and writing per-game `.cfg` caps to `C:\Program Files (x86)\RivaTuner Statistics Server\Profiles` requires Administrator write permission.
</details>

<details>
<summary><strong>Why are recommended FPS caps clamped to RefreshRate - 3?</strong></summary>

On G-Sync and FreeSync (VRR) displays, letting frame rates hit or exceed your monitor's maximum refresh rate causes VRR to disengage, adding V-Sync input lag or tearing. Clamping to `Hz - 3` keeps every frame cleanly inside the VRR window (and can be toggled off anytime in the UI).
</details>

<details>
<summary><strong>Does Smoothy FPS run in the background or impact gaming performance?</strong></summary>

No. Smoothy FPS installs no startup service or background driver. When you aren't actively running a timed capture (or after you close the app), it uses zero CPU, GPU, or RAM — applied RTSS `.cfg` caps run natively inside RTSS.
</details>

<details>
<summary><strong>Are Engine.ini tweaks and Game Profiles reversible?</strong></summary>

Yes. Before modifying any Unreal Engine `Engine.ini`, Smoothy FPS always creates a timestamped `.bak` copy inside `./backups/` and provides a 1-click **Restore Original Backup** button. Game Profiles also store your original RTSS cap so toggling a profile off restores your previous limit.
</details>

---

## System Requirements

- **OS:** Windows 11 / Windows 10 (64-bit)
- **Runtime:** None required for the self-contained ZIP release (bundles .NET 8)
- **Optional Companion:** [RivaTuner Statistics Server (RTSS)](https://www.guru3d.com/download/rtss-rivatuner-statistics-server-download/) for 1-click per-game FPS caps
- **Privileges:** Administrator (for PresentMon ETW sessions & RTSS `Profiles` folder writes)
