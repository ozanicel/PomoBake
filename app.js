// app.js - PomoBake Slice 3: Edge Inventory Drawer, Spotify Mini Player & Auto-Break

const TRANSLATIONS = {
  en: {
    start: "START",
    pause: "PAUSE",
    reset: "RESET",
    oven_ready: "Oven Ready • Stage 1/6",
    baking_stage: "Baking • Stage {stage}/6",
    paused_state: "Oven Paused • Stage {stage}/6",
    break_time: "Cooling Down • Take a Break",
    baked_done: "Freshly Baked! • Stage 6/6",
    spotify_title: "Cafe Vibes",
    spotify_placeholder: "Paste Spotify playlist link...",
    load: "Load",
    inv_time_label: "TIME SPENT",
    inventory_title: "BAKED GOODS",
    inventory_empty: "No batches baked yet",
    select_recipe_idle: "Select a Recipe • Oven Idle",
  },
  tr: {
    start: "BAŞLAT",
    pause: "DURAKLAT",
    reset: "SIFIRLA",
    oven_ready: "Fırın Hazır • Aşama 1/6",
    baking_stage: "Pişiriliyor • Aşama {stage}/6",
    paused_state: "Duraklatıldı • Aşama {stage}/6",
    break_time: "Soğuma Süreci • Mola Zamanı",
    baked_done: "Taze Pişti! • Aşama 6/6",
    spotify_title: "Kafe Modu",
    spotify_placeholder: "Spotify çalma listesi linki yapıştır...",
    load: "Yükle",
    inv_time_label: "GEÇİRİLEN SÜRE",
    inventory_title: "PİŞEN ÜRÜNLER",
    inventory_empty: "Henüz fırından ürün çıkmadı",
    select_recipe_idle: "Tarif Seçin • Fırın Beklemede",
  }
};

const MODES = {
  "25:5": { work: 25 * 60, break: 5 * 60 },
  "50:10": { work: 50 * 60, break: 10 * 60 }
};

const RECIPES = [
  {
    id: "cookie",
    mode: "25:5",
    icon: "🍪",
    name: { en: "Choco Cookie", tr: "Damla Çikolatalı Kurabiye" }
  },
  {
    id: "muffin",
    mode: "25:5",
    icon: "🧁",
    name: { en: "Blueberry Muffin", tr: "Yaban Mersinli Muffin" }
  },
  {
    id: "cinnamon_roll",
    mode: "25:5",
    icon: "🥨",
    name: { en: "Cinnamon Roll", tr: "Tarçınlı Rulo" }
  },
  {
    id: "sourdough",
    mode: "50:10",
    icon: "🥖",
    name: { en: "Sourdough Bread", tr: "Ekşi Mayalı Ekmek" }
  },
  {
    id: "croissant",
    mode: "50:10",
    icon: "🥐",
    name: { en: "Butter Croissant", tr: "Tereyağlı Kruvasan" }
  },
  {
    id: "apple_pie",
    mode: "50:10",
    icon: "🥧",
    name: { en: "Warm Apple Pie", tr: "Sıcak Elmalı Turta" }
  }
];

const DEFAULT_SPOTIFY_EMBED =
  "https://open.spotify.com/embed/playlist/37i9dQZF1DWWQRwui0ExPn?utm_source=generator&theme=0";

function getTodayDateKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function checkAndResetIfNewDay() {
  const today = getTodayDateKey();
  const savedDate = localStorage.getItem("pomobake_last_date");

  if (savedDate !== today) {
    localStorage.setItem("pomobake_last_date", today);
    localStorage.setItem("pomobake_inventory", JSON.stringify({}));
    localStorage.setItem("pomobake_focus_minutes", "0");
    return true;
  }
  return false;
}

// Sayfa yüklenmeden önce tarih kontrolünü çalıştır
checkAndResetIfNewDay();

  function loadInventory() {
  try {
    return JSON.parse(localStorage.getItem("pomobake_inventory")) || {};
  } catch {
    return {};
  }
}

// Uygulama Durumu (State)
const state = {
  lang: localStorage.getItem("pomobake_lang") || "en",
  mode: "25:5",
  selectedRecipeId: null,
  phase: "work", // "work" | "break"
  remainingSeconds: MODES["25:5"].work,
  isRunning: false,
  intervalId: null,
  currentStage: 1,
  statusKey: "select_recipe_idle",
  isDrawerOpen: false,
  isSpotifyOpen: false,
  isInventoryOpen: false,
  inventory: loadInventory(),
  totalFocusMinutes: Number(localStorage.getItem("pomobake_focus_minutes")) || 0,
  spotifyEmbedUrl: localStorage.getItem("pomobake_spotify_url") || DEFAULT_SPOTIFY_EMBED
};

// DOM Elemanları
const timerDisplay = document.getElementById("timer-display");
const startBtn = document.getElementById("start-btn");
const resetBtn = document.getElementById("reset-btn");
const langToggleBtn = document.getElementById("lang-toggle-btn");
const modeBtns = document.querySelectorAll(".mode-btn");
const recipeDrawer = document.getElementById("recipe-drawer");
const ovenStage = document.getElementById("oven-stage");
const stageImage = document.getElementById("stage-image");
const fallbackKitchen = document.getElementById("fallback-kitchen");
const activeRecipeBadge = document.getElementById("active-recipe-badge");
const stageItemPreview = document.getElementById("stage-item-preview");
const stageStatusText = document.getElementById("stage-status-text");

// Sağ Kenar Envanter & Spotify DOM Elemanları
const inventoryDrawer = document.getElementById("inventory-drawer");
const inventoryToggleBtn = document.getElementById("inventory-toggle-btn");
const inventoryCountPill = document.getElementById("inventory-count-pill");
const invTimeLabel = document.getElementById("inv-time-label");
const inventoryPopoverTitle = document.getElementById("inventory-popover-title");
const totalFocusStat = document.getElementById("total-focus-stat");
const bakedItemsList = document.getElementById("baked-items-list");

const spotifyToggleBtn = document.getElementById("spotify-toggle-btn");
const spotifyPopover = document.getElementById("spotify-popover");
const spotifyCloseBtn = document.getElementById("spotify-close-btn");
const spotifyIframe = document.getElementById("spotify-iframe");
const spotifyUrlInput = document.getElementById("spotify-url-input");
const spotifyLoadBtn = document.getElementById("spotify-load-btn");

// Çeviri Yardımcısı
function t(key, vars = {}) {
  let str = TRANSLATIONS[state.lang]?.[key] || TRANSLATIONS.en[key] || key;
  Object.keys(vars).forEach(k => {
    str = str.replace(`{${k}}`, vars[k]);
  });
  return str;
}

function getSelectedRecipe() {
  if (!state.selectedRecipeId) return null;
  return RECIPES.find(r => r.id === state.selectedRecipeId) || null;
}

function showEmptyOvenImage() {
  const emptyPath = "assets/empty_oven.png";
  if (!stageImage.src.endsWith(emptyPath)) {
    stageImage.src = emptyPath;
  }
  stageImage.classList.remove("hidden");
  fallbackKitchen.classList.add("hidden");
}

// =========================================
// FIRIN ENVANTERİ & İSTATİSTİKLER
// =========================================

function toggleInventoryPopover(forceState) {
  const nextState = typeof forceState === "boolean" ? forceState : !state.isInventoryOpen;
  state.isInventoryOpen = nextState;
  inventoryDrawer.classList.toggle("is-open", nextState);
}

function formatFocusDuration(minutes) {
  if (minutes < 60) {
    return state.lang === "tr" ? `${minutes}dk` : `${minutes}m`;
  }
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (state.lang === "tr") {
    return mins > 0 ? `${hrs}s ${mins}dk` : `${hrs}s`;
  }
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

function renderInventory() {
  totalFocusStat.textContent = formatFocusDuration(state.totalFocusMinutes);
  bakedItemsList.innerHTML = "";

  const entries = Object.entries(state.inventory).filter(([, count]) => count > 0);
  const totalBaked = entries.reduce((sum, [, count]) => sum + count, 0);
  inventoryCountPill.textContent = String(totalBaked);

  if (entries.length === 0) {
    const emptySpan = document.createElement("span");
    emptySpan.className = "inventory-empty";
    emptySpan.textContent = t("inventory_empty");
    bakedItemsList.appendChild(emptySpan);
    return;
  }

  entries.forEach(([recipeId, count]) => {
    const recipe = RECIPES.find(r => r.id === recipeId);
    if (!recipe) return;

    const slot = document.createElement("div");
    slot.className = "baked-slot";
    const name = recipe.name[state.lang] || recipe.name.en;
    slot.title = `${name} (x${count})`;
    slot.innerHTML = `
      <span class="baked-slot-icon">${recipe.icon}</span>
      <span class="baked-slot-count">x${count}</span>
    `;
    bakedItemsList.appendChild(slot);
  });
}

function recordCompletedBake() {
  const recipe = getSelectedRecipe() || RECIPES.find(r => r.mode === state.mode) || RECIPES[0];
  const earnedMinutes = Math.round(MODES[state.mode].work / 60);

  state.inventory[recipe.id] = (state.inventory[recipe.id] || 0) + 1;
  state.totalFocusMinutes += earnedMinutes;

  localStorage.setItem("pomobake_inventory", JSON.stringify(state.inventory));
  localStorage.setItem("pomobake_focus_minutes", String(state.totalFocusMinutes));

  renderInventory();
}

// =========================================
// SPOTIFY MİNİ OYNATICI KONTROLÜ
// =========================================

function toggleSpotifyPopover(forceState) {
  const nextState = typeof forceState === "boolean" ? forceState : !state.isSpotifyOpen;
  state.isSpotifyOpen = nextState;
  spotifyPopover.classList.toggle("is-closed", !nextState);
  spotifyToggleBtn.classList.toggle("active", nextState);
}

function parseSpotifyToEmbedUrl(rawUrl) {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  const match = trimmed.match(/open\.spotify\.com\/(playlist|album|track|episode)\/([a-zA-Z0-9]+)/);
  if (!match) return null;
  const [, type, id] = match;
  return `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0`;
}

function handleLoadCustomSpotify() {
  const embedUrl = parseSpotifyToEmbedUrl(spotifyUrlInput.value);
  if (!embedUrl) {
    spotifyUrlInput.style.borderColor = "#d9534f";
    setTimeout(() => {
      spotifyUrlInput.style.borderColor = "";
    }, 1200);
    return;
  }

  state.spotifyEmbedUrl = embedUrl;
  localStorage.setItem("pomobake_spotify_url", embedUrl);
  spotifyIframe.src = embedUrl;
  spotifyUrlInput.value = "";
  if (typeof playClickSound === "function") playClickSound();
}

// =========================================
// 6 AŞAMALI PİŞİRME & TARİF ÇEKMECESİ
// =========================================

function calculateStage() {
  if (state.phase === "break") return 6;
  const totalWork = MODES[state.mode].work;
  const elapsed = totalWork - state.remainingSeconds;
  if (elapsed <= 0) return 1;
  if (state.remainingSeconds <= 0) return 6;

  const progress = elapsed / totalWork;
  return Math.min(5, Math.floor(progress * 5) + 1);
}

function updateStageVisuals() {
  const recipe = getSelectedRecipe();

  // 1. Hiçbir tarif seçili değilse içi boş fırını göster
  if (!recipe) {
    activeRecipeBadge.classList.add("hidden");
    stageStatusText.textContent = t("select_recipe_idle");
    showEmptyOvenImage();
    return;
  }

  // 2. Tarif seçiliyse rozeti göster ve aşama görselini yükle
  activeRecipeBadge.classList.remove("hidden");
  const stage = calculateStage();
  state.currentStage = stage;

  const recipeName = recipe.name[state.lang] || recipe.name.en;
  activeRecipeBadge.textContent = `${recipe.icon} ${recipeName}`;
  stageItemPreview.textContent = recipe.icon;
  stageStatusText.textContent = t(state.statusKey, { stage });

  const imgPath = `assets/recipes/${recipe.id}/stage_${stage}.png`;
  const tester = new Image();
  tester.onload = () => {
    stageImage.src = imgPath;
    stageImage.classList.remove("hidden");
    fallbackKitchen.classList.add("hidden");
  };
  tester.onerror = () => {
    showEmptyOvenImage();
  };
  tester.src = imgPath;
}

function renderRecipeDrawer(targetMode) {
  const filtered = RECIPES.filter(r => r.mode === targetMode);
  recipeDrawer.innerHTML = "";

  filtered.forEach(recipe => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "recipe-option" + (recipe.id === state.selectedRecipeId ? " selected" : "");

    const name = recipe.name[state.lang] || recipe.name.en;
    btn.title = name;
    btn.setAttribute("aria-label", name);
    btn.innerHTML = `<span class="recipe-option-icon">${recipe.icon}</span>`;

    btn.addEventListener("mouseenter", () => {
      if (typeof playRecipeHoverSound === "function") playRecipeHoverSound();
    });

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      selectRecipe(recipe);
    });

    recipeDrawer.appendChild(btn);
  });
}

let drawerCloseTimeout = null;
let hoveredDrawerMode = null;

function cancelDrawerClose() {
  if (drawerCloseTimeout) {
    clearTimeout(drawerCloseTimeout);
    drawerCloseTimeout = null;
  }
}

function scheduleDrawerClose() {
  cancelDrawerClose();
  drawerCloseTimeout = setTimeout(() => {
    closeRecipeDrawer();
  }, 180); // Fareyi butondan çekmeceye kaydırırken kapanmaması için 180ms tolerans
}

function openRecipeDrawer(targetMode) {
  cancelDrawerClose();
  const isNewOpen = !state.isDrawerOpen || hoveredDrawerMode !== targetMode;
  hoveredDrawerMode = targetMode;

  renderRecipeDrawer(targetMode);
  recipeDrawer.classList.remove("hidden");
  state.isDrawerOpen = true;

  if (isNewOpen && typeof playHoverTick === "function") {
    playHoverTick();
  }

  const activeBtn = document.querySelector(`.mode-btn[data-mode="${targetMode}"]`);
  const modeBar = document.querySelector(".mode-bar");
  if (activeBtn && modeBar) {
    const btnRect = activeBtn.getBoundingClientRect();
    const barRect = modeBar.getBoundingClientRect();
    const centerOffset = (btnRect.left - barRect.left) + (btnRect.width / 2);
    recipeDrawer.style.left = `${centerOffset}px`;
  }
}

function closeRecipeDrawer() {
  cancelDrawerClose();
  hoveredDrawerMode = null;
  recipeDrawer.classList.add("hidden");
  state.isDrawerOpen = false;
}

function selectRecipe(recipe) {
  if (typeof playRecipeSelectSound === "function") playRecipeSelectSound();

  state.selectedRecipeId = recipe.id;
  localStorage.setItem("pomobake_recipe", recipe.id);

  if (state.mode !== recipe.mode) {
    state.mode = recipe.mode;
    modeBtns.forEach(btn => {
      btn.classList.toggle("active", btn.dataset.mode === recipe.mode);
    });
    resetTimer(true); // Mod değişirken reset sesi çalmasın, tarif seçim sesi duyulsun
  } else {
    updateStageVisuals();
  }

  closeRecipeDrawer();
}

function applyLanguage() {
  document.documentElement.lang = state.lang;
  langToggleBtn.textContent = state.lang.toUpperCase();

  startBtn.textContent = state.isRunning ? t("pause") : t("start");
  resetBtn.textContent = t("reset");

  invTimeLabel.textContent = t("inv_time_label");
  inventoryPopoverTitle.textContent = t("inventory_title");

  const spotifyTitleEl = spotifyPopover.querySelector("[data-i18n='spotify_title']");
  if (spotifyTitleEl) spotifyTitleEl.textContent = t("spotify_title");
  spotifyUrlInput.placeholder = t("spotify_placeholder");
  spotifyLoadBtn.textContent = t("load");

  updateStageVisuals();
  renderInventory();
}

function updateTimerDisplay() {
  const mins = Math.floor(state.remainingSeconds / 60);
  const secs = state.remainingSeconds % 60;
  const formatted = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  timerDisplay.textContent = formatted;
  document.title = `${formatted} • PomoBake`;
}

function setOvenVisualState(isBaking, statusKey) {
  state.statusKey = statusKey;
  if (isBaking) {
    ovenStage.classList.add("is-baking");
  } else {
    ovenStage.classList.remove("is-baking");
  }
  updateStageVisuals();
}

// =========================================
// ZAMANLAYICI & OTOMATİK MOLA DÖNGÜSÜ
// =========================================

function startCountdownLoop() {
  clearInterval(state.intervalId);
  state.isRunning = true;
  startBtn.textContent = t("pause");

  state.intervalId = setInterval(() => {
    if (state.remainingSeconds > 0) {
      state.remainingSeconds--;
      updateTimerDisplay();
      updateStageVisuals();
    } else {
      handlePhaseComplete();
    }
  }, 1000);
}

function toggleTimer() {
  closeRecipeDrawer();

  if (state.isRunning) {
    if (typeof playClickSound === "function") playClickSound();
    clearInterval(state.intervalId);
    state.isRunning = false;
    startBtn.textContent = t("start");
    setOvenVisualState(false, "paused_state");
  } else {
    if (typeof playOvenDing === "function") playOvenDing();
    const statusKey = state.phase === "work" ? "baking_stage" : "break_time";
    setOvenVisualState(state.phase === "work", statusKey);
    startCountdownLoop();
  }
}

function handlePhaseComplete() {
  clearInterval(state.intervalId);

  if (typeof playOvenDing === "function") playOvenDing();

  if (state.phase === "work") {
    recordCompletedBake();
    state.phase = "break";
    state.remainingSeconds = MODES[state.mode].break;
    setOvenVisualState(false, "break_time");
    updateTimerDisplay();
    startCountdownLoop();
  } else {
    state.isRunning = false;
    state.phase = "work";
    state.remainingSeconds = MODES[state.mode].work;
    startBtn.textContent = t("start");
    setOvenVisualState(false, "oven_ready");
    updateTimerDisplay();
  }
}

function resetTimer(silent = false) {
  if (!silent && typeof playResetSound === "function") playResetSound();

  clearInterval(state.intervalId);
  state.isRunning = false;
  state.phase = "work";
  state.remainingSeconds = MODES[state.mode].work;

  startBtn.textContent = t("start");
  setOvenVisualState(false, "oven_ready");
  updateTimerDisplay();
}

function handleModeButtonClick(e, targetMode) {
  e.stopPropagation();
  if (typeof playClickSound === "function") playClickSound();

  if (state.mode !== targetMode) {
    state.mode = targetMode;
    modeBtns.forEach(btn => {
      btn.classList.toggle("active", btn.dataset.mode === targetMode);
    });

    const defaultRecipe = RECIPES.find(r => r.mode === targetMode);
    if (defaultRecipe) {
      state.selectedRecipeId = defaultRecipe.id;
      localStorage.setItem("pomobake_recipe", defaultRecipe.id);
    }

    resetTimer(true);
  }
  openRecipeDrawer(targetMode);
}

// =========================================
// EVENT LISTENER'LAR
// =========================================

startBtn.addEventListener("click", toggleTimer);
resetBtn.addEventListener("click", () => resetTimer(false));

langToggleBtn.addEventListener("click", () => {
  if (typeof playClickSound === "function") playClickSound();
  state.lang = state.lang === "en" ? "tr" : "en";
  localStorage.setItem("pomobake_lang", state.lang);
  if (state.isDrawerOpen) renderRecipeDrawer(hoveredDrawerMode || state.mode);
  applyLanguage();
});

modeBtns.forEach(btn => {
  const targetMode = btn.dataset.mode;
  btn.addEventListener("mouseenter", () => {
    if (state.isSpotifyOpen) toggleSpotifyPopover(false);
    if (state.isInventoryOpen) toggleInventoryPopover(false);
    openRecipeDrawer(targetMode);
  });
  btn.addEventListener("mouseleave", scheduleDrawerClose);
  btn.addEventListener("click", (e) => handleModeButtonClick(e, targetMode));
});

recipeDrawer.addEventListener("mouseenter", cancelDrawerClose);
recipeDrawer.addEventListener("mouseleave", scheduleDrawerClose);

// Sağ Kenar Envanter Çekmecesi Aç/Kapat
inventoryToggleBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  if (typeof playClickSound === "function") playClickSound();
  closeRecipeDrawer();
  if (state.isSpotifyOpen) toggleSpotifyPopover(false);
  toggleInventoryPopover();
});

inventoryDrawer.addEventListener("click", (e) => {
  e.stopPropagation();
});

// Spotify Aç/Kapat
spotifyToggleBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  if (typeof playSpotifySound === "function") playSpotifySound();
  closeRecipeDrawer();
  if (state.isInventoryOpen) toggleInventoryPopover(false);
  toggleSpotifyPopover();
});

spotifyCloseBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  if (typeof playSpotifySound === "function") playSpotifySound();
  toggleSpotifyPopover(false);
});
spotifyPopover.addEventListener("click", (e) => {
  e.stopPropagation();
});

spotifyLoadBtn.addEventListener("click", handleLoadCustomSpotify);
spotifyUrlInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleLoadCustomSpotify();
});

// Dışarı tıklayınca açık pencereleri kapat
document.addEventListener("click", () => {
  if (state.isDrawerOpen) closeRecipeDrawer();
  if (state.isSpotifyOpen) toggleSpotifyPopover(false);
  if (state.isInventoryOpen) toggleInventoryPopover(false);
});

// Klavye Kısayolları
document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

  if (e.code === "Space") {
    e.preventDefault();
    toggleTimer();
  } else if (e.key.toLowerCase() === "r") {
    resetTimer();
  } else if (e.key === "Escape") {
    if (state.isDrawerOpen) closeRecipeDrawer();
    if (state.isSpotifyOpen) toggleSpotifyPopover(false);
    if (state.isInventoryOpen) toggleInventoryPopover(false);
  }
});

// İlk Yükleme
(function init() {
  const initialRecipe = getSelectedRecipe();
  state.mode = initialRecipe ? initialRecipe.mode : "25:5";
  state.remainingSeconds = MODES[state.mode].work;
  spotifyIframe.src = state.spotifyEmbedUrl;

  modeBtns.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.mode === state.mode);
  });

  applyLanguage();
  updateTimerDisplay();
  scheduleMidnightReset();
})();