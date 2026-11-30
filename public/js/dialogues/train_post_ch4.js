// ===== POST-CHAPTER 4 DYNAMIC TRAIN DIALOGUES (NYUSHA, BULK, MAILBOX, MILK & COOKIES!) =====
export function createPostCh4TrainDialogues({
  quest, hud, audio, players, getActiveIdx, isSoloMode, isCompanionFollow, coop, openLetterModal,
}) {
  const talkCount = {};
  const nextIdx = (key, len) => {
    const cur = talkCount[key] || 0;
    talkCount[key] = cur + 1;
    return cur % len;
  };

  function openNyushaWagon() {
    const greetings = [
      "Ой, как же мягко! После целого дня у сортировочного конвейера просто сидеть и смотреть в окно — настоящее чудо!",
      "Пахнет горячим молоком и домашним печеньем! Шурик сказал, что испёк его специально после нашей станции. Вы уже попробовали?",
      "Смотрите, как наша звёздочка светится рядом с маячком и колокольчиком! Прямо вся наша зимняя дорога на одной ёлке.",
    ];
    hud.openDynamicDialogue(
      "Белка-почтальон Нюша",
      greetings[nextIdx("nyusha", greetings.length)],
      [
        {
          label: "А кто остался присматривать за почтой «Снежинка»?",
          onPick: () => hud.openDynamicDialogue(
            "Белка-почтальон Нюша",
            "Мы оставили главный ключ снегирям и дедушке-барсуку из соседней избушки! А все новогодние письма вы с нами уже разобрали, так что сегодня можно смело ехать к «Станции 00:00»!",
            [{ label: "Вот это правильно!", onPick: () => hud.closeDialogue() }],
            "top"
          )
        },
        {
          label: "Синяя фуражка нам очень идёт, спасибо!",
          onPick: () => hud.openDynamicDialogue(
            "Белка-почтальон Нюша",
            "Ещё бы! Золотая снежинка на козырьке — знак почётного зимнего почтальона!",
            [{ label: "Носим с гордостью!", onPick: () => hud.closeDialogue() }],
            "top"
          )
        },
        { label: "Отдыхайте, Нюша!", onPick: () => hud.closeDialogue() }
      ],
      "top"
    );
  }

  function openBulkWagon() {
    const greetings = [
      "Вагон мягко покачивается — ровно в такт моему любимому ритму. Шлёп... тук-тук... красота.",
      "Познакомился тут с пекарем Имбирём и ежом-игрушечником. Договорились, что в следующем году будем отправлять пряники с моей сургучной печатью.",
    ];
    hud.openDynamicDialogue(
      "Выдра-штемпелёвщик Бульк",
      greetings[nextIdx("bulk", greetings.length)],
      [
        {
          label: "Вам нравится в нашем поезде?",
          onPick: () => hud.openDynamicDialogue(
            "Выдра-штемпелёвщик Бульк",
            "Очень. Здесь никто никуда не бежит, а в вагоне-ресторане теперь стоит ваш личный почтовый ящик. Вы уже заглядывали проверить, пришло ли письмо от напарника?",
            [{ label: "Обязательно заглянем!", onPick: () => hud.closeDialogue() }],
            "top"
          )
        },
        { label: "Уютной поездки, Бульк!", onPick: () => hud.closeDialogue() }
      ],
      "top"
    );
  }

  function openTrainMailbox() {
    const activeIdx = getActiveIdx();
    const otherIdx = activeIdx === 0 ? 1 : 0;
    const myName = players[activeIdx]?.name || `Пассажир ${activeIdx + 1}`;
    const otherName = players[otherIdx]?.name || `Пассажир ${otherIdx + 1}`;
    const letters = quest.playerLetters || ["", ""];
    const incoming = (letters[otherIdx] || "").trim();
    const outgoing = (letters[activeIdx] || "").trim();

    const choices = [];
    if (incoming) {
      choices.push({
        label: `Прочитать письмо от ${otherName} 💌`,
        onPick: () => {
          audio.chime(659.25, 0.18);
          setTimeout(() => audio.chime(880, 0.25), 140);
          hud.openDynamicDialogue(
            `Письмо от ${otherName}`,
            `«${incoming}»`,
            [
              {
                label: outgoing ? "Переписать своё ответное письмо" : "Написать ответное письмо",
                onPick: () => {
                  hud.closeDialogue();
                  if (openLetterModal) openLetterModal();
                }
              },
              { label: "Сохранить в сердце ✨", onPick: () => hud.closeDialogue() }
            ],
            "top"
          );
        }
      });
    }
    choices.push({
      label: outgoing ? `Изменить своё письмо для ${otherName}` : `Написать письмо для ${otherName} ✉️`,
      onPick: () => {
        hud.closeDialogue();
        if (openLetterModal) openLetterModal();
      }
    });
    choices.push({ label: "Закрыть ящичек", onPick: () => hud.closeDialogue() });

    const intro = incoming
      ? `В синем почтовом ящичке лежит тёплое запечатанное письмо от ${otherName}!`
      : (outgoing
        ? `Твоё письмо для ${otherName} аккуратно лежит в ящике и ждёт адресата. А входящих писем для ${myName} пока нет.`
        : `Уютный синий почтовый ящик между столиками. Здесь вы с ${otherName} можете обмениваться настоящими письмами прямо в дороге!`);

    hud.openDynamicDialogue("Почтовый ящик «Рейса 00:00»", intro, choices, "top");
  }

  function openShurikPostCh4() {
    const greetings = [
      "После почты «Снежинка» у меня в меню новинки: парное горячее молоко и домашнее печенье — оно прямо тает во рту!",
      "Смотрю, Тимофей поставил вам тут почтовый ящик! А к чтению писем нет ничего лучше горячего молока с печенькой.",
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

    const eatCookie = () => {
      const activeIdx = getActiveIdx();
      players[activeIdx].eatT = 1.6;
      players[activeIdx].eatItem = "cookie";
      if (isSoloMode() && isCompanionFollow()) {
        const other = players[1 - activeIdx];
        other.eatT = 1.6;
        other.eatItem = "cookie";
      }
      coop.send({ type: "action", action: "eat_cookie" });
      audio.chime(587.33, 0.14);
      setTimeout(() => audio.chime(783.99, 0.18), 110);
      hud.closeDialogue();
      hud.showToast("Хрум-хрум! Тёплое домашнее печенье с шоколадной крошкой — объедение!");
    };

    hud.openDynamicDialogue(
      "Енот Шурик (бариста)",
      greetings[nextIdx("shurik", greetings.length)],
      [
        { label: "Горячее молоко (новинка!)", onPick: () => serveDrink("Горячее молоко", "Держите тёплое-тёплое молоко с мягкой пенкой! Пейте на C, чокайтесь на F — прямо как в детстве.") },
        { label: "Домашнее печенье (съесть сразу!)", onPick: eatCookie },
        { label: "Хвойный чай Потапа", onPick: () => serveDrink("Хвойный чай", "Ароматный хвойный чай с перевала! Три тёплых глотка уюта.") },
        { label: "Горячий сбитень", onPick: () => serveDrink("Горячий сбитень", "Пряный медовый сбитень с палочкой корицы — держите!") },
        { label: "Какао с корицей", onPick: () => serveDrink("Какао с корицей", "Классика «Снежного экспресса» — три глотка густого какао!") },
      ],
      "top"
    );
  }

  function openBorisPostCh4() {
    const greetings = [
      "Ого, а ящик прямо у меня под боком! Обещаю, подглядывать в ваши письма не буду — мне своих писем с капибарами хватает.",
      "Слушайте, после «Снежинки» наш вагон-ресторан стал совсем домашним. Горячее молоко, печенье, почта... До «Станции 00:00» уже совсем рукой подать!",
    ];
    hud.openDynamicDialogue(
      "Олень Борис",
      greetings[nextIdx("boris", greetings.length)],
      [{ label: "Совсем скоро приедем, Борис!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function openAglayaPostCh4() {
    const greetings = [
      "Белка Нюша такая шустрая! Пока мы стояли на «Снежинке», она успела отправить открытки всем моим друзьям на ярмарке!",
      "Выдра Бульк поставил свою сургучную печать даже на мой билет! Говорит, «печать уюта» приносит удачу в новом году.",
    ];
    hud.openDynamicDialogue(
      "Лиса Аглая",
      greetings[nextIdx("aglaya", greetings.length)],
      [{ label: "Точно принесёт!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function openPotapPostCh4() {
    const greetings = [
      "С «Снежинки» к нам прилетел запах сургуча и свежего печенья! Я даже попросил Шурика принести мне сюда кружечку горячего молока.",
      "Смотрите, вдалеке сквозь снег уже пробивается тёплое золотое сияние... Кажется, следующая остановка — та самая «Станция 00:00»!",
    ];
    hud.openDynamicDialogue(
      "Белый медведь Потап",
      greetings[nextIdx("potap", greetings.length)],
      [{ label: "Уже ждём её, Потап!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function openImbirPostCh4() {
    const greetings = [
      "Шурик научился печь домашнее печенье! Я дал ему щепотку своей корицы — получилось просто волшебно!",
      "Нюша и Бульк такие милые соседи! Бульк пообещал, что будет ставить на мои коробки с пряниками настоящую сургучную печать.",
    ];
    hud.openDynamicDialogue(
      "Пекарь Имбирь",
      greetings[nextIdx("imbir", greetings.length)],
      [{ label: "У вас отличный дуэт!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function openCatPostCh4() {
    const greetings = [
      "Мррр... горячее молоко у Шурика — это лучшее событие всего рейса!",
      "Мяу! У нашей новой соседки хвост почти такой же пушистый, как у меня. Уважаю!",
    ];
    hud.openDynamicDialogue(
      "Кот-воришка",
      greetings[nextIdx("cat", greetings.length)],
      [{ label: "Погладить довольного кота", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function openHedgehogPostCh4() {
    const greetings = [
      "Вы только посмотрите на нашу ёлочку! Мои игрушки, колокольчик с ярмарки, маячок с перевала, а теперь и сургучная звёздочка! Настоящая книга воспоминаний.",
      "Я уже написал короткую открытку своему брату в лесную мастерскую — Нюша пообещала доставить её сразу после праздников.",
    ];
    hud.openDynamicDialogue(
      "Ёжик-игрушечник",
      greetings[nextIdx("hedgehog", greetings.length)],
      [{ label: "Ёлочка правда стала волшебной!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function openPlyukhPostCh4() {
    const greetings = [
      "Кря-кря! То есть, пинг-пинг! Горячее молоко и печенье — это почти так же круто, как карусель! А Нюша дала мне примерить свою фуражку!",
      "Поезд мчится всё быстрее, но внутри так тепло и уютно! Интересно, что нас ждёт на «Станции 00:00»?",
    ];
    hud.openDynamicDialogue(
      "Пингвинёнок Плюх",
      greetings[nextIdx("plyukh", greetings.length)],
      [{ label: "Скоро узнаем, Плюх!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  return {
    openNyushaWagon,
    openBulkWagon,
    openTrainMailbox,
    openShurikPostCh4,
    openBorisPostCh4,
    openAglayaPostCh4,
    openPotapPostCh4,
    openImbirPostCh4,
    openCatPostCh4,
    openHedgehogPostCh4,
    openPlyukhPostCh4,
  };
}
