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
    confirm_title: "Switch Recipe?",
    confirm_desc: "Your current baking progress will be reset. Are you sure?",
    confirm_cancel: "Cancel",
    confirm_ok: "Reset & Switch",
    stats_heading: "BAKER STATS:",
    total_time_label: "Total Time:",
    streak_label: "Streak:",
    rank_label: "Rank:",
    inventory_title: "DAILY BATCH:",
    inventory_empty: "Oven is cold... bake something!",
    reset_note: "Resets\n06:00 AM",
    days_unit: "{n} Days",
    day_unit: "1 Day",
    rank_cold: "Cold Oven",
    rank_apprentice: "Apprentice",
    rank_pastry: "Baker",
    rank_head: "Head Baker",
    rank_grand: "Master Chef",
    hint_cold: "Bake 1 batch to light the oven!",
    hint_next: "{n} more day(s) to {rank}",
    hint_max: "Highest Baker Rank achieved!",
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
    confirm_title: "Tarif Değiştirilsin mi?",
    confirm_desc: "Devam eden pişirme süreci sıfırlanacak. Emin misin?",
    confirm_cancel: "Vazgeç",
    confirm_ok: "Sıfırla ve Geç",
    stats_heading: "FIRINCI KAYDI:",
    total_time_label: "Toplam Süre:",
    streak_label: "Seri:",
    rank_label: "Rütbe:",
    inventory_title: "GÜNLÜK TEPSİ:",
    inventory_empty: "Fırın soğuk... bir şeyler pişir!",
    reset_note: "Her Sabah\n06:00 Sıfırlanır",
    days_unit: "{n} Gün",
    day_unit: "1 Gün",
    rank_cold: "Soğuk Fırın",
    rank_apprentice: "Çırak",
    rank_pastry: "Kalfa",
    rank_head: "Baş Fırıncı",
    rank_grand: "Büyük Usta",
    hint_cold: "Fırını yakmak için 1 ürün pişir!",
    hint_next: "{rank} için {n} gün kaldı",
    hint_max: "En yüksek fırıncı rütbesindesin!",
  }
};

const MODES = {
  "25:5": { work: 25 * 60, break: 5 * 60 },
  "50:10": { work: 50 * 60, break: 10 * 60 }
};
//    TARİFLER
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

  // {
  //   id: "cinnamon_roll",
  //   mode: "25:5",
  //   icon: "🥐", // Resim yüklenemezse yedek emoji
  //   iconImg: "assets/recipes/cinnamon_roll/icon.png",
  //   name: { en: "Cinnamon Roll", tr: "Tarçınlı Rulo" },
  //   basePath: "assets/recipes/cinnamon_roll"
  // },
  // {
  //   id: "sourdough_bread",
  //   mode: "50:10",
  //   icon: "🍞",
  //   iconImg: "assets/recipes/sourdough_bread/icon.png",
  //   name: { en: "Sourdough Bread", tr: "Ekşi Maya Ekmeği" },
  //   basePath: "assets/recipes/sourdough_bread"
  // }
];

const DEFAULT_SPOTIFY_EMBED =
  "https://open.spotify.com/embed/playlist/37i9dQZF1DWWQRwui0ExPn?utm_source=generator&theme=0";

// Sabah 06:00 sınırına göre "Fırın Günü" anahtarı üretir (00:00 - 05:59 arası düne aittir)
function getBakeryDayKey(dateObj = new Date()) {
  const shifted = new Date(dateObj.getTime() - 6 * 60 * 60 * 1000);
  const y = shifted.getFullYear();
  const m = String(shifted.getMonth() + 1).padStart(2, "0");
  const d = String(shifted.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getYesterdayBakeryDayKey() {
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  return getBakeryDayKey(yesterday);
}

function checkAndResetIfNewDay() {
  const todayKey = getBakeryDayKey();
  const savedDate = localStorage.getItem("pomobake_last_date");
  const lastBakeDay = localStorage.getItem("pomobake_last_bake_day");

  // Eğer son pişirme günü ne bugün ne de dün ise seri (streak) bozulmuştur -> 0 yap
  if (lastBakeDay && lastBakeDay !== todayKey && lastBakeDay !== getYesterdayBakeryDayKey()) {
    localStorage.setItem("pomobake_streak", "0");
  }

  // Yeni fırın gününe (sabah 06:00'dan sonra) geçildiyse SADECE günlük envanteri sıfırla
  if (savedDate !== todayKey) {
    localStorage.setItem("pomobake_last_date", todayKey);
    localStorage.setItem("pomobake_inventory", JSON.stringify({}));
    return true;
  }
  return false;
}

checkAndResetIfNewDay();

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
  isStatsTicketOpen: localStorage.getItem("pomobake_stats_open") === "true",
  isDailyTicketOpen: localStorage.getItem("pomobake_daily_open") === "true",
  inventory: loadInventory(),
  totalFocusMinutes: Number(localStorage.getItem("pomobake_focus_minutes")) || 0,
  streakDays: Number(localStorage.getItem("pomobake_streak")) || 0,
  lastBakeDay: localStorage.getItem("pomobake_last_bake_day") || "",
  spotifyEmbedUrl: localStorage.getItem("pomobake_spotify_url") || DEFAULT_SPOTIFY_EMBED
};

// DOM Elemanları
const timerDisplay = document.getElementById("timer-display");
const startBtn = document.getElementById("start-btn");
const resetBtn = document.getElementById("reset-btn");
const pipBtn = document.getElementById("pip-btn");
let pipWindow = null;
const langToggleBtn = document.getElementById("lang-toggle-btn");
const modeBtns = document.querySelectorAll(".mode-btn");
const recipeDrawer = document.getElementById("recipe-drawer");
const ovenStage = document.getElementById("oven-stage");
const stageImage = document.getElementById("stage-image");
const fallbackKitchen = document.getElementById("fallback-kitchen");
const activeRecipeBadge = document.getElementById("active-recipe-badge");
const stageItemPreview = document.getElementById("stage-item-preview");
const stageStatusText = document.getElementById("stage-status-text");

// Çift Fiş (Sol: İstatistik & Rütbe / Sağ: Günlük Pişenler) DOM Elemanları
const statsTicketDrawer = document.getElementById("stats-ticket-drawer");
const statsTicketTab = document.getElementById("stats-ticket-tab");
const statsTicketHeading = document.getElementById("stats-ticket-heading");
const ticketTotalLabel = document.getElementById("ticket-total-label");
const ticketStreakLabel = document.getElementById("ticket-streak-label");
const ticketRankLabel = document.getElementById("ticket-rank-label");
const totalFocusStat = document.getElementById("total-focus-stat");
const streakDaysStat = document.getElementById("streak-days-stat");
const bakerRankStat = document.getElementById("baker-rank-stat");
const nextRankHint = document.getElementById("next-rank-hint");
const tabStreakBadge = document.getElementById("tab-streak-badge");

const dailyTicketDrawer = document.getElementById("daily-ticket-drawer");
const dailyTicketTab = document.getElementById("daily-ticket-tab");
const inventoryCountPill = document.getElementById("inventory-count-pill");
const inventoryPopoverTitle = document.getElementById("inventory-popover-title");
const bakedItemsList = document.getElementById("baked-items-list");
const ticketResetNote = document.getElementById("ticket-reset-note");

// Onay Modalı DOM Elemanları
const confirmModal = document.getElementById("confirm-modal");
const confirmTitleEl = document.getElementById("confirm-title");
const confirmDescEl = document.getElementById("confirm-desc");
const confirmCancelBtn = document.getElementById("confirm-cancel-btn");
const confirmOkBtn = document.getElementById("confirm-ok-btn");
let pendingConfirmAction = null;

// Spotify DOM Elemanları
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

function isBakeInProgress() {
  const fullSeconds = MODES[state.mode][state.phase];
  return state.isRunning || state.remainingSeconds < fullSeconds;
}

function requestBakeSwitchConfirm(onConfirm) {
  if (!isBakeInProgress()) {
    onConfirm();
    return;
  }
  pendingConfirmAction = onConfirm;
  confirmTitleEl.textContent = t("confirm_title");
  confirmDescEl.textContent = t("confirm_desc");
  confirmCancelBtn.textContent = t("confirm_cancel");
  confirmOkBtn.textContent = t("confirm_ok");
  confirmModal.classList.remove("hidden");
}

function closeConfirmModal() {
  confirmModal.classList.add("hidden");
  pendingConfirmAction = null;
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
// ÇİFT FİŞ SİSTEMİ, RÜTBELER & SABAH 06:00 DÖNGÜSÜ
// =========================================

function getBakerRankInfo(streakDays) {
  if (streakDays >= 14) {
    return { rankKey: "rank_grand", hintKey: "hint_max", remaining: 0, nextRankKey: null };
  }
  if (streakDays >= 7) {
    return { rankKey: "rank_head", hintKey: "hint_next", remaining: 14 - streakDays, nextRankKey: "rank_grand" };
  }
  if (streakDays >= 3) {
    return { rankKey: "rank_pastry", hintKey: "hint_next", remaining: 7 - streakDays, nextRankKey: "rank_head" };
  }
  if (streakDays >= 1) {
    return { rankKey: "rank_apprentice", hintKey: "hint_next", remaining: 3 - streakDays, nextRankKey: "rank_pastry" };
  }
  return { rankKey: "rank_cold", hintKey: "hint_cold", remaining: 1, nextRankKey: "rank_apprentice" };
}

function syncTicketDrawerStates() {
  statsTicketDrawer.classList.toggle("is-open", state.isStatsTicketOpen);
  dailyTicketDrawer.classList.toggle("is-open", state.isDailyTicketOpen);
}

function toggleStatsTicket(forceState) {
  const next = typeof forceState === "boolean" ? forceState : !state.isStatsTicketOpen;
  state.isStatsTicketOpen = next;
  localStorage.setItem("pomobake_stats_open", String(next));
  statsTicketDrawer.classList.toggle("is-open", next);
}

function toggleDailyTicket(forceState) {
  const next = typeof forceState === "boolean" ? forceState : !state.isDailyTicketOpen;
  state.isDailyTicketOpen = next;
  localStorage.setItem("pomobake_daily_open", String(next));
  dailyTicketDrawer.classList.toggle("is-open", next);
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

function renderTickets() {
  // 1. Sol Fiş: Kalıcı Toplam Süre, Streak & Rütbe
  totalFocusStat.textContent = formatFocusDuration(state.totalFocusMinutes);

  const dayText = state.streakDays === 1
    ? t("day_unit")
    : t("days_unit", { n: state.streakDays });
  streakDaysStat.textContent = `🔥 ${dayText}`;
  tabStreakBadge.textContent = `🔥${state.streakDays}`;

  const rankInfo = getBakerRankInfo(state.streakDays);
  bakerRankStat.textContent = t(rankInfo.rankKey);

  if (rankInfo.hintKey === "hint_next") {
    nextRankHint.textContent = t("hint_next", {
      n: rankInfo.remaining,
      rank: t(rankInfo.nextRankKey)
    });
  } else {
    nextRankHint.textContent = t(rankInfo.hintKey);
  }

  // 2. Sağ Fiş: Günlük Pişen Ürünler (Papa's Pizza Şeritleri)
  bakedItemsList.innerHTML = "";
  const entries = Object.entries(state.inventory).filter(([, count]) => count > 0);
  const totalBaked = entries.reduce((sum, [, count]) => sum + count, 0);
  inventoryCountPill.textContent = String(totalBaked);

  if (entries.length === 0) {
    const row = document.createElement("div");
    row.className = "ticket-stripe";
    row.innerHTML = `<span class="inventory-empty">${t("inventory_empty")}</span>`;
    bakedItemsList.appendChild(row);
    return;
  }

  entries.forEach(([recipeId, count]) => {
    const recipe = RECIPES.find(r => r.id === recipeId);
    if (!recipe) return;

    const name = recipe.name[state.lang] || recipe.name.en;
    const row = document.createElement("div");
    row.className = "ticket-stripe";
    row.innerHTML = `
      <span>${recipe.icon} ${name}</span>
      <span>x${count}</span>
    `;
    bakedItemsList.appendChild(row);
  });
}

function recordCompletedBake() {
  checkAndResetIfNewDay();
  state.inventory = loadInventory();

  const recipe = getSelectedRecipe() || RECIPES.find(r => r.mode === state.mode) || RECIPES[0];
  const earnedMinutes = Math.round(MODES[state.mode].work / 60);
  const todayKey = getBakeryDayKey();
  const yesterdayKey = getYesterdayBakeryDayKey();

  // Günlük ürün & kalıcı toplam süre güncellemesi
  state.inventory[recipe.id] = (state.inventory[recipe.id] || 0) + 1;
  state.totalFocusMinutes += earnedMinutes;

  // Streak güncellemesi (günde ilk pişirmede +1 artar)
  if (state.lastBakeDay !== todayKey) {
    if (state.lastBakeDay === yesterdayKey) {
      state.streakDays += 1;
    } else {
      state.streakDays = 1;
    }
    state.lastBakeDay = todayKey;
    localStorage.setItem("pomobake_streak", String(state.streakDays));
    localStorage.setItem("pomobake_last_bake_day", todayKey);
  }

  localStorage.setItem("pomobake_inventory", JSON.stringify(state.inventory));
  localStorage.setItem("pomobake_focus_minutes", String(state.totalFocusMinutes));

  renderTickets();
}

function scheduleMorningResetCheck() {
  // Her dakika sabah 06:00 sınırını kontrol eder
  setInterval(() => {
    if (checkAndResetIfNewDay()) {
      state.inventory = {};
      state.streakDays = Number(localStorage.getItem("pomobake_streak")) || 0;
      renderTickets();
    }
  }, 60 * 1000);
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

  // 2. Tarif seçiliyse rozeti göster
  activeRecipeBadge.classList.remove("hidden");
  const stage = calculateStage();
  state.currentStage = stage;

  const recipeName = recipe.name[state.lang] || recipe.name.en;
  activeRecipeBadge.textContent = `${recipe.icon} ${recipeName}`;
  stageItemPreview.textContent = recipe.icon;
  stageStatusText.textContent = t(state.statusKey, { stage });

  // Mola aşamasındaysak tarifadı_break.png göster, yoksa empty_oven.png'ye düş
  const imgPath = state.phase === "break"
    ? `assets/recipes/${recipe.id}/${recipe.id}_break.png`
    : `assets/recipes/${recipe.id}/stage_${stage}.png`;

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

function applyRecipeSelection(recipe) {
  if (typeof playRecipeSelectSound === "function") playRecipeSelectSound();

  state.selectedRecipeId = recipe.id;
  localStorage.setItem("pomobake_recipe", recipe.id);

  if (state.mode !== recipe.mode) {
    state.mode = recipe.mode;
    modeBtns.forEach(btn => {
      btn.classList.toggle("active", btn.dataset.mode === recipe.mode);
    });
  }
  resetTimer(true);
  closeRecipeDrawer();
}

function selectRecipe(recipe) {
  if (recipe.id === state.selectedRecipeId && !isBakeInProgress()) {
    closeRecipeDrawer();
    return;
  }
  closeRecipeDrawer();
  requestBakeSwitchConfirm(() => applyRecipeSelection(recipe));
}

function applyLanguage() {
  document.documentElement.lang = state.lang;
  langToggleBtn.textContent = state.lang.toUpperCase();

  startBtn.textContent = state.isRunning ? t("pause") : t("start");
  resetBtn.textContent = t("reset");

  statsTicketHeading.textContent = t("stats_heading");
  ticketTotalLabel.textContent = t("total_time_label");
  ticketStreakLabel.textContent = t("streak_label");
  ticketRankLabel.textContent = t("rank_label");
  inventoryPopoverTitle.textContent = t("inventory_title");
  ticketResetNote.innerHTML = t("reset_note").replace("\n", "<br/>");

  const spotifyTitleEl = spotifyPopover.querySelector("[data-i18n='spotify_title']");
  if (spotifyTitleEl) spotifyTitleEl.textContent = t("spotify_title");
  spotifyUrlInput.placeholder = t("spotify_placeholder");
  spotifyLoadBtn.textContent = t("load");

  updateStageVisuals();
  renderTickets();
}

function updateTimerDisplay() {
  const mins = Math.floor(state.remainingSeconds / 60);
  const secs = state.remainingSeconds % 60;
  const formatted = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  timerDisplay.textContent = formatted;
  document.title = `${formatted} • PomoBake`;
  syncPipWindow();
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

  if (state.phase === "work") {
    if (typeof playBreakTinkSound === "function") playBreakTinkSound();
    recordCompletedBake();
    state.phase = "break";
    state.remainingSeconds = MODES[state.mode].break;
    setOvenVisualState(false, "break_time");
    updateTimerDisplay();
    startCountdownLoop();
  } else {
    if (typeof playOvenDing === "function") playOvenDing();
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
    requestBakeSwitchConfirm(() => {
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
      openRecipeDrawer(targetMode);
    });
    return;
  }
  openRecipeDrawer(targetMode);
}

// =========================================
// POP-OUT TIMER (DOCUMENT PICTURE-IN-PICTURE)
// =========================================

function getPipStyles() {
  return `
    * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; }
    html, body {
      width: 100%;
      height: 100%;
      background: #1c1714;
      color: #f4ece4;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif;
      overflow: hidden;
    }
    .pip-card {
      width: 100%;
      height: 100%;
      background: #1c1714;
      border-top: 2px solid #332924;
      padding: 10px 14px 14px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      box-shadow: inset 0 0 22px rgba(217, 130, 59, 0.08);
      transition: border-color 0.3s ease, box-shadow 0.3s ease;
    }
    .pip-card.is-baking {
      border-top-color: #d9823b;
      box-shadow: inset 0 0 26px rgba(217, 130, 59, 0.22);
    }
    .pip-top {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 0.72rem;
      color: #9c8c80;
      font-weight: 600;
    }
    .pip-recipe {
      color: #f5dec4;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 140px;
    }
    .pip-main-row {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      margin-top: 2px;
    }
    .pip-time {
      font-size: clamp(1.7rem, 12vw, 2.2rem);
      font-weight: 800;
      letter-spacing: 0.02em;
      font-variant-numeric: tabular-nums;
      line-height: 1;
      color: #f4ece4;
    }
    .pip-icon-btn {
      width: 30px;
      height: 30px;
      border-radius: 8px;
      background: linear-gradient(180deg, #e08b44 0%, #c46d27 100%);
      color: #16110e;
      border: 1px solid #eba163;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.85rem;
      font-weight: 800;
      cursor: pointer;
      flex-shrink: 0;
      box-shadow: 0 2px 0 #7a3f11;
      transition: transform 0.08s ease;
    }
    .pip-icon-btn:active {
      transform: translateY(1px);
      box-shadow: 0 1px 0 #7a3f11;
    }
  `;
}

function syncPipWindow() {
  if (!pipWindow || pipWindow.closed) return;

  const doc = pipWindow.document;
  const timeEl = doc.getElementById("pip-time");
  const recipeEl = doc.getElementById("pip-recipe");
  const stageEl = doc.getElementById("pip-stage");
  const toggleBtnEl = doc.getElementById("pip-toggle-btn");
  const cardEl = doc.getElementById("pip-card");

  if (!timeEl) return;

  const recipe = typeof getSelectedRecipe === "function" ? getSelectedRecipe() : null;
  const label = state.phase === "break"
    ? (state.lang === "tr" ? "MOLA" : "BREAK")
    : (recipe ? `${recipe.icon} ${recipe.name[state.lang] || recipe.name.en}` : "PomoBake");

  timeEl.textContent = timerDisplay.textContent;
  recipeEl.textContent = label;
  stageEl.textContent = state.phase === "break" ? "☕" : `Stage ${state.currentStage}/4`;
  toggleBtnEl.textContent = state.isRunning ? "⏸" : "▶";
  toggleBtnEl.title = state.isRunning ? (state.lang === "tr" ? "Duraklat" : "Pause") : (state.lang === "tr" ? "Başlat" : "Start");
  cardEl.classList.toggle("is-baking", state.isRunning && state.phase === "work");
}

async function togglePipTimer() {
  if (pipWindow && !pipWindow.closed) {
    pipWindow.close();
    pipWindow = null;
    pipBtn.classList.remove("is-active");
    return;
  }

  const DEFAULT_W = 220;
  const DEFAULT_H = 96;
  const MIN_W = 195;
  const MAX_W = 290;
  const MIN_H = 88;
  const MAX_H = 125;

  if ("documentPictureInPicture" in window) {
    try {
      pipWindow = await window.documentPictureInPicture.requestWindow({
        width: DEFAULT_W,
        height: DEFAULT_H,
        preferInitialWindowPlacement: true
      });

      pipWindow.addEventListener("resize", () => {
        if (!pipWindow || pipWindow.closed) return;
        try {
          const clampedW = Math.min(MAX_W, Math.max(MIN_W, pipWindow.outerWidth));
          const clampedH = Math.min(MAX_H, Math.max(MIN_H, pipWindow.outerHeight));
          if (pipWindow.outerWidth !== clampedW || pipWindow.outerHeight !== clampedH) {
            pipWindow.resizeTo(clampedW, clampedH);
          }
        } catch (_) {}
      });
    } catch (err) {
      console.warn("PiP açılamadı:", err);
      return;
    }
  } else {
    pipWindow = window.open("", "PomoBakeMini", `width=${DEFAULT_W},height=${DEFAULT_H},resizable=no`);
    if (!pipWindow) return;
  }

  const doc = pipWindow.document;
  doc.title = "PomoBake Mini";

  const styleEl = doc.createElement("style");
  styleEl.textContent = getPipStyles();
  doc.head.appendChild(styleEl);

  const recipe = typeof getSelectedRecipe === "function" ? getSelectedRecipe() : null;
  const label = state.phase === "break"
    ? (state.lang === "tr" ? "MOLA" : "BREAK")
    : (recipe ? `${recipe.icon} ${recipe.name[state.lang] || recipe.name.en}` : "PomoBake");
  const iconChar = state.isRunning ? "⏸" : "▶";

  doc.body.innerHTML = `
    <div class="pip-card ${state.isRunning && state.phase === "work" ? "is-baking" : ""}" id="pip-card">
      <div class="pip-top">
        <span class="pip-recipe" id="pip-recipe">${label}</span>
        <span class="pip-stage" id="pip-stage">${state.phase === "break" ? "☕" : `Stage ${state.currentStage}/4`}</span>
      </div>
      <div class="pip-main-row">
        <div class="pip-time" id="pip-time">${timerDisplay.textContent}</div>
        <button id="pip-toggle-btn" class="pip-icon-btn" title="Start / Pause">${iconChar}</button>
      </div>
    </div>
  `;

  doc.getElementById("pip-toggle-btn").addEventListener("click", () => {
    toggleTimer();
    syncPipWindow();
  });

  pipBtn.classList.add("is-active");

  pipWindow.addEventListener("pagehide", () => {
    pipWindow = null;
    pipBtn.classList.remove("is-active");
  });
}


// =========================================
// EVENT LISTENER'LAR
// =========================================

startBtn.addEventListener("click", toggleTimer);
resetBtn.addEventListener("click", () => resetTimer(false));

pipBtn.addEventListener("click", () => {
  if (typeof playButtonClick === "function") playButtonClick();
  togglePipTimer();
});

confirmCancelBtn.addEventListener("click", () => {
  if (typeof playClickSound === "function") playClickSound();
  closeConfirmModal();
});

confirmOkBtn.addEventListener("click", () => {
  const action = pendingConfirmAction;
  closeConfirmModal();
  if (typeof action === "function") action();
});

confirmModal.addEventListener("click", (e) => {
  if (e.target === confirmModal) closeConfirmModal();
});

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
    openRecipeDrawer(targetMode);
  });
  btn.addEventListener("mouseleave", scheduleDrawerClose);
  btn.addEventListener("click", (e) => handleModeButtonClick(e, targetMode));
});

recipeDrawer.addEventListener("mouseenter", cancelDrawerClose);
recipeDrawer.addEventListener("mouseleave", scheduleDrawerClose);

// Sol Fiş Kulakçığı (Total Time & Streak Rütbesi)
statsTicketTab.addEventListener("click", (e) => {
  e.stopPropagation();
  if (typeof playTicketPaperSound === "function") playTicketPaperSound();
  closeRecipeDrawer();
  toggleStatsTicket();
});

statsTicketDrawer.addEventListener("click", (e) => e.stopPropagation());

// Sağ Fiş Kulakçığı (Günlük Pişenler)
dailyTicketTab.addEventListener("click", (e) => {
  e.stopPropagation();
  if (typeof playTicketPaperSound === "function") playTicketPaperSound();
  closeRecipeDrawer();
  toggleDailyTicket();
});

dailyTicketDrawer.addEventListener("click", (e) => e.stopPropagation());

// Spotify Aç/Kapat
spotifyToggleBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  if (typeof playSpotifySound === "function") playSpotifySound();
  closeRecipeDrawer();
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

// Dışarı tıklayınca açık tarif çekmecesi veya Spotify'ı kapat (Fişler kullanıcı kapatana kadar açık kalır!)
document.addEventListener("click", () => {
  if (state.isDrawerOpen) closeRecipeDrawer();
  if (state.isSpotifyOpen) toggleSpotifyPopover(false);
});

// Klavye Kısayolları
document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

  if (e.key === "Escape" && !confirmModal.classList.contains("hidden")) {
    closeConfirmModal();
    return;
  }

  if (e.code === "Space") {
    e.preventDefault();
    toggleTimer();
  } else if (e.key.toLowerCase() === "r") {
    resetTimer();
  } else if (e.key === "Escape") {
    if (state.isDrawerOpen) closeRecipeDrawer();
    if (state.isSpotifyOpen) toggleSpotifyPopover(false);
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

  syncTicketDrawerStates();
  applyLanguage();
  updateTimerDisplay();
  scheduleMorningResetCheck();
})();

