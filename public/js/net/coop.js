export function createCoopClient(callbacks) {
  let ws = null, myId = null, lastNetSend = 0;
  let connected = false;
  let partnerConnected = false;
  let partnerScene = "prologue";
  let clientToken = "";
  try {
    clientToken = sessionStorage.getItem("snow_express_client_token") || "";
    if (!clientToken) {
      clientToken = "t_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      sessionStorage.setItem("snow_express_client_token", clientToken);
    }
  } catch (_) {
    clientToken = "t_" + Math.random().toString(36).slice(2, 10);
  }

  async function fetchRooms() {
    if (location.protocol !== "http:" && location.protocol !== "https:") return [];
    try {
      const res = await fetch("/api/rooms", { cache: "no-store" });
      if (!res.ok) return [];
      const json = await res.json();
      return Array.isArray(json.rooms) ? json.rooms : [];
    } catch (_) {
      return [];
    }
  }

  function connect(code) {
    if (location.protocol !== "http:" && location.protocol !== "https:") return;
    if (ws) { try { ws.close(); } catch (_) {} }
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    try {
      ws = new WebSocket(proto + "//" + location.host);
    } catch (_) {
      return;
    }
    ws.addEventListener("open", () => {
      connected = true;
      ws.send(JSON.stringify({ type: "join", room: code, token: clientToken }));
    });
    ws.addEventListener("close", () => {
      connected = false;
      partnerConnected = false;
    });
    ws.addEventListener("message", (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch (_) { return; }
      if (msg.type === "room_full") {
        if (callbacks.onRoomFull) callbacks.onRoomFull(msg);
      } else if (msg.type === "welcome") {
        myId = msg.id;
        const other = msg.players.find((pl) => pl.id !== myId);
        partnerConnected = Boolean(other);
        if (other && other.scene) partnerScene = other.scene;
        if (callbacks.onWelcome) callbacks.onWelcome(msg);
      } else if (msg.type === "player_join" && msg.player.id !== myId) {
        partnerConnected = true;
        partnerScene = msg.player.scene || partnerScene;
        if (callbacks.onPartnerJoin) callbacks.onPartnerJoin(msg.player);
      } else if (msg.type === "player_leave" && msg.id !== myId) {
        partnerConnected = false;
        if (callbacks.onPartnerLeave) callbacks.onPartnerLeave();
      } else if (msg.type === "player_move" && msg.player.id !== myId) {
        if (msg.player.scene) partnerScene = msg.player.scene;
        if (callbacks.onPartnerMove) callbacks.onPartnerMove(msg.player);
      } else if (msg.type === "player_wardrobe" && msg.id !== myId) {
        if (callbacks.onPartnerWardrobe) callbacks.onPartnerWardrobe(msg);
      } else if (msg.type === "player_drink" && msg.id !== myId) {
        if (callbacks.onPartnerDrink) callbacks.onPartnerDrink(msg);
      } else if (msg.type === "player_sip" && msg.id !== myId) {
        if (callbacks.onPartnerSip) callbacks.onPartnerSip(msg);
      } else if (msg.type === "partner_scene") {
        partnerScene = msg.scene || partnerScene;
        if (callbacks.onPartnerScene) callbacks.onPartnerScene(partnerScene, msg);
      } else if (msg.type === "scene_change") {
        partnerScene = msg.scene || partnerScene;
        if (callbacks.onSceneChange) callbacks.onSceneChange(msg.scene, msg.entrySide || null);
      } else if (msg.type === "cutscene_start") {
        if (callbacks.onCutsceneStart) callbacks.onCutsceneStart(msg);
      } else if (msg.type === "snowball_throw") {
        if (callbacks.onSnowballThrow) callbacks.onSnowballThrow(msg);
      } else if (msg.type === "firework_launch") {
        if (callbacks.onFireworkLaunch) callbacks.onFireworkLaunch(msg);
      } else if (msg.type === "firework_finish") {
        if (callbacks.onFireworkFinish) callbacks.onFireworkFinish(msg);
      } else if (msg.type === "world_fx") {
        if (callbacks.onWorldFx) callbacks.onWorldFx(msg);
      } else if (msg.type === "cutscene_step") {
        if (callbacks.onCutsceneStep) callbacks.onCutsceneStep(msg);
      } else if (msg.type === "sync_dlg") {
        if (callbacks.onSyncDlg) callbacks.onSyncDlg(msg);
      } else if (msg.type === "carousel_ride") {
        if (callbacks.onCarouselRide) callbacks.onCarouselRide(msg);
      } else if (msg.type === "sparkler") {
        if (callbacks.onSparkler) callbacks.onSparkler(msg);
      } else if (msg.type === "ferris_ride") {
        if (callbacks.onFerrisRide) callbacks.onFerrisRide(msg);
      } else if (msg.type === "dome_pos") {
        if (callbacks.onDomePos) callbacks.onDomePos(msg);
      } else if (msg.type === "dome_charge") {
        if (callbacks.onDomeCharge) callbacks.onDomeCharge(msg);
      } else if (msg.type === "mg_score") {
        if (callbacks.onMgScore) callbacks.onMgScore(msg);
      } else if (msg.type === "anime_eyes") {
        if (callbacks.onAnimeEyes) callbacks.onAnimeEyes(msg);
      } else if (msg.type === "bath_sync") {
        if (callbacks.onBathSync) callbacks.onBathSync(msg);
      } else if (msg.type === "sled_sync" && msg.sled) {
        if (callbacks.onSledSync) callbacks.onSledSync(msg.sled);
      } else if (msg.type === "letter_sync") {
        if (callbacks.onLetterSync) callbacks.onLetterSync(msg);
      } else if (msg.type === "coop_start") {
        if (msg.scene) partnerScene = msg.scene;
        if (callbacks.onCoopStart) callbacks.onCoopStart(msg.code || "");
      } else if (msg.type === "mg_start" && msg.game) {
        if (callbacks.onMgStart) callbacks.onMgStart(msg.game);
      } else if (msg.type === "chapter_code" && msg.code) {
        if (callbacks.onChapterCode) callbacks.onChapterCode(msg.code);
      } else if (msg.type === "quest_sync" && msg.quest) {
        if (callbacks.onQuestSync) callbacks.onQuestSync(msg.quest);
      } else if (msg.type === "room_saved") {
        if (callbacks.onRoomSaved) callbacks.onRoomSaved(msg);
      } else if (msg.type === "room_loaded" && msg.save) {
        if (callbacks.onRoomLoaded) callbacks.onRoomLoaded(msg.save);
      }
    });
  }

  function send(obj) {
    if (ws && ws.readyState === 1) {
      try { ws.send(JSON.stringify(obj)); } catch (_) {}
    }
  }

  function sendMoveThrottled(t, me) {
    if (ws && ws.readyState === 1 && t - lastNetSend > 0.05) {
      lastNetSend = t;
      send({ type: "move", x: Math.round(me.x), y: Math.round(me.y), dir: me.dir, moving: me.moving });
    }
  }

  return {
    connect, send, sendMoveThrottled, fetchRooms,
    isConnected: () => connected,
    hasPartner: () => partnerConnected,
    getPartnerScene: () => partnerScene,
  };
}
