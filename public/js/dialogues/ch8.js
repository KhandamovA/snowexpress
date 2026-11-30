// ===== CHAPTER 8: MIDNIGHT STATION 00:00 — WARM NATURAL DIALOGUES FOR ALL 15 CHARACTERS & ACTIVITIES =====
export function createCh8Dialogues({
  quest, hud, audio, players, getActiveIdx, isSoloMode, isCompanionFollow,
  coop, syncQuest, openImportantDialogue, closeImportantDialogue, transitionToCar,
  ch8StationScene, fireworksGame, epilogueScene, openWishModal,
}) {
  const talkCount = {};
  const nextIdx = (key, len) => {
    const cur = talkCount[key] || 0;
    talkCount[key] = cur + 1;
    return cur % len;
  };

  function talkToTimofeyCh8() {
    openImportantDialogue(
      "Проводник Тимофей (барсук)",
      "Ну вот и конечная, «Станция 00:00». Хороший вышел рейс — спокойный, тёплый и совсем не хотелось спешить. Погуляйте по площади, загляните к друзьям, а как будете готовы — подходите к Главной ёлке встречать полночь.",
      [
        { label: "Пойдём гулять по площади", onPick: () => closeImportantDialogue() },
      ],
      "top"
    );
  }

  function interactClockTower() {
    if (quest.ch8ClockWound) {
      hud.openDynamicDialogue(
        "Башня Полуночных часов",
        "Маятник идёт ровно и тихо отсчитывает последние секунды. На светящемся циферблате уже 23:59.",
        [{ label: "Скоро полночь", onPick: () => hud.closeDialogue() }],
        "top"
      );
      return;
    }
    hud.openDynamicDialogue(
      "Башня Полуночных часов",
      "Стрелки замерли на 23:55 — старый латунный маятник чуть примёрз от снега. Подтолкнуть механизм вдвоём?",
      [
        {
          label: "Качнуть маятник часов 🕰️",
          onPick: () => {
            quest.ch8ClockWound = true;
            syncQuest();
            ch8StationScene.spawnBurst(270, 88, "#ffd166", 22);
            audio.clockChime();
            hud.closeDialogue();
            hud.showToast("Тик-так! Куранты ожили — стрелка подошла к 23:59 🕰️");
          }
        },
        { label: "Чуть позже", onPick: () => hud.closeDialogue() }
      ],
      "top"
    );
  }

  function interactPainting(num) {
    const paintings = [
      ["Картина I — Пряничный переулок", "Тёплая пекарня Имбиря с живым огнём в кирпичной печи, аромат корицы, зефирки, пухлая рыжая кошка Булочка и первые фонари в начале рейса."],
      ["Картина II — Ночная ярмарка", "Сверкающее колесо обозрения, тир снежками, скользкий каток, музыка шарманки Аглаи и спасённый из мягкого сугроба пингвинёнок Плюх."],
      ["Картина III — Снежный маяк", "Высокая красно-белая башня на утёсе, золотой луч, рассекающий метель, северное сияние и сонный белый медведь Потап с хвойным чаем."],
      ["Картина IV — Почта «Снежинка»", "Уютный почтовый домик, сортировка писем с Нюшей и Бульком, звонкая печать и те самые тёплые письма, которые вы написали друг другу."],
      ["Картина V — Горячие источники", "Лазурный пар среди заснеженных сосен, спокойная капибара Юдзу с мандаринкой на голове и весёлый кёрлинг мандаринами по льду."],
      ["Картина VI — Замёрзший порт", "Шхуна «Полярная звёздочка» во льдах, подзорная труба с чайкой Шкипером, рыбалка на льду, мыльные пузыри и капитан Барнабас."],
      ["Картина VII — Лесной театр и Космос", "Алый занавес, музыка в оркестровой яме, фотобудка Аркадия и незабываемый полёт на воздушном шаре выше облаков — к самому Сатурну."],
    ];
    const [title, body] = paintings[(num - 1) % paintings.length];
    audio.chime(659.25 + num * 28, 0.14);
    hud.openDynamicDialogue(title, body, [{ label: "Хорошее воспоминание ✨", onPick: () => hud.closeDialogue() }], "top");
  }

  function interactMemoryAlley() {
    const memories = [
      "Витрина 1 — Пряничный переулок: тёплая пекарня Имбиря, кот Булочка и первые фонари.",
      "Витрина 2 — Ночная ярмарка: тир снежками, каток, карусель и спасённый из сугроба Плюх.",
      "Витрина 3 — Снежный маяк: лучи северного сияния, сонный Потап и ночной костёр.",
      "Витрина 4 — Почта «Снежинка»: сортировка писем с Нюшей и Бульком и ваши письма друг другу.",
      "Витрина 5 — Горячие источники: капибара Юдзу, кёрлинг мандаринами и тёплый пар.",
      "Витрина 6 — Замёрзший порт: «Полярная звёздочка», Барнабас, Шкипер в подзорной трубе и рыбалка.",
      "Витрина 7 — Лесной театр: премьера в оркестровой яме, фотобудка и полёт на шаре до самого Космоса.",
    ];
    hud.showToast(memories[nextIdx("mem8", memories.length)]);
    audio.chime(659.25, 0.14);
  }

  function interactLetterBox() {
    const l0 = quest.ch4LetterP1 || quest.ch4LetterFromP1;
    const l1 = quest.ch4LetterP2 || quest.ch4LetterFromP2;
    let body = "В почтовом ящике лежат сохранённые письма с Почты «Снежинка».";
    if (l0 || l1) {
      body = "";
      if (l0) body += `Письмо 1: «${l0}»\n`;
      if (l1) body += `Письмо 2: «${l1}»`;
    } else {
      body = "Здесь хранятся письма, которые вы пишете друг другу на Почте «Снежинка». Тихая память о дороге.";
    }
    hud.openDynamicDialogue("Почтовый ящик воспоминаний", body, [{ label: "Убрать обратно", onPick: () => hud.closeDialogue() }], "top");
  }

  function interactFeastTable() {
    const treat = (item, toast) => {
      const idx = getActiveIdx();
      players[idx].eatT = 1.6;
      players[idx].eatItem = item;
      if (isSoloMode() && isCompanionFollow()) {
        players[1 - idx].eatT = 1.6;
        players[1 - idx].eatItem = item;
      }
      audio.chime(659.25, 0.16);
      hud.closeDialogue();
      hud.showToast(toast);
    };
    hud.openDynamicDialogue(
      "Праздничный стол от всех героев",
      "На столах дымится всё, что герои готовили весь рейс: запечённая индейка, ягодный пирог, оливье, пряничный домик, эклеры, мандарины, горячее какао и чай из самовара.",
      [
        { label: "Попробовать запечённую индейку и оливье", onPick: () => treat("cookie", "Классика новогоднего стола — оливье и горячее жаркое!") },
        { label: "Взять кусочек ягодного пирога и эклер", onPick: () => treat("cookie", "Нежный ягодный пирог и хрустящий эклер от пекаря Имбиря!") },
        { label: "Отломить пряничный домик или мандаринку", onPick: () => treat("mandarin", "Сладкая мандаринка и хрустящий пряник — пахнет праздником!") },
        { label: "Налить горячее какао или чай из самовара", onPick: () => treat("cocoa", "Тёплое какао и самоварный чай с корицей — самое то на морозе!") },
        { label: "Чуть позже", onPick: () => hud.closeDialogue() }
      ],
      "top"
    );
  }

  function interactSparklers() {
    ch8StationScene.toggleSparklers();
    if (audio.sparklerIgnite) audio.sparklerIgnite(); else audio.chime(880, 0.18);
    hud.showToast("Зажгли бенгальские огни! ✨");
  }

  function talkToBorisYuzu() {
    const lines = [
      "Борис: «Знаешь, к саням я всё-таки успею. Только допью это какао». Юдзу: «Хороший поезд. Тёплый». Борис: «Ладно, признаю... с тобой и правда спокойно, Юдзу».",
      "Пекарь Имбирь рядом смеётся: «Ни одна глазуринка не треснула в дороге! Угощайтесь со стола». А Плюх добавляет: «Официально лучший вечер зимы — даже лучше того сугроба».",
    ];
    hud.openDynamicDialogue("Борис, Юдзу, Имбирь и Плюх", lines[nextIdx("by8", lines.length)], [{ label: "С наступающим 2027-м!", onPick: () => hud.closeDialogue() }], "top");
  }

  function interactTreeSwitch() {
    if (quest.ch8TreeLit) return;
    quest.ch8TreeLit = true;
    syncQuest();
    ch8StationScene.spawnBurst(1012, 22, "#ffd166", 30);
    audio.auroraChime();
    hud.showToast("На Главной ёлке вспыхнула золотая звезда и все гирлянды! ⭐");
  }

  function interactGiantTree() {
    const ready = Boolean(quest.ch8ClockWound && quest.ch8TreeLit);
    const intro = ready
      ? "Главная ёлка сияет всеми вашими игрушками, на башне уже 23:59, и все друзья собрались вокруг. Готовы встретить полночь, запустить салют вдвоём и посмотреть финал?"
      : "Огромная Главная ёлка, на которой висят все ваши сувениры за весь рейс. До боя курантов можно завести Башенные часы и зажечь верхушку ёлки — или встретить полночь прямо сейчас.";

    openImportantDialogue(
      "Главная ёлка «Станции 00:00»",
      intro,
      [
        {
          label: "Встретить 00:00 и запустить салют вдвоём! 🎆",
          onPick: () => {
            closeImportantDialogue();
            quest.ch8ClockWound = true;
            quest.ch8TreeLit = true;
            syncQuest();
            coop.send({ type: "ch8_start_fireworks" });
            fireworksGame.start();
          }
        },
        {
          label: "Повесить наш фонарик желаний на ёлку 🏮",
          onPick: () => {
            closeImportantDialogue();
            if (openWishModal) openWishModal();
          }
        },
        { label: "Ещё немного погуляем по площади", onPick: () => closeImportantDialogue() }
      ],
      "top"
    );
  }

  function talkToMatilda() {
    const count = Array.isArray(quest.ch8WishLanterns) ? quest.ch8WishLanterns.length : 0;
    const msg = count === 0
      ? "Добрый вечер. Я Матильда. На эту ёлку можно повесить ваши личные фонарики с пожеланиями на 2027 год — только для вас двоих, никого лишнего."
      : `Ваши фонарики (${count} шт.) уже горят на ветвях. Хотите добавить ещё один огонёк или перечитать то, что загадали?`;
    hud.openDynamicDialogue(
      "Почтовая сова Матильда",
      msg,
      [
        { label: "Повесить наш фонарик желаний 🏮", onPick: () => { hud.closeDialogue(); if (openWishModal) openWishModal(); } },
        { label: "Спасибо, Матильда", onPick: () => hud.closeDialogue() }
      ],
      "top"
    );
  }

  function interactAglayaDance() {
    const dancing = ch8StationScene.toggleWaltz(players);
    audio.chime(dancing ? 659.25 : 440, 0.18);
    hud.showToast(dancing ? "Аглая завела шарманку — вы кружитесь в зимнем вальсе вдвоём 🎶 (E — остановиться)" : "Закончили танец у ёлки");
  }

  function interactCinemaScreen() {
    hud.openDynamicDialogue(
      "Киноэкран Люмена",
      "Люмен крутит на снегу тихую хронику вашего рейса. Аркадий кивает: «Свет отличный, кадры готовы — можно смотреть хоть до утра».",
      [{ label: "Красиво вышло", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function talkToFriendsRight() {
    const lines = [
      "Белый медведь Потап: «С наступающим, ребята. Хорошо, что вы тогда зашли меня разбудить — иначе всё бы проспал».",
      "Нюша: «Все письма доставлены вовремя!» — Бульк аккуратно ставит печать «00:00» прямо в снег.",
      "Капитан Барнабас: «Хороший рейс, юнги. Попутного ветра в 2027-м!» — Шкипер подлетает к ветке и пускает облачко пузырей.",
      "Ёжик-игрушечник держит свой кораблик: «Решил сегодня ничего не продавать. Лучшие вещи — те, которые возвращаются сами». А под ёлкой громко мурлычет Булочка.",
    ];
    hud.openDynamicDialogue("Друзья у Главной ёлки", lines[nextIdx("fr8", lines.length)], [{ label: "С наступающим!", onPick: () => hud.closeDialogue() }], "top");
  }

  function interactOverlookScope() {
    audio.chime(783.99, 0.16);
    hud.openDynamicDialogue(
      "Смотровой бинокль",
      "Вдали за заснеженными соснами видно всю пройденную дорогу: тёплый огонёк Снежного маяка, тихую гавань с корабликом и гирлянды Лесного театра.",
      [{ label: "Красивый вид", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function interactOverlookBench() {
    const idx = getActiveIdx();
    const seated = ch8StationScene.toggleBench(idx, players[idx]);
    if (isSoloMode() && isCompanionFollow()) {
      const other = 1 - idx;
      if (seated !== ch8StationScene.isBenchSeated(other)) ch8StationScene.toggleBench(other, players[other]);
    }
    audio.chime(seated ? 523.25 : 440, 0.14);
    hud.showToast(seated ? "Присели вдвоём на смотровой лавочке над долиной ✨ (E — встать)" : "Встали с лавочки");
  }

  function interactLanternLaunch() {
    ch8StationScene.launchSkyLantern();
    coop.send({ type: "world_fx", kind: "ch8_lantern" });
    audio.chime(659.25, 0.2);
    setTimeout(() => audio.chime(880, 0.24), 120);
    hud.showToast("Отпустили парный бумажный фонарик прямо в северное сияние 🏮");
  }

  function talkToCompanion(id) {
    const bank = {
      imbir: ["Пекарь Имбирь", [
        "Ни одна глазуринка в дороге не треснула! Налегли на столы — тут и пряничный домик, и пироги с корицей. Угощайтесь, пока тёплое.",
        "Как же уютно на этой площади... Даже теплее, чем у моей печи в Пряничном переулке. С наступающим 2027-м!",
      ]],
      plyukh: ["Пингвинёнок Плюх", [
        "Официально объявляю этот вечер лучшим за всю зиму — даже лучше того мягкого сугроба на ярмарке!",
        "Смотри, сколько тут еды на столах! Если я попробую всё по кусочку, то точно укачусь обратно в поезд колобком.",
      ]],
      boris: ["Северный олень Борис", [
        "Знаешь, к саням я всё-таки успею. Только допью это горячее какао... и ещё пару минут постою у ёлки.",
        "Ладно, признаю: с вами и Юдзу в этом рейсе было удивительно спокойно. Хорошего вам 2027 года.",
      ]],
      yuzu: ["Капибара Юдзу", [
        "Хороший поезд. Хорошая площадь. И мандаринки сегодня особенно сладкие — держите, не стесняйтесь.",
        "Борис сказал, что ему со мной спокойно. Это лучший новогодний комплимент. С наступающим.",
      ]],
      hedgehog: ["Ёжик-игрушечник", [
        "Решил сегодня ничего не продавать. Лучшие вещи — те, которые возвращаются сами, как мой кораблик и этот вечер.",
        "Вон тот фонарик на нижней ветке ёлки — мой любимый. Пусть новый год будет таким же светлым и добрым.",
      ]],
      bulochka: ["Кошка Булочка", [
        "Мррр... Булочка жмурится от тепла гирлянд под ёлкой и легонько бодается в ладонь.",
        "Мяу-мрр... Кажется, она уже присмотрела самую большую коробку с золотым бантом, чтобы устроиться внутри.",
      ]],
      bulk: ["Пёсик Бульк", [
        "Гав! Бульк торжественно шлёпнул почтовую печать «00:00» прямо в пушистый снег и гордо виляет хвостом.",
        "Все поздравительные открытки доставлены без единого опоздания — можно наконец отдохнуть и поесть торта!",
      ]],
      nyusha: ["Почтальон Нюша", [
        "Наконец-то все письма на своих местах! А ваши конверты с Почты «Снежинка» мы бережно сохранили в Зале воспоминаний.",
        "Какая же огромная ёлка выросла на площади... С наступающим 2027-м, пусть в новом году приходят только добрые вести!",
      ]],
      barnabas: ["Капитан Барнабас", [
        "Отличный выдался рейс, юнги! Штурвал держали уверенно, ни одного айсберга не задели. Попутного ветра в 2027-м!",
        "Даже моя старая трубка сегодня пахнет хвоей и мандаринами. Отличный праздник устроили на станции.",
      ]],
      shkiper: ["Чайка Шкипер", [
        "Кр-ря! Сверху над площадью такой вид — просто закачаешься! Каждая гирлянда сияет, как маяк в ясную ночь.",
        "Кр-ря! Попробовал пустить мыльный пузырь на морозе — он превратился в хрустальный шарик и повис прямо на ветке!",
      ]],
      potap: ["Белый медведь Потап", [
        "С наступающим, ребята! Хорошо, что вы тогда зашли меня разбудить на маяке — иначе бы весь праздник проспал.",
        "Какой удобный стул прямо у стола, да ещё и кружка хвойного чая в лапах... Вот это я понимаю — встречать Новый год!",
      ]],
      arkady: ["Фотограф Аркадий", [
        "Свет от гирлянд и жаровен сегодня просто идеальный — каждый кадр выходит как открытка!",
        "Как только пробьёт полночь, обязательно поймаю в объектив первый залп салюта над Главной ёлкой.",
      ]],
      lumen: ["Киномеханик Люмен", [
        "Плёнка намотана, проектор прогрет — весь ваш путь в Зале воспоминаний крутится без единой царапины.",
        "А самый главный фильм, по-моему, начинается прямо сейчас — здесь, под этой ёлкой.",
      ]],
    };
    const entry = bank[id];
    if (!entry) { talkToFriendsRight(); return; }
    const [speaker, lines] = entry;
    audio.chime(659.25, 0.12);
    hud.openDynamicDialogue(speaker, lines[nextIdx("npc8_" + id, lines.length)], [{ label: "С наступающим 2027-м!", onPick: () => hud.closeDialogue() }], "top");
  }


  // ===== SECRET PLATFORM 9¾ INTERACTIONS =====
  function interactPlatform934Clock() {
    audio.chime(659.25, 0.14);
    hud.openDynamicDialogue(
      "Вокзальные часы 9¾",
      "Стрелки под стеклянным сводом тикают удивительно мягко — будто здесь, между мирами, без пяти полночь может длиться столько, сколько захочется.",
      [{ label: "Красивое место", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function interactPlatform934Schedule() {
    audio.chime(587.33, 0.14);
    const lines = [
      "На старинном табло золотыми буквами выведено: «Экспресс на север — отправление 1 сентября ровно в 11:00». Рядом кто-то приписал мелом: «Эх… может быть, в следующем году успеем на посадку!»",
      "Стрелки на расписании замерли на без пяти одиннадцать. До нового учебного года ещё далеко, зато сегодня в окнах замка за озером горит праздничный свет.",
    ];
    hud.openDynamicDialogue(
      "Табло расписания 9¾",
      lines[nextIdx("p934_sched", lines.length)],
      [{ label: "Ну что ж, в следующем году!", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function interactPlatform934Trunk(p934Scene) {
    const firstTime = !quest.ch8HouseScarvesUnlocked;
    const equipScarf = (scarfId, name) => {
      const me = players[getActiveIdx()];
      if (me) me.scarf = scarfId;
      hud.renderWardrobeUI();
      if (p934Scene) p934Scene.spawnBurst(244, 224, "#ffd978", 16);
      audio.chime(783.99, 0.16);
      hud.showToast("Примерили шарф «" + name + "» ✨ (все 4 цвета в гардеробе!)");
      hud.closeDialogue();
    };
    if (firstTime) {
      quest.ch8HouseScarvesUnlocked = true;
      syncQuest();
      hud.renderWardrobeUI();
      if (p934Scene) p934Scene.spawnBurst(244, 222, "#ffd978", 22);
      audio.chime(523.25, 0.14);
      setTimeout(() => audio.chime(659.25, 0.16), 110);
      setTimeout(() => audio.chime(783.99, 0.22), 230);
    } else {
      audio.chime(659.25, 0.12);
    }
    const text = firstTime
      ? "На крышке кожаного сундука лежит плотный конверт с алой сургучной печатью: «Тем, кто не побоялся шагнуть сквозь кирпичную стену в новогоднюю ночь — выбирайте любой!» Внутри сложены четыре мягких полосатых шарфа. Все четыре теперь доступны в гардеробе."
      : "Кожаный сундук открыт, и внутри аккуратно сложены четыре тёплых полосатых шарфа факультетов. Хотите примерить один прямо сейчас?";
    hud.openDynamicDialogue(
      "Сундук с сургучным письмом",
      text,
      [
        { label: "Ало-золотой", onPick: () => equipScarf("house_gryff", "Ало-золотой") },
        { label: "Изумруд-серебро", onPick: () => equipScarf("house_slyth", "Изумруд-серебро") },
        { label: "Сапфир-бронза", onPick: () => equipScarf("house_raven", "Сапфир-бронза") },
        { label: "Янтарь-уголь", onPick: () => equipScarf("house_huff", "Янтарь-уголь") },
        { label: "Оставлю в гардеробе", onPick: () => hud.closeDialogue() },
      ],
      "top"
    );
  }

  function interactPlatform934Owl(p934Scene) {
    if (p934Scene) p934Scene.triggerOwlPet();
    audio.chime(880, 0.12);
    setTimeout(() => audio.chime(698.46, 0.14), 130);
    const lines = [
      "Угу-угу! Полярная сова довольно жмурит янтарные глазки, распушает снежные перья и легонько тыкается клювом в варежку.",
      "Уух! Сова взмахнула крыльями, стряхнула пару снежинок и гордо повернула голову в сторону далёкого замка за озером.",
      "Тихое совиное уханье разносится над замёрзшим озером — кажется, она принесла вам то самое письмо с сургучной печатью.",
    ];
    hud.openDynamicDialogue(
      "Полярная сова",
      lines[nextIdx("p934_owl", lines.length)],
      [{ label: "Хорошая птичка", onPick: () => hud.closeDialogue() }],
      "top"
    );
  }

  function interactPlatform934Bench(p934Scene) {
    if (!p934Scene) return;
    const idx = getActiveIdx();
    const seated = p934Scene.toggleBenchSeat(idx, players);
    if (isSoloMode() && isCompanionFollow()) {
      const other = 1 - idx;
      if (seated !== p934Scene.isBenchSeated(other)) p934Scene.toggleBenchSeat(other, players);
    }
    audio.chime(seated ? 523.25 : 440, 0.14);
    hud.showToast(seated ? "Присели у перил с видом на зимний замок за озером ✨ (E — встать)" : "Встали со скамейки");
  }

  function interactPlatform934Lamp(p934Scene, lampIdx = 0) {
    if (p934Scene) p934Scene.triggerMagicLamp(lampIdx);
    audio.chime(783.99, 0.14);
    setTimeout(() => audio.chime(987.77, 0.16), 140);
    setTimeout(() => audio.chime(1174.66, 0.2), 280);
    hud.showToast("Щёлк! Золотые огоньки выпорхнули из фонаря, закружились в снегу и вернулись обратно ✨");
  }

  function onFireworksComplete() {
    quest.ch8Completed = true;
    syncQuest();
    if (epilogueScene) epilogueScene.start();
  }

  return {
    talkToTimofeyCh8,
    interactClockTower,
    interactPainting,
    interactMemoryAlley,
    interactLetterBox,
    interactFeastTable,
    interactSparklers,
    talkToBorisYuzu,
    interactTreeSwitch,
    interactGiantTree,
    talkToMatilda,
    interactAglayaDance,
    interactCinemaScreen,
    talkToFriendsRight,
    talkToCompanion,
    interactOverlookScope,
    interactOverlookBench,
    interactLanternLaunch,
    interactPlatform934Clock,
    interactPlatform934Schedule,
    interactPlatform934Trunk,
    interactPlatform934Owl,
    interactPlatform934Bench,
    interactPlatform934Lamp,
    onFireworksComplete,
  };
}
