import { HAT_OPTIONS, SCARF_OPTIONS, COAT_OPTIONS, isHatUnlocked, isScarfUnlocked } from "../core/palette.js";
import { DINING_DIALOGUES } from "../scenes/dining_car.js";

export function createHud({ audio, saveManager, getPlayers, getActiveIdx, getQuest, isSoloMode, isCompanionFollow, onDrinkChange, onWardrobeChange }) {
  const toastEl = document.getElementById("toast");
  const dlgBox = document.getElementById("dialogueBox");
  const dlgSpeaker = document.getElementById("dlgSpeaker");
  const dlgText = document.getElementById("dlgText");
  const dlgChoices = document.getElementById("dlgChoices");
  const ticketOverlay = document.getElementById("ticketOverlay");
  const helpPanel = document.getElementById("helpPanel");
  const wardrobePanel = document.getElementById("wardrobePanel");

  let toastTimer = null;
  let dialogueOpen = false;
  let cutsceneDoneCb = null;
  let ticketDoneCb = null;
  let savesModalMode = "load";
  let savesModalReturn = "menu";

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function makeChoiceBtn(num, label, onClick) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "choice-btn";
    const badge = document.createElement("span");
    badge.className = "choice-num";
    badge.textContent = String(num);
    b.append(badge, document.createTextNode(label));
    b.addEventListener("click", onClick);
    return b;
  }

  function closeDialogue() {
    observerMode = false;
    const _cb = document.getElementById("dlgClose"); if (_cb) _cb.style.visibility = "";
    dialogueOpen = false;
    dlgBox.classList.remove("open");
    if (cutsceneDoneCb) {
      const cb = cutsceneDoneCb;
      cutsceneDoneCb = null;
      cb();
    }
  }
  document.getElementById("dlgClose").addEventListener("click", closeDialogue);

  // Cutscene dialogue display (supports choices [1..N] or "Далее [1]")
  function showCutsceneSay(speaker, text, choices, onDone, pos = "bottom", onReplyShown = null) {
    dlgBox.classList.toggle("pos-top", pos === "top");
    dialogueOpen = true;
    cutsceneDoneCb = onDone;
    dlgSpeaker.textContent = speaker;
    dlgText.textContent = text;
    dlgChoices.innerHTML = "";
    audio.chime(493.88, 0.16);

    if (choices && choices.length) {
      choices.forEach((c, idx) => {
        dlgChoices.appendChild(makeChoiceBtn(idx + 1, c.label, () => {
          audio.chime(587.33, 0.14);
          if (c.reply) {
            dlgText.textContent = c.reply;
            if (typeof onReplyShown === "function") onReplyShown(c.reply, c.nextLabel || "Дальше");
            dlgChoices.innerHTML = "";
            dlgChoices.appendChild(makeChoiceBtn(1, c.nextLabel || "Дальше", () => {
              audio.chime(523.25, 0.12);
              closeDialogue();
            }));
          } else {
            closeDialogue();
          }
        }));
      });
    } else {
      dlgChoices.appendChild(makeChoiceBtn(1, "Дальше", () => {
        audio.chime(523.25, 0.12);
        closeDialogue();
      }));
    }
    dlgBox.classList.add("open");
  }

  // Golden Ticket Popup in Prologue Cutscene (supports observer mode in online co-op!)
  let ticketDefaultLabel = null;
  function showTicketPopup(onConfirm, isObserver = false) {
    const btn = document.getElementById("btnTicketOk");
    if (btn && ticketDefaultLabel === null) ticketDefaultLabel = btn.textContent;
    ticketDoneCb = isObserver ? null : onConfirm;
    if (btn) {
      btn.disabled = Boolean(isObserver);
      btn.style.opacity = isObserver ? "0.65" : "";
      btn.style.cursor = isObserver ? "not-allowed" : "";
      btn.textContent = isObserver ? "Ждём, пока хост возьмёт билеты..." : (ticketDefaultLabel || "Взять билеты");
    }
    ticketOverlay.classList.remove("hidden");
  }
  function hideTicketPopup() {
    ticketDoneCb = null;
    const btn = document.getElementById("btnTicketOk");
    if (btn) {
      btn.disabled = false;
      btn.style.opacity = "";
      btn.style.cursor = "";
      if (ticketDefaultLabel !== null) btn.textContent = ticketDefaultLabel;
    }
    ticketOverlay.classList.add("hidden");
  }
  document.getElementById("btnTicketOk").addEventListener("click", () => {
    if (ticketDoneCb) {
      const cb = ticketDoneCb;
      ticketDoneCb = null;
      cb();
    }
  });
  function isTicketOpen() { return !ticketOverlay.classList.contains("hidden"); }
  function confirmTicket() {
    const btn = document.getElementById("btnTicketOk");
    if (btn && !btn.disabled && isTicketOpen()) btn.click();
  }

  // Interactive NPC dialogue (Boris / Shurik)
  const EXTRA_DIALOGUES = {
    timofey_tail: {
      speaker: "Проводник Тимофей (барсук)",
      start: "Хорошо здесь, свежо... Стук колёс, звёзды, снег. Ну что, едем дальше к станции «Пряничный переулок»?",
      choices: [
        { label: "Постоим ещё чуть-чуть, посмотрим на звёзды", reply: "Конечно, никуда не спешим. На столике у перил лежат бенгальские огни — жмите F, красиво будет!" },
        { label: "Едем дальше — к станции «Пряничный переулок»!", reply: "Принято! Поддам парку — следующая остановка «Пряничный переулок». Готовьтесь к корице и снеговикам!" }
      ]
    },
    wagon_tree: {
      speaker: "Вагонная ёлочка",
      start: "Маленькая пушистая ёлочка в резной кадке. На ветках мягко мигают тёплые огоньки — здесь будет место для сувениров со всех станций.",
      choices: [
        { label: "Полюбоваться огоньками", reply: "Хвоя пахнет морозом и мандаринами. Кажется, поезду здесь очень уютно." }
      ]
    }
  };

  function openNpcDialogue(npcKey, pos = "bottom") {
    dlgBox.classList.toggle("pos-top", pos === "top");
    const data = DINING_DIALOGUES[npcKey] || EXTRA_DIALOGUES[npcKey];
    if (!data) return;
    dialogueOpen = true;
    cutsceneDoneCb = null;
    dlgSpeaker.textContent = data.speaker;
    dlgText.textContent = data.start;
    dlgChoices.innerHTML = "";
    audio.chime(npcKey === "boris" ? 440 : 554.37, 0.18);

    if (data.choices) {
      data.choices.forEach((c, idx) => {
        dlgChoices.appendChild(makeChoiceBtn(idx + 1, c.label, () => {
          dlgText.textContent = c.reply;
          dlgChoices.innerHTML = "";
          audio.chime(587.33, 0.16);
          dlgChoices.appendChild(makeChoiceBtn(1, "Улыбнуться и пойти дальше", closeDialogue));
        }));
      });
    }
    if (data.drinks) {
      data.drinks.forEach((d, idx) => {
        dlgChoices.appendChild(makeChoiceBtn(idx + 1, "▪ " + d.label, () => {
          const players = getPlayers();
          const aIdx = getActiveIdx();
          players[aIdx].drink = d.drink;
          players[aIdx].sipsLeft = d.sips;
          if (!isSoloMode() && isCompanionFollow()) {
            players[1 - aIdx].drink = d.drink;
            players[1 - aIdx].sipsLeft = d.sips;
          }
          dlgText.textContent = d.reply;
          dlgChoices.innerHTML = "";
          audio.chime(659.25, 0.22);
          showToast(`Налито: ${d.drink} (3 глотка)`);
          if (onDrinkChange) onDrinkChange(players[aIdx]);
          dlgChoices.appendChild(makeChoiceBtn(1, "Спасибо, Шурик!", closeDialogue));
        }));
      });
    }
    dlgBox.classList.add("open");
  }


  // Flexible scripted/quest dialogue (choices: [{ label, onPick }])
  function openDynamicDialogue(speaker, text, choices, pos = "bottom") {
    observerMode = false;
    const _cb = document.getElementById("dlgClose"); if (_cb) _cb.style.visibility = "";
    dlgBox.classList.toggle("pos-top", pos === "top");
    dialogueOpen = true;
    cutsceneDoneCb = null;
    dlgSpeaker.textContent = speaker;
    dlgText.textContent = text;
    dlgChoices.innerHTML = "";
    audio.chime(493.88, 0.14);
    const list = (choices && choices.length) ? choices : [{ label: "Хорошо", onPick: closeDialogue }];
    list.forEach((c, idx) => {
      dlgChoices.appendChild(makeChoiceBtn(idx + 1, c.label, () => {
        audio.chime(587.33, 0.14);
        if (typeof c.onPick === "function") c.onPick();
        else closeDialogue();
      }));
    });
    dlgBox.classList.add("open");
  }


  let observerMode = false;
  // Observer view for important synced co-op dialogues (partner sees dialogue & ALL choices live, but cannot click!)
  function openObserverDialogue(speaker, text, labels, pos = "bottom") {
    observerMode = true;
    dlgBox.classList.toggle("pos-top", pos === "top");
    dialogueOpen = true;
    cutsceneDoneCb = null;
    dlgSpeaker.textContent = speaker + " • (выбирает напарник...)";
    dlgText.textContent = text;
    dlgChoices.innerHTML = "";
    const closeBtn = document.getElementById("dlgClose");
    if (closeBtn) closeBtn.style.visibility = "hidden";
    audio.chime(493.88, 0.12);
    (labels || []).forEach((lbl, idx) => {
      const b = makeChoiceBtn(idx + 1, lbl, () => {});
      b.disabled = true;
      b.style.opacity = "0.72";
      b.style.cursor = "not-allowed";
      dlgChoices.appendChild(b);
    });
    dlgBox.classList.add("open");
  }

  function highlightObserverPick(idx) {
    const btns = dlgChoices.querySelectorAll(".choice-btn");
    if (btns[idx]) {
      btns[idx].classList.add("picked-highlight");
      audio.chime(659.25, 0.14);
    }
  }

  function pickDialogueChoiceByNumber(num) {
    if (!dialogueOpen || observerMode) return false;
    const btns = dlgChoices.querySelectorAll(".choice-btn");
    if (btns[num - 1] && !btns[num - 1].disabled) {
      btns[num - 1].click();
      return true;
    }
    return false;
  }

  // Wardrobe
  function renderWardrobeUI() {
    const p = getPlayers()[getActiveIdx()];
    document.getElementById("wardrobeTitle").textContent = "Гардероб: " + p.name;
    const q = getQuest ? getQuest() : null;
    const fill = (id, list, key) => {
      const el = document.getElementById(id);
      el.innerHTML = "";
      list.forEach((opt) => {
        if (key === "hat" && !isHatUnlocked(opt, q)) return;
        if (key === "scarf" && !isScarfUnlocked(opt, q)) return;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chip" + (p[key] === opt.id ? " selected" : "");
        if (opt.stripe) {
          const sw = document.createElement("span");
          sw.className = "swatch";
          sw.style.background = `repeating-linear-gradient(135deg, ${opt.c1} 0 3px, ${opt.stripe} 3px 6px)`;
          b.appendChild(sw);
          b.appendChild(document.createTextNode(opt.label));
        } else if (opt.c1) {
          const sw = document.createElement("span");
          sw.className = "swatch";
          sw.style.background = opt.c1;
          b.appendChild(sw);
          b.appendChild(document.createTextNode(opt.label));
        } else {
          b.textContent = opt.label;
        }
        b.addEventListener("click", () => {
          p[key] = opt.id;
          audio.chime(659.25, 0.12);
          renderWardrobeUI();
          if (onWardrobeChange) onWardrobeChange(p);
        });
        el.appendChild(b);
      });
    };
    fill("hatChoices", HAT_OPTIONS, "hat");
    fill("scarfChoices", SCARF_OPTIONS, "scarf");
    fill("coatChoices", COAT_OPTIONS, "coat");
  }

  function toggleHelp(force) {
    const open = typeof force === "boolean" ? force : !helpPanel.classList.contains("open");
    helpPanel.classList.toggle("open", open);
    if (open) wardrobePanel.classList.remove("open");
    audio.chime(open ? 587.33 : 440, 0.1);
  }
  function toggleWardrobe(force) {
    const open = typeof force === "boolean" ? force : !wardrobePanel.classList.contains("open");
    wardrobePanel.classList.toggle("open", open);
    if (open) { helpPanel.classList.remove("open"); renderWardrobeUI(); }
    audio.chime(open ? 523.25 : 440, 0.1);
  }
  document.getElementById("helpClose").addEventListener("click", () => toggleHelp(false));
  document.getElementById("wardrobeClose").addEventListener("click", () => toggleWardrobe(false));

  // Multi-file Saves UI
  function refreshSaveButtons(list) {
    const latest = list[0] || null;
    const btnCont = document.getElementById("btnContinueSave");
    const meta = document.getElementById("menuSaveMeta");
    const btnPauseLoad = document.getElementById("btnPauseLoad");
    if (!btnCont || !meta || !btnPauseLoad) return;
    if (latest) {
      btnCont.style.display = "block";
      meta.style.display = "block";
      const modeLabel = latest.soloMode ? "Одиночная" : `Кооп (${latest.roomCode || "SNOW-26"})`;
      const cntLabel = list.length > 1 ? ` • файлов: ${list.length}` : "";
      meta.textContent = `${modeLabel} • ${latest.savedAt || ""}${cntLabel}`;
      btnPauseLoad.disabled = false;
    } else {
      btnCont.style.display = "none";
      meta.style.display = "none";
      btnPauseLoad.disabled = true;
    }
  }

  function renderSavesList(onAfterLoad) {
    const list = saveManager.getSaves();
    const container = document.getElementById("savesList");
    const info = document.getElementById("savesStorageInfo");
    info.textContent = saveManager.isServerMode()
      ? `Серверная папка saves/ • файлов: ${list.length}`
      : `Локальные слоты браузера • файлов: ${list.length}`;
    container.innerHTML = "";
    if (!list.length) {
      const empty = document.createElement("div");
      empty.className = "saves-empty";
      empty.textContent = "Пока нет ни одного файла сохранения.";
      container.appendChild(empty);
      return;
    }
    for (const s of list) {
      const row = document.createElement("div");
      row.className = "save-item";
      const infoDiv = document.createElement("div");
      infoDiv.className = "save-item-info";
      const titleEl = document.createElement("div");
      titleEl.className = "save-item-title";
      titleEl.textContent = s.title || "Путешествие";
      const subEl = document.createElement("div");
      subEl.className = "save-item-sub";
      const mLbl = s.soloMode ? "Соло" : `Кооп • ${s.roomCode || "SNOW-26"}`;
      subEl.textContent = `${mLbl} • ${s.chapter || ""} • ${s.savedAt || ""}`;
      const fileEl = document.createElement("div");
      fileEl.className = "save-item-file";
      fileEl.textContent = s.filename || (s.id + ".json");
      infoDiv.append(titleEl, subEl, fileEl);

      const btns = document.createElement("div");
      btns.className = "save-item-btns";
      if (savesModalMode === "save") {
        const owBtn = document.createElement("button");
        owBtn.className = "save-mini-btn"; owBtn.type = "button"; owBtn.textContent = "Перезаписать";
        owBtn.addEventListener("click", async () => {
          await saveManager.saveToFile(s.title, s.id);
          audio.chime(659.25, 0.2);
          renderSavesList(onAfterLoad);
        });
        btns.appendChild(owBtn);
      } else {
        const ldBtn = document.createElement("button");
        ldBtn.className = "save-mini-btn"; ldBtn.type = "button"; ldBtn.textContent = "Загрузить";
        ldBtn.addEventListener("click", async () => {
          const ok = await saveManager.loadSaveById(s.id);
          if (ok) {
            closeSavesModal(false);
            if (onAfterLoad) onAfterLoad();
          }
        });
        btns.appendChild(ldBtn);
      }
      const delBtn = document.createElement("button");
      delBtn.className = "save-mini-btn danger"; delBtn.type = "button"; delBtn.textContent = "✕";
      delBtn.addEventListener("click", async () => {
        await saveManager.deleteSaveById(s.id);
        renderSavesList(onAfterLoad);
      });
      btns.appendChild(delBtn);

      row.append(infoDiv, btns);
      container.appendChild(row);
    }
  }

  async function openSavesModal(mode, returnTo, onAfterLoad) {
    savesModalMode = mode;
    savesModalReturn = returnTo;
    document.getElementById("savesModalTitle").textContent =
      mode === "save" ? "СОХРАНИТЬ В ФАЙЛ" : "ЗАГРУЗИТЬ ПУТЕШЕСТВИЕ";
    document.getElementById("saveNewRow").style.display = mode === "save" ? "flex" : "none";
    if (mode === "save") document.getElementById("saveNameInput").value = "";
    if (returnTo === "pause") document.getElementById("pauseOverlay").classList.add("hidden");
    if (returnTo === "menu") document.getElementById("menuOverlay").classList.add("hidden");
    document.getElementById("savesOverlay").classList.remove("hidden");
    await saveManager.fetchSavesList();
    renderSavesList(onAfterLoad);
  }

  function closeSavesModal(restoreParent, screenState) {
    document.getElementById("savesOverlay").classList.add("hidden");
    if (restoreParent) {
      if (savesModalReturn === "pause" && screenState === "game") {
        document.getElementById("pauseOverlay").classList.remove("hidden");
      } else if (savesModalReturn === "menu" && screenState === "menu") {
        document.getElementById("menuOverlay").classList.remove("hidden");
      }
    }
  }

  return {
    showToast,
    isDialogueOpen: () => dialogueOpen,
    isObserverDialogue: () => observerMode,
    closeDialogue,
    showCutsceneSay,
    openNpcDialogue,
    openDynamicDialogue,
    openObserverDialogue,
    highlightObserverPick,
    pickDialogueChoiceByNumber,
    showTicketPopup,
    hideTicketPopup,
    isTicketOpen,
    confirmTicket,
    renderWardrobeUI,
    toggleHelp,
    toggleWardrobe,
    refreshSaveButtons,
    renderSavesList,
    openSavesModal,
    closeSavesModal,
    isHelpOpen: () => helpPanel.classList.contains("open"),
    isWardrobeOpen: () => wardrobePanel.classList.contains("open"),
  };
}
