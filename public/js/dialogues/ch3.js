// ===== CHAPTER 3 DIALOGUES & INTERACTIONS («Снежный маяк на перевале») =====
export function createCh3Dialogues({
  quest, players, getActiveIdx, isSoloMode, hud, audio, coop,
  syncQuest, requirePartnerHere, openImportantDialogue, closeImportantDialogue,
  transitionToCar, ch3PassScene, ch3LighthouseScene, ch3CliffScene, lighthouseGame, openSpyglassView,
}) {
  let spyglassIdx = 0;
  const spyglassViews = [
    "В латунную трубу видно, как над далёким еловым лесом кружится яркая зимняя комета с серебристым хвостом ✨",
    "Вдали за перевалом мелькают тёплые огоньки маленького деревянного домика с флажками — кажется, там почтовая станция «Снежинка»!",
    "На самом краю ночного горизонта, сквозь зелёные ленты сияния, еле заметно мерцает золотая искра «Станции 00:00»...",
  ];

  function talkToTimofeyCh3() {
    if (!quest.ch3LighthouseLit) {
      hud.openDynamicDialogue(
        "Проводник Тимофей (барсук)",
        "Туман сегодня густой, как тёплое молоко... Старина Потап наверху, наверное, снова задремал. Прогуляйтесь по тропинке, разбудите его потихоньку — он любит, когда гости приходят не спеша. А я пока чайник поставлю.",
        [
          {
            label: "Тимофей, а как мы вообще попали на этот поезд?",
            onPick: () => hud.openDynamicDialogue(
              "Проводник Тимофей (барсук)",
              "А он сам решает, где притормозить. Когда в самом конце года двум близким людям очень нужен тихий вечер и чуть-чуть чуда — экспресс просто открывает двери. Вот и весь секрет.",
              [{ label: "Какой добрый поезд...", onPick: () => hud.closeDialogue() }],
              "top"
            )
          },
          { label: "Пойдём к маяку!", onPick: () => hud.closeDialogue() }
        ],
        "top"
      );
      return;
    }

    if (!requirePartnerHere()) return;
    openImportantDialogue(
      "Проводник Тимофей (барсук)",
      "Вы только поглядите — туман как рукой сняло! Дорога к почтовой станции «Снежинка» открыта, а Потап уже устроился на хвостовой площадке с кружкой хвойного чая. Едем дальше?",
      [
        { label: "Ещё минутку полюбуемся сиянием", onPick: closeImportantDialogue },
        {
          label: "Возвращаемся в «Снежный экспресс»!",
          onPick: () => {
            closeImportantDialogue();
            quest.ch3Completed = true;
            if (!quest.ornaments.includes("Мини-маячок")) quest.ornaments.push("Мини-маячок");
            syncQuest();
            audio.trainWhistle();
            coop.send({ type: "scene_force", scene: "tail_deck", entrySide: "left" });
            transitionToCar("tail_deck", "left", "Потап уже сидит на краю площадки, а мини-маячок светит на ёлке ✨");
          }
        }
      ],
      "top"
    );
  }

  function talkToPotapLighthouse() {
    if (quest.ch3LighthouseLit) {
      hud.openDynamicDialogue(
        "Белый медведь Потап",
        "А что, в ней тепло! Спускайтесь к Тимофею — я сейчас запру маяк и присоединюсь к вам в хвосте поезда. Держите на память мини-маячок на вашу ёлочку!",
        [
          { label: "Увидимся на борту, Потап!", onPick: () => hud.closeDialogue() },
          {
            label: "Сыграть под куполом ещё раз ✨",
            onPick: () => {
              hud.closeDialogue();
              lighthouseGame.start(isSoloMode(), players);
            }
          }
        ]
      );
      return;
    }

    if (!quest.ch3TalkedPotap) {
      quest.ch3TalkedPotap = true;
      syncQuest();
      audio.chime(440, 0.22);
      hud.openDynamicDialogue(
        "Белый медведь Потап",
        "Ой... это уже поезд пришёл? А я слушаю — будильник играет так ласково, совсем как колыбельная... Опять перепутал его с музыкальной шкатулкой.",
        [
          {
            label: "Внизу густой туман — поможем зажечь маяк!",
            onPick: () => hud.openDynamicDialogue(
              "Белый медведь Потап",
              "Заходите, заходите. Чайник с хвойным чаем ещё тёплый! А справа лестница наверх, под купол — огоньки сияния сегодня стеснительные, вдвоём вы быстро их уговорите!",
              [{ label: "Поднимемся по лестнице под купол!", onPick: () => hud.closeDialogue() }]
            )
          }
        ]
      );
      return;
    }

    hud.openDynamicDialogue(
      "Белый медведь Потап",
      "Лестница справа ведёт прямо под стеклянный купол! Если встанете с другом поближе друг к другу, между вами протянется золотая ниточка сияния — огоньки её обожают.",
      [
        {
          label: "Подняться под купол прямо сейчас",
          onPick: () => {
            hud.closeDialogue();
            lighthouseGame.start(isSoloMode(), players);
          }
        },
        { label: "Ещё попьём хвойного чая", onPick: () => hud.closeDialogue() }
      ]
    );
  }

  function handlePassInteract(me, activeIdx) {
    if (ch3PassScene.isSeated(activeIdx)) {
      ch3PassScene.toggleBenchSit(activeIdx, players);
      audio.chime(523.25, 0.14);
      hud.showToast("Встали со смотровой лавочки");
      return;
    }
    const near = ch3PassScene.getNearestSpot(me);
    if (near === "timofey") talkToTimofeyCh3();
    else if (near && near.startsWith("bell_")) {
      const idx = Number(near.slice(5));
      ch3PassScene.ringBell(idx, audio);
      hud.showToast("По перевалу поплыло чистое горное эхо... ✨");
    } else if (near === "cableCar") { interactCableCar(); }
    else if (near === "weathervane") {
      ch3PassScene.spinWeathervane(audio);
      hud.showToast("Снежный флюгер весело закружился на горном ветру!");
    } else if (near === "stoneLantern") {
      ch3PassScene.warmStoneLantern(audio);
      hud.showToast("Каменный фонарик вспыхнул теплее — светлячки закружились вокруг ✨");
    } else if (near === "bench") {
      ch3PassScene.toggleBenchSit(activeIdx, players);
      audio.auroraChime();
      hud.showToast("Тихо любуемся северным сиянием... (нажмите E, чтобы встать)");
    } else if (near === "doorLight") {
      transitionToCar("ch3_lighthouse", null, "Внутри Снежного маяка тепло и пахнет хвоей...");
    } else {
      hud.showToast("Над перевалом тихо переливается северное сияние...");
    }
  }

  function handleLighthouseInteract(me) {
    const near = ch3LighthouseScene.getNearestSpot(me);
    if (near === "doorExit") {
      transitionToCar("ch3_pass", "lighthouse", "Снежный маяк на перевале");
    } else if (near === "potap") {
      talkToPotapLighthouse();
    } else if (near === "teaTable") {
      me.drink = "Хвойный чай";
      me.sipsLeft = 3;
      coop.send({ type: "drink", drink: me.drink, sipsLeft: 3 });
      audio.chime(659.25, 0.18);
      ch3LighthouseScene.spawnSparkles(76, 90, "#48e5a8");
      hud.showToast("Налит ароматный хвойный чай (3 глотка по C)!");
    } else if (near === "alarm") {
      ch3LighthouseScene.triggerAlarmChime();
      audio.auroraChime();
      hud.showToast("Будильник Потапа нежно проиграл колыбельную... 🎵");
    } else if (near === "spyglass") {
      audio.auroraChime();
      if (openSpyglassView) openSpyglassView();
    } else if (near === "stairs") {
      if (!quest.ch3TalkedPotap && !quest.ch3LighthouseLit) {
        hud.openDynamicDialogue(
          "Лестница под купол",
          "Сначала стоит потихоньку разбудить Потапа в кресле — вдруг он и не знает, что к нему гости пришли!",
          [{ label: "Подойдём к Потапу", onPick: () => hud.closeDialogue() }]
        );
      } else {
        lighthouseGame.start(isSoloMode(), players);
      }
    } else {
      hud.showToast("В маяке потрескивает камин и пахнет свежей хвоей...");
    }
  }


  function interactCableCar() {
    hud.openDynamicDialogue(
      "Старый канатный подъёмник",
      "Скрипучая деревянная кабинка покачивается на тросе, уходящем вверх в туман к одинокому утёсу над ущельем. Прокатиться наверх?",
      [
        {
          label: "Сесть в кабинку и поехать на утёс 🚡",
          onPick: () => {
            hud.closeDialogue();
            audio.chime(587.33, 0.18);
            transitionToCar("ch3_cliff", "pass", "Старый подъёмник поднял вас на снежный утёс над ущельем ✨");
          }
        },
        { label: "Остаться на тропе", onPick: () => hud.closeDialogue() }
      ],
      "top"
    );
  }

  function interactCliffCableCar() {
    hud.openDynamicDialogue(
      "Кабинка подъёмника",
      "Трос тихо поскрипывает на ветру. Спуститься обратно на тропу к Снежному маяку?",
      [
        {
          label: "Спуститься обратно на перевал 🚡",
          onPick: () => {
            hud.closeDialogue();
            audio.chime(523.25, 0.18);
            transitionToCar("ch3_pass", "cablecar", "Вернулись на горную тропу перевала");
          }
        },
        { label: "Ещё погуляем по утёсу", onPick: () => hud.closeDialogue() }
      ],
      "top"
    );
  }

  function interactBooConsole() {
    if (!ch3CliffScene) return;
    const on = ch3CliffScene.toggleDoorPower();
    coop.send({ type: "world_fx", kind: "ch3_boo_console" });
    audio.chime(on ? 783.99 : 392, 0.2);
    hud.showToast(
      on
        ? "Пульт щёлкнул! Красная лампочка над дверью с цветочками загорелась 🔴✨"
        : "Питание станции двери отключено"
    );
  }

  function interactBooDoor() {
    if (!ch3CliffScene) return;
    const active = ch3CliffScene.isDoorActive();
    hud.openDynamicDialogue(
      "Странная белая дверь с розовыми цветочками",
      active
        ? "Над дверью мягко светится красная лампочка, а из-под порога тянет теплом детской комнаты. Кажется, эта дверь сюда попала с самого этажа страха — но теперь здесь слышен только детский смех."
        : "Посреди заснеженного горного утёса стоит массивная стальная рама со старой белой дверью в розовых цветочках. Слева мигает металлический пульт управления.",
      [
        {
          label: "Постучать потихоньку и заглянуть в щёлочку ✨",
          onPick: () => {
            ch3CliffScene.triggerDoorPeek();
            coop.send({ type: "world_fx", kind: "ch3_boo_peek" });
            audio.chime(659.25, 0.16);
            setTimeout(() => audio.chime(880, 0.22), 130);
            hud.openDynamicDialogue(
              "Из-за двери...",
              "Дверь чуть приоткрывается — тёплый золотой свет падает на снег, и изнутри доносится звонкое, счастливое: «Киса!!» ...а потом тихий смех и шелест плюшевых игрушек.",
              [{ label: "Улыбнуться и тихонько прикрыть дверь 🌸", onPick: () => hud.closeDialogue() }],
              "top"
            );
          }
        },
        { label: "Отойти", onPick: () => hud.closeDialogue() }
      ],
      "top"
    );
  }

  function interactCliffEdge() {
    audio.chime(587.33, 0.16);
    hud.openDynamicDialogue(
      "Край снежного утёса",
      "Кругом отвесные скалы и тишина, а далеко-далеко внизу в морозной дымке светится крошечный «Снежный экспресс». Удивительно, какие двери иногда прячутся в горах.",
      [{ label: "Красота...", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  return {
    interactCableCar, interactCliffCableCar, interactBooConsole, interactBooDoor, interactCliffEdge, talkToTimofeyCh3, talkToPotapLighthouse, handlePassInteract, handleLighthouseInteract };
}
