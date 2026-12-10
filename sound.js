// sound.js - PomoBake Zarif & Çok Katmanlı Ses Tasarımı

let audioCtx = null;

// Reset için özel MP3 dosyası
const resetOvenAudio = new Audio("assets/sounds/oven-ding.mp3");
resetOvenAudio.preload = "auto";
resetOvenAudio.volume = 0.7;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

// 1. 25:5 ve 50:10 Hover Sesi (Beğenilen mevcut yumuşak ahşap tıkı)
function playHoverTick() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(220, now + 0.028);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(950, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.045, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.035);
}

// 2. Genel Buton Sesi (Dil, Envanter, Mod tıklama: kaba bas yok, ince zarif çıt)
function playClickSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(760, now);
  osc.frequency.exponentialRampToValueAtTime(360, now + 0.022);

  filter.type = "bandpass";
  filter.frequency.setValueAtTime(800, now);
  filter.Q.setValueAtTime(1.4, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.055, now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.03);
}

// 3. Spotify Butonu Sesi (Sıcak kafe plak/müzik kutusu dokunuşu)
function playSpotifySound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [440, 554.37]; // A4 -> C#5 sıcak majör geçiş

  notes.forEach((freq, idx) => {
    const start = now + idx * 0.038;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, start);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1200, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.055, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 0.15);
  });
}

// 4. Tarif İkonu Üzerine Gelince (Tüy kadar hafif mikro tik)
function playRecipeHoverSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(980, now);
  osc.frequency.exponentialRampToValueAtTime(640, now + 0.015);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.028, now + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.022);
}

// 5. Tarif Seçildiğinde (Zarif, tatmin edici iki notalı onay tıkı)
function playRecipeSelectSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const steps = [
    { freq: 587.33, offset: 0, dur: 0.045 },     // D5
    { freq: 880.0, offset: 0.032, dur: 0.065 }   // A5
  ];

  steps.forEach(step => {
    const start = now + step.offset;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(step.freq, start);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1600, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.06, start + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, start + step.dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + step.dur + 0.01);
  });
}

// 6. Reset Butonu Sesi (assets/sounds/oven-ding.mp3)
function playResetSound() {
  try {
    resetOvenAudio.currentTime = 0;
    resetOvenAudio.play().catch(() => {
      // MP3 bulunamazsa yedek olarak hafif tık çal
      playClickSound();
    });
  } catch {
    playClickSound();
  }
}

// 7. Start ve Süre Bitişi Fırın Zili (Beğenilen mevcut zil)
function playOvenDing() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const freqs = [1046.5, 1567.98, 2093.0];

  freqs.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    const peak = idx === 0 ? 0.14 : idx === 1 ? 0.06 : 0.025;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.95);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 1.0);
  });
}

// 8. Mola Geçişi Sesi (Dikkat Çekici, Sıcak Melodik Fırın / Pastane Zili)
function playBreakTinkSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Yukarı doğru yükselen parlak ve neşeli "pişirme tamamlandı!" melodisi (C6 -> E6 -> G6 -> C7)
  const notes = [
    { freq: 1046.50, offset: 0.00, decay: 0.45, peak: 0.14 }, // C6
    { freq: 1318.51, offset: 0.11, decay: 0.45, peak: 0.14 }, // E6
    { freq: 1567.98, offset: 0.22, decay: 0.50, peak: 0.15 }, // G6
    { freq: 2093.00, offset: 0.34, decay: 0.85, peak: 0.17 }  // C7 (uzun çınlayan final notası)
  ];

  notes.forEach(n => {
    const start = now + n.offset;

    // Ana sıcak zil gövdesi (triangle + sine karışımı)
    const oscMain = ctx.createOscillator();
    const oscHarmonic = ctx.createOscillator();
    const gain = ctx.createGain();

    oscMain.type = "triangle";
    oscMain.frequency.setValueAtTime(n.freq, start);

    oscHarmonic.type = "sine";
    oscHarmonic.frequency.setValueAtTime(n.freq * 2, start);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.25, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(n.peak, start + 0.001);
    gain.gain.exponentialRampToValueAtTime(0.0006, start + n.decay);

    oscMain.connect(gain);
    oscHarmonic.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(ctx.destination);

    oscMain.start(start);
    oscHarmonic.start(start);
    oscMain.stop(start + n.decay + 0.03);
    oscHarmonic.stop(start + n.decay + 0.03);
  });
}

// 9. Fiş Açma/Kapama Kağıt Hışırtısı Sesi (Papa's Pizza Ticket Sound)
function playTicketPaperSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const duration = 0.085;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    const env = Math.sin((i / bufferSize) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1600, now);
  filter.frequency.exponentialRampToValueAtTime(2800, now + duration);
  filter.Q.setValueAtTime(1.1, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  noise.start(now);
  noise.stop(now + duration + 0.01);
}