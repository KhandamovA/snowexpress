// ===== POST-CHAPTER 7 DYNAMIC TRAIN DIALOGUES (ARKADY & LUMEN ABOARD + SHURIK CARAMEL POPCORN + ALL PASSENGERS) =====
export function createPostCh7TrainDialogues({
  quest, hud, audio, players, getActiveIdx, isSoloMode, isCompanionFollow, coop,
}) {
  const talkCount = {};
  const nextIdx = (key, len) => {
    const cur = talkCount[key] || 0;
    talkCount[key] = cur + 1;
    return cur % len;
  };

  function openArkadyWagon() {
    const lines = [
      "Маска на ёлке — просто в точку. Доедем до конечной, набросаю сценарий про этот поезд. Только без сонных ёжиков в главной роли.",
      "Берет уже примерили в гардеробе? В нём почему-то сразу хочется командовать светом и поправлять всем шарфы.",
    ];
    hud.openDynamicDialogue("Кролик-режиссёр Аркадий", lines[nextIdx("ark7", lines.length)], [{ label: "Будем ждать пьесу", onPick: () => hud.closeDialogue() }], "top");
  }

  function openLumenWagon() {
    const lines = [
      "Проектор я перебрал, плёнка цела. Если на конечной найдётся белая стена — покажу всем, что мы наснимали по дороге.",
      "Вы на шаре, кстати, ушли куда-то совсем высоко. Я в объектив смотрел, пока корзина не стала размером со звёздочку.",
    ];
    hud.openDynamicDialogue("Енот-киномеханик Люмен", lines[nextIdx("lum7", lines.length)], [{ label: "Хорошая идея, Люмен", onPick: () => hud.closeDialogue() }], "top");
  }

  function openShurikPostCh7() {
    const lines = [
      "Притащил с поляны рецепт карамельного попкорна. Пока горячий и не слипся — угощайтесь.",
      "Аркадий уже третье ведёрко унёс — говорит, для вдохновения. Вам чего налить или похрустеть?",
    ];

    const serveDrink = (drinkName, replyText) => {
      const activeIdx = getActiveIdx();
      players[activeIdx].drink = drinkName;
      players[activeIdx].sipsLeft = 3;
      if (isSoloMode() && isCompanionFollow()) {
        players[1 - activeIdx].drink = drinkName;
        players[1 - activeIdx].sipsLeft = 3;
      }
      coop.send({ type: "drink", drink: drinkName, sipsLeft: 3 });
      audio.chime(659.25, 0.22);
      hud.openDynamicDialogue("Енот Шурик (бариста)", replyText, [{ label: "Спасибо, Шурик", onPick: () => hud.closeDialogue() }], "top");
    };

    const eatSnack = (item, toastText) => {
      const activeIdx = getActiveIdx();
      players[activeIdx].eatT = 1.6;
      players[activeIdx].eatItem = item;
      if (isSoloMode() && isCompanionFollow()) {
        players[1 - activeIdx].eatT = 1.6;
        players[1 - activeIdx].eatItem = item;
      }
      coop.send({ type: "action", action: item === "mandarin" ? "eat_mandarin" : "eat_cookie" });
      audio.chime(587.33, 0.14);
      setTimeout(() => audio.chime(783.99, 0.18), 110);
      hud.closeDialogue();
      hud.showToast(toastText);
    };

    hud.openDynamicDialogue(
      "Енот Шурик (бариста)",
      lines[nextIdx("shurik7", lines.length)],
      [
        { label: "Карамельный попкорн 🍿", onPick: () => eatSnack("cookie", "Тёплый хрустящий попкорн с карамелью 🍿") },
        { label: "Морской пряный чай", onPick: () => serveDrink("Морской пряный чай", "Горячий чай с мёдом и пряностями — держите, осторожно, кружки тёплые.") },
        { label: "Юдзу-чай", onPick: () => serveDrink("Юдзу-чай", "Держите цитрусовый юдзу-чай, как раз с дороги согреться.") },
        { label: "Свежая мандаринка", onPick: () => eatSnack("mandarin", "Сладкая мандаринка — сразу пахнет Новым годом") },
        { label: "Какао с корицей", onPick: () => serveDrink("Какао с корицей", "Классическое какао с корицей — держите.") },
      ],
      "top"
    );
  }

  function openBorisPostCh7() {
    const lines = [
      "Никогда не думал, что в лесу бывает такой театр. Когда вы заиграли, я чуть рогами гирлянду не зацепил — так хотелось притопнуть.",
      "До полуночи совсем немного. Даже воздух за окном стал какой-то другой, тихий.",
    ];
    hud.openDynamicDialogue("Олень Борис", lines[nextIdx("boris7", lines.length)], [{ label: "Скоро полночь, Борис", onPick: () => hud.closeDialogue() }], "top");
  }

  function openYuzuPostCh7() {
    const lines = [
      "«森の劇場、とても温かい音楽だった。 (В лесном театре была очень тёплая музыка.)»",
      "«気球から見た星空、忘れないよ。 (Звёздное небо с шара я запомню надолго.)»",
    ];
    hud.openDynamicDialogue("Капибара Юдзу (ゆず)", lines[nextIdx("yuzu7", lines.length)], [{ label: "Хороший вечер, Юдзу", onPick: () => hud.closeDialogue() }], "top");
  }

  function openAglayaPostCh7() {
    const lines = [
      "Мелодия из оркестровой ямы прилипла намертво — кручу ручку шарманки, а она сама под пальцы просится.",
      "Маска на ёлке красиво ловит свет от гирлянды. Хорошо, что мы туда заехали.",
    ];
    hud.openDynamicDialogue("Лиса Аглая", lines[nextIdx("aglaya7", lines.length)], [{ label: "Сыграем ещё на конечной", onPick: () => hud.closeDialogue() }], "top");
  }

  function openNyushaPostCh7() {
    const lines = [
      "Ёлка у нас уже как дневник: тут и звёздочка, и мандарин, и штурвал, и маска. Ни одной случайной игрушки.",
      "А ёжик в попкорне — это, конечно, было сильно. Спит себе в тепле, пока его весь лес ищет.",
    ];
    hud.openDynamicDialogue("Белка-почтальон Нюша", lines[nextIdx("nyusha7", lines.length)], [{ label: "Зато выспался перед выходом", onPick: () => hud.closeDialogue() }], "top");
  }

  function openBulkPostCh7() {
    const lines = [
      "Шлёпнул Аркадию на программку печать «Премьера года». Тот чуть берет не выронил.",
      "Хороший рейс вышел. Все свои, и спешить никуда не надо.",
    ];
    hud.openDynamicDialogue("Выдра-штемпелёвщик Бульк", lines[nextIdx("bulk7", lines.length)], [{ label: "Точно, Бульк", onPick: () => hud.closeDialogue() }], "top");
  }

  function openImbirPostCh7() {
    const lines = [
      "Попробовал у Шурика этот попкорн. Всё, завтра же попробую сделать пряник с карамельной корочкой.",
      "В вагоне стало шумно, как дома на кухне перед Новым годом. Люблю такое.",
    ];
    hud.openDynamicDialogue("Пекарь Имбирь", lines[nextIdx("imbir7", lines.length)], [{ label: "Обязательно попробуем", onPick: () => hud.closeDialogue() }], "top");
  }

  function openCatPostCh7() {
    const lines = [
      "Мрр... попкорн тёплый, пуфики мягкие, никто не гонит. Хороший театр, одобряю.",
      "Мяу. Вроде уже почти приехали, да? Пойду ещё потянусь.",
    ];
    hud.openDynamicDialogue("Кот Булочка", lines[nextIdx("cat7", lines.length)], [{ label: "Погладить кота", onPick: () => hud.closeDialogue() }], "top");
  }

  function openHedgehogPostCh7() {
    const lines = [
      "Актёр-то на сцене — мой двоюродный племянник, между прочим. Весь в родню: где тепло и сладко, там и уснёт.",
      "Смотрю на золотую маску и радуюсь — тонкая работа.",
    ];
    hud.openDynamicDialogue("Ёжик-игрушечник", lines[nextIdx("hedge7", lines.length)], [{ label: "Талантливый племянник", onPick: () => hud.closeDialogue() }], "top");
  }

  function openPlyukhPostCh7() {
    const lines = [
      "Я вас на шаре из окна видел! Думал сначала, что это луна покраснела, а потом смотрю — ваши шарфы торчат.",
      "Скорее бы уже «Станция 00:00». Говорят, там салют прямо над перроном.",
    ];
    hud.openDynamicDialogue("Пингвинёнок Плюх", lines[nextIdx("plyukh7", lines.length)], [{ label: "Уже скоро, Плюх", onPick: () => hud.closeDialogue() }], "top");
  }

  function openPotapPostCh7() {
    const lines = [
      "Высоко вы на этом шаре забрались. Я снизу смотрел — красиво, аж самому захотелось.",
      "Вон, за соснами уже огни конечной виднеются. Почти на месте.",
    ];
    hud.openDynamicDialogue("Белый медведь Потап", lines[nextIdx("potap7", lines.length)], [{ label: "Почти приехали, Потап", onPick: () => hud.closeDialogue() }], "top");
  }

  function openBarnabasPostCh7() {
    const lines = [
      "Шар — штука хитрая. Тот же парусник, только без качки и вместо чаек — облака. Хорошо сходили.",
      "Команда в сборе, курс ровный. Дойдём аккурат к полуночи.",
    ];
    hud.openDynamicDialogue("Капитан Барнабас (морж)", lines[nextIdx("barn7", lines.length)], [{ label: "Держим курс, капитан", onPick: () => hud.closeDialogue() }], "top");
  }

  function openShkiperPostCh7() {
    audio.chime(780, 0.12);
    hud.openDynamicDialogue("Чайка-боцман Шкипер", "Кр-ря! Хотел с вами до облаков долететь, да ветер сдул. Но вид сверху — зачёт!", [{ label: "В следующий раз возьмём с собой", onPick: () => hud.closeDialogue() }], "top");
  }

  return {
    openArkadyWagon,
    openLumenWagon,
    openShurikPostCh7,
    openBorisPostCh7,
    openYuzuPostCh7,
    openAglayaPostCh7,
    openNyushaPostCh7,
    openBulkPostCh7,
    openImbirPostCh7,
    openCatPostCh7,
    openHedgehogPostCh7,
    openPlyukhPostCh7,
    openPotapPostCh7,
    openBarnabasPostCh7,
    openShkiperPostCh7,
  };
}
