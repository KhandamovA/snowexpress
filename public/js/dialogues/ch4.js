// ===== CHAPTER 4 DIALOGUES & INTERACTIONS («Почтовое отделение «Снежинка»») =====
export function createCh4Dialogues({
  quest, players, getActiveIdx, isSoloMode, hud, audio, coop,
  syncQuest, requirePartnerHere, openImportantDialogue, closeImportantDialogue,
  transitionToCar, ch4PostYardScene, ch4PostOfficeScene, postGame, openLetterModal,
}) {
  function countLetters() {
    return (quest.ch4Letter1 ? 1 : 0) + (quest.ch4Letter2 ? 1 : 0) + (quest.ch4Letter3 ? 1 : 0);
  }

  function talkToTimofeyCh4() {
    if (!quest.ch4Completed) {
      hud.openDynamicDialogue(
        "Проводник Тимофей (барсук)",
        "Станция «Почтовое отделение «Снежинка»»! Уютный деревянный домик чуть правее по тропинке — там хозяйничают белка Нюша и выдра Бульк. Загляните к ним, наверняка найдётся доброе дело. Поезд никуда не торопится.",
        [
          {
            label: "А что это за синий ящичек у крыльца почты?",
            onPick: () => hud.openDynamicDialogue(
              "Проводник Тимофей (барсук)",
              "Почта для близких! Если напишете там или внутри на столике пару тёплых слов друг другу, я поставлю отдельный почтовый ящик прямо в нашем вагоне-ресторане, чтобы вы смогли обменяться письмами в дороге.",
              [{ label: "Какая чудесная идея!", onPick: () => hud.closeDialogue() }],
              "top"
            )
          },
          { label: "Пойдём к почтовому отделению!", onPick: () => hud.closeDialogue() }
        ],
        "top"
      );
      return;
    }

    openImportantDialogue(
      "Проводник Тимофей (барсук)",
      "Сортировка блестяще завершена, Нюша с Бульком уже устроились на правом диванчике пассажирского вагона, а в ресторане между столиками теперь стоит ваш личный почтовый ящик! Едем дальше?",
      [
        {
          label: "Поехали обратно в поезд!",
          onPick: () => {
            closeImportantDialogue();
            if (!requirePartnerHere("Чтобы отправиться обратно в вагон, нужно подождать второго пассажира!")) return;
            audio.trainWhistle();
            hud.showToast("Поезд трогается! Загляните к почтовому ящику в ресторане и к Шурику за печеньем!");
            coop.send({ type: "scene_force", scene: "dining_car", entrySide: "left" });
            transitionToCar("dining_car", "left", "Поезд трогается! Загляните к почтовому ящику и к Шурику!");
          }
        },
        { label: "Ещё минутку погуляем по посёлку", onPick: () => closeImportantDialogue() }
      ],
      "top"
    );
  }

  function talkToNyusha() {
    if (quest.ch4Completed) {
      hud.openDynamicDialogue(
        "Белка-почтальон Нюша",
        "Это была лучшая сортировка за всю зиму! Запасная почтовая фуражка уже ждёт вас в гардеробе, а сургучная звёздочка — на ёлке в поезде. Не забудьте написать друг другу пару слов на столике справа!",
        [
          {
            label: "Сыграем в «Сортировочку чудес» ещё разок?",
            onPick: () => {
              hud.closeDialogue();
              postGame.start(isSoloMode());
            }
          },
          { label: "До встречи в вагоне, Нюша!", onPick: () => hud.closeDialogue() }
        ],
        "top"
      );
      return;
    }

    if (!quest.ch4TalkedNyusha) {
      openImportantDialogue(
        "Белка-почтальон Нюша",
        "Ой, гости с Ночного Экспресса! Какое счастье! У нас тут перед полуночью разгулялся ветер и унёс по всему посёлку три важных новогодних письма... Без них не могу запустить большой конвейер сортировки!",
        [
          {
            label: "Мы поможем их найти! Где ветер мог их оставить?",
            onPick: () => {
              quest.ch4TalkedNyusha = true;
              syncQuest();
              audio.chime(587.33, 0.2);
              openImportantDialogue(
                "Белка-почтальон Нюша",
                "Ветер унёс их куда-то вглубь посёлка — там и сугробы, и столбы, и дальняя поляна... Прогуляйтесь по улице, гляньте по сторонам. Как найдёте все три — заглядывайте ко мне!",
                [{ label: "Уже идём искать!", onPick: () => closeImportantDialogue() }],
                "top"
              );
            }
          }
        ],
        "top"
      );
      return;
    }

    const found = countLetters();
    if (found < 3) {
      const missing = [];
      if (!quest.ch4Letter1) missing.push("высоко на рогах большого снежного оленя в самом конце посёлка");
      if (!quest.ch4Letter2) missing.push("в сугробе за кормушкой со снегирями");
      if (!quest.ch4Letter3) missing.push("на телеграфном столбе у вороны");
      hud.openDynamicDialogue(
        "Белка-почтальон Нюша",
        `Уже ${found} из 3 писем на месте! Остальные всё ещё где-то гуляют по заснеженному посёлку — не торопитесь, погуляйте.`,
        [{ label: "Ищем дальше!", onPick: () => hud.closeDialogue() }],
        "top"
      );
      return;
    }

    openImportantDialogue(
      "Белка-почтальон Нюша",
      "Ура-ура, все три письма на месте! Теперь можно запускать наш новогодний конвейер! Поможете мне и Бульку разобрать поток писем и посылок? Перед началом я покажу, куда что отправлять.",
      [
        {
          label: "Запускаем «Сортировочку чудес»!",
          onPick: () => {
            closeImportantDialogue();
            if (!requirePartnerHere("Давайте зайдём на сортировку вместе со вторым пассажиром!")) return;
            postGame.start(isSoloMode());
          }
        },
        { label: "Секунду, переведём дух", onPick: () => closeImportantDialogue() }
      ],
      "top"
    );
  }

  function talkToBulk() {
    const choices = [];
    if (!quest.ch4TicketStamped) {
      choices.push({
        label: "Поставите печать на наш билет «Рейс 00:00»?",
        onPick: () => {
          quest.ch4TicketStamped = true;
          syncQuest();
          ch4PostOfficeScene.spawnStampSparkles(206, 98);
          audio.chime(523.25, 0.16);
          setTimeout(() => audio.chime(659.25, 0.22), 120);
          hud.openDynamicDialogue(
            "Выдра-штемпелёвщик Бульк",
            "Готово. Официальная «печать уюта» отделения «Снежинка» теперь на вашем золотом билете. Берегите её.",
            [{ label: "Очень красиво, спасибо!", onPick: () => hud.closeDialogue() }],
            "top"
          );
        }
      });
    }
    if (quest.ch4TalkedNyusha && !quest.ch4Letter3 && !quest.ch4HasShiny) {
      choices.push({
        label: "У вас не найдётся чего-нибудь блестящего для вороны?",
        onPick: () => {
          quest.ch4HasShiny = true;
          syncQuest();
          ch4PostOfficeScene.spawnStampSparkles(200, 96);
          audio.chime(783.99, 0.2);
          hud.openDynamicDialogue(
            "Выдра-штемпелёвщик Бульк",
            "Опять та сорока-ворона на столбах шалит? Держите блестящую пуговку-печать — она точно согласится на честный обмен.",
            [{ label: "То, что нужно, спасибо!", onPick: () => hud.closeDialogue() }],
            "top"
          );
        }
      });
    }
    choices.push({
      label: "Как вы успеваете штемпелевать столько писем?",
      onPick: () => hud.openDynamicDialogue(
        "Выдра-штемпелёвщик Бульк",
        "Секрет простой: никакой суеты. Раз — вдохнул запах хвои и сургуча, два — поставил печать. Нюша отвечает за скорость, а я — за спокойствие. Получается идеальный баланс.",
        [{ label: "Мудро!", onPick: () => hud.closeDialogue() }],
        "top"
      )
    });
    choices.push({ label: "Не буду мешать", onPick: () => hud.closeDialogue() });

    hud.openDynamicDialogue(
      "Выдра-штемпелёвщик Бульк",
      quest.ch4Completed
        ? "Отлично поработали у конвейера. Я уже собрал чемоданчик — с удовольствием прокачусь на вашем поезде."
        : "Добрый зимний вечер. Пахнет свежим снегом и красным воском, правда?",
      choices,
      "top"
    );
  }

  function interactReindeer() {
    if (quest.ch4Letter1) {
      hud.showToast("Снежный олень гордо блестит рогами — письмо с него вы уже сняли!");
      return;
    }
    hud.openDynamicDialogue(
      "Снежная скульптура оленя",
      "Высоко на ветвистых снежных рогах трепещет золотой конверт! Рукой до него никак не дотянуться...",
      [{ label: "Надо придумать, как его сбить...", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function onReindeerSnowballHit() {
    if (quest.ch4Letter1) return;
    quest.ch4Letter1 = true;
    syncQuest();
    audio.targetDing(true);
    hud.showToast(`Точный бросок! Письмо №1 плавно спланировало в руки! (${countLetters()}/3)`);
  }

  function interactShyBunny() {
    if (quest.ch4Letter2) {
      hud.showToast("Зайчик в сугробе довольно шевелит ушками — он уже отдал своё письмо!");
      return;
    }
    hud.openDynamicDialogue(
      "Застенчивый зайчик в сугробе",
      "Зайчик немного смущается незнакомцев. Если дружелюбно помахать ему или тихонько поприветствовать, он точно осмелеет.",
      [
        {
          label: "Тихонько помахать зайчику",
          onPick: () => {
            quest.ch4Letter2 = true;
            syncQuest();
            ch4PostYardScene.spawnBurst(920, 112, "#ffe28a");
            audio.chime(659.25, 0.18);
            setTimeout(() => audio.chime(880, 0.24), 130);
            hud.closeDialogue();
            hud.showToast(`Зайчик радостно подпрыгнул и протянул письмо №2! (${countLetters()}/3)`);
          }
        },
        { label: "Подожду чуть-чуть", onPick: () => hud.closeDialogue() }
      ],
      "top"
    );
  }

  function onWaveNearBunny() {
    if (quest.ch4Letter2) return;
    quest.ch4Letter2 = true;
    syncQuest();
    ch4PostYardScene.spawnBurst(920, 112, "#ffe28a");
    audio.chime(659.25, 0.18);
    setTimeout(() => audio.chime(880, 0.24), 130);
    hud.showToast(`Зайчик заулыбался от приветствия и отдал письмо №2! (${countLetters()}/3)`);
  }

  function interactCrow() {
    if (quest.ch4Letter3) {
      hud.showToast("Ворона на телеграфном столбе любуется блестящей пуговкой и важно кивает вам.");
      return;
    }
    if (!quest.ch4HasShiny) {
      hud.openDynamicDialogue(
        "Ворона на телеграфном столбе",
        "Кар-р! Просто так такую блестящую бумажку я не отдам — вот если бы у вас нашлась вещица ещё более блестящая...",
        [{ label: "Поищу что-нибудь блестящее...", onPick: () => hud.closeDialogue() }],
        "top"
      );
      return;
    }
    hud.openDynamicDialogue(
      "Ворона на телеграфном столбе",
      "О-о-о, кар-р! Вот это настоящее сокровище! Меняемся?",
      [
        {
          label: "Отдать блестящую пуговицу в обмен на письмо",
          onPick: () => {
            quest.ch4Letter3 = true;
            syncQuest();
            ch4PostYardScene.spawnBurst(1150, 62, "#ffe28a");
            audio.targetDing(true);
            hud.closeDialogue();
            hud.showToast(`Честный обмен! Письмо №3 получено! (${countLetters()}/3)`);
          }
        }
      ],
      "top"
    );
  }

  function interactMailboxes() {
    ch4PostYardScene.clackMailboxes();
    audio.chime(440, 0.1);
    setTimeout(() => audio.chime(554.37, 0.12), 90);
    hud.showToast("Почтовые ящики весело хлопнули крышками — из них посыпались снежные искорки!");
  }

  function interactBirdFeeder() {
    ch4PostYardScene.feedBullfinches();
    audio.chime(784, 0.14);
    setTimeout(() => audio.chime(987.77, 0.16), 110);
    hud.showToast("Снегири радостно зачирикали и слетелись к кормушке за семечками!");
  }

  function interactWritingDesk() {
    if (openLetterModal) openLetterModal();
  }

  function onPostMinigameFinish(myScore, partnerScore, totalScore) {
    const firstTime = !quest.ch4Completed;
    quest.ch4Completed = true;
    if (!quest.ornaments) quest.ornaments = [];
    if (!quest.ornaments.includes("Сургучная звёздочка")) {
      quest.ornaments.push("Сургучная звёздочка");
    }
    syncQuest();
    audio.chime(523.25, 0.18);
    setTimeout(() => audio.chime(659.25, 0.2), 130);
    setTimeout(() => audio.chime(783.99, 0.3), 260);

    const scoreLine = isSoloMode()
      ? `Вы разобрали ${myScore} отправлений!`
      : `Вместе вы разобрали ${totalScore} отправлений (ты: ${myScore}, напарник: ${partnerScore})!`;

    hud.openDynamicDialogue(
      "Белка-почтальон Нюша",
      firstTime
        ? `${scoreLine} Конвейер сияет, все письма ушли вовремя! Забирайте нашу «Сургучную звёздочку» на ёлку в поезде и синюю почтовую фуражку в гардероб! А ещё обязательно напишите друг другу письмо на столике справа — в поезде его уже будет ждать почтовый ящик!`
        : `${scoreLine} Какая слаженная команда — ни одной потерянной посылки!`,
      [
        {
          label: "Написать письмо напарнику прямо сейчас!",
          onPick: () => {
            hud.closeDialogue();
            if (openLetterModal) openLetterModal();
          }
        },
        { label: "Ура, пойдём к поезду!", onPick: () => hud.closeDialogue() }
      ],
      "top"
    );
  }


  function interactStrudelTable() {
    const activeIdx = getActiveIdx();
    const me = players[activeIdx];
    if (me) {
      me.eatT = 1.65;
      me.eatItem = "cookie";
    }
    coop.send({ type: "action", action: "eat_cookie" });
    ch4PostOfficeScene.spawnStampSparkles(66, 94);
    audio.chime(587.33, 0.14);
    setTimeout(() => audio.chime(783.99, 0.18), 110);
    hud.showToast("Ммм... тёплый яблочный штрудель с корицей и сахарной пудрой — объедение!");
  }

  function interactBench() {
    const activeIdx = getActiveIdx();
    const sat = ch4PostYardScene.toggleBenchSit(activeIdx, players);
    audio.chime(sat ? 523.25 : 440, 0.12);
    if (sat) hud.showToast("Присели на заснеженную лавочку — можно любоваться падающими письмами и снегом ✨");
  }

  function interactSled() {
    const activeIdx = getActiveIdx();
    const otherIdx = activeIdx === 0 ? 1 : 0;
    const st = ch4PostYardScene.getSledState();

    // If I'm already riding -> hop out!
    if (st.rider === activeIdx) {
      st.rider = -1;
      if (players[activeIdx]) players[activeIdx].y = 124;
      ch4PostYardScene.setSledState(st);
      coop.send({ type: "sled_sync", sled: st });
      audio.chime(440, 0.12);
      hud.showToast("Спрыгнули с санок!");
      return;
    }
    // If I'm already pulling -> let go of rope!
    if (st.puller === activeIdx) {
      st.puller = -1;
      ch4PostYardScene.setSledState(st);
      coop.send({ type: "sled_sync", sled: st });
      audio.chime(440, 0.12);
      hud.showToast("Отпустили верёвку санок!");
      return;
    }

    // If partner is sitting in the sled -> immediately grab the rope and pull them!
    if (st.rider === otherIdx) {
      st.puller = activeIdx;
      ch4PostYardScene.setSledState(st);
      coop.send({ type: "sled_sync", sled: st });
      audio.chime(659.25, 0.18);
      hud.showToast("Взяли санки за верёвку — везите напарника по посёлку! (E — отпустить)");
      return;
    }

    // Otherwise offer a quick cozy choice: sit in sled OR pull companion (in solo) / grab rope!
    const choices = [
      {
        label: "Сесть в санки 🛷",
        onPick: () => {
          const ns = ch4PostYardScene.getSledState();
          ns.rider = activeIdx;
          if (ns.puller === activeIdx) ns.puller = -1;
          ch4PostYardScene.setSledState(ns);
          coop.send({ type: "sled_sync", sled: ns });
          audio.chime(659.25, 0.16);
          hud.closeDialogue();
          hud.showToast("Устроились в санках! Второй игрок может подойти и повезти вас на E!");
        }
      },
      {
        label: isSoloMode() ? "Посадить напарника и везти санки!" : "Взять верёвку и повезти санки!",
        onPick: () => {
          const ns = ch4PostYardScene.getSledState();
          if (isSoloMode()) ns.rider = otherIdx;
          ns.puller = activeIdx;
          ch4PostYardScene.setSledState(ns);
          coop.send({ type: "sled_sync", sled: ns });
          audio.chime(659.25, 0.18);
          hud.closeDialogue();
          hud.showToast("Поехали! Везите санки по заснеженному посёлку! (E — отпустить)");
        }
      },
      { label: "Не сейчас", onPick: () => hud.closeDialogue() }
    ];
    hud.openDynamicDialogue("Деревянные санки", "Резные зимние санки с золотой верёвочкой! Кто сегодня едет, а кто везёт?", choices, "top");
  }

  return {
    talkToTimofeyCh4,
    talkToNyusha,
    talkToBulk,
    interactReindeer,
    onReindeerSnowballHit,
    interactShyBunny,
    onWaveNearBunny,
    interactCrow,
    interactMailboxes,
    interactBirdFeeder,
    interactWritingDesk,
    interactStrudelTable,
    interactBench,
    interactSled,
    onPostMinigameFinish,
  };
}
