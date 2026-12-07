// sound.js - PomoBake Hybrid Audio Engine (Custom MP3/WAV + Web Audio Fallback)

const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

// Özel Ses Dosyaları (Dosya yoksa otomatik olarak synth sese geçer)
const CUSTOM_SOUNDS = {
  click: "assets/sounds/click.mp3",
  ding: "assets/sounds/oven-ding.mp3"
};

function initAudio() {
  if (!audioCtx) {
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

// Özel Ses Dosyasını Çalmayı Dene (Başarısız olursa fallbackFn çalışır)
function playCustomOrFallback(filePath, volume, fallbackFn) {
  const audio = new Audio(filePath);
  audio.volume = volume;

  audio.play().catch(() => {
    // Dosya henüz klasöre eklenmediyse veya tarayıcı engellediyse synth sesi çal
    fallbackFn();
  });
}

// 1. Mekanik Fırın Düğmesi Tıkırtısı
function playClickSound() {
  playCustomOrFallback(CUSTOM_SOUNDS.click, 0.6, () => {
    initAudio();
    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.045);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  });
}

// 2. Fırın Bitiş Zili
function playOvenDing() {
  playCustomOrFallback(CUSTOM_SOUNDS.ding, 0.8, () => {
    initAudio();
    const now = audioCtx.currentTime;
    const frequencies = [1046.5, 1568];

    frequencies.forEach((freq, index) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      const peakVolume = index === 0 ? 0.25 : 0.09;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peakVolume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      osc.stop(now + 1.45);
    });
  });
}