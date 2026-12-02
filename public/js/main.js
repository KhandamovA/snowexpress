import { PAL, VIEW_W, VIEW_H } from "./core/palette.js";
import { createPixelRenderer } from "./core/pixel.js";
import { drawPixelText } from "./core/pixel_font.js";
import { createAudio } from "./core/audio.js";
import { createCutsceneEngine } from "./core/cutscene.js";
import { createSaveManager } from "./core/saves.js";
import { createInitialPlayers, drawPlayer } from "./entities/player.js";
import { createMenuBg } from "./scenes/menu_bg.js";
import { createPrologueScene } from "./scenes/prologue.js";
import { createDiningCarScene } from "./scenes/dining_car.js";
import { createPassengerCarScene } from "./scenes/passenger_car.js";
import { createTailDeckScene } from "./scenes/tail_deck.js";
import { createCh1LaneScene } from "./scenes/ch1_lane.js";
import { createCh1BakeryScene } from "./scenes/ch1_bakery.js";
import { createCh1ToyshopScene } from "./scenes/ch1_toyshop.js";
import { createMarshmallowMinigame } from "./scenes/minigame_marshmallows.js";
import { createCh2FairScene } from "./scenes/ch2_fair.js";
import { createShootingMinigame } from "./scenes/minigame_shooting.js";
import { createCh3PassScene } from "./scenes/ch3_pass.js";
import { createCh3LighthouseScene } from "./scenes/ch3_lighthouse.js";
import { createCh3CliffScene } from "./scenes/ch3_cliff.js";
import { createLighthouseMinigame } from "./scenes/minigame_lighthouse.js";
import { createCh3Dialogues } from "./dialogues/ch3.js";
import { createPostCh3TrainDialogues } from "./dialogues/train_post_ch3.js";
import { createCh4PostYardScene } from "./scenes/ch4_post_yard.js";
import { createCh4PostOfficeScene } from "./scenes/ch4_post_office.js";
import { createPostMinigame } from "./scenes/minigame_post.js";
import { createCh4Dialogues } from "./dialogues/ch4.js";
import { createPostCh4TrainDialogues } from "./dialogues/train_post_ch4.js";
import { createCh5SpringsScene } from "./scenes/ch5_springs.js";
import { createCurlingMinigame } from "./scenes/minigame_curling.js";
import { createCh5Dialogues } from "./dialogues/ch5.js";
import { createPostCh5TrainDialogues } from "./dialogues/train_post_ch5.js";
import { createCh6PortScene } from "./scenes/ch6_port.js";
import { createCh6CabinScene } from "./scenes/ch6_cabin.js";
import { createCh6DeckScene } from "./scenes/ch6_deck.js";
import { createFishingMinigame } from "./scenes/minigame_fishing.js";
import { createBubblesMinigame } from "./scenes/minigame_bubbles.js";
import { createCh6Dialogues } from "./dialogues/ch6.js";
import { createPostCh6TrainDialogues } from "./dialogues/train_post_ch6.js";
import { createCh7TheaterScene } from "./scenes/ch7_theater.js";
import { createCh7BalloonScene } from "./scenes/ch7_balloon.js";
import { createOrchestraMinigame } from "./scenes/minigame_orchestra.js";
import { createCh7Dialogues } from "./dialogues/ch7.js";
import { createPostCh7TrainDialogues } from "./dialogues/train_post_ch7.js";
import { createCh8ArrivalScene } from "./scenes/ch8_arrival.js";
import { createCh8StationScene } from "./scenes/ch8_station.js";
import { createCh8HallScene } from "./scenes/ch8_hall.js";
import { createCh8SquareScene } from "./scenes/ch8_square.js";
import { createCh8FeastScene } from "./scenes/ch8_feast.js";
import { createCh8OverlookScene } from "./scenes/ch8_overlook.js";
import { createCh8Platform934Scene } from "./scenes/ch8_platform934.js";
import { createFireworksMinigame } from "./scenes/minigame_fireworks.js";
import { createCh8EpilogueScene } from "./scenes/ch8_epilogue.js";
import { createCh8Dialogues } from "./dialogues/ch8.js";
import { createHud } from "./ui/hud.js";
import { createCoopClient } from "./net/coop.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const cam = { x: 0, y: 0 };
const R = createPixelRenderer(ctx, cam);
ctx.fillText = (txt, x, y) => {
  const col = typeof ctx.fillStyle === "string" ? ctx.fillStyle : "#ffd966";
  drawPixelText(R.spx, String(txt), x, y, col, { scale: 1, align: ctx.textAlign || "left", baseline: ctx.textBaseline || "alphabetic", shadow: null });
};
const audio = createAudio();
const menuBg = createMenuBg();
const prologueScene = createPrologueScene();
const diningScene = createDiningCarScene(() => quest);
const passengerScene = createPassengerCarScene(() => quest);
const tailScene = createTailDeckScene(() => quest);
const quest = {
  talkedSnowmen: false,
  hasBun: false,
  carrotCat: false,
  talkedToymaker: false,
  boatX: 744,
  hasBoat: false,
  carrotShop: false,
  snowmenDone: false,
  lampsLit: [false, false, false, false, false],
  ornaments: [],
  ch1Completed: false,
  ch2TalkedAglaya: false,
  ch2TalkedChirik: false,
  ch2PlyukhFreed: false,
  ch2Sheet1: false,
  ch2Sheet2: false,
  ch2Sheet3: false,
  ch2Coupon: false,
  ch2Completed: false,
  ch2PenguinHatUnlocked: false,
  ch3TalkedPotap: false,
  ch3LighthouseLit: false,
  ch3Completed: false,
  ch4TalkedNyusha: false,
  ch4HasShiny: false,
  ch4Letter1: false,
  ch4Letter2: false,
  ch4Letter3: false,
  ch4TicketStamped: false,
  ch4Completed: false,
  playerLetters: ["", ""],
  ch5TalkedParych: false,
  ch5FountainOn: false,
  ch5Mandarin1: false,
  ch5Mandarin2: false,
  ch5Mandarin3: false,
  ch5Completed: false,
  ch6TalkedBarnabas: false,
  ch6LanternCrabs: false,
  ch6LanternIce: false,
  ch6CabinKey: false,
  ch6LanternCabin: false,
  ch6ShipLit: false,
  ch6LogbookFound: false,
  ch6BubblesPlayed: false,
  ch6Completed: false,
  ch7TalkedArkady: false,
  ch7FilmFound: false,
  ch7ActorAwake: false,
  ch7CurtainOpen: false,
  ch7RampLit: false,
  ch7BellsCount: 0,
  ch7Completed: false,
  ch8ClockWound: false,
  ch8TreeLit: false,
  ch8Completed: false,
  ch8WishLanterns: [],
};
const ORNAMENT_POOL = [
  "Пряничная звёздочка",
  "Хрустальная снежинка",
  "Золотой колокольчик",
  "Стеклянный снеговичок",
];

const ch1LaneScene = createCh1LaneScene(() => quest);
const ch1BakeryScene = createCh1BakeryScene(() => quest);
const ch1ToyshopScene = createCh1ToyshopScene(() => quest);
const ch2FairScene = createCh2FairScene(() => quest);
const ch2Snowballs = [];
const ch3PassScene = createCh3PassScene(() => quest);
const ch3LighthouseScene = createCh3LighthouseScene(() => quest);
const ch3CliffScene = createCh3CliffScene(() => quest);
const ch3Snowballs = [];
const ch4PostYardScene = createCh4PostYardScene(() => quest);
const ch4PostOfficeScene = createCh4PostOfficeScene(() => quest);
const ch4Snowballs = [];
const ch5SpringsScene = createCh5SpringsScene(() => quest);
const ch5Snowballs = [];
const ch6PortScene = createCh6PortScene(() => quest);
const ch6CabinScene = createCh6CabinScene(() => quest);
const ch6DeckScene = createCh6DeckScene(() => quest);
const ch7TheaterScene = createCh7TheaterScene(() => quest);
const ch7BalloonScene = createCh7BalloonScene();
const ch7Snowballs = [];
const ch8StationScene = createCh8StationScene(() => quest);
const ch8HallScene = createCh8HallScene(() => quest);
const ch8SquareScene = createCh8SquareScene(() => quest);
const ch8FeastScene = createCh8FeastScene(() => quest);
const ch8OverlookScene = createCh8OverlookScene(() => quest);
const ch8Platform934Scene = createCh8Platform934Scene(() => quest);
ch8StationScene.toggleBench = (idx, pl) => ch8OverlookScene.toggleBench(idx, pl);
ch8StationScene.launchSkyLantern = (x, y) => ch8OverlookScene.launchSkyLantern(x, y);
ch8StationScene.toggleSparklers = () => { const me = players[activeIdx]; const other = players[1 - activeIdx]; if (me) me.sparklerT = 5.0; if (!soloMode && other) other.sparklerT = 5.0; return true; };
const _stWaltz = ch8StationScene.toggleWaltz; ch8StationScene.toggleWaltz = (p) => currentSceneName === "ch8_square" ? ch8SquareScene.toggleWaltz(p) : _stWaltz(p);
const _stBurst = ch8StationScene.spawnBurst; ch8StationScene.spawnBurst = (x, y, c, n) => { _stBurst(x, y, c, n); if (currentSceneName === "ch8_square") ch8SquareScene.spawnBurst(410, 190, c, n); };
const ch8Snowballs = [];
const ch8ArrivalScene = createCh8ArrivalScene({
  audio,
  onDone: () => {
    switchScene("ch8_station", false, "arrival");
    hud.showToast("Добро пожаловать на конечную — «Станцию 00:00»! ⭐");
  },
});
const ch8EpilogueScene = createCh8EpilogueScene({
  audio,
  squareScene: ch8SquareScene,
  cam,
  getPlayers: () => players,
  onComplete: () => {
    screenState = "menu";
    paused = false;
    const menuEl = document.getElementById("menuOverlay");
    if (menuEl) menuEl.classList.remove("hidden");
    const dbg = document.getElementById("debugDock");
    if (dbg) dbg.classList.add("hidden");
    hud.showToast("С наступающим 2027 годом! ⭐");
  },
});
const fireworksGame = createFireworksMinigame({
  onLaunch: (info) => coop.send({ type: "firework_launch", ...info }),
  onFinishSync: () => coop.send({ type: "firework_finish" }),
  audio,
  canvas,
  onLaunchRemote: (x, y, shapeIdx) => coop.send({ type: "ch8_firework", x, y, shapeIdx }),
  onComplete: () => {
    ensureCh8Modules();
    ch8Dlg.onFireworksComplete();
  },
});

const mgSyncState = {
  partnerDone: false,
  partnerFinalScore: 0,
  localFinished: false,
  pendingComplete: null,
};
function resetMgSyncState() {
  mgSyncState.partnerDone = false;
  mgSyncState.partnerFinalScore = 0;
  mgSyncState.localFinished = false;
  mgSyncState.pendingComplete = null;
}
function completeCoopMinigame(myScore, fallbackPartnerScore, onBothDone) {
  if (!soloMode && coop.hasPartner()) {
    coop.send({ type: "mg_score", score: myScore, done: true });
    if (!mgSyncState.partnerDone) {
      mgSyncState.localFinished = true;
      mgSyncState.pendingComplete = (finalPScore) => {
        hud.closeDialogue();
        onBothDone(finalPScore, true);
      };
      hud.openObserverDialogue(
        "Мини-игра завершена!",
        `Твой счёт: ${myScore}. Ждём, пока второй пассажир закончит игру, чтобы подвести точные итоги...`,
        ["Ожидаем второго пассажира..."],
        "top"
      );
      return;
    }
    const pSc = Math.max(Number(fallbackPartnerScore) || 0, mgSyncState.partnerFinalScore || 0);
    resetMgSyncState();
    onBothDone(pSc, true);
    return;
  }
  resetMgSyncState();
  onBothDone(Number(fallbackPartnerScore) || 0, false);
}

const orchestraGame = createOrchestraMinigame({
  audio,
  onScoreChange: (score, done) => { coop.send({ type: "mg_score", score, done: Boolean(done) }); },
  onFinish: (myScore, partnerScore) => {
    completeCoopMinigame(myScore, partnerScore, (pSc, hasP) => {
      ensureCh7Modules();
      ch7Dlg.onOrchestraFinish(myScore, hasP ? pSc : 0, myScore + (hasP ? pSc : 0));
    });
  },
});
const ch6Snowballs = [];
const fishingGame = createFishingMinigame({
  audio,
  getPlayers: () => players,
  getActiveIdx: () => activeIdx,
  getQuest: () => quest,
  getQuest: () => quest,
  onScoreChange: (score, done) => {
    coop.send({ type: "mg_score", score, done: Boolean(done) });
  },
  onLogbookCaught: () => {
    quest.ch6LogbookFound = true;
    syncQuest();
  },
  onFinish: (myScore, partnerScore, _tot, caughtCount) => {
    completeCoopMinigame(myScore, partnerScore, (pSc, hasP) => {
      ensureCh6Modules();
      ch6Dlg.onFishingFinish(myScore, hasP ? pSc : 0, myScore + (hasP ? pSc : 0), caughtCount);
    });
  },
});
const bubblesGame = createBubblesMinigame({
  audio,
  onScoreChange: (score, done) => {
    coop.send({ type: "mg_score", score, done: Boolean(done) });
  },
  onFinish: (myScore, partnerScore, _tot, poppedCount) => {
    completeCoopMinigame(myScore, partnerScore, (pSc, hasP) => {
      ensureCh6Modules();
      ch6Dlg.onBubblesFinish(myScore, hasP ? pSc : 0, myScore + (hasP ? pSc : 0), poppedCount);
    });
  },
});
const curlingGame = createCurlingMinigame({
  audio,
  onScoreChange: (score, done) => {
    coop.send({ type: "mg_score", score, done: Boolean(done) });
  },
  onFinish: (myScore, partnerScore) => {
    completeCoopMinigame(myScore, partnerScore, (pSc, hasP) => {
      ensureCh5Modules();
      ensureCh6Modules();
      ch5Dlg.onCurlingFinish(myScore, hasP ? pSc : 0, myScore + (hasP ? pSc : 0));
    });
  },
});
const postGame = createPostMinigame({
  audio,
  onScoreChange: (score) => {
    coop.send({ type: "mg_score", score, done: false });
  },
  onFinish: (myScore, partnerScore) => {
    completeCoopMinigame(myScore, partnerScore, (pSc, hasP) => {
      ensureCh4Modules();
      ensureCh5Modules();
      ch4Dlg.onPostMinigameFinish(myScore, hasP ? pSc : 0, myScore + (hasP ? pSc : 0));
    });
  },
});
const lighthouseGame = createLighthouseMinigame({
  audio,
  onProgressSync(ch) {
    coop.send({ type: "dome_charge", charge: ch });
  },
  onFinish() {
    quest.ch3LighthouseLit = true;
    if (!quest.ornaments.includes("Мини-маячок")) quest.ornaments.push("Мини-маячок");
    syncQuest();
    audio.auroraChime();
    hud.showToast("Снежный маяк зажёгся! Туман внизу рассеялся ✨");
    hud.openDynamicDialogue(
      "Белый медведь Потап",
      "Вот это красота! Золотой луч пробил весь туман до самой долины! Держите на память «Мини-маячок» на вашу ёлочку — я накину шарф поверх пижамы и спущусь к поезду вместе с вами!",
      [{ label: "Ура! Пойдём вниз к Тимофею!", onPick: () => hud.closeDialogue() }]
    );
  }
});
const shootingGame = createShootingMinigame({
  audio,
  onScoreChange(sc, done) {
    coop.send({ type: "mg_score", score: sc, done });
  },
  onFinish(mySc, partnerSc) {
    completeCoopMinigame(mySc, partnerSc, (finalPartnerSc, hasPartner) => {
    const partnerSc = finalPartnerSc;
    const total = hasPartner ? (mySc + partnerSc) : mySc;
    const rank = total >= 28
      ? "Легендарные снайперы Ночной ярмарки!"
      : (total >= 14 ? "Меткие ярмарочные стрелки!" : "Весёлый снежный залп!");
    quest.ch2Coupon = true;
    quest.ch2PenguinHatUnlocked = true;
    syncQuest();
    const scoreLine = hasPartner
      ? `Твой счёт: ${mySc} • Счёт друга: ${partnerSc} (вместе: ${total})`
      : `Твой счёт: ${mySc}`;
    hud.showToast(`${scoreLine} • Приз: шапка-пингвин в гардеробе!`);
    hud.openDynamicDialogue(
      "Ярмарочный тир",
      `Отличная стрельба! ${scoreLine} — «${rank}»! Держите приз: шапку-пингвина (уже в гардеробе по Esc) и ярмарочный купон для лавки сладостей!`,
      [
        {
          label: "Примерить шапку-пингвина прямо сейчас!",
          onPick: () => {
            players[activeIdx].hat = "penguin";
            coop.send({ type: "wardrobe", hat: "penguin", scarf: players[activeIdx].scarf, coat: players[activeIdx].coat });
            audio.chime(783.99, 0.2);
            hud.closeDialogue();
          }
        },
        { label: "Ура, спасибо!", onPick: () => hud.closeDialogue() }
      ]
    );
    });
  }
});
const marshmallowGame = createMarshmallowMinigame({
  audio,
  onScoreChange(sc, done) {
    coop.send({ type: "mg_score", score: sc, done });
  },
  onFinish(mySc, partnerSc) {
    completeCoopMinigame(mySc, partnerSc, (finalPartnerSc, hasPartner) => {
    const partnerSc = finalPartnerSc;
    quest.ch1MarshmallowDone = true;
    const total = hasPartner ? (mySc + partnerSc) : mySc;
    const rank = total >= 28
      ? "Легендарное Королевское какао с горой зефира!"
      : (total >= 14 ? "Пышное Королевское какао с корицей!" : "Очень тёплое и уютное какао!");
    players.forEach((pl) => { pl.drink = "Королевское какао"; pl.sipsLeft = 3; });
    quest.hasBun = true;
    syncQuest();
    const scoreLine = hasPartner
      ? `Твой счёт: ${mySc} • Счёт друга: ${partnerSc} (вместе: ${total})`
      : `Твой счёт: ${mySc}`;
    hud.showToast(`${scoreLine} • ${rank}`);
    hud.openDynamicDialogue(
      "Пекарь Имбирь",
      `Ой, спасибо огромное! ${scoreLine} — получилось «${rank}»! Налил вам по кружке, и захватите заодно тёплую булочку с корицей!`,
      [{ label: "Ура, спасибо, Имбирь!", onPick: () => hud.closeDialogue() }]
    );
    });
  }
});


let screenState = "menu"; // "menu" | "game"
let currentSceneName = "prologue"; // "prologue" | "dining_car"
let soloMode = false;
let companionFollow = true;
let activeIdx = 0;
let paused = false;
let debugMode = false;
let currentRoomCode = "SNOW-26";
const players = createInitialPlayers();

function getActiveScene() {
  if (currentSceneName === "prologue") return prologueScene;
  if (currentSceneName === "passenger_car") return passengerScene;
  if (currentSceneName === "tail_deck") return tailScene;
  if (currentSceneName === "ch1_lane") return ch1LaneScene;
  if (currentSceneName === "ch1_bakery") return ch1BakeryScene;
  if (currentSceneName === "ch1_toyshop") return ch1ToyshopScene;
  if (currentSceneName === "ch2_fair") return ch2FairScene;
  if (currentSceneName === "ch3_pass") return ch3PassScene;
  if (currentSceneName === "ch3_lighthouse") return ch3LighthouseScene;
  if (currentSceneName === "ch3_cliff") return ch3CliffScene;
  if (currentSceneName === "ch4_post_yard") return ch4PostYardScene;
  if (currentSceneName === "ch4_post_office") return ch4PostOfficeScene;
  if (currentSceneName === "ch5_springs") return ch5SpringsScene;
  if (currentSceneName === "ch6_port") return ch6PortScene;
  if (currentSceneName === "ch6_cabin") return ch6CabinScene;
  if (currentSceneName === "ch6_deck") return ch6DeckScene;
  if (currentSceneName === "ch7_theater") return ch7TheaterScene;
  if (currentSceneName === "ch8_station") return ch8StationScene;
  if (currentSceneName === "ch8_square") return ch8SquareScene;
  if (currentSceneName === "ch8_hall") return ch8HallScene;
  if (currentSceneName === "ch8_feast") return ch8FeastScene;
  if (currentSceneName === "ch8_overlook") return ch8OverlookScene;
  if (currentSceneName === "ch8_platform934") return ch8Platform934Scene;
  if (currentSceneName === "ch7_balloon") return ch7BalloonScene;
  return diningScene;
}

const coop = createCoopClient({
  onWelcome(msg) {
    companionFollow = false;
    for (const pl of msg.players) {
      if (pl.id === msg.id) activeIdx = pl.slot;
      const tPl = players[pl.slot];
      tPl.x = pl.x; tPl.y = pl.y; tPl.dir = pl.dir;
      tPl.hat = pl.hat; tPl.scarf = pl.scarf; tPl.coat = pl.coat;
      tPl.drink = pl.drink; tPl.sipsLeft = pl.sipsLeft;
    }
    const isHost = activeIdx === 0;
    const st = document.getElementById("coopWaitStatus");
    const btnStart = document.getElementById("btnCoopStartNow");
    const codeInp = document.getElementById("coopChapterCodeInput");
    if (btnStart) btnStart.style.display = isHost ? "" : "none";
    if (codeInp) {
      codeInp.style.display = isHost ? "" : "none";
      if (codeInp.previousElementSibling) codeInp.previousElementSibling.style.display = isHost ? "" : "none";
    }
    if (st) {
      if (isHost) {
        st.textContent = msg.players.length >= 2
          ? "Второй пассажир подключился! Нажмите «Войти в игру» ✨"
          : "Ожидание второго пассажира... (вы хост)";
      } else {
        st.textContent = "Подключено к комнате! Ждём, пока хост нажмёт «Войти в игру»...";
      }
    }
    try { sessionStorage.setItem("snow_express_last_room", msg.room || ""); } catch (_) {}
    if (msg.roomQuest) {
      Object.assign(quest, msg.roomQuest);
      if (typeof updateQuestHud === "function") updateQuestHud();
    }
    if (msg.roomStarted) {
      const mePl = msg.players.find((pl) => pl.id === msg.id);
      enterGameUI(false);
      const targetSc = (mePl && mePl.scene) || msg.roomScene || "prologue";
      switchScene(targetSc, false);
      hud.showToast(msg.reconnected ? "С возвращением в комнату! Вы на своём месте ✨" : "Подключились к активной игре ✨");
    }
    if (typeof syncPartnerVisibility === "function") syncPartnerVisibility();
  },
  onRoomFull(msg) {
    const st = document.getElementById("coopWaitStatus");
    if (st) st.textContent = `Комната ${msg.room || ""} уже заполнена (2/2). Введите другой код.`;
    hud.showToast("Комната уже заполнена (2/2)");
  },
  onPartnerJoin(pl) {
    const tPl = players[pl.slot];
    tPl.x = pl.x; tPl.y = pl.y; tPl.hat = pl.hat; tPl.scarf = pl.scarf; tPl.coat = pl.coat;
    const st = document.getElementById("coopWaitStatus");
    if (st) {
      st.textContent = activeIdx === 0
        ? "Второй пассажир подключился! Нажмите «Войти в игру» ✨"
        : "Подключено! Ждём, пока хост начнёт игру...";
    }
    audio.chime(783.99, 0.16);
    if (typeof syncPartnerVisibility === "function") syncPartnerVisibility();
  },
  onPartnerLeave() {
    if (mgSyncState.localFinished && typeof mgSyncState.pendingComplete === "function") {
      const cb = mgSyncState.pendingComplete;
      const pSc = mgSyncState.partnerFinalScore;
      resetMgSyncState();
      cb(pSc);
    }
    const st = document.getElementById("coopWaitStatus");
    if (st && screenState === "menu") st.textContent = "Второй пассажир отключился. Ожидание...";
    if (typeof syncPartnerVisibility === "function") syncPartnerVisibility();
    if (screenState === "play") hud.showToast("Напарник временно отключился");
  },
  onPartnerScene(scName, msg) {
    if (msg && typeof msg.slot === "number" && players[msg.slot]) {
      const tPl = players[msg.slot];
      if (typeof msg.x === "number") tPl.x = msg.x;
      if (typeof msg.y === "number") tPl.y = msg.y;
      if (msg.dir === -1 || msg.dir === 1) tPl.dir = msg.dir;
      tPl.moving = false;
    }
    if (typeof syncPartnerVisibility === "function") syncPartnerVisibility();
  },
  onCoopStart(code) {
    clearInterval(roomsPollTimer);
    soloMode = false;
    if (code && typeof applyChapterCode === "function") {
      applyChapterCode(code, true);
      coop.send({ type: "scene_change", scene: currentSceneName, x: Math.round(players[activeIdx].x), y: Math.round(players[activeIdx].y) });
    } else {
      startNewJourney(false);
    }
  },
  onMgStart(gameId) {
    hud.closeDialogue();
    if (typeof launchCoopMinigame === "function") launchCoopMinigame(gameId, true);
  },
  onPartnerMove(pl) {
    const tPl = players[pl.slot];
    tPl.x = pl.x; tPl.y = pl.y; tPl.dir = pl.dir; tPl.moving = pl.moving;
    if (pl.moving) tPl.walkT += 0.6;
  },
  onPartnerWardrobe(msg) {
    const tPl = players[msg.slot];
    tPl.hat = msg.hat; tPl.scarf = msg.scarf; tPl.coat = msg.coat;
  },
  onPartnerDrink(msg) {
    const tPl = players[msg.slot];
    tPl.drink = msg.drink; tPl.sipsLeft = msg.sipsLeft;
  },
  onPartnerSip(msg) {
    const tPl = players[msg.slot];
    tPl.sipT = 1.15; tPl.sipsLeft = msg.sipsLeft;
  },
  onSceneChange(sceneName, entrySide) {
    if (currentSceneName === sceneName && !cutscene.isActive()) return;
    cutscene.stop();
    hud.closeDialogue();
    switchScene(sceneName, false, entrySide);
  },
  onCutsceneStart(msg) {
    if (msg.id === "ch1_smash") runTrainSmashCutscene(true, msg.controllerSlot ?? 0);
    else if (msg.id === "ch2_carousel") runCarouselFinaleCutscene(true, msg.controllerSlot ?? 0);
  },
  onCutsceneStep() {
    hud.closeDialogue();
    cutscene.advanceFromRemote();
  },
  onAnimeEyes(msg) {
    const tPl = players[msg.slot];
    if (tPl) {
      tPl.animeEyesLevel = msg.level || 0;
      tPl.eatT = 1.4;
      tPl.eatItem = "mandarin";
    }
  },
  onBathSync(msg) {
    if (ch5SpringsScene && ch5SpringsScene.setBathState) {
      ch5SpringsScene.setBathState(msg.slot, Boolean(msg.inBath), players);
    }
  },
  onSledSync(sledState) {
    if (ch4PostYardScene && ch4PostYardScene.setSledState) {
      ch4PostYardScene.setSledState(sledState);
    }
  },
  onSnowballThrow(msg) {
    if (!msg || msg.scene !== currentSceneName) return;
    const ownerIdx = typeof msg.slot === "number" ? msg.slot : (1 - activeIdx);
    const pl = players[ownerIdx];
    if (pl) pl.dir = msg.vx >= 0 ? 1 : -1;
    const sbObj = { x: msg.x, y: msg.y, vx: msg.vx, vy: msg.vy, ownerIdx, life: 1.5, groundY: msg.groundY || 132 };
    if (currentSceneName === "ch1_lane" && pl) {
      ch1LaneScene.spawnSnowball(
        pl,
        () => audio.chime(660, 0.08),
        (bx, atShore) => { audio.chime(atShore ? 783.99 : 587.33, 0.16); if (atShore) hud.showToast("Кораблик прибило к берегу! ⛵"); },
        { vx: msg.vx, vy: msg.vy },
        (hitPl) => { audio.chime(440, 0.12); hud.showToast(`Прямое попадание снежком в ${hitPl.name}! ❄️`); }
      );
    } else if (currentSceneName === "ch2_fair") { ch2Snowballs.push(sbObj); audio.chime(660, 0.08); }
    else if (currentSceneName === "ch3_pass" || currentSceneName === "ch3_cliff") { ch3Snowballs.push(sbObj); audio.chime(660, 0.08); }
    else if (currentSceneName === "ch4_post_yard") { ch4Snowballs.push(sbObj); audio.chime(660, 0.08); }
    else if (currentSceneName === "ch5_springs") { ch5Snowballs.push(sbObj); audio.chime(660, 0.08); }
    else if (currentSceneName === "ch6_port") { ch6Snowballs.push(sbObj); audio.chime(620, 0.08); }
    else if (currentSceneName === "ch7_theater") { ch7Snowballs.push(sbObj); audio.chime(620, 0.08); }
    else if (currentSceneName === "ch8_station" || currentSceneName === "ch8_square" || currentSceneName === "ch8_overlook" || currentSceneName === "ch8_platform934") {
      ch8Snowballs.push(sbObj); audio.chime(660, 0.08);
    }
  },
  onFireworkLaunch(msg) {
    if (fireworksGame && fireworksGame.launchRemoteRocket) {
      fireworksGame.launchRemoteRocket(msg.tx, msg.ty, msg.shapeIdx, msg.launched);
    }
  },
  onFireworkFinish() {
    if (fireworksGame && fireworksGame.finishFromRemote) fireworksGame.finishFromRemote();
  },
  onWorldFx(msg) {
    if (msg.kind === "tail_star") {
      tailScene.launchShootingStar(false);
      if (msg.santa) tailScene.triggerSantaFlyby(true);
      audio.chime(880, 0.14);
    } else if (msg.kind === "ch2_lantern") {
      ch2FairScene.launchLantern(msg.x || 858, msg.y || 114);
      audio.chime(783.99, 0.18);
    } else if (msg.kind === "ch7_lantern") {
      ch7BalloonScene.releaseBasketLantern(msg.x || 106);
      audio.chime(659.25, 0.16);
    } else if (msg.kind === "ch7_meteors") {
      ch7BalloonScene.triggerMeteorShower();
      audio.chime(783.99, 0.16);
    } else if (msg.kind === "ch7_burner") {
      ch7BalloonScene.triggerBurner();
      audio.chime(392, 0.2);
    } else if (msg.kind === "ch3_boo_console") {
      if (ch3CliffScene && ch3CliffScene.toggleDoorPower) ch3CliffScene.toggleDoorPower();
      audio.chime(783.99, 0.16);
    } else if (msg.kind === "ch3_boo_peek") {
      if (ch3CliffScene && ch3CliffScene.triggerDoorPeek) ch3CliffScene.triggerDoorPeek();
      audio.chime(880, 0.18);
    } else if (msg.kind === "ch7_descent") {
      hud.closeDialogue();
      audio.chime(523.25, 0.2);
      hud.showToast("Плавно снижаемся обратно к лесу... 🎈");
      ch7BalloonScene.startDescent();
    } else if (msg.kind === "ch8_arrival") {
      hud.closeDialogue();
      audio.setBgmTrack("ch8_arrival");
      ch8ArrivalScene.start();
    } else if (msg.kind === "ch8_lantern") {
      if (ch8OverlookScene && ch8OverlookScene.launchSkyLantern) ch8OverlookScene.launchSkyLantern();
      audio.chime(783.99, 0.16);
    }
  },
  onSyncDlg(msg) {
    const p = msg.payload;
    if (!p) return;
    if (p.kind === "open") {
      hud.openObserverDialogue(p.speaker, p.text, p.labels, p.pos || "bottom");
    } else if (p.kind === "pick") {
      hud.highlightObserverPick(p.idx);
    } else if (p.kind === "close") {
      hud.closeDialogue();
    }
  },
  onChapterCode(code) {
    if (typeof applyChapterCode === "function") applyChapterCode(code, true);
  },
  onQuestSync(remoteQuest) {
    Object.assign(quest, remoteQuest);
  },
  onDomePos(msg) {
    lighthouseGame.setPartnerPos(msg.slot, msg.x, msg.y, msg.dir, msg.moving);
  },
  onDomeCharge(msg) {
    lighthouseGame.setExternalCharge(msg.charge);
  },
  onCarouselRide(msg) {
    ch2FairScene.setPlayerHorse(msg.slot, msg.horse, players);
  },
  onSparkler(msg) {
    const tPl = players[msg.slot];
    if (tPl) tPl.sparklerT = Number(msg.dur) || 5.0;
    audio.sparklerIgnite();
  },
  onFerrisRide(msg) {
    if (currentSceneName === "ch2_fair") {
      if (msg.active) ch2FairScene.startFerrisRide();
      else ch2FairScene.stopFerrisRide();
    }
  },
  onMgScore(msg) {
    mgSyncState.partnerFinalScore = Math.max(mgSyncState.partnerFinalScore || 0, Number(msg.score) || 0);
    if (msg.done) {
      mgSyncState.partnerDone = true;
      if (mgSyncState.localFinished && typeof mgSyncState.pendingComplete === "function") {
        const cb = mgSyncState.pendingComplete;
        const pSc = mgSyncState.partnerFinalScore;
        resetMgSyncState();
        cb(pSc);
      }
    }
    if (marshmallowGame.setPartnerScore) marshmallowGame.setPartnerScore(msg.score);
    if (shootingGame.setPartnerScore) shootingGame.setPartnerScore(msg.score);
    if (postGame && postGame.setPartnerScore) postGame.setPartnerScore(msg.score);
    if (curlingGame && curlingGame.setPartnerScore) curlingGame.setPartnerScore(msg.score);
    if (fishingGame.setPartnerScore) fishingGame.setPartnerScore(msg.score);
    if (bubblesGame.setPartnerScore) bubblesGame.setPartnerScore(msg.score);
    if (orchestraGame.setPartnerScore) orchestraGame.setPartnerScore(msg.score);
    if (fireworksGame && fireworksGame.setPartnerScore) fireworksGame.setPartnerScore(msg.score);
  },
  onRoomSaved(msg) {
    saveManager.fetchSavesList();
    hud.showToast("Совместная игра сохранена: " + (msg.filename || msg.title || ""));
  },
  onRoomLoaded(save) {
    applyLoadedSave(save);
    hud.showToast("Партнёр загрузил сохранение: " + (save.title || ""));
  }
});

let hud;
const saveManager = createSaveManager(
  () => ({ scene: currentSceneName, soloMode, roomCode: currentRoomCode, players, quest }),
  (data) => applyLoadedSave(data),
  {
    onListChanged(list) { if (hud) hud.refreshSaveButtons(list); },
    onServerSave(data) { coop.send({ type: "save", save: data }); },
    onServerLoad(data) { coop.send({ type: "load", save: data }); },
    onToast(msg) { if (hud) hud.showToast(msg); },
  }
);

hud = createHud({
  audio,
  saveManager,
  getPlayers: () => players,
  getActiveIdx: () => activeIdx,
  getQuest: () => quest,
  isSoloMode: () => soloMode,
  isCompanionFollow: () => companionFollow,
  onDrinkChange: (p) => coop.send({ type: "drink", drink: p.drink, sipsLeft: p.sipsLeft }),
  onWardrobeChange: (p) => coop.send({ type: "wardrobe", hat: p.hat, scarf: p.scarf, coat: p.coat }),
});

const cutscene = createCutsceneEngine({
  getPlayers: () => players,
  onSay: (speaker, text, choices, done, pos, ctrlSlot = 0) => {
    const isObs = !soloMode && coop.hasPartner() && activeIdx !== ctrlSlot;
    if (isObs) {
      const labels = (choices && choices.length) ? choices.map((c) => c.label) : ["Дальше"];
      hud.openObserverDialogue(speaker, text, labels, pos);
      return;
    }
    hud.showCutsceneSay(
      speaker, text, choices,
      () => {
        if (!soloMode && coop.hasPartner()) coop.send({ type: "cutscene_step" });
        done();
      },
      pos,
      (replyText, nextLabel) => {
        if (!soloMode && coop.hasPartner()) {
          coop.send({ type: "sync_dlg", payload: { kind: "open", speaker, text: replyText, labels: [nextLabel || "Дальше"], pos } });
        }
      }
    );
  },
  onShowTicket: (done, ctrlSlot = 0) => {
    const isObs = !soloMode && coop.hasPartner() && activeIdx !== ctrlSlot;
    if (isObs) {
      hud.showTicketPopup(null, true);
      return;
    }
    hud.showTicketPopup(() => {
      if (!soloMode && coop.hasPartner()) coop.send({ type: "cutscene_step" });
      done();
    }, false);
  },
  onHideTicket: () => hud.hideTicketPopup(),
  onSceneSwitch: (sceneName, entrySide, ctrlSlot = 0, syncForce = false) => {
    switchScene(sceneName, false, entrySide);
    if (syncForce && !soloMode && coop.hasPartner() && activeIdx === ctrlSlot) {
      coop.send({ type: "scene_force", scene: sceneName, entrySide: entrySide || null });
    } else {
      coop.send({ type: "scene", scene: sceneName, x: Math.round(players[activeIdx].x), y: Math.round(players[activeIdx].y), dir: players[activeIdx].dir });
    }
    if (typeof syncPartnerVisibility === "function") syncPartnerVisibility();
  },
  audio,
});

let spyglassViewOpen = false;
let deckSpyglassViewOpen = false;
let ch3Dlg, postCh3Dlg;
function ensureCh3Modules() {
  if (!ch3Dlg) {
    ch3Dlg = createCh3Dialogues({
      quest, players, getActiveIdx: () => activeIdx, isSoloMode: () => soloMode,
      hud, audio, coop, syncQuest, requirePartnerHere, openImportantDialogue,
      closeImportantDialogue, transitionToCar, ch3PassScene, ch3LighthouseScene, ch3CliffScene, lighthouseGame, openSpyglassView: () => { spyglassViewOpen = true; },
    });
  }
  if (!postCh3Dlg) {
    postCh3Dlg = createPostCh3TrainDialogues({
      hud, audio, players, getActiveIdx: () => activeIdx,
      isSoloMode: () => soloMode, isCompanionFollow: () => companionFollow, coop,
    });
  }
}
// ===== FRIEND LETTER MODAL & CHAPTER 4 MODULES =====
const letterOverlay = document.getElementById("letterOverlay");
const letterTextarea = document.getElementById("letterTextarea");
const letterModalTitle = document.getElementById("letterModalTitle");
const btnLetterClose = document.getElementById("btnLetterClose");
const btnLetterSave = document.getElementById("btnLetterSave");

function isLetterModalOpen() {
  return Boolean(letterOverlay && !letterOverlay.classList.contains("hidden"));
}

function openLetterModal() {
  if (!letterOverlay || !letterTextarea) return;
  if (!quest.playerLetters) quest.playerLetters = ["", ""];
  const otherIdx = activeIdx === 0 ? 1 : 0;
  const otherName = players[otherIdx]?.name || `Пассажир ${otherIdx + 1}`;
  if (letterModalTitle) letterModalTitle.textContent = `✉️ Письмо для: ${otherName}`;
  letterTextarea.value = quest.playerLetters[activeIdx] || "";
  letterOverlay.classList.remove("hidden");
  setTimeout(() => letterTextarea.focus(), 30);
}

function closeLetterModal() {
  if (letterOverlay) letterOverlay.classList.add("hidden");
}

if (btnLetterClose) btnLetterClose.addEventListener("click", closeLetterModal);
if (btnLetterSave) {
  btnLetterSave.addEventListener("click", () => {
    if (!quest.playerLetters) quest.playerLetters = ["", ""];
    const txt = (letterTextarea ? letterTextarea.value : "").trim();
    if (!txt) {
      hud.showToast("Напиши хотя бы пару тёплых слов!");
      return;
    }
    quest.playerLetters[activeIdx] = txt;
    coop.send({ type: "letter_sync", text: txt });
    syncQuest();
    audio.chime(659.25, 0.16);
    setTimeout(() => audio.chime(880, 0.24), 120);
    closeLetterModal();
    hud.showToast("Письмо запечатано сургучом! Оно будет ждать в почтовом ящике поезда 💌");
  });
}

let ch4Dlg, postCh4Dlg;
function ensureCh4Modules() {
  if (!ch4Dlg) {
    ch4Dlg = createCh4Dialogues({
      quest, players, getActiveIdx: () => activeIdx, isSoloMode: () => soloMode,
      hud, audio, coop, syncQuest, requirePartnerHere, openImportantDialogue,
      closeImportantDialogue, transitionToCar, ch4PostYardScene, ch4PostOfficeScene,
      postGame, openLetterModal,
    });
  }
  if (!postCh4Dlg) {
    postCh4Dlg = createPostCh4TrainDialogues({
      quest, hud, audio, players, getActiveIdx: () => activeIdx,
      isSoloMode: () => soloMode, isCompanionFollow: () => companionFollow,
      coop, openLetterModal,
    });
  }
}


// ===== CHAPTER 7 PIXEL PHOTOBOOTH (HiDPI 640×440 Crisp Captions + Rich 6 BGs × 8 Props × 4 Frames!) =====
const PHOTO_BGS = [
  "Театр", "Сияние", "Воздушный шар", "Снежный экспресс", "Зимний лес", "Уютный камин",
  "Площадь 00:00", "Снежный маяк", "Горячие источники", "Палуба шхуны", "Пряничная пекарня",
];
const PHOTO_PROPS = [
  "Короны", "Усы и очки", "Береты", "Колпаки Санты", "Заячьи ушки", "Фуражки капитана", "Цилиндры",
  "Оленьи рожки", "Звёздные очки", "Зимние наушники", "Колпаки пекаря", "Хвойные веночки",
  "Без реквизита",
];
const PHOTO_FRAMES = [
  { name: "Лесной театр",     caption: "РЕЙС 00:00 • ЛЕСНОЙ ТЕАТР",   border: PAL.gold },
  { name: "С Новым годом!",   caption: "С НОВЫМ ГОДОМ! • 00:00",      border: "#ff6b81" },
  { name: "Рейс 00:00",       caption: "СНЕЖНЫЙ ЭКСПРЕСС • 2027",     border: "#8be0ff" },
  { name: "Полёт к звёздам",  caption: "ПОЛЁТ К СЕВЕРНОМУ СИЯНИЮ",    border: "#62f2c8" },
  { name: "Вдвоём теплее",    caption: "ВДВОЁМ ТЕПЛЕЕ НА МОРОЗЕ",     border: "#ffa366" },
  { name: "Главная площадь",  caption: "СТАНЦИЯ 00:00 • ГЛАВНАЯ ЁЛКА", border: "#ffd966" },
  { name: "Самая добрая зима", caption: "САМАЯ ДОБРАЯ ЗИМА • 2027",   border: "#a8e6ff" },
  { name: "Сквозь метель",    caption: "СКВОЗЬ МЕТЕЛЬ К ЧУДЕСАМ",     border: "#d49eff" },
  { name: "Счастье рядом",    caption: "СЧАСТЬЕ РЯДОМ • 2027",        border: "#ff8fab" },
];
let photoBgIdx = 0;
let photoPropIdx = 0;
let photoFrameIdx = 0;
let _photoBuf = null;

function isPhotoModalOpen() {
  const el = document.getElementById("photoOverlay");
  return Boolean(el && !el.classList.contains("hidden"));
}

function renderPhotoboothCanvas() {
  const cv = document.getElementById("photoCanvas");
  if (!cv) return;
  if (!_photoBuf) {
    _photoBuf = document.createElement("canvas");
    _photoBuf.width = 160; _photoBuf.height = 110;
  }
  const bctx = _photoBuf.getContext("2d");
  bctx.imageSmoothingEnabled = false;
  const pR = createPixelRenderer(bctx, { x: 0, y: 0 });
  const { spx, drawSoftGlow } = pR;
  const fr = PHOTO_FRAMES[photoFrameIdx];

  // Richly detailed, non-boxy 160x110 pixel-art postcard backdrops!
  if (photoBgIdx === 0) {
    // 0. Театр: starry midnight stage + crescent moon + plush pleated velvet curtains with gold tassels + warm footlights!
    spx(0, 0, 160, 110, "#0b1633");
    spx(0, 32, 160, 52, "#13244f");
    for (let x = 28; x < 132; x += 9) spx(x, 14 + ((x * 7) % 38), 1, 1, x % 18 === 0 ? PAL.gold : PAL.cream);
    drawSoftGlow(80, 28, 16, "rgba(255,234,155,0.22)", true);
    spx(76, 22, 8, 9, "#fff4cc"); spx(79, 23, 6, 7, "#0b1633"); // theater moon prop
    // Pleated crimson velvet curtains with deep folds & gold braided fringe
    for (let c = 0; c < 26; c += 4) {
      spx(c, 0, 2, 110, "#751526"); spx(c + 2, 0, 2, 110, "#b0263e");
      spx(134 + c, 0, 2, 110, "#b0263e"); spx(136 + c, 0, 2, 110, "#751526");
    }
    spx(24, 0, 3, 110, PAL.gold); spx(133, 0, 3, 110, PAL.gold);
    // Scalloped velvet valance arch across top + gold crown crest
    for (let vx = 24; vx < 136; vx += 14) {
      spx(vx, 0, 14, 10, "#8c1b2e"); spx(vx + 2, 10, 10, 3, "#a6243a"); spx(vx + 2, 13, 10, 1, PAL.gold);
    }
    spx(74, 2, 12, 7, PAL.gold); spx(76, 4, 8, 3, "#fff4c2");
    // Polished oak stage floor + glowing brass footlight shells
    spx(0, 84, 160, 26, "#59351e"); spx(0, 84, 160, 2, "#8f5c39");
    for (let fy = 90; fy < 110; fy += 5) spx(0, fy, 160, 1, "#422514");
    for (let lx = 30; lx <= 130; lx += 20) {
      drawSoftGlow(lx, 84, 11, "rgba(255,214,110,0.34)", true);
      spx(lx - 3, 82, 6, 3, PAL.gold); spx(lx - 2, 83, 4, 2, "#fff8d6");
    }
  } else if (photoBgIdx === 1) {
    // 1. Северное сияние: 3-layer aurora, moonlit Alps, feathered snowy spruces & sparkling snow!
    spx(0, 0, 160, 44, "#050d21"); spx(0, 44, 160, 40, "#0c1c40");
    for (let x = 0; x < 160; x += 2) {
      const y = 11 + Math.floor(Math.sin(x * 0.05) * 6);
      spx(x, y, 2, 18, "rgba(62,245,190,0.32)");
      spx(x, y + 6, 2, 14, "rgba(105,205,255,0.22)");
      spx(x, y + 12, 2, 10, "rgba(170,118,255,0.22)");
    }
    drawSoftGlow(132, 18, 16, "rgba(255,240,190,0.26)", true);
    spx(128, 13, 7, 9, "#fff4cc"); spx(131, 14, 5, 7, "#050d21");
    for (let x = 6; x < 154; x += 9) spx(x, 5 + ((x * 7) % 38), 1, 1, x % 18 === 0 ? PAL.gold : PAL.cream);
    // Moonlit jagged snow-capped Alps!
    for (const [pkx, pkw, pkh] of [[24, 56, 34], [78, 72, 42], [134, 60, 36]]) {
      for (let r = 0; r < pkh; r++) {
        const w = Math.max(2, Math.round((r / pkh) * pkw));
        spx(pkx - Math.floor(w / 2), 84 - pkh + r, w, 1, "#14264a");
        if (r < pkh * 0.35) spx(pkx - Math.floor(w / 2), 84 - pkh + r, Math.max(1, Math.floor(w * 0.36)), 1, "#c8dff5");
      }
    }
    // Feathered organic snowy spruces flanking players
    for (const tx of [14, 30, 130, 146]) {
      for (let r = 0; r < 34; r++) {
        const hw = Math.max(1, Math.round(1 + (r / 33) * 11 + Math.sin(r * 0.9) * 1.5));
        spx(tx - hw, 48 + r, hw * 2, 1, r % 4 === 0 ? "#0c2e2b" : "#154d42");
        if (r % 6 === 2 && hw > 3) spx(tx - hw + 1, 48 + r, Math.max(2, hw - 2), 1, "#e8f4ff");
      }
    }
    spx(0, 82, 160, 28, "#cfe3f7"); spx(0, 82, 160, 2, "#ffffff");
  } else if (photoBgIdx === 2) {
    // 2. Полёт на воздушном шаре: starry cosmos, Saturn, clouds, striped balloon dome, glowing domed lanterns & woven basket!
    spx(0, 0, 160, 56, "#08122e"); spx(0, 56, 160, 30, "#122654");
    for (let x = 6; x < 154; x += 11) spx(x, 5 + ((x * 5) % 44), 1, 1, x % 22 === 0 ? PAL.gold : PAL.cream);
    // Tiny ringed golden Saturn on top-right
    spx(130, 15, 7, 7, "#e6b85c"); spx(126, 18, 15, 1, "#fff2c6");
    // Soft moonlit cloud bank behind basket
    for (const [cx0, cw] of [[18, 36], [116, 40]]) {
      spx(cx0, 68, cw, 14, "#243f73"); spx(cx0 + 4, 65, cw - 8, 10, "#3a5c96");
    }
    // Rounded striped balloon dome with rigging ropes & glowing burner!
    for (let dy = -22; dy <= 16; dy++) {
      const f = dy / 22;
      const hw = dy < 6 ? Math.floor(Math.sqrt(Math.max(0, 1 - f * f)) * 30) : Math.floor(Math.max(8, 29 * (1 - (dy - 6) / 16)));
      for (let dx = -hw; dx < hw; dx++) {
        const st = Math.floor(((dx + hw) / Math.max(1, hw * 2)) * 6);
        spx(80 + dx, 24 + dy, 1, 1, st % 3 === 0 ? "#c43046" : (st % 3 === 1 ? "#f5c656" : "#28538c"));
      }
    }
    spx(70, 40, 1, 42, "#c4a882"); spx(90, 40, 1, 42, "#c4a882");
    drawSoftGlow(80, 44, 15, "rgba(255,185,75,0.38)", true);
    spx(78, 41, 4, 6, "#ff8c2e"); spx(79, 43, 2, 3, PAL.cream);
    for (const [lx, ly] of [[20, 48], [136, 38], [142, 60]]) {
      drawSoftGlow(lx, ly, 9, "rgba(255,200,96,0.36)", true);
      spx(lx - 2, ly - 3, 5, 6, "#ff9436"); spx(lx - 1, ly - 2, 3, 4, "#fff6cc");
    }
    // Woven wicker basket rim + crimson padded rail
    spx(0, 82, 160, 28, "#7d4f2c"); spx(0, 82, 160, 4, "#a3293e"); spx(0, 85, 160, 1, PAL.gold);
    for (let wy = 88; wy < 108; wy += 4) spx(0, wy, 160, 1, "#54321a");
    for (let wx = 6; wx < 160; wx += 10) spx(wx, 86, 1, 24, "#54321a");
  } else if (photoBgIdx === 3) {
    // 3. Снежный экспресс: detailed train coach with snow-capped roof, glowing curtained windows, gold trim, steam & platform lamp!
    spx(0, 0, 160, 84, "#091530");
    for (let x = 8; x < 152; x += 11) spx(x, 5 + ((x * 3) % 28), 1, 1, x % 22 === 0 ? PAL.gold : PAL.snowCrisp);
    // Warm steam puffs drifting above snow-capped coach roof
    for (const [sx, sy, sr] of [[24, 24, 7], [40, 18, 9], [60, 14, 8]]) {
      spx(sx - sr, sy - 3, sr * 2, 6, "rgba(215,232,250,0.22)");
    }
    spx(4, 38, 152, 46, PAL.ink); spx(6, 40, 148, 28, "#1b335c"); spx(6, 68, 148, 14, "#8c1d30");
    spx(6, 67, 148, 2, PAL.gold); spx(6, 41, 148, 1, PAL.gold);
    spx(4, 36, 152, 4, "#e8f4ff"); spx(6, 35, 148, 2, "#ffffff"); // thick roof snow
    for (let wx = 14; wx <= 126; wx += 28) {
      spx(wx, 46, 20, 16, PAL.ink); spx(wx + 1, 47, 18, 14, "#ffd570"); spx(wx + 2, 48, 16, 12, "#fff5cc");
      spx(wx + 1, 47, 4, 12, "#8c1d30"); spx(wx + 15, 47, 4, 12, "#8c1d30");
      drawSoftGlow(wx + 10, 54, 14, "rgba(255,214,120,0.20)", true);
    }
    spx(0, 84, 160, 26, "#dbeafa"); spx(0, 84, 160, 2, "#ffffff");
  } else if (photoBgIdx === 4) {
    // 4. Зимний лес: feathered snowy spruces, birch trees with branches, swooping festive pennant garland & glowing snow!
    spx(0, 0, 160, 84, "#081730");
    for (let x = 6; x < 154; x += 10) spx(x, 4 + ((x * 5) % 24), 1, 1, "#e8f4ff");
    for (const bx of [32, 128]) {
      spx(bx, 18, 4, 66, "#e6eef7"); spx(bx, 28, 3, 1, "#526075"); spx(bx + 1, 44, 3, 1, "#526075"); spx(bx, 60, 2, 1, "#526075");
      spx(bx - 6, 28, 6, 1, "#c8d6e5"); spx(bx + 4, 36, 6, 1, "#c8d6e5");
    }
    for (const tx of [14, 48, 112, 146]) {
      for (let r = 0; r < 46; r++) {
        const hw = Math.max(1, Math.round(1 + (r / 45) * 14 + Math.sin(r * 0.85) * 1.8));
        spx(tx - hw, 36 + r, hw * 2, 1, r % 4 === 0 ? "#0d302d" : "#175447");
        if (r % 7 === 2 && hw > 3) spx(tx - hw + 1, 36 + r, Math.max(2, hw - 2), 1, "#e8f4ff");
      }
    }
    // Swooping festive fairy-light & pennant garland strung across the forest!
    for (let gx = 4; gx < 156; gx += 4) {
      const gy = 20 + Math.floor(Math.sin(gx * 0.04) * 5);
      spx(gx, gy, 4, 1, "#2a2033");
      if (gx % 8 === 0) {
        const col = (gx % 16 === 0) ? PAL.gold : "#ff6b81";
        spx(gx, gy + 1, 2, 3, col);
        drawSoftGlow(gx + 1, gy + 2, 7, "rgba(255,220,130,0.22)", true);
      }
    }
    spx(0, 82, 160, 28, "#dbeafa"); spx(0, 82, 160, 2, "#ffffff");
  } else if (photoBgIdx === 5) {
    // 5. Уютный камин: textured brick wall, arched hearth with 3-tongue fire, Christmas wreath on mantel, stockings & lush decorated tree!
    spx(0, 0, 160, 84, "#3b2016");
    for (let by = 6; by < 84; by += 7) for (let bx = (by % 14 === 0 ? 3 : 10); bx < 156; bx += 14) spx(bx, by, 11, 5, "#522e1f");
    // Carved brick fireplace + oak mantel
    spx(42, 34, 76, 50, "#6e3d26"); spx(40, 31, 80, 5, "#3a1e12"); spx(41, 32, 78, 3, "#965836");
    // Evergreen wreath with red bow centered above fireplace + candles on mantel!
    spx(74, 12, 12, 12, "#14573e"); spx(76, 14, 8, 8, "#24805c"); spx(78, 16, 4, 4, "#3b2016");
    spx(77, 22, 6, 3, "#d92b44"); spx(79, 22, 2, 2, PAL.gold);
    for (const cx0 of [48, 108]) { spx(cx0, 24, 3, 7, PAL.cream); spx(cx0 + 1, 21, 1, 3, PAL.gold); drawSoftGlow(cx0 + 1, 22, 7, "rgba(255,224,130,0.28)", true); }
    // Curved arched firebox with 3-tongue crackling fire!
    for (let dy = 0; dy < 38; dy++) {
      const inset = dy < 10 ? Math.round((1 - Math.sqrt(Math.max(0, 1 - Math.pow((10 - dy) / 10, 2)))) * 10) : 0;
      spx(54 + inset, 46 + dy, 52 - inset * 2, 1, "#1a0e0e");
    }
    drawSoftGlow(80, 68, 30, "rgba(255,155,55,0.40)", true);
    spx(62, 66, 36, 16, "#e85428"); spx(68, 62, 24, 20, "#ff9e3b"); spx(73, 68, 14, 14, "#ffe270"); spx(76, 73, 8, 9, "#fff9db");
    // Holiday stockings on mantel + feathered decorated Christmas tree with gifts on left!
    spx(48, 36, 5, 9, "#d62d3d"); spx(48, 36, 5, 2, "#ffffff"); spx(51, 42, 4, 3, "#d62d3d");
    spx(106, 36, 5, 9, "#1e7a56"); spx(106, 36, 5, 2, "#ffffff"); spx(104, 42, 4, 3, "#1e7a56");
    for (let r = 0; r < 38; r++) {
      const hw = Math.max(1, Math.round(1 + (r / 37) * 14 + Math.sin(r * 0.9) * 1.5));
      spx(20 - hw, 44 + r, hw * 2, 1, r % 4 === 0 ? "#0e3d2d" : "#1c6b50");
    }
    spx(19, 41, 3, 3, PAL.gold); spx(15, 58, 2, 2, "#ff5972"); spx(23, 64, 2, 2, PAL.gold); spx(17, 72, 2, 2, "#6be0ff");
    spx(0, 84, 160, 26, "#593520"); spx(0, 84, 160, 2, "#7d4b2d");
  } else if (photoBgIdx === 6) {
    // 6. Площадь 00:00: Giant Festive Christmas Tree with spiral gold ribbon, star, chalet eaves, garlands & sky fireworks!
    spx(0, 0, 160, 84, "#08142e"); spx(0, 42, 160, 42, "#10234a");
    for (let x = 6; x < 154; x += 10) spx(x, 4 + ((x * 7) % 34), 1, 1, x % 20 === 0 ? PAL.gold : "#e8f4ff");
    // Colorful fireworks blooming in top-left & top-right sky!
    for (const [fx, fy, fc] of [[24, 22, "#ff637d"], [136, 20, "#6be0ff"]]) {
      drawSoftGlow(fx, fy, 15, "rgba(255,232,150,0.28)", true);
      for (let a = 0; a < 10; a++) {
        const ang = (a / 10) * Math.PI * 2;
        spx(Math.round(fx + Math.cos(ang) * 10), Math.round(fy + Math.sin(ang) * 10), 2, 2, a % 2 === 0 ? fc : PAL.gold);
        spx(Math.round(fx + Math.cos(ang) * 5), Math.round(fy + Math.sin(ang) * 5), 1, 1, "#ffffff");
      }
    }
    // Cozy glowing Alpine chalets on far sides
    for (const cx0 of [4, 128]) {
      spx(cx0, 56, 28, 28, "#592b33"); spx(cx0 - 2, 54, 32, 3, "#e8f4ff");
      spx(cx0 + 5, 62, 7, 8, "#ffd570"); spx(cx0 + 16, 62, 7, 8, "#ffd570");
    }
    // Giant Festive Christmas Tree centered right behind both players!
    for (let dy = 0; dy < 66; dy++) {
      const f = dy / 65;
      const hw = Math.max(1, Math.round(1 + Math.pow(f, 0.9) * 32 + Math.sin(dy * 0.48) * 2.2));
      spx(80 - hw, 18 + dy, hw * 2, 1, dy % 5 === 0 ? "#0a3024" : "#165c45");
      if (dy % 9 === 3 && hw > 4) spx(80 - hw + 2, 18 + dy, Math.max(3, hw - 2), 1, "#e6f2fc");
    }
    for (let s = 0; s < 4; s++) {
      for (let i = 0; i <= 12; i++) {
        const u = i / 12, y = Math.round(26 + s * 14 + u * 8);
        const hw = Math.round(4 + ((y - 18) / 66) * 28);
        const x = Math.round(80 - hw + u * hw * 2);
        spx(x, y, 2, 1, PAL.gold);
        if (i % 4 === 0) spx(x, y + 1, 2, 2, (i + s) % 2 === 0 ? "#ff5972" : "#6be0ff");
      }
    }
    drawSoftGlow(80, 15, 13, "rgba(255,232,140,0.48)", true);
    spx(79, 13, 3, 3, PAL.gold); spx(80, 9, 1, 11, PAL.cream); spx(75, 14, 11, 1, PAL.cream);
    spx(0, 84, 160, 26, "#d4e6f8"); spx(0, 84, 160, 2, "#ffffff");
  } else if (photoBgIdx === 7) {
    // 7. Снежный маяк: red-and-white striped Lighthouse on cliff, sweeping golden beam, aurora & moonlit sea!
    spx(0, 0, 160, 58, "#071129"); spx(0, 58, 160, 26, "#142c54");
    for (let x = 0; x < 160; x += 2) {
      const ay = 14 + Math.floor(Math.sin(x * 0.04) * 5);
      spx(x, ay, 2, 12, "rgba(72,240,188,0.26)"); spx(x, ay - 3, 2, 4, "rgba(180,115,255,0.18)");
    }
    for (let x = 6; x < 154; x += 12) spx(x, 6 + ((x * 5) % 30), 1, 1, "#ffffff");
    // Wide golden lighthouse beam sweeping across the night sky!
    for (let bx = 0; bx < 76; bx++) {
      spx(84 + bx, 28 - Math.floor(bx * 0.14), 1, 4 + Math.floor(bx * 0.34), "rgba(255,236,150,0.24)");
      spx(76 - bx, 28 - Math.floor(bx * 0.14), 1, 4 + Math.floor(bx * 0.34), "rgba(255,236,150,0.24)");
    }
    // Red-and-white striped Lighthouse tower on snowy cliff!
    spx(64, 72, 32, 14, "#324361"); spx(66, 71, 28, 3, "#e8f4ff");
    for (let r = 0; r < 42; r++) {
      const hw = Math.round(5 + (r / 41) * 5);
      const isRed = Math.floor(r / 7) % 2 === 1;
      spx(80 - hw, 32 + r, hw * 2, 1, isRed ? "#c93448" : "#fff4e4");
    }
    drawSoftGlow(80, 28, 18, "rgba(255,232,140,0.45)", true);
    spx(75, 24, 10, 8, PAL.gold); spx(77, 25, 6, 6, "#ffffff");
    spx(74, 21, 12, 3, "#c93448"); spx(79, 17, 2, 4, PAL.gold);
    spx(0, 84, 160, 26, "#cfe3f7"); spx(0, 84, 160, 2, "#ffffff");
  } else if (photoBgIdx === 8) {
    // 8. Горячие источники: snowy rocks, feathered pines, steaming turquoise thermal pool & floating mandarins!
    spx(0, 0, 160, 48, "#0b1c36");
    for (let x = 8; x < 152; x += 11) spx(x, 5 + ((x * 7) % 26), 1, 1, "#e8f4ff");
    for (const tx of [14, 34, 126, 146]) {
      for (let r = 0; r < 34; r++) {
        const hw = Math.max(1, Math.round(1 + (r / 33) * 11 + Math.sin(r * 0.9) * 1.4));
        spx(tx - hw, 22 + r, hw * 2, 1, r % 4 === 0 ? "#0c2e2b" : "#155442");
        if (r % 6 === 2 && hw > 3) spx(tx - hw + 1, 22 + r, Math.max(2, hw - 2), 1, "#e8f4ff");
      }
    }
    // Snowy boulder bank & glowing turquoise steaming hot spring!
    spx(0, 48, 160, 10, "#4c5c75"); spx(0, 46, 160, 4, "#e8f4ff");
    spx(0, 58, 160, 26, "#2ca8b8"); spx(8, 63, 144, 2, "#7ce8f2"); spx(20, 74, 120, 2, "#7ce8f2");
    // Floating bright orange mandarins & warm rising steam curls
    for (const [mx, my] of [[24, 68], [80, 65], [134, 70]]) {
      spx(mx - 2, my - 2, 5, 4, "#ff8820"); spx(mx - 1, my - 3, 2, 1, "#3ba85c");
    }
    for (const sx of [22, 54, 82, 112, 138]) spx(sx, 36, 4, 18, "rgba(230,248,255,0.22)");
    // Wooden onsen deck foreground
    spx(0, 84, 160, 26, "#75482b"); spx(0, 84, 160, 2, "#9c633c");
    for (let fy = 90; fy < 110; fy += 5) spx(0, fy, 160, 1, "#54321c");
  } else if (photoBgIdx === 9) {
    // 9. Палуба шхуны: Polar Star ship mast & sails, moonlit icebergs, aurora, pine-garlanded rail & brass lanterns!
    spx(0, 0, 160, 56, "#071229");
    for (let x = 0; x < 160; x += 2) spx(x, 12 + Math.floor(Math.sin(x * 0.04) * 5), 2, 12, "rgba(72,240,188,0.24)");
    for (let x = 8; x < 152; x += 10) spx(x, 5 + ((x * 5) % 28), 1, 1, "#ffffff");
    // Icebergs on frozen arctic horizon
    spx(0, 56, 160, 20, "#122b52");
    for (const [ibx, ibw, ibh] of [[22, 30, 16], [136, 34, 18]]) {
      for (let r = 0; r < ibh; r++) {
        const w = Math.max(2, Math.round((r / ibh) * ibw));
        spx(ibx - Math.floor(w / 2), 58 - ibh + r, w, 1, r < ibh * 0.45 ? "#e6f5ff" : "#7cb8e8");
      }
    }
    // Towering mainmast & cream sail behind players
    spx(77, 0, 6, 84, "#5c3b24"); spx(79, 0, 2, 84, "#8c5d3b");
    spx(34, 18, 92, 4, "#6e472b"); spx(40, 22, 80, 26, "#f2e5cb"); spx(40, 22, 80, 2, "#ffffff");
    // Wooden deck rail with pine garland & glowing ship lanterns
    spx(0, 66, 160, 4, "#7d4f32"); spx(0, 65, 160, 2, "#e8f4ff");
    for (let gx = 4; gx < 156; gx += 6) {
      spx(gx, 70, 5, 3, "#1a5c44");
      if (gx % 12 === 4) spx(gx + 1, 71, 2, 2, PAL.gold);
    }
    for (const lx of [22, 138]) { spx(lx - 2, 58, 5, 7, PAL.gold); drawSoftGlow(lx, 61, 12, "rgba(255,214,120,0.34)", true); }
    spx(0, 84, 160, 26, "#5c3923"); spx(0, 84, 160, 2, "#8c5d3b");
  } else {
    // 10. Пряничная пекарня: warm timber wall, curved terracotta brick oven with 3-tongue fire, cookie shelves & snowy window!
    spx(0, 0, 160, 84, "#4a2719");
    for (let wy = 10; wy < 84; wy += 8) spx(0, wy, 160, 1, "#381c12");
    // Evergreen & orange-slice garland across ceiling
    for (let gx = 2; gx < 158; gx += 6) {
      spx(gx, 6 + Math.round(Math.sin(gx * 0.08) * 2), 6, 3, "#185c44");
      if (gx % 12 === 2) spx(gx + 2, 8 + Math.round(Math.sin(gx * 0.08) * 2), 2, 2, PAL.gold);
    }
    // Curved brick bakery hearth on left!
    spx(8, 28, 38, 56, "#7a3628"); spx(6, 25, 42, 4, "#5c341d");
    for (let dy = 0; dy < 32; dy++) {
      const inset = dy < 8 ? Math.round((1 - Math.sqrt(Math.max(0, 1 - Math.pow((8 - dy) / 8, 2)))) * 8) : 0;
      spx(14 + inset, 44 + dy, 26 - inset * 2, 1, "#1c0c0a");
    }
    drawSoftGlow(27, 64, 20, "rgba(255,155,55,0.38)", true);
    spx(18, 62, 18, 12, "#e85428"); spx(21, 60, 12, 14, "#ffb833"); spx(24, 65, 6, 9, "#fff6cc");
    // Wooden shelves with colorful cookie jars in center + snowy night window on right!
    spx(54, 30, 56, 3, "#7a4628"); spx(54, 48, 56, 3, "#7a4628");
    for (let j = 0; j < 4; j++) {
      spx(58 + j * 13, 21, 8, 9, "#e8f4ff"); spx(59 + j * 13, 24, 6, 5, ["#d98236", "#ff637d", PAL.gold, "#3ba85c"][j]);
    }
    spx(118, 22, 34, 34, "#2b1610"); spx(120, 24, 30, 30, "#12264f");
    spx(120, 48, 30, 6, "#e8f4ff"); spx(134, 24, 2, 30, "#5c341d"); spx(120, 38, 30, 2, "#5c341d");
    spx(0, 84, 160, 26, "#6e3f24"); spx(0, 84, 160, 2, "#a3633c");
  }

  // Draw BOTH players standing side by side smiling!
  const p1 = { ...players[0], x: 56, y: 84, dir: 1, moving: false, seated: false, hidden: false, blinkT: 2 };
  const p2 = { ...players[1], x: 104, y: 84, dir: -1, moving: false, seated: false, hidden: false, blinkT: 2 };
  drawPlayer(pR, p1, 0, 0);
  drawPlayer(pR, p2, 0, 0);

  // Fun pixel photo props aligned precisely to player face (eyes y=68..70, mouth/mustache y=71..72, head top y=60..62)!
  for (const px0 of [56, 104]) {
    if (photoPropIdx === 0) {
      // Короны
      spx(px0 - 5, 57, 10, 4, PAL.gold); spx(px0 - 5, 55, 2, 2, PAL.gold); spx(px0 - 1, 54, 2, 3, PAL.gold); spx(px0 + 3, 55, 2, 2, PAL.gold);
      spx(px0 - 1, 58, 2, 2, "#e0485a");
    } else if (photoPropIdx === 1) {
      // Усы и очки (яркая золотая оправа с голубыми стёклами прямо на глазах y=60..63 + пышные усы под носом y=64..65!)
      spx(px0 - 6, 60, 5, 4, PAL.gold); spx(px0 - 5, 61, 3, 2, "#9ce8ff"); spx(px0 - 4, 61, 1, 1, "#ffffff");
      spx(px0 + 1, 60, 5, 4, PAL.gold); spx(px0 + 2, 61, 3, 2, "#9ce8ff"); spx(px0 + 3, 61, 1, 1, "#ffffff");
      spx(px0 - 1, 61, 2, 1, PAL.gold);
      spx(px0 - 5, 65, 10, 2, "#3d2214");
      spx(px0 - 6, 64, 2, 2, "#3d2214"); spx(px0 + 4, 64, 2, 2, "#3d2214");
      spx(px0 - 3, 65, 6, 1, "#6b3e26");
    } else if (photoPropIdx === 2) {
      // Береты режиссёра
      spx(px0 - 6, 57, 12, 4, "#9e1f34"); spx(px0 - 5, 56, 10, 2, "#c43046"); spx(px0 - 1, 54, 2, 2, PAL.gold);
    } else if (photoPropIdx === 3) {
      // Колпаки Санты
      spx(px0 - 6, 58, 12, 3, PAL.snowCrisp); spx(px0 - 5, 53, 9, 5, "#d62d3d"); spx(px0 + 3, 54, 3, 3, PAL.snowCrisp);
    } else if (photoPropIdx === 4) {
      // Заячьи ушки
      spx(px0 - 5, 49, 3, 10, PAL.snowCrisp); spx(px0 - 4, 51, 1, 6, "#ff99b8");
      spx(px0 + 2, 49, 3, 10, PAL.snowCrisp); spx(px0 + 3, 51, 1, 6, "#ff99b8");
    } else if (photoPropIdx === 5) {
      // Фуражки капитана
      spx(px0 - 6, 55, 12, 4, "#1e3a63"); spx(px0 - 7, 58, 14, 2, PAL.ink); spx(px0 - 2, 56, 4, 2, PAL.gold);
    } else if (photoPropIdx === 6) {
      // Цилиндры и монокли
      spx(px0 - 7, 58, 14, 2, PAL.ink); spx(px0 - 5, 50, 10, 8, "#222938"); spx(px0 - 5, 56, 10, 2, "#b8293d");
      spx(px0 + 1, 60, 5, 4, PAL.gold); spx(px0 + 2, 61, 3, 2, "#9ce8ff");
    } else if (photoPropIdx === 7) {
      // Оленьи рожки с красным бантиком и золотым колокольчиком!
      spx(px0 - 5, 56, 10, 2, "#6e3c20");
      spx(px0 - 6, 50, 2, 6, "#8c522d"); spx(px0 - 8, 51, 2, 2, "#8c522d"); spx(px0 - 4, 49, 2, 2, "#8c522d");
      spx(px0 + 4, 50, 2, 6, "#8c522d"); spx(px0 + 6, 51, 2, 2, "#8c522d"); spx(px0 + 2, 49, 2, 2, "#8c522d");
      spx(px0 - 2, 55, 4, 2, "#d92b44"); spx(px0 - 1, 56, 2, 2, PAL.gold);
    } else if (photoPropIdx === 8) {
      // Новогодние звёздные очки!
      for (const ox of [px0 - 4, px0 + 3]) {
        spx(ox - 2, 61, 5, 2, PAL.gold); spx(ox, 59, 1, 6, PAL.gold);
        spx(ox - 1, 60, 3, 4, "#ff7597"); spx(ox, 61, 1, 2, "#fff5cc");
      }
      spx(px0 - 1, 61, 2, 1, PAL.gold);
    } else if (photoPropIdx === 9) {
      // Пушистые зимние наушники!
      spx(px0 - 6, 56, 12, 2, "#2a4c7d");
      spx(px0 - 8, 58, 3, 6, "#d92b44"); spx(px0 - 7, 59, 2, 4, "#ff8fab");
      spx(px0 + 5, 58, 3, 6, "#d92b44"); spx(px0 + 5, 59, 2, 4, "#ff8fab");
    } else if (photoPropIdx === 10) {
      // Высокие белые поварские колпаки Пекаря Имбиря!
      spx(px0 - 6, 56, 12, 3, "#e8f4ff"); spx(px0 - 7, 51, 14, 5, "#ffffff");
      spx(px0 - 5, 49, 10, 3, "#ffffff"); spx(px0 - 3, 52, 2, 3, "#d4e6f8"); spx(px0 + 1, 52, 2, 3, "#d4e6f8");
    } else if (photoPropIdx === 11) {
      // Праздничные хвойные веночки с ягодками и золотыми звёздами!
      spx(px0 - 6, 56, 12, 3, "#145c42"); spx(px0 - 5, 55, 10, 2, "#24805c");
      spx(px0 - 4, 56, 2, 2, "#ff5268"); spx(px0 + 2, 56, 2, 2, "#ff5268"); spx(px0 - 1, 55, 2, 2, PAL.gold);
    }
  }

  // Pixel border + dark caption strip on low-res buffer
  spx(0, 0, 160, 3, fr.border); spx(0, 107, 160, 3, fr.border);
  spx(0, 0, 3, 110, fr.border); spx(157, 0, 3, 110, fr.border);
  spx(3, 93, 154, 14, "rgba(10, 16, 32, 0.78)");

  // Blit crisp 4× pixel-nearest onto 640×440 HiDPI canvas, then draw razor-sharp Tiny5 caption!
  const pctx = cv.getContext("2d");
  pctx.imageSmoothingEnabled = false;
  pctx.clearRect(0, 0, 640, 440);
  pctx.drawImage(_photoBuf, 0, 0, 640, 440);
  pctx.save();
  pctx.font = "24px 'Tiny5', monospace";
  pctx.textAlign = "center";
  pctx.textBaseline = "middle";
  pctx.fillStyle = "#0b0f1c";
  pctx.fillText(fr.caption, 322, 403);
  pctx.fillStyle = fr.border;
  pctx.fillText(fr.caption, 320, 401);
  pctx.restore();
}

function openPhotobooth() {
  const el = document.getElementById("photoOverlay");
  if (!el) return;
  el.classList.remove("hidden");
  renderPhotoboothCanvas();
}

function closePhotobooth() {
  const el = document.getElementById("photoOverlay");
  if (el) el.classList.add("hidden");
}

const _pOverlay = document.getElementById("photoOverlay");
if (_pOverlay) {
  _pOverlay.addEventListener("click", (e) => {
    if (e.target === _pOverlay) closePhotobooth();
  });
}
const _pBgBtn = document.getElementById("photoBgBtn");
if (_pBgBtn) _pBgBtn.addEventListener("click", () => {
  photoBgIdx = (photoBgIdx + 1) % PHOTO_BGS.length;
  _pBgBtn.textContent = "Фон: " + PHOTO_BGS[photoBgIdx];
  renderPhotoboothCanvas();
});
const _pPropBtn = document.getElementById("photoPropBtn");
if (_pPropBtn) _pPropBtn.addEventListener("click", () => {
  photoPropIdx = (photoPropIdx + 1) % PHOTO_PROPS.length;
  _pPropBtn.textContent = "Реквизит: " + PHOTO_PROPS[photoPropIdx];
  renderPhotoboothCanvas();
});
const _pFrameBtn = document.getElementById("photoFrameBtn");
if (_pFrameBtn) _pFrameBtn.addEventListener("click", () => {
  photoFrameIdx = (photoFrameIdx + 1) % PHOTO_FRAMES.length;
  _pFrameBtn.textContent = "Подпись: " + PHOTO_FRAMES[photoFrameIdx].name;
  renderPhotoboothCanvas();
});
const _pSaveBtn = document.getElementById("photoSaveBtn");
if (_pSaveBtn) _pSaveBtn.addEventListener("click", () => {
  const src = document.getElementById("photoCanvas");
  if (!src) return;
  const a = document.createElement("a");
  a.download = "snow_express_photobooth.png";
  a.href = src.toDataURL("image/png");
  a.click();
  audio.chime(880, 0.22);
  hud.showToast("Памятное фото сохранено в PNG! 📸✨");
});
const _pCloseBtn = document.getElementById("photoCloseBtn");
if (_pCloseBtn) _pCloseBtn.addEventListener("click", closePhotobooth);

// ===== CHAPTER 8 PERSONAL WISH LANTERN MODAL (ONLY YOUR OWN WISHES!) =====
let wishColor = "#ffd154";
function isWishModalOpen() {
  const el = document.getElementById("wishOverlay");
  return Boolean(el && !el.classList.contains("hidden"));
}
function renderWishListUI() {
  const box = document.getElementById("wishListBox");
  if (!box) return;
  const arr = Array.isArray(quest.ch8WishLanterns) ? quest.ch8WishLanterns : [];
  if (arr.length === 0) {
    box.innerHTML = "<div style='color:#9cb0cc;'>Пока ни одного фонарика — повесьте первый!</div>";
    return;
  }
  box.innerHTML = arr.map((w, idx) => `<div style="margin-bottom:3px;"><span style="color:${w.color};">🏮</span> ${idx + 1}. ${String(w.text).replace(/</g, "&lt;")}</div>`).join("");
}
function openWishModal() {
  const el = document.getElementById("wishOverlay");
  if (!el) return;
  el.classList.remove("hidden");
  renderWishListUI();
}
function closeWishModal() {
  const el = document.getElementById("wishOverlay");
  if (el) el.classList.add("hidden");
}
const _wOverlay = document.getElementById("wishOverlay");
if (_wOverlay) _wOverlay.addEventListener("click", (e) => { if (e.target === _wOverlay) closeWishModal(); });
for (const [id, col] of [["wishColGold", "#ffd154"], ["wishColRed", "#ff6b81"], ["wishColCyan", "#6ce6ff"], ["wishColPink", "#ff99cc"]]) {
  const b = document.getElementById(id);
  if (b) b.addEventListener("click", () => { wishColor = col; audio.chime(740, 0.1); });
}
const _wHang = document.getElementById("wishHangBtn");
if (_wHang) _wHang.addEventListener("click", () => {
  const ta = document.getElementById("wishTextarea");
  const txt = ta ? ta.value.trim() : "";
  if (!txt) { hud.showToast("Напишите короткое пожелание на 2027 год"); return; }
  if (!Array.isArray(quest.ch8WishLanterns)) quest.ch8WishLanterns = [];
  quest.ch8WishLanterns.push({ color: wishColor, text: txt });
  if (ta) ta.value = "";
  syncQuest();
  ch8StationScene.spawnBurst(1012, 58, wishColor, 18);
  audio.auroraChime();
  renderWishListUI();
  hud.showToast("Ваш фонарик желаний загорелся на Главной ёлке! 🏮");
});
const _wClose = document.getElementById("wishCloseBtn");
if (_wClose) _wClose.addEventListener("click", closeWishModal);

let ch8Dlg;
function ensureCh8Modules() {
  if (!ch8Dlg) {
    ch8Dlg = createCh8Dialogues({
      quest, hud, audio, players, getActiveIdx: () => activeIdx, isSoloMode: () => soloMode,
      isCompanionFollow: () => companionFollow, coop, syncQuest,
      openImportantDialogue, closeImportantDialogue, transitionToCar,
      ch8StationScene, fireworksGame, epilogueScene: ch8EpilogueScene, openWishModal,
    });
  }
}

let ch7Dlg, postCh7Dlg;
function ensureCh7Modules() {
  if (!ch7Dlg) {
    ch7Dlg = createCh7Dialogues({
      quest, players, getActiveIdx: () => activeIdx, isSoloMode: () => soloMode,
      isCompanionFollow: () => companionFollow,
      hud, audio, coop, syncQuest, openImportantDialogue, closeImportantDialogue,
      transitionToCar, ch7TheaterScene, ch7BalloonScene, orchestraGame, openPhotobooth,
    });
  }
  if (!postCh7Dlg) {
    postCh7Dlg = createPostCh7TrainDialogues({
      quest, hud, audio, players, getActiveIdx: () => activeIdx,
      isSoloMode: () => soloMode, isCompanionFollow: () => companionFollow, coop,
    });
  }
}

let ch6Dlg, postCh6Dlg;
function ensureCh6Modules() {
  if (!ch6Dlg) {
    ch6Dlg = createCh6Dialogues({
      quest, players, getActiveIdx: () => activeIdx, isSoloMode: () => soloMode,
      isCompanionFollow: () => companionFollow,
      hud, audio, coop, syncQuest, openImportantDialogue,
      closeImportantDialogue, transitionToCar, ch6PortScene, ch6DeckScene, fishingGame, bubblesGame,
      openSpyglassView: () => { deckSpyglassViewOpen = true; },
    });
  }
  if (!postCh6Dlg) {
    postCh6Dlg = createPostCh6TrainDialogues({
      quest, hud, audio, players, getActiveIdx: () => activeIdx,
      isSoloMode: () => soloMode, isCompanionFollow: () => companionFollow, coop,
    });
  }
}

let ch5Dlg, postCh5Dlg;
function ensureCh5Modules() {
  if (!ch5Dlg) {
    ch5Dlg = createCh5Dialogues({
      quest, players, getActiveIdx: () => activeIdx, isSoloMode: () => soloMode,
      isCompanionFollow: () => companionFollow,
      hud, audio, coop, syncQuest, requirePartnerHere, openImportantDialogue,
      closeImportantDialogue, transitionToCar, ch5SpringsScene, curlingGame,
    });
  }
  if (!postCh5Dlg) {
    postCh5Dlg = createPostCh5TrainDialogues({
      quest, hud, audio, players, getActiveIdx: () => activeIdx,
      isSoloMode: () => soloMode, isCompanionFollow: () => companionFollow, coop,
    });
  }
}

function switchScene(sceneName, runPrologueCutscene = false, entrySide = null) {
  if (currentSceneName === "ch8_hall" && sceneName !== "ch8_hall" && ch8HallScene.onLeave) ch8HallScene.onLeave();
  currentSceneName = sceneName;
  audio.setBgmTrack(sceneName);
  if (sceneName === "ch8_hall" && ch8HallScene.onEnter) ch8HallScene.onEnter();
  if (audio.setDucking) audio.setDucking(sceneName === "ch8_hall" && ch8HallScene.hasActiveAudioVideo && ch8HallScene.hasActiveAudioVideo());
  cam.x = 0; cam.y = 0;
  if (typeof ch2FairScene !== "undefined" && ch2FairScene.resetRide) ch2FairScene.resetRide(players);
  if (typeof ch3PassScene !== "undefined" && ch3PassScene.resetSit) ch3PassScene.resetSit();
  if (typeof ch4PostYardScene !== "undefined" && ch4PostYardScene.resetActivities) ch4PostYardScene.resetActivities();
  if (typeof ch5SpringsScene !== "undefined" && ch5SpringsScene.resetActivities) ch5SpringsScene.resetActivities(players);
  if (typeof ch6PortScene !== "undefined" && ch6PortScene.resetActivities) ch6PortScene.resetActivities(players);
  if (typeof ch7TheaterScene !== "undefined" && ch7TheaterScene.resetActivities) ch7TheaterScene.resetActivities(players);
  closePhotobooth();
  spyglassViewOpen = false;
  deckSpyglassViewOpen = false;
  for (const pl of players) { pl.seated = false; pl.onSled = false; pl.inBath = false; if (sceneName === "dining_car" || sceneName === "passenger_car" || sceneName === "tail_deck") pl.animeEyesLevel = 0; }
  players.forEach((p) => { p._cutsceneHidden = false; p.hidden = false; p.moving = false; p.onIce = false; p.vx = 0; p.vy = 0; p.spinT = 0; p.targetX = null; p.targetY = null; });
  if (typeof syncPartnerVisibility === 'function') syncPartnerVisibility();

  if (sceneName === "prologue") {
    players[0].x = 76; players[0].y = 125; players[0].dir = 1; players[0].drink = null; players[0].sipsLeft = 0;
    players[1].x = 108; players[1].y = 125; players[1].dir = 1; players[1].drink = null; players[1].sipsLeft = 0;
    prologueScene.reset(!runPrologueCutscene);
    document.getElementById("pauseSubtitle").textContent = "Пролог • Заснеженная платформа";
    if (runPrologueCutscene) {
      cutscene.start(prologueScene.buildCutsceneSteps(soloMode), () => {
        hud.showToast("Добро пожаловать в «Снежный экспресс»! Слева дверь в пассажирский вагон.");
      }, 0);
    }
  } else if (sceneName === "passenger_car") {
    const startX = entrySide === "left" ? 42 : 368;
    const dir = entrySide === "left" ? 1 : -1;
    players[0].x = startX; players[0].y = 125; players[0].dir = dir;
    players[1].x = startX - dir * 24; players[1].y = 126; players[1].dir = dir;
    cam.x = Math.max(0, Math.min(passengerScene.worldWidth - VIEW_W, players[activeIdx].x - VIEW_W / 2));
    document.getElementById("pauseSubtitle").textContent = "Пассажирский вагон • Ёлочка";
  } else if (sceneName === "tail_deck") {
    players[0].x = 182; players[0].y = 118; players[0].dir = -1;
    players[1].x = 156; players[1].y = 119; players[1].dir = -1;
    cam.x = 0;
    document.getElementById("pauseSubtitle").textContent = "Открытая площадка в хвосте поезда";
  } else if (sceneName === "ch1_lane") {
    const sx = entrySide === "bakery" ? 324 : (entrySide === "toyshop" ? 598 : 96);
    players[0].x = sx; players[0].y = 124; players[0].dir = 1;
    players[1].x = Math.max(24, sx - 24); players[1].y = 125; players[1].dir = 1;
    cam.x = Math.max(0, Math.min(ch1LaneScene.worldWidth - VIEW_W, players[activeIdx].x - VIEW_W / 2));
    document.getElementById("pauseSubtitle").textContent = "Глава 1 • Пряничный переулок";
  } else if (sceneName === "ch1_bakery") {
    players[0].x = 46; players[0].y = 124; players[0].dir = 1;
    players[1].x = 28; players[1].y = 125; players[1].dir = 1;
    cam.x = 0;
    document.getElementById("pauseSubtitle").textContent = "Глава 1 • Пряничная пекарня";
  } else if (sceneName === "ch1_toyshop") {
    players[0].x = 46; players[0].y = 124; players[0].dir = 1;
    players[1].x = 28; players[1].y = 125; players[1].dir = 1;
    cam.x = 0;
    document.getElementById("pauseSubtitle").textContent = "Глава 1 • Магазин ёлочных игрушек";
  } else if (sceneName === "ch2_fair") {
    players[0].x = 152; players[0].y = 124; players[0].dir = 1; players[0].vx = 0; players[0].vy = 0;
    players[1].x = 134; players[1].y = 125; players[1].dir = 1; players[1].vx = 0; players[1].vy = 0;
    ch2Snowballs.length = 0;
    cam.x = 0;
    document.getElementById("pauseSubtitle").textContent = "Ночная ярмарка";
  } else if (sceneName === "ch3_pass") {
    const sx = entrySide === "lighthouse" ? 1132 : (entrySide === "cablecar" ? 578 : 148);
    const sy0 = Math.floor(ch3PassScene.getGroundY(sx));
    players[0].x = sx; players[0].y = sy0; players[0].dir = entrySide === "lighthouse" ? -1 : 1;
    players[1].x = Math.max(26, sx - 20); players[1].y = Math.floor(ch3PassScene.getGroundY(Math.max(26, sx - 20))); players[1].dir = players[0].dir;
    ch3Snowballs.length = 0;
    cam.x = Math.max(0, Math.min(ch3PassScene.worldWidth - VIEW_W, players[activeIdx].x - VIEW_W / 2));
    document.getElementById("pauseSubtitle").textContent = "Снежный маяк на перевале";
  } else if (sceneName === "ch5_springs") {
    players[0].x = 152; players[0].y = 124; players[0].dir = 1;
    players[1].x = 132; players[1].y = 124; players[1].dir = 1;
    ch5Snowballs.length = 0;
    cam.x = 0;
  } else if (sceneName === "ch6_port") {
    const sx = entrySide === "deck" ? 790 : 152;
    players[0].x = sx; players[0].y = 120; players[0].dir = entrySide === "deck" ? -1 : 1;
    players[1].x = Math.max(60, sx - 20); players[1].y = 120; players[1].dir = players[0].dir;
    ch6Snowballs.length = 0;
    cam.x = Math.max(0, Math.min(ch6PortScene.worldWidth - VIEW_W, players[activeIdx].x - VIEW_W / 2));
    document.getElementById("pauseSubtitle").textContent = "Замёрзший порт «Тихая бухта»";
  } else if (sceneName === "ch6_deck") {
    const sx = entrySide === "cabin" ? 382 : 126;
    players[0].x = sx; players[0].y = 118; players[0].dir = entrySide === "cabin" ? -1 : 1;
    players[1].x = Math.max(36, sx - 20); players[1].y = 118; players[1].dir = players[0].dir;
    cam.x = Math.max(0, Math.min(ch6DeckScene.worldWidth - VIEW_W, players[activeIdx].x - VIEW_W / 2));
    document.getElementById("pauseSubtitle").textContent = "Палуба «Полярной звёздочки»";
  } else if (sceneName === "ch6_cabin") {
    players[0].x = 40; players[0].y = 122; players[0].dir = 1;
    players[1].x = 58; players[1].y = 122; players[1].dir = 1;
    cam.x = 0;
    document.getElementById("pauseSubtitle").textContent = "Каюта капитана «Полярной звёздочки»";
  } else if (sceneName === "ch7_theater") {
    closePhotobooth();
    const sx = entrySide === "balloon" ? 1468 : 152;
    players[0].x = sx; players[0].y = 120; players[0].dir = entrySide === "balloon" ? -1 : 1;
    players[1].x = Math.max(60, sx - 20); players[1].y = 120; players[1].dir = players[0].dir;
    ch7Snowballs.length = 0;
    cam.x = Math.max(0, Math.min(ch7TheaterScene.worldWidth - VIEW_W, players[activeIdx].x - VIEW_W / 2));
    document.getElementById("pauseSubtitle").textContent = "Лесной театр под открытым небом";
  } else if (sceneName === "ch7_balloon") {
    closePhotobooth();
    players[0].x = 118; players[0].y = 108; players[0].dir = 1;
    players[1].x = 138; players[1].y = 108; players[1].dir = -1;
    cam.x = 0;
    ch7BalloonScene.startAscent();
    document.getElementById("pauseSubtitle").textContent = "Полёт на воздушном шаре над зимним лесом";
  } else if (sceneName === "ch8_station") {
    closePhotobooth(); closeWishModal();
    const spawnMap = { hall: 396, square: 648, feast: 648, overlook: 804, platform934: 206 };
    const sx = spawnMap[entrySide] || 152;
    players[0].x = sx; players[0].y = 120; players[0].dir = entrySide === "overlook" ? -1 : 1;
    players[1].x = sx - 20; players[1].y = 120; players[1].dir = players[0].dir;
    ch8Snowballs.length = 0;
    ch8StationScene.resetActivities(players);
    cam.x = Math.max(0, Math.min(ch8StationScene.worldWidth - VIEW_W, players[activeIdx].x - VIEW_W / 2));
    document.getElementById("pauseSubtitle").textContent = "Конечная — Станция 00:00";
  } else if (sceneName === "ch8_square") {
    closePhotobooth(); closeWishModal();
    players[0].x = 400; players[0].y = 444; players[0].dir = 1;
    players[1].x = 422; players[1].y = 444; players[1].dir = -1;
    ch8SquareScene.resetActivities();
    cam.x = Math.max(0, Math.min(ch8SquareScene.worldWidth - VIEW_W, players[activeIdx].x - VIEW_W / 2));
    cam.y = Math.max(0, Math.min(ch8SquareScene.worldHeight - VIEW_H, players[activeIdx].y - VIEW_H * 0.6));
    document.getElementById("pauseSubtitle").textContent = "Главная праздничная площадь 00:00";
  } else if (sceneName === "ch8_hall") {
    closePhotobooth(); closeWishModal();
    players[0].x = 68; players[0].y = 120; players[0].dir = 1;
    players[1].x = 48; players[1].y = 120; players[1].dir = 1;
    cam.x = 0;
    document.getElementById("pauseSubtitle").textContent = "Зал воспоминаний и кино Люмена";
  } else if (sceneName === "ch8_feast") {
    closePhotobooth(); closeWishModal();
    players[0].x = 66; players[0].y = 120; players[0].dir = 1;
    players[1].x = 46; players[1].y = 120; players[1].dir = 1;
    cam.x = 0;
    document.getElementById("pauseSubtitle").textContent = "Праздничный павильон и стол";
  } else if (sceneName === "ch8_overlook") {
    closePhotobooth(); closeWishModal();
    players[0].x = 64; players[0].y = 120; players[0].dir = 1;
    players[1].x = 44; players[1].y = 120; players[1].dir = 1;
    ch8OverlookScene.resetActivities();
    cam.x = 0;
    document.getElementById("pauseSubtitle").textContent = "Смотровая башня и терраса";
  } else if (sceneName === "ch4_post_yard") {
    const sx = entrySide === "office" ? 616 : 152;
    players[0].x = sx; players[0].y = 124; players[0].dir = entrySide === "office" ? -1 : 1;
    players[1].x = Math.max(24, sx - 20); players[1].y = 124; players[1].dir = players[0].dir;
    ch4Snowballs.length = 0;
    cam.x = Math.max(0, Math.min(ch4PostYardScene.worldWidth - VIEW_W, players[activeIdx].x - VIEW_W / 2));
  } else if (sceneName === "ch4_post_office") {
    players[0].x = 42; players[0].y = 123; players[0].dir = 1;
    players[1].x = 62; players[1].y = 123; players[1].dir = 1;
    cam.x = 0;
  } else if (sceneName === "ch3_cliff") {
    players[0].x = 84; players[0].y = 117; players[0].dir = 1;
    players[1].x = 102; players[1].y = 118; players[1].dir = 1;
    ch3Snowballs.length = 0;
    cam.x = 0;
    document.getElementById("pauseSubtitle").textContent = "Снежный утёс • Старый подъёмник";
  } else if (sceneName === "ch3_lighthouse") {
    players[0].x = 46; players[0].y = 123; players[0].dir = 1;
    players[1].x = 30; players[1].y = 124; players[1].dir = 1;
    cam.x = 0;
    document.getElementById("pauseSubtitle").textContent = "Внутри Снежного маяка";
  } else if (sceneName === "ch8_platform934") {
    ch8Snowballs.length = 0;
    closePhotobooth(); closeWishModal();
    players[0].x = 116; players[0].y = 226; players[0].dir = 1;
    players[1].x = 96;  players[1].y = 226; players[1].dir = 1;
    ch8Platform934Scene.resetActivities(players);
    cam.x = Math.max(0, Math.min(ch8Platform934Scene.worldWidth - VIEW_W, players[activeIdx].x - VIEW_W / 2));
    cam.y = Math.max(0, Math.min(ch8Platform934Scene.worldHeight - VIEW_H, players[activeIdx].y - VIEW_H * 0.56));
    document.getElementById("pauseSubtitle").textContent = "Тайная платформа 9¾ и станция Хогсмид";
  } else {
    const fromLeft = entrySide === "left";
    players[0].x = fromLeft ? 44 : 192; players[0].y = 126; players[0].dir = 1;
    players[1].x = fromLeft ? 70 : 224; players[1].y = 126; players[1].dir = fromLeft ? 1 : -1;
    cam.x = Math.max(0, Math.min(diningScene.worldWidth - VIEW_W, players[activeIdx].x - VIEW_W / 2));
    document.getElementById("pauseSubtitle").textContent = "Вагон-ресторан «У коричного рога»";
  }
  const meSw = players[activeIdx];
  if (meSw) {
    coop.send({ type: "scene", scene: sceneName, x: Math.round(meSw.x), y: Math.round(meSw.y), dir: meSw.dir });
  } else {
    coop.send({ type: "scene", scene: sceneName });
  }
}

function transitionToCar(sceneName, entrySide, toastMsg) {
  audio.chime(523.25, 0.14);
  cutscene.start([
    {
      type: "fadeToScene",
      scene: sceneName,
      dur: 0.7,
      entrySide,
    }
  ], () => {
    if (toastMsg) hud.showToast(toastMsg);
  });
}

function applyLoadedSave(data) {
  if (!data || !Array.isArray(data.players)) return;
  cutscene.stop();
  soloMode = Boolean(data.soloMode);
  currentRoomCode = data.roomCode || "SNOW-26";
  currentSceneName = ["prologue", "dining_car", "passenger_car", "tail_deck", "ch1_lane", "ch1_bakery", "ch1_toyshop", "ch2_fair", "ch3_pass", "ch3_lighthouse", "ch3_cliff", "ch4_post_yard", "ch4_post_office", "ch5_springs", "ch6_port", "ch6_deck", "ch6_cabin", "ch7_theater", "ch7_balloon", "ch8_station", "ch8_square", "ch8_hall", "ch8_feast", "ch8_overlook", "ch8_platform934"].includes(data.scene) ? data.scene : "dining_car";
  if (data.quest && typeof data.quest === "object") Object.assign(quest, data.quest);
  if (currentSceneName === "prologue") prologueScene.reset(true);
  data.players.forEach((sp, i) => {
    if (!players[i]) return;
    players[i].x = sp.x ?? players[i].x;
    players[i].y = sp.y ?? players[i].y;
    players[i].dir = sp.dir === -1 ? -1 : 1;
    players[i].hat = sp.hat || "none";
    players[i].scarf = sp.scarf || players[i].scarf;
    players[i].coat = sp.coat || players[i].coat;
    players[i].drink = sp.drink || null;
    players[i].sipsLeft = Number(sp.sipsLeft) || 0;
    players[i].sipT = 0;
    players[i].hidden = false;
  });
  enterGameUI(soloMode);
  cam.x = Math.max(0, Math.min(getActiveScene().worldWidth - VIEW_W, players[activeIdx].x - VIEW_W / 2));
}

function enterGameUI(isSolo) {
  soloMode = isSolo;
  screenState = "game";
  paused = false;
  document.getElementById("menuOverlay").classList.add("hidden");
  document.getElementById("pauseOverlay").classList.add("hidden");
  document.getElementById("cornerHud").classList.add("visible");
  document.getElementById("btnPauseSwitch").style.display = soloMode ? "none" : "block";
  document.getElementById("btnPauseSwitch").textContent = "Переключить героя: " + players[activeIdx].name;
  document.getElementById("pauseSubtitle").textContent =
    ({ prologue: "Пролог • Заснеженная платформа", dining_car: "Вагон-ресторан «У коричного рога»", passenger_car: "Пассажирский вагон • Ёлочка", tail_deck: "Открытая площадка в хвосте поезда", ch1_lane: "Глава 1 • Пряничный переулок", ch1_bakery: "Глава 1 • Пряничная пекарня", ch1_toyshop: "Глава 1 • Магазин игрушек" })[currentSceneName] || "Снежный экспресс";
}

function startNewJourney(isSolo) {
  enterGameUI(isSolo);
  audio.chime(523.25, 0.16);
  switchScene("prologue", true);
}

function setPaused(val) {
  if (screenState !== "game") return;
  paused = val;
  document.getElementById("pauseOverlay").classList.toggle("hidden", !paused);
  const copyBtn = document.getElementById("btnPauseCopyCode");
  if (copyBtn && paused) copyBtn.textContent = "📋 Код главы: " + getCurrentChapterCode();
  if (paused) {
    hud.toggleHelp(false);
    hud.toggleWardrobe(false);
    saveManager.fetchSavesList();
  }
  audio.chime(paused ? 440 : 587.33, 0.1);
}

function returnToMenu() {
  cutscene.stop();
  paused = false;
  screenState = "menu";
  audio.setBgmTrack("menu");
  hud.closeDialogue();
  hud.toggleHelp(false);
  hud.toggleWardrobe(false);
  document.getElementById("pauseOverlay").classList.add("hidden");
  document.getElementById("cornerHud").classList.remove("visible");
  document.getElementById("coopWaitBox").classList.remove("open");
  document.getElementById("menuModeBtns").style.display = "none";
  document.getElementById("menuMainBtns").style.display = "flex";
  document.getElementById("menuOverlay").classList.remove("hidden");
  saveManager.fetchSavesList();
}

function toggleDebug() {
  debugMode = !debugMode;
  document.getElementById("debugBox").classList.toggle("open", debugMode);
  audio.chime(debugMode ? 880 : 440, 0.08);
}

// ===== CHAPTER CONTINUATION CODES (instead of file saves — works everywhere incl. Render.com!) =====
const CHAPTER_CODES = [
  { code: "CH0-START",   ch: 0, scene: "prologue",        label: "Пролог — Заснеженная платформа",            aliases: ["CH0", "0", "ПРОЛОГ"] },
  { code: "CH1-BAKERY",  ch: 1, scene: "ch1_lane",        label: "Глава 1 — Пряничный переулок",              aliases: ["CH1", "1", "ГЛАВА1"] },
  { code: "CH2-FAIR",    ch: 2, scene: "ch2_fair",        label: "Глава 2 — Ночная ярмарка",                  aliases: ["CH2", "2", "ГЛАВА2"] },
  { code: "CH3-LIGHT",   ch: 3, scene: "ch3_pass",        label: "Глава 3 — Снежный маяк на перевале",        aliases: ["CH3", "3", "ГЛАВА3"] },
  { code: "CH4-POST",    ch: 4, scene: "ch4_post_yard",   label: "Глава 4 — Почтовое отделение «Снежинка»",   aliases: ["CH4", "4", "ГЛАВА4"] },
  { code: "CH5-ONSEN",   ch: 5, scene: "ch5_springs",     label: "Глава 5 — Горячие источники",               aliases: ["CH5", "5", "ГЛАВА5"] },
  { code: "CH6-PORT",    ch: 6, scene: "ch6_port",        label: "Глава 6 — Замёрзший порт «Тихая бухта»",    aliases: ["CH6", "6", "ГЛАВА6"] },
  { code: "CH7-THEATER", ch: 7, scene: "ch7_theater",     label: "Глава 7 — Лесной театр под открытым небом", aliases: ["CH7", "7", "ГЛАВА7"] },
  { code: "CH8-0000",    ch: 8, scene: "ch8_station",     label: "Глава 8 — Конечная «Станция 00:00»",        aliases: ["CH8", "8", "ГЛАВА8", "0000"] },
  { code: "CH8-934",     ch: 9, scene: "ch8_platform934", label: "Секретная Платформа 9¾",                    aliases: ["934", "9¾", "ХОГВАРТС"] },
];

function getCurrentChapterCode() {
  if (currentSceneName === "prologue") return "CH0-START";
  if (currentSceneName === "ch1_lane" || currentSceneName === "ch1_bakery" || currentSceneName === "ch1_toyshop") return "CH1-BAKERY";
  if (currentSceneName === "ch2_fair") return "CH2-FAIR";
  if (currentSceneName === "ch3_pass" || currentSceneName === "ch3_lighthouse") return "CH3-LIGHT";
  if (currentSceneName === "ch4_post_yard" || currentSceneName === "ch4_post_office") return "CH4-POST";
  if (currentSceneName === "ch5_springs") return "CH5-ONSEN";
  if (currentSceneName === "ch6_port" || currentSceneName === "ch6_deck" || currentSceneName === "ch6_cabin") return "CH6-PORT";
  if (currentSceneName === "ch7_theater" || currentSceneName === "ch7_balloon") return "CH7-THEATER";
  if (currentSceneName === "ch8_platform934") return "CH8-934";
  if (currentSceneName.startsWith("ch8_")) return "CH8-0000";
  if (quest.ch7Completed) return "CH8-0000";
  if (quest.ch6Completed) return "CH7-THEATER";
  if (quest.ch5Completed) return "CH6-PORT";
  if (quest.ch4Completed) return "CH5-ONSEN";
  if (quest.ch3Completed) return "CH4-POST";
  if (quest.ch2Completed) return "CH3-LIGHT";
  if (quest.ch1Completed) return "CH2-FAIR";
  return "CH1-BAKERY";
}

function findChapterEntry(raw) {
  const cyrMap = { "А":"A","В":"B","С":"C","Е":"E","Н":"H","К":"K","М":"M","О":"O","Р":"P","Т":"T","Х":"X" };
  const cleaned = String(raw || "").trim().toUpperCase().replace(/[\u2013\u2014]/g, "-").replace(/\s+/g, "");
  if (!cleaned) return null;
  const latinized = cleaned.replace(/[АВСЕНКМОРТХ]/g, (ch) => cyrMap[ch] || ch);
  return CHAPTER_CODES.find((c) => c.code === cleaned || c.code === latinized || c.aliases.includes(cleaned) || c.aliases.includes(latinized)) || null;
}

function copyTextToClipboard(text) {
  if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).catch(() => {
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (_) {}
      document.body.removeChild(ta);
    });
  }
  const ta = document.createElement("textarea");
  ta.value = text; document.body.appendChild(ta); ta.select();
  try { document.execCommand("copy"); } catch (_) {}
  document.body.removeChild(ta);
  return Promise.resolve();
}

function applyChapterCode(rawCode, fromRemote = false) {
  const entry = findChapterEntry(rawCode);
  if (!entry) return false;
  cutscene.stop(); hud.closeDialogue(); closePhotobooth();
  spyglassViewOpen = false; deckSpyglassViewOpen = false;
  quest.ch1Completed = entry.ch >= 2;
  quest.ch2Completed = entry.ch >= 3;
  quest.ch2PenguinHatUnlocked = entry.ch >= 3;
  quest.ch3Completed = entry.ch >= 4;
  quest.ch4Completed = entry.ch >= 5;
  quest.ch4PostalHatUnlocked = entry.ch >= 5;
  quest.ch5Completed = entry.ch >= 6;
  quest.ch6Completed = entry.ch >= 7;
  quest.ch7Completed = entry.ch >= 8;
  const orns = [];
  if (entry.ch >= 2) orns.push("Пряничная звёздочка");
  if (entry.ch >= 3) orns.push("Снежный шар-карусель");
  if (entry.ch >= 4) orns.push("Маячок-фонарик");
  if (entry.ch >= 5) orns.push("Сургучная звёздочка");
  if (entry.ch >= 6) orns.push("Мандаринка Юдзу");
  if (entry.ch >= 7) orns.push("Полярный фонарик");
  if (entry.ch >= 8) orns.push("Воздушный шарик");
  quest.ornaments = orns;
  if (entry.ch === 0) {
    startNewJourney(soloMode);
  } else {
    enterGameUI(soloMode);
    switchScene(entry.scene, false);
  }
  hud.renderWardrobeUI();
  if (!fromRemote && !soloMode) {
    syncQuest();
    coop.send({ type: "chapter_code", code: entry.code });
  }
  hud.showToast("Перешли к главе: " + entry.label + " ✨");
  return true;
}

// Main Menu bindings
document.getElementById("btnStartJourney").addEventListener("click", () => {
  document.getElementById("menuMainBtns").style.display = "none";
  document.getElementById("menuModeBtns").style.display = "flex";
  audio.chime(523.25, 0.12);
});
document.getElementById("btnBackToTitle").addEventListener("click", () => {
  document.getElementById("menuModeBtns").style.display = "none";
  document.getElementById("menuMainBtns").style.display = "flex";
});
document.getElementById("btnPlaySolo").addEventListener("click", () => {
  const inp = document.getElementById("soloChapterCodeInput");
  const raw = inp ? inp.value.trim() : "";
  if (raw) {
    soloMode = true;
    if (!applyChapterCode(raw, false)) {
      audio.chime(260, 0.14);
      hud.showToast("Неизвестный код главы! Пример: CH1-BAKERY, CH3-LIGHT, CH8-0000");
      return;
    }
    return;
  }
  startNewJourney(true);
});
let roomsPollTimer = null;
async function refreshRoomsList() {
  const listEl = document.getElementById("roomsList");
  if (!listEl) return;
  const rooms = await coop.fetchRooms();
  listEl.innerHTML = "";
  if (!rooms.length) {
    const em = document.createElement("div");
    em.className = "room-row";
    em.style.justifyContent = "center";
    em.style.color = "#b8a397";
    em.textContent = (location.protocol === "http:" || location.protocol === "https:")
      ? "Открытых комнат пока нет — создай свою!"
      : "Запусти node server.js, чтобы видеть сетевые комнаты";
    listEl.appendChild(em);
    return;
  }
  for (const r of rooms) {
    const row = document.createElement("div");
    row.className = "room-row";
    const info = document.createElement("span");
    info.innerHTML = `<strong>${r.code}</strong> • ${r.count}/${r.max} игр.`;
    const btn = document.createElement("button");
    btn.className = "save-mini-btn";
    btn.type = "button";
    btn.textContent = r.count >= r.max ? "Полна" : "Войти";
    btn.disabled = r.count >= r.max;
    btn.addEventListener("click", () => joinOrCreateRoom(r.code));
    row.append(info, btn);
    listEl.appendChild(row);
  }
}

function joinOrCreateRoom(code) {
  const norm = String(code || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 12);
  if (!norm) { hud.showToast("Введи код комнаты!"); return; }
  currentRoomCode = norm;
  document.getElementById("roomCodePill").textContent = currentRoomCode;
  document.getElementById("coopActiveRoom").style.display = "block";
  coop.connect(currentRoomCode);
  audio.chime(659.25, 0.14);
}

document.getElementById("btnWaitCoop").addEventListener("click", () => {
  document.getElementById("menuModeBtns").style.display = "none";
  document.getElementById("coopWaitBox").classList.add("open");
  refreshRoomsList();
  clearInterval(roomsPollTimer);
  roomsPollTimer = setInterval(refreshRoomsList, 2500);
  audio.chime(523.25, 0.12);
});
document.getElementById("btnJoinByCode").addEventListener("click", () => {
  joinOrCreateRoom(document.getElementById("roomCodeInput").value);
});
document.getElementById("btnCreateRoom").addEventListener("click", () => {
  const code = "SNOW-" + (10 + Math.floor(Math.random() * 89));
  joinOrCreateRoom(code);
  setTimeout(refreshRoomsList, 400);
});
document.getElementById("btnCoopCancel").addEventListener("click", () => {
  clearInterval(roomsPollTimer);
  document.getElementById("coopWaitBox").classList.remove("open");
  document.getElementById("coopActiveRoom").style.display = "none";
  document.getElementById("menuModeBtns").style.display = "flex";
});
document.getElementById("btnCoopStartNow").addEventListener("click", () => {
  if (activeIdx !== 0 && coop.hasPartner()) {
    hud.showToast("Ждём, пока хост нажмёт «Войти в игру»!");
    return;
  }
  clearInterval(roomsPollTimer);
  const inp = document.getElementById("coopChapterCodeInput");
  const raw = inp ? inp.value.trim() : "";
  soloMode = false;
  if (raw) {
    const entry = findChapterEntry(raw);
    if (!entry) {
      audio.chime(260, 0.14);
      hud.showToast("Неизвестный код главы! Пример: CH1-BAKERY, CH3-LIGHT, CH8-0000");
      return;
    }
    coop.send({ type: "coop_start", code: entry.code, scene: entry.scene });
    applyChapterCode(entry.code, true);
    syncQuest();
    coop.send({ type: "scene_change", scene: entry.scene, x: Math.round(players[activeIdx].x), y: Math.round(players[activeIdx].y) });
    return;
  }
  coop.send({ type: "coop_start", code: "" });
  startNewJourney(false);
});
document.getElementById("btnMenuAudio").addEventListener("click", () => audio.toggle());

// Pause & Saves bindings
document.getElementById("btnCornerPause").addEventListener("click", () => setPaused(!paused));
document.getElementById("btnCornerHelp").addEventListener("click", () => hud.toggleHelp());
document.getElementById("btnPauseResume").addEventListener("click", () => setPaused(false));
document.getElementById("btnPauseCopyCode").addEventListener("click", () => {
  const code = getCurrentChapterCode();
  copyTextToClipboard(code);
  audio.chime(783.99, 0.16);
  hud.showToast("Код «" + code + "» скопирован! Введите его в кооперативе, чтобы продолжить ✨");
});
document.getElementById("btnCreateNewSave").addEventListener("click", async () => {
  const inp = document.getElementById("saveNameInput");
  await saveManager.saveToFile(inp.value, null);
  inp.value = "";
  audio.chime(659.25, 0.2);
  hud.renderSavesList();
});
document.getElementById("btnSavesClose").addEventListener("click", () => hud.closeSavesModal(true, screenState));
document.getElementById("btnPauseWardrobe").addEventListener("click", () => { setPaused(false); hud.toggleWardrobe(true); });
document.getElementById("btnPauseSwitch").addEventListener("click", () => {
  activeIdx = 1 - activeIdx;
  document.getElementById("btnPauseSwitch").textContent = "Переключить героя: " + players[activeIdx].name;
  audio.chime(523.25, 0.12);
});
document.getElementById("btnPauseHelp").addEventListener("click", () => { setPaused(false); hud.toggleHelp(true); });
document.getElementById("btnPauseAudio").addEventListener("click", () => audio.toggle());
document.getElementById("btnPauseExit").addEventListener("click", returnToMenu);

// Debug bindings (key G)
document.getElementById("dbgPrologue").addEventListener("click", () => {
  enterGameUI(soloMode);
  switchScene("prologue", true);
});
document.getElementById("dbgDining").addEventListener("click", () => {
  cutscene.stop(); enterGameUI(soloMode); switchScene("dining_car", false);
});
document.getElementById("dbgPassenger").addEventListener("click", () => {
  cutscene.stop(); enterGameUI(soloMode); switchScene("passenger_car", false, "right");
});
document.getElementById("dbgTail").addEventListener("click", () => {
  cutscene.stop(); enterGameUI(soloMode); switchScene("tail_deck", false);
});
document.getElementById("dbgSanta").addEventListener("click", () => {
  cutscene.stop(); enterGameUI(soloMode);
  if (currentSceneName !== "tail_deck") switchScene("tail_deck", false);
  if (tailScene.triggerSantaFlyby(true)) hud.showToast("[DEBUG] Санта вылетел!");
  else hud.showToast("[DEBUG] Санта уже в небе!");
});
document.getElementById("dbgCh1Lane").addEventListener("click", () => {
  cutscene.stop(); enterGameUI(soloMode); switchScene("ch1_lane", false, "train");
});
document.getElementById("dbgCh1Bakery").addEventListener("click", () => {
  cutscene.stop(); enterGameUI(soloMode); switchScene("ch1_bakery", false);
});
document.getElementById("dbgCh1Toy").addEventListener("click", () => {
  cutscene.stop(); enterGameUI(soloMode); switchScene("ch1_toyshop", false);
});
document.getElementById("dbgSmash").addEventListener("click", () => {
  cutscene.stop(); enterGameUI(soloMode); switchScene("ch1_lane", false, "train");
  runTrainSmashCutscene();
});
document.getElementById("dbgMarsh").addEventListener("click", () => {
  cutscene.stop(); enterGameUI(soloMode); switchScene("ch1_bakery", false);
  marshmallowGame.start(soloMode, activeIdx);
});
document.getElementById("dbgPostCh1").addEventListener("click", () => {
  cutscene.stop();
  quest.carrotCat = true;
  quest.carrotShop = true;
  quest.snowmenDone = true;
  quest.ch1Completed = true;
  if (!quest.ornaments.length) quest.ornaments.push("Пряничная звёздочка (Пассажир 1)");
  syncQuest();
  enterGameUI(soloMode);
  switchScene("passenger_car", false, "right");
  hud.showToast("[DEBUG] Поезд после Главы 1: Имбирь, Булочка и Ёжик уже в вагоне!");
});
document.getElementById("dbgCh2Fair").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true;
  switchScene("ch2_fair", false);
});
document.getElementById("dbgShooting").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); enterGameUI(soloMode);
  switchScene("ch2_fair", false);
  shootingGame.start(soloMode);
});
document.getElementById("dbgOwl").addEventListener("click", () => {
  if (currentSceneName !== "ch2_fair") { enterGameUI(soloMode); switchScene("ch2_fair", false); }
  ch2FairScene.triggerOwl();
  hud.showToast("Полярная сова вылетела в ночное небо!");
});
document.getElementById("dbgCh2Finale").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true;
  quest.ch2TalkedAglaya = true;
  quest.ch2TalkedChirik = true;
  quest.ch2PlyukhFreed = true;
  quest.ch2Sheet1 = true; quest.ch2Sheet2 = true; quest.ch2Sheet3 = true;
  quest.ch2Completed = false;
  syncQuest();
  switchScene("ch2_fair", false);
  players[0].x = 974; players[0].y = 124; players[0].dir = 1;
  players[1].x = 954; players[1].y = 125; players[1].dir = 1;
  runCarouselFinaleCutscene();
});
document.getElementById("dbgPostCh2").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true;
  if (!quest.ornaments.includes("Пряничная звёздочка")) quest.ornaments.push("Пряничная звёздочка");
  if (!quest.ornaments.includes("Стеклянный снеговичок")) quest.ornaments.push("Стеклянный снеговичок");
  quest.ch2PlyukhFreed = true;
  quest.ch2Sheet1 = true; quest.ch2Sheet2 = true; quest.ch2Sheet3 = true;
  quest.ch2Completed = true;
  if (!quest.ornaments.includes("Ледяной колокольчик")) quest.ornaments.push("Ледяной колокольчик");
  syncQuest();
  switchScene("passenger_car", false, "right");
  hud.showToast("Поезд после «Ночной ярмарки»: Плюх у ёлки, Аглая в ресторане!");
});
document.getElementById("dbgCh3Pass").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true;
  switchScene("ch3_pass", false);
});
document.getElementById("dbgCh3Cliff").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true;
  switchScene("ch3_cliff", false);
  hud.showToast("DEBUG: Снежный утёс и Дверь Бу 🚪🌸");
});
document.getElementById("dbgCh3Light").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true;
  switchScene("ch3_lighthouse", false);
});
document.getElementById("dbgCh3Dome").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3TalkedPotap = true;
  switchScene("ch3_lighthouse", false);
  lighthouseGame.start(soloMode, players);
});
document.getElementById("dbgPostCh3").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true;
  quest.ch3TalkedPotap = true; quest.ch3LighthouseLit = true; quest.ch3Completed = true;
  ["Пряничная звёздочка", "Стеклянный снеговичок", "Ледяной колокольчик", "Мини-маячок"].forEach((o) => {
    if (!quest.ornaments.includes(o)) quest.ornaments.push(o);
  });
  syncQuest();
  switchScene("tail_deck", false);
  hud.showToast("Поезд после Маяка: Потап в хвосте, мини-маячок на ёлке!");
});

document.getElementById("dbgCh4Yard").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); postGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3Completed = true;
  switchScene("ch4_post_yard", false);
});
document.getElementById("dbgCh4Office").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); postGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3Completed = true;
  switchScene("ch4_post_office", false);
});
document.getElementById("dbgCh4Sort").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); postGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3Completed = true;
  quest.ch4TalkedNyusha = true; quest.ch4Letter1 = true; quest.ch4Letter2 = true; quest.ch4Letter3 = true;
  switchScene("ch4_post_office", false);
  postGame.start(soloMode);
});
document.getElementById("dbgPostCh4").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); postGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3Completed = true;
  quest.ch4TalkedNyusha = true; quest.ch4Letter1 = true; quest.ch4Letter2 = true; quest.ch4Letter3 = true;
  quest.ch4Completed = true;
  if (!quest.ornaments.includes("Сургучная звёздочка")) quest.ornaments.push("Сургучная звёздочка");
  if (!quest.playerLetters || (!quest.playerLetters[0] && !quest.playerLetters[1])) {
    quest.playerLetters = [
      "С наступающим! Спасибо, что мы едем в этом волшебном поезде вместе ✨",
      "Это самый уютный зимний вечер в году! Пойдём пить горячее молоко с печеньем!"
    ];
  }
  switchScene("dining_car", false);
  hud.showToast("Поезд после Главы 4: почтовый ящик между столами, молоко и печенье у Шурика, Нюша и Бульк в соседнем вагоне!");
});


document.getElementById("dbgCh5Springs").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); postGame.stop(); curlingGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3Completed = true; quest.ch4Completed = true;
  switchScene("ch5_springs", false);
});
document.getElementById("dbgCh5Curl").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); postGame.stop(); curlingGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3Completed = true; quest.ch4Completed = true;
  quest.ch5TalkedParych = true; quest.ch5Mandarin1 = true; quest.ch5Mandarin2 = true; quest.ch5Mandarin3 = true;
  switchScene("ch5_springs", false);
  curlingGame.start(soloMode);
});
document.getElementById("dbgCh7Theater").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); postGame.stop(); curlingGame.stop(); fishingGame.stop(); bubblesGame.stop(); orchestraGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3Completed = true; quest.ch4Completed = true; quest.ch5Completed = true; quest.ch6Completed = true;
  switchScene("ch7_theater", false);
});
document.getElementById("dbgCh7Orch").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); postGame.stop(); curlingGame.stop(); fishingGame.stop(); bubblesGame.stop(); orchestraGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3Completed = true; quest.ch4Completed = true; quest.ch5Completed = true; quest.ch6Completed = true;
  quest.ch7TalkedArkady = true; quest.ch7FilmFound = true; quest.ch7ActorAwake = true; quest.ch7CurtainOpen = true; quest.ch7RampLit = true; quest.ch7BellsCount = 3;
  switchScene("ch7_theater", false);
  orchestraGame.start(soloMode);
});
document.getElementById("dbgCh7Balloon").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); postGame.stop(); curlingGame.stop(); fishingGame.stop(); bubblesGame.stop(); orchestraGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3Completed = true; quest.ch4Completed = true; quest.ch5Completed = true; quest.ch6Completed = true;
  switchScene("ch7_balloon", false);
});
document.getElementById("dbgCh8Arrival").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); postGame.stop(); curlingGame.stop(); fishingGame.stop(); bubblesGame.stop(); orchestraGame.stop(); fireworksGame.stop(); ch8EpilogueScene.skip && ch8EpilogueScene.isActive() && ch8EpilogueScene.skip(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3Completed = true; quest.ch4Completed = true; quest.ch5Completed = true; quest.ch6Completed = true; quest.ch7Completed = true;
  switchScene("ch8_station", false);
  audio.setBgmTrack("ch8_arrival");
  ch8ArrivalScene.start();
});
document.getElementById("dbgCh8Station").addEventListener("click", () => {
  if (ch8ArrivalScene.isActive()) ch8ArrivalScene.skip();
  if (ch8EpilogueScene.isActive()) ch8EpilogueScene.stop();
  if (fireworksGame.isActive()) fireworksGame.stop();
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); postGame.stop(); curlingGame.stop(); fishingGame.stop(); bubblesGame.stop(); orchestraGame.stop(); fireworksGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3Completed = true; quest.ch4Completed = true; quest.ch5Completed = true; quest.ch6Completed = true; quest.ch7Completed = true;
  switchScene("ch8_station", false);
});
document.getElementById("dbgCh8Fireworks").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); postGame.stop(); curlingGame.stop(); fishingGame.stop(); bubblesGame.stop(); orchestraGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3Completed = true; quest.ch4Completed = true; quest.ch5Completed = true; quest.ch6Completed = true; quest.ch7Completed = true;
  quest.ch8ClockWound = true; quest.ch8TreeLit = true;
  switchScene("ch8_station", false);
  audio.setBgmTrack("fireworks"); fireworksGame.start();
});
document.getElementById("dbgCh8Epilogue").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); postGame.stop(); curlingGame.stop(); fishingGame.stop(); bubblesGame.stop(); orchestraGame.stop(); fireworksGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3Completed = true; quest.ch4Completed = true; quest.ch5Completed = true; quest.ch6Completed = true; quest.ch7Completed = true; quest.ch8Completed = true;
  switchScene("ch8_station", false);
  audio.setBgmTrack("ch8_epilogue");
  ch8EpilogueScene.start();
});
document.getElementById("dbgPostCh7").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); postGame.stop(); curlingGame.stop(); fishingGame.stop(); bubblesGame.stop(); orchestraGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3Completed = true; quest.ch4Completed = true; quest.ch5Completed = true; quest.ch6Completed = true;
  quest.ch7TalkedArkady = true; quest.ch7FilmFound = true; quest.ch7ActorAwake = true; quest.ch7CurtainOpen = true; quest.ch7RampLit = true; quest.ch7BellsCount = 3; quest.ch7Completed = true;
  switchScene("passenger_car", false, "left");
});
document.getElementById("dbgCh6Port").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); postGame.stop(); curlingGame.stop(); fishingGame.stop(); bubblesGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3Completed = true; quest.ch4Completed = true; quest.ch5Completed = true;
  switchScene("ch6_port", false);
});
document.getElementById("dbgCh6Fishing").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); postGame.stop(); curlingGame.stop(); fishingGame.stop(); bubblesGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3Completed = true; quest.ch4Completed = true; quest.ch5Completed = true; quest.ch6TalkedBarnabas = true;
  switchScene("ch6_port", false);
  fishingGame.start(soloMode);
});
document.getElementById("dbgCh6Bubbles").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); postGame.stop(); curlingGame.stop(); fishingGame.stop(); bubblesGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3Completed = true; quest.ch4Completed = true; quest.ch5Completed = true; quest.ch6TalkedBarnabas = true;
  switchScene("ch6_port", false);
  bubblesGame.start(soloMode);
});
document.getElementById("dbgPostCh6").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); postGame.stop(); curlingGame.stop(); fishingGame.stop(); bubblesGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3Completed = true; quest.ch4Completed = true; quest.ch5Completed = true;
  quest.ch6TalkedBarnabas = true; quest.ch6LanternCrabs = true; quest.ch6LanternIce = true; quest.ch6LanternCabin = true; quest.ch6ShipLit = true; quest.ch6LogbookFound = true; quest.ch6Completed = true;
  switchScene("tail_deck", false, "ch6");
});
document.getElementById("dbgPostCh5").addEventListener("click", () => {
  cutscene.stop(); marshmallowGame.stop(); shootingGame.stop(); lighthouseGame.stop(); postGame.stop(); curlingGame.stop(); fishingGame.stop(); bubblesGame.stop(); enterGameUI(soloMode);
  quest.ch1Completed = true; quest.ch2Completed = true; quest.ch3Completed = true; quest.ch4Completed = true;
  quest.ch5TalkedParych = true; quest.ch5Mandarin1 = true; quest.ch5Mandarin2 = true; quest.ch5Mandarin3 = true; quest.ch5Completed = true;
  if (!quest.ornaments.includes("Сургучная звёздочка")) quest.ornaments.push("Сургучная звёздочка");
  if (!quest.ornaments.includes("Мандариновый фонарик")) quest.ornaments.push("Мандариновый фонарик");
  switchScene("dining_car", false);
  hud.showToast("Поезд после Главы 5: Капибара Юдзу в халатике у Бориса, юдзу-чай и мандаринка у Шурика!");
});

document.getElementById("dbgBoris").addEventListener("click", () => {
  cutscene.stop(); enterGameUI(soloMode); switchScene("dining_car", false);
  players[activeIdx].x = 112; players[activeIdx].y = 128; players[activeIdx].dir = -1;
});
document.getElementById("dbgShurik").addEventListener("click", () => {
  cutscene.stop(); enterGameUI(soloMode); switchScene("dining_car", false);
  players[activeIdx].x = 318; players[activeIdx].y = 128; players[activeIdx].dir = 1;
});
// Pause menu volume slider
const _volSlider = document.getElementById("pauseVolumeSlider");
const _volLabel = document.getElementById("pauseVolLabel");
if (_volSlider) {
  _volSlider.addEventListener("input", () => {
    const pct = Number(_volSlider.value) || 0;
    if (audio.setMasterVolume) audio.setMasterVolume(pct / 100);
    if (_volLabel) _volLabel.textContent = `Громкость: ${pct}%`;
  });
}

// 11 Newly Added Debug Jump Buttons (covering EVERY previously missing scene, interior & cutscene!)
document.getElementById("dbgCh2Ferris").addEventListener("click", () => {
  cutscene.stop(); hud.closeDialogue(); closePhotobooth(); spyglassViewOpen = false; deckSpyglassViewOpen = false; enterGameUI(soloMode);
  quest.ch2Completed = true;
  switchScene("ch2_fair", false);
  players[0].x = 1235; players[1].x = 1265;
  cam.x = 1090;
  ch2FairScene.startFerrisRide();
  hud.showToast("DEBUG: Поездка на Колесе обозрения 🎡");
});
document.getElementById("dbgCh3Spyglass").addEventListener("click", () => {
  cutscene.stop(); hud.closeDialogue(); closePhotobooth(); spyglassViewOpen = false; deckSpyglassViewOpen = false; enterGameUI(soloMode);
  switchScene("ch3_lighthouse", false);
  spyglassViewOpen = true;
  hud.showToast("DEBUG: Подзорная труба маяка 🔭");
});
document.getElementById("dbgCh6Deck").addEventListener("click", () => {
  cutscene.stop(); hud.closeDialogue(); closePhotobooth(); spyglassViewOpen = false; deckSpyglassViewOpen = false; enterGameUI(soloMode);
  switchScene("ch6_deck", false);
  hud.showToast("DEBUG: Палуба «Полярной звёздочки» ⛵");
});
document.getElementById("dbgCh6Cabin").addEventListener("click", () => {
  cutscene.stop(); hud.closeDialogue(); closePhotobooth(); spyglassViewOpen = false; deckSpyglassViewOpen = false; enterGameUI(soloMode);
  switchScene("ch6_cabin", false);
  hud.showToast("DEBUG: Каюта капитана Барнабаса 🧭");
});
document.getElementById("dbgCh6Spyglass").addEventListener("click", () => {
  cutscene.stop(); hud.closeDialogue(); closePhotobooth(); spyglassViewOpen = false; deckSpyglassViewOpen = false; enterGameUI(soloMode);
  switchScene("ch6_deck", false);
  deckSpyglassViewOpen = true;
  hud.showToast("DEBUG: Подзорная труба на палубе 🔭");
});
document.getElementById("dbgPhotobooth").addEventListener("click", () => {
  cutscene.stop(); hud.closeDialogue(); closePhotobooth(); spyglassViewOpen = false; deckSpyglassViewOpen = false; enterGameUI(soloMode);
  openPhotobooth();
  hud.showToast("DEBUG: Фотобудка 📸");
});
document.getElementById("dbgCh7Space").addEventListener("click", () => {
  cutscene.stop(); hud.closeDialogue(); closePhotobooth(); spyglassViewOpen = false; deckSpyglassViewOpen = false; enterGameUI(soloMode);
  switchScene("ch7_balloon", false);
  if (ch7BalloonScene.setAltitudeForTest) ch7BalloonScene.setAltitudeForTest(2000);
  hud.showToast("DEBUG: Воздушный шар — Открытый космос (2000м) 🪐");
});
document.getElementById("dbgCh8Square").addEventListener("click", () => {
  cutscene.stop(); hud.closeDialogue(); closePhotobooth(); spyglassViewOpen = false; deckSpyglassViewOpen = false; enterGameUI(soloMode);
  quest.ch8TreeLit = true; quest.ch8ClockWound = true;
  switchScene("ch8_square", false);
  hud.showToast("DEBUG: Глава 8 — Праздничная площадь 00:00 🎄");
});
document.getElementById("dbgCh8Hall").addEventListener("click", () => {
  cutscene.stop(); hud.closeDialogue(); closePhotobooth(); spyglassViewOpen = false; deckSpyglassViewOpen = false; enterGameUI(soloMode);
  switchScene("ch8_hall", false);
  hud.showToast("DEBUG: Глава 8 — Зал воспоминаний и кино Люмена 🎬");
});
document.getElementById("dbgCh8Overlook").addEventListener("click", () => {
  cutscene.stop(); hud.closeDialogue(); closePhotobooth(); spyglassViewOpen = false; deckSpyglassViewOpen = false; enterGameUI(soloMode);
  switchScene("ch8_overlook", false);
  hud.showToast("DEBUG: Глава 8 — Смотровая площадка 🌌");
});
document.getElementById("dbgCh8Platform934").addEventListener("click", () => {
  cutscene.stop(); hud.closeDialogue(); closePhotobooth(); spyglassViewOpen = false; deckSpyglassViewOpen = false; enterGameUI(soloMode);
  switchScene("ch8_platform934", false);
  hud.showToast("DEBUG: Тайная Платформа 9¾ и зимний Хогвартс 🦉✨");
});
document.getElementById("dbgCh8HogwartsView").addEventListener("click", () => {
  cutscene.stop(); hud.closeDialogue(); closePhotobooth(); spyglassViewOpen = false; deckSpyglassViewOpen = false; enterGameUI(soloMode);
  switchScene("ch8_platform934", false);
  ch8Platform934Scene.toggleScope(true);
  hud.showToast("DEBUG: Вид на зимний Хогвартс за Чёрным озером 🏰✨");
});
document.getElementById("dbgCh8Scope").addEventListener("click", () => {
  cutscene.stop(); hud.closeDialogue(); closePhotobooth(); spyglassViewOpen = false; deckSpyglassViewOpen = false; enterGameUI(soloMode);
  switchScene("ch8_overlook", false);
  ch8OverlookScene.toggleScope(true);
  hud.showToast("DEBUG: Телескоп — Тайная долина сияющих оленей 🔭");
});

document.getElementById("dbgRefill").addEventListener("click", () => {
  players[activeIdx].drink = "Какао с корицей";
  players[activeIdx].sipsLeft = 3;
  hud.showToast("[DEBUG] Налито какао (3 глотка)");
});

// Actions

function syncPartnerVisibility() {
  if (soloMode) {
    players[0].hidden = Boolean(players[0]._cutsceneHidden);
    players[1].hidden = Boolean(players[1]._cutsceneHidden);
    return;
  }
  const otherIdx = 1 - activeIdx;
  players[activeIdx].hidden = Boolean(players[activeIdx]._cutsceneHidden);
  players[otherIdx].hidden = Boolean(players[otherIdx]._cutsceneHidden) || !coop.hasPartner() || (coop.getPartnerScene() !== currentSceneName);
}

function requirePartnerHere() {
  if (!soloMode && coop.hasPartner() && coop.getPartnerScene() !== currentSceneName) {
    hud.showToast("Позовите второго игрока в эту локацию, чтобы продолжить сюжет!");
    audio.chime(330, 0.16);
    return false;
  }
  return true;
}

function requirePartnerNearbyForMinigame() {
  if (soloMode || !coop.hasPartner() || debugMode) return true;
  if (coop.getPartnerScene() !== currentSceneName) {
    hud.showToast("Позовите второго игрока в эту локацию, чтобы начать мини-игру вдвоём!");
    audio.chime(330, 0.16);
    return false;
  }
  const dist = Math.hypot(players[0].x - players[1].x, players[0].y - players[1].y);
  if (dist > 95) {
    hud.showToast("Подойдите ближе друг к другу, чтобы начать мини-игру вдвоём!");
    audio.chime(330, 0.16);
    return false;
  }
  return true;
}

const COOP_MINIGAMES = {};
function registerCoopMinigame(id, gameObj, remoteLauncher) {
  if (!gameObj || typeof gameObj.start !== "function" || gameObj._coopWrapped) return;
  const rawStart = gameObj.start.bind(gameObj);
  gameObj._rawStart = rawStart;
  gameObj._coopWrapped = true;
  COOP_MINIGAMES[id] = { gameObj, rawStart, remoteLauncher };
  gameObj.start = (...args) => {
    if (!requirePartnerNearbyForMinigame()) return false;
    resetMgSyncState();
    if (!soloMode && coop.hasPartner()) {
      coop.send({ type: "mg_start", game: id });
    }
    return rawStart(...args);
  };
}

function launchCoopMinigame(id, fromRemote = false) {
  const entry = COOP_MINIGAMES[id];
  if (!entry) return false;
  if (!fromRemote && !requirePartnerNearbyForMinigame()) return false;
  resetMgSyncState();
  return entry.remoteLauncher(entry.rawStart);
}

registerCoopMinigame("marshmallows", marshmallowGame, (fn) => fn(false, activeIdx));
registerCoopMinigame("shooting",     shootingGame,    (fn) => fn(false));
registerCoopMinigame("lighthouse",   lighthouseGame,  (fn) => fn(false, players));
registerCoopMinigame("post",         postGame,        (fn) => fn(false));
registerCoopMinigame("curling",      curlingGame,     (fn) => fn(false));
registerCoopMinigame("fishing",      fishingGame,     (fn) => fn(false));
registerCoopMinigame("bubbles",      bubblesGame,     (fn) => fn(false));
registerCoopMinigame("orchestra",    orchestraGame,   (fn) => fn(false));
registerCoopMinigame("fireworks",    fireworksGame,   (fn) => { hud.closeDialogue(); audio.setBgmTrack("fireworks"); fn(); });

function syncQuest() {
  coop.send({ type: "quest_sync", quest });
}

function openImportantDialogue(speaker, text, choices, pos = "bottom") {
  if (!requirePartnerHere()) return;
  const labels = (choices || []).map((c) => c.label);
  coop.send({ type: "sync_dlg", payload: { kind: "open", speaker, text, labels, pos } });
  const wrapped = (choices || []).map((c, idx) => ({
    label: c.label,
    onPick: () => {
      coop.send({ type: "sync_dlg", payload: { kind: "pick", idx } });
      if (typeof c.onPick === "function") c.onPick();
      else {
        coop.send({ type: "sync_dlg", payload: { kind: "close" } });
        hud.closeDialogue();
      }
    }
  }));
  hud.openDynamicDialogue(speaker, text, wrapped, pos);
}

function closeImportantDialogue() {
  coop.send({ type: "sync_dlg", payload: { kind: "close" } });
  hud.closeDialogue();
}

function openOrnamentPicker(playerIndex, totalPicks) {
  const plName = players[playerIndex]?.name || ("Пассажир " + (playerIndex + 1));
  const choices = ORNAMENT_POOL.map((item) => ({
    label: "🎄 " + item,
    onPick: () => {
      quest.ornaments.push(`${item} (${plName})`);
      syncQuest();
      audio.chime(783.99, 0.22);
      hud.showToast(`${plName} выбрал(а): ${item}!`);
      if (playerIndex + 1 < totalPicks) {
        openOrnamentPicker(playerIndex + 1, totalPicks);
      } else {
        openImportantDialogue(
          "Ёжик-продавец",
          "Отличный выбор! Обязательно повесьте их на вашу вагонную ёлочку. И передайте привет снеговикам с их «коллекционной морковкой»!",
          [{ label: "Спасибо! До встречи!", onPick: closeImportantDialogue }]
        );
      }
    }
  }));
  openImportantDialogue(
    "Ёжик-продавец",
    `Выбирайте бесплатно любую ёлочную игрушку для ${plName}:`,
    choices
  );
}

function talkToToymaker() {
  if (quest.carrotShop) {
    hud.openDynamicDialogue(
      "Ёжик-продавец",
      "Всё ещё не верю, что мой детский кораблик нашёлся... Берегите свои новые ёлочные игрушки!",
      [
        {
          label: "А вы поедете с нами на Станцию 00:00?",
          onPick: () => hud.openDynamicDialogue(
            "Ёжик-продавец",
            "С таким-то корабликом и такими гостями? Конечно поеду! Закрою лавку, прихвачу пару шариков и сяду в пассажирский вагон!",
            [{ label: "Ура, ждём в поезде!", onPick: () => hud.closeDialogue() }]
          )
        },
        { label: "Обязательно!", onPick: () => hud.closeDialogue() }
      ]
    );
    return;
  }
  if (quest.hasBoat) {
    if (!requirePartnerHere()) return;
    openImportantDialogue(
      "Ёжик-продавец",
      "Погодите-ка... что это у вас в руках?! Блин... да это же ТОЧНО ТАКОЙ ЖЕ кораблик, который я потерял в детстве! Откуда он у вас?!",
      [{
        label: "Вытолкнули снежками из ручья у мостика! Поменяемся на «морковку»?",
        onPick: () => {
          quest.hasBoat = false;
          quest.carrotShop = true;
          syncQuest();
          audio.chime(659.25, 0.22);
          setTimeout(() => audio.chime(880, 0.28), 130);
          openImportantDialogue(
            "Ёжик-продавец",
            "Конечно! Забирайте эту морковку прямо с подушечки — и знаете что? Выбирайте каждый по одной настоящей ёлочной игрушке бесплатно, от всего сердца!",
            [{
              label: "Выбрать бесплатную ёлочную игрушку!",
              onPick: () => openOrnamentPicker(0, soloMode ? 1 : 2)
            }]
          );
        }
      }]
    );
    return;
  }
  quest.talkedToymaker = true;
  hud.openDynamicDialogue(
    "Ёжик-продавец",
    "Добро пожаловать в лавку ёлочных игрушек! Загляделись на наш главный экспонат на бархатной подушке? Редчайшая расписная игрушка «Морковка»!",
    [
      {
        label: "Но это же настоящая морковка...",
        onPick: () => hud.openDynamicDialogue(
          "Ёжик-продавец",
          "Ну что вы! Поглядите на золотую петельку — чистейший винтаж! Стоит немало... но раз денег у вас нет, я готов обменяться на какую-нибудь по-настоящему душевную игрушку.",
          [{ label: "Поищем что-нибудь подходящее на обмен!", onPick: () => hud.closeDialogue() }]
        )
      },
      {
        label: "У нас нет денег — может, обменяемся игрушками?",
        onPick: () => hud.openDynamicDialogue(
          "Ёжик-продавец",
          "О, обмен я люблю! Принесите мне какую-нибудь старую добрую игрушку — например, что-нибудь с душой, и «Морковка» ваша!",
          [{ label: "Договорились, скоро вернёмся!", onPick: () => hud.closeDialogue() }]
        )
      },
      {
        label: "А вы поедете с нами на Станцию 00:00?",
        onPick: () => hud.openDynamicDialogue(
          "Ёжик-продавец",
          "Эх, я бы с радостью, да как же я оставлю свою «коллекционную морковку»? Вот если пристрою её в добрые руки — тогда точно поеду!",
          [{ label: "Поняли, подумаем!", onPick: () => hud.closeDialogue() }]
        )
      }
    ]
  );
}

function talkToCatBulochka() {
  if (quest.carrotCat) {
    hud.openDynamicDialogue(
      "Кот Булочка",
      "Мрррр... ",
      [{ label: "Погладить ещё разок", onPick: () => { audio.chime(523.25, 0.16); hud.closeDialogue(); } }]
    );
    return;
  }
  const choices = [
    {
      label: "Погладить пушистую спинку",
      onPick: () => {
        audio.chime(493.88, 0.16);
        hud.openDynamicDialogue(
          "Кот Булочка",
          "Мррр... хорошо гладите! Но морковку просто так не отдам — вот если бы чем-то вкусным и тёплым пахло...",
          [{ label: "Ладно, хитрый кот!", onPick: () => hud.closeDialogue() }]
        );
      }
    }
  ];
  if (quest.hasBun) {
    choices.unshift({
      label: "Угостить тёплой булочкой с корицей от Имбиря",
      onPick: () => {
        if (!requirePartnerHere()) return;
        quest.hasBun = false;
        quest.carrotCat = true;
        syncQuest();
        audio.chime(783.99, 0.25);
        hud.showToast("Получена 1-я морковка от Кота Булочки! 🥕");
        openImportantDialogue(
          "Кот Булочка",
          "МРРРР! ",
          [{ label: "Приятного аппетита, Булочка!", onPick: closeImportantDialogue }]
        );
      }
    });
  }
  hud.openDynamicDialogue(
    "Кот Булочка",
    "Мяу?",
    choices
  );
}

function talkToImbir() {
  const canTakeBun = Boolean(quest.ch1MarshmallowDone || quest.hasBun || quest.carrotCat);
  const choices = [
    {
      label: "Помочь поймать зефирки! (мини-игра 45с) 🍡",
      onPick: () => {
        hud.closeDialogue();
        marshmallowGame.start(soloMode, activeIdx);
      }
    }
  ];
  if (canTakeBun) {
    choices.push({
      label: "Взять тёплую булочку с корицей для Кота Булочки",
      onPick: () => {
        quest.hasBun = true;
        syncQuest();
        audio.chime(659.25, 0.18);
        hud.showToast("Взяли тёплую булочку с корицей! Угостите Кота Булочку.");
        hud.closeDialogue();
      }
    });
  } else {
    choices.push({
      label: "Можно свежую булочку для Кота Булочки?",
      onPick: () => hud.openDynamicDialogue(
        "Пекарь Имбирь",
        "С удовольствием испеку самую румяную! Только у меня руки в муке, а зефирки к какао разлетаются — помогите поймать их минутку, и булочка сразу ваша!",
        [
          {
            label: "Хорошо, поможем с зефирками! 🍡",
            onPick: () => {
              hud.closeDialogue();
              marshmallowGame.start(soloMode, activeIdx);
            }
          },
          { label: "Сейчас вернёмся", onPick: () => hud.closeDialogue() }
        ]
      )
    });
  }
  choices.push({
    label: "А вы поедете с нами на Станцию 00:00?",
    onPick: () => hud.openDynamicDialogue(
      "Пекарь Имбирь",
      "С огромной радостью! Как только Хруст и Сугроб пророют тоннель в своём замке, я сразу соберу пряники и сяду в вагон!",
      [{ label: "Отлично, скоро заглянем!", onPick: () => hud.closeDialogue() }]
    )
  });
  hud.openDynamicDialogue(
    "Пекарь Имбирь",
    canTakeBun
      ? "Спасибо за помощь с зефирками! Свежие булочки с корицей уже подошли — берите одну для Кота Булочки, он точно отдаст морковку!"
      : "Ой, здравствуйте! Пахнет корицей, правда? Кот Булочка у печки опять стащил морковку — я испеку для него тёплую булочку, если поможете мне поймать зефирки к какао!",
    choices
  );
}

function talkToSnowmen() {
  if (quest.snowmenDone) {
    hud.openDynamicDialogue(
      "Снеговики Хруст и Сугроб",
      "Тоннель готов! Носы на месте, башенка цела — путь для «Снежного экспресса» открыт! Подойдите к Тимофею у поезда, чтобы ехать дальше!",
      [{ label: "Молодцы, ребята!", onPick: () => hud.closeDialogue() }],
      "top"
    );
    return;
  }
  const carrotsCount = (quest.carrotCat ? 1 : 0) + (quest.carrotShop ? 1 : 0);
  if (carrotsCount === 2) {
    if (!requirePartnerHere()) return;
    openImportantDialogue(
      "Снеговики Хруст и Сугроб",
      "Ура! Обе морковки — и подлиннее, и курносая! Ну всё, теперь мы официально готовы прорыть аккуратный тоннель в замке!",
      [{
        label: "Вручить обе морковки! 🥕🥕",
        onPick: () => {
          quest.snowmenDone = true;
          syncQuest();
          audio.chime(523.25, 0.18);
          setTimeout(() => audio.chime(659.25, 0.2), 110);
          setTimeout(() => audio.chime(783.99, 0.28), 220);
          ch1LaneScene.spawnSparkler(185, 92, true);
          hud.showToast("Хруст и Сугроб прорыли тоннель! ✨");
          openImportantDialogue(
            "Снеговики Хруст и Сугроб",
            "Готово! Смотрите, какой ровный тоннель получился! Теперь Тимофей пропустит вас обратно в поезд — и не забудьте повесить игрушки на ёлочку!",
            [{ label: "Ура! Пойдём к Тимофею!", onPick: closeImportantDialogue }],
            "top"
          );
        }
      }],
      "top"
    );
    return;
  }
  quest.talkedSnowmen = true;
  const statusLine = carrotsCount === 1
    ? "Одна морковка уже нашлась — осталась ещё одна! А мы пока прикинем, с какой стороны копать тоннель."
    : "Мы тут чуть увлеклись и построили замок прямо на рельсах... А без носов-морковок думается хуже. Если вдруг найдёте в переулке две морковки — принесёте нам?";
  hud.openDynamicDialogue(
    "Снеговики Хруст и Сугроб",
    statusLine,
    [{ label: "Поищем в Пряничном переулке!", onPick: () => hud.closeDialogue() }],
    "top"
  );
}


function runTrainSmashCutscene(fromRemote = false, ctrlSlot = activeIdx) {
  if (!fromRemote && !soloMode && coop.hasPartner()) {
    if (!requirePartnerHere()) return;
    coop.send({ type: "cutscene_start", id: "ch1_smash", controllerSlot: activeIdx });
  }
  quest.snowmenDone = true;
  quest.ch1Completed = false; // Keep Snow Castle visible until the train physically smashes it!
  ch1LaneScene.resetSmash();
  cam.x = 20;
  // Walk players into the train vestibule, then reverse, charge & SMASH the snow castle!
  const boardTargets = soloMode
    ? [{ idx: 0, x: 56, y: 118, dir: -1, speed: 48, hideOnArrive: true }]
    : [
        { idx: 0, x: 56, y: 118, dir: -1, speed: 48, hideOnArrive: true },
        { idx: 1, x: 54, y: 119, dir: -1, speed: 46, hideOnArrive: true },
      ];
  cutscene.start([
    { type: "walkTo", targets: boardTargets },
    { type: "wait", dur: 0.25 },
    {
      type: "say",
      speaker: "Проводник Тимофей (барсук)",
      text: "Все на борту! Ну что ж, тоннель вроде узковат... сдам-ка я чуть назад для верности!",
      pos: "top",
    },
    { type: "trainSmash" },
    {
      type: "say",
      speaker: "Снеговик Хруст",
      text: "Сугроб... мы же всю неделю ту башенку лепили, каждую снежинку приглаживали... Ну ты не грусти, ладно? Зато вон сколько людей на праздник успеют...",
      pos: "top",
    },
    { type: "fadeToScene", scene: "dining_car", dur: 1.3, syncForce: true },
  ], () => {
    quest.ch1Completed = true;
    syncQuest();
    hud.showToast("Снова в «Снежном экспрессе»! Новые попутчики уже в пассажирском вагоне ✨");
  }, ctrlSlot);
}

function talkToTimofeyCh1() {
  if (!quest.snowmenDone) {
    hud.openDynamicDialogue(
      "Проводник Тимофей (барсук)",
      "Ох, что ж делать, что ж делать... Снежная крепость перекрыла нам весь проезд! Мы никак не сможем поехать дальше, пока снеговики не расчистят дорогу. Помогите им, пожалуйста!",
      [{ label: "Не волнуйтесь, Тимофей, мы разберёмся!", onPick: () => hud.closeDialogue() }],
      "top"
    );
    return;
  }
  if (!requirePartnerHere()) return;
  openImportantDialogue(
    "Проводник Тимофей (барсук)",
    "Вот это красота — какой аккуратный тоннель прорыли! Путь свободен! Ну что, возвращаемся в тепло, в «Снежный экспресс»?",
    [
      { label: "Ещё минутку погуляем по переулку", onPick: closeImportantDialogue },
      {
        label: "Возвращаемся в поезд!",
        onPick: () => {
          closeImportantDialogue();
          runTrainSmashCutscene();
        }
      }
    ],
    "top"
  );
}


function runCarouselFinaleCutscene(fromRemote = false, ctrlSlot = activeIdx) {
  if (!fromRemote && !soloMode && coop.hasPartner()) {
    if (!requirePartnerHere()) return;
    coop.send({ type: "cutscene_start", id: "ch2_carousel", controllerSlot: activeIdx });
  }
  ch2FairScene.setFinaleMode(true);
  cam.x = 804; // Center camera cleanly on the Carousel (x=928) & Aglaya (x=1010), not the Ferris Wheel!
  audio.crystalBell();
  ch2FairScene.spawnBurst(928, 76, "#ffd978", 28);
  ch2FairScene.launchLantern(858, 110);
  ch2FairScene.launchLantern(948, 110);
  cutscene.start([
    { type: "wait", dur: 0.45 },
    {
      type: "say",
      speaker: "Лиса Аглая",
      text: "Все три нотных листа на месте! Слушайте... карусель просыпается!",
      pos: "top",
    },
    { type: "wait", dur: 1.6 },
    {
      type: "say",
      speaker: "Воробей-Босс",
      text: "Чирик! Ладно, признаём — с каруселью и правда красивее. Мы пока подирижируем с крыши!",
      pos: "bottom",
    },
    {
      type: "say",
      speaker: "Пингвин Плюх",
      text: "Изумительная акустика! Аглая, мы просто обязаны поехать дальше на «Снежном экспрессе» — я уже поправил бабочку!",
      pos: "top",
    },
    {
      type: "say",
      speaker: "Лиса Аглая",
      text: "С удовольствием! Возьмите от нас «Ледяной колокольчик» на вашу вагонную ёлочку — и подходите к Тимофею, когда накатаетесь на карусели!",
      pos: "top",
    },
  ], () => {
    quest.ch2Completed = true;
    if (!quest.ornaments.includes("Ледяной колокольчик")) quest.ornaments.push("Ледяной колокольчик");
    syncQuest();
    audio.crystalBell();
    hud.showToast("Карусель работает! Получен «Ледяной колокольчик» на ёлку ✨");
  }, ctrlSlot);
}

function talkToAglayaFair() {
  const count = (quest.ch2Sheet1 ? 1 : 0) + (quest.ch2Sheet2 ? 1 : 0) + (quest.ch2Sheet3 ? 1 : 0);
  if (quest.ch2Completed) {
    hud.openDynamicDialogue(
      "Лиса Аглая",
      "Какая чудесная музыка вышла! Покатайтесь ещё на карусели или запускайте фонарики, а потом увидимся в вагоне-ресторане!",
      [
        {
          label: "Покрутить шарманку (сменить мелодию)",
          onPick: () => {
            const name = audio.nextMelody();
            hud.showToast("Мелодия шарманки: «" + name + "» 🎵");
            hud.closeDialogue();
          }
        },
        { label: "Увидимся в поезде, Аглая!", onPick: () => hud.closeDialogue() }
      ],
      "top"
    );
    return;
  }
  if (count === 3) {
    if (!quest.ch2PlyukhFreed) {
      hud.openDynamicDialogue(
        "Лиса Аглая",
        "Ой, все три нотных листа на месте! Только посмотрите — у катка кто-то отчаянно машет оранжевыми лапками из сугроба! Давайте сначала вытянем беднягу, чтобы он не пропустил запуск карусели!",
        [{ label: "Точно! Пойдём вытащим его из сугроба!", onPick: () => hud.closeDialogue() }],
        "top"
      );
      return;
    }
    if (!requirePartnerHere()) return;
    openImportantDialogue(
      "Лиса Аглая",
      "Ой, неужели вы собрали все три нотных листа?! Давайте скорее заведём шарманку и включим карусель!",
      [{
        label: "Передать все три нотных листа! 🎵",
        onPick: () => {
          closeImportantDialogue();
          runCarouselFinaleCutscene();
        }
      }],
      "top"
    );
    return;
  }
  quest.ch2TalkedAglaya = true;
  syncQuest();
  const msg = count === 0
    ? "Здравствуйте! Я Аглая. Трое шустрых воробьёв в шапках утащили мои три нотных листа — разлетелись кто куда по ярмарке, и без них карусель не хочет крутиться. Поможете разыскать ноты?"
    : `Вы уже нашли ${count} из 3 нотных листов! Осталось совсем чуть-чуть — и карусель снова засияет!`;
  hud.openDynamicDialogue(
    "Лиса Аглая",
    msg,
    [{ label: "Найдём все ноты!", onPick: () => hud.closeDialogue() }],
    "top"
  );
}

function talkToPlyukhFair() {
  if (!quest.ch2PlyukhFreed) {
    quest.ch2PlyukhFreed = true;
    syncQuest();
    ch2FairScene.spawnBurst(488, 112, "#dce9f7", 20);
    audio.chime(659.25, 0.2);
    hud.openDynamicDialogue(
      "Пингвин Плюх",
      "Кхм-кхм! Благодарю за содействие! Я вовсе не застрял — я проводил... глубокий аудит пушистости сугроба. Девять из десяти!",
      [{ label: "Рады познакомиться, Плюх!", onPick: () => hud.closeDialogue() }],
      "top"
    );
    return;
  }
  const isPenguinHat = players[activeIdx].hat === "penguin";
  hud.openDynamicDialogue(
    "Пингвин Плюх",
    isPenguinHat
      ? "Ого! Да на вас официальная шапка пингвиньей делегации! Почтение вам, коллега!"
      : "Лёд сегодня просто зеркальный! Если бы я не так берёг свою бабочку, уже кружил бы там пируэты! А как только карусель заиграет, я с радостью поеду с вами дальше.",
    [{ label: "До встречи на борту!", onPick: () => hud.closeDialogue() }],
    "top"
  );
}

function talkToSparrowBoss() {
  if (quest.ch2Sheet2) return;
  if (!quest.ch2TalkedAglaya) {
    hud.openDynamicDialogue(
      "Воробей-Босс",
      "Чирик! Не мешайте — я любуюсь этим чудесным листочком с закорючками! Очень солидная бумажка, почти как диплом главного фигуриста!",
      [{ label: "Красивая шапочка, Босс!", onPick: () => hud.closeDialogue() }],
      "top"
    );
    return;
  }
  hud.openDynamicDialogue(
    "Воробей-Босс",
    "Чирик! Просто так этот нотный лист не отдам — тут территория фигурного катания! Покажите класс или скажите, зачем вам эти ноты!",
    [
      {
        label: "Сделать красивый пируэт прямо перед ним!",
        onPick: () => {
          players[activeIdx].spinT = 0.75;
          quest.ch2Sheet2 = true;
          syncQuest();
          audio.crystalBell();
          ch2FairScene.spawnBurst(680, 112, "#c7e9ff", 18);
          hud.showToast("Получен нотный лист №2 от Воробья-Босса! 🎵");
          hud.openDynamicDialogue(
            "Воробей-Босс",
            "Чирик-чирик! Ого, десять из десяти за артистизм! Забирайте лист — ради такого пируэта не жалко!",
            [{ label: "Спасибо, Босс!", onPick: () => hud.closeDialogue() }],
            "top"
          );
        }
      },
      {
        label: "Мы хотим запустить карусель для всей ярмарки!",
        onPick: () => {
          quest.ch2Sheet2 = true;
          syncQuest();
          audio.chime(783.99, 0.22);
          hud.showToast("Получен нотный лист №2 от Воробья-Босса! 🎵");
          hud.openDynamicDialogue(
            "Воробей-Босс",
            "А, для карусели? С её крыши отличный вид на всю ярмарку! Ладно, держите ноты — мы прилетим послушать!",
            [{ label: "Договорились!", onPick: () => hud.closeDialogue() }],
            "top"
          );
        }
      }
    ],
    "top"
  );
}

function talkToSweetsStall() {
  const choices = [
    {
      label: "Взять яблоко в карамели 🍎",
      onPick: () => {
        hud.closeDialogue();
        const me = players[activeIdx];
        me.eatItem = "apple";
        me.eatT = 1.4;
        audio.chime(659.25, 0.16);
        hud.showToast("Хрум! Сладкое хрустящее яблоко в карамели 🍎");
      }
    },
    {
      label: "Налить горячий сбитень с корицей ☕",
      onPick: () => {
        hud.closeDialogue();
        const me = players[activeIdx];
        me.drink = "Горячий сбитень";
        me.sipsLeft = 3;
        coop.send({ type: "drink", drink: me.drink, sipsLeft: 3 });
        audio.chime(587.33, 0.18);
        hud.showToast("Налит горячий сбитень (3 глотка по C)!");
      }
    }
  ];
  if (!quest.ch2Sheet3) {
    if (!quest.ch2TalkedAglaya) {
      choices.push({
        label: "Поздороваться с воробьём на крыше",
        onPick: () => hud.openDynamicDialogue(
          "Воробей Чирик",
          "Чик-чирик! Наверху отличный обзор: и яблоки блестят, и самовар пыхтит! А бумажку в лапках я просто... одолжил почитать!",
          [{ label: "Уютное местечко!", onPick: () => hud.closeDialogue() }],
          "top"
        )
      });
    } else if (!quest.ch2TalkedChirik) {
      choices.unshift({
        label: "Попросить нотный лист у воробья Чирика на крыше",
        onPick: () => {
          quest.ch2TalkedChirik = true;
          syncQuest();
          audio.chime(587.33, 0.16);
          hud.openDynamicDialogue(
            "Воробей Чирик",
            "Чирик-чирик?! Вот так просто отдать?! Да я, между прочим, на этих нотах весь вечер сидел, грел их, чтобы мелодия теплее звучала! Ладно... уступлю, если угостите меня чем-нибудь сладеньким и хрустящим с этого прилавка!",
            [{ label: "Договорились, сейчас угостим!", onPick: () => hud.closeDialogue() }],
            "top"
          );
        }
      });
    } else {
      choices.unshift({
        label: quest.ch2Coupon
          ? "Угостить Чирика по купону из тира"
          : "Угостить Чирика карамельной крошкой с прилавка",
        onPick: () => {
          quest.ch2Sheet3 = true;
          syncQuest();
          audio.chime(783.99, 0.22);
          ch2FairScene.spawnBurst(412, 54, "#ffd978", 16);
          hud.showToast("Получен нотный лист №3 от воробья Чирика! 🎵");
          hud.openDynamicDialogue(
            "Воробей Чирик",
            "Чик-чирик! Вот это я понимаю — честный обмен! ",
            [{ label: "Приятного аппетита, Чирик!", onPick: () => hud.closeDialogue() }],
            "top"
          );
        }
      });
    }
  }
  choices.push({ label: "Просто посмотреть", onPick: () => hud.closeDialogue() });
  hud.openDynamicDialogue(
    "Лавка сладостей",
    "На прилавке блестят красные яблоки в карамели, полосатые леденцы и пыхтит пузатый самовар с горячим сбитнем!",
    choices,
    "top"
  );
}

function talkToShootingBooth() {
  const hint = (!quest.ch2TalkedAglaya || quest.ch2Sheet1)
    ? "Полосатый шатёр ярмарочного тира! Хотите проверить меткость и выиграть шапку-пингвина?"
    : "Полосатый шатёр ярмарочного тира! А наверху на вывеске поблёскивает старый латунный колокольчик...";
  hud.openDynamicDialogue(
    "Ярмарочный тир снежками",
    hint,
    [
      {
        label: "Сыграть в «Ярмарочный тир снежками» (45с) 🎯",
        onPick: () => {
          hud.closeDialogue();
          shootingGame.start(soloMode);
        }
      },
      { label: "Попозже!", onPick: () => hud.closeDialogue() }
    ],
    "top"
  );
}

function talkToTimofeyCh2() {
  if (!quest.ch2Completed) {
    hud.openDynamicDialogue(
      "Проводник Тимофей (барсук)",
      "Какая красивая ярмарка! Поезд подождёт, не переживайте — помогите сначала Лисе Аглае запустить карусель, а потом поедем дальше.",
      [
        { label: "Хорошо, ещё погуляем!", onPick: () => hud.closeDialogue() },
        {
          label: "Забежать в поезд погреться",
          onPick: () => {
            hud.closeDialogue();
            transitionToCar("dining_car", "left", "Вагон-ресторан «У коричного рога»");
          }
        }
      ],
      "top"
    );
    return;
  }
  if (!requirePartnerHere()) return;
  openImportantDialogue(
    "Проводник Тимофей (барсук)",
    "Карусель крутится, Аглая с Плюхом уже устроились в вагонах! Возвращаемся в «Снежный экспресс»?",
    [
      { label: "Ещё чуть-чуть покатаемся на катке", onPick: closeImportantDialogue },
      {
        label: "Поехали дальше в тепле!",
        onPick: () => {
          closeImportantDialogue();
          audio.trainWhistle();
          coop.send({ type: "scene_force", scene: "dining_car", entrySide: "left" });
          transitionToCar("dining_car", "left", "Снова в поезде! Аглая с шарманкой в ресторане, а Плюх у ёлки ✨");
        }
      }
    ],
    "top"
  );
}


function openShurikDialogue() {
  const isCh2 = quest.ch2Completed;
  const isCh1 = quest.ch1Completed;
  const intro = isCh2
    ? "О, герои Ночной ярмарки! Теперь протираю стаканы строго в такт шарманке Аглаи — а пингвин Плюх заходил попросить пару кубиков льда... говорит, не в стакан, а «для ностальгии»! Налить чего-нибудь горячего?"
    : "О, с возвращением! После Пряничного переулка весь вагон пахнет корицей — Имбирь уже выпытывал у меня рецепт зефира, а Кот Булочка подозрительно присматривался к кувшину со сливками. Налить горяченького?";

  const makeDrinkChoice = (label, drink, reply) => ({
    label: "☕ " + label,
    onPick: () => {
      const aIdx = activeIdx;
      players[aIdx].drink = drink;
      players[aIdx].sipsLeft = 3;
      if (!soloMode && companionFollow) {
        players[1 - aIdx].drink = drink;
        players[1 - aIdx].sipsLeft = 3;
      }
      audio.chime(659.25, 0.22);
      hud.showToast(`Налито: ${drink} (3 глотка)`);
      coop.send({ type: "drink", drink, sipsLeft: 3 });
      hud.openDynamicDialogue("Енот Шурик (бариста)", reply, [
        { label: "Спасибо, Шурик!", onPick: () => hud.closeDialogue() }
      ]);
    }
  });

  const choices = [
    makeDrinkChoice("Какао с корицей", "Какао с корицей", "Держите! В кружке 3 тёплых глотка — жмите C, чтобы отпить, или F, чтобы чокнуться."),
    makeDrinkChoice("Мандариновый чай", "Мандариновый чай", "Свежий, ароматный — из самых спелых мандаринов! Ровно 3 глотка уюта."),
    makeDrinkChoice("Двойной зефир", "Двойной зефир", "Наш главный хит! Зефирок положил с горкой — 3 больших уютных глотка!"),
  ];
  if (isCh2) {
    choices.push(makeDrinkChoice("Ярмарочный горячий сбитень", "Горячий сбитень", "Выведал рецепт прямо на Ночной ярмарке! Пряный, согревающий — 3 глотка зимнего счастья!"));
  }
  hud.openDynamicDialogue("Енот Шурик (бариста)", intro, choices);
}

function triggerInteract() {
  if (lighthouseGame.isActive() || marshmallowGame.isActive() || shootingGame.isActive() || postGame.isActive() || curlingGame.isActive() || fishingGame.isActive() || bubblesGame.isActive() || orchestraGame.isActive() || fireworksGame.isActive()) return;
  if (screenState !== "game" || paused || cutscene.isActive()) return;
  ensureCh3Modules();
  ensureCh4Modules();
  ensureCh5Modules();
  ensureCh6Modules();
  ensureCh7Modules();
  if (hud.isDialogueOpen()) { hud.closeDialogue(); return; }
  const me = players[activeIdx];
  if (currentSceneName === "dining_car") {
    const near = diningScene.getNearestNpc(me);
    if (near === "doorPass") transitionToCar("passenger_car", "right", "Пассажирский вагон — тут стоит вагонная ёлочка!");
    else if (near === "trainMailbox") { postCh4Dlg.openTrainMailbox(); }
    else if (near === "yuzuDining") { if (quest.ch7Completed) postCh7Dlg.openYuzuPostCh7(); else if (quest.ch6Completed) postCh6Dlg.openYuzuPostCh6(); else postCh5Dlg.openYuzuDining(); }
    else if (near === "boris" && quest.ch7Completed) { postCh7Dlg.openBorisPostCh7(); }
    else if (near === "boris" && quest.ch6Completed) { postCh6Dlg.openBorisPostCh6(); }
    else if (near === "boris" && quest.ch5Completed) { postCh5Dlg.openBorisPostCh5(); }
    else if (near === "boris" && quest.ch4Completed) { postCh4Dlg.openBorisPostCh4(); }
    else if (near === "boris" && quest.ch3Completed) { postCh3Dlg.openBorisCh3(); }
    else if (near === "boris" && quest.ch2Completed) {
      hud.openDynamicDialogue(
        "Олень Борис",
        "Ах, какая музыка пошла! Лиса Аглая так славно крутит свою шарманку, что я тут чуть копытом в такт не притопнул — хорошо хоть стол широкий, не видно.",
        [
          {
            label: "А с Пингвином Плюхом уже познакомились?",
            onPick: () => hud.openDynamicDialogue(
              "Олень Борис",
              "Ещё бы! Он заглянул в вагон-ресторан, вежливо поправил бабочку, оценил пушистость моего свитера на девять из десяти и торжественно удалился к ёлке. Культурнейший пассажир!",
              [{ label: "Это точно в его стиле!", onPick: () => hud.closeDialogue() }]
            )
          },
          {
            label: "Успели прокатиться на карусели?",
            onPick: () => hud.openDynamicDialogue(
              "Олень Борис",
              "Я посмотрел в окно на деревянных оленей на карусели и решил, что конкуренция мне ни к чему! Пусть крутятся, а я лучше ещё глоточек какао сделаю.",
              [{ label: "Мудрое решение, Борис!", onPick: () => hud.closeDialogue() }]
            )
          }
        ]
      );
    }
    else if (near === "boris" && quest.ch1Completed) {
      hud.openDynamicDialogue(
        "Олень Борис",
        "Ого, да у нас прибавление в поезде! Слышу, как из пассажирского вагона пахнет свежей корицей — и какой-то рыжий шар только что деловито проверил все батареи.",
        [
          {
            label: "Как вам наши новые попутчики?",
            onPick: () => hud.openDynamicDialogue(
              "Олень Борис",
              "Чудесная компания! Пекарь Имбирь еле помещается со своим колпаком под полкой, Ёжик не выпускает из лап кораблик, а Кот Булочка уже считает, что поезд едет только ради него. Загляните к ним в пассажирский!",
              [{ label: "Обязательно заглянем!", onPick: () => hud.closeDialogue() }]
            )
          },
          {
            label: "А вы видели, как мы проехали через снежный замок?",
            onPick: () => hud.openDynamicDialogue(
              "Олень Борис",
              "Видел?! У меня зефирка в кружке подпрыгнула! Тимофей сказал, что «немного не вписался в габарит тоннеля». Хорошо хоть снеговикам весело было!",
              [{ label: "Хаха, это точно!", onPick: () => hud.closeDialogue() }]
            )
          }
        ]
      );
    }
    else if (near === "shurik" && quest.ch7Completed) { postCh7Dlg.openShurikPostCh7(); }
    else if (near === "shurik" && quest.ch6Completed) { postCh6Dlg.openShurikPostCh6(); }
    else if (near === "shurik" && quest.ch5Completed) { postCh5Dlg.openShurikPostCh5(); }
    else if (near === "shurik" && quest.ch4Completed) { postCh4Dlg.openShurikPostCh4(); }
    else if (near === "shurik" && quest.ch3Completed) { postCh3Dlg.openShurikCh3(); }
    else if (near === "shurik" && (quest.ch1Completed || quest.ch2Completed)) {
      openShurikDialogue();
    }
    else if (near === "aglayaDining" && quest.ch7Completed) { postCh7Dlg.openAglayaPostCh7(); }
    else if (near === "aglayaDining" && quest.ch6Completed) { postCh6Dlg.openAglayaPostCh6(); }
    else if (near === "aglayaDining" && quest.ch5Completed) { postCh5Dlg.openAglayaPostCh5(); }
    else if (near === "aglayaDining" && quest.ch4Completed) { postCh4Dlg.openAglayaPostCh4(); }
    else if (near === "aglayaDining" && quest.ch3Completed) { postCh3Dlg.openAglayaCh3(); }
    else if (near === "aglayaDining") {
      hud.openDynamicDialogue(
        "Лиса Аглая",
        "В вагоне-ресторане такая чудесная акустика! Хотите, покрутите ручку моей шарманки — переключим мелодию для всех пассажиров!",
        [
          {
            label: "Покрутить шарманку (сменить мелодию) 🎵",
            onPick: () => {
              const name = audio.nextMelody();
              hud.showToast("Играет мелодия: «" + name + "» 🎵");
              hud.closeDialogue();
            }
          },
          {
            label: "Как вам наш поезд?",
            onPick: () => hud.openDynamicDialogue(
              "Лиса Аглая",
              "Волшебный! Шурик уже угостил меня мандариновым чаем, а Борис подпевал вальсу, пока думал, что никто не слышит!",
              [{ label: "Уютно у нас!", onPick: () => hud.closeDialogue() }]
            )
          }
        ]
      );
    }
    else if (near) hud.openNpcDialogue(near);
    else hud.showToast("Подойди к Борису, к Шурику или к левой двери в соседний вагон");
  } else if (currentSceneName === "passenger_car") {
    const near = passengerScene.getNearestSpot(me);
    if (near === "doorDining") transitionToCar("dining_car", "left", "Вагон-ресторан «У коричного рога»");
    else if (near === "doorTail") transitionToCar("tail_deck", "right", "Открытая площадка в хвосте поезда ✨");
    else if (near === "sparklers") {
      me.sparklerT = 5.0;
      if (!soloMode && players[1 - activeIdx]) players[1 - activeIdx].sparklerT = 5.0;
      passengerScene.spawnSparkler(me.x + me.dir * 7, me.y - 22, true);
      audio.sparklerIgnite();
      hud.showToast("Взяли бенгальский огонь! ✨");
    } else if (near === "arkadyWagon") { postCh7Dlg.openArkadyWagon();
    } else if (near === "lumenWagon") { postCh7Dlg.openLumenWagon();
    } else if (near === "nyushaWagon") { if (quest.ch7Completed) postCh7Dlg.openNyushaPostCh7(); else if (quest.ch6Completed) postCh6Dlg.openNyushaPostCh6(); else if (quest.ch5Completed) postCh5Dlg.openNyushaPostCh5(); else postCh4Dlg.openNyushaWagon();
    } else if (near === "bulkWagon") { if (quest.ch7Completed) postCh7Dlg.openBulkPostCh7(); else if (quest.ch6Completed) postCh6Dlg.openBulkPostCh6(); else if (quest.ch5Completed) postCh5Dlg.openBulkPostCh5(); else postCh4Dlg.openBulkWagon();
    } else if (near === "imbirWagon" && quest.ch7Completed) { postCh7Dlg.openImbirPostCh7();
    } else if (near === "imbirWagon" && quest.ch6Completed) { postCh6Dlg.openImbirPostCh6();
    } else if (near === "imbirWagon" && quest.ch5Completed) { postCh5Dlg.openImbirPostCh5();
    } else if (near === "imbirWagon" && quest.ch4Completed) { postCh4Dlg.openImbirPostCh4();
    } else if (near === "imbirWagon" && quest.ch3Completed) { postCh3Dlg.openImbirCh3();
    } else if (near === "imbirWagon" && quest.ch2Completed) {
      hud.openDynamicDialogue(
        "Пекарь Имбирь",
        "Вы слышали? Из ресторана доносится шарманка Аглаи — у меня даже поварской колпак слегка покачивается в такт! И ёлочка с новым ледяным колокольчиком стала ещё наряднее!",
        [
          {
            label: "Как вам наш новый сосед Плюх?",
            onPick: () => hud.openDynamicDialogue(
              "Пекарь Имбирь",
              "Ой, чудесный джентльмен! Правда, он спросил, можно ли испечь «имбирного пингвина в красной бабочке» — теперь я всерьёз обдумываю рецепт!",
              [{ label: "Мы бы такого точно попробовали!", onPick: () => hud.closeDialogue() }]
            )
          },
          {
            label: "А Булочка не ревнует к новым пассажирам?",
            onPick: () => hud.openDynamicDialogue(
              "Пекарь Имбирь",
              "Булочка сказал, что пока никто не претендует на его подушечку и тёплую батарею — он милостиво разрешает всем ехать дальше!",
              [{ label: "Великодушный кот!", onPick: () => hud.closeDialogue() }]
            )
          }
        ]
      );
    } else if (near === "imbirWagon") {
      hud.openDynamicDialogue(
        "Пекарь Имбирь",
        "Ох, ребята, как же тут мягко на диванчике! Я только немного волнуюсь, что мой колпак царапает багажную полку...",
        [
          {
            label: "А если снять колпак в дороге?",
            onPick: () => hud.openDynamicDialogue(
              "Пекарь Имбирь",
              "Что вы! Без колпака я всего три вершка ростом — меня же в подушке потеряют! А так хоть по макушке видно, где пекарь сидит!",
              [{ label: "Справедливо!", onPick: () => hud.closeDialogue() }]
            )
          },
          {
            label: "Глазурь не треснула, когда мы снесли крепость?",
            onPick: () => hud.openDynamicDialogue(
              "Пекарь Имбирь",
              "Ни единой трещинки! Я крепко держался за Кота Булочку, а он вообще не шелохнулся — идеальная амортизация!",
              [{ label: "Надёжный кот!", onPick: () => hud.closeDialogue() }]
            )
          }
        ]
      );
    } else if (near === "catWagon" && quest.ch7Completed) { postCh7Dlg.openCatPostCh7();
    } else if (near === "catWagon" && quest.ch6Completed) { postCh6Dlg.openCatPostCh6();
    } else if (near === "catWagon" && quest.ch5Completed) { postCh5Dlg.openCatPostCh5();
    } else if (near === "catWagon" && quest.ch4Completed) { postCh4Dlg.openCatPostCh4();
    } else if (near === "catWagon" && quest.ch3Completed) { postCh3Dlg.openCatCh3();
    } else if (near === "catWagon" && quest.ch2Completed) {
      hud.openDynamicDialogue(
        "Кот Булочка",
        "Мррр... ",
        [
          {
            label: "Ну как тебе Плюх, Булочка?",
            onPick: () => hud.openDynamicDialogue(
              "Кот Булочка",
              "Мяу. ",
              [{ label: "Погладить важного кота", onPick: () => { audio.chime(587.33, 0.16); hud.closeDialogue(); } }]
            )
          }
        ]
      );
    } else if (near === "catWagon") {
      hud.openDynamicDialogue(
        "Кот Булочка",
        "Мррр... ",
        [
          {
            label: "Ну как тебе поезд, Булочка?",
            onPick: () => hud.openDynamicDialogue(
              "Кот Булочка",
              "Мяу. ",
              [{ label: "Погладить важного кота", onPick: () => { audio.chime(587.33, 0.16); hud.closeDialogue(); } }]
            )
          }
        ]
      );
    } else if (near === "hedgehogWagon" && quest.ch7Completed) { postCh7Dlg.openHedgehogPostCh7();
    } else if (near === "hedgehogWagon" && quest.ch6Completed) { postCh6Dlg.openHedgehogPostCh6();
    } else if (near === "hedgehogWagon" && quest.ch5Completed) { postCh5Dlg.openHedgehogPostCh5();
    } else if (near === "hedgehogWagon" && quest.ch4Completed) { postCh4Dlg.openHedgehogPostCh4();
    } else if (near === "hedgehogWagon" && quest.ch3Completed) { postCh3Dlg.openHedgehogCh3();
    } else if (near === "hedgehogWagon" && quest.ch2Completed) {
      hud.openDynamicDialogue(
        "Ёжик-продавец",
        "Вы видели этот Ледяной колокольчик на нашей ёлке?! Рядом с моими игрушками из переулка он сияет просто невероятно — настоящее сокровище!",
        [
          {
            label: "Не пытались уже выменять его у Плюха?",
            onPick: () => hud.openDynamicDialogue(
              "Ёжик-продавец",
              "Признаюсь — предлагал ему три отборные шишки на золотой ниточке! Он вежливо поклонился, сказал «благодарю, коллега, но это подарок для ёлки» и поправил бабочку. Уважаю!",
              [{ label: "Хаха, Плюх неподкупен!", onPick: () => hud.closeDialogue() }]
            )
          },
          {
            label: "Как вам музыка из вагона-ресторана?",
            onPick: () => hud.openDynamicDialogue(
              "Ёжик-продавец",
              "Чудесная! Под эту шарманку даже заснеженные ели за окном будто в хороводе кружатся. Лучшая поездка в моей жизни!",
              [{ label: "Согласны на все сто!", onPick: () => hud.closeDialogue() }]
            )
          }
        ]
      );
    } else if (near === "hedgehogWagon") {
      hud.openDynamicDialogue(
        "Ёжик-продавец",
        "Смотрю в окно на ёлки... Сколько лет продавал ёлочные игрушки, а настоящие заснеженные ели так близко и не разглядывал. И кораблик мой рядышком стоит!",
        [
          {
            label: "О чём мечтаете на Станции 00:00?",
            onPick: () => hud.openDynamicDialogue(
              "Ёжик-продавец",
              "Вот думаю открыть там крошечный киоск! Наберу по дороге еловых шишек, повяжу золотые ниточки — и буду продавать как «лимитированные винтажные шары»! Шучу, шучу... а может и нет!",
              [{ label: "Хаха, мы бы зашли!", onPick: () => hud.closeDialogue() }]
            )
          },
          {
            label: "Не колется сидеть в поезде?",
            onPick: () => hud.openDynamicDialogue(
              "Ёжик-продавец",
              "Я поэтому и стою у окошка! Один раз прислонился к бархатной занавеске — потом десять минут её с иголок отцеплял, как королевскую мантию!",
              [{ label: "Зато вид у окна лучший!", onPick: () => hud.closeDialogue() }]
            )
          }
        ]
      );
    } else if (near === "plyukhWagon" && quest.ch7Completed) { postCh7Dlg.openPlyukhPostCh7();
    } else if (near === "plyukhWagon" && quest.ch6Completed) { postCh6Dlg.openPlyukhPostCh6();
    } else if (near === "plyukhWagon" && quest.ch5Completed) { postCh5Dlg.openPlyukhPostCh5();
    } else if (near === "plyukhWagon" && quest.ch4Completed) { postCh4Dlg.openPlyukhPostCh4();
    } else if (near === "plyukhWagon" && quest.ch3Completed) { postCh3Dlg.openPlyukhCh3();
    } else if (near === "plyukhWagon") {
      const hasPenguinHat = me.hat === "penguin";
      hud.openDynamicDialogue(
        "Пингвин Плюх",
        hasPenguinHat
          ? "О! Вы в шапке пингвиньей делегации! Позвольте пожать крыло, коллега — ёлочка в этом вагоне достойна десяти баллов из десяти!"
          : "Здравствуйте! Я тут изучаю ледяной колокольчик на ёлке. Кстати, кот на диване очень серьёзно следит, чтобы я не приближался к его подушке.",
        [
          {
            label: "Как вам поездка после ярмарки?",
            onPick: () => hud.openDynamicDialogue(
              "Пингвин Плюх",
              "Превосходно! Ни одного сугроба, в который можно случайно нырнуть вверх лапками. Хотя, признаться, снег на ярмарке был отменный!",
              [{ label: "Рады, что вы с нами, Плюх!", onPick: () => hud.closeDialogue() }]
            )
          }
        ]
      );
    } else if (near === "tree") {
      const ornText = quest.ornaments.length
        ? "На ветках сияют ваши игрушки: " + quest.ornaments.join(", ") + "!"
        : "Маленькая пушистая ёлочка в резной кадке. Здесь будет место для ёлочных игрушек со станций!";
      const treeChoices = [];
      if (quest.ch2Completed) {
        treeChoices.push({
          label: "Тихонько звякнуть ледяным колокольчиком 🔔",
          onPick: () => {
            audio.crystalBell();
            passengerScene.spawnSparkler(212, 76, true);
            hud.showToast("Хрустальный перезвон разнёсся по вагону ✨");
            hud.closeDialogue();
          }
        });
      }
      treeChoices.push({ label: "Полюбоваться огоньками", onPick: () => hud.closeDialogue() });
      hud.openDynamicDialogue("Вагонная ёлочка", ornText, treeChoices);
    } else {
      hud.showToast("Подойди к ёлочке, столику с бенгальскими огнями или к дверям вагонов");
    }
  } else if (currentSceneName === "tail_deck") {
    const near = tailScene.getNearestSpot(me);
    if (near === "doorBack") transitionToCar("passenger_car", "left", "Пассажирский вагон");
    else if (near === "potapTail") { if (quest.ch7Completed) postCh7Dlg.openPotapPostCh7(); else if (quest.ch6Completed) postCh6Dlg.openPotapPostCh6(); else if (quest.ch5Completed) postCh5Dlg.openPotapPostCh5(); else if (quest.ch4Completed) postCh4Dlg.openPotapPostCh4(); else postCh3Dlg.openPotapTail(); }
    else if (near === "barnabasTail") { if (quest.ch7Completed) postCh7Dlg.openBarnabasPostCh7(); else postCh6Dlg.openBarnabasTail(); }
    else if (near === "shkiperTail") { if (quest.ch7Completed) postCh7Dlg.openShkiperPostCh7(); else postCh6Dlg.openShkiperTail(); }
    else if (near === "timofey") {
      if (!requirePartnerHere()) return;
      let tailText = "Хорошо здесь, свежо... Стук колёс, звёзды, снег. Ну что, подъезжаем к станции «Пряничный переулок»?";
      const tailChoices = [
        { label: "Постоим ещё чуть-чуть, посмотрим на звёзды", onPick: closeImportantDialogue },
      ];
      if (!quest.ch1Completed) {
        tailChoices.push({
          label: "Едем дальше — к станции «Пряничный переулок»!",
          onPick: () => {
            closeImportantDialogue();
            audio.trainWhistle();
            coop.send({ type: "scene_force", scene: "ch1_lane", entrySide: "train" });
            transitionToCar("ch1_lane", "train", "Станция «Пряничный переулок»!");
          }
        });
      } else if (!quest.ch2Completed) {
        tailText = "Хорошо здесь, свежо... Стук колёс, звёзды, снег. Впереди уже мелькают огоньки станции «Ночная ярмарка» — выходим погулять?";
        tailChoices.push({
          label: "Едем к станции «Ночная ярмарка»! 🎡",
          onPick: () => {
            closeImportantDialogue();
            audio.trainWhistle();
            coop.send({ type: "scene_force", scene: "ch2_fair", entrySide: "train" });
            transitionToCar("ch2_fair", "train", "Станция «Ночная ярмарка»!");
          }
        });
      } else if (!quest.ch3Completed) {
        tailText = "Слышите тишину? Мы поднялись высоко в горы — впереди станция «Снежный маяк на перевале», но на путях густой туман. Выходим погулять?";
        tailChoices.push({
          label: "Едем к станции «Снежный маяк на перевале»! ✨",
          onPick: () => {
            closeImportantDialogue();
            audio.trainWhistle();
            coop.send({ type: "scene_force", scene: "ch3_pass", entrySide: "train" });
            transitionToCar("ch3_pass", "train", "Станция «Снежный маяк на перевале»!");
          }
        });
      } else if (!quest.ch4Completed) {
        tailText = "Впереди сквозь еловый лес светятся флажки и тёплые окна — станция «Почтовое отделение «Снежинка»»! Там всегда вкусно пахнет сургучом и хвоей. Выходим погулять?";
        tailChoices.push({
          label: "Едем к станции «Почтовое отделение «Снежинка»»! ✉️",
          onPick: () => {
            closeImportantDialogue();
            audio.trainWhistle();
            coop.send({ type: "scene_force", scene: "ch4_post_yard", entrySide: "train" });
            transitionToCar("ch4_post_yard", "train", "Станция «Почтовое отделение «Снежинка»»!");
          }
        });
      } else if (!quest.ch5Completed) {
        tailText = "Чувствуете тёплый аромат хвои и мандаринов? Впереди станция «Горячие источники у Пихтового склона» — там мой двоюродный брат Парыч держит зимние купальни! Выходим погреться?";
        tailChoices.push({
          label: "Едем к станции «Горячие источники у Пихтового склона»! 🍊",
          onPick: () => {
            closeImportantDialogue();
            audio.trainWhistle();
            coop.send({ type: "scene_force", scene: "ch5_springs", entrySide: "train" });
            transitionToCar("ch5_springs", "train", "Станция «Горячие источники у Пихтового склона»!");
          }
        });
      } else if (!quest.ch6Completed) {
        tailText = "Впереди сквозь северное сияние видны мачты старого парусника и огни пристани — станция «Замёрзший порт «Тихая бухта»»! Говорят, там капитан Барнабас пускает хрустальные пузыри. Выходим?";
        tailChoices.push({
          label: "Едем к станции «Замёрзший порт «Тихая бухта»»! ⚓",
          onPick: () => {
            closeImportantDialogue();
            audio.trainWhistle();
            coop.send({ type: "scene_force", scene: "ch6_port", entrySide: "train" });
            transitionToCar("ch6_port", "train", "Станция «Замёрзший порт «Тихая бухта»»!");
          }
        });
      } else if (!quest.ch7Completed) {
        tailText = "Слышите музыку и запах карамельного попкорна среди сосен? Впереди станция «Лесной театр под открытым небом» — там начинается зимняя премьера! Выходим?";
        tailChoices.push({
          label: "Едем к станции «Лесной театр под открытым небом»! 🎭",
          onPick: () => {
            closeImportantDialogue();
            audio.trainWhistle();
            coop.send({ type: "scene_force", scene: "ch7_theater", entrySide: "train" });
            transitionToCar("ch7_theater", "train", "Станция «Лесной театр под открытым небом»!");
          }
        });
      } else {
        tailText = "Все попутчики в сборе, ёлка сияет всеми игрушками, а впереди уже видны огни конечной «Станции 00:00». Прибываем?";
        tailChoices.push({
          label: "Едем на конечную «Станцию 00:00»! ⭐",
          onPick: () => {
            closeImportantDialogue();
            coop.send({ type: "world_fx", kind: "ch8_arrival" });
            audio.setBgmTrack("ch8_arrival");
            ch8ArrivalScene.start();
          }
        });
      }
      openImportantDialogue("Проводник Тимофей (барсук)", tailText, tailChoices, "top");
    }
    else if (near === "sparklers") {
      me.sparklerT = 5.0;
      if (!soloMode && players[1 - activeIdx]) players[1 - activeIdx].sparklerT = 5.0;
      const spRes = tailScene.spawnSparkler(me.x + me.dir * 7, me.y - 22, true);
      coop.send({ type: "sparkler", dur: 5.0 });
      coop.send({ type: "world_fx", kind: "tail_star", santa: Boolean(spRes && spRes.santaTriggered) });
      audio.sparklerIgnite();
      hud.showToast("Зажгли бенгальский огонь на площадке! ✨");
    } else {
      hud.showToast("Подойди к Тимофею, столику с бенгальскими огнями или к двери назад");
    }
  } else if (currentSceneName === "ch1_lane") {
    const near = ch1LaneScene.getNearestSpot(me);
    if (near === "timofey") talkToTimofeyCh1();
    else if (near === "snowmen") talkToSnowmen();
    else if (near === "doorBakery") transitionToCar("ch1_bakery", null, "Пряничная пекарня — пахнет корицей!");
    else if (near === "doorToyshop") transitionToCar("ch1_toyshop", null, "Магазин ёлочных игрушек ✨");
    else if (near === "boatLeft" || near === "boatRight") {
      quest.hasBoat = true;
      syncQuest();
      audio.chime(783.99, 0.22);
      hud.showToast("Подобрали старенький игрушечный кораблик! ⛵");
    } else if (near === "shrekHouse") {
      audio.chime(523.25, 0.2);
      hud.openDynamicDialogue(
        "Табличка у пня",
        "«ОСТОРОЖНО: ОГР!» — криво вырезано на дощечке, но из приоткрытой двери пахнет тёплой похлёбкой и еловыми шишками.",
        [
          {
            label: "Заглянуть в щёлку двери",
            onPick: () => {
              audio.chime(440, 0.18);
              hud.openDynamicDialogue(
                "Голос из-за двери",
                "Эй! Что вы забыли на моём зимнем болоте?! Ладно-ладно, с наступающим 2027-м… только в сугроб не падайте!",
                [{ label: "С праздником! Тихо отойти", onPick: () => hud.closeDialogue() }],
                "top"
              );
            },
          },
          { label: "Оставить хозяина в покое", onPick: () => hud.closeDialogue() },
        ],
        "top"
      );
    } else if (near && near.startsWith("lamp_")) {
      const idx = Number(near.slice(5));
      quest.lampsLit[idx] = true;
      syncQuest();
      audio.chime(659.25 + idx * 40, 0.18);
      const litCount = quest.lampsLit.filter(Boolean).length;
      hud.showToast(`Зажжён леденцовый фонарь (${litCount}/5) ✨`);
    } else {
      hud.showToast("Подойди к снеговикам, фонарю или двери домика. А на пруду что-то покачивается вдалеке... (Q — снежок)");
    }
  } else if (currentSceneName === "ch1_bakery") {
    const near = ch1BakeryScene.getNearestSpot(me);
    if (near === "doorExit") transitionToCar("ch1_lane", "bakery", "Пряничный переулок");
    else if (near === "cat") talkToCatBulochka();
    else if (near === "cookieTable") {
      hud.openDynamicDialogue(
        "Пекарь Имбирь",
        "Угощайтесь! Имбирные звёздочки только из печи — ещё тёплые, ароматные и хрустящие!",
        [
          {
            label: "Взять и съесть имбирное печенье 🍪",
            onPick: () => {
              hud.closeDialogue();
              const me = players[activeIdx];
              me.eatItem = "cookie"; me.eatT = 1.4;
              ch1BakeryScene.spawnCookieCrumbs(me.x + me.dir * 6, me.y);
              audio.chime(659.25, 0.16);
              setTimeout(() => audio.chime(783.99, 0.2), 140);
              hud.showToast("Хрум-хрум! Невероятно вкусное имбирное печенье 🍪✨");
            }
          },
          { label: "Попозже, спасибо!", onPick: () => hud.closeDialogue() }
        ]
      );
    }
    else if (near === "imbir") talkToImbir();
    else hud.showToast("В пекарне тепло и пахнет корицей...");
  } else if (currentSceneName === "ch1_toyshop") {
    const near = ch1ToyshopScene.getNearestSpot(me);
    if (near === "doorExit") transitionToCar("ch1_lane", "toyshop", "Пряничный переулок");
    else if (near === "toymaker") talkToToymaker();
    else hud.showToast("На полках поблёскивают ёлочные игрушки...");
  } else if (currentSceneName === "ch2_fair") {
    if (ch2FairScene.isFerrisRiding && ch2FairScene.isFerrisRiding()) {
      ch2FairScene.stopFerrisRide();
      coop.send({ type: "ferris_ride", active: false });
      audio.chime(523.25, 0.14);
      hud.showToast("Сошли с Колеса обозрения ✨");
      return;
    }
    if (ch2FairScene.isBenchSeated && ch2FairScene.isBenchSeated(activeIdx)) {
      ch2FairScene.toggleBench(activeIdx, players);
      audio.chime(440, 0.12);
      return;
    }
    if (ch2FairScene.isPlayerRiding(activeIdx)) {
      const res = ch2FairScene.toggleCarouselRide(activeIdx, players);
      coop.send({ type: "carousel_ride", horse: res.horse });
      audio.chime(523.25, 0.14);
      hud.showToast("Сошли с карусели!");
      return;
    }
    const near = ch2FairScene.getNearestSpot(me);
    if (near === "timofey") talkToTimofeyCh2();
    else if (near === "shooting") talkToShootingBooth();
    else if (near === "sweets") talkToSweetsStall();
    else if (near === "plyukh") talkToPlyukhFair();
    else if (near === "boss") talkToSparrowBoss();
    else if (near === "fairBench") {
      const seated = ch2FairScene.toggleBench(activeIdx, players);
      audio.chime(seated ? 587.33 : 440, 0.14);
      if (seated) hud.showToast("Присели на лавочку полюбоваться огнями ярмарки ✨");
    } else if (near === "ferrisWheel") {
      ch2FairScene.startFerrisRide();
      coop.send({ type: "ferris_ride", active: true });
      audio.auroraChime();
      hud.showToast("Поднимаемся на гигантском Колесе обозрения! ✨ (E — сойти)");
    } else if (near === "lanterns") {
      ch2FairScene.launchLantern(858, 114);
      coop.send({ type: "world_fx", kind: "ch2_lantern", x: 858, y: 114 });
      audio.chime(783.99, 0.22);
      hud.showToast("Бумажный фонарик уплыл к звёздам ✨");
    } else if (near === "carousel") {
      const res = ch2FairScene.toggleCarouselRide(activeIdx, players);
      if (res.riding) {
        coop.send({ type: "carousel_ride", horse: res.horse });
        audio.chime(659.25, 0.2);
        hud.showToast("Катаемся на карусели! 🎠");
      }
    } else if (near === "aglaya") talkToAglayaFair();
    else if (me.onIce) {
      me.spinT = 0.65;
      audio.crystalBell();
      (currentSceneName === "ch6_port" ? ch6PortScene : ch2FairScene).spawnBurst(me.x, me.y - 6, "#c7e9ff", 10);
    } else {
      hud.showToast("На ярмарке пахнет корицей и тихо кружится снег...");
    }
  } else if (currentSceneName === "ch3_pass") {
    ch3Dlg.handlePassInteract(me, activeIdx);
  } else if (currentSceneName === "ch3_cliff") {
    ensureCh3Modules();
    const near = ch3CliffScene.getNearestSpot(me);
    if (near === "cableCarBack") ch3Dlg.interactCliffCableCar();
    else if (near === "doorConsole") ch3Dlg.interactBooConsole();
    else if (near === "booDoor") ch3Dlg.interactBooDoor();
    else if (near === "cliffEdge") ch3Dlg.interactCliffEdge();
  } else if (currentSceneName === "ch3_lighthouse") {
    ch3Dlg.handleLighthouseInteract(me);
  } else if (currentSceneName === "ch4_post_yard") {
    const near = ch4PostYardScene.getNearestSpot(me);
    if (ch4PostYardScene.isSeated(activeIdx)) { ch4Dlg.interactBench(); }
    else if (ch4PostYardScene.isSledRider(activeIdx) || ch4PostYardScene.isSledPuller(activeIdx)) { ch4Dlg.interactSled(); }
    else if (near === "sled") ch4Dlg.interactSled();
    else if (near === "bench") ch4Dlg.interactBench();
    else if (near === "timofey") ch4Dlg.talkToTimofeyCh4();
    else if (near === "deerStatue") ch4Dlg.interactReindeer();
    else if (near === "mailboxes") ch4Dlg.interactMailboxes();
    else if (near === "doorPost") transitionToCar("ch4_post_office", "yard", "Почтовое отделение «Снежинка»");
    else if (near === "friendBox") ch4Dlg.interactWritingDesk();
    else if (near === "birdFeeder") ch4Dlg.interactBirdFeeder();
    else if (near === "bunny") ch4Dlg.interactShyBunny();
    else if (near === "crowPost") ch4Dlg.interactCrow();
    else hud.showToast("Прогуляйтесь по посёлку — загляните в деревянную почту, к оленю, кормушке или столбам!");
  } else if (currentSceneName === "ch5_springs") {
    const near = ch5SpringsScene.getNearestSpot(me);
    if (ch5SpringsScene.isInBath(activeIdx)) { ch5Dlg.interactBath(); }
    else if (ch5SpringsScene.isBenchSeated(activeIdx)) { ch5Dlg.interactBench(); }
    else if (near === "timofey") ch5Dlg.talkToTimofeyCh5();
    else if (near === "skyLanternStand") ch5Dlg.interactSkyLantern();
    else if (near === "parych") ch5Dlg.talkToParych();
    else if (near === "mandarinBowl") ch5Dlg.interactMandarinBowl();
    else if (near === "emaBoard") ch5Dlg.interactEmaBoard();
    else if (near === "pineMandarin") ch5Dlg.interactPineMandarin();
    else if (near === "fountain") ch5Dlg.interactFountain();
    else if (near === "chuteMandarin") ch5Dlg.interactChuteMandarin();
    else if (near === "spaBell") ch5Dlg.interactSpaBell();
    else if (near === "bathSpot") ch5Dlg.interactBath();
    else if (near === "yuzu") ch5Dlg.talkToYuzu();
    else if (near === "noFace") {
      audio.crystalBell();
      hud.openDynamicDialogue(
        "Безликий",
        "А... а... Он молча протягивает из-под тёмного плаща тёплый золотистый мандарин. Кажется, в этот раз самый настоящий — не растворится!",
        [
          {
            label: "Вежливо поклониться и взять 🍊",
            onPick: () => {
              audio.chime(659.25, 0.2);
              hud.showToast("Безликий довольно кивнул в пару горячих источников ✨");
              hud.closeDialogue();
            },
          },
          { label: "Просто посидеть рядом в тишине", onPick: () => hud.closeDialogue() },
        ],
        "top"
      );
    }
    else if (near === "bench") ch5Dlg.interactBench();
    else if (near === "snowCapy") ch5Dlg.interactSnowCapy();
    else if (near === "babyCapy") ch5Dlg.interactBabyCapy();
    else hud.showToast("Прогуляйтесь вдоль парящих фонариков — загляните к Парычу, купальням и Юдзу!");
  } else if (currentSceneName === "ch6_port") {
    const near = ch6PortScene.getNearestSpot(me);
    if (ch6PortScene.isBenchSeated(activeIdx)) ch6Dlg.interactPierBench();
    else if (near === "timofey") ch6Dlg.talkToTimofeyCh6();
    else if (near === "bottleLaunch") ch6Dlg.interactBottleLaunch();
    else if (near === "pierBench") ch6Dlg.interactPierBench();
    else if (near === "barnabas") ch6Dlg.talkToBarnabas();
    else if (near === "ropeLadder") transitionToCar("ch6_deck", "port", "Палуба парусника «Полярная звёздочка»");
    else if (near === "iceLantern") ch6Dlg.interactIceLantern();
    else if (near === "scratAcorn") {
      audio.crystalBell();
      hud.openDynamicDialogue(
        "Вмёрзший жёлудь",
        "В прозрачной глыбе льда блестит идеальный жёлудь. Лучше его не выковыривать — мало ли, вдруг вся бухта пойдёт трещинами!",
        [
          {
            label: "Осторожно постучать по льдине",
            onPick: () => {
              audio.chime(880, 0.14);
              hud.showToast("Где-то далеко на льдине насторожилась саблезубая белка… 🌰❄️");
              hud.closeDialogue();
            },
          },
          { label: "Не трогать от греха подальше", onPick: () => hud.closeDialogue() },
        ],
        "top"
      );
    }
    else if (near === "iceHole") ch6Dlg.interactIceHole();
    else if (near === "sailorSnowman") ch6Dlg.interactSailorSnowman();
    else if (near === "crabLantern") ch6Dlg.interactCrabLantern();
    else if (me.onIce) {
      me.spinT = 0.65;
      audio.crystalBell();
      ch6PortScene.spawnBurst(me.x, me.y - 6, "#c7e9ff", 10);
    }
  } else if (currentSceneName === "ch6_deck") {
    const near = ch6DeckScene.getNearestSpot(me);
    if (near === "deckSpyglass") ch6Dlg.interactDeckSpyglass();
    else if (near === "shkiper") ch6Dlg.talkToShkiper();
    else if (near === "ropeLadderExit") transitionToCar("ch6_port", "deck", "Пристань «Тихая бухта»");
    else if (near === "foghorn") ch6Dlg.interactFoghorn();
    else if (near === "mastLanterns") ch6Dlg.interactMastLanterns();
    else if (near === "shipBell") ch6Dlg.interactShipBell();
    else if (near === "shipWheel") ch6Dlg.interactShipWheel();
    else if (near === "cabinDoor") transitionToCar("ch6_cabin", "deck", "Каюта капитана");
  } else if (currentSceneName === "ch6_cabin") {
    const near = ch6CabinScene.getNearestSpot(me);
    if (near === "doorExit") transitionToCar("ch6_deck", "cabin", "Палуба «Полярной звёздочки»");
    else if (near === "brassStove") ch6Dlg.interactCabinStove();
    else if (near === "mapTable") ch6Dlg.interactCabinMap();
    else if (near === "cabinLantern") ch6Dlg.interactCabinLantern();
    else if (near === "nauticalGlobe") ch6Dlg.interactCabinGlobe();
  } else if (currentSceneName === "ch7_theater") {
    const near = ch7TheaterScene.getNearestSpot(me);
    if (ch7TheaterScene.isBenchSeated(activeIdx)) ch7Dlg.interactTheaterBench();
    else if (near === "timofey") ch7Dlg.talkToTimofeyCh7();
    else if (near === "ticketBooth") ch7Dlg.interactTicketBooth();
    else if (near === "posterKiosk") ch7Dlg.interactPosterKiosk();
    else if (near === "popcornCart") ch7Dlg.interactPopcornCart();
    else if (near === "photobooth") ch7Dlg.interactPhotobooth();
    else if (near === "gramophone") ch7Dlg.interactGramophone();
    else if (near === "lumen") ch7Dlg.talkToLumen();
    else if (near === "cocoaStall") ch7Dlg.interactCocoaStall();
    else if (near === "theaterBell") ch7Dlg.interactTheaterBell();
    else if (near === "arkady") ch7Dlg.talkToArkady();
    else if (near === "stageRope") ch7Dlg.interactStageRope();
    else if (near === "stageRamp") ch7Dlg.interactStageRamp();
    else if (near === "orchestraPit") ch7Dlg.interactOrchestraPit();
    else if (near === "spotlightSwitch") ch7Dlg.interactSpotlightSwitch();
    else if (near === "confettiCannon") ch7Dlg.interactConfettiCannon();
    else if (near === "theaterBench") ch7Dlg.interactTheaterBench();
    else if (near === "hotAirBalloon") ch7Dlg.interactHotAirBalloon();
  } else if (currentSceneName === "ch7_balloon") {
    const near = ch7BalloonScene.getNearestSpot(me);
    if (near === "lanternRail") ch7Dlg.interactBalloonLantern();
    else if (near === "burnerCord") ch7Dlg.interactBalloonBurner();
    else if (near === "skyScope") ch7Dlg.interactBalloonStars();
    else if (near === "descentRope") ch7Dlg.interactBalloonDescent();
  } else if (currentSceneName === "ch8_station") {
    ensureCh8Modules();
    const near = ch8StationScene.getNearestSpot(me);
    if (near === "enterHall") transitionToCar("ch8_hall", "station", "Зал воспоминаний и кино Люмена");
    else if (near === "enterSquare") transitionToCar("ch8_square", "station", "Главная праздничная площадь 00:00");
    else if (near === "enterOverlook") transitionToCar("ch8_overlook", "station", "Смотровая башня и терраса");
    else if (near === "platform934") { ch8StationScene.spawnBurst(206, 86, "#ffd978", 20); audio.chime(783.99, 0.16); transitionToCar("ch8_platform934", "station", "Платформа 9¾ ✨"); }
    else if (near === "timofey") ch8Dlg.talkToTimofeyCh8();
    else if (near === "clockTower") ch8Dlg.interactClockTower();
    else if (near === "letterBox") ch8Dlg.interactLetterBox();
    else if (near === "sparklerStand") ch8Dlg.interactSparklers();
    else if (near === "treeSwitch") ch8Dlg.interactTreeSwitch();
    else if (near === "giantTree") ch8Dlg.interactGiantTree();
    else if (near === "matilda") ch8Dlg.talkToMatilda();
    else if (near === "aglayaDance") ch8Dlg.interactAglayaDance();
    else if (near === "friendsRight") ch8Dlg.talkToFriendsRight();
    else if (near === "stationBench") {
      const sat = ch8StationScene.toggleBenchSit(activeIdx, players);
      audio.chime(sat ? 587.33 : 493.88, 0.14);
      hud.showToast(sat ? "Присели на лавочку на перроне «Станции 00:00» ✨" : "Встали с лавочки");
    }
  } else if (currentSceneName === "ch8_square") {
    ensureCh8Modules();
    const near = ch8SquareScene.getNearestSpot(me);
    if (near === "exitSouth") transitionToCar("ch8_station", "square", "Перрон «Станции 00:00»");
    else if (near === "giantTree") ch8Dlg.interactGiantTree();
    else if (near === "treeSwitch") ch8Dlg.interactTreeSwitch();
    else if (near === "feastLeft" || near === "feastCenter" || near === "feastRight") ch8Dlg.interactFeastTable();
    else if (near === "sparklerStand") ch8Dlg.interactSparklers();
    else if (near === "aglayaDance") ch8Dlg.interactAglayaDance();
    else if (near) ch8Dlg.talkToCompanion(near);
  } else if (currentSceneName === "ch8_hall") {
    ensureCh8Modules();
    const near = ch8HallScene.getNearestSpot(me);
    if (near === "exitDoor") transitionToCar("ch8_station", "hall", "Перрон «Станции 00:00»");
    else if (near && near.startsWith("painting")) ch8Dlg.interactPainting(parseInt(near.replace("painting", ""), 10) || 1);
    else if (near === "memoryAlley") ch8Dlg.interactMemoryAlley();
    else if (near === "cinemaScreen") ch8Dlg.interactCinemaScreen();
  } else if (currentSceneName === "ch8_feast") {
    ensureCh8Modules();
    const near = ch8FeastScene.getNearestSpot(me);
    if (near === "exitDoor") transitionToCar("ch8_station", "feast", "Главная площадь «Станция 00:00»");
    else if (near === "feastTable") ch8Dlg.interactFeastTable();
    else if (near === "borisYuzu") ch8Dlg.talkToBorisYuzu();
  } else if (currentSceneName === "ch8_overlook") {
    ensureCh8Modules();
    const near = ch8OverlookScene.getNearestSpot(me);
    if (ch8OverlookScene.isScopeOpen()) { ch8OverlookScene.toggleScope(false); ch8Platform934Scene.toggleScope(false); audio.chime(440, 0.12); }
    else if (ch8OverlookScene.isBenchSeated(activeIdx)) ch8Dlg.interactOverlookBench();
    else if (near === "exitDoor") transitionToCar("ch8_station", "overlook", "Перрон «Станции 00:00»");
    else if (near === "overlookScope") { ch8OverlookScene.toggleScope(true); audio.chime(783.99, 0.16); hud.showToast("Смотрим в латунный телескоп над долиной ✨ (E или клик — закрыть)"); }
    else if (near === "overlookBench") ch8Dlg.interactOverlookBench();
    else if (near === "lanternLaunch") ch8Dlg.interactLanternLaunch();
  } else if (currentSceneName === "ch8_platform934") {
    ensureCh8Modules();
    const near = ch8Platform934Scene.getNearestSpot(me);
    if (ch8Platform934Scene.isScopeOpen()) { ch8Platform934Scene.toggleScope(false); audio.chime(440, 0.12); }
    else if (ch8Platform934Scene.isBenchSeated(activeIdx)) ch8Dlg.interactPlatform934Bench(ch8Platform934Scene);
    else if (near === "exitArch") { ch8Platform934Scene.spawnBurst(42, 84, "#ffd978", 18); audio.chime(659.25, 0.14); transitionToCar("ch8_station", "platform934", "Перрон «Станции 00:00»"); }
    else if (near === "stationClock") ch8Dlg.interactPlatform934Clock();
    else if (near === "scheduleBoard") ch8Dlg.interactPlatform934Schedule();
    else if (near === "houseTrunk") ch8Dlg.interactPlatform934Trunk(ch8Platform934Scene);
    else if (near === "snowyOwl") ch8Dlg.interactPlatform934Owl(ch8Platform934Scene);
    else if (near === "hogwartsScope") { ch8Platform934Scene.toggleScope(true); audio.chime(783.99, 0.16); hud.showToast("Смотрим на зимний Хогвартс за Чёрным озером ✨ (E или клик — отойти)"); }
    else if (near === "castleBench") ch8Dlg.interactPlatform934Bench(ch8Platform934Scene);
    else if (near && near.startsWith("magicLamp")) ch8Dlg.interactPlatform934Lamp(ch8Platform934Scene, parseInt(near.replace("magicLamp", ""), 10) || 0);
  } else if (currentSceneName === "ch4_post_office") {
    const near = ch4PostOfficeScene.getNearestSpot(me);
    if (near === "doorExit") transitionToCar("ch4_post_yard", "office", "Посёлок станции «Снежинка»");
    else if (near === "nyusha") ch4Dlg.talkToNyusha();
    else if (near === "bulk") ch4Dlg.talkToBulk();
    else if (near === "strudelTable") ch4Dlg.interactStrudelTable();
    else if (near === "writeDesk") ch4Dlg.interactWritingDesk();
    else if (near === "conveyor") ch4Dlg.talkToNyusha();
    else hud.showToast("Поговорите с Нюшей и Бульком или подойдите к столику справа, чтобы написать письмо другу!");
  }
}

function triggerSip() {
  if (screenState !== "game" || paused || cutscene.isActive()) return;
  const p = players[activeIdx];
  if (!p.drink || p.sipsLeft <= 0) {
    hud.showToast("Кружка пуста — закажи горячий напиток у Шурика!");
    return;
  }
  if (p.sipT > 0.2) return;
  p.sipT = 1.15;
  p.sipsLeft -= 1;
  audio.chime(587.33 + (3 - p.sipsLeft) * 55, 0.15);
  if (currentSceneName === "dining_car") diningScene.spawnSteam(p.x + p.dir * 6, p.y - 25);
  coop.send({ type: "sip" });
  if (p.sipsLeft <= 0) hud.showToast("Вкуснота! Напиток выпит до дна ☕");
  else hud.showToast(`Тёплый глоток... осталось ещё ${p.sipsLeft}`);
}

function triggerSparkle() {
  if (screenState !== "game" || paused || cutscene.isActive() || currentSceneName === "prologue") return;
  const p = players[activeIdx];
  if (currentSceneName === "ch5_springs") {
    ch5SpringsScene.spawnBurst(p.x + p.dir * 7, p.y - 20, "#ffb84d", 8);
    audio.chime(740, 0.18);
    if (Math.abs(p.x - 1350) < 48 && !quest.ch5Mandarin3) {
      ensureCh5Modules();
      ch5Dlg.onWaveNearBabyCapy();
    }
  }
  if (currentSceneName === "ch7_balloon") {
    ch7BalloonScene.spawnSkySparkles(p.x, p.y - 16);
    audio.chime(880, 0.2);
  }
  if (currentSceneName === "ch6_port") {
    ch6PortScene.spawnBurst(p.x + p.dir * 7, p.y - 20, "#9ce8ff", 8);
    if (Math.abs(p.x - 1475) < 58 && !quest.ch6LanternCrabs) {
      ensureCh6Modules();
      ch6Dlg.onWaveNearCrabs();
    }
    return;
  }
  if (currentSceneName === "ch4_post_yard") {
    ch4PostYardScene.spawnBurst(p.x + p.dir * 7, p.y - 20, "#ffe28a", 8);
    audio.chime(740, 0.18);
    if (Math.abs(p.x - 920) < 46 && !quest.ch4Letter2) {
      ensureCh4Modules();
  ensureCh5Modules();
      ch4Dlg.onWaveNearBunny();
    }
    return;
  }
  const sc = getActiveScene();
  const other = players[1 - activeIdx];
  const close = !soloMode && Math.hypot(p.x - other.x, p.y - other.y) < 42;
  p.sparklerT = 5.0;
  if (close) other.sparklerT = 5.0;
  coop.send({ type: "sparkler", dur: 5.0 });
  if (sc.spawnSparkler) {
    const spRes = sc.spawnSparkler(p.x + p.dir * 7, p.y - 22, close || currentSceneName === "tail_deck");
    if (currentSceneName === "tail_deck") {
      coop.send({ type: "world_fx", kind: "tail_star", santa: Boolean(spRes && spRes.santaTriggered) });
    }
    if (close) sc.spawnSparkler(other.x + other.dir * 7, other.y - 22, false);
  }
  audio.sparklerIgnite();
  if (close) {
    hud.showToast(p.drink && other.drink ? "Чокнулись кружками и зажгли огни!" : "Зажгли бенгальские огни вдвоём! ✨");
  } else {
    hud.showToast(currentSceneName === "tail_deck" ? "Зажгли бенгальский огонь — искра улетела к звёздам! ✨" : "Зажгли бенгальский огонь! ✨");
  }
}

// Input
// Mouse position in logical 256x144 coordinates + Hold-Q Snowball Aiming (outdoors only!)
const mouse = { vx: 128, vy: 90 };
let aimingSnowball = false;

canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.vx = ((e.clientX - rect.left) / rect.width) * VIEW_W;
  mouse.vy = ((e.clientY - rect.top) / rect.height) * VIEW_H;
});

function computeSnowballAim(pl) {
  const targetX = mouse.vx + Math.floor(cam.x);
  const targetY = mouse.vy + Math.floor(cam.y || 0);
  const sx = pl.x + (targetX >= pl.x ? 7 : -7);
  const sy = pl.y - 17;
  const dx = targetX - sx;
  const dy = targetY - sy;
  const dist = Math.max(12, Math.hypot(dx, dy));
  const flightT = Math.max(0.28, Math.min(0.85, dist / 145));
  const vx = Math.max(-175, Math.min(175, dx / flightT));
  const vy = Math.max(-135, Math.min(60, (dy - 0.5 * 95 * flightT * flightT) / flightT));
  return { vx, vy, targetX, targetY };
}

function sendSnowballNet(sx, sy, aim, groundY = 132) {
  if (!soloMode && coop.hasPartner()) {
    coop.send({
      type: "snowball_throw",
      scene: currentSceneName,
      x: Math.round(sx), y: Math.round(sy),
      vx: Math.round(aim.vx), vy: Math.round(aim.vy),
      groundY: Math.round(groundY),
    });
  }
}

function throwAimedSnowball() {
  if (currentSceneName === "ch8_station" || currentSceneName === "ch8_square" || currentSceneName === "ch8_overlook" || currentSceneName === "ch8_platform934") {
    const me = players[activeIdx];
    const aim = computeSnowballAim(me);
    me.dir = aim.vx >= 0 ? 1 : -1;
    const sx = me.x + (aim.vx >= 0 ? 7 : -7), sy = me.y - 17, gy = me.y + 4;
    ch8Snowballs.push({ x: sx, y: sy, vx: aim.vx, vy: aim.vy, groundY: gy, ownerIdx: activeIdx, life: 1.5 });
    sendSnowballNet(sx, sy, aim, gy);
    audio.chime(660, 0.09);
    return;
  }
  if (currentSceneName === "ch7_theater") {
    const me = players[activeIdx];
    const aim = computeSnowballAim(me);
    me.dir = aim.vx >= 0 ? 1 : -1;
    ch7Snowballs.push({ x: me.x + (aim.vx >= 0 ? 7 : -7), y: me.y - 17, vx: aim.vx, vy: aim.vy, ownerIdx: activeIdx, life: 1.4 });
    sendSnowballNet(me.x + (aim.vx >= 0 ? 7 : -7), me.y - 17, aim, me.y + 4);
    audio.chime(620, 0.09);
    return;
  }
  if (currentSceneName === "ch6_port") {
    const me = players[activeIdx];
    const aim = computeSnowballAim(me);
    me.dir = aim.vx >= 0 ? 1 : -1;
    ch6Snowballs.push({ x: me.x + (aim.vx >= 0 ? 7 : -7), y: me.y - 17, vx: aim.vx, vy: aim.vy, ownerIdx: activeIdx, life: 1.4 });
    sendSnowballNet(me.x + (aim.vx >= 0 ? 7 : -7), me.y - 17, aim, me.y + 4);
    audio.chime(620, 0.09);
    return;
  }
  if (currentSceneName === "ch5_springs") {
    const me = players[activeIdx];
    const aim = computeSnowballAim(me);
    me.dir = aim.vx >= 0 ? 1 : -1;
    ch5Snowballs.push({ x: me.x + (aim.vx >= 0 ? 7 : -7), y: me.y - 17, vx: aim.vx, vy: aim.vy, ownerIdx: activeIdx, life: 1.4 });
    sendSnowballNet(me.x + (aim.vx >= 0 ? 7 : -7), me.y - 17, aim, me.y + 4);
    audio.chime(660, 0.09);
    return;
  }
  if (currentSceneName === "ch4_post_yard") {
    const me = players[activeIdx];
    const aim = computeSnowballAim(me);
    me.dir = aim.vx >= 0 ? 1 : -1;
    ch4Snowballs.push({
      x: me.x + (aim.vx >= 0 ? 7 : -7),
      y: me.y - 17,
      vx: aim.vx, vy: aim.vy,
      ownerIdx: activeIdx, life: 1.4,
    });
    sendSnowballNet(me.x + (aim.vx >= 0 ? 7 : -7), me.y - 17, aim, me.y + 4);
    audio.chime(660, 0.09);
    return;
  }
  if (currentSceneName === "ch3_pass" || currentSceneName === "ch3_cliff") {
    const me = players[activeIdx];
    const aim = computeSnowballAim(me);
    me.dir = aim.vx >= 0 ? 1 : -1;
    ch3Snowballs.push({
      x: me.x + (aim.vx >= 0 ? 7 : -7),
      y: me.y - 17,
      vx: aim.vx, vy: aim.vy,
      ownerIdx: activeIdx, life: 1.4,
    });
    sendSnowballNet(me.x + (aim.vx >= 0 ? 7 : -7), me.y - 17, aim, me.y + 4);
    audio.chime(660, 0.09);
    return;
  }
  if (currentSceneName === "ch2_fair") {
    const me = players[activeIdx];
    const aim = computeSnowballAim(me);
    me.dir = aim.vx >= 0 ? 1 : -1;
    ch2Snowballs.push({
      x: me.x + (aim.vx >= 0 ? 7 : -7),
      y: me.y - 17,
      vx: aim.vx, vy: aim.vy,
      ownerIdx: activeIdx, life: 1.4,
    });
    sendSnowballNet(me.x + (aim.vx >= 0 ? 7 : -7), me.y - 17, aim, me.y + 4);
    audio.chime(660, 0.09);
    return;
  }
  if (currentSceneName !== "ch1_lane") return;
  const me = players[activeIdx];
  const aim = computeSnowballAim(me);
  me.dir = aim.vx >= 0 ? 1 : -1;
  sendSnowballNet(me.x + (aim.vx >= 0 ? 7 : -7), me.y - 17, aim, 128);
  ch1LaneScene.spawnSnowball(
    me,
    () => audio.chime(660, 0.09),
    (bx, atShore) => {
      syncQuest();
      audio.chime(atShore ? 783.99 : 587.33, 0.18);
      if (atShore) hud.showToast("Кораблик прибило к берегу! ⛵");
    },
    aim,
    (hitPl) => {
      audio.chime(440, 0.12);
      hud.showToast(`Прямое попадание снежком в ${hitPl.name}! ❄️`);
    }
  );
}

const keys = {};
window.addEventListener("keydown", (e) => {
  const _ae = document.activeElement;
  if (_ae && (_ae.tagName === "INPUT" || _ae.tagName === "TEXTAREA" || _ae.isContentEditable)) {
    if (e.key === "Escape") _ae.blur();
    return;
  }
  if (isLetterModalOpen() && e.key !== "Escape") return;
  const k = e.key.toLowerCase();
  const inInput = document.activeElement && document.activeElement.tagName === "INPUT";
  if (k === "escape") {
    if (!document.getElementById("savesOverlay").classList.contains("hidden")) { hud.closeSavesModal(true, screenState); return; }
    if (screenState !== "game") return;
    if (marshmallowGame.isActive()) { marshmallowGame.stop(); hud.showToast("Мини-игра завершена"); return; }
    if (lighthouseGame.isActive()) {
    if ((k === " " || k === "e" || k === "у") && !e.repeat) { e.preventDefault(); lighthouseGame.triggerPulse(activeIdx); }
    return;
  }
  if (shootingGame.isActive()) { shootingGame.stop(); hud.showToast("Тир завершён"); return; }
    if (spyglassViewOpen || deckSpyglassViewOpen || (currentSceneName === "ch8_overlook" && ch8OverlookScene.isScopeOpen()) || (currentSceneName === "ch8_platform934" && ch8Platform934Scene.isScopeOpen()) || (currentSceneName === "ch2_fair" && ch2FairScene.isFerrisRiding && ch2FairScene.isFerrisRiding())) { spyglassViewOpen = false; deckSpyglassViewOpen = false; ch8OverlookScene.toggleScope(false); ch8Platform934Scene.toggleScope(false); if (ch2FairScene.stopFerrisRide) ch2FairScene.stopFerrisRide(); return; }
    if (isLetterModalOpen()) { closeLetterModal(); return; }
    if (postGame.isActive()) { postGame.stop(); hud.showToast("Вышли из сортировки"); return; }
    if (curlingGame.isActive()) { curlingGame.stop(); hud.showToast("Вышли из кёрлинга"); return; }
    if (fishingGame.isActive()) { fishingGame.stop(); hud.showToast("Завершили рыбалку"); return; }
    if (bubblesGame.isActive()) { bubblesGame.stop(); hud.showToast("Завершили игру с пузырями"); return; }
    if (fireworksGame.isActive()) {
    if (e.key >= "1" && e.key <= "5") { e.preventDefault(); fireworksGame.setShape(parseInt(e.key, 10) - 1); }
    return;
  }
  if (orchestraGame.isActive()) { orchestraGame.stop(); hud.showToast("Вышли из оркестровой ямы"); return; }
    if (isWishModalOpen()) { closeWishModal(); return; }
    if (ch8ArrivalScene.isActive()) { ch8ArrivalScene.skip(); return; }
    if (fireworksGame.isActive()) { fireworksGame.stop(); return; }
    if (isPhotoModalOpen()) { closePhotobooth(); return; }
    if (lighthouseGame.isActive()) { lighthouseGame.stop(); hud.showToast("Спустились с купола маяка"); return; }
    if (hud.isTicketOpen()) { hud.confirmTicket(); return; }
    if (hud.isDialogueOpen() && !cutscene.isActive()) { hud.closeDialogue(); return; }
    if (hud.isWardrobeOpen()) { hud.toggleWardrobe(false); return; }
    if (hud.isHelpOpen()) { hud.toggleHelp(false); return; }
    setPaused(!paused);
    return;
  }
  if (inInput) return;
  if (e.key === "F9" || ((e.ctrlKey || e.metaKey) && e.shiftKey && (k === "d" || k === "в"))) { e.preventDefault(); toggleDebug(); return; }
  if (screenState !== "game" || paused) return;

  // Confirm golden ticket popup with Enter / Space / 1 / E
  if (hud.isTicketOpen()) {
    if (k === "enter" || k === " " || k === "1" || k === "e" || k === "у") {
      e.preventDefault();
      hud.confirmTicket();
    }
    return;
  }

  // Numeric keys 1..9 pick dialogue choices in any keyboard layout
  if (hud.isDialogueOpen()) {
    let num = 0;
    if (/^Digit[1-9]$/.test(e.code)) num = Number(e.code.slice(5));
    else if (/^Numpad[1-9]$/.test(e.code)) num = Number(e.code.slice(6));
    else if (/^[1-9]$/.test(e.key)) num = Number(e.key);
    if (num >= 1 && hud.pickDialogueChoiceByNumber(num)) {
      e.preventDefault();
      return;
    }
    if (k === "enter" || k === " " || k === "e" || k === "у") {
      if (hud.pickDialogueChoiceByNumber(1)) { e.preventDefault(); return; }
    }
    return;
  }

  if (cutscene.isActive()) return;
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
  keys[k] = true;
  if (lighthouseGame.isActive()) {
    if ((k === " " || k === "e" || k === "у") && !e.repeat) {
      e.preventDefault();
      lighthouseGame.triggerPulse(activeIdx);
    }
    return;
  }
  if (shootingGame.isActive()) {
    if (k === " " || k === "q" || k === "й" || k === "enter") { e.preventDefault(); shootingGame.fire(); }
    return;
  }
  if (k === " " && (currentSceneName === "ch2_fair" || currentSceneName === "ch6_port") && players[activeIdx].onIce && !getActiveScene().getNearestSpot(players[activeIdx])) {
    const me = players[activeIdx];
    me.spinT = 0.65;
    audio.crystalBell();
    ch2FairScene.spawnBurst(me.x, me.y - 6, "#c7e9ff", 10);
    return;
  }
  if (isLetterModalOpen()) return;
  if (curlingGame.isActive()) {
    if (k === " " && !e.repeat) { e.preventDefault(); curlingGame.beginCharge(); }
    return;
  }
  if (fishingGame.isActive()) {
    if ((k === " " || k === "e" || k === "у") && !e.repeat) { e.preventDefault(); fishingGame.triggerPull(); }
    return;
  }
  if (bubblesGame.isActive()) {
    if (k === " " && !e.repeat) { e.preventDefault(); bubblesGame.popNearest(); }
    return;
  }
  if (isPhotoModalOpen()) return;
  if (orchestraGame.isActive()) {
    if (!e.repeat) {
      if (k === "a" || k === "ф" || k === "arrowleft") { e.preventDefault(); orchestraGame.hitLane(0); }
      else if (k === "s" || k === "ы" || k === "arrowdown" || k === " ") { e.preventDefault(); orchestraGame.hitLane(1); }
      else if (k === "d" || k === "в" || k === "arrowright") { e.preventDefault(); orchestraGame.hitLane(2); }
    }
    return;
  }
  if (postGame.isActive()) {
    if (k === "a" || k === "ф" || k === "arrowleft") { e.preventDefault(); postGame.sortAction("left"); }
    else if (k === "d" || k === "в" || k === "arrowright") { e.preventDefault(); postGame.sortAction("right"); }
    return;
  }
  if (spyglassViewOpen || deckSpyglassViewOpen) { if (k === "e" || k === "у" || k === " " || k === "escape") { spyglassViewOpen = false; deckSpyglassViewOpen = false; } return; }
  if ((k === "e" || k === "у" || k === " ") && !e.repeat) triggerInteract();
  if (k === "c" || k === "с") triggerSip();
  if (k === "f" || k === "а") triggerSparkle();
  if (k === "q" || k === "й") {
    if (currentSceneName === "ch1_lane" || currentSceneName === "ch2_fair" || currentSceneName === "ch3_pass" || currentSceneName === "ch3_cliff" || currentSceneName === "ch4_post_yard" || currentSceneName === "ch5_springs" || currentSceneName === "ch6_port" || currentSceneName === "ch7_theater" || currentSceneName === "ch8_station" || currentSceneName === "ch8_square" || currentSceneName === "ch8_overlook" || currentSceneName === "ch8_platform934") {
      aimingSnowball = true;
      const aim = computeSnowballAim(players[activeIdx]);
      players[activeIdx].dir = aim.vx >= 0 ? 1 : -1;
    } else if (!e.repeat) {
      hud.showToast("Снежки можно лепить только на улице!");
    }
  }
  if (k === "h" || k === "р") hud.toggleHelp();
});
window.addEventListener("keyup", (e) => {
  const k = e.key.toLowerCase();
  keys[k] = false;
  if (curlingGame.isActive() && k === " ") { curlingGame.releaseThrow(); }
  if ((k === "q" || k === "й") && aimingSnowball) {
    aimingSnowball = false;
    if (screenState === "game" && !paused && !hud.isDialogueOpen() && !cutscene.isActive()) {
      throwAimedSnowball();
    }
  }
});

canvas.addEventListener("contextmenu", (e) => {
  if (postGame.isActive()) {
    e.preventDefault();
  }
});
canvas.addEventListener("mouseup", (e) => {
  if (curlingGame.isActive() && e.button === 0) { e.preventDefault(); curlingGame.releaseThrow(); }
});
canvas.addEventListener("mousedown", (e) => {
  if (curlingGame.isActive() && e.button === 0) { e.preventDefault(); curlingGame.beginCharge(); return; }
  if (!postGame.isActive()) return;
  if (e.button === 0) {
    e.preventDefault();
    postGame.sortAction("left");
  } else if (e.button === 2) {
    e.preventDefault();
    postGame.sortAction("right");
  }
});
canvas.addEventListener("click", (e) => {
  if (spyglassViewOpen || deckSpyglassViewOpen || (currentSceneName === "ch8_overlook" && ch8OverlookScene.isScopeOpen()) || (currentSceneName === "ch8_platform934" && ch8Platform934Scene.isScopeOpen()) || (currentSceneName === "ch2_fair" && ch2FairScene.isFerrisRiding && ch2FairScene.isFerrisRiding())) { spyglassViewOpen = false; deckSpyglassViewOpen = false; ch8OverlookScene.toggleScope(false); ch8Platform934Scene.toggleScope(false); if (ch2FairScene.stopFerrisRide) ch2FairScene.stopFerrisRide(); return; }
  if (postGame.isActive() || curlingGame.isActive()) return;
  if (fishingGame.isActive()) { fishingGame.triggerPull(); return; }
  if (ch8ArrivalScene.isActive()) { ch8ArrivalScene.skip(); return; }
  if (fireworksGame.isActive()) {
    const rect = canvas.getBoundingClientRect();
    const vx = ((e.clientX - rect.left) / rect.width) * VIEW_W;
    const vy = ((e.clientY - rect.top) / rect.height) * VIEW_H;
    fireworksGame.handleClick(vx, vy);
    return;
  }
  if (orchestraGame.isActive()) {
    const rect = canvas.getBoundingClientRect();
    const vx = ((e.clientX - rect.left) / rect.width) * VIEW_W;
    orchestraGame.handleClick(vx);
    return;
  }
  if (bubblesGame.isActive()) {
    const rect = canvas.getBoundingClientRect();
    const vx = ((e.clientX - rect.left) / rect.width) * VIEW_W;
    const vy = ((e.clientY - rect.top) / rect.height) * VIEW_H;
    bubblesGame.handleClick(vx, vy);
    return;
  }
  if (shootingGame.isActive()) { shootingGame.fire(); return; }
  if (lighthouseGame.isActive()) {
    const rect = canvas.getBoundingClientRect();
    const vx = ((e.clientX - rect.left) / rect.width) * VIEW_W;
    const vy = ((e.clientY - rect.top) / rect.height) * VIEW_H;
    lighthouseGame.handleClick(vx, vy, activeIdx);
    return;
  }
  if (screenState !== "game" || paused || hud.isDialogueOpen() || cutscene.isActive()) return;
  const rect = canvas.getBoundingClientRect();
  const vx = ((e.clientX - rect.left) / rect.width) * VIEW_W;
  const vy = ((e.clientY - rect.top) / rect.height) * VIEW_H;
  const wx = vx + Math.floor(cam.x);
  if (currentSceneName === "tail_deck" && vy < 82) {
    const starRes = tailScene.launchShootingStar(true);
    coop.send({ type: "world_fx", kind: "tail_star", santa: Boolean(starRes && starRes.santaTriggered) });
    audio.chime(880, 0.16);
    return;
  }
  if (currentSceneName === "dining_car") {
    if (wx > 56 && wx < 130 && vy > 62 && vy < 120) {
      players[activeIdx].targetX = diningScene.npcs.boris.interactX;
      players[activeIdx].targetY = diningScene.npcs.boris.interactY;
      if (Math.hypot(players[activeIdx].x - diningScene.npcs.boris.interactX, players[activeIdx].y - diningScene.npcs.boris.interactY) < diningScene.npcs.boris.radius) triggerInteract();
      return;
    }
    if (wx > 280 && wx < 350 && vy > 62 && vy < 116) {
      players[activeIdx].targetX = diningScene.npcs.shurik.interactX;
      players[activeIdx].targetY = diningScene.npcs.shurik.interactY;
      if (Math.hypot(players[activeIdx].x - diningScene.npcs.shurik.interactX, players[activeIdx].y - diningScene.npcs.shurik.interactY) < diningScene.npcs.shurik.radius) triggerInteract();
      return;
    }
  }
  const _sc = getActiveScene(); const cl = _sc.clampWalkable(wx, (_sc.worldHeight > VIEW_H) ? (vy + Math.floor(cam.y || 0)) : Math.max(118, vy));
  players[activeIdx].targetX = cl.x;
  players[activeIdx].targetY = cl.y;
});

// Touch pad bindings
function bindHold(id, key) {
  const el = document.getElementById(id);
  const on = () => { keys[key] = true; }, off = () => { keys[key] = false; };
  el.addEventListener("mousedown", on); el.addEventListener("mouseup", off); el.addEventListener("mouseleave", off);
  el.addEventListener("touchstart", (e) => { e.preventDefault(); on(); }, { passive: false }); el.addEventListener("touchend", off);
}
bindHold("padLeft", "arrowleft");
bindHold("padRight", "arrowright");
document.getElementById("padTalk").addEventListener("click", triggerInteract);
document.getElementById("padSip").addEventListener("click", triggerSip);
document.getElementById("padSpark").addEventListener("click", triggerSparkle);
document.getElementById("padSnow").addEventListener("click", () => {
  if (currentSceneName === "ch1_lane" || currentSceneName === "ch2_fair" || currentSceneName === "ch3_pass" || currentSceneName === "ch3_cliff" || currentSceneName === "ch4_post_yard" || currentSceneName === "ch5_springs" || currentSceneName === "ch6_port" || currentSceneName === "ch7_theater" || currentSceneName === "ch8_station" || currentSceneName === "ch8_square" || currentSceneName === "ch8_overlook" || currentSceneName === "ch8_platform934") throwAimedSnowball();
  else hud.showToast("Снежки можно лепить только на улице!");
});


const NPC_SNOWBALL_REACTIONS = {
  timofey:     "Тимофей отряхнул фуражку: «Ого, меткий бросок!» ❄️",
  snowmen:     "Хруст и Сугроб обрадовались: «О, свежий снег! Ещё!» ⛄",
  bunny:       "Зайчонок весело подпрыгнул и спрятался за ушами! 🐰❄️",
  plyukh:      "Плюх поправил бабочку: «Восемь из десяти за пушистость снежка!» 🐧",
  aglaya:      "Аглая рассмеялась и стряхнула снежинки с шарманки! 🦊❄️",
  aglayaDance: "Аглая рассмеялась и стряхнула снежинки с шарманки! 🦊❄️",
  potap:       "Потап зевнул и поймал снежок лапой: «Освежает...» 🐻‍❄️❄️",
  imbir:       "Имбирь ахнул: «Ой, чуть в глазурь не попали!» 🍪❄️",
  boris:       "Борис фыркнул и стряхнул снег с рогов: «Неплохо!» 🦌❄️",
  yuzu:        "Юдзу невозмутимо удержал мандаринку на голове! 🍊❄️",
  hedgehog:    "Ёжик фыркнул и прикрыл свой кораблик! 🦔❄️",
  bulochka:    "Кот Булочка возмущённо мяукнул и отряхнул хвост! 🐱❄️",
  nyusha:      "Нюша захихикала: «Почта принимает только письма, не снежки!» ✉️❄️",
  bulk:        "Булёк радостно гавкнул и поймал снежок носом! 🐶❄️",
  barnabas:    "Капитан Барнабас расхохотался: «Свистать всех наверх, снежный шторм!» ⚓❄️",
  shkiper:     "Чайка Шкипер взмахнула крыльями: «Кр-ря! Мимо не пролетишь!» 🐦❄️",
  arkady:      "Аркадий щёлкнул затвором: «Отличный кадр в полёте!» 📸❄️",
  lumen:       "Люмен поймал снежок в луч фонарика — он засверкал! 🔦❄️",
  matilda:       "Матильда улыбнулась: «Вот это зимнее настроение!» ❄️",
  snowyOwl:      "Полярная сова ухнула и стряхнула снежинки с крыльев! 🦉❄️",
  wizardSnowman: "Снеговик-волшебник поправил шляпу и рассыпал золотые искры! ⛄✨",
};

function checkSnowballCharacterHit(sb, sceneObj) {
  const other = players[1 - (sb.ownerIdx ?? activeIdx)];
  if (!soloMode && other && !other.hidden && Math.hypot(sb.x - other.x, sb.y - (other.y - 14)) < 12) {
    if (sceneObj && sceneObj.spawnBurst) sceneObj.spawnBurst(sb.x, sb.y, "#dce9f7", 12);
    audio.chime(440, 0.12);
    hud.showToast(`Прямое попадание снежком в ${other.name}! ❄️`);
    return true;
  }
  const npcList = sceneObj && typeof sceneObj.getNpcHitboxes === "function" ? sceneObj.getNpcHitboxes() : null;
  if (npcList) {
    for (const n of npcList) {
      if (Math.hypot(sb.x - n.x, sb.y - n.y) < (n.r || 13)) {
        if (sceneObj.spawnBurst) sceneObj.spawnBurst(sb.x, sb.y, "#dce9f7", 10);
        audio.chime(523.25, 0.11);
        hud.showToast(NPC_SNOWBALL_REACTIONS[n.key] || "Снежок весело разбился! ❄️");
        return true;
      }
    }
  }
  return false;
}

// Main loop
let lastTime = performance.now();
function update(dt, t) {
  if (typeof syncPartnerVisibility === "function") syncPartnerVisibility();
  if (debugMode) {
    const p = players[activeIdx];
    document.getElementById("debugInfo").textContent =
      `scene:${currentSceneName}${cutscene.isActive() ? "(cutscene)" : ""} | P${activeIdx + 1}:(${Math.floor(p.x)},${Math.floor(p.y)}) | camX:${Math.floor(cam.x)}`;
  }

  if (screenState === "menu") {
    menuBg.update(dt);
    return;
  }
  if (paused) return;

  if (marshmallowGame.isActive()) {
    marshmallowGame.update(dt, keys, mouse.vx, true);
    return;
  }
  if (shootingGame.isActive()) {
    shootingGame.update(dt, keys, mouse.vx, mouse.vy, true);
    return;
  }
  if (postGame.isActive()) { postGame.update(dt); return; }
  if (curlingGame.isActive()) { curlingGame.update(dt, keys); return; }
  if (fishingGame.isActive()) { fishingGame.update(dt, mouse.vy, keys); return; }
  if (bubblesGame.isActive()) { bubblesGame.update(dt); return; }
  if (ch8ArrivalScene.isActive()) { ch8ArrivalScene.update(dt); return; }
  if (ch8EpilogueScene.isActive()) { ch8EpilogueScene.update(dt); return; }
  if (fireworksGame.isActive()) { fireworksGame.update(dt); return; }
  if (orchestraGame.isActive()) { orchestraGame.update(dt); return; }
  if (isPhotoModalOpen()) return;
  if (isLetterModalOpen()) return;
  if (lighthouseGame.isActive()) {
    lighthouseGame.update(dt, keys, activeIdx, (meDome) => {
      if (coop.isConnected()) coop.send({ type: "dome_pos", x: Math.round(meDome.x), y: Math.round(meDome.y), dir: meDome.dir, moving: meDome.moving });
    });
    return;
  }
  const scene = getActiveScene();
  cutscene.update(dt, scene);
  if (currentSceneName === "prologue") prologueScene.update(dt, t);
  else if (currentSceneName === "passenger_car") passengerScene.update(dt);
  else if (currentSceneName === "tail_deck") tailScene.update(dt);
  else if (currentSceneName === "ch1_lane") ch1LaneScene.update(dt, t, players, soloMode);
  else if (currentSceneName === "ch1_bakery") ch1BakeryScene.update(dt);
  else if (currentSceneName === "ch1_toyshop") ch1ToyshopScene.update(dt);
  else if (currentSceneName === "ch2_fair") {
    ch2FairScene.update(dt, players, audio);
    for (let i = ch2Snowballs.length - 1; i >= 0; i--) {
      const sb = ch2Snowballs[i];
      sb.x += sb.vx * dt; sb.y += sb.vy * dt; sb.vy += 95 * dt; sb.life -= dt;
      // Check hitting other player
      const other = players[1 - sb.ownerIdx];
      if (!soloMode && other && !other.hidden && Math.hypot(sb.x - other.x, sb.y - (other.y - 14)) < 11) {
        ch2FairScene.spawnBurst(sb.x, sb.y, "#dce9f7", 10);
        audio.chime(440, 0.12);
        hud.showToast(`Прямое попадание снежком в ${other.name}! ❄️`);
        ch2Snowballs.splice(i, 1);
        continue;
      }
      if (checkSnowballCharacterHit(sb, ch2FairScene)) { ch2Snowballs.splice(i, 1); continue; }
      const hitRes = ch2FairScene.onSnowballHit(sb.x, sb.y, audio);
      if (hitRes) {
        if (hitRes.hit === "bell_sheet") {
          quest.ch2Sheet1 = true;
          syncQuest();
          hud.showToast("Дзинь! С вывески тира упал нотный лист №1! 🎵");
        } else if (hitRes.hit === "bell" && !quest.ch2TalkedAglaya) {
          hud.showToast("Дзинь! Воробей Чик подпрыгнул на вывеске и возмущённо чирикнул!");
        }
        ch2Snowballs.splice(i, 1);
        continue;
      }
      if (sb.life <= 0 || sb.y > 136) {
        ch2FairScene.spawnBurst(sb.x, Math.min(132, sb.y), "#dce9f7", 6);
        ch2Snowballs.splice(i, 1);
      }
    }
  }
  else if (currentSceneName === "ch3_pass") {
    ch3PassScene.update(dt, players);
    for (let i = ch3Snowballs.length - 1; i >= 0; i--) {
      const sb = ch3Snowballs[i];
      sb.x += sb.vx * dt; sb.y += sb.vy * dt; sb.vy += 95 * dt; sb.life -= dt;
      if (checkSnowballCharacterHit(sb, ch3PassScene)) { ch3Snowballs.splice(i, 1); continue; }
      const hitRes = ch3PassScene.onSnowballHit(sb.x, sb.y, audio);
      if (hitRes) {
        if (hitRes.hit === "bell") hud.showToast("По перевалу поплыло чистое горное эхо... ✨");
        else if (hitRes.hit === "vane") hud.showToast("Снежный флюгер весело закружился!");
        ch3Snowballs.splice(i, 1);
        continue;
      }
      if (sb.life <= 0 || sb.y > ch3PassScene.getGroundY(sb.x) + 8) {
        ch3PassScene.spawnBurst(sb.x, sb.y, "#dce9f7", 6);
        ch3Snowballs.splice(i, 1);
      }
    }
  } else if (currentSceneName === "ch3_cliff") {
    ch3CliffScene.update(dt);
    for (let i = ch3Snowballs.length - 1; i >= 0; i--) {
      const sb = ch3Snowballs[i];
      sb.x += sb.vx * dt; sb.y += sb.vy * dt; sb.vy += 95 * dt; sb.life -= dt;
      if (checkSnowballCharacterHit(sb, ch3CliffScene)) { ch3Snowballs.splice(i, 1); continue; }
      const hitRes = ch3CliffScene.onSnowballHit(sb.x, sb.y, audio);
      if (hitRes) {
        if (hitRes.hit === "boo_door") hud.showToast("Тук-тук! Из-за двери с цветочками послышался тихий смех ✨");
        ch3Snowballs.splice(i, 1);
        continue;
      }
      if (sb.life <= 0 || sb.y > 126) {
        ch3CliffScene.spawnBurst(sb.x, sb.y, "#dce9f7", 6);
        ch3Snowballs.splice(i, 1);
      }
    }
  } else if (currentSceneName === "ch3_lighthouse") {
    ch3LighthouseScene.update(dt);
  } else if (currentSceneName === "ch4_post_yard") {
    ch4PostYardScene.update(dt, players);
    if (ch4PostYardScene.isSledPuller(activeIdx) && Math.floor(t * 15) !== Math.floor((t - dt) * 15)) {
      coop.send({ type: "sled_sync", sled: ch4PostYardScene.getSledState() });
    }
    for (let i = ch4Snowballs.length - 1; i >= 0; i--) {
      const sb = ch4Snowballs[i];
      sb.x += sb.vx * dt; sb.y += sb.vy * dt; sb.vy += 170 * dt; sb.life -= dt;
      if (checkSnowballCharacterHit(sb, ch4PostYardScene)) { ch4Snowballs.splice(i, 1); continue; }
      const hitRes = ch4PostYardScene.onSnowballHit(sb.x, sb.y, audio);
      if (hitRes) {
        if (hitRes.hit === "deer_letter" || (hitRes.hit === "deer" && !quest.ch4Letter1)) {
          ensureCh4Modules();
          ensureCh5Modules();
          ch4Dlg.onReindeerSnowballHit();
        } else if (hitRes.hit === "crow") {
          hud.showToast("Карр!! Ворона возмущённо подпрыгнула и отряхнула перья от снега! 🐦‍⬛❄️");
        }
        ch4Snowballs.splice(i, 1);
        continue;
      }
      if (sb.life <= 0 || sb.y > 130) {
        ch4PostYardScene.spawnBurst(sb.x, sb.y, "#dce9f7", 6);
        ch4Snowballs.splice(i, 1);
      }
    }
  } else if (currentSceneName === "ch4_post_office") {
    ch4PostOfficeScene.update(dt);
  } else if (currentSceneName === "ch5_springs") {
    ch5SpringsScene.update(dt, players);
    for (let i = ch5Snowballs.length - 1; i >= 0; i--) {
      const sb = ch5Snowballs[i];
      sb.x += sb.vx * dt; sb.y += sb.vy * dt; sb.vy += 170 * dt; sb.life -= dt;
      if (checkSnowballCharacterHit(sb, ch5SpringsScene)) { ch5Snowballs.splice(i, 1); continue; }
      const hitRes = ch5SpringsScene.onSnowballHit(sb.x, sb.y, audio);
      if (hitRes) {
        if (hitRes.hit === "pine_mandarin") { ensureCh5Modules(); ch5Dlg.onPineSnowballHit(); }
        ch5Snowballs.splice(i, 1);
        continue;
      }
      if (sb.life <= 0 || sb.y > 130) {
        ch5SpringsScene.spawnBurst(sb.x, sb.y, "#dce9f7", 6);
        ch5Snowballs.splice(i, 1);
      }
    }
  } else if (currentSceneName === "ch6_port") {
    ch6PortScene.update(dt, players);
    for (let i = ch6Snowballs.length - 1; i >= 0; i--) {
      const sb = ch6Snowballs[i];
      sb.x += sb.vx * dt; sb.y += sb.vy * dt; sb.vy += 170 * dt; sb.life -= dt;
      if (checkSnowballCharacterHit(sb, ch6PortScene)) { ch6Snowballs.splice(i, 1); continue; }
      const hitRes = ch6PortScene.onSnowballHit(sb.x, sb.y, audio);
      if (hitRes) {
        if (hitRes.hit === "ice_lantern") { ensureCh6Modules(); ch6Dlg.onIceSnowballHit(hitRes.cracked); }
        else if (hitRes.hit === "scrat_acorn") {
          const msgs = [
            "Хрусть! По льдине вокруг жёлудя пошла первая трещинка… 🌰",
            "Треск! Лёд дрогнул — где-то вдалеке насторожилась саблезубая белка! ❄️",
            "Ой-ой! Лучше больше не стучать по этому жёлудю, пока залив не раскололся! 🧊",
          ];
          hud.showToast(msgs[Math.min(msgs.length - 1, (hitRes.cracked || 1) - 1)]);
        }
        ch6Snowballs.splice(i, 1);
        continue;
      }
      if (sb.life <= 0 || sb.y > 132) {
        ch6PortScene.spawnBurst(sb.x, sb.y, "#dce9f7", 6);
        ch6Snowballs.splice(i, 1);
      }
    }
  } else if (currentSceneName === "ch6_deck") {
    ch6DeckScene.update(dt);
  } else if (currentSceneName === "ch6_cabin") {
    ch6CabinScene.update(dt);
  } else if (currentSceneName === "ch7_theater") {
    ch7TheaterScene.update(dt, players);
    for (let i = ch7Snowballs.length - 1; i >= 0; i--) {
      const sb = ch7Snowballs[i];
      sb.x += sb.vx * dt; sb.y += sb.vy * dt; sb.vy += 170 * dt; sb.life -= dt;
      if (checkSnowballCharacterHit(sb, ch7TheaterScene)) { ch7Snowballs.splice(i, 1); continue; }
      const hitRes = ch7TheaterScene.onSnowballHit(sb.x, sb.y, audio);
      if (hitRes) {
        if (hitRes.hit === "ticket_reel") { ensureCh7Modules(); ch7Dlg.onTicketReelHit(); }
        else if (hitRes.hit === "theater_bell") { ensureCh7Modules(); ch7Dlg.interactTheaterBell(); }
        ch7Snowballs.splice(i, 1);
        continue;
      }
      if (sb.life <= 0 || sb.y > 132) {
        ch7TheaterScene.spawnBurst(sb.x, sb.y, "#dce9f7", 6);
        ch7Snowballs.splice(i, 1);
      }
    }
  } else if (currentSceneName === "ch7_balloon") {
    ch7BalloonScene.update(dt);
  } else if (currentSceneName === "ch8_station" || currentSceneName === "ch8_square" || currentSceneName === "ch8_overlook" || currentSceneName === "ch8_platform934") {
    const ch8Sc = currentSceneName === "ch8_station" ? ch8StationScene : (currentSceneName === "ch8_square" ? ch8SquareScene : (currentSceneName === "ch8_platform934" ? ch8Platform934Scene : ch8OverlookScene));
    ch8Sc.update(dt, t, players);
    for (let i = ch8Snowballs.length - 1; i >= 0; i--) {
      const sb = ch8Snowballs[i];
      sb.x += sb.vx * dt; sb.y += sb.vy * dt; sb.vy += 170 * dt; sb.life -= dt;
      const other = players[1 - sb.ownerIdx];
      if (!soloMode && other && !other.hidden && Math.hypot(sb.x - other.x, sb.y - (other.y - 14)) < 11) {
        if (ch8Sc.spawnBurst) ch8Sc.spawnBurst(sb.x, sb.y, "#dce9f7", 10);
        audio.chime(440, 0.12);
        hud.showToast(`Прямое попадание снежком в ${other.name}! ❄️`);
        ch8Snowballs.splice(i, 1);
        continue;
      }
      if (checkSnowballCharacterHit(sb, ch8Sc)) { ch8Snowballs.splice(i, 1); continue; }
      const gY = sb.groundY || 132;
      if (sb.life <= 0 || sb.y > gY) {
        if (ch8Sc.spawnBurst) ch8Sc.spawnBurst(sb.x, Math.min(gY, sb.y), "#dce9f7", 6);
        ch8Snowballs.splice(i, 1);
      }
    }
  } else if (currentSceneName === "ch8_hall") {
    ch8HallScene.update(dt, t, players);
  } else if (currentSceneName === "ch8_feast") {
    ch8FeastScene.update(dt, t, players);
  } else diningScene.update(dt, t, players, soloMode);

  for (const pl of players) {
    pl.blinkT -= dt;
    if (pl.blinkT < 0) pl.blinkT = 2.8 + Math.random() * 3.0;
    if (pl.sparklerT > 0) pl.sparklerT = Math.max(0, pl.sparklerT - dt);
    if (pl.sipT > 0) {
      pl.sipT = Math.max(0, pl.sipT - dt);
      if (pl.sipT === 0 && pl.sipsLeft <= 0) pl.drink = null;
    }
    if (pl.eatT > 0) pl.eatT = Math.max(0, pl.eatT - dt);
  }

  if (!cutscene.isActive()) {
    const p = players[activeIdx];
    let dx = 0, dy = 0;
    if (!hud.isDialogueOpen()) {
      if (keys["a"] || keys["ф"] || keys["arrowleft"]) dx -= 1;
      if (keys["d"] || keys["в"] || keys["arrowright"]) dx += 1;
      if (keys["w"] || keys["ц"] || keys["arrowup"]) dy -= 1;
      if (keys["s"] || keys["ы"] || keys["arrowdown"]) dy += 1;
    }
    const speed = 56;
    const activeRiding = (currentSceneName === "ch2_fair" && (ch2FairScene.isPlayerRiding(activeIdx) || (ch2FairScene.isFerrisRiding && ch2FairScene.isFerrisRiding()) || (ch2FairScene.isBenchSeated && ch2FairScene.isBenchSeated(activeIdx)))) || (currentSceneName === "ch3_pass" && ch3PassScene.isSeated(activeIdx)) || (currentSceneName === "ch4_post_yard" && (ch4PostYardScene.isSeated(activeIdx) || ch4PostYardScene.isSledRider(activeIdx))) || (currentSceneName === "ch5_springs" && ch5SpringsScene.isLocked(activeIdx)) || (currentSceneName === "ch6_port" && ch6PortScene.isLocked(activeIdx)) || (currentSceneName === "ch7_theater" && ch7TheaterScene.isLocked(activeIdx)) || (currentSceneName === "ch7_balloon" && ch7BalloonScene.isCutscene()) || (currentSceneName === "ch8_station" && ch8StationScene.isLocked(activeIdx)) || (currentSceneName === "ch8_overlook" && ch8OverlookScene.isLocked(activeIdx)) || (currentSceneName === "ch8_platform934" && ch8Platform934Scene.isLocked(activeIdx));
    if (activeRiding) {
      p.moving = false;
    } else if ((currentSceneName === "ch2_fair" || currentSceneName === "ch6_port") && p.onIce && !p.hidden) {
      if (dx !== 0 || dy !== 0) {
        p.targetX = null; p.targetY = null;
        const len = Math.hypot(dx, dy);
        p.vx = (p.vx || 0) + (dx / len) * 165 * dt;
        p.vy = (p.vy || 0) + (dy / len) * 78 * dt;
        if (dx !== 0) p.dir = dx > 0 ? 1 : -1;
      }
      p.vx = Math.max(-88, Math.min(88, (p.vx || 0) * Math.pow(0.28, dt)));
      p.vy = Math.max(-40, Math.min(40, (p.vy || 0) * Math.pow(0.28, dt)));
      const cl = scene.clampWalkable(p.x + p.vx * dt, p.y + p.vy * dt);
      p.x = cl.x; p.y = cl.y;
      p.moving = Math.hypot(p.vx, p.vy) > 6;
    } else if (dx !== 0 || dy !== 0) {
      p.vx = 0; p.vy = 0;
      p.targetX = null; p.targetY = null;
      const len = Math.hypot(dx, dy);
      const yMul = (scene.worldHeight > VIEW_H) ? 0.78 : 0.45;
      const cl = scene.clampWalkable(p.x + (dx / len) * speed * dt, p.y + (dy / len) * speed * yMul * dt);
      p.x = cl.x; p.y = cl.y;
      if (dx !== 0) p.dir = dx > 0 ? 1 : -1;
      p.moving = true;
    } else if (p.targetX !== null && !hud.isDialogueOpen()) {
      const tx = p.targetX - p.x, ty = p.targetY - p.y;
      const d = Math.hypot(tx, ty);
      if (d > 2) {
        const cl = scene.clampWalkable(p.x + (tx / d) * speed * dt, p.y + (ty / d) * speed * 0.5 * dt);
        p.x = cl.x; p.y = cl.y;
        if (Math.abs(tx) > 1.5) p.dir = tx > 0 ? 1 : -1;
        p.moving = true;
      } else {
        p.targetX = null; p.targetY = null; p.moving = false;
      }
    } else {
      p.moving = false;
    }
    if (p.moving) p.walkT += dt * 9.8;

    if (!soloMode && companionFollow && !(currentSceneName === "ch2_fair" && ch2FairScene.isPlayerRiding(1 - activeIdx)) && !(currentSceneName === "ch3_pass" && ch3PassScene.isSeated(1 - activeIdx)) && !(currentSceneName === "ch4_post_yard" && (ch4PostYardScene.isSeated(1 - activeIdx) || ch4PostYardScene.isSledRider(1 - activeIdx))) && !(currentSceneName === "ch5_springs" && ch5SpringsScene.isLocked(1 - activeIdx)) && !(currentSceneName === "ch6_port" && ch6PortScene.isLocked(1 - activeIdx)) && !(currentSceneName === "ch7_theater" && ch7TheaterScene.isLocked(1 - activeIdx)) && !(currentSceneName === "ch8_station" && ch8StationScene.isLocked(1 - activeIdx)) && !(currentSceneName === "ch8_platform934" && ch8Platform934Scene.isLocked(1 - activeIdx))) {
      const comp = players[1 - activeIdx];
      const gPt = scene.clampWalkable(p.x - p.dir * 28, p.y + 1);
      const cdx = gPt.x - comp.x, cdy = gPt.y - comp.y;
      const cd = Math.hypot(cdx, cdy);
      if (cd > 4) {
        const cl = scene.clampWalkable(comp.x + (cdx / cd) * 46 * dt, comp.y + (cdy / cd) * 24 * dt);
        comp.x = cl.x; comp.y = cl.y;
        if (Math.abs(cdx) > 1) comp.dir = cdx > 0 ? 1 : -1;
        comp.moving = true;
        comp.walkT += dt * 8.8;
      } else {
        comp.moving = false;
      }
    }

    const maxCam = Math.max(0, scene.worldWidth - VIEW_W);
    const maxCamY = Math.max(0, (scene.worldHeight || VIEW_H) - VIEW_H);
    const inWaltz = currentSceneName === "ch8_square" && ch8SquareScene.isLocked();
    const focusX = inWaltz ? 696 : p.x;
    const focusY = inWaltz ? 222 : players[activeIdx].y;
    const camSmooth = inWaltz ? 2.8 : 6.0;
    const targetCamX = Math.max(0, Math.min(maxCam, focusX - VIEW_W / 2));
    cam.x += (targetCamX - cam.x) * Math.min(1, dt * camSmooth);
    const targetCamY = maxCamY > 0 ? Math.max(0, Math.min(maxCamY, focusY - VIEW_H * 0.56)) : 0;
    cam.y = maxCamY > 0 ? (cam.y + (targetCamY - cam.y) * Math.min(1, dt * camSmooth)) : 0;
    coop.sendMoveThrottled(t, p);
  }
}

// Atmospheric twinkling snow-crystal glints across all outdoor snowy surfaces!
const SNOW_SPARKLE_SCENES = {
  prologue:      { y0: 120, y1: 142, density: 44, screen: true },
  ch1_lane:      { y0: 102, y1: 142, density: 95 },
  ch2_fair:      { y0: 108, y1: 142, density: 120 },
  ch3_pass:      { y0: 102, y1: 142, density: 98 },
  ch3_cliff:     { y0: 108, y1: 124, density: 42 },
  ch4_post_yard: { y0: 102, y1: 142, density: 95 },
  ch5_springs:   { y0: 98,  y1: 142, density: 86 },
  ch6_port:      { y0: 102, y1: 142, density: 92 },
  ch7_theater:   { y0: 102, y1: 142, density: 92 },
  ch8_station:   { y0: 102, y1: 142, density: 96 },
  ch8_square:    { y0: 136, y1: 472, density: 320 },
  ch8_overlook:  { y0: 104, y1: 142, density: 66 },
  ch8_platform934: { y0: 162, y1: 286, density: 96 },
};

function drawAtmosphericSnowSparkles(R, t, sceneName, worldW) {
  const cfg = SNOW_SPARKLE_SCENES[sceneName];
  if (!cfg) return;
  if (sceneName === "ch2_fair" && ch2FairScene.isFerrisRiding && ch2FairScene.isFerrisRiding()) return;
  if (sceneName === "ch8_overlook" && ch8OverlookScene.isScopeOpen && ch8OverlookScene.isScopeOpen()) return;
  if (sceneName === "ch8_platform934" && ch8Platform934Scene.isScopeOpen && ch8Platform934Scene.isScopeOpen()) return;
  const { spx } = R;
  const w = cfg.screen ? VIEW_W : Math.max(VIEW_W, worldW || VIEW_W);
  const h = Math.max(8, cfg.y1 - cfg.y0);
  const ox = cfg.screen ? 0 : Math.floor(cam.x);
  const oy = cfg.screen ? 0 : Math.floor(cam.y);

  // Sample rendered framebuffer so sparkles ONLY glint on actual cool snow pixels — NEVER on players, NPCs, wood, or props!
  let frameData = null;
  try {
    if (ctx && typeof ctx.getImageData === "function") {
      frameData = ctx.getImageData(0, 0, VIEW_W, VIEW_H).data;
    }
  } catch (_) { frameData = null; }

  for (let i = 0; i < cfg.density; i++) {
    const wx = Math.floor(((i * 97 + (i * i * 13) % 53) % Math.max(1, w - 8)) + 4);
    const wy = Math.floor(cfg.y0 + ((i * 37 + (i % 11) * 19) % h));
    const sx = wx - ox;
    const sy = wy - oy;
    if (sx < 1 || sx >= VIEW_W - 1 || sy < 1 || sy >= VIEW_H - 1) continue;

    // Never draw on top of player sprites (even if wearing white hats/scarves)
    let onPlayer = false;
    for (let pi = 0; pi < players.length; pi++) {
      const pl = players[pi];
      if (!pl || pl.hidden) continue;
      if (Math.abs(wx - pl.x) < 11 && wy >= pl.y - 36 && wy <= pl.y + 2) { onPlayer = true; break; }
    }
    if (onPlayer) continue;

    const spd = 1.7 + (i % 5) * 0.42;
    const tw = Math.sin(t * spd + i * 2.31);
    if (tw < 0.48) continue;

    // Verify underlying pixel is actually cool snow (high blue/green/red, blue >= red, not warm/dark objects)
    if (frameData) {
      const idx = (sy * VIEW_W + sx) * 4;
      const r = frameData[idx], g = frameData[idx + 1], b = frameData[idx + 2];
      if (!(b >= 205 && g >= 185 && r >= 155 && b >= r + 4)) continue;
    }

    const col = tw > 0.84 ? "#ffffff" : (tw > 0.66 ? "#e2f2ff" : "rgba(210, 236, 255, 0.72)");
    spx(sx, sy, 1, 1, col);
  }
}

function render(t) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (screenState === "menu") {
    menuBg.render(R, t);
    drawAtmosphericSnowSparkles(R, t, "prologue", VIEW_W);
    return;
  }
  if (marshmallowGame.isActive()) { marshmallowGame.render(R, ctx, t); return; }
  if (shootingGame.isActive()) { const _cx = cam.x, _cy = cam.y; cam.x = 0; cam.y = 0; shootingGame.draw(R, ctx, t); cam.x = _cx; cam.y = _cy; return; }
  if (lighthouseGame.isActive()) { const _cx = cam.x, _cy = cam.y; cam.x = 0; cam.y = 0; lighthouseGame.draw(R, ctx, t); cam.x = _cx; cam.y = _cy; return; }
  if (postGame.isActive()) { const _cx = cam.x, _cy = cam.y; cam.x = 0; cam.y = 0; postGame.draw(R, ctx, t); cam.x = _cx; cam.y = _cy; return; }
  if (curlingGame.isActive()) { const _cx = cam.x, _cy = cam.y; cam.x = 0; cam.y = 0; curlingGame.draw(R, ctx, t); cam.x = _cx; cam.y = _cy; return; }
  if (fishingGame.isActive()) { const _cx = cam.x; cam.x = 0; fishingGame.draw(R, ctx, t); cam.x = _cx; return; }
  if (bubblesGame.isActive()) { const _cx = cam.x; cam.x = 0; bubblesGame.draw(R, ctx, t); cam.x = _cx; return; }
  if (ch8ArrivalScene.isActive()) { const _cx = cam.x, _cy = cam.y; cam.x = 0; cam.y = 0; ch8ArrivalScene.draw(R, ctx, t); cam.x = _cx; cam.y = _cy; return; }
  if (ch8EpilogueScene.isActive()) { const _cx = cam.x, _cy = cam.y; cam.x = 0; cam.y = 0; ch8EpilogueScene.draw(R, ctx, t); cam.x = _cx; cam.y = _cy; return; }
  if (fireworksGame.isActive()) { const _cx = cam.x, _cy = cam.y; cam.x = 0; cam.y = 0; fireworksGame.draw(R, ctx, t); cam.x = _cx; cam.y = _cy; return; }
  if (orchestraGame.isActive()) { const _cx = cam.x; cam.x = 0; orchestraGame.draw(R, ctx, t); cam.x = _cx; return; }
  if (spyglassViewOpen) { ch3LighthouseScene.renderSpyglassView(R, ctx, t); return; }
  if (deckSpyglassViewOpen) { ch6DeckScene.renderDeckSpyglassView(R, ctx, t, ch3LighthouseScene.renderSpyglassView); return; }
  const showH = !hud.isDialogueOpen() && !paused && !cutscene.isActive();
  if (currentSceneName === "prologue") {
    prologueScene.render(R, t, players, soloMode);
  } else if (currentSceneName === "passenger_car") {
    passengerScene.render(R, t, players, soloMode, activeIdx, showH);
  } else if (currentSceneName === "tail_deck") {
    tailScene.render(R, t, players, soloMode, activeIdx, showH);
  } else if (currentSceneName === "ch1_lane") {
    const shX = ch1LaneScene.getShakeOffset ? ch1LaneScene.getShakeOffset() : 0;
    cam.x += shX;
    ch1LaneScene.render(R, t, players, soloMode, activeIdx, showH, (aimingSnowball && showH) ? computeSnowballAim(players[activeIdx]) : null);
    cam.x -= shX;
  } else if (currentSceneName === "ch1_bakery") {
    ch1BakeryScene.render(R, t, players, soloMode, activeIdx, showH);
  } else if (currentSceneName === "ch1_toyshop") {
    ch1ToyshopScene.render(R, t, players, soloMode, activeIdx, showH);
  } else if (currentSceneName === "ch2_fair") {
    const aim = (aimingSnowball && showH) ? { holding: true, ...computeSnowballAim(players[activeIdx]) } : null;
    ch2FairScene.draw(R, t, players, cam, activeIdx, ch2Snowballs, aim, showH);
  } else if (currentSceneName === "ch3_pass") {
    const aim = (aimingSnowball && showH) ? { holding: true, ...computeSnowballAim(players[activeIdx]) } : null;
    ch3PassScene.draw(R, t, players, cam, activeIdx, ch3Snowballs, aim, showH);
  } else if (currentSceneName === "ch3_cliff") {
    const aim = (aimingSnowball && showH) ? { holding: true, ...computeSnowballAim(players[activeIdx]) } : null;
    ch3CliffScene.draw(R, t, players, cam, activeIdx, ch3Snowballs, aim, showH);
  } else if (currentSceneName === "ch3_lighthouse") {
    ch3LighthouseScene.render(R, t, players, soloMode, activeIdx, showH);
  } else if (currentSceneName === "ch4_post_yard") {
    const aim = (aimingSnowball && showH) ? { holding: true, ...computeSnowballAim(players[activeIdx]) } : null;
    ch4PostYardScene.draw(R, t, players, cam, activeIdx, ch4Snowballs, aim, showH);
  } else if (currentSceneName === "ch4_post_office") {
    ch4PostOfficeScene.render(R, t, players, soloMode, activeIdx, showH);
  } else if (currentSceneName === "ch5_springs") {
    const aim = (aimingSnowball && showH) ? { holding: true, ...computeSnowballAim(players[activeIdx]) } : null;
    ch5SpringsScene.draw(R, t, players, cam, activeIdx, ch5Snowballs, aim, showH);
  } else if (currentSceneName === "ch6_port") {
    const aim = (aimingSnowball && showH) ? { holding: true, ...computeSnowballAim(players[activeIdx]) } : null;
    ch6PortScene.draw(R, t, players, cam, activeIdx, ch6Snowballs, aim, showH);
  } else if (currentSceneName === "ch6_deck") {
    ch6DeckScene.draw(R, t, players, cam, activeIdx, showH);
  } else if (currentSceneName === "ch6_cabin") {
    ch6CabinScene.draw(R, t, players, activeIdx, showH);
  } else if (currentSceneName === "ch7_theater") {
    const aim = (aimingSnowball && showH) ? { holding: true, ...computeSnowballAim(players[activeIdx]) } : null;
    ch7TheaterScene.draw(R, t, players, cam, activeIdx, ch7Snowballs, aim, showH);
  } else if (currentSceneName === "ch7_balloon") {
    ch7BalloonScene.draw(R, t, players, activeIdx, showH);
  } else if (currentSceneName === "ch8_station") {
    ch8StationScene.draw(R, t, players, cam, activeIdx, ch8Snowballs, null, showH);
  } else if (currentSceneName === "ch8_square") {
    ch8SquareScene.draw(R, t, players, cam, activeIdx, showH);
  } else if (currentSceneName === "ch8_hall") {
    ch8HallScene.draw(R, t, players, cam, activeIdx, showH);
  } else if (currentSceneName === "ch8_feast") {
    ch8FeastScene.draw(R, t, players, cam, activeIdx, showH);
  } else if (currentSceneName === "ch8_overlook") {
    ch8OverlookScene.draw(R, t, players, cam, activeIdx, showH, ctx);
  } else if (currentSceneName === "ch8_platform934") {
    ch8Platform934Scene.draw(R, t, players, cam, activeIdx, showH);
  } else {
    diningScene.render(R, t, players, soloMode, activeIdx, showH);
  }
  const _actSc = getActiveScene();
  drawAtmosphericSnowSparkles(R, t, currentSceneName, _actSc ? _actSc.worldWidth : VIEW_W);
  // Render flying snowballs on all Chapter 8 outdoor locations (Station, Festive Square, Overlook)!
  if ((currentSceneName === "ch8_station" || currentSceneName === "ch8_square" || currentSceneName === "ch8_overlook" || currentSceneName === "ch8_platform934") && ch8Snowballs.length) {
    for (const sb of ch8Snowballs) {
      R.px(sb.x - 2, sb.y - 2, 4, 4, PAL.ink);
      R.px(sb.x - 1, sb.y - 1, 2, 2, "#ffffff");
    }
  }
  // Exact ch2_fair-style dotted white/gold snowball aiming trajectory on Ch3, Ch4, Ch5 & Ch6!
  if (aimingSnowball && showH && (currentSceneName === "ch3_pass" || currentSceneName === "ch3_cliff" || currentSceneName === "ch4_post_yard" || currentSceneName === "ch5_springs" || currentSceneName === "ch6_port" || currentSceneName === "ch7_theater" || currentSceneName === "ch8_station" || currentSceneName === "ch8_square" || currentSceneName === "ch8_overlook")) {
    const me = players[activeIdx];
    if (me && !me.hidden) {
      const a = computeSnowballAim(me);
      const ox = me.x + (a.vx >= 0 ? 7 : -7), oy = me.y - 17;
      for (let i = 1; i <= 7; i++) {
        const st = i * 0.065;
        const ax = ox + a.vx * st;
        const ay = oy + a.vy * st + 0.5 * 170 * st * st;
        R.px(ax - 1, ay - 1, 2, 2, i % 2 === 0 ? PAL.gold : "#ffffff");
      }
    }
  }
  cutscene.renderOverlay(R.spx, VIEW_W, VIEW_H);
}

function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  const t = now / 1000;
  try {
    update(dt, t);
    render(t);
  } catch (err) {
    console.error("[SnowExpress loop error]", err);
  }
}

window.addEventListener("resize", R.snapIntegerScale);
window.addEventListener("load", () => {
  R.snapIntegerScale();
  saveManager.fetchSavesList();
  hud.renderWardrobeUI();
  requestAnimationFrame(loop);
});
