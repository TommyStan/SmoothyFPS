(() => {
  // Interactive Hero Frame-Time Simulator (Uncapped Spiky vs. Smoothy FPS VRR-Clamped RTSS Cap)
  const canvas = document.getElementById("frametimeCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const modeButtons = document.querySelectorAll(".mode-btn");
  const badgeEl = document.getElementById("canvasBadge");

  const statAvg = document.getElementById("statAvg");
  const statLow1 = document.getElementById("statLow1");
  const statLow01 = document.getElementById("statLow01");
  const statJitter = document.getElementById("statJitter");

  const MODES = {
    uncapped: {
      badge: "Uncapped • GPU Queue & Pacing Variance",
      badgeColor: "#f59e0b",
      lineColor: "#38bdf8",
      spikeColor: "#ef4444",
      avg: "138.4",
      low1: "61.2",
      low01: "34.8",
      jitter: "4.62 ms",
      baseMs: 7.2,
      variance: 2.3,
      spikeChance: 0.085,
      spikeRange: [16, 30]
    },
    capped: {
      badge: "Balanced RTSS Cap • 135 FPS (7.41 ms Budget)",
      badgeColor: "#22c55e",
      lineColor: "#22c55e",
      spikeColor: "#38bdf8",
      avg: "135.0",
      low1: "131.6",
      low01: "124.2",
      jitter: "0.34 ms",
      baseMs: 7.41,
      variance: 0.22,
      spikeChance: 0.008,
      spikeRange: [8.4, 10.2]
    }
  };

  let currentMode = "capped";
  const maxPoints = 140;
  let points = [];

  function generateNextPoint(mode) {
    const cfg = MODES[mode];
    if (Math.random() < cfg.spikeChance) {
      const [lo, hi] = cfg.spikeRange;
      return lo + Math.random() * (hi - lo);
    }
    const wave = Math.sin(Date.now() * 0.003) * (cfg.variance * 0.35);
    return Math.max(3.5, cfg.baseMs + (Math.random() - 0.5) * cfg.variance * 2 + wave);
  }

  function seedPoints(mode) {
    points = [];
    for (let i = 0; i < maxPoints; i++) {
      points.push(generateNextPoint(mode));
    }
  }

  function applyModeUI(mode) {
    currentMode = mode;
    const cfg = MODES[mode];
    modeButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === mode);
    });
    if (badgeEl) {
      badgeEl.textContent = cfg.badge;
      badgeEl.style.color = cfg.badgeColor;
      badgeEl.style.borderColor = cfg.badgeColor + "55";
    }
    if (statAvg) statAvg.textContent = cfg.avg;
    if (statLow1) {
      statLow1.textContent = cfg.low1;
      statLow1.style.color = mode === "capped" ? "#22c55e" : "#f59e0b";
    }
    if (statLow01) {
      statLow01.textContent = cfg.low01;
      statLow01.style.color = mode === "capped" ? "#38bdf8" : "#ef4444";
    }
    if (statJitter) {
      statJitter.textContent = cfg.jitter;
      statJitter.style.color = mode === "capped" ? "#22c55e" : "#f1f5f9";
    }
    seedPoints(mode);
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => applyModeUI(btn.dataset.mode));
  });

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(300, Math.floor(rect.width * dpr));
    canvas.height = Math.max(160, Math.floor(rect.height * dpr));
  }

  let frameTick = 0;
  function renderLoop() {
    if (ctx && canvas) {
      frameTick++;
      if (frameTick % 4 === 0) {
        points.shift();
        points.push(generateNextPoint(currentMode));
      }

      const w = canvas.width;
      const h = canvas.height;
      const padTop = 36;
      const padBottom = 22;
      const plotH = h - padTop - padBottom;
      const maxMs = 34;

      ctx.clearRect(0, 0, w, h);

      // Horizontal reference grid (8ms, 16.6ms, 24ms)
      const gridLines = [
        { ms: 8, label: "8 ms (125 FPS)" },
        { ms: 16.67, label: "16.7 ms (60 FPS)" },
        { ms: 25, label: "25 ms" }
      ];
      ctx.font = `${Math.max(10, Math.round(w / 46))}px "JetBrains Mono", Consolas, monospace`;
      gridLines.forEach((g) => {
        const y = padTop + plotH - (g.ms / maxMs) * plotH;
        ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();

        ctx.fillStyle = "rgba(148, 163, 184, 0.55)";
        ctx.fillText(g.label, 10, y - 4);
      });

      // 2x median stutter threshold dashed line
      const hitchY = padTop + plotH - (14.8 / maxMs) * plotH;
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = "rgba(245, 158, 11, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, hitchY);
      ctx.lineTo(w, hitchY);
      ctx.stroke();
      ctx.restore();

      const cfg = MODES[currentMode];

      // Gradient fill underneath frame-time curve
      const grad = ctx.createLinearGradient(0, padTop, 0, h - padBottom);
      grad.addColorStop(0, currentMode === "capped" ? "rgba(34, 197, 94, 0.25)" : "rgba(56, 189, 248, 0.24)");
      grad.addColorStop(1, "rgba(6, 9, 17, 0)");

      ctx.beginPath();
      for (let i = 0; i < points.length; i++) {
        const x = (i / (points.length - 1)) * w;
        const clamped = Math.min(maxMs, points[i]);
        const y = padTop + plotH - (clamped / maxMs) * plotH;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h - padBottom);
      ctx.lineTo(0, h - padBottom);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Main line
      ctx.beginPath();
      for (let i = 0; i < points.length; i++) {
        const x = (i / (points.length - 1)) * w;
        const clamped = Math.min(maxMs, points[i]);
        const y = padTop + plotH - (clamped / maxMs) * plotH;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = cfg.lineColor;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Highlight stutter peaks (>14.8ms)
      for (let i = 0; i < points.length; i++) {
        if (points[i] > 14.8) {
          const x = (i / (points.length - 1)) * w;
          const clamped = Math.min(maxMs, points[i]);
          const y = padTop + plotH - (clamped / maxMs) * plotH;
          ctx.fillStyle = cfg.spikeColor;
          ctx.beginPath();
          ctx.arc(x, y, 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    requestAnimationFrame(renderLoop);
  }

  if (canvas) {
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    applyModeUI("capped");
    requestAnimationFrame(renderLoop);
  }

  // Interactive Feature Suite Tabs
  const suiteTabs = document.querySelectorAll(".suite-tab");
  const suitePanels = document.querySelectorAll(".suite-panel");

  suiteTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      suiteTabs.forEach((t) => t.classList.toggle("active", t === tab));
      suitePanels.forEach((p) => p.classList.toggle("active", p.dataset.panel === target));
    });
  });

  // Mobile Hamburger Drawer
  const menuBtn = document.getElementById("mobileMenuBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  if (menuBtn && mobileMenu) {
    const closeMenu = () => {
      menuBtn.setAttribute("aria-expanded", "false");
      mobileMenu.hidden = true;
    };

    menuBtn.addEventListener("click", () => {
      const isOpen = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", String(!isOpen));
      mobileMenu.hidden = isOpen;
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 980) closeMenu();
    });
  }

  // Copy SHA-256 button
  const copyBtn = document.getElementById("copyShaBtn");
  const shaEl = document.getElementById("sha256Value");
  if (copyBtn && shaEl) {
    copyBtn.addEventListener("click", async () => {
      const hash = shaEl.textContent.trim();
      try {
        await navigator.clipboard.writeText(hash);
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
          copyBtn.textContent = "Copy SHA-256";
        }, 1800);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(shaEl);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        copyBtn.textContent = "Selected";
      }
    });
  }
})();
