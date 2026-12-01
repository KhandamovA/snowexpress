// ===== CHAPTER 7: OPEN-AIR FOREST THEATER + HOT-AIR BALLOON + PIXEL PHOTOBOOTH DIALOGUES =====
export function createCh7Dialogues({
  quest, hud, audio, players, getActiveIdx, isSoloMode, isCompanionFollow,
  coop, syncQuest, openImportantDialogue, closeImportantDialogue, transitionToCar,
  ch7TheaterScene, ch7BalloonScene, orchestraGame, openPhotobooth,
}) {
  const talkCount = {};
  const nextIdx = (key, len) => {
    const cur = talkCount[key] || 0;
    talkCount[key] = cur + 1;
    return cur % len;
  };

  function isStageReady() {
    return Boolean(quest.ch7CurtainOpen && quest.ch7FilmFound && quest.ch7ActorAwake && quest.ch7RampLit && (quest.ch7BellsCount || 0) >= 3);
  }

  function talkToTimofeyCh7() {
    if (!quest.ch7Completed) {
      hud.openDynamicDialogue(
        "Проводник Тимофей (барсук)",
        "Остановка «Лесной театр». Вон за аркой уже горят огни — у кролика Аркадия и енота Люмена сегодня зимняя премьера. Загляните к ним, а чуть дальше за сценой ещё и воздушный шар стоит.",
        [{ label: "Пойдём посмотрим", onPick: () => hud.closeDialogue() }],
        "top"
      );
      return;
    }
    openImportantDialogue(
      "Проводник Тимофей (барсук)",
      "Отлично сыграли. Аркадий с Люменом уже занесли вещи в пассажирский вагон, а маску повесили на ёлку. Едем дальше?",
      [
        {
          label: "Возвращаемся в поезд 🚂",
          onPick: () => {
            closeImportantDialogue();
            audio.trainWhistle();
            coop.send({ type: "scene_force", scene: "tail_deck", entrySide: "ch7" });
            transitionToCar("tail_deck", "ch7", "«Снежный экспресс» — Хвостовая площадка");
          }
        },
        { label: "Ещё немного погуляем", onPick: () => closeImportantDialogue() }
      ],
      "top"
    );
  }

  function talkToArkady() {
    const first = !quest.ch7TalkedArkady;
    if (first) { quest.ch7TalkedArkady = true; syncQuest(); }

    if (quest.ch7Completed) {
      hud.openDynamicDialogue(
        "Кролик-режиссёр Аркадий",
        "Вот это был вечер. Зал до сих пор хлопает. Хотите сыграть в оркестровой яме на бис или уже к поезду?",
        [
          { label: "Сыграть на бис 🎵", onPick: () => { hud.closeDialogue(); orchestraGame.start(isSoloMode()); } },
          { label: "До встречи в поезде", onPick: () => hud.closeDialogue() }
        ],
        "top"
      );
      return;
    }

    if (isStageReady()) {
      hud.openDynamicDialogue(
        "Кролик-режиссёр Аркадий",
        "Всё на месте: свет горит, занавес открыт, плёнка крутится, зрители расселись, и ёжик уже разминает лапки на сцене. Занимайте места у пюпитров — начинаем?",
        [
          { label: "Начинаем премьеру 🎼", onPick: () => { hud.closeDialogue(); orchestraGame.start(isSoloMode()); } },
          { label: "Сейчас, ещё минутку", onPick: () => hud.closeDialogue() }
        ],
        "top"
      );
      return;
    }

    const lines = first
      ? "Вы очень вовремя. Через пять минут начинать, а у нас всё кувырком: занавес ещё закрыт, рампа не горит, Люмен потерял главную бобину, зрителей не позвали, да ещё и наш ёжик-актёр куда-то запропастился. Поможете собрать всё до кучи?"
      : "Гляньте, что ещё осталось: занавес, огни рампы, бобина для Люмена, наш сонный ёжик-актёр и три звонка для зрителей.";

    hud.openDynamicDialogue("Кролик-режиссёр Аркадий", lines, [{ label: "Сейчас всё устроим", onPick: () => hud.closeDialogue() }], "top");
  }

  function talkToLumen() {
    if (quest.ch7FilmFound) {
      const lines = [
        "Картинка ровная, фокус держит — можно крутить хоть до утра. Спасибо за бобину.",
        "Если будет минутка, загляните в фотобудку слева. И на шар за сценой советую подняться, сверху лес отлично видно.",
      ];
      hud.openDynamicDialogue("Енот-киномеханик Люмен", lines[nextIdx("lumen7", lines.length)], [{ label: "Хорошо, Люмен", onPick: () => hud.closeDialogue() }], "top");
      return;
    }
    hud.openDynamicDialogue(
      "Енот-киномеханик Люмен",
      "Проектор прогрел, а главная катушка с плёнкой куда-то пропала. Последний раз видел её возле билетной кассы — посмотрите там, ладно?",
      [{ label: "Поищем у кассы", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function interactTicketBooth() {
    if (quest.ch7FilmFound) {
      hud.openDynamicDialogue("Билетная касса", "На окошке записка от руки: «Вход свободный, билет — хорошее настроение».", [{ label: "Понятно", onPick: () => hud.closeDialogue() }], "top");
      return;
    }
    hud.openDynamicDialogue(
      "Билетная касса",
      "Высоко под козырьком что-то золотистое застряло на крючке — похоже на ту самую бобину. Рукой точно не дотянуться.",
      [{ label: "Надо чем-нибудь сбить сверху", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function onTicketReelHit() {
    if (quest.ch7FilmFound) return;
    quest.ch7FilmFound = true;
    syncQuest();
    ch7TheaterScene.spawnBurst(268, 84, "#ffd166", 20);
    audio.chime(880, 0.24);
    hud.openDynamicDialogue(
      "Катушка с киноплёнкой",
      "Точно в цель — катушка спрыгнула с козырька прямо в мягкий сугроб. Вы отнесли её Люмену, и проектор ожил.",
      [{ label: "Отлично", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function interactPosterKiosk() {
    const idx = ch7TheaterScene.cyclePoster();
    audio.chime(659.25, 0.14);
    const posters = [
      "Афиша: «Щелкунчик и Похищенный Мандарин» — в главной роли Ёжик 🍊",
      "Афиша: «Лебединое озеро на коньках» — приглашённый гость Чайка Шкипер ⛸️",
      "Афиша: «Рейс 00:00» — живая музыка в Оркестровой яме 🚂",
    ];
    hud.showToast(posters[idx]);
  }

  function interactGramophone() {
    ch7TheaterScene.triggerGramophone();
    audio.chime(523.25, 0.16);
    setTimeout(() => audio.chime(659.25, 0.16), 150);
    setTimeout(() => audio.chime(783.99, 0.18), 300);
    setTimeout(() => audio.chime(659.25, 0.2), 460);
    hud.showToast("Завели граммофон — по поляне пошёл тихий зимний вальс 🎶");
  }

  function interactCocoaStall() {
    const idx = getActiveIdx();
    players[idx].eatT = 1.8;
    players[idx].eatItem = "cocoa";
    if (isSoloMode() && isCompanionFollow()) {
      players[1 - idx].eatT = 1.8;
      players[1 - idx].eatItem = "cocoa";
    }
    ch7TheaterScene.spawnBurst(726, 86, "#ff9f43", 12);
    audio.chime(587.33, 0.18);
    hud.showToast("Взяли по кружке горячего какао и пару мандаринов ☕🍊");
  }

  function interactSpotlightSwitch() {
    const modeName = ch7TheaterScene.cycleSpotlight();
    audio.chime(783.99, 0.16);
    hud.showToast(`Свет на сцене: ${modeName} 💡`);
  }

  function interactConfettiCannon() {
    ch7TheaterScene.fireConfetti();
    audio.chime(523.25, 0.15);
    setTimeout(() => audio.chime(880, 0.22), 70);
    hud.showToast("Бах! Над рядами просыпались цветные конфетти 🎉");
  }

  function interactPopcornCart() {
    const eatPopcorn = () => {
      const idx = getActiveIdx();
      players[idx].eatT = 1.6;
      players[idx].eatItem = "cookie";
      if (isSoloMode() && isCompanionFollow()) {
        players[1 - idx].eatT = 1.6;
        players[1 - idx].eatItem = "cookie";
      }
      audio.chime(659.25, 0.16);
      hud.showToast("Тёплый карамельный попкорн 🍿");
    };

    if (!quest.ch7ActorAwake) {
      hud.openDynamicDialogue(
        "Тележка карамельного попкорна",
        "В тёплом попкорне свернулся клубочком и мирно сопит ёжик в красной бабочке. Вот он где прятался.",
        [
          {
            label: "Аккуратно разбудить ёжика 🍿",
            onPick: () => {
              quest.ch7ActorAwake = true;
              syncQuest();
              ch7TheaterScene.spawnBurst(416, 84, "#ffe899", 22);
              eatPopcorn();
              hud.openDynamicDialogue(
                "Ёжик-актёр",
                "Апчхи! Ой, я только на минутку прилёг погреться... Уже выход? Бегу на сцену!",
                [{ label: "Давай, удачи", onPick: () => hud.closeDialogue() }],
                "top"
              );
            }
          },
          { label: "Пусть ещё минутку поспит", onPick: () => hud.closeDialogue() }
        ],
        "top"
      );
      return;
    }
    eatPopcorn();
  }

  function interactPhotobooth() {
    audio.chime(783.99, 0.18);
    if (openPhotobooth) openPhotobooth();
  }

  function interactStageRope() {
    if (quest.ch7CurtainOpen) return;
    quest.ch7CurtainOpen = true;
    syncQuest();
    ch7TheaterScene.spawnBurst(902, 72, "#ffd166", 20);
    audio.chime(523.25, 0.18);
    setTimeout(() => audio.chime(659.25, 0.22), 110);
    hud.showToast("Занавес с мягким шелестом разъехался в стороны 🎭");
  }

  function interactStageRamp() {
    if (quest.ch7RampLit) return;
    quest.ch7RampLit = true;
    syncQuest();
    ch7TheaterScene.spawnBurst(1002, 82, "#ffd166", 24);
    audio.chime(659.25, 0.18);
    setTimeout(() => audio.chime(880, 0.22), 100);
    hud.showToast("Вдоль сцены зажглись тёплые огни рампы 💡");
  }

  function interactTheaterBell() {
    ch7TheaterScene.triggerBell();
    audio.chime(880, 0.28);
    const prev = quest.ch7BellsCount || 0;
    if (prev < 3) {
      quest.ch7BellsCount = prev + 1;
      syncQuest();
      const msgs = [
        "Первый звонок — на лавки прибежали зайчата, лисёнок и снегирь 🔔",
        "Второй звонок — подтянулись белочка и сова 🔔🔔",
        "Третий звонок — весь партер в сборе 🔔🔔🔔",
      ];
      hud.showToast(msgs[quest.ch7BellsCount - 1]);
    } else {
      hud.showToast("Динь-дон! Зрители в зале заулыбались 🔔");
    }
  }

  function interactOrchestraPit() {
    if (!isStageReady()) {
      hud.openDynamicDialogue(
        "Оркестровая яма",
        "Пюпитры с нотами уже стоят, но на сцене ещё не всё готово. Стоит поговорить с Аркадием.",
        [{ label: "Сначала поможем со сценой", onPick: () => hud.closeDialogue() }],
        "top"
      );
      return;
    }
    hud.openDynamicDialogue(
      "Оркестровая яма",
      "Зрители притихли, на сцене ждут первого аккорда. Сыграем?",
      [
        { label: "Играем в оркестровой яме 🎼", onPick: () => { hud.closeDialogue(); orchestraGame.start(isSoloMode()); } },
        { label: "Чуть позже", onPick: () => hud.closeDialogue() }
      ],
      "top"
    );
  }

  function interactTheaterBench() {
    const idx = getActiveIdx();
    const seated = ch7TheaterScene.toggleBench(idx, players[idx]);
    if (isSoloMode() && isCompanionFollow()) {
      const other = 1 - idx;
      if (seated !== ch7TheaterScene.isBenchSeated(other)) ch7TheaterScene.toggleBench(other, players[other]);
    }
    audio.chime(seated ? 523.25 : 440, 0.14);
    hud.showToast(seated ? "Присели на лавочку под огнями (E — встать)" : "Встали с лавочки");
  }

  // ===== BONUS: HOT-AIR BALLOON RIDE =====
  function interactHotAirBalloon() {
    openImportantDialogue(
      "Воздушный шар",
      "На краю поляны тихо покачивается полосатый шар, горелка уже тёплая. Поднимемся вдвоём над лесом?",
      [
        {
          label: "Полетели 🎈",
          onPick: () => {
            closeImportantDialogue();
            audio.chime(523.25, 0.2);
            setTimeout(() => audio.chime(659.25, 0.2), 140);
            setTimeout(() => audio.chime(783.99, 0.3), 280);
            coop.send({ type: "scene_force", scene: "ch7_balloon", entrySide: "theater" });
            transitionToCar("ch7_balloon", "theater", "Поднимаемся над зимним лесом 🎈");
          }
        },
        { label: "Чуть позже", onPick: () => closeImportantDialogue() }
      ],
      "top"
    );
  }

  function interactBalloonLantern() {
    const pl = players[getActiveIdx()];
    const lx = pl ? pl.x - 4 : 106;
    ch7BalloonScene.releaseBasketLantern(lx);
    coop.send({ type: "world_fx", kind: "ch7_lantern", x: lx });
    audio.chime(659.25, 0.2);
    setTimeout(() => audio.chime(880, 0.22), 120);
    hud.showToast("Отпустили фонарик с борта — он поплыл в темноту 🏮");
  }

  function interactBalloonBurner() {
    const info = ch7BalloonScene.triggerBurner();
    coop.send({ type: "world_fx", kind: "ch7_burner" });
    audio.chime(392, 0.25);
    setTimeout(() => audio.chime(587.33, 0.22), 120);
    if (info && info.reachedNewZone) {
      setTimeout(() => audio.chime(880, 0.3), 240);
      const msgs = {
        1: "Пробили облака — рядом летят белые совы и старый дирижабль ☁️🦉",
        2: "Вошли прямо в полосу северного сияния, а вдали идёт комета 🌌",
        3: "Стратосфера — внизу уже видно край Земли, а мимо проплывает спутник 🛰️",
        4: "2000м — открытый Космос! Сатурн, Луна, туманность и тишина вокруг 🪐",
      };
      hud.showToast(msgs[info.zoneIdx] || `Высота ${info.alt}м — ${info.zoneName} 🎈`);
    } else if (info && info.alt >= 2000) {
      hud.showToast("Выше уже некуда — прямо перед вами Сатурн, Луна и звёзды 🪐");
    } else {
      hud.showToast(`Поддали огня — идём выше (${info ? info.alt : 200}м) 🔥`);
    }
  }

  function interactBalloonStars() {
    ch7BalloonScene.triggerMeteorShower();
    coop.send({ type: "world_fx", kind: "ch7_meteors" });
    audio.chime(783.99, 0.18);
    setTimeout(() => audio.chime(987.77, 0.22), 110);
    setTimeout(() => audio.chime(1046.5, 0.26), 220);
    hud.showToast("Успели загадать желание — по небу прошёл короткий звездопад 🌠");
  }

  function interactBalloonDescent() {
    openImportantDialogue(
      "Воздушный шар",
      "Возвращаемся обратно на поляну к театру?",
      [
        {
          label: "Спускаемся вниз 🎈",
          onPick: () => {
            closeImportantDialogue();
            audio.chime(523.25, 0.22);
            hud.showToast("Плавно снижаемся обратно к лесу... 🎈");
            coop.send({ type: "world_fx", kind: "ch7_descent" });
            ch7BalloonScene.startDescent(() => {
              coop.send({ type: "scene_force", scene: "ch7_theater", entrySide: "balloon" });
              transitionToCar("ch7_theater", "balloon", "Мягко сели на поляне у театра");
            });
          }
        },
        { label: "Ещё побудем наверху", onPick: () => closeImportantDialogue() }
      ],
      "top"
    );
  }

  function onOrchestraFinish(myScore, partnerScore, totalScore) {
    const firstTime = !quest.ch7Completed;
    quest.ch7Completed = true;
    syncQuest();
    audio.chime(523.25, 0.2);
    setTimeout(() => audio.chime(659.25, 0.2), 140);
    setTimeout(() => audio.chime(783.99, 0.3), 280);
    const scText = isSoloMode()
      ? `Вы набрали ${myScore} очков.`
      : `Вместе вы набрали ${totalScore} очков (ты: ${myScore}, напарник: ${partnerScore}).`;
    openImportantDialogue(
      "Кролик-режиссёр Аркадий",
      firstTime
        ? `${scText} Браво, зал в восторге! Вот вам на память золотая театральная маска на ёлку и мой запасной бордовый берет в гардероб. А мы с Люменом собираем вещи — едем с вами до «Станции 00:00».`
        : `${scText} Отлично сыграно, зрители просят на бис.`,
      [
        {
          label: firstTime ? "Ждём вас в поезде 🎭" : "Спасибо, Аркадий",
          onPick: () => {
            closeImportantDialogue();
            if (firstTime) hud.showToast("На ёлке появилась золотая маска, а в гардеробе — берет режиссёра 🎭");
          }
        }
      ],
      "top"
    );
  }

  return {
    talkToTimofeyCh7,
    talkToArkady,
    talkToLumen,
    interactTicketBooth,
    onTicketReelHit,
    interactPosterKiosk,
    interactGramophone,
    interactCocoaStall,
    interactSpotlightSwitch,
    interactConfettiCannon,
    interactPopcornCart,
    interactPhotobooth,
    interactStageRope,
    interactStageRamp,
    interactTheaterBell,
    interactOrchestraPit,
    interactTheaterBench,
    interactHotAirBalloon,
    interactBalloonLantern,
    interactBalloonBurner,
    interactBalloonStars,
    interactBalloonDescent,
    onOrchestraFinish,
  };
}
