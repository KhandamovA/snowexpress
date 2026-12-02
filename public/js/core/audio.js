import { MEDIA_MANIFEST, resolveMediaUrl } from "./media_manifest.js";

export function createAudio() {
  let ctxA = null, master = null, musicTimer = null, enabled = true, step = 0;
  let autoplayPending = false;
  let melodyIdx = 0;
  let activeBgmEl = null;
  let activeBgmKey = "menu";
  let activeBgmBaseVol = 0.35;
  let masterVol = 0.85; // 0.0 .. 1.0 (controlled by Pause volume slider!)
  let duckFactor = 1.0; // 1.0 normal, 0.25 ducked when custom MP4 video with audio plays in ch8_hall!
  let fadeRaf = null;

  const sfxCache = new Map();

  const MELODIES = [
    {
      name: "Зимний экспресс",
      notes: [261.63, 329.63, 392.0, 523.25, 493.88, 392.0, 329.63, 293.66, 349.23, 440.0, 523.25, 392.0],
    },
    {
      name: "Ярмарочная карусель",
      notes: [392.0, 440.0, 493.88, 587.33, 523.25, 493.88, 440.0, 392.0, 329.63, 392.0, 493.88, 440.0],
    },
    {
      name: "Хрустальный вальс",
      notes: [523.25, 493.88, 440.0, 392.0, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0, 329.63],
    },
  ];

  function clamp01(v) { return Math.max(0, Math.min(1, v)); }

  function safeUrl(u) {
    if (!u || typeof u !== "string") return null;
    try { return encodeURI(u); } catch (_) { return u; }
  }

  function resolveEntry(entry, defaultVol) {
    if (!entry) return { file: null, rawFile: null, volume: defaultVol };
    if (typeof entry === "string") return { file: safeUrl(resolveMediaUrl(entry)), rawFile: safeUrl(entry), volume: defaultVol };
    const v = typeof entry.volume === "number" ? clamp01(entry.volume) : defaultVol;
    return { file: safeUrl(resolveMediaUrl(entry.file)), rawFile: safeUrl(entry.file), volume: v };
  }

  function applyVolumes() {
    if (master) master.gain.value = 0.22 * masterVol * duckFactor;
    if (activeBgmEl) {
      try { activeBgmEl.volume = clamp01(activeBgmBaseVol * masterVol * duckFactor); } catch (_) {}
    }
  }

  function setMasterVolume(v) {
    masterVol = clamp01(Number(v));
    applyVolumes();
  }

  function getMasterVolume() {
    return masterVol;
  }

  function setDucking(ducked) {
    duckFactor = ducked ? 0.22 : 1.0;
    applyVolumes();
  }

  function ensure() {
    if (!ctxA) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctxA = new AC();
      master = ctxA.createGain();
      master.gain.value = 0.22 * masterVol * duckFactor;
      master.connect(ctxA.destination);
    }
    if (ctxA.state === "suspended") ctxA.resume();
  }

  function playSfxFile(key, volume = 0.65) {
    const cfg = resolveEntry(MEDIA_MANIFEST.sfx[key], volume);
    if (!cfg.file || typeof Audio === "undefined") return false;
    try {
      let el = sfxCache.get(key);
      if (!el || el._src !== cfg.file) {
        el = new Audio(cfg.file);
        el._src = cfg.file;
        el._broken = false;
        el.addEventListener("error", () => { el._broken = true; });
        sfxCache.set(key, el);
      }
      if (el._broken) return false;
      const clone = el.cloneNode();
      clone.volume = clamp01(cfg.volume * masterVol);
      const p = clone.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
      return true;
    } catch (_) {
      return false;
    }
  }

  function fadeOutAndStop(el, durMs = 750) {
    if (!el) return;
    const startVol = el.volume || 0;
    const t0 = Date.now();
    const timer = setInterval(() => {
      const f = Math.min(1, (Date.now() - t0) / durMs);
      try { el.volume = clamp01(startVol * (1 - f)); } catch (_) {}
      if (f >= 1) {
        clearInterval(timer);
        try { el.pause(); } catch (_) {}
      }
    }, 45);
  }

  function startBgmElement(trackKey, forceUrl = null) {
    const prevEl = activeBgmEl;
    if (!trackKey) {
      activeBgmEl = null;
      if (prevEl) fadeOutAndStop(prevEl, 800);
      return;
    }
    const cfg = resolveEntry(MEDIA_MANIFEST.bgm[trackKey], 0.35);
    // Keep current custom music running during minigames whose own track is null
    if (!cfg.file && trackKey.startsWith("mg_") && prevEl) return;
    activeBgmEl = null;
    if (prevEl) fadeOutAndStop(prevEl, 800);
    activeBgmBaseVol = cfg.volume;
    const targetUrl = forceUrl || cfg.file;
    if (!targetUrl || !enabled || typeof Audio === "undefined") return;
    try {
      const el = new Audio(targetUrl);
      el.loop = true;
      el.volume = 0;
      el.addEventListener("error", () => {
        // Automatic fallback from CDN URL to local relative assets/audio/... on the same server!
        if (!forceUrl && cfg.rawFile && cfg.rawFile !== targetUrl) {
          console.warn("[SnowExpress Audio] CDN недоступен, пробую локальный файл:", cfg.rawFile);
          if (activeBgmEl === el) startBgmElement(trackKey, cfg.rawFile);
          return;
        }
        console.warn("[SnowExpress Audio] Не удалось загрузить трек:", trackKey, "->", targetUrl);
        if (activeBgmEl === el) activeBgmEl = null;
      });
      activeBgmEl = el;
      const p = el.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => { autoplayPending = true; });
      }
      // Smooth 0.85s fade-in crossfade!
      const t0 = Date.now();
      if (fadeRaf) clearInterval(fadeRaf);
      fadeRaf = setInterval(() => {
        if (activeBgmEl !== el) { clearInterval(fadeRaf); fadeRaf = null; return; }
        const f = Math.min(1, (Date.now() - t0) / 850);
        try { el.volume = clamp01(activeBgmBaseVol * masterVol * duckFactor * f); } catch (_) {}
        if (f >= 1) { clearInterval(fadeRaf); fadeRaf = null; }
      }, 45);
    } catch (_) {
      activeBgmEl = null;
    }
  }

  function setBgmTrack(trackKey) {
    if (activeBgmKey === trackKey && activeBgmEl) return;
    activeBgmKey = trackKey;
    startBgmElement(trackKey);
  }

  function chime(freq, dur = 0.22) {
    if (!enabled) return;
    if (playSfxFile("chime", 0.55)) return;
    ensure();
    const o = ctxA.createOscillator(), g = ctxA.createGain();
    o.type = "triangle"; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ctxA.currentTime);
    g.gain.exponentialRampToValueAtTime(0.09, ctxA.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctxA.currentTime + dur);
    o.connect(g); g.connect(master); o.start(); o.stop(ctxA.currentTime + dur + 0.04);
  }

  function chimeSynthOnly(freq, dur = 0.22) {
    if (!enabled) return;
    ensure();
    const o = ctxA.createOscillator(), g = ctxA.createGain();
    o.type = "triangle"; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ctxA.currentTime);
    g.gain.exponentialRampToValueAtTime(0.09, ctxA.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctxA.currentTime + dur);
    o.connect(g); g.connect(master); o.start(); o.stop(ctxA.currentTime + dur + 0.04);
  }

  function musicBoxNote(freq, dur = 0.55) {
    if (!enabled) return;
    if (playSfxFile("music_box", 0.55)) return;
    ensure();
    const o = ctxA.createOscillator(), g = ctxA.createGain();
    o.type = "sine"; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ctxA.currentTime);
    g.gain.exponentialRampToValueAtTime(0.08, ctxA.currentTime + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, ctxA.currentTime + dur);
    o.connect(g); g.connect(master); o.start(); o.stop(ctxA.currentTime + dur + 0.05);
  }

  function clockChime() {
    if (!enabled) return;
    if (playSfxFile("clock_chime", 0.7)) return;
    ensure();
    [196.0, 392.0, 587.33].forEach((f, idx) => {
      const o = ctxA.createOscillator(), g = ctxA.createGain();
      o.type = idx === 0 ? "sine" : "triangle";
      o.frequency.value = f;
      const amp = idx === 0 ? 0.14 : (idx === 1 ? 0.06 : 0.03);
      const dur = idx === 0 ? 1.15 : 0.7;
      g.gain.setValueAtTime(0.0001, ctxA.currentTime);
      g.gain.exponentialRampToValueAtTime(amp, ctxA.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctxA.currentTime + dur);
      o.connect(g); g.connect(master); o.start(); o.stop(ctxA.currentTime + dur + 0.05);
    });
  }

  function fireworkPop(big = false) {
    if (!enabled) return;
    if (playSfxFile("firework", big ? 0.7 : 0.5)) return;
    ensure();
    const base = big ? 130 : 170;
    const o = ctxA.createOscillator(), g = ctxA.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(base, ctxA.currentTime);
    o.frequency.exponentialRampToValueAtTime(42, ctxA.currentTime + 0.22);
    g.gain.setValueAtTime(0.0001, ctxA.currentTime);
    g.gain.exponentialRampToValueAtTime(big ? 0.14 : 0.09, ctxA.currentTime + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, ctxA.currentTime + 0.24);
    o.connect(g); g.connect(master); o.start(); o.stop(ctxA.currentTime + 0.28);
    const notes = big ? [783.99, 987.77, 1174.66, 1567.98] : [659.25, 880, 1046.5];
    notes.forEach((f, i) => setTimeout(() => musicBoxNote(f, 0.28), 45 + i * 45));
  }

  function crystalBell() {
    if (!enabled) return;
    if (playSfxFile("bell", 0.6)) return;
    chimeSynthOnly(1046.5, 0.22);
    setTimeout(() => chimeSynthOnly(1318.5, 0.26), 70);
    setTimeout(() => chimeSynthOnly(1567.98, 0.34), 145);
  }

  function mountainEcho(idx = 0) {
    if (!enabled) return;
    if (playSfxFile("mountain_echo", 0.6)) return;
    const base = [523.25, 659.25, 783.99][idx % 3];
    chimeSynthOnly(base, 0.42);
    setTimeout(() => chimeSynthOnly(base * 1.5, 0.36), 190);
    setTimeout(() => chimeSynthOnly(base, 0.30), 420);
  }

  function auroraChime() {
    if (!enabled) return;
    if (playSfxFile("aurora_chime", 0.6)) return;
    [587.33, 739.99, 880, 1174.66].forEach((f, i) => {
      setTimeout(() => chimeSynthOnly(f, 0.28), i * 80);
    });
  }

  function targetDing(gold = false) {
    if (!enabled) return;
    if (playSfxFile("target_ding", 0.6)) return;
    chimeSynthOnly(gold ? 880 : 659.25, 0.14);
    if (gold) setTimeout(() => chimeSynthOnly(1174.66, 0.22), 65);
  }

  function snowballThrow() {
    if (!enabled) return;
    if (playSfxFile("snowball", 0.55)) return;
    chimeSynthOnly(360, 0.1);
  }

  function sparklerIgnite() {
    if (!enabled) return;
    if (playSfxFile("sparkler", 0.6)) return;
    chimeSynthOnly(880, 0.14);
    setTimeout(() => chimeSynthOnly(1174.66, 0.16), 55);
    setTimeout(() => chimeSynthOnly(1567.98, 0.18), 115);
  }

  function trainWhistle() {
    if (!enabled) return;
    if (playSfxFile("train_whistle", 0.65)) return;
    ensure();
    [329.63, 392.0].forEach((freq) => {
      const o = ctxA.createOscillator(), g = ctxA.createGain();
      o.type = "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, ctxA.currentTime);
      g.gain.exponentialRampToValueAtTime(0.055, ctxA.currentTime + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0001, ctxA.currentTime + 0.75);
      o.connect(g); g.connect(master); o.start(); o.stop(ctxA.currentTime + 0.8);
    });
  }

  function nextMelody() {
    melodyIdx = (melodyIdx + 1) % MELODIES.length;
    step = 0;
    const m = MELODIES[melodyIdx];
    if (enabled) {
      chimeSynthOnly(m.notes[0], 0.16);
      setTimeout(() => chimeSynthOnly(m.notes[2], 0.18), 90);
      setTimeout(() => chimeSynthOnly(m.notes[3], 0.26), 180);
    }
    return m.name;
  }

  function getMelodyName() {
    return MELODIES[melodyIdx].name;
  }

  function updateAudioLabels() {
    const lbl = enabled ? "Звук: вкл" : "Звук: выкл";
    const b1 = document.getElementById("btnMenuAudio");
    const b2 = document.getElementById("btnPauseAudio");
    if (b1) b1.textContent = lbl;
    if (b2) b2.textContent = lbl;
  }

  function ensureFallbackTimer() {
    if (!musicTimer) {
      musicTimer = setInterval(() => {
        if (activeBgmEl || !enabled) return;
        if (ctxA && ctxA.state === "suspended") return;
        const cur = MELODIES[melodyIdx].notes;
        chimeSynthOnly(cur[step++ % cur.length], 0.45);
      }, 720);
    }
  }

  function unlockOnGesture() {
    if (!enabled) return;
    try { ensure(); } catch (_) {}
    ensureFallbackTimer();
    if (activeBgmEl && (autoplayPending || activeBgmEl.paused)) {
      autoplayPending = false;
      const p = activeBgmEl.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } else if (!activeBgmEl && activeBgmKey) {
      autoplayPending = false;
      startBgmElement(activeBgmKey);
    }
  }

  if (typeof window !== "undefined") {
    const _onFirstGesture = () => {
      unlockOnGesture();
      if (!autoplayPending) {
        window.removeEventListener("pointerdown", _onFirstGesture, true);
        window.removeEventListener("keydown", _onFirstGesture, true);
      }
    };
    window.addEventListener("pointerdown", _onFirstGesture, true);
    window.addEventListener("keydown", _onFirstGesture, true);
    // Try starting menu BGM immediately (works if browser allows autoplay; otherwise unlocks on first click/key)
    setTimeout(() => {
      updateAudioLabels();
      if (enabled && !activeBgmEl && activeBgmKey) startBgmElement(activeBgmKey);
    }, 0);
  }

  function toggle() {
    enabled = !enabled;
    if (enabled) {
      autoplayPending = false;
      ensure();
      chimeSynthOnly(523.25, 0.18);
      if (activeBgmKey) startBgmElement(activeBgmKey);
      ensureFallbackTimer();
    } else {
      autoplayPending = false;
      if (activeBgmEl) {
        try { activeBgmEl.pause(); } catch (_) {}
      }
    }
    updateAudioLabels();
  }

  return {
    MEDIA_MANIFEST,
    AUDIO_MANIFEST: MEDIA_MANIFEST,
    setBgmTrack,
    setMasterVolume,
    getMasterVolume,
    setDucking,
    playSfxFile,
    chime,
    musicBoxNote,
    clockChime,
    fireworkPop,
    crystalBell,
    mountainEcho,
    auroraChime,
    targetDing,
    snowballThrow,
    sparklerIgnite,
    trainWhistle,
    nextMelody,
    getMelodyName,
    toggle,
    updateAudioLabels,
    isEnabled: () => enabled,
    hasActiveCustomBgm: () => Boolean(activeBgmEl),
  };
}
