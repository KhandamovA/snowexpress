// ===== CHAPTER 5 DIALOGUES & INTERACTIONS («Горячие источники у Пихтового склона») =====
export function createCh5Dialogues({
  quest, players, getActiveIdx, isSoloMode, isCompanionFollow, hud, audio, coop,
  syncQuest, requirePartnerHere, openImportantDialogue, closeImportantDialogue,
  transitionToCar, ch5SpringsScene, curlingGame,
}) {
  let emaIdx = 0;
  const emaWishes = [
    "На деревянной табличке написано: «Хочу, чтобы в новом году какао никогда не остывало! — Олень Б.»",
    "На табличке аккуратным почерком выведено: «Пусть ни одна пряничная глазурь не треснет! — Пекарь Имбирь»",
    "На табличке стоит красная сургучная печать: «ОДОБРЕНО НА ЧУДО. — Бульк и Нюша»",
    "На табличке нарисована крошечная мандаринка и иероглиф: «温 (Тепло) — ゆず (Юдзу)»",
  ];

  function countMandarins() {
    return (quest.ch5Mandarin1 ? 1 : 0) + (quest.ch5Mandarin2 ? 1 : 0) + (quest.ch5Mandarin3 ? 1 : 0);
  }

  function talkToTimofeyCh5() {
    if (!quest.ch5Completed) {
      hud.openDynamicDialogue(
        "Проводник Тимофей (барсук)",
        "Станция «Горячие источники у Пихтового склона»! За деревянным навесом вас ждёт мой двоюродный брат Парыч. Прогуляйтесь среди вековых пихт, запустите небесный фонарик и обязательно окунитесь в горячую воду!",
        [
          {
            label: "У вас здесь правда двоюродный брат?",
            onPick: () => hud.openDynamicDialogue(
              "Проводник Тимофей (барсук)",
              "Ага, Парыч! Только не верьте всему, что он рассказывает про моё детство... ладно, почти всему.",
              [{ label: "Обязательно спросим у Парыча!", onPick: () => hud.closeDialogue() }],
              "top"
            )
          },
          { label: "Пойдём к источникам!", onPick: () => hud.closeDialogue() }
        ],
        "top"
      );
      return;
    }

    openImportantDialogue(
      "Проводник Тимофей (барсук)",
      "Капибара Юдзу уже устроилась в вагоне-ресторане в своём пушистом халатике — кажется, олень Борис сейчас сильно удивится! Едем дальше?",
      [
        {
          label: "Поехали обратно в поезд!",
          onPick: () => {
            closeImportantDialogue();
            if (!requirePartnerHere()) return;
            audio.trainWhistle();
            coop.send({ type: "scene_force", scene: "dining_car", entrySide: "left" });
            transitionToCar("dining_car", "left", "Поезд трогается! Загляните к Борису и Капибаре Юдзу в вагоне-ресторане!");
          }
        },
        { label: "Ещё минутку погреемся у источников", onPick: () => closeImportantDialogue() }
      ],
      "top"
    );
  }

  function talkToParych() {
    if (quest.ch5Completed) {
      hud.openDynamicDialogue(
        "Барсук-банщик Парыч",
        "Вот это я понимаю — настоящий зимний дзен! Полотенчико с мандаринкой уже ждёт вас в гардеробе, а Юдзу пошла знакомиться с вашими попутчиками в поезде!",
        [
          {
            label: "Сыграем в «Мандариновый кёрлинг» ещё разок?",
            onPick: () => { hud.closeDialogue(); curlingGame.start(isSoloMode()); }
          },
          { label: "Расскажите байку про детство Тимофея!", onPick: () => tellTimofeyStory() },
          { label: "Спасибо за тепло, Парыч!", onPick: () => hud.closeDialogue() }
        ],
        "top"
      );
      return;
    }

    if (!quest.ch5TalkedParych) {
      openImportantDialogue(
        "Барсук-банщик Парыч",
        "О, гости от брата Тимофея! Заходите, грейтесь! Только у нашей главной постоялицы — капибары Юдзу — скатилась с головы её счастливая мандаринка, и она отказывается выходить из воды, пока баланс вселенной не восстановлен.",
        [
          {
            label: "Чем мы можем помочь Юдзу?",
            onPick: () => {
              quest.ch5TalkedParych = true;
              syncQuest();
              audio.chime(587.33, 0.2);
              openImportantDialogue(
                "Барсук-банщик Парыч",
                "Нужны три самых ароматных мандарина со всей долины — прогуляйтесь через красный мостик, загляните к каменному фонтанчику, пихтам и дальним тёплым камням. Как соберёте все три, подходите к Юдзу — устроим «Мандариновый кёрлинг»!",
                [{ label: "Уже идём искать мандарины!", onPick: () => closeImportantDialogue() }],
                "top"
              );
            }
          }
        ],
        "top"
      );
      return;
    }

    const found = countMandarins();
    hud.openDynamicDialogue(
      "Барсук-банщик Парыч",
      found < 3
        ? `Уже ${found} из 3 ароматных мандаринов найдено! Не торопитесь — можно запустить небесный фонарик, почитать таблички желаний или искупаться вдвоём рядом с Юдзу.`
        : "Все три мандарина на месте! Подходите к Капибаре Юдзу в главной купальне — запускаем «Мандариновый кёрлинг»!",
      [
        { label: "Расскажите байку про детство Тимофея!", onPick: () => tellTimofeyStory() },
        { label: "Спасибо, Парыч!", onPick: () => hud.closeDialogue() }
      ],
      "top"
    );
  }

  function tellTimofeyStory() {
    hud.openDynamicDialogue(
      "Барсук-банщик Парыч",
      "Вы знали, что Тимофей в детстве мечтал быть капитаном парохода? Однажды он спустил в горячий источник деревянное корыто и торжественно объявил посадку... но корыто уплыло, а Тимофей остался сидеть по уши в мандаринах! С тех пор любит поезда.",
      [{ label: "Ха-ха, не расскажем ему!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function interactSkyLantern() {
    const activeIdx = getActiveIdx();
    const p = players[activeIdx];
    ch5SpringsScene.launchSkyLantern(p ? p.x : 292, p ? p.y : 116);
    audio.chime(659.25, 0.16);
    setTimeout(() => audio.chime(880, 0.22), 130);
    hud.showToast("Запустили в ночное небо свой тёплый бумажный фонарик! ✨");
  }

  function interactEmaBoard() {
    ch5SpringsScene.triggerEmaSway();
    audio.chime(587.33, 0.12);
    setTimeout(() => audio.chime(783.99, 0.14), 100);
    hud.openDynamicDialogue(
      "Доска табличек желаний «Эма»",
      emaWishes[emaIdx++ % emaWishes.length],
      [{ label: "Какое доброе пожелание!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function interactMandarinBowl() {
    const activeIdx = getActiveIdx();
    const me = players[activeIdx];
    const prevLv = (me && me.animeEyesLevel) || 0;
    const nextLv = Math.min(5, prevLv + 1);
    if (me) {
      me.eatT = 1.4;
      me.eatItem = "mandarin";
      me.animeEyesLevel = nextLv;
    }
    coop.send({ type: "action", action: "eat_mandarin_anime" });
    ch5SpringsScene.spawnBurst(468, 92, "#ffb84d", 14);
    audio.chime(659.25 + nextLv * 45, 0.14);
    setTimeout(() => audio.chime(880 + nextLv * 55, 0.2), 110);
    if (prevLv === 0) {
      hud.openDynamicDialogue(
        me.name || "Пассажир",
        "Ой... я себя как-то странно чувствую после этих мандаринов...",
        [{ label: "Надо попробовать ещё!", onPick: () => hud.closeDialogue() }],
        "top"
      );
    } else if (nextLv === 2) {
      hud.showToast("Вторая мандаринка! Глаза стали заметно больше и сияют... (2/5)");
    } else if (nextLv === 3) {
      hud.showToast("Третья мандаринка! Они уже почти на всё лицо! (3/5)");
    } else if (nextLv === 4) {
      hud.showToast("Четвёртая мандаринка! Глаза начинают нелепо выпирать за края лица! (4/5)");
    } else if (prevLv === 4 && nextLv === 5) {
      hud.openDynamicDialogue(
        me.name || "Пассажир",
        "Я ВИЖУ ВСЕЛЕННУЮ... И КАЖДУЮ СНЕЖИНКУ В 4K!!",
        [{ label: "Сугой! (максимум 5/5)", onPick: () => hud.closeDialogue() }],
        "top"
      );
    } else {
      hud.showToast("Больше глаза уже не растут — максимальный уровень аниме-сияния! (5/5 ✨)");
    }
  }

  function interactPineMandarin() {
    if (quest.ch5Mandarin1) {
      hud.showToast("С этой вековой пихты мандарин вы уже сняли!");
      return;
    }
    hud.openDynamicDialogue(
      "Ветка вековой пихты",
      "Высоко среди пушистых заснеженных ветвей светится крупный спелый мандарин. Рукой не дотянуться...",
      [{ label: "Подумаю, как его сбить...", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function onPineSnowballHit() {
    if (quest.ch5Mandarin1) return;
    quest.ch5Mandarin1 = true;
    syncQuest();
    audio.targetDing(true);
    hud.showToast(`Плюх! Ароматный мандарин №1 упал с ветки прямо в руки! (${countMandarins()}/3)`);
  }

  function interactFountain() {
    ch5SpringsScene.triggerFountain();
    audio.chime(440, 0.14);
    setTimeout(() => audio.chime(587.33, 0.16), 130);
    if (!quest.ch5FountainOn) {
      quest.ch5FountainOn = true;
      syncQuest();
      hud.showToast("Горячая вода весело зажурчала по бамбуковой трубе в сторону малой купальни!");
    } else {
      hud.showToast("Каменный фонтанчик-цукубай мягко журчит тёплым паром.");
    }
  }

  function interactChuteMandarin() {
    if (quest.ch5Mandarin2) {
      hud.showToast("Мандарин уже весело плавает в малой купальне!");
      return;
    }
    if (!quest.ch5FountainOn) {
      hud.openDynamicDialogue(
        "Бамбуковый жёлоб",
        "Спелый мандарин застрял в снежной пробке на самом верху жёлоба! Отсюда тянется бамбуковая труба к каменному фонтанчику слева — если пустить по ней горячую воду, снег растает.",
        [{ label: "Проверю каменный фонтанчик!", onPick: () => hud.closeDialogue() }],
        "top"
      );
      return;
    }
    quest.ch5Mandarin2 = true;
    syncQuest();
    ch5SpringsScene.spawnBurst(892, 108, "#ffb84d", 14);
    audio.targetDing(true);
    hud.showToast(`Тёплая вода растопила снежок — мандарин №2 весело скатился в руки! (${countMandarins()}/3)`);
  }

  function interactSpaBell() {
    ch5SpringsScene.triggerSpaBell();
    audio.chime(293.66, 0.35);
    setTimeout(() => audio.chime(440, 0.32), 140);
    hud.showToast("Бо-о-ом... глубокий звон банного колокола заставил все фонарики вспыхнуть ярче! ✨");
  }

  function interactSnowCapy() {
    ch5SpringsScene.buildSnowCapy();
    audio.chime(659.25, 0.15);
    hud.showToast("Слепили милую снежную капибару с мандаринкой на голове!");
  }

  function interactBabyCapy() {
    if (quest.ch5Mandarin3) {
      hud.showToast("Малыш-капибара умиротворённо дремлет на тёплом камне.");
      return;
    }
    hud.openDynamicDialogue(
      "Сонный малыш-капибара",
      "",
      [
        {
          label: "Зажечь рядом тёплый бенгальский огонёк (F) или погладить",
          onPick: () => {
            quest.ch5Mandarin3 = true;
            syncQuest();
            ch5SpringsScene.spawnBurst(1354, 100, "#ffb84d", 12);
            audio.chime(659.25, 0.16);
            setTimeout(() => audio.chime(880, 0.22), 120);
            hud.closeDialogue();
            hud.showToast(`Малыш-капибара довольно фыркнул и поделился мандарином №3! (${countMandarins()}/3)`);
          }
        },
        { label: "Не буду будить", onPick: () => hud.closeDialogue() }
      ],
      "top"
    );
  }

  function onWaveNearBabyCapy() {
    if (quest.ch5Mandarin3) return;
    quest.ch5Mandarin3 = true;
    syncQuest();
    ch5SpringsScene.spawnBurst(1354, 100, "#ffb84d", 12);
    audio.chime(659.25, 0.16);
    setTimeout(() => audio.chime(880, 0.22), 120);
    hud.showToast(`Малыш-капибара зажмурился от огонька и откатил вам мандарин №3! (${countMandarins()}/3)`);
  }

  function interactBath() {
    const activeIdx = getActiveIdx();
    const alsoOther = isSoloMode() && isCompanionFollow();
    const inNow = ch5SpringsScene.toggleBath(activeIdx, players, alsoOther);
    coop.send({ type: "bath_sync", slot: activeIdx, inBath: inNow });
    audio.chime(inNow ? 587.33 : 440, 0.16);
    if (inNow) hud.showToast("Залезли греться в горячий источник! Полотенчики на головах, пар и сердечки ✨ (E — выйти)");
  }

  function interactBench() {
    const activeIdx = getActiveIdx();
    const sat = ch5SpringsScene.toggleBench(activeIdx, players);
    audio.chime(sat ? 523.25 : 440, 0.12);
    if (sat) hud.showToast("Присели на лавочку полюбоваться парящими фонариками ✨");
  }

  function talkToYuzu() {
    if (quest.ch5Completed) {
      hud.openDynamicDialogue(
        "Капибара Юдзу (ゆず)",
        "«ゆずの香り…最高だ。また列車で会おうね。 (Аромат юдзу... божественно. Увидимся в вашем тёплом поезде.)»",
        [
          {
            label: "Сыграем в «Мандариновый кёрлинг» ещё разок?",
            onPick: () => { hud.closeDialogue(); curlingGame.start(isSoloMode()); }
          },
          { label: "До встречи в вагоне-ресторане, Юдзу!", onPick: () => hud.closeDialogue() }
        ],
        "top"
      );
      return;
    }

    const found = countMandarins();
    if (found < 3) {
      hud.openDynamicDialogue(
        "Капибара Юдзу (ゆず)",
        `«みかんがないと、新年は来ないよ… (Без мандаринки на голове новый год не наступит...)» (${found}/3 мандаринов)`,
        [{ label: "Скоро принесём все мандарины!", onPick: () => hud.closeDialogue() }],
        "top"
      );
      return;
    }

    openImportantDialogue(
      "Капибара Юдзу (ゆず)",
      "«おお…いい香りだね。みかんカーリングをしよう。 (О... какой аромат. Давайте сыграем в мандариновый кёрлинг.)»",
      [
        {
          label: "Запускаем «Мандариновый кёрлинг»! 🍊",
          onPick: () => {
            closeImportantDialogue();
            if (!requirePartnerHere()) return;
            curlingGame.start(isSoloMode());
          }
        },
        { label: "Секунду, ещё погреемся", onPick: () => closeImportantDialogue() }
      ],
      "top"
    );
  }

  function onCurlingFinish(myScore, partnerScore, totalScore) {
    const firstTime = !quest.ch5Completed;
    quest.ch5Completed = true;
    if (!quest.ornaments) quest.ornaments = [];
    if (!quest.ornaments.includes("Мандариновый фонарик")) {
      quest.ornaments.push("Мандариновый фонарик");
    }
    syncQuest();
    audio.chime(523.25, 0.18);
    setTimeout(() => audio.chime(659.25, 0.2), 130);
    setTimeout(() => audio.chime(783.99, 0.3), 260);

    const scoreLine = isSoloMode()
      ? `Набрано ${myScore} очков!`
      : `Вместе вы набрали ${totalScore} очков (ты: ${myScore}, друг: ${partnerScore})!`;

    hud.openDynamicDialogue(
      "Капибара Юдзу (ゆず)",
      firstTime
        ? `${scoreLine} «完璧なバランス…ありがとう。 (Идеальный баланс... спасибо.)» Дарю вам «Мандариновый фонарик» на ёлку и полотенчико с мандаринкой в гардероб!`
        : `${scoreLine} «とても楽しかったよ。 (Было очень здорово.)»`,
      [{ label: "Ура, идём к поезду!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  return {
    talkToTimofeyCh5,
    talkToParych,
    interactSkyLantern,
    interactEmaBoard,
    interactMandarinBowl,
    interactPineMandarin,
    onPineSnowballHit,
    interactFountain,
    interactChuteMandarin,
    interactSpaBell,
    interactSnowCapy,
    interactBabyCapy,
    onWaveNearBabyCapy,
    interactBath,
    interactBench,
    talkToYuzu,
    onCurlingFinish,
  };
}
