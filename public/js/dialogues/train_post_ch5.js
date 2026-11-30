// ===== POST-CHAPTER 5 DYNAMIC TRAIN DIALOGUES (BORIS MEETS YUZU + YUZU SPEAKS JAPANESE + SHURIK YUZU TEA!) =====
export function createPostCh5TrainDialogues({
  quest, hud, audio, players, getActiveIdx, isSoloMode, isCompanionFollow, coop,
}) {
  const talkCount = {};
  const nextIdx = (key, len) => {
    const cur = talkCount[key] || 0;
    talkCount[key] = cur + 1;
    return cur % len;
  };

  function openBorisPostCh5() {
    const idx = nextIdx("boris5", 3);
    if (idx === 0) {
      hud.openDynamicDialogue(
        "Олень Борис",
        "Стоп... это же... ЖИВАЯ КАПИБАРА?! В ХАЛАТИКЕ?! Я же от писем про капибар в отгул ушёл!",
        [
          {
            label: "Познакомьтесь, Борис — это Юдзу, она очень спокойная!",
            onPick: () => hud.openDynamicDialogue(
              "Олень Борис",
              "Хм... а знаете... в ней и правда есть какое-то великое спокойствие. Ладно, признаю — теперь я понимаю, почему её все просят на Новый год!",
              [{ label: "Вот и подружились!", onPick: () => hud.closeDialogue() }],
              "top"
            )
          },
          { label: "Она привезла нам юдзу-чай!", onPick: () => hud.closeDialogue() }
        ],
        "top"
      );
      return;
    }
    const greetings = [
      "Мы с Юдзу уже полчаса молча пьём горячее и смотрим в окно. Я по-японски ни слова не понимаю, но чувствую, что мы идеально друг друга поняли!",
      "Попросил Юдзу научить меня держать мандаринку на рогах... но она каждый раз скатывается прямо в кружку с какао.",
    ];
    hud.openDynamicDialogue(
      "Олень Борис",
      greetings[(idx - 1) % greetings.length],
      [{ label: "У вас отличный дуэт, Борис!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function openYuzuDining() {
    const greetings = [
      "«とても暖かい列車だね。向かいのトナカイさんも優しい。 (Очень тёплый поезд. И олень напротив очень душевный.)»",
      "«ゆず茶とクッキーの香り…心が落ち着くよ。 (Аромат юдзу-чая и печенья... сердце успокаивается.)»",
      "«頭にみかんを乗せれば、冬も怖くない。 (Если положить на голову мандаринку — любая зима нипочём.)»",
    ];
    hud.openDynamicDialogue(
      "Капибара Юдзу (ゆず)",
      greetings[nextIdx("yuzu5", greetings.length)],
      [
        {
          label: "Вам не скучно без горячего источника?",
          onPick: () => hud.openDynamicDialogue(
            "Капибара Юдзу (ゆず)",
            "«いいえ。優しい仲間がいれば、温泉はいつも心の中にあるよ。 (Нет. Пока рядом добрые попутчики — горячий источник всегда внутри сердца.)»",
            [{ label: "Какая мудрость!", onPick: () => hud.closeDialogue() }],
            "top"
          )
        },
        { label: "Уютной дороги, Юдзу!", onPick: () => hud.closeDialogue() }
      ],
      "top"
    );
  }

  function openShurikPostCh5() {
    const greetings = [
      "После горячих источников у меня в меню две новинки: ароматный юдзу-чай и свежие спелые мандаринки прямо с Пихтового склона!",
      "Видели лицо Бориса, когда сюда зашла Юдзу в халатике? Я чуть поднос не выронил! Налить чего-нибудь горячего или угостить мандаринкой?",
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
      greetings[nextIdx("shurik5", greetings.length)],
      [
        { label: "Юдзу-чай (новинка!)", onPick: () => serveDrink("Юдзу-чай", "Держите ароматный цитрусовый юдзу-чай с долькой мандарина! Три тёплых глотка — как в горячем источнике!") },
        { label: "Свежая мандаринка (съесть сразу!)", onPick: () => eatSnack("mandarin", "Ммм! Сладкая сочная мандаринка с Пихтового склона — пахнет настоящим Новым годом!") },
        { label: "Горячее молоко", onPick: () => serveDrink("Горячее молоко", "Тёплое молоко с мягкой пенкой — держите!") },
        { label: "Домашнее печенье (съесть сразу!)", onPick: () => eatSnack("cookie", "Хрум-хрум! Тёплое домашнее печенье — объедение!") },
        { label: "Какао с корицей", onPick: () => serveDrink("Какао с корицей", "Классическое какао «Снежного экспресса» — держите, пока горячее.") },
      ],
      "top"
    );
  }

  function openAglayaPostCh5() {
    const greetings = [
      "Капибара Юдзу — самая спокойная слушательница за всю историю моей шарманки! Она даже под самый быстрый вальс просто блаженно жмурится.",
      "Эти парящие фонарики над источниками были как настоящая сказка, правда?",
    ];
    hud.openDynamicDialogue("Лиса Аглая", greetings[nextIdx("aglaya5", greetings.length)], [{ label: "Правда сказка!", onPick: () => hud.closeDialogue() }], "top");
  }

  function openNyushaPostCh5() {
    const greetings = [
      "Ой, я попробовала поносить мандаринку на голове, как Юдзу — она продержалась целых три секунды, пока я не чихнула!",
      "Смотрите, как оранжевый мандариновый фонарик красиво светится рядом с нашей сургучной звёздочкой!",
    ];
    hud.openDynamicDialogue("Белка-почтальон Нюша", greetings[nextIdx("nyusha5", greetings.length)], [{ label: "Ёлка стала ещё ярче!", onPick: () => hud.closeDialogue() }], "top");
  }

  function openBulkPostCh5() {
    const greetings = [
      "У капибары Юдзу потрясающая выдержка. Даже мне есть чему у неё поучиться.",
      "После тёплых источников и пара так приятно снова ехать сквозь ночной снег.",
    ];
    hud.openDynamicDialogue("Выдра-штемпелёвщик Бульк", greetings[nextIdx("bulk5", greetings.length)], [{ label: "Полный дзен, Бульк!", onPick: () => hud.closeDialogue() }], "top");
  }

  function openPotapPostCh5() {
    const greetings = [
      "Видел, как над вековыми пихтами поднимались тёплые бумажные фонарики! С площадки поезда они казались новыми звёздами.",
      "В вагоне теперь пахнет мандаринами — значит, Новый год уже совсем близко!",
    ];
    hud.openDynamicDialogue("Белый медведь Потап", greetings[nextIdx("potap5", greetings.length)], [{ label: "Совсем близко, Потап!", onPick: () => hud.closeDialogue() }], "top");
  }


  function openImbirPostCh5() {
    const greetings = [
      "Я попробовал юдзу-чай у Шурика — теперь мечтаю испечь пряники с мандариновой глазурью! Только бы от волнения пуговицы не треснули!",
      "Слыхали, как Борис чуть кружку не выронил при виде Капибары Юдзу? Весь поезд хохотал!",
    ];
    hud.openDynamicDialogue("Пекарь Имбирь", greetings[nextIdx("imbir5", greetings.length)], [{ label: "У тебя точно получатся лучшие пряники!", onPick: () => hud.closeDialogue() }], "top");
  }

  function openCatPostCh5() {
    const greetings = [
      "Мррр... пахнет горячим паром, мандаринками и молоком. Кажется, я хочу дружить с этой большой спокойной капибарой!",
      "Мяу! Если положить мандаринку на голову — я тоже буду как Юдзу? ...Нет, лучше просто подремлю.",
    ];
    hud.openDynamicDialogue("Кот Булочка", greetings[nextIdx("cat5", greetings.length)], [{ label: "Погладить мурлыкающего кота", onPick: () => hud.closeDialogue() }], "top");
  }

  function openHedgehogPostCh5() {
    const greetings = [
      "Мандариновый фонарик на нашей ёлке светится так тепло, будто кусочек лета среди зимы! Даже мой кораблик на подоконнике стал оранжевым от его света.",
      "Никогда раньше не видел капибару в пушистом халатике! Пожалуй, вырежу в следующем году ёлочную игрушку-капибару с мандаринкой.",
    ];
    hud.openDynamicDialogue("Ёжик-игрушечник", greetings[nextIdx("hedge5", greetings.length)], [{ label: "Это будет лучшая игрушка!", onPick: () => hud.closeDialogue() }], "top");
  }

  function openPlyukhPostCh5() {
    const greetings = [
      "Вы видели, как в долине летали бумажные фонарики?! И я тоже хочу полотенчико с мандаринкой на голову — мне пойдёт к бабочке!",
      "Борис и Юдзу теперь лучшие друзья! Какой же у нас удивительный поезд собрался!",
    ];
    hud.openDynamicDialogue("Пингвинёнок Плюх", greetings[nextIdx("plyukh5", greetings.length)], [{ label: "Тебе очень пойдёт, Плюх!", onPick: () => hud.closeDialogue() }], "top");
  }

  return {
    openBorisPostCh5,
    openYuzuDining,
    openShurikPostCh5,
    openAglayaPostCh5,
    openNyushaPostCh5,
    openBulkPostCh5,
    openPotapPostCh5,
    openImbirPostCh5,
    openCatPostCh5,
    openHedgehogPostCh5,
    openPlyukhPostCh5,
  };
}
