# 🥐 PomoBake

> **Turn your deep focus sessions into freshly baked treats.**  
> A dark-mode, cozy espresso & bakery-themed Pomodoro timer built with pure Vanilla HTML, CSS, and JavaScript.

---

## ✨ Features

### 🔥 Visual Oven & Progressive Baking Stages
* **21:9 Pixel-Art Kitchen Stage:** Watch your chosen recipe rise and bake inside a warm, responsive oven viewport across **4 progressive visual stages** (`25%` → `50%` → `75%` → `100%`).
* **Smart Focus Modes:**
  * `25:5` — **Cinnamon Roll** *(Quick, sweet focus sprint)*
  * `50:10` — **Sourdough Bread** *(Deep, slow-fermented work session)*
* **Cozy Break Phase:** Automatically transitions into a break state when your timer finishes, cooling down the oven with a custom melodic chime.

### 🧾 Papa's Pizzeria Style Order Tickets
* **Baker Log (Left Ticket):** Tracks your persistent **Total Focus Time**, daily **Streak**, and progression through **5 Baker Ranks** (`Cold Oven` → `Apprentice` → `Baker` → `Head Baker` → `Master Chef`).
* **Daily Batch (Right Ticket):** Displays everything you've baked today on retro striped order slips. Automatically resets every morning at **06:00 AM** for a fresh bakery shift.

### 🎧 Tactile Audio & Built-In Lo-Fi Player
* **Hybrid Web Audio API Engine (`sound.js`):** Synthesizes mechanical oven button clicks, hover ticks, paper rustle effects for ticket drawers, and a warm 4-note baking completion chime—with zero external audio dependencies.
* **Integrated Spotify Mini-Player:** Play curated cozy lo-fi playlists or paste any custom Spotify playlist/track URL directly inside the kitchen.

### 🌍 Bilingual & Keyboard-First
* **Instant `EN` / `TR` Toggle:** Full interface, recipe names, ranks, and ticket logs localized in English and Turkish.
* **Keyboard Shortcuts:** `Space` to Start/Pause, `R` to Reset, `Esc` to close drawers/modals.

---

## 🛠️ Tech Stack

* **Frontend:** Vanilla HTML5, CSS3 (Custom Properties, Grid/Flexbox, Pixel-Art Rendering), Vanilla ES6+ JavaScript
* **Audio:** Native Web Audio API (`AudioContext` oscillators & filtered noise buffers)
* **Persistence:** `localStorage` (saves streak, total focus minutes, daily batch, drawer states, language, and custom Spotify embed URL)

---