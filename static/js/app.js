/* ==========================================================================
   Remote Mouse Pro — Web Client Controller
   ========================================================================== */
(() => {
  "use strict";

  const SETTINGS_KEY = "rm_web_settings_v2";
  const GP_STORAGE_KEY = "rm_gamepad_layouts_v2";

  const DEFAULT_SETTINGS = {
    themeMode: "system", // "system" | "dark" | "light"
    mouseSoundEnabled: false,
    keyboardSoundEnabled: true,
    hapticsEnabled: true,
    sensitivity: 1.4,
    scrollSpeed: 1.0,
    launchDeck: "hub",
    kbNumberRow: true,
    kbMiniTrackpad: true,
    kbKeyHeight: "normal", // "compact" | "normal" | "tall"
    gpPreset: "asymmetric", // "asymmetric" | "symmetric"
  };

  let settings = loadSettings();

  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {}
  }

  // ---------- Audio & Haptics ----------
  const sounds = {
    click: new Audio("/static/sounds/click_haptic.wav"),
    key: new Audio("/static/sounds/key_standard.wav"),
    enter: new Audio("/static/sounds/key_enter.wav"),
    space: new Audio("/static/sounds/key_spacebar.wav"),
  };

  function playSound(type) {
    if (type === "click" && !settings.mouseSoundEnabled) return;
    if (type !== "click" && !settings.keyboardSoundEnabled) return;
    const base = sounds[type] || sounds.key;
    try {
      const clone = base.cloneNode();
      clone.volume = type === "click" ? 0.55 : 0.45;
      clone.play().catch(() => {});
    } catch {}
  }

  function triggerHaptic(ms = 12) {
    if (!settings.hapticsEnabled) return;
    if (navigator.vibrate) {
      try { navigator.vibrate(ms); } catch {}
    }
  }

  // ---------- Theme Engine ----------
  const mediaDark = window.matchMedia("(prefers-color-scheme: dark)");

  function applyTheme() {
    const resolved =
      settings.themeMode === "system"
        ? mediaDark.matches ? "dark" : "light"
        : settings.themeMode;
    document.documentElement.setAttribute("data-theme", resolved);
  }

  mediaDark.addEventListener("change", () => {
    if (settings.themeMode === "system") applyTheme();
  });
  applyTheme();

  // ---------- Splash Screen ----------
  window.addEventListener("load", () => {
    const splash = document.getElementById("splashOverlay");
    setTimeout(() => {
      splash.classList.add("fade-out");
      setTimeout(() => splash.remove(), 320);
    }, 650);
  });

  // ---------- Socket.IO Connection & Latency ----------
  const socket = io();
  const heroCard = document.getElementById("heroCard");
  const heroDot = document.getElementById("heroStatusDot");
  const heroStatusText = document.getElementById("heroStatusText");
  const latencyPill = document.getElementById("latencyPill");

  function setConnState(state) {
    heroDot.className = "status-dot " + state;
    heroCard.classList.toggle("connected", state === "connected");
    if (state === "connected") {
      heroStatusText.textContent = "ONLINE • SOCKET.IO";
      latencyPill.classList.remove("hidden");
    } else if (state === "connecting") {
      heroStatusText.textContent = "CONNECTING...";
      latencyPill.classList.add("hidden");
    } else {
      heroStatusText.textContent = "DISCONNECTED";
      latencyPill.classList.add("hidden");
    }
  }

  socket.on("connect", () => {
    setConnState("connected");
    socket.emit("ping_check", { ts: Date.now() });
  });

  socket.on("disconnect", () => {
    setConnState("disconnected");
  });

  socket.on("connect_error", () => {
    setConnState("disconnected");
  });

  socket.on("pong_check", (data) => {
    if (!data || typeof data.ts !== "number") return;
    const ms = Math.max(0, Date.now() - data.ts);
    latencyPill.textContent = ms < 1 ? "<1ms" : `${ms}ms`;
    latencyPill.style.color = ms <= 20 ? "var(--status-connected)" : "var(--status-connecting)";
  });

  setInterval(() => {
    if (socket.connected) {
      socket.emit("ping_check", { ts: Date.now() });
    }
  }, 3000);

  document.getElementById("heroReconnectBtn").addEventListener("click", () => {
    triggerHaptic();
    setConnState("connecting");
    socket.disconnect();
    socket.connect();
  });

  // ---------- Navigation State Machine ----------
  const bottomDockWrap = document.getElementById("bottomDockWrap");
  let currentScreen = "hub";

  function navigateTo(screenId) {
    // Release any held gamepad keys when leaving gamepad
    if (currentScreen === "gamepad" && screenId !== "gamepad") {
      socket.emit("gamepad_release_all");
      setGamepadEditMode(false);
    }

    document.querySelectorAll(".screen").forEach((el) => {
      el.classList.remove("active", "fullscreen");
    });

    const target = document.getElementById("screen-" + screenId);
    if (!target) return;
    target.classList.add("active");
    currentScreen = screenId;

    const showDock = screenId === "hub" || screenId === "settings";
    bottomDockWrap.classList.toggle("hidden", !showDock);

    document.querySelectorAll(".dock-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.dockTab === screenId);
    });

    if (screenId === "gamepad") {
      renderGamepadStage();
    }
  }

  document.querySelectorAll("[data-open-deck]").forEach((btn) => {
    btn.addEventListener("click", () => {
      triggerHaptic();
      navigateTo(btn.dataset.openDeck);
    });
  });

  document.querySelectorAll("[data-back-hub]").forEach((btn) => {
    btn.addEventListener("click", () => {
      triggerHaptic();
      navigateTo("hub");
    });
  });

  document.querySelectorAll(".dock-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      triggerHaptic();
      navigateTo(btn.dataset.dockTab);
    });
  });

  // Quick Shortcuts & Single Key Taps (Home, Media, Presentation, Macros)
  document.querySelectorAll("[data-shortcut]").forEach((btn) => {
    btn.addEventListener("click", () => {
      triggerHaptic(14);
      playSound("click");
      const keys = btn.dataset.shortcut.split("+").map((k) => k.trim());
      socket.emit("shortcut", { keys });
    });
  });

  document.querySelectorAll("[data-tap-key]").forEach((btn) => {
    btn.addEventListener("click", () => {
      triggerHaptic(12);
      playSound("click");
      socket.emit("key", { name: btn.dataset.tapKey, action: "tap" });
    });
  });

  // ---------- Trackpad & Mini-Trackpad Gesture Engine ----------
  function attachTrackpad(surfaceEl, { enableDragLock = true, dragPillEl = null } = {}) {
    let activeTouches = new Map();
    let isDragging = false;
    let lastTapTime = 0;
    let tapStartPos = null;
    let tapStartTime = 0;
    let movedSinceDown = false;
    let twoFingerStartPos = null;
    let twoFingerMoved = false;

    function dist(a, b) {
      return Math.hypot(a.x - b.x, a.y - b.y);
    }

    surfaceEl.addEventListener("touchstart", (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        activeTouches.set(t.identifier, { x: t.clientX, y: t.clientY });
      }

      if (activeTouches.size === 1) {
        const t = e.changedTouches[0];
        tapStartPos = { x: t.clientX, y: t.clientY };
        tapStartTime = Date.now();
        movedSinceDown = false;

        if (enableDragLock && tapStartTime - lastTapTime < 260) {
          isDragging = true;
          socket.emit("mouse_down", { button: "left" });
          if (dragPillEl) dragPillEl.classList.add("visible");
          triggerHaptic(15);
        }
      } else if (activeTouches.size === 2) {
        const pts = Array.from(activeTouches.values());
        twoFingerStartPos = {
          x: (pts[0].x + pts[1].x) / 2,
          y: (pts[0].y + pts[1].y) / 2,
        };
        twoFingerMoved = false;
      }
    }, { passive: false });

    surfaceEl.addEventListener("touchmove", (e) => {
      e.preventDefault();
      if (activeTouches.size === 1) {
        const t = e.changedTouches[0];
        const prev = activeTouches.get(t.identifier);
        if (!prev) return;
        const dx = (t.clientX - prev.x) * settings.sensitivity;
        const dy = (t.clientY - prev.y) * settings.sensitivity;
        if (tapStartPos && dist({ x: t.clientX, y: t.clientY }, tapStartPos) > 6) {
          movedSinceDown = true;
        }
        activeTouches.set(t.identifier, { x: t.clientX, y: t.clientY });
        if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
          socket.emit("move", { dx, dy });
        }
      } else if (activeTouches.size === 2) {
        for (const t of e.changedTouches) {
          if (activeTouches.has(t.identifier)) {
            activeTouches.set(t.identifier, { x: t.clientX, y: t.clientY });
          }
        }
        const pts = Array.from(activeTouches.values());
        const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
        if (twoFingerStartPos) {
          const sdx = (mid.x - twoFingerStartPos.x) * 0.12 * settings.scrollSpeed;
          const sdy = (twoFingerStartPos.y - mid.y) * 0.12 * settings.scrollSpeed;
          if (Math.abs(mid.x - twoFingerStartPos.x) > 4 || Math.abs(mid.y - twoFingerStartPos.y) > 4) {
            twoFingerMoved = true;
          }
          if (Math.abs(sdx) > 0.05 || Math.abs(sdy) > 0.05) {
            socket.emit("scroll", { dx: sdx, dy: sdy });
          }
          twoFingerStartPos = mid;
        }
      }
    }, { passive: false });

    surfaceEl.addEventListener("touchend", (e) => {
      e.preventDefault();
      const prevCount = activeTouches.size;
      for (const t of e.changedTouches) {
        activeTouches.delete(t.identifier);
      }

      if (isDragging && activeTouches.size === 0) {
        isDragging = false;
        socket.emit("mouse_up", { button: "left" });
        if (dragPillEl) dragPillEl.classList.remove("visible");
        lastTapTime = 0;
        return;
      }

      if (prevCount === 1 && activeTouches.size === 0 && !movedSinceDown && Date.now() - tapStartTime < 260) {
        lastTapTime = Date.now();
        playSound("click");
        triggerHaptic(10);
        socket.emit("click", { button: "left", count: 1 });
      } else if (prevCount === 2 && !twoFingerMoved) {
        playSound("click");
        triggerHaptic(12);
        socket.emit("click", { button: "right", count: 1 });
      }
    }, { passive: false });

    // Desktop Mouse Support for testing / desktop browser use
    let mouseDown = false;
    let lastMouse = null;
    let mouseMoved = false;

    surfaceEl.addEventListener("mousedown", (e) => {
      if (e.target.closest("button")) return;
      mouseDown = true;
      mouseMoved = false;
      lastMouse = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener("mousemove", (e) => {
      if (!mouseDown || !lastMouse) return;
      const dx = (e.clientX - lastMouse.x) * settings.sensitivity;
      const dy = (e.clientY - lastMouse.y) * settings.sensitivity;
      if (Math.abs(e.clientX - lastMouse.x) > 2 || Math.abs(e.clientY - lastMouse.y) > 2) {
        mouseMoved = true;
      }
      lastMouse = { x: e.clientX, y: e.clientY };
      if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
        socket.emit("move", { dx, dy });
      }
    });

    window.addEventListener("mouseup", () => {
      if (!mouseDown) return;
      mouseDown = false;
      if (!mouseMoved) {
        playSound("click");
        socket.emit("click", { button: "left", count: 1 });
      }
    });

    surfaceEl.addEventListener("wheel", (e) => {
      e.preventDefault();
      socket.emit("scroll", {
        dx: (-e.deltaX / 60) * settings.scrollSpeed,
        dy: (-e.deltaY / 60) * settings.scrollSpeed,
      });
    }, { passive: false });
  }

  attachTrackpad(document.getElementById("trackpadSurface"), {
    enableDragLock: true,
    dragPillEl: document.getElementById("dragPill"),
  });
  attachTrackpad(document.getElementById("kbMiniTrackpad"), { enableDragLock: false });

  document.getElementById("tpLeftBtn").addEventListener("click", () => {
    playSound("click"); triggerHaptic(10);
    socket.emit("click", { button: "left", count: 1 });
  });
  document.getElementById("tpMiddleBtn").addEventListener("click", () => {
    playSound("click"); triggerHaptic(10);
    socket.emit("gamepad_button_down", { input: "mouse_middle" });
    socket.emit("gamepad_button_up", { input: "mouse_middle" });
  });
  document.getElementById("tpRightBtn").addEventListener("click", () => {
    playSound("click"); triggerHaptic(12);
    socket.emit("click", { button: "right", count: 1 });
  });

  function toggleFullscreen(screenId) {
    const el = document.getElementById("screen-" + screenId);
    el.classList.toggle("fullscreen");
  }
  document.getElementById("tpFullscreenBtn").addEventListener("click", () => toggleFullscreen("touchpad"));
  document.getElementById("tpExitFsBtn").addEventListener("click", () => toggleFullscreen("touchpad"));

  // ---------- Gboard-Style Keyboard Engine ----------
  const kbRowsEl = document.getElementById("kbRows");
  const kbMiniEl = document.getElementById("kbMiniTrackpad");
  const kbSymBtn = document.getElementById("kbSymToggle");

  let kbState = {
    shift: false,
    symbols: false,
    mods: { ctrl: false, alt: false, cmd: false },
  };

  const KB_NUM_ROW = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
  const KB_ALPHA = [
    ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
    ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
    ["SHIFT", "z", "x", "c", "v", "b", "n", "m", "BACKSPACE"],
    ["?123", ",", "SPACE", ".", "ENTER"],
  ];
  const KB_SYM = [
    ["!", "@", "#", "$", "%", "^", "&", "*", "(", ")"],
    ["-", "_", "=", "+", "[", "]", "{", "}", "\\", "|"],
    [";", ":", "'", "\"", "<", ">", "/", "?", "BACKSPACE"],
    ["ABC", ",", "SPACE", ".", "ENTER"],
  ];

  function renderKeyboard() {
    kbRowsEl.setAttribute("data-key-height", settings.kbKeyHeight);
    kbMiniEl.classList.toggle("hidden", !settings.kbMiniTrackpad);
    kbSymBtn.classList.toggle("active", kbState.symbols);
    kbSymBtn.textContent = kbState.symbols ? "ABC" : "?123";

    const rows = [];
    if (settings.kbNumberRow && !kbState.symbols) {
      rows.push(KB_NUM_ROW);
    }
    const base = kbState.symbols ? KB_SYM : KB_ALPHA;
    base.forEach((r) => rows.push(r));

    kbRowsEl.innerHTML = "";
    rows.forEach((row) => {
      const rowDiv = document.createElement("div");
      rowDiv.className = "kb-row";

      row.forEach((key) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "kb-key";

        if (key === "SHIFT") {
          btn.className += " special wide" + (kbState.shift ? " active-mod" : "");
          btn.textContent = "Shift";
          btn.addEventListener("click", () => {
            playSound("key"); triggerHaptic(10);
            kbState.shift = !kbState.shift;
            renderKeyboard();
          });
        } else if (key === "BACKSPACE") {
          btn.className += " special wide";
          btn.textContent = "Del";
          btn.addEventListener("click", () => {
            playSound("key"); triggerHaptic(10);
            socket.emit("key", { name: "backspace", action: "tap" });
          });
        } else if (key === "ENTER") {
          btn.className += " special wide";
          btn.textContent = "Enter";
          btn.addEventListener("click", () => {
            playSound("enter"); triggerHaptic(12);
            socket.emit("key", { name: "enter", action: "tap" });
          });
        } else if (key === "SPACE") {
          btn.className += " space";
          btn.textContent = "Space";
          btn.addEventListener("click", () => {
            playSound("space"); triggerHaptic(10);
            socket.emit("key", { name: "space", action: "tap" });
          });
        } else if (key === "?123" || key === "ABC") {
          btn.className += " special wide";
          btn.textContent = key;
          btn.addEventListener("click", () => {
            playSound("key"); triggerHaptic(10);
            kbState.symbols = !kbState.symbols;
            renderKeyboard();
          });
        } else {
          const outChar = !kbState.symbols && kbState.shift ? key.toUpperCase() : key;
          btn.textContent = outChar;
          btn.addEventListener("click", () => {
            playSound("key"); triggerHaptic(8);
            const activeMods = Object.keys(kbState.mods).filter((m) => kbState.mods[m]);
            if (activeMods.length > 0) {
              socket.emit("shortcut", { keys: [...activeMods, key] });
              kbState.mods = { ctrl: false, alt: false, cmd: false };
              document.querySelectorAll("[data-mod]").forEach((m) => m.classList.remove("active-mod", "active"));
            } else {
              socket.emit("text", { text: outChar });
            }
            if (kbState.shift) {
              kbState.shift = false;
              renderKeyboard();
            }
          });
        }

        rowDiv.appendChild(btn);
      });
      kbRowsEl.appendChild(rowDiv);
    });
  }

  document.querySelectorAll("[data-mod]").forEach((btn) => {
    btn.addEventListener("click", () => {
      playSound("key"); triggerHaptic(10);
      const m = btn.dataset.mod;
      kbState.mods[m] = !kbState.mods[m];
      btn.classList.toggle("active", kbState.mods[m]);
    });
  });

  kbSymBtn.addEventListener("click", () => {
    playSound("key"); triggerHaptic(10);
    kbState.symbols = !kbState.symbols;
    renderKeyboard();
  });

  // ---------- Gamepad Studio Engine ----------
  const gpStage = document.getElementById("gpStage");
  const gpEditBtn = document.getElementById("gpEditBtn");
  const gpEditHud = document.getElementById("gpEditHud");
  const gpSelectedLabel = document.getElementById("gpSelectedLabel");
  const gpScaleSlider = document.getElementById("gpScaleSlider");
  const gpScaleResetBtn = document.getElementById("gpScaleResetBtn");
  const gpRebindOpenBtn = document.getElementById("gpRebindOpenBtn");
  const gpRebindOptions = document.getElementById("gpRebindOptions");
  const REBIND_CHOICES = ["q", "e", "r", "f", "space", "shift", "ctrl", "mouse_left", "mouse_right", "mouse_middle"];

  const DEFAULT_GP_PRESETS = {
    asymmetric: {
      LB: { x: 14, y: 12, scale: 1, key: "q" },
      LT: { x: 14, y: 24, scale: 1, key: "mouse_right" },
      RB: { x: 86, y: 12, scale: 1, key: "e" },
      RT: { x: 86, y: 24, scale: 1, key: "mouse_left" },
      LS_STICK: { x: 18, y: 50, scale: 1 },
      DPAD: { x: 34, y: 76, scale: 1 },
      ABXY: { x: 82, y: 48, scale: 1 },
      RS_STICK: { x: 66, y: 76, scale: 1 },
      CENTER: { x: 50, y: 16, scale: 1 },
    },
    symmetric: {
      LB: { x: 14, y: 12, scale: 1, key: "q" },
      LT: { x: 14, y: 24, scale: 1, key: "mouse_right" },
      RB: { x: 86, y: 12, scale: 1, key: "e" },
      RT: { x: 86, y: 24, scale: 1, key: "mouse_left" },
      DPAD: { x: 18, y: 48, scale: 1 },
      LS_STICK: { x: 34, y: 76, scale: 1 },
      ABXY: { x: 82, y: 48, scale: 1 },
      RS_STICK: { x: 66, y: 76, scale: 1 },
      CENTER: { x: 50, y: 16, scale: 1 },
    },
  };

  let gpLayouts = loadGpLayouts();
  let gpEditMode = false;
  let gpSelectedId = null;

  function loadGpLayouts() {
    try {
      const raw = localStorage.getItem(GP_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return JSON.parse(JSON.stringify(DEFAULT_GP_PRESETS));
  }

  function saveGpLayouts() {
    try {
      localStorage.setItem(GP_STORAGE_KEY, JSON.stringify(gpLayouts));
    } catch {}
  }

  function getActiveGpLayout() {
    if (!gpLayouts[settings.gpPreset]) {
      gpLayouts[settings.gpPreset] = JSON.parse(JSON.stringify(DEFAULT_GP_PRESETS[settings.gpPreset]));
    }
    return gpLayouts[settings.gpPreset];
  }

  function setGamepadEditMode(enabled) {
    gpEditMode = enabled;
    gpEditBtn.classList.toggle("active", enabled);
    gpEditHud.classList.toggle("hidden", !enabled);
    if (!enabled) gpSelectedId = null;
    renderGamepadStage();
  }

  gpEditBtn.addEventListener("click", () => {
    triggerHaptic();
    setGamepadEditMode(!gpEditMode);
  });
  document.getElementById("gpHudDoneBtn").addEventListener("click", () => setGamepadEditMode(false));
  document.getElementById("gpHudFlipBtn").addEventListener("click", () => {
    gpEditHud.classList.toggle("dock-bottom");
  });

  function updateSelectedScale(newScale) {
    if (!gpSelectedId) return;
    const clamped = Math.min(1.5, Math.max(0.65, Math.round(newScale * 20) / 20));
    const layout = getActiveGpLayout();
    if (!layout[gpSelectedId]) return;
    layout[gpSelectedId].scale = clamped;
    saveGpLayouts();
    gpScaleSlider.value = clamped;
    gpScaleResetBtn.textContent = `${Math.round(clamped * 100)}%`;
    const el = gpStage.querySelector(`[data-gp-id="${gpSelectedId}"]`);
    if (el) el.style.setProperty("--gp-scale", clamped);
  }

  gpScaleSlider.addEventListener("input", (e) => updateSelectedScale(parseFloat(e.target.value)));
  document.getElementById("gpScaleDownBtn").addEventListener("click", () => {
    if (gpSelectedId) updateSelectedScale((getActiveGpLayout()[gpSelectedId].scale || 1) - 0.05);
  });
  document.getElementById("gpScaleUpBtn").addEventListener("click", () => {
    if (gpSelectedId) updateSelectedScale((getActiveGpLayout()[gpSelectedId].scale || 1) + 0.05);
  });
  gpScaleResetBtn.addEventListener("click", () => updateSelectedScale(1.0));

  function makeMovable(el, id) {
    let dragging = false;
    let startX = 0, startY = 0;

    el.addEventListener("pointerdown", (e) => {
      if (!gpEditMode) return;
      e.preventDefault();
      e.stopPropagation();
      gpSelectedId = id;
      const layout = getActiveGpLayout();
      const s = layout[id].scale || 1;
      gpSelectedLabel.textContent = `Selected: ${id}`;
      gpScaleSlider.value = s;
      gpScaleResetBtn.textContent = `${Math.round(s * 100)}%`;
      gpRebindOpenBtn.classList.toggle("hidden", !layout[id].key);

      gpStage.querySelectorAll(".gp-control").forEach((c) => c.classList.remove("edit-selected"));
      el.classList.add("edit-selected");

      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      el.setPointerCapture(e.pointerId);
    });

    el.addEventListener("pointermove", (e) => {
      if (!gpEditMode || !dragging) return;
      const rect = gpStage.getBoundingClientRect();
      const dxPct = ((e.clientX - startX) / rect.width) * 100;
      const dyPct = ((e.clientY - startY) / rect.height) * 100;
      startX = e.clientX;
      startY = e.clientY;
      const layout = getActiveGpLayout();
      layout[id].x = Math.min(94, Math.max(6, layout[id].x + dxPct));
      layout[id].y = Math.min(92, Math.max(8, layout[id].y + dyPct));
      el.style.left = layout[id].x + "%";
      el.style.top = layout[id].y + "%";
    });

    el.addEventListener("pointerup", () => {
      if (dragging) {
        dragging = false;
        saveGpLayouts();
      }
    });
  }

  function bindGamepadHold(el, inputCode) {
    const down = (e) => {
      if (gpEditMode) return;
      e.preventDefault();
      el.classList.add("pressed");
      triggerHaptic(10);
      socket.emit("gamepad_button_down", { input: inputCode });
    };
    const up = (e) => {
      if (gpEditMode) return;
      e.preventDefault();
      el.classList.remove("pressed");
      socket.emit("gamepad_button_up", { input: inputCode });
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", up);
  }

  function bindAnalogStick(stickEl, isLeft) {
    const knob = stickEl.querySelector(".gp-stick-knob");
    const maxR = 32;
    let active = false;

    function updateStick(clientX, clientY) {
      const rect = stickEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const d = Math.hypot(dx, dy);
      if (d > maxR) {
        dx = (dx / d) * maxR;
        dy = (dy / d) * maxR;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;

      if (isLeft) {
        const keys = [];
        if (dy < -10) keys.push("w");
        if (dy > 10) keys.push("s");
        if (dx < -10) keys.push("a");
        if (dx > 10) keys.push("d");
        socket.emit("gamepad_stick_sync", { keys });
      } else {
        const mx = (dx / maxR) * 8 * settings.sensitivity;
        const my = (dy / maxR) * 8 * settings.sensitivity;
        if (Math.abs(mx) > 0.6 || Math.abs(my) > 0.6) {
          socket.emit("move", { dx: mx, dy: my });
        }
      }
    }

    stickEl.addEventListener("pointerdown", (e) => {
      if (gpEditMode) return;
      e.preventDefault();
      active = true;
      stickEl.setPointerCapture(e.pointerId);
      updateStick(e.clientX, e.clientY);
    });

    stickEl.addEventListener("pointermove", (e) => {
      if (!active || gpEditMode) return;
      updateStick(e.clientX, e.clientY);
    });

    const reset = () => {
      if (!active) return;
      active = false;
      knob.style.transform = "translate(0px, 0px)";
      if (isLeft) socket.emit("gamepad_stick_sync", { keys: [] });
    };
    stickEl.addEventListener("pointerup", reset);
    stickEl.addEventListener("pointercancel", reset);
  }

  function renderGamepadStage() {
    const layout = getActiveGpLayout();
    gpStage.innerHTML = "";

    const place = (id, html) => {
      const cfg = layout[id];
      const wrap = document.createElement("div");
      wrap.className = "gp-control" + (gpEditMode && gpSelectedId === id ? " edit-selected" : "");
      wrap.dataset.gpId = id;
      wrap.style.left = cfg.x + "%";
      wrap.style.top = cfg.y + "%";
      wrap.style.setProperty("--gp-scale", cfg.scale || 1);
      wrap.innerHTML = html;
      makeMovable(wrap, id);
      gpStage.appendChild(wrap);
      return wrap;
    };

    // Shoulders
    ["LB", "LT", "RB", "RT"].forEach((id) => {
      const el = place(id, `<button class="gp-shoulder-btn" type="button">${id}</button>`);
      bindGamepadHold(el.querySelector("button"), layout[id].key);
    });

    // D-Pad
    const dpadWrap = place("DPAD", `
      <div class="gp-dpad">
        <button class="gp-dpad-btn" data-dir="UP" type="button">▲</button>
        <button class="gp-dpad-btn" data-dir="LEFT" type="button">◀</button>
        <button class="gp-dpad-btn" data-dir="RIGHT" type="button">▶</button>
        <button class="gp-dpad-btn" data-dir="DOWN" type="button">▼</button>
      </div>
    `);
    const dirMap = { UP: "up", DOWN: "down", LEFT: "left", RIGHT: "right" };
    dpadWrap.querySelectorAll(".gp-dpad-btn").forEach((b) => {
      bindGamepadHold(b, dirMap[b.dataset.dir]);
    });

    // Unified ABXY Diamond Cluster
    const abxyWrap = place("ABXY", `
      <div class="gp-abxy-cluster">
        <button class="gp-matte-btn" data-btn="Y" type="button">Y</button>
        <button class="gp-matte-btn" data-btn="X" type="button">X</button>
        <button class="gp-matte-btn" data-btn="B" type="button">B</button>
        <button class="gp-matte-btn" data-btn="A" type="button">A</button>
      </div>
    `);
    const abxyMap = { A: "space", B: "c", X: "r", Y: "f" };
    abxyWrap.querySelectorAll(".gp-matte-btn").forEach((b) => {
      bindGamepadHold(b, abxyMap[b.dataset.btn]);
    });

    // Analog Sticks
    const lsWrap = place("LS_STICK", `<div class="gp-stick"><div class="gp-stick-ring"></div><div class="gp-stick-knob"></div></div>`);
    bindAnalogStick(lsWrap.querySelector(".gp-stick"), true);

    const rsWrap = place("RS_STICK", `<div class="gp-stick"><div class="gp-stick-ring"></div><div class="gp-stick-knob"></div></div>`);
    bindAnalogStick(rsWrap.querySelector(".gp-stick"), false);

    // Center Pills
    const centerWrap = place("CENTER", `
      <div class="gp-center-pills">
        <button class="gp-pill-btn" data-c="tab" type="button">Select</button>
        <button class="gp-pill-btn" data-c="esc" type="button">Start</button>
      </div>
    `);
    centerWrap.querySelectorAll(".gp-pill-btn").forEach((b) => {
      bindGamepadHold(b, b.dataset.c);
    });
  }

  document.getElementById("gpFullscreenBtn").addEventListener("click", () => toggleFullscreen("gamepad"));
  document.getElementById("gpExitFsBtn").addEventListener("click", () => toggleFullscreen("gamepad"));

  gpRebindOpenBtn.addEventListener("click", () => {
    if (!gpSelectedId) return;
    const layout = getActiveGpLayout();
    const currentKey = layout[gpSelectedId]?.key;
    if (!currentKey) return;
    document.getElementById("gpRebindTitle").textContent = `Rebind ${gpSelectedId}`;
    gpRebindOptions.innerHTML = "";
    REBIND_CHOICES.forEach((choice) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "seg-pill mono" + (choice === currentKey ? " active" : "");
      btn.textContent = choice;
      btn.addEventListener("click", () => {
        layout[gpSelectedId].key = choice;
        saveGpLayouts();
        renderGamepadStage();
        document.getElementById("gpRebindModal").classList.add("hidden");
      });
      gpRebindOptions.appendChild(btn);
    });
    document.getElementById("gpRebindModal").classList.remove("hidden");
  });

  // ---------- Presentation Rehearsal Timer ----------
  let presSeconds = 0;
  let presInterval = null;
  const presDisplay = document.getElementById("presTimerDisplay");
  const presToggle = document.getElementById("presTimerToggle");

  function updatePresDisplay() {
    const m = String(Math.floor(presSeconds / 60)).padStart(2, "0");
    const s = String(presSeconds % 60).padStart(2, "0");
    presDisplay.textContent = `${m}:${s}`;
  }

  presToggle.addEventListener("click", () => {
    triggerHaptic();
    if (presInterval) {
      clearInterval(presInterval);
      presInterval = null;
      presToggle.textContent = "Resume Timer";
    } else {
      presInterval = setInterval(() => {
        presSeconds++;
        updatePresDisplay();
      }, 1000);
      presToggle.textContent = "Pause Timer";
    }
  });

  document.getElementById("presTimerReset").addEventListener("click", () => {
    triggerHaptic();
    if (presInterval) { clearInterval(presInterval); presInterval = null; }
    presSeconds = 0;
    updatePresDisplay();
    presToggle.textContent = "Start Timer";
  });

  // ---------- Settings & Modals ----------
  function syncSettingsUI() {
    document.querySelectorAll("[data-theme-val]").forEach((b) => {
      b.classList.toggle("active", b.dataset.themeVal === settings.themeMode);
    });
    document.querySelectorAll("[data-launch-val]").forEach((b) => {
      b.classList.toggle("active", b.dataset.launchVal === settings.launchDeck);
    });
    document.querySelectorAll("[data-kh-val]").forEach((b) => {
      b.classList.toggle("active", b.dataset.khVal === settings.kbKeyHeight);
    });
    document.querySelectorAll("[data-preset-val]").forEach((b) => {
      b.classList.toggle("active", b.dataset.presetVal === settings.gpPreset);
    });

    document.getElementById("toggleMouseSound").classList.toggle("on", settings.mouseSoundEnabled);
    document.getElementById("toggleKeyboardSound").classList.toggle("on", settings.keyboardSoundEnabled);
    document.getElementById("toggleHaptics").classList.toggle("on", settings.hapticsEnabled);
    document.getElementById("toggleKbNumbers").classList.toggle("on", settings.kbNumberRow);
    document.getElementById("toggleKbTrackpad").classList.toggle("on", settings.kbMiniTrackpad);

    document.getElementById("sensSlider").value = settings.sensitivity;
    document.getElementById("sensVal").textContent = `${settings.sensitivity.toFixed(1)}x`;
    document.getElementById("scrollSlider").value = settings.scrollSpeed;
    document.getElementById("scrollVal").textContent = `${settings.scrollSpeed.toFixed(1)}x`;
  }

  document.querySelectorAll("[data-theme-val]").forEach((b) => {
    b.addEventListener("click", () => {
      settings.themeMode = b.dataset.themeVal;
      saveSettings(); applyTheme(); syncSettingsUI();
    });
  });

  document.querySelectorAll("[data-launch-val]").forEach((b) => {
    b.addEventListener("click", () => {
      settings.launchDeck = b.dataset.launchVal;
      saveSettings(); syncSettingsUI();
    });
  });

  function bindSwitch(id, key, onChange) {
    document.getElementById(id).addEventListener("click", () => {
      triggerHaptic(8);
      settings[key] = !settings[key];
      saveSettings();
      syncSettingsUI();
      if (onChange) onChange();
    });
  }

  bindSwitch("toggleMouseSound", "mouseSoundEnabled");
  bindSwitch("toggleKeyboardSound", "keyboardSoundEnabled");
  bindSwitch("toggleHaptics", "hapticsEnabled");
  bindSwitch("toggleKbNumbers", "kbNumberRow", renderKeyboard);
  bindSwitch("toggleKbTrackpad", "kbMiniTrackpad", renderKeyboard);

  document.getElementById("sensSlider").addEventListener("input", (e) => {
    settings.sensitivity = parseFloat(e.target.value);
    saveSettings(); syncSettingsUI();
  });

  document.getElementById("scrollSlider").addEventListener("input", (e) => {
    settings.scrollSpeed = parseFloat(e.target.value);
    saveSettings(); syncSettingsUI();
  });

  document.querySelectorAll("[data-kh-val]").forEach((b) => {
    b.addEventListener("click", () => {
      settings.kbKeyHeight = b.dataset.khVal;
      saveSettings(); syncSettingsUI(); renderKeyboard();
    });
  });

  document.querySelectorAll("[data-preset-val]").forEach((b) => {
    b.addEventListener("click", () => {
      settings.gpPreset = b.dataset.presetVal;
      saveSettings(); syncSettingsUI(); renderGamepadStage();
    });
  });

  document.getElementById("resetSettingsBtn").addEventListener("click", () => {
    settings = { ...DEFAULT_SETTINGS };
    saveSettings(); applyTheme(); syncSettingsUI(); renderKeyboard();
  });

  // Modals
  document.getElementById("kbSettingsOpenBtn").addEventListener("click", () => {
    document.getElementById("kbSettingsModal").classList.remove("hidden");
  });
  document.getElementById("gpSettingsOpenBtn").addEventListener("click", () => {
    document.getElementById("gpSettingsModal").classList.remove("hidden");
  });
  document.getElementById("gpOpenMoveResizeBtn").addEventListener("click", () => {
    document.getElementById("gpSettingsModal").classList.add("hidden");
    setGamepadEditMode(true);
  });
  document.getElementById("gpResetLayoutBtn").addEventListener("click", () => {
    gpLayouts[settings.gpPreset] = JSON.parse(JSON.stringify(DEFAULT_GP_PRESETS[settings.gpPreset]));
    saveGpLayouts();
    renderGamepadStage();
    document.getElementById("gpSettingsModal").classList.add("hidden");
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.closeModal).classList.add("hidden");
    });
  });

  // Initial Render
  syncSettingsUI();
  renderKeyboard();
  if (settings.launchDeck && settings.launchDeck !== "hub") {
    navigateTo(settings.launchDeck);
  }
})();
