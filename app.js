// app.js - PomoBake Slice 2: Recipe Drawer, 6-Stage Baking Engine & i18n

const TRANSLATIONS = {
  en: {
    start: "START",
    pause: "PAUSE",
    reset: "RESET",
    oven_ready: "Oven Ready • Stage 1/6",
    baking_stage: "Baking • Stage {stage}/6",
    paused_state: "Oven Paused • Stage {stage}/6",
    break_time: "Cooling Down • Take a Break",
    baked_done: "Freshly Baked! • Stage 6/6"
  },
  tr: {
    start: "BAŞLAT",
    pause: "DURAKLAT",
    reset: "SIFIRLA",
    oven_ready: "Fırın Hazır • Aşama 1/6",
    baking_stage: "Pişiriliyor • Aşama {stage}/6",
    paused_state: "Duraklatıldı • Aşama {stage}/6",
    break_time: "Soğuma Süreci • Mola Zamanı",
    baked_done: "Taze Pişti! • Aşama 6/6"
  }
};

const MODES = {
  "25:5": { work: 25 * 60, break: 5 * 60 },
  "50:10": { work: 50 * 60, break: 10 * 60 }
};

// Tarif Listesi (İleride yeni tarif eklemek için buraya obje eklemen yeterli)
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
    icon: "🍞",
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

// Uygulama Durumu (State)
const state = {
  lang: localStorage.getItem("pomobake_lang") || "en",
  mode: "25:5",
  selectedRecipeId: localStorage.getItem("pomobake_recipe") || "cookie",
  phase: "work", // "work" | "break"
  remainingSeconds: MODES["25:5"].work,
  isRunning: false,
  intervalId: null,
  currentStage: 1,
  statusKey: "oven_ready",
  isDrawerOpen: false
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

// Çeviri Yardımcısı
function t(key, vars = {}) {
  let str = TRANSLATIONS[state.lang]?.[key] || TRANSLATIONS.en[key] || key;
  Object.keys(vars).forEach(k => {
    str = str.replace(`{${k}}`, vars[k]);
  });
  return str;
}

// Aktif Tarifi Bul
function getSelectedRecipe() {
  return RECIPES.find(r => r.id === state.selectedRecipeId) || RECIPES[0];
}

// İlerlemeye Göre 1–6 Arası Pişirme Aşamasını Hesapla
function calculateStage() {
  if (state.phase === "break") return 6;
  const totalWork = MODES[state.mode].work;
  const elapsed = totalWork - state.remainingSeconds;
  if (elapsed <= 0) return 1;
  if (state.remainingSeconds <= 0) return 6;

  // Süreyi 5 aktif pişirme dilimine böl (Stage 1 -> Stage 5, bitişte Stage 6)
  const progress = elapsed / totalWork; // 0.0 -> 1.0
  const stage = Math.min(5, Math.floor(progress * 5) + 1);
  return stage;
}

// Gerçek PNG Varsa Göster, Yoksa CSS Fallback Fırını Göster
function updateStageVisuals() {
  const recipe = getSelectedRecipe();
  const stage = calculateStage();
  state.currentStage = stage;

  // Fırın içi rozet ve ikon güncellemesi
  const recipeName = recipe.name[state.lang] || recipe.name.en;
  activeRecipeBadge.textContent = `${recipe.icon} ${recipeName}`;
  stageItemPreview.textContent = recipe.icon;
  stageStatusText.textContent = t(state.statusKey, { stage });

  // Gerçek PNG kontrolü: assets/recipes/<id>/stage_<1..6>.png
  const imgPath = `assets/recipes/${recipe.id}/stage_${stage}.png`;
  const tester = new Image();
  tester.onload = () => {
    stageImage.src = imgPath;
    stageImage.classList.remove("hidden");
    fallbackKitchen.classList.add("hidden");
  };
  tester.onerror = () => {
    stageImage.classList.add("hidden");
    fallbackKitchen.classList.remove("hidden");
  };
  tester.src = imgPath;
}

// Tarif Çekmecesini Oluştur ve Aç/Kapat
// Tarif Çekmecesini Oluştur ve Aç/Kapat (Sadece İkonlar)
function renderRecipeDrawer(targetMode) {
  const filtered = RECIPES.filter(r => r.mode === targetMode);
  recipeDrawer.innerHTML = "";

  filtered.forEach(recipe => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "recipe-option" + (recipe.id === state.selectedRecipeId ? " selected" : "");

    const name = recipe.name[state.lang] || recipe.name.en;
    btn.title = name; // Fare üzerine gelince tarif adını gösterir
    btn.setAttribute("aria-label", name);
    btn.innerHTML = `<span class="recipe-option-icon">${recipe.icon}</span>`;

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      selectRecipe(recipe);
    });

    recipeDrawer.appendChild(btn);
  });
}

function openRecipeDrawer(targetMode) {
  renderRecipeDrawer(targetMode);
  recipeDrawer.classList.remove("hidden");
  state.isDrawerOpen = true;

  // Tıklanan mod butonunun (25:5 veya 50:10) tam merkezini bul ve kutuyu ortala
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
  recipeDrawer.classList.add("hidden");
  state.isDrawerOpen = false;
}

// Tarif Seçildiğinde Uygula
function selectRecipe(recipe) {
  if (typeof playClickSound === "function") playClickSound();

  state.selectedRecipeId = recipe.id;
  localStorage.setItem("pomobake_recipe", recipe.id);

  // Eğer seçilen tarif farklı bir moda aitse o moda geç
  if (state.mode !== recipe.mode) {
    state.mode = recipe.mode;
    modeBtns.forEach(btn => {
      btn.classList.toggle("active", btn.dataset.mode === recipe.mode);
    });
    resetTimer();
  } else {
    updateStageVisuals();
  }

  closeRecipeDrawer();
}

// Dili Arayüze Uygula
function applyLanguage() {
  document.documentElement.lang = state.lang;
  langToggleBtn.textContent = state.lang.toUpperCase();

  startBtn.textContent = state.isRunning ? t("pause") : t("start");
  resetBtn.textContent = t("reset");
  updateStageVisuals();
}

// Saniyeyi MM:SS Formatına Çevir ve Göster
function updateTimerDisplay() {
  const mins = Math.floor(state.remainingSeconds / 60);
  const secs = state.remainingSeconds % 60;
  const formatted = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  timerDisplay.textContent = formatted;
  document.title = `${formatted} • PomoBake`;
}

// Fırın Durumunu Güncelle
function setOvenVisualState(isBaking, statusKey) {
  state.statusKey = statusKey;
  if (isBaking) {
    ovenStage.classList.add("is-baking");
  } else {
    ovenStage.classList.remove("is-baking");
  }
  updateStageVisuals();
}

// Sayacı Başlat / Duraklat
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
    state.isRunning = true;
    startBtn.textContent = t("pause");
    const statusKey = state.phase === "work" ? "baking_stage" : "break_time";
    setOvenVisualState(state.phase === "work", statusKey);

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
}

// Süre Dolduğunda Faz Geçişi
function handlePhaseComplete() {
  clearInterval(state.intervalId);
  state.isRunning = false;
  startBtn.textContent = t("start");

  if (typeof playOvenDing === "function") playOvenDing();

  if (state.phase === "work") {
    state.phase = "break";
    state.remainingSeconds = MODES[state.mode].break;
    setOvenVisualState(false, "baked_done");
  } else {
    state.phase = "work";
    state.remainingSeconds = MODES[state.mode].work;
    setOvenVisualState(false, "oven_ready");
  }

  updateTimerDisplay();
}

// Sayacı Sıfırla
function resetTimer() {
  if (typeof playClickSound === "function") playClickSound();

  clearInterval(state.intervalId);
  state.isRunning = false;
  state.phase = "work";
  state.remainingSeconds = MODES[state.mode].work;

  startBtn.textContent = t("start");
  setOvenVisualState(false, "oven_ready");
  updateTimerDisplay();
}

// Mod Butonuna Tıklama (Hem modu seçer hem üstte tarif penceresini açar)
function handleModeButtonClick(e, targetMode) {
  e.stopPropagation();
  if (typeof playClickSound === "function") playClickSound();

  const isSameMode = state.mode === targetMode;

  if (!isSameMode) {
    state.mode = targetMode;
    modeBtns.forEach(btn => {
      btn.classList.toggle("active", btn.dataset.mode === targetMode);
    });

    // O moda ait ilk tarifi varsayılan olarak seç
    const defaultRecipe = RECIPES.find(r => r.mode === targetMode);
    if (defaultRecipe) {
      state.selectedRecipeId = defaultRecipe.id;
      localStorage.setItem("pomobake_recipe", defaultRecipe.id);
    }

    resetTimer();
    openRecipeDrawer(targetMode);
  } else {
    // Aynı moda tekrar tıklandıysa çekmeceyi aç/kapat
    if (state.isDrawerOpen) {
      closeRecipeDrawer();
    } else {
      openRecipeDrawer(targetMode);
    }
  }
}

// Event Listener'lar
startBtn.addEventListener("click", toggleTimer);
resetBtn.addEventListener("click", resetTimer);

langToggleBtn.addEventListener("click", () => {
  state.lang = state.lang === "en" ? "tr" : "en";
  localStorage.setItem("pomobake_lang", state.lang);
  if (state.isDrawerOpen) renderRecipeDrawer(state.mode);
  applyLanguage();
});

modeBtns.forEach(btn => {
  btn.addEventListener("click", (e) => handleModeButtonClick(e, btn.dataset.mode));
});

// Sayfada boş bir yere tıklanınca tarif çekmecesini kapat
document.addEventListener("click", () => {
  if (state.isDrawerOpen) closeRecipeDrawer();
});

// Klavye Kısayolları (Space: Başlat/Duraklat, R: Sıfırla, Esc: Çekmeceyi Kapat)
document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

  if (e.code === "Space") {
    e.preventDefault();
    toggleTimer();
  } else if (e.key.toLowerCase() === "r") {
    resetTimer();
  } else if (e.key === "Escape" && state.isDrawerOpen) {
    closeRecipeDrawer();
  }
});

// İlk Yükleme (Kaydedilmiş tarife göre başlangıç modunu eşitle)
(function init() {
  const initialRecipe = getSelectedRecipe();
  state.mode = initialRecipe.mode;
  state.remainingSeconds = MODES[state.mode].work;
  modeBtns.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.mode === state.mode);
  });
  applyLanguage();
  updateTimerDisplay();
})();