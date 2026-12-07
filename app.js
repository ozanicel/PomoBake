// app.js - PomoBake Slice 1: Core Timer Engine, i18n & Tactile Oven Controls

const TRANSLATIONS = {
  en: {
    start: "START",
    pause: "PAUSE",
    reset: "RESET",
    oven_ready: "Oven Ready • Waiting to Bake",
    baking_progress: "Baking in Progress...",
    paused_state: "Oven Paused • Heat Holding",
    break_time: "Cooling Down • Take a Break",
    baked_done: "Freshly Baked! Ready for Next Batch"
  },
  tr: {
    start: "BAŞLAT",
    pause: "DURAKLAT",
    reset: "SIFIRLA",
    oven_ready: "Fırın Hazır • Başlatmayı Bekliyor",
    baking_progress: "Pişiriliyor...",
    paused_state: "Duraklatıldı • Sıcaklık Korunuyor",
    break_time: "Soğuma Süreci • Mola Zamanı",
    baked_done: "Taze Pişti! Yeni Tur İçin Hazır"
  }
};

const MODES = {
  "25:5": { work: 25 * 60, break: 5 * 60 },
  "50:10": { work: 50 * 60, break: 10 * 60 }
};

// Uygulama Durumu (State)
const state = {
  lang: localStorage.getItem("pomobake_lang") || "en",
  mode: "25:5",
  phase: "work", // "work" | "break"
  remainingSeconds: MODES["25:5"].work,
  isRunning: false,
  intervalId: null,
  statusKey: "oven_ready"
};

// DOM Elemanları
const timerDisplay = document.getElementById("timer-display");
const startBtn = document.getElementById("start-btn");
const resetBtn = document.getElementById("reset-btn");
const langToggleBtn = document.getElementById("lang-toggle-btn");
const modeBtns = document.querySelectorAll(".mode-btn");
const ovenStage = document.getElementById("oven-stage");
const stageStatusText = document.getElementById("stage-status-text");

// Metin Çevirisi Yardımcısı
function t(key) {
  return TRANSLATIONS[state.lang]?.[key] || TRANSLATIONS.en[key] || key;
}

// Dili Arayüze Uygula
function applyLanguage() {
  document.documentElement.lang = state.lang;
  langToggleBtn.textContent = state.lang.toUpperCase();

  startBtn.textContent = state.isRunning ? t("pause") : t("start");
  resetBtn.textContent = t("reset");
  stageStatusText.textContent = t(state.statusKey);
}

// Saniyeyi MM:SS Formatına Çevir ve Göster
function updateTimerDisplay() {
  const mins = Math.floor(state.remainingSeconds / 60);
  const secs = state.remainingSeconds % 60;
  const formatted = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  timerDisplay.textContent = formatted;
  document.title = `${formatted} • PomoBake`;
}

// Durum Metni ve Fırın Animasyonunu Güncelle
function setOvenVisualState(isBaking, statusKey) {
  state.statusKey = statusKey;
  stageStatusText.textContent = t(statusKey);

  if (isBaking) {
    ovenStage.classList.add("is-baking");
  } else {
    ovenStage.classList.remove("is-baking");
  }
}

// Sayacı Başlat / Duraklat
function toggleTimer() {
  if (typeof playOvenDing === "function") playOvenDing();

  if (state.isRunning) {
    // Duraklat
    clearInterval(state.intervalId);
    state.isRunning = false;
    startBtn.textContent = t("start");
    setOvenVisualState(false, "paused_state");
  } else {
    // Başlat
    state.isRunning = true;
    startBtn.textContent = t("pause");
    const statusKey = state.phase === "work" ? "baking_progress" : "break_time";
    setOvenVisualState(state.phase === "work", statusKey);

    state.intervalId = setInterval(() => {
      if (state.remainingSeconds > 0) {
        state.remainingSeconds--;
        updateTimerDisplay();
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

// Mod Değiştir (25:5 / 50:10)
function selectMode(newMode) {
  if (state.mode === newMode && !state.isRunning) return;
  if (typeof playClickSound === "function") playClickSound();

  state.mode = newMode;
  modeBtns.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.mode === newMode);
  });

  resetTimer();
}

// Event Listener'lar
startBtn.addEventListener("click", toggleTimer);
resetBtn.addEventListener("click", resetTimer);

langToggleBtn.addEventListener("click", () => {
  state.lang = state.lang === "en" ? "tr" : "en";
  localStorage.setItem("pomobake_lang", state.lang);
  applyLanguage();
});

modeBtns.forEach(btn => {
  btn.addEventListener("click", () => selectMode(btn.dataset.mode));
});

// Klavye Kısayolları (Space: Başlat/Duraklat, R: Sıfırla)
document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

  if (e.code === "Space") {
    e.preventDefault();
    toggleTimer();
  } else if (e.key.toLowerCase() === "r") {
    resetTimer();
  }
});

// İlk Yükleme
applyLanguage();
updateTimerDisplay();