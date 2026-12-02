// ============================================================================
// МЕДИА-МАНИФЕСТ ИГРЫ «СНЕЖНЫЙ ЭКСПРЕСС» (РЕЙС 00:00)
// ============================================================================
// КАК ПОЛЬЗОВАТЬСЯ:
// 1. Положите свои аудиофайлы (.mp3, .ogg, .wav) в папку: public/assets/audio/
//    и видеофайлы (.mp4, .webm) в папку:                  public/assets/video/
// 2. Впишите путь в поле `file` нужной записи, например:
//      file: "assets/audio/dining_car.mp3"
//      file: "assets/video/our_memories.mp4"
// 3. Настройте громкость `volume` от 0.0 (без звука) до 1.0 (максимум).
// 4. Если оставить `file: null` (или если файл не найдётся), игра автоматически
//    включит встроенные 8-битные звуки / мелодии (а для киноэкрана — пиксельную
//    кинохронику).
// ============================================================================

// Автоматический выбор источника медиа (локальные файлы из assets/ + jsDelivr CDN):
// - На вашем компьютере (localhost / 127.0.0.1 / file://) игра всегда берёт локальные файлы из public/assets/...
// - На Render.com (если вписать cdnBase ниже) все относительные пути "assets/..." автоматически пойдут через jsDelivr!
// - Можно также вписать полную ссылку "https://cdn.jsdelivr.net/..." прямо в конкретное поле file — она сработает везде.
export const MEDIA_CDN = {
  cdnBase: "https://cdn.jsdelivr.net/gh/KhandamovA/snowexpress@main/public/",
  useCdnOnLocalhost: false,
};

export function resolveMediaUrl(file) {
  if (!file || typeof file !== "string") return null;
  const trimmed = file.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:") || trimmed.startsWith("blob:")) return trimmed;
  const isLocal = typeof location === "undefined"
    || location.protocol === "file:"
    || location.hostname === "localhost"
    || location.hostname === "127.0.0.1"
    || location.hostname === "";
  if (MEDIA_CDN.cdnBase && (!isLocal || MEDIA_CDN.useCdnOnLocalhost)) {
    const base = MEDIA_CDN.cdnBase.replace(/\/+$/, "") + "/";
    return base + trimmed.replace(/^\/+/, "");
  }
  return trimmed;
}

export const MEDIA_MANIFEST = {
  // --------------------------------------------------------------------------
  // ФОНОВАЯ МУЗЫКА (BGM) — отдельная запись на КАЖДУЮ локацию и мини-игру
  // --------------------------------------------------------------------------
  bgm: {
    menu: {
      file: "assets/audio/alba_mac-gift-433342.mp3", // например: "assets/audio/bgm_menu.mp3"
      volume: 0.35,
      where: "Главное меню (заставка и выбор персонажей)",
      what: "Фоновая музыка стартового экрана",
    },
    prologue: {
      file: "assets/audio/alba_mac-gift-433342.mp3", // например: "assets/audio/bgm_prologue.mp3"
      volume: 0.35,
      where: "Пролог — Заснеженная платформа «Старая станция»",
      what: "Фоновая музыка ожидания и прибытия «Снежного экспресса»",
    },
    dining_car: {
      file: "assets/audio/backgroundmusiclab-warm-christmas-tale-631684.mp3", // например: "assets/audio/bgm_dining_car.mp3"
      volume: 0.15,
      where: "Поезд — Вагон-ресторан «У коричного рога»",
      what: "Уютная музыка вагона-ресторана",
    },
    passenger_car: {
      file: "assets/audio/backgroundmusiclab-warm-christmas-tale-631684.mp3", // например: "assets/audio/bgm_dining_car.mp3"
      volume: 0.15,
      where: "Поезд — Пассажирский вагон (ёлочка, попутчики, фотобудка)",
      what: "Спокойная дорожная музыка пассажирского вагона",
    },
    tail_deck: {
      file: "assets/audio/Harp.mp3", // например: "assets/audio/bgm_tail_deck.mp3"
      volume: 0.6,
      where: "Поезд — Открытая площадка в хвосте поезда",
      what: "Атмосферная музыка под звёздным небом и шум рельсов",
    },
    ch1_lane: {
      file: "assets/audio/mfcc-winter-winter-music-629186.mp3",
      volume: 0.35,
      where: "Глава 1 — Пряничный переулок (улица, снеговики Хруст и Сугроб)",
      what: "Фоновая музыка заснеженного переулка",
    },
    ch1_bakery: {
      file: "assets/audio/mfcc-winter-winter-music-629186.mp3",
      volume: 0.35,
      where: "Глава 1 — Пряничная пекарня Имбиря",
      what: "Тёплая музыка пекарни у камина",
    },
    ch1_toyshop: {
      file: "assets/audio/primalhousemusic-dog-and-pony-show-495468.mp3",
      volume: 0.15,
      where: "Глава 1 — Магазин ёлочных игрушек ёжика Кузи",
      what: "Сказочная музыка игрушечной лавки",
    },
    ch2_fair: {
      file: "assets/audio/sweet_kr-happy-new-year-short-version-4-279520.mp3",
      volume: 0.20,
      where: "Глава 2 — Ночная ярмарка (тир, каток, прилавок, карусель)",
      what: "Праздничная ярмарочная музыка",
    },
    ch3_pass: {
      file: "assets/audio/No More Magic.mp3",
      volume: 0.25,
      where: "Глава 3 — Заснеженный перевал и Снежный маяк снаружи",
      what: "Музыка горного перевала под северным сиянием",
    },
    ch3_cliff: {
      file: "assets/audio/EpicOrchestralFantasy.mp3", // например: "assets/audio/bgm_ch3_cliff.mp3"
      volume: 0.35,
      where: "Глава 3 — Снежный утёс (канатный подъёмник и Дверь Бу)",
      what: "Таинственная и уютная музыка высоко в горах над ущельем",
    },
    ch3_lighthouse: {
      file: "assets/audio/No More Magic.mp3",
      volume: 0.25,
      where: "Глава 3 — Внутри Снежного маяка (медведь Потап)",
      what: "Уютная камерная музыка внутри маяка",
    },
    ch4_post_yard: {
      file: "assets/audio/grand_project-silent-night-127419.mp3",
      volume: 0.2,
      where: "Глава 4 — Дворик Снежной почты (улица со снегопадом)",
      what: "Зимняя музыка у здания почты",
    },
    ch4_post_office: {
      file: "assets/audio/Simple - 4 (Winter).mp3",
      volume: 0.3,
      where: "Глава 4 — Внутри Снежной почты (белка Нюша и письма)",
      what: "Бодрая уютная музыка почтового отделения",
    },
    ch5_springs: {
      file: "assets/audio/ChillWinterLoopable.wav",
      volume: 0.15,
      where: "Глава 5 — Горячие источники (капибара Юдзу и купальни)",
      what: "Расслабляющая музыка горячих источников",
    },
    ch6_port: {
      file: "assets/audio/elyvilon_-_full_moon_over_yuletide_eve_-_08_the_lady_of_greene_sleeves.mp3",
      volume: 0.13,
      where: "Глава 6 — Замёрзший порт «Тихая бухта»",
      what: "Морская зимняя музыка на пристани",
    },
    ch6_deck: {
      file: "assets/audio/elyvilon_-_full_moon_over_yuletide_eve_-_08_the_lady_of_greene_sleeves.mp3",
      volume: 0.13,
      where: "Глава 6 — Палуба ледокола «Полярная звёздочка»",
      what: "Музыка на палубе корабля среди льдин",
    },
    ch6_cabin: {
      file: "assets/audio/audiocoffee-christmas-jazz-music-450770.mp3",
      volume: 0.1,
      where: "Глава 6 — Каюта капитана Барнабаса",
      what: "Тёплая музыка капитанской каюты",
    },
    ch7_theater: {
      file: "assets/audio/primalhousemusic-dog-and-pony-show-495468.mp3",
      volume: 0.2,
      where: "Глава 7 — Лесной театр под открытым небом",
      what: "Театральная сказочная музыка",
    },
    ch7_balloon: {
      file: "assets/audio/wizards_battlefield_bpm165.ogg",
      volume: 0.15,
      where: "Глава 7 — Полёт на воздушном шаре над зимним лесом",
      what: "Воздушная мечтательная музыка полёта",
    },
    ch8_arrival: {
      file: "assets/audio/mfcc-winter-winter-music-629186.mp3",
      volume: 0.2,
      where: "Глава 8 — Катсцена прибытия на Станцию 00:00",
      what: "Торжественная музыка прибытия на конечную станцию",
    },
    ch8_station: {
      file: "assets/audio/mfcc-winter-winter-music-629186.mp3",
      volume: 0.2,
      where: "Глава 8 — Конечная станция «00:00» (перрон и башня с часами)",
      what: "Новогодняя музыка на перроне Станции 00:00",
    },
    ch8_square: {
      file: "assets/audio/winter_wonderland.wav",
      volume: 0.2,
      where: "Глава 8 — Главная праздничная площадь 00:00 (большая ёлка и все друзья)",
      what: "Главная праздничная новогодняя тема площади",
    },
    ch8_hall: {
      file: "assets/audio/music_for_videos-lullaby-sleeping-150140.mp3",
      volume: 0.3,
      where: "Глава 8 — Зал воспоминаний и кино Люмена",
      what: "Тёплая ностальгическая музыка галереи (если в кино включено видео со звуком, можно сделать потише)",
    },
    ch8_feast: {
      file: "assets/audio/winter_wonderland.wav",
      volume: 0.2,
      where: "Глава 8 — Праздничный павильон и стол",
      what: "Уютная музыка праздничного застолья",
    },
    ch8_overlook: {
      file: "assets/audio/music_for_videos-lullaby-sleeping-150140.mp3",
      volume: 0.35,
      where: "Глава 8 — Смотровая башня и терраса с небесными фонариками",
      what: "Тихая романтичная музыка на смотровой площадке",
    },
    ch8_platform934: {
      file: "assets/audio/grand_project-a-christmas-tale_44sec-263866.mp3", // например: "assets/audio/bgm_ch8_platform934.mp3"
      volume: 0.2,
      where: "Глава 8 — Секретная Платформа 9¾ и станция Хогсмид",
      what: "Волшебная зимняя музыка тайной платформы с видом на Хогвартс",
    },
    fireworks: {
      file: "assets/audio/winter_wonderland.wav",
      volume: 0.2,
      where: "Глава 8 — Мини-игра «Салют вдвоём»",
      what: "Праздничная музыка во время запуска 100 салютов",
    },
    ch8_epilogue: {
      file: "assets/audio/music_for_videos-lullaby-sleeping-150140.mp3",
      volume: 0.45,
      where: "Глава 8 — Финальная катсцена-эпилог (силуэты, ёлка, салюты и титры)",
      what: "Главная финальная композиция концовки",
    },
    // --- Мини-игры (если оставить null — продолжится 8-битная мелодия или трек локации) ---
    mg_marshmallows: {
      file: null,
      volume: 0.35,
      where: "Глава 1 — Мини-игра «Жарка зефирок» в пекарне",
      what: "Музыка мини-игры у камина",
    },
    mg_shooting: {
      file: null,
      volume: 0.35,
      where: "Глава 2 — Мини-игра «Ярмарочный тир»",
      what: "Бодрая музыка тира на ярмарке",
    },
    mg_lighthouse: {
      file: null,
      volume: 0.35,
      where: "Глава 3 — Мини-игра «Купол Снежного маяка»",
      what: "Музыка починки и зажигания маяка",
    },
    mg_post: {
      file: null,
      volume: 0.35,
      where: "Глава 4 — Мини-игра «Сортировка писем» на почте",
      what: "Ритмичная музыка почтовой сортировки",
    },
    mg_curling: {
      file: null,
      volume: 0.35,
      where: "Глава 5 — Мини-игра «Кёрлинг мандаринами»",
      what: "Весёлая музыка кёрлинга на льду",
    },
    mg_fishing: {
      file: null,
      volume: 0.35,
      where: "Глава 6 — Мини-игра «Подлёдная рыбалка»",
      what: "Спокойная музыка рыбалки в порту",
    },
    mg_bubbles: {
      file: null,
      volume: 0.35,
      where: "Глава 6 — Мини-игра «Хрустальные пузыри» на палубе",
      what: "Лёгкая музыка запуска пузырей",
    },
    mg_orchestra: {
      file: null,
      volume: 0.38,
      where: "Глава 7 — Мини-игра «Оркестровая яма»",
      what: "Музыкальное сопровождение оркестровой мини-игры",
    },
  },

  // --------------------------------------------------------------------------
  // ЗВУКОВЫЕ ЭФФЕКТЫ (SFX) — если file: null, играет встроенный 8-битный звук
  // --------------------------------------------------------------------------
  sfx: {
    chime: {
      file: null, // например: "assets/audio/sfx_chime.wav"
      volume: 0.55,
      where: "Вся игра — переходы, взаимодействия, кнопки",
      what: "Мягкий мелодичный звон-отклик",
    },
    music_box: {
      file: null,
      volume: 0.55,
      where: "Шкатулка, оркестр, звёздные переливы",
      what: "Нота музыкальной шкатулки",
    },
    bell: {
      file: null,
      volume: 0.6,
      where: "Получение наград, игрушек на ёлку, хрустальный колокольчик",
      what: "Перезвон ледяного колокольчика",
    },
    clock_chime: {
      file: null,
      volume: 0.7,
      where: "Глава 8 — Башня с часами на Станции 00:00",
      what: "Бой новогодних курантов",
    },
    firework: {
      file: null,
      volume: 0.65,
      where: "Глава 8 — Мини-игра «Салют вдвоём» и финальный эпилог",
      what: "Залп и россыпь новогоднего салюта",
    },
    train_whistle: {
      file: null,
      volume: 0.65,
      where: "Пролог, отправление поезда, таран снежной крепости, прибытие в Гл. 8",
      what: "Гудок «Снежного экспресса»",
    },
    mountain_echo: {
      file: null,
      volume: 0.6,
      where: "Глава 3 — Горный перевал",
      what: "Переливчатое горное эхо",
    },
    aurora_chime: {
      file: null,
      volume: 0.6,
      where: "Северное сияние и волшебные сцены",
      what: "Сияющий аккорд северного сияния",
    },
    target_ding: {
      file: null,
      volume: 0.6,
      where: "Глава 2 — Попадание в мишень в ярмарочном тире",
      what: "Звонкий «дзинь» мишени",
    },
    snowball: {
      file: null,
      volume: 0.55,
      where: "Уличные локации — бросок снежка (кнопка Q)",
      what: "Хлопок/свист брошенного снежка",
    },
    sparkler: {
      file: null,
      volume: 0.6,
      where: "Поезд и Праздничная площадь — зажигание бенгальского огня в руке (5 сек)",
      what: "Шипение и треск бенгальского огня",
    },
  },

  // --------------------------------------------------------------------------
  // ВИДЕО НА СЦЕНЕ / КИНОЭКРАНЕ (MP4 / WebM)
  // --------------------------------------------------------------------------
  video: {
    ch8_hall_cinema: {
      file: "assets/video/smesh.mp4", // например: "assets/video/hall_memories.mp4"
      loop: true, // true = зациклить видео бесконечно
      volume: 0.02, // громкость аудио дорожки видео: от 0.0 (без звука) до 1.0
      where: "Глава 8 — Зал воспоминаний (ch8_hall), киноэкран Люмена",
      what: "Любое MP4/WebM видео на сцене-экране. Если file: null — показывается встроенная пиксельная кинохроника.",
    },
  },
};
