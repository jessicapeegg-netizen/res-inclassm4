(() => {
  const canvas = document.getElementById("prism-canvas");
  const loopRoot = document.querySelector("[data-loop]");
  const toggleBtn = document.querySelector("[data-loop-toggle]");
  const nav = document.querySelector(".site-nav");

  // Retracting nav on downward scroll
  if (nav) {
    let lastY = window.scrollY;
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const y = window.scrollY;
          if (y > 120 && y > lastY + 8) {
            nav.classList.add("is-retracted");
          } else if (y < lastY - 8 || y <= 80) {
            nav.classList.remove("is-retracted");
          }
          lastY = y;
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  const state = {
    seen: true,
    hover: false,
    focus: false,
    held: reduced.matches,
    angleOffset: 0,
    phase: 0.28,
    rafId: 0,
    lastTime: 0
  };

  window.setPrismAngle = (deg) => {
    state.angleOffset = Number(deg) || 0;
    drawFrame(state.phase);
  };

  const getToken = (name) =>
    getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawFrame(state.phase);
  }

  function drawFrame(t) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;

    ctx.clearRect(0, 0, w, h);

    const spec1 = getToken("--spec-1") || "oklch(78% 0.15 32)";
    const spec2 = getToken("--spec-2") || "oklch(90% 0.15 105)";
    const spec3 = getToken("--spec-3") || "oklch(82% 0.13 175)";
    const spec4 = getToken("--spec-4") || "oklch(66% 0.15 270)";
    const shade = getToken("--color-shade") || "oklch(86% 0.05 212)";
    const light = getToken("--color-light") || "oklch(99.7% 0.004 95)";

    // Glass sunbeam drift: slow 60s cycle across right plaster wall
    const drift = Math.sin(t * Math.PI * 2) * 36;
    const tilt = (-18 + state.angleOffset * 0.45) * (Math.PI / 180);

    ctx.save();
    ctx.translate(w * 0.72 + drift, h * 0.48);
    ctx.rotate(tilt);

    // Subtle cool glass pane shadow field
    const paneGrad = ctx.createLinearGradient(-w * 0.42, 0, w * 0.48, 0);
    paneGrad.addColorStop(0, "transparent");
    paneGrad.addColorStop(0.28, shade);
    paneGrad.addColorStop(0.75, "transparent");
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = paneGrad;
    ctx.fillRect(-w * 0.45, -h * 0.85, w * 0.95, h * 1.7);

    // Refracted prism dispersion bands
    const bands = [
      { color: spec1, x: -72, width: 52, alpha: 0.22 },
      { color: spec2, x: -28, width: 58, alpha: 0.24 },
      { color: spec3, x: 18, width: 64, alpha: 0.26 },
      { color: spec4, x: 70, width: 56, alpha: 0.18 }
    ];

    bands.forEach((b) => {
      const g = ctx.createLinearGradient(b.x, 0, b.x + b.width, 0);
      g.addColorStop(0, "transparent");
      g.addColorStop(0.5, b.color);
      g.addColorStop(1, "transparent");
      ctx.globalAlpha = b.alpha;
      ctx.fillStyle = g;
      ctx.fillRect(b.x, -h * 0.9, b.width, h * 1.8);
    });

    // Crisp white caustic cusp along pane edge
    const cusp = ctx.createLinearGradient(-16, 0, 18, 0);
    cusp.addColorStop(0, "transparent");
    cusp.addColorStop(0.45, light);
    cusp.addColorStop(1, "transparent");
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = cusp;
    ctx.fillRect(-16, -h * 0.9, 34, h * 1.8);

    // Secondary thin specular seam
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = light;
    ctx.fillRect(108, -h * 0.85, 6, h * 1.7);

    ctx.restore();
  }

  function step(now) {
    if (!state.lastTime) state.lastTime = now;
    const dt = (now - state.lastTime) / 1000;
    state.lastTime = now;
    // 60-second glass drift cycle
    state.phase = (state.phase + dt / 60) % 1;
    drawFrame(state.phase);
    state.rafId = requestAnimationFrame(step);
  }

  function sync() {
    const shouldRun = state.seen && !state.hover && !state.focus && !state.held;
    if (loopRoot) loopRoot.classList.toggle("is-running", shouldRun);
    if (toggleBtn) {
      toggleBtn.textContent = state.held ? "เปิดแสงเคลื่อนไหว" : "พักแสงเคลื่อนไหว";
      toggleBtn.setAttribute("aria-pressed", String(state.held));
    }
    if (shouldRun && !state.rafId) {
      state.lastTime = 0;
      state.rafId = requestAnimationFrame(step);
    } else if (!shouldRun && state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      state.held = !state.held;
      sync();
    });
  }

  if (loopRoot) {
    [
      ["pointerenter", "hover", true],
      ["pointerleave", "hover", false],
      ["focusin", "focus", true],
      ["focusout", "focus", false]
    ].forEach(([evt, key, val]) =>
      loopRoot.addEventListener(evt, () => {
        state[key] = val;
        sync();
      })
    );

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        state.seen = entry.isIntersecting;
        sync();
      }).observe(loopRoot);
    }
  }

  window.addEventListener("resize", resize);
  resize();
  sync();
})();
