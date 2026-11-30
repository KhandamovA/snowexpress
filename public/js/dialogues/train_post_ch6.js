// ===== POST-CHAPTER 6 DYNAMIC TRAIN DIALOGUES (BARNABAS & SHKIPER ON TAIL DECK + ALL PASSENGERS UPDATED!) =====
export function createPostCh6TrainDialogues({
  quest, hud, audio, players, getActiveIdx, isSoloMode, isCompanionFollow, coop,
}) {
  const talkCount = {};
  const nextIdx = (key, len) => {
    const cur = talkCount[key] || 0;
    talkCount[key] = cur + 1;
    return cur % len;
  };

  function openBarnabasTail() {
    const lines = [
      "Агой! На хвостовой площадке ветер почти как на капитанском мостике! Только какао вкуснее!",
      "Записал в свой судовой журнал новую запись: «Встретил лучших юнг на свете и отправился на «Снежном экспрессе» навстречу полуночи!»",
      "Примерили мою капитанскую фуражку в гардеробе? С ней сразу чувствуешь попутный ветер!",
    ];
    hud.openDynamicDialogue(
      "Капитан Барнабас (морж)",
      lines[nextIdx("barnabas6", lines.length)],
      [{ label: "Семь футов под рельсами, капитан!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function openShkiperTail() {
    const lines = [
      "Кр-ря! С этой площадки видно все звёзды на сто миль вокруг! А медведь Потап отличный вперёдсмотрящий — только иногда клюёт носом!",
      "Кр-ря! Лево руля! Ой, мы же на рельсах — тогда полный вперёд к Лесному театру!",
    ];
    audio.chime(780, 0.12);
    hud.openDynamicDialogue(
      "Чайка-боцман Шкипер",
      lines[nextIdx("shkiper6t", lines.length)],
      [{ label: "Полный вперёд, Шкипер!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function openPotapPostCh6() {
    const lines = [
      "Капитан Барнабас — мировая компания! Он мне полчаса травил байки про ледяные фьорды, а Шкипер всё время поправлял курс.",
      "Когда пузыри Барнабаса замерзают на ветру, они звенят прямо как маленькие льдинки на нашем маяке.",
    ];
    hud.openDynamicDialogue("Белый медведь Потап", lines[nextIdx("potap6", lines.length)], [{ label: "Отличная команда на площадке!", onPick: () => hud.closeDialogue() }], "top");
  }

  function openBorisPostCh6() {
    const lines = [
      "Настоящий морской капитан на борту! Знаете, мне даже самому захотелось когда-нибудь сходить в плавание... ну, когда сани отпустят!",
      "Мы с Юдзу видели в окно, как зажглась ваша «Полярная звёздочка» в бухте — аж дух захватило!",
    ];
    hud.openDynamicDialogue("Олень Борис", lines[nextIdx("boris6", lines.length)], [{ label: "У нас ещё и не такое впереди!", onPick: () => hud.closeDialogue() }], "top");
  }

  function openYuzuPostCh6() {
    const lines = [
      "«氷の港の船、とてもきれいだったね。 (Корабль в замёрзшем порту был невероятно красивым.)»",
      "«船長さんのシャボン玉、みかんみたいに丸くて素敵。 (Пузыри капитана такие же круглые и чудесные, как мандаринки.)»",
    ];
    hud.openDynamicDialogue("Капибара Юдзу (ゆず)", lines[nextIdx("yuzu6", lines.length)], [{ label: "Согласны на все сто, Юдзу!", onPick: () => hud.closeDialogue() }], "top");
  }

  function openShurikPostCh6() {
    const lines = [
      "Капитан Барнабас поделился старинным морским рецептом — теперь в баре есть ароматный «Морской пряный чай» с мёдом и кардамоном! Угостить?",
      "Чайка Шкипер уже пытался утащить со стойки домашнее печенье, пришлось выдать ему отдельную порцию! Что нальём?",
    ];

    const serveDrink = (drinkName, replyText) => {
      const activeIdx = getActiveIdx();
      players[activeIdx].drink = drinkName;
      players[activeIdx].sipsLeft = 3;
      if (isSoloMode() && isCompanionFollow()) {
        const other = players[1 - activeIdx];
        other.drink = drinkName;
        other.sipsLeft = 3;
      }
      coop.send({ type: "drink", drink: drinkName, sipsLeft: 3 });
      audio.chime(659.25, 0.22);
      hud.openDynamicDialogue("Енот Шурик (бариста)", replyText, [{ label: "Спасибо, Шурик!", onPick: () => hud.closeDialogue() }], "top");
    };

    const eatSnack = (item, toastText) => {
      const activeIdx = getActiveIdx();
      players[activeIdx].eatT = 1.6;
      players[activeIdx].eatItem = item;
      if (isSoloMode() && isCompanionFollow()) {
        const other = players[1 - activeIdx];
        other.eatT = 1.6;
        other.eatItem = item;
      }
      coop.send({ type: "action", action: item === "mandarin" ? "eat_mandarin" : "eat_cookie" });
      audio.chime(587.33, 0.14);
      setTimeout(() => audio.chime(783.99, 0.18), 110);
      hud.closeDialogue();
      hud.showToast(toastText);
    };

    hud.openDynamicDialogue(
      "Енот Шурик (бариста)",
      lines[nextIdx("shurik6", lines.length)],
      [
        { label: "Морской пряный чай (новинка!)", onPick: () => serveDrink("Морской пряный чай", "Держите горячий морской чай с мёдом и пряностями — рецепт самого капитана Барнабаса!") },
        { label: "Юдзу-чай", onPick: () => serveDrink("Юдзу-чай", "Ароматный цитрусовый юдзу-чай — держите!") },
        { label: "Свежая мандаринка (съесть сразу!)", onPick: () => eatSnack("mandarin", "Ммм! Сладкая сочная мандаринка!") },
        { label: "Домашнее печенье (съесть сразу!)", onPick: () => eatSnack("cookie", "Хрум-хрум! Тёплое домашнее печенье — объедение!") },
        { label: "Какао с корицей", onPick: () => serveDrink("Какао с корицей", "Классическое какао «Снежного экспресса» — держите, пока горячее.") },
      ],
      "top"
    );
  }

  function openAglayaPostCh6() {
    const lines = [
      "Капитан Барнабас подпел моей шарманке таким бархатным басом, что даже стёкла приятно завибрировали!",
      "Хрустальные пузыри над замёрзшей бухтой звучали точь-в-точь как маленькие колокольчики.",
    ];
    hud.openDynamicDialogue("Лиса Аглая", lines[nextIdx("aglaya6", lines.length)], [{ label: "Отличная морская мелодия!", onPick: () => hud.closeDialogue() }], "top");
  }

  function openNyushaPostCh6() {
    const lines = [
      "Золотой штурвал на нашей ёлке — просто чудо! А вы правда выловили из проруби настоящий судовой журнал?",
      "Чайка Шкипер обещал доставлять нам воздушную почту прямо с мачты!",
    ];
    hud.openDynamicDialogue("Белка-почтальон Нюша", lines[nextIdx("nyusha6", lines.length)], [{ label: "И даже валенок выловили!", onPick: () => hud.closeDialogue() }], "top");
  }

  function openBulkPostCh6() {
    const lines = [
      "Я уже поставил печать «СПАСЕНО ИЗ ПРОРУБИ» на обложку журнала капитана Барнабаса. Морж был в восторге!",
      "Как выдра, я официально одобряю любую зимнюю рыбалку без проигравших.",
    ];
    hud.openDynamicDialogue("Выдра-штемпелёвщик Бульк", lines[nextIdx("bulk6", lines.length)], [{ label: "Фирменный знак качества, Бульк!", onPick: () => hud.closeDialogue() }], "top");
  }

  function openImbirPostCh6() {
    const lines = [
      "Следующей зимой обязательно испеку огромный пряничный парусник «Полярная звёздочка» с карамельными парусами!",
      "Капитан Барнабас сказал, что мои пряники вкуснее корабельных галет в тысячу раз!",
    ];
    hud.openDynamicDialogue("Пекарь Имбирь", lines[nextIdx("imbir6", lines.length)], [{ label: "Ждём пряничный парусник!", onPick: () => hud.closeDialogue() }], "top");
  }

  function openCatPostCh6() {
    const lines = [
      "Мррр... из проруби выловили золотую рыбку-фонарик? Я не буду её есть, честно — я просто хочу на неё посмотреть... мрр!",
      "Мяу! Капитанские пузыри — лучшая игрушка на свете.",
    ];
    hud.openDynamicDialogue("Кот Булочка", lines[nextIdx("cat6", lines.length)], [{ label: "Погладить любопытного кота", onPick: () => hud.closeDialogue() }], "top");
  }

  function openHedgehogPostCh6() {
    const lines = [
      "Я показал капитану Барнабасу свой детский кораблик — и он назвал меня почётным корабельным мастером! А золотой штурвал на ёлке просто сияет!",
      "Теперь в нашем поезде есть настоящий морской дух!",
    ];
    hud.openDynamicDialogue("Ёжик-игрушечник", lines[nextIdx("hedge6", lines.length)], [{ label: "Почётный мастер!", onPick: () => hud.closeDialogue() }], "top");
  }

  function openPlyukhPostCh6() {
    const lines = [
      "Как пингвин, я отлично разбираюсь в замёрзших бухтах! «Тихая бухта» получает от меня высший балл за зеркальный лёд и крабиков!",
      "А можно мне тоже потом примерить капитанскую фуражку?",
    ];
    hud.openDynamicDialogue("Пингвинёнок Плюх", lines[nextIdx("plyukh6", lines.length)], [{ label: "Конечно можно, Плюх!", onPick: () => hud.closeDialogue() }], "top");
  }

  return {
    openBarnabasTail,
    openShkiperTail,
    openPotapPostCh6,
    openBorisPostCh6,
    openYuzuPostCh6,
    openShurikPostCh6,
    openAglayaPostCh6,
    openNyushaPostCh6,
    openBulkPostCh6,
    openImbirPostCh6,
    openCatPostCh6,
    openHedgehogPostCh6,
    openPlyukhPostCh6,
  };
}
