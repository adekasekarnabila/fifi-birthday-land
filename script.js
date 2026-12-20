/* ===== PENGATURAN (ganti di sini) ===== */
const WA_NUMBER = "6281882870291"; // format internasional, tanpa 0 / +
const WA_TEXT = "Halo aku (Masukin nama kamu fi), aku udah selesai niih\nAku yang paling imut, gemoy, lucu, menggemaskan, cantik jelita, primadona mau claim hadiah ulang tahun! 🎂\nKesan & Pesan sama web nya: (isi bebas, gmn awoks, editannya mulus ga ato gmn)";
const NO_TEXT = "Aku belum mau maafin kamu, Adeka, karena ...";

// Setiap pertanyaan: a = kata kunci jawaban yang dianggap benar (HURUF KECIL semua)
const QUIZ = [
  { q: "Siapa bias kamu di ATEEZ, yang kira kira deka tau?", a: ["jongho", "jong ho", "jong-ho", "choi jong-ho"] },
  { q: "Warna favorit Adeka?", a: ["ungu", "purple"] },
  { q: "Makanan kesukaan Adeka?", a: ["seblak", "es krim", "mie ayam", "indomie"] },
  { q: "Kegiatan kalo lagi main dirumah Adeka?", a: ["main game", "masak", "memasak", "makan", "nonton", "dance"] },
  { q: "Siapa yang paling ganteng di dunia ini?", a: ["haidar", "ali"] },
  { q: "Siapa yang paling cantik di dunia ini?", a: ["aku", "fifi"] },
  { q: "Me timenya Adeka sama siapa?", a: ["adeka", "deka", "adek", "kamu", 'km'] }
];

const WRONG = [
  "Salah! Masa lupaa sih pekkkk 😭",
  "Hmm... kamu beneran fifii? 🤨",
  "Coba lagi, jangan nyerah! 💙",
  "COBA TANYA ADEKA DAH, KALO NYERAH"
];

// Lagu per room (kosong = tanpa musik)
const TRACKS = {
  0: "assets/lagu-opening.mp3",
  1: "assets/lagu-room1.mp3",
  2: "assets/lagu-room2.mp3",
  3: "assets/lagu-bias.mp3",
  S: "assets/lagu-sorry.mp3",
  4: "assets/lagu-closing.mp3",
  5: "assets/lagu-closing.mp3"
};
/* ===================================== */

const $ = (id) => document.getElementById(id);
const vid = $("vid");
let muted = false, currentSrc = "", qIndex = 0, wrongCount = 0;

/* ---------- Pindah room ---------- */
function go(n) {
  const k = String(n);
  vid.pause();
  document.querySelectorAll(".room").forEach((r) => r.classList.remove("active"));
  $("room" + k).classList.add("active");
  window.scrollTo(0, 0);
  playMusic(TRACKS[k] || "");
  if (k === "4") burstConfetti();
  if (k === "5") startClaim();
}
document.querySelectorAll("[data-go]").forEach((b) =>
  b.addEventListener("click", () => go(b.dataset.go))
);

/* ---------- Musik (satu pemutar yang dipakai terus, aman untuk HP) ---------- */
const bgm = new Audio();
bgm.loop = true;
let fadeTimer;

function fadeTo(target, ms, done) {
  clearInterval(fadeTimer);
  const steps = 20, step = (target - bgm.volume) / steps;
  let i = 0;
  fadeTimer = setInterval(() => {
    i++;
    bgm.volume = Math.min(1, Math.max(0, bgm.volume + step));
    if (i >= steps) { clearInterval(fadeTimer); bgm.volume = target; if (done) done(); }
  }, ms / steps);
}

function playMusic(src) {
  if (src === currentSrc) return; // lagu sama, lanjut saja
  const prev = currentSrc;
  currentSrc = src;
  const start = () => {
    if (currentSrc !== src) return;
    if (!src) { bgm.pause(); return; }
    bgm.src = src;
    bgm.volume = 0.5;
    bgm.muted = muted;
    bgm.play().catch(() => {}); // file belum ada / belum diizinkan = diam saja
  };
  if (!prev || bgm.paused) start(); else fadeTo(0, 600, start);
}

$("muteBtn").addEventListener("click", () => {
  muted = !muted;
  bgm.muted = muted;
  $("muteBtn").textContent = muted ? "🔇" : "🔊";
});

/* Musik opening + buka kunci audio di HP (dicoba di tiap sentuhan sampai berhasil) */
function unlockAudio() {
  $("muteBtn").hidden = false;
  if (!currentSrc && $("room0").classList.contains("active")) {
    playMusic(TRACKS[0]);
  } else if (currentSrc && bgm.paused) {
    bgm.play().catch(() => {});
  }
}
["click", "touchend", "pointerup", "keydown"].forEach((ev) =>
  document.addEventListener(ev, unlockAudio)
);

/* ---------- Quiz lobby ---------- */
function showQuestion() {
  $("quizQ").textContent = QUIZ[qIndex].q;
  $("quizInput").value = "";
}

function checkAnswer() {
  const val = $("quizInput").value.trim().toLowerCase();
  if (!val) return;
  if (QUIZ[qIndex].a.some((x) => val.includes(x))) {
    wrongCount = 0;
    qIndex++;
    if (qIndex >= QUIZ.length) {
      $("quizMsg").textContent = "Benar semua! Selamat datang 🎉";
      setTimeout(() => go(1), 900);
    } else {
      $("quizMsg").textContent = "Benar! Satu lagi...";
      showQuestion();
    }
  } else {
    $("quizMsg").textContent = WRONG[wrongCount % WRONG.length];
    wrongCount++;
  }
}
$("quizBtn").addEventListener("click", checkAnswer);
$("quizInput").addEventListener("keydown", (e) => { if (e.key === "Enter") checkAnswer(); });
showQuestion();

/* ---------- Room 1: video ---------- */
const unlock = () => { $("vidNext").disabled = false; $("vidHint").textContent = "Udah? Lanjut yuk."; };
const videoMissing = () => {
  $("vidHint").textContent = "Videonya belum ketemu (cek nama file di assets).";
  $("vidNext").disabled = false;
};
const inRoom1 = () => $("room1").classList.contains("active");

vid.addEventListener("play", () => playMusic(""));                              // video nyala = musik mati
vid.addEventListener("pause", () => { if (inRoom1()) playMusic(TRACKS[1]); });  // di-pause = musik lanjut
vid.addEventListener("ended", () => { unlock(); if (inRoom1()) playMusic(TRACKS[1]); });
vid.addEventListener("error", videoMissing);
setTimeout(() => { if (vid.error || vid.networkState === 3) videoMissing(); }, 1500);

/* ---------- Room Sorry: amplop ---------- */
$("noWa").href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(NO_TEXT);

$("envelope").addEventListener("click", () => {
  const env = $("envelope");
  if (env.classList.contains("open")) return;
  env.classList.add("open");
  $("envHint").textContent = "";
  setTimeout(() => {
    env.style.display = "none";
    $("letter").classList.add("show");
  }, 1000);
});

$("noBtn").addEventListener("click", () => {
  $("noBox").classList.add("show");
  $("noBox").scrollIntoView({ behavior: "smooth", block: "center" });
});

/* ---------- Room 5: claim ---------- */
let claimStarted = false;
function startClaim() {
  if (claimStarted) return;
  claimStarted = true;
  $("claimText").textContent = WA_TEXT;
  $("waBtn").href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(WA_TEXT);
  let n = 3;
  $("countdown").textContent = n;
  const t = setInterval(() => {
    n--;
    if (n > 0) { $("countdown").textContent = n; return; }
    clearInterval(t);
    $("countdown").textContent = "🎁";
    $("claimBox").hidden = false;
    burstConfetti();
  }, 1000);
}

/* ---------- Konfeti ---------- */
const cv = $("confetti"), ctx = cv.getContext("2d");
let pieces = [], running = false;
function resize() { cv.width = innerWidth; cv.height = innerHeight; }
addEventListener("resize", resize);
resize();

function burstConfetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#6cb4ff", "#a8dcff", "#ffffff", "#2f7bff", "#d6edff"];
  for (let i = 0; i < 140; i++) {
    pieces.push({
      x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.4,
      s: 5 + Math.random() * 6, vy: 2 + Math.random() * 3, vx: -1 + Math.random() * 2,
      c: colors[Math.floor(Math.random() * colors.length)]
    });
  }
  if (!running) { running = true; requestAnimationFrame(tick); }
}
function tick() {
  ctx.clearRect(0, 0, cv.width, cv.height);
  pieces.forEach((p) => { p.x += p.vx; p.y += p.vy; ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s * 0.6); });
  pieces = pieces.filter((p) => p.y < cv.height + 20);
  if (pieces.length) requestAnimationFrame(tick); else running = false;
}