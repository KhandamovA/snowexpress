// ===== CHAPTER 6: FROZEN PORT «ТИХАЯ БУХТА» + CAPTAIN'S CABIN DIALOGUES =====
export function createCh6Dialogues({
  quest, hud, audio, players, getActiveIdx, isSoloMode, isCompanionFollow,
  coop, syncQuest, openImportantDialogue, closeImportantDialogue, transitionToCar,
  ch6PortScene, ch6DeckScene, fishingGame, bubblesGame, openSpyglassView,
}) {
  const talkCount = {};
  const nextIdx = (key, len) => {
    const cur = talkCount[key] || 0;
    talkCount[key] = cur + 1;
    return cur % len;
  };

  function getLanternCount() {
    return (quest.ch6LanternCrabs ? 1 : 0) + (quest.ch6LanternIce ? 1 : 0) + (quest.ch6LanternCabin ? 1 : 0);
  }

  function talkToTimofeyCh6() {
    if (!quest.ch6Completed) {
      hud.openDynamicDialogue(
        "Проводник Тимофей (барсук)",
        "Мы в Замёрзшем порту «Тихая бухта»! Вон на причале капитан Барнабас пускает морозные пузыри, а чуть дальше во льду стоит его парусник «Полярная звёздочка». Поможем им зажечь мачты и выловить судовой журнал из проруби!",
        [{ label: "Идём в порт!", onPick: () => hud.closeDialogue() }],
        "top"
      );
      return;
    }
    openImportantDialogue(
      "Проводник Тимофей (барсук)",
      "Парусник «Полярная звёздочка» сияет на всю бухту, а капитан Барнабас со Шкипером уже поднялись на хвостовую площадку нашего поезда! Отправляемся дальше?",
      [
        {
          label: "Возвращаемся в «Снежный экспресс»! 🚂",
          onPick: () => {
            closeImportantDialogue();
            audio.trainWhistle();
            coop.send({ type: "scene_force", scene: "tail_deck", entrySide: "ch6" });
            transitionToCar("tail_deck", "ch6", "«Снежный экспресс» — Хвостовая площадка");
          }
        },
        { label: "Ещё погуляем по бухте", onPick: () => closeImportantDialogue() }
      ],
      "top"
    );
  }

  function talkToBarnabas() {
    const firstMeet = !quest.ch6TalkedBarnabas;
    if (firstMeet) {
      quest.ch6TalkedBarnabas = true;
      syncQuest();
    }

    // Check Chapter 6 completion ceremony!
    if (quest.ch6ShipLit && quest.ch6LogbookFound && !quest.ch6Completed) {
      quest.ch6Completed = true;
      syncQuest();
      audio.chime(523.25, 0.2);
      setTimeout(() => audio.chime(659.25, 0.2), 140);
      setTimeout(() => audio.chime(783.99, 0.3), 280);
      ch6PortScene.spawnBurst(522, 92, "#ffd166", 24);
      openImportantDialogue(
        "Капитан Барнабас (морж)",
        "Агой! «Полярная звёздочка» сияет как в лучшие зимние ночи, и мой журнал зимних чудес снова сухой и целый! Дарю вам золотой штурвал на вашу ёлку и свою запасную капитанскую фуражку в гардероб. Возьмёте нас со Шкипером на борт вашего поезда?",
        [
          {
            label: "Добро пожаловать на «Снежный экспресс», капитан!",
            onPick: () => {
              closeImportantDialogue();
              hud.showToast("Золотой штурвал на ёлке и Капитанская фуражка в гардеробе! ⚓");
            }
          }
        ],
        "top"
      );
      return;
    }

    if (quest.ch6Completed) {
      hud.openDynamicDialogue(
        "Капитан Барнабас (морж)",
        "Лучшая зимняя вахта за сто лет! Хотите ещё раз полопать мои морозные пузыри перед отправлением, или уже бежим к Тимофею на поезд?",
        [
          {
            label: "Лопнуть хрустальные пузыри! 🫧",
            onPick: () => {
              hud.closeDialogue();
              bubblesGame.start(isSoloMode());
            }
          },
          { label: "Пойдём к Тимофею!", onPick: () => hud.closeDialogue() }
        ],
        "top"
      );
      return;
    }

    const lanterns = getLanternCount();
    let text;
    if (firstMeet) {
      text = "Агой, пассажиры полуночного экспресса! Наша «Полярная звёздочка» вмёрзла в лёд на всю зиму, но без трёх судовых фонарей на мачтах и моего судового журнала из проруби праздник какой-то неполный. Поможете старому моржу?";
    } else if (!quest.ch6ShipLit && !quest.ch6LogbookFound) {
      text = `Фонарей собрано: ${lanterns} из 3 — кажется, они затерялись где-то между каютой и краем замёрзшей бухты. А судовой журнал ждёт на дне проруби!`;
    } else if (!quest.ch6ShipLit) {
      text = `Журнал выловили — вот это улов! Осталось повесить все 3 судовых фонаря на мачту «Полярной звёздочки» (сейчас найдено ${lanterns}/3).`;
    } else {
      text = "Ох, как красиво сияет наш парусник! Осталось только выловить мой судовой журнал из светящейся проруби на льду в конце пирса — берите удочки!";
    }

    hud.openDynamicDialogue(
      "Капитан Барнабас (морж)",
      text,
      [
        {
          label: "Поиграем в «Лопни хрустальные пузыри!» 🫧",
          onPick: () => {
            hud.closeDialogue();
            bubblesGame.start(isSoloMode());
          }
        },
        { label: "Поможем, капитан!", onPick: () => hud.closeDialogue() }
      ],
      "top"
    );
  }

  function talkToShkiper() {
    const lines = quest.ch6ShipLit
      ? [
          "Кр-ря! Вот это иллюминация! Видно аж до Северного полюса! Все на борт «Снежного экспресса»!",
          "Кр-ря! Ни одна льдинка не устоит перед таким сиянием. Попробуйте позвонить в нашу латунную рынду!",
        ]
      : [
          "Кр-ря! Все на палубу! Лево руля — и заодно проверьте прорубь и капитанскую каюту!",
          "Кр-ря! Те рыжие крабики на самом краю пристани утащили наш лучший фонарь! Помашите им или поговорите по-доброму!",
        ];
    audio.chime(780, 0.12);
    hud.openDynamicDialogue(
      "Чайка-боцман Шкипер",
      lines[nextIdx("shkiper6", lines.length)],
      [{ label: "Есть, боцман!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function interactPierBench() {
    const idx = getActiveIdx();
    const seated = ch6PortScene.toggleBench(idx, players[idx]);
    if (isSoloMode() && isCompanionFollow()) {
      const other = 1 - idx;
      if (seated !== ch6PortScene.isBenchSeated(other)) {
        ch6PortScene.toggleBench(other, players[other]);
      }
    }
    audio.chime(seated ? 523.25 : 440, 0.14);
    hud.showToast(seated ? "Присели на край пирса любоваться отражением звёзд во льду ✨ (E — встать)" : "Встали с лавочки");
  }

  function interactIceHole() {
    hud.openDynamicDialogue(
      "Светящаяся прорубь",
      quest.ch6LogbookFound
        ? "В прозрачной бирюзовой воде снова мелькают золотые рыбки и бутылочки с пожеланиями. Порыбачим ещё?"
        : "Из проруби поднимается мягкое голубое сияние. Кажется, где-то на дне лежит потерянный судовой журнал капитана Барнабаса — и целая куча забавных зимних находок!",
      [
        {
          label: "Начать «Зимнюю рыбалку чудес»! 🎣",
          onPick: () => {
            hud.closeDialogue();
            fishingGame.start(isSoloMode());
          }
        },
        { label: "Попозже", onPick: () => hud.closeDialogue() }
      ],
      "top"
    );
  }

  function interactShipBell() {
    if (ch6DeckScene) ch6DeckScene.triggerBell();
    audio.chime(880, 0.32);
    setTimeout(() => audio.chime(659.25, 0.28), 120);
    hud.showToast("ДЗИНЬ-БОМ! По замёрзшей бухте разнёсся чистый звон судовой рынды 🔔");
  }

  function interactShipWheel() {
    if (ch6DeckScene) ch6DeckScene.triggerHelm();
    audio.chime(587.33, 0.18);
    const msgs = [
      "Покрутили деревянный штурвал «Полярной звёздочки»! Курс — прямо к Новому году! ⚓",
      "Шкипер с носа крикнул: «Кр-ря! Так держать, рулевой!» 🧭",
    ];
    hud.showToast(msgs[nextIdx("helm6", msgs.length)]);
  }

  function interactFoghorn() {
    if (ch6DeckScene) ch6DeckScene.triggerFoghorn();
    audio.chime(146.83, 0.55);
    setTimeout(() => audio.chime(185.0, 0.48), 90);
    hud.showToast("ТУУУ-УУУ! Басовитый гудок морского горна прокатился над фьордом 📯");
  }

  function interactDeckSpyglass() {
    audio.chime(659.25, 0.18);
    if (openSpyglassView) openSpyglassView();
  }

  function interactBottleLaunch() {
    ch6PortScene.launchWishBottle();
    audio.chime(783.99, 0.22);
    hud.showToast("Отпустили светящуюся бутылочку с новогодним желанием в бухту 🍾✨");
  }

  function interactSailorSnowman() {
    const st = ch6PortScene.advanceSnowman();
    audio.chime(st === 2 ? 783.99 : 587.33, 0.2);
    if (st === 1) hud.showToast("Слепили снеговичка прямо на льду бухты! ⛄");
    else hud.showToast("Нарядили снеговика-морячка в бескозырку и синий шарфик! ⚓⛄");
  }

  function interactMastLanterns() {
    if (quest.ch6ShipLit) {
      hud.showToast("Все три фонаря на месте — «Полярная звёздочка» сияет золотыми гирляндами! ✨");
      return;
    }
    const count = getLanternCount();
    if (count < 3) {
      hud.openDynamicDialogue(
        "Мачта «Полярной звёздочки»",
        `Крючки для судовых фонарей готовы! Сейчас у вас ${count} из 3 фонарей. Загляните в капитанскую каюту, осмотрите ледяную глыбу за кораблём и проверьте любопытных крабиков на самом краю пирса.`,
        [{ label: "Найдём остальные!", onPick: () => hud.closeDialogue() }],
        "top"
      );
      return;
    }
    quest.ch6ShipLit = true;
    syncQuest();
    if (ch6DeckScene) ch6DeckScene.spawnBurst(232, 82, "#ffd166", 26);
    audio.chime(523.25, 0.18);
    setTimeout(() => audio.chime(659.25, 0.18), 110);
    setTimeout(() => audio.chime(783.99, 0.25), 220);
    hud.openDynamicDialogue(
      "Парусник «Полярная звёздочка»",
      "Вы повесили все три судовых фонаря — и по мачтам вспыхнули тёплые новогодние гирлянды! Их свет красиво отражается в зеркальном льду бухты.",
      [{ label: "Красота! Пора к Барнабасу!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function interactIceLantern() {
    if (quest.ch6LanternIce) return;
    audio.chime(330, 0.12);
    hud.openDynamicDialogue(
      "Толстая ледяная глыба",
      "Судовой фонарь вмёрз глубоко в крепкий арктический лёд — голыми варежками такую корку не расколоть...",
      [{ label: "Разбиваем снежками!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function onIceSnowballHit(cracked = 3) {
    if (quest.ch6LanternIce) return;
    if (cracked < 3) {
      hud.showToast(`Треск! По глыбе пошли трещины (${cracked}/3) ❄️`);
      return;
    }
    quest.ch6LanternIce = true;
    syncQuest();
    ch6PortScene.spawnBurst(1256, 104, "#9ce8ff", 24);
    audio.chime(783.99, 0.26);
    const count = getLanternCount();
    hud.showToast(`Ледяная глыба рассыпалась искрами — достали судовой фонарь (${count}/3)! 🏮`);
  }

  let crabWaves = 0;
  function collectCrabLantern(reasonText) {
    if (quest.ch6LanternCrabs) return;
    quest.ch6LanternCrabs = true;
    syncQuest();
    ch6PortScene.spawnBurst(1488, 112, "#ff9e44", 18);
    audio.chime(659.25, 0.22);
    const count = getLanternCount();
    hud.openDynamicDialogue(
      "Любопытные крабики",
      `${reasonText} Фонарей собрано: ${count} из 3!`,
      [{ label: "Спасибо, малыши!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function interactCrabLantern() {
    if (quest.ch6LanternCrabs) return;
    if (ch6PortScene.getSnowmanStage && ch6PortScene.getSnowmanStage() >= 2) {
      collectCrabLantern("");
      return;
    }
    hud.openDynamicDialogue(
      "Любопытные крабики",
      "",
      [{ label: "Слепим им снеговика-морячка!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function onWaveNearCrabs() {
    if (quest.ch6LanternCrabs) return;
    crabWaves += 1;
    if (crabWaves >= 2 || (ch6PortScene.getSnowmanStage && ch6PortScene.getSnowmanStage() >= 2)) {
      collectCrabLantern("");
    } else {
      hud.showToast("Крабики весело защёлкали клешнями в ответ! 🦀");
    }
  }

  // ===== CAPTAIN'S CABIN INTERACTIONS =====
  function interactCabinStove() {
    audio.chime(523.25, 0.16);
    hud.showToast("Погрели ладошки у латунной печки — в каюте пахнет кедром и корицей 🔥");
  }

  function interactCabinMap() {
    if (!quest.ch6CabinKey && !quest.ch6LanternCabin) {
      quest.ch6CabinKey = true;
      syncQuest();
      audio.chime(880, 0.22);
      hud.openDynamicDialogue(
        "Капитанский стол",
        "Под углом старинной полярной карты блеснул маленький **латунный ключик капитана**! Наверное, он подходит к морскому сундуку под книжной полкой.",
        [{ label: "Взять латунный ключик! 🗝️", onPick: () => hud.closeDialogue() }],
        "top"
      );
      return;
    }
    hud.openDynamicDialogue(
      "Капитанская карта",
      "На карте цветными карандашами отмечены все зимние чудеса: Пряничный переулок, Снежный маяк, Пихтовый склон, Тихая бухта и — в самом центре — сияющая «Станция 00:00»!",
      [{ label: "Какой красивый маршрут!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function interactCabinLantern() {
    if (quest.ch6LanternCabin) return;
    if (!quest.ch6CabinKey) {
      audio.chime(280, 0.14);
      hud.openDynamicDialogue(
        "Морской сундук капитана",
        "Сквозь щёлку мягко пробивается свет судового фонаря, но сундук заперт на латунный замочек. Где-то в каюте должен лежать ключик...",
        [{ label: "Поищем ключ на столе!", onPick: () => hud.closeDialogue() }],
        "top"
      );
      return;
    }
    quest.ch6LanternCabin = true;
    syncQuest();
    audio.chime(783.99, 0.24);
    const count = getLanternCount();
    hud.openDynamicDialogue(
      "Морской сундук капитана",
      `Щёлк! Латунный ключик идеально подошёл — вы достали из сундука сияющий запасной судовой фонарь! Фонарей собрано: ${count} из 3!`,
      [{ label: "Отлично! 🏮", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function interactCabinGlobe() {
    audio.chime(659.25, 0.18);
    hud.showToast("Крутнули латунный глобус — внутри тихонько зазвенела музыкальная шкатулка 🌍");
  }

  // ===== MINIGAME FINISH CALLBACKS =====
  function onFishingFinish(myScore, partnerScore, totalScore, caughtCount) {
    if (!quest.ch6LogbookFound) {
      // Cozy guarantee: even if player caught only 1 item, Barnabas's logbook floats up at the end!
      quest.ch6LogbookFound = true;
      syncQuest();
    }
    audio.chime(783.99, 0.26);
    const text = isSoloMode()
      ? `Отличная рыбалка! Вытянули ${caughtCount} диковинок на ${myScore} очков — и главное, спасли Судовой журнал капитана Барнабаса!`
      : `Кооперативный улов! Общий счёт: ${totalScore} (ты: ${myScore}, друг: ${partnerScore}) — и Судовой журнал капитана спасён!`;
    hud.openDynamicDialogue(
      "Зимняя рыбалка чудес",
      text,
      [{ label: "Ура! Отнесём новости Барнабасу!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function onBubblesFinish(myScore, partnerScore, totalScore, poppedCount) {
    quest.ch6BubblesPlayed = true;
    syncQuest();
    audio.chime(880, 0.26);
    const text = isSoloMode()
      ? `Хрустальный перезвон на всю бухту! Лопнули ${poppedCount} пузырей и набрали ${myScore} очков!`
      : `Волшебная мелодия инея! Общий счёт: ${totalScore} (ты: ${myScore}, друг: ${partnerScore})!`;
    hud.openDynamicDialogue(
      "Капитан Барнабас (морж)",
      `${text} Вот это я понимаю — праздничный салют из пузырей!`,
      [{ label: "Было весело, капитан!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  return {
    talkToTimofeyCh6,
    talkToBarnabas,
    talkToShkiper,
    interactPierBench,
    interactIceHole,
    interactShipBell,
    interactShipWheel,
    interactFoghorn,
    interactDeckSpyglass,
    interactBottleLaunch,
    interactSailorSnowman,
    interactMastLanterns,
    interactIceLantern,
    onIceSnowballHit,
    interactCrabLantern,
    onWaveNearCrabs,
    interactCabinStove,
    interactCabinMap,
    interactCabinLantern,
    interactCabinGlobe,
    onFishingFinish,
    onBubblesFinish,
  };
}
