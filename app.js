if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js"));
}

const whispers = [
  "I’m glad you’re here.",
  "You don’t have to do anything right now.",
  "We can just sit for a little while.",
  "I saved a quiet spot for you.",
  "Rest your eyes for a second if you want."
];

const kindLetters = [
  "You don’t have to figure out tomorrow tonight. The chair is soft, the room is warm, and staying right here is enough.",
  "If today felt a little loud or a little empty, you’re welcome to put it down beside the door for a while.",
  "Nothing is asking you to hurry right now. Even quiet breathing counts as being here."
];

const whisperEl = document.getElementById("whisperText");
const noteBox = document.getElementById("noteBox");

// Mode switcher
document.querySelectorAll(".mode-pills .pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode-pills .pill").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    document.body.classList.remove("mode-lamp", "mode-rain", "mode-fire", "mode-night");
    document.body.classList.add(`mode-${btn.dataset.mode}`);
  });
});

// Bottom navigation
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`view-${btn.dataset.view}`).classList.add("active");
    if (btn.dataset.view === "memory") renderMemories();
  });
});

// Tap companion for a quiet line
document.getElementById("companion").addEventListener("click", () => {
  whisperEl.textContent = whispers[Math.floor(Math.random() * whispers.length)];
});

// "I'm feeling lonely" button
document.getElementById("lonelyBtn").addEventListener("click", () => {
  document.body.classList.toggle("warm-closer");
  const isCloser = document.body.classList.contains("warm-closer");
  whisperEl.textContent = isCloser
    ? "I moved a little closer. You don’t have to hold the quiet alone."
    : "I’m still right here whenever you need me.";
});

// Tiny slow plant
let plantStage = Number(localStorage.getItem("softNestPlant") || 0);
const plantEmojis = ["🌱", "🌿", "🪴", "🌼"];
function updatePlant() {
  document.getElementById("plantEmoji").textContent = plantEmojis[Math.min(plantStage, plantEmojis.length - 1)];
}
updatePlant();

document.getElementById("waterPlantBtn").addEventListener("click", () => {
  plantStage = Math.min(plantStage + 1, plantEmojis.length - 1);
  localStorage.setItem("softNestPlant", String(plantStage));
  updatePlant();
  noteBox.textContent = "You misted the leaves. It takes its time, just like everything here.";
  noteBox.classList.remove("hidden");
});

// Kind letter
document.getElementById("kindLetterBtn").addEventListener("click", () => {
  noteBox.textContent = kindLetters[Math.floor(Math.random() * kindLetters.length)];
  noteBox.classList.remove("hidden");
});

// Check-in sheet
const sheet = document.getElementById("checkinSheet");
let selectedMood = "Quiet";

document.getElementById("openCheckinBtn").addEventListener("click", () => sheet.classList.remove("hidden"));
document.getElementById("closeCheckinBtn").addEventListener("click", () => sheet.classList.add("hidden"));

document.querySelectorAll(".mood").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mood").forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    selectedMood = btn.dataset.mood;
  });
});

document.getElementById("saveCheckinBtn").addEventListener("click", () => {
  const note = document.getElementById("checkinNote").value.trim();
  const entries = JSON.parse(localStorage.getItem("softNestNotes") || "[]");
  entries.unshift({
    mood: selectedMood,
    note,
    date: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" })
  });
  localStorage.setItem("softNestNotes", JSON.stringify(entries.slice(0, 30)));
  document.getElementById("checkinNote").value = "";
  sheet.classList.add("hidden");
  whisperEl.textContent = "Thank you for leaving that here with me.";
});

function renderMemories() {
  const list = document.getElementById("memoryList");
  const entries = JSON.parse(localStorage.getItem("softNestNotes") || "[]");
  if (!entries.length) {
    list.innerHTML = `<div class="memory-item">Nothing saved yet. Whenever you feel like it, you can leave a quiet note.</div>`;
    return;
  }
  list.innerHTML = entries
    .map((e) => `<div class="memory-item"><strong>${e.date} · ${e.mood}</strong><br>${e.note || "Just sitting quietly."}</div>`)
    .join("");
}

// Gentle Web Audio presence hum
let audioCtx = null;
let gainNode = null;
document.getElementById("presenceBtn").addEventListener("click", () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    gainNode = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = 110;
    gainNode.gain.value = 0.015;
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.start();
    document.getElementById("presenceSub").textContent = "Soft hum is playing";
  } else {
    audioCtx.close();
    audioCtx = null;
    document.getElementById("presenceSub").textContent = "Soft sound & dim glow";
  }
});
