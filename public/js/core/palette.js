export const VIEW_W = 256;
export const VIEW_H = 144;

export const PAL = {
  outer:     "#0b1020",
  ink:       "#191018",
  wallNavy:  "#1a233d",
  skyTop:    "#0c142b",
  skyMid:    "#152547",
  skyLow:    "#223a63",
  pineFar:   "#2c4a73",
  pineMid:   "#1c3357",
  pineDark:  "#101f38",
  snowMist:  "#88aacf",
  snowCrisp: "#dce9f7",
  wood0:     "#381d20",
  wood1:     "#5b2d27",
  wood2:     "#844630",
  wood3:     "#b56a3c",
  wood4:     "#e09c5a",
  amber:     "#f0963e",
  gold:      "#ffd978",
  cream:     "#fff5dc",
  berry0:    "#6b1c2e",
  berry1:    "#a62d43",
  berry2:    "#d9555b",
  mustard0:  "#a66026",
  mustard1:  "#df953c",
  emerald0:  "#1b453d",
  emerald1:  "#2f725e",
  emerald2:  "#48947a",
  winter0:   "#274470",
  winter1:   "#4472a8",
  lav0:      "#62467d",
  lav1:      "#9472b5",
  skin:      "#f7cfa8",
  skinShade: "#dea983",
  blush:     "#e69484",
  hair0:     "#3b2123",
  hair1:     "#5e342f",
  deer0:     "#783f27",
  deer1:     "#b3673c",
  deer2:     "#cf8451",
  deerLight: "#e3b282",
  antler:    "#f2d6ab",
  rac0:      "#35303d",
  rac1:      "#6b6475",
  rac2:      "#dbd4de",
  tangerine: "#eb782a",
  cocoa:     "#54271c",
  navyCoat0: "#172542",
  navyCoat1: "#253b66",
  ice0:      "#5a96cc",
  ice1:      "#8ec8f2",
  ice2:      "#c7e9ff",
  fox0:      "#9e3c18",
  fox1:      "#d95e22",
  fox2:      "#f28a38",
  auroraGreen:  "#48e5a8",
  auroraTeal:   "#38c8d8",
  auroraViolet: "#a66ef0",
  stone0:    "#394154",
  stone1:    "#58637a",
  stone2:    "#7e8aa3",
};

export const HAT_OPTIONS = [
  // Базовые (доступны сразу с самого начала)
  { id: "none",      label: "Без шапки" },
  { id: "beanie",    label: "Вязаная" },
  { id: "santa",     label: "Колпак" },
  { id: "antlers",   label: "Рожки" },
  { id: "ushanka",   label: "Ушанка" },
  { id: "cat_ears",  label: "Кошачьи ушки" },
  { id: "bear_hood", label: "Мишка" },
  { id: "fox_ears",  label: "Лисьи ушки" },
  { id: "earmuffs",  label: "Наушники" },
  { id: "tophat",    label: "Цилиндр" },
  { id: "wizard",    label: "Звездочёт" },
  { id: "crown",     label: "Корона" },
  { id: "snowflake", label: "Тиара-снежинка" },
  // Наградные (открываются строго по прогрессу глав!)
  { id: "penguin",   label: "Пингвин",     unlockKey: "penguin", unlockHint: "Приз ярмарочного тира (Гл. 2)" },
  { id: "postal",    label: "Почтовая",    unlockKey: "postal",  unlockHint: "Награда Снежной почты (Гл. 4)" },
  { id: "towel",     label: "Полотенце",   unlockKey: "towel",   unlockHint: "Награда Горячих источников (Гл. 5)" },
  { id: "captain",   label: "Капитанская", unlockKey: "captain", unlockHint: "Подарок капитана Барнабаса (Гл. 6)" },
  { id: "beret",     label: "Берет",       unlockKey: "beret",   unlockHint: "Подарок режиссёра Аркадия (Гл. 7)" },
];

export function isHatUnlocked(hatOpt, q) {
  if (!hatOpt || !hatOpt.unlockKey) return true;
  if (!q) return false;
  if (hatOpt.unlockKey === "penguin") return Boolean(q.ch2PenguinHatUnlocked);
  if (hatOpt.unlockKey === "postal")  return Boolean(q.ch4Completed || q.ch4PostalHatUnlocked || (Array.isArray(q.ornaments) && q.ornaments.includes("Сургучная звёздочка")));
  if (hatOpt.unlockKey === "towel")   return Boolean(q.ch5Completed);
  if (hatOpt.unlockKey === "captain") return Boolean(q.ch6Completed);
  if (hatOpt.unlockKey === "beret")   return Boolean(q.ch7Completed);
  return false;
}

export const SCARF_OPTIONS = [
  { id: "berry",     label: "Бордо",    c0: PAL.berry0,   c1: PAL.berry1 },
  { id: "mustard",   label: "Горчица",  c0: PAL.mustard0, c1: PAL.mustard1 },
  { id: "winter",    label: "Синий",    c0: PAL.winter0,  c1: PAL.winter1 },
  { id: "emerald",   label: "Хвоя",     c0: PAL.emerald0, c1: PAL.emerald1 },
  { id: "lav",       label: "Сирень",   c0: PAL.lav0,     c1: PAL.lav1 },
  { id: "cream",     label: "Кремовый", c0: "#cbb89d",    c1: "#f5ebd8" },
  { id: "teal",      label: "Бирюза",   c0: "#1b6b73",    c1: "#39a8b0" },
  { id: "cocoa",     label: "Какао",    c0: "#4a271b",    c1: "#7d4630" },
  { id: "rose",      label: "Розовый",  c0: "#a84a68",    c1: "#e3829e" },
  { id: "gold",      label: "Золотой",  c0: "#b8821d",    c1: "#f5c84c" },
  { id: "graphite",  label: "Графит",   c0: "#2a3040",    c1: "#505a70" },
  { id: "cranberry", label: "Клюква",   c0: "#8f192c",    c1: "#d9364f" },
  // Секретные полосатые факультетские шарфы (выдаются на Платформе 9¾ в Главе 8!)
  { id: "house_gryff", label: "Ало-золотой",       c0: "#78151f", c1: "#b5222e", stripe: "#f5c23b", unlockKey: "houseScarves" },
  { id: "house_slyth", label: "Изумруд-серебро",   c0: "#10472a", c1: "#1f7848", stripe: "#d9e4ed", unlockKey: "houseScarves" },
  { id: "house_raven", label: "Сапфир-бронза",     c0: "#163061", c1: "#26519c", stripe: "#d99f52", unlockKey: "houseScarves" },
  { id: "house_huff",  label: "Янтарь-уголь",      c0: "#c4901d", c1: "#f5c43d", stripe: "#2b2426", unlockKey: "houseScarves" },
];

export function isScarfUnlocked(scarfOpt, q) {
  if (!scarfOpt || !scarfOpt.unlockKey) return true;
  if (!q) return false;
  if (scarfOpt.unlockKey === "houseScarves") return Boolean(q.ch8HouseScarvesUnlocked);
  return false;
}

export const COAT_OPTIONS = [
  { id: "mustard",  label: "Горчичное",  c0: PAL.mustard0, c1: PAL.mustard1 },
  { id: "berry",    label: "Ягодное",    c0: PAL.berry0,   c1: PAL.berry1 },
  { id: "winter",   label: "Синее",      c0: PAL.winter0,  c1: PAL.winter1 },
  { id: "emerald",  label: "Хвойное",    c0: PAL.emerald0, c1: PAL.emerald1 },
  { id: "cream",    label: "Кремовое",   c0: "#baa88e",    c1: "#e8dcc6" },
  { id: "cocoa",    label: "Какао",      c0: "#4a261a",    c1: "#78422d" },
  { id: "lav",      label: "Сиреневое",  c0: "#543b6e",    c1: "#8562a8" },
  { id: "graphite", label: "Графит",     c0: "#252b3b",    c1: "#454f66" },
  { id: "mint",     label: "Мятное",     c0: "#24665c",    c1: "#459e90" },
  { id: "ginger",   label: "Пряничное",  c0: "#8c4a20",    c1: "#c77438" },
];
