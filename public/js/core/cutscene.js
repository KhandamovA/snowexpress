// =========================================================================
// CUTSCENE ENGINE — letterbox bars, action queue, ticket popup, scene fades
// =========================================================================
export function createCutsceneEngine({ getPlayers, onSay, onShowTicket, onHideTicket, onSceneSwitch, audio }) {
  let active = false;
  let queue = [];
  let current = null;
  let letterbox = 0; // 0..1 smooth animation
  let fadeAlpha = 0; // 0..1 screen fade
  let onCompleteCb = null;
  let controllerSlot = 0;
  let pendingRemoteSteps = 0;

  function isActive() { return active; }
  function getFadeAlpha() { return fadeAlpha; }
  function getLetterbox() { return letterbox; }

  function start(steps, onComplete = null, ctrlSlot = 0) {
    queue = steps.slice();
    current = null;
    active = true;
    controllerSlot = ctrlSlot;
    pendingRemoteSteps = 0;
    onCompleteCb = onComplete;
    nextStep();
  }

  function advanceFromRemote() {
    if (!active) return;
    if (current && (current.type === "say" || current.type === "showTicket")) {
      if (current.type === "showTicket") onHideTicket();
      nextStep();
    } else {
      pendingRemoteSteps++;
    }
  }

  function stop() {
    active = false;
    queue = [];
    current = null;
    pendingRemoteSteps = 0;
    onHideTicket();
  }

  function nextStep() {
    if (!queue.length) {
      active = false;
      current = null;
      const cb = onCompleteCb;
      onCompleteCb = null;
      if (cb) cb();
      return;
    }
    current = { ...queue.shift(), _t: 0, _init: false };
  }

  function update(dt, sceneApi) {
    // Animate letterbox bars smoothly
    const targetLb = active ? 1 : 0;
    letterbox += (targetLb - letterbox) * Math.min(1, dt * 7);
    if (Math.abs(letterbox - targetLb) < 0.01) letterbox = targetLb;

    if (!active || !current) {
      if (fadeAlpha > 0) fadeAlpha = Math.max(0, fadeAlpha - dt * 1.4);
      return;
    }

    current._t += dt;

    switch (current.type) {
      case "wait": {
        if (current._t >= (current.dur || 0.6)) nextStep();
        break;
      }

      case "action": {
        if (typeof current.fn === "function") current.fn(sceneApi);
        nextStep();
        break;
      }

      case "trainSmash": {
        if (!current._init) {
          current._init = true;
          if (sceneApi && sceneApi.startTrainSmash) sceneApi.startTrainSmash(audio);
        }
        const done = sceneApi && sceneApi.isTrainSmashDone ? sceneApi.isTrainSmashDone() : (current._t >= 3.2);
        if (done) nextStep();
        break;
      }

      case "trainArrive": {
        if (!current._init) {
          current._init = true;
          if (audio) audio.trainWhistle();
          if (sceneApi && sceneApi.startTrainArrival) sceneApi.startTrainArrival();
        }
        const done = sceneApi && sceneApi.isTrainArrived ? sceneApi.isTrainArrived() : (current._t >= 2.6);
        if (done) nextStep();
        break;
      }

      case "say": {
        if (!current._init) {
          current._init = true;
          if (pendingRemoteSteps > 0) {
            pendingRemoteSteps--;
            nextStep();
            break;
          }
          onSay(current.speaker, current.text, current.choices || null, () => {
            nextStep();
          }, current.pos || "bottom", controllerSlot);
        }
        break;
      }

      case "showTicket": {
        if (!current._init) {
          current._init = true;
          if (pendingRemoteSteps > 0) {
            pendingRemoteSteps--;
            nextStep();
            break;
          }
          if (audio) { audio.chime(659.25, 0.25); setTimeout(() => audio.chime(880, 0.3), 120); }
          onShowTicket(() => {
            onHideTicket();
            nextStep();
          }, controllerSlot);
        }
        break;
      }

      case "walkTo": {
        const players = getPlayers();
        const targets = current.targets || [];
        let allArrived = true;
        for (const tg of targets) {
          const pl = players[tg.idx];
          if (!pl) continue;
          const dx = tg.x - pl.x;
          const dy = (tg.y ?? pl.y) - pl.y;
          const dist = Math.hypot(dx, dy);
          const spd = tg.speed || 44;
          if (dist > 1.8) {
            pl.x += (dx / dist) * Math.min(dist, spd * dt);
            pl.y += (dy / dist) * Math.min(dist, spd * 0.6 * dt);
            if (Math.abs(dx) > 0.5) pl.dir = dx > 0 ? 1 : -1;
            pl.moving = true;
            pl.walkT += dt * 9.8;
            allArrived = false;
          } else {
            pl.x = tg.x;
            if (tg.y !== undefined) pl.y = tg.y;
            if (tg.dir !== undefined) pl.dir = tg.dir;
            pl.moving = false;
            if (tg.hideOnArrive) { pl.hidden = true; pl._cutsceneHidden = true; }
          }
        }
        if (allArrived) nextStep();
        break;
      }

      case "fadeToScene": {
        const half = (current.dur || 1.2) * 0.5;
        if (!current._switched) {
          fadeAlpha = Math.min(1, current._t / half);
          if (current._t >= half) {
            current._switched = true;
            fadeAlpha = 1;
            if (onSceneSwitch) onSceneSwitch(current.scene, current.entrySide || null, controllerSlot, Boolean(current.syncForce));
          }
        } else {
          const outT = current._t - half;
          fadeAlpha = Math.max(0, 1 - outT / half);
          if (outT >= half) {
            fadeAlpha = 0;
            nextStep();
          }
        }
        break;
      }

      default:
        nextStep();
    }
  }

  function renderOverlay(spx, VIEW_W, VIEW_H) {
    // Cinematic letterbox bars
    if (letterbox > 0.01) {
      const barH = Math.round(11 * letterbox);
      spx(0, 0, VIEW_W, barH, "#09060b");
      spx(0, VIEW_H - barH, VIEW_W, barH, "#09060b");
    }
    // Smooth fade to black for scene transitions
    if (fadeAlpha > 0.01) {
      spx(0, 0, VIEW_W, VIEW_H, `rgba(9, 6, 11, ${fadeAlpha.toFixed(3)})`);
    }
  }

  return { start, stop, update, renderOverlay, isActive, getFadeAlpha, getLetterbox , advanceFromRemote, getControllerSlot: () => controllerSlot };
}
