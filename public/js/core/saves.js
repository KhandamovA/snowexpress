const SAVE_KEY = "snow_express_saves_v2";
const LEGACY_SAVE_KEY = "snow_express_save_v1";

export function createSaveManager(getState, applyState, hooks) {
  let cachedSaves = [];
  let serverSavesAvailable = false;

  function makeSaveId(isSolo, room) {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
    const prefix = isSolo ? "solo" : ("coop_" + String(room || "SNOW26").replace(/[^A-Za-z0-9]/g, "").slice(0, 10));
    const rnd = Math.random().toString(36).slice(2, 6);
    return `${prefix}_${stamp}_${rnd}`;
  }

  function buildSaveData(customTitle, existingId) {
    const st = getState();
    const id = existingId || makeSaveId(st.soloMode, st.roomCode);
    const title = (customTitle || "").trim() || (st.soloMode ? "Одиночное путешествие" : `Кооп (${st.roomCode})`);
    const chapterMap = {
      prologue: "Пролог • Заснеженная платформа",
      dining_car: "Поезд • Вагон-ресторан",
      passenger_car: "Поезд • Пассажирский вагон",
      tail_deck: "Поезд • Открытая площадка",
      ch1_lane: "Глава 1 • Пряничный переулок",
      ch1_bakery: "Глава 1 • Пряничная пекарня",
      ch1_toyshop: "Глава 1 • Магазин игрушек",
    };
    const chapter = chapterMap[st.scene] || "Снежный экспресс";
    return {
      id,
      filename: id + ".json",
      title,
      version: 2,
      scene: st.scene,
      soloMode: st.soloMode,
      roomCode: st.roomCode,
      savedAt: new Date().toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }),
      savedTs: Date.now(),
      chapter,
      quest: st.quest || null,
      players: st.players.map((p) => ({
        x: Math.round(p.x), y: Math.round(p.y), dir: p.dir,
        hat: p.hat, scarf: p.scarf, coat: p.coat,
        drink: p.drink, sipsLeft: p.sipsLeft
      }))
    };
  }

  function readLocalSaves() {
    let list = [];
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) list = parsed;
      }
      const legRaw = localStorage.getItem(LEGACY_SAVE_KEY);
      if (legRaw && list.length === 0) {
        const leg = JSON.parse(legRaw);
        if (leg && Array.isArray(leg.players)) {
          const id = makeSaveId(Boolean(leg.soloMode), leg.roomCode);
          list.push({ ...leg, id, filename: id + ".json", scene: leg.scene || "dining_car", title: leg.soloMode ? "Одиночное путешествие" : `Кооп (${leg.roomCode || "SNOW-26"})`, savedTs: Date.now() });
          localStorage.setItem(SAVE_KEY, JSON.stringify(list));
        }
      }
    } catch (_) {}
    return list.sort((a, b) => (b.savedTs || 0) - (a.savedTs || 0));
  }

  function writeLocalSaves(list) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(list)); } catch (_) {}
  }

  async function fetchSavesList() {
    if (location.protocol === "http:" || location.protocol === "https:") {
      try {
        const res = await fetch("/api/saves", { cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json.saves)) {
            serverSavesAvailable = true;
            cachedSaves = json.saves;
            if (hooks.onListChanged) hooks.onListChanged(cachedSaves, serverSavesAvailable);
            return cachedSaves;
          }
        }
      } catch (_) {}
    }
    serverSavesAvailable = false;
    cachedSaves = readLocalSaves();
    if (hooks.onListChanged) hooks.onListChanged(cachedSaves, serverSavesAvailable);
    return cachedSaves;
  }

  async function saveToFile(customTitle, overwriteId) {
    const data = buildSaveData(customTitle, overwriteId);
    let savedOnServer = false;
    if (location.protocol === "http:" || location.protocol === "https:") {
      try {
        const res = await fetch("/api/saves", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data)
        });
        if (res.ok) { savedOnServer = true; serverSavesAvailable = true; }
      } catch (_) {}
    }
    const localList = readLocalSaves().filter((s) => s.id !== data.id);
    localList.unshift(data);
    writeLocalSaves(localList.slice(0, 20));
    if (hooks.onServerSave) hooks.onServerSave(data);
    await fetchSavesList();
    if (hooks.onToast) hooks.onToast(savedOnServer ? `Сохранено на сервер: ${data.filename}` : `Сохранено: ${data.title}`);
    return data;
  }

  async function loadSaveById(id) {
    let data = null;
    if (serverSavesAvailable) {
      try {
        const res = await fetch("/api/saves/" + encodeURIComponent(id), { cache: "no-store" });
        if (res.ok) data = await res.json();
      } catch (_) {}
    }
    if (!data) data = cachedSaves.find((s) => s.id === id) || readLocalSaves().find((s) => s.id === id);
    if (!data) {
      if (hooks.onToast) hooks.onToast("Не удалось прочитать файл сохранения");
      return false;
    }
    applyState(data);
    if (hooks.onServerLoad) hooks.onServerLoad(data);
    if (hooks.onToast) hooks.onToast(`Загружено: ${data.title || data.filename}`);
    return true;
  }

  async function deleteSaveById(id) {
    if (serverSavesAvailable) {
      try { await fetch("/api/saves/" + encodeURIComponent(id), { method: "DELETE" }); } catch (_) {}
    }
    writeLocalSaves(readLocalSaves().filter((s) => s.id !== id));
    await fetchSavesList();
    if (hooks.onToast) hooks.onToast("Файл сохранения удалён");
  }

  return {
    fetchSavesList, saveToFile, loadSaveById, deleteSaveById,
    getSaves: () => cachedSaves,
    isServerMode: () => serverSavesAvailable,
  };
}
