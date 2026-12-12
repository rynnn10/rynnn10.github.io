const questions = {
  mudah: [
    {
      question: "🦠 Apa bagian terkecil dari makhluk hidup?",
      answers: ["Sel", "Jaringan", "Organ", "Sistem organ"],
      correct: 0,
      explanation:
        "Sel adalah unit struktural dan fungsional terkecil dari makhluk hidup.",
    },
    {
      question: "🌱 Proses tumbuhan membuat makanan sendiri disebut?",
      answers: ["Respirasi", "Fotosintesis", "Transpirasi", "Evaporasi"],
      correct: 1,
      explanation:
        "Fotosintesis mengubah energi cahaya menjadi energi kimia (makanan) menggunakan klorofil.",
    },
    {
      question: "🐟 Hewan yang hidup di air dan bernapas dengan insang?",
      answers: ["Mamalia", "Reptil", "Ikan", "Amfibi"],
      correct: 2,
      explanation:
        "Ikan (Pisces) memiliki insang untuk menyaring oksigen dari air.",
    },
    {
      question: "🧬 DNA terdapat di bagian sel yang disebut?",
      answers: ["Sitoplasma", "Membran", "Inti sel", "Mitokondria"],
      correct: 2,
      explanation: "Inti sel (Nukleus) adalah pusat pengendali genetik sel.",
    },
    {
      question: "🦋 Metamorfosis sempurna terjadi pada?",
      answers: ["Belalang", "Kupu-kupu", "Kecoa", "Jangkrik"],
      correct: 1,
      explanation: "Kupu-kupu mengalami fase: Telur -> Larva -> Pupa -> Imago.",
    },
    {
      question: "🦴 Tulang pelindung otak adalah?",
      answers: ["Rusuk", "Paha", "Tengkorak", "Belakang"],
      correct: 2,
      explanation: "Tengkorak (Kranium) melindungi organ vital otak.",
    },
    {
      question: "🌞 Vitamin dari sinar matahari pagi?",
      answers: ["Vit A", "Vit C", "Vit D", "Vit K"],
      correct: 2,
      explanation: "Sinar UVB memicu kulit memproduksi Vitamin D.",
    },
    {
      question: "🐄 Hewan pemakan tumbuhan disebut?",
      answers: ["Karnivora", "Herbivora", "Omnivora", "Insektivora"],
      correct: 1,
      explanation: "Herbivora memakan tumbuhan sebagai sumber energi utama.",
    },
    {
      question: "👀 Indra perasa manusia ada di?",
      answers: ["Hidung", "Mata", "Lidah", "Kulit"],
      correct: 2,
      explanation: "Lidah memiliki papila untuk mengecap rasa.",
    },
    {
      question: "🩸 Warna merah darah disebabkan oleh?",
      answers: ["Plasma", "Hemoglobin", "Trombosit", "Leukosit"],
      correct: 1,
      explanation:
        "Hemoglobin mengikat oksigen dan memberi warna merah pada darah.",
    },
    // Soal Tambahan Mudah
    {
      question: "🐼 Hewan khas dari China yang memakan bambu?",
      answers: ["Koala", "Panda", "Beruang", "Kukang"],
      correct: 1,
      explanation:
        "Panda raksasa adalah hewan endemik China yang memakan bambu.",
    },
    {
      question: "🦷 Gigi yang berfungsi untuk memotong makanan?",
      answers: ["Gigi Seri", "Gigi Taring", "Gigi Geraham", "Gigi Susu"],
      correct: 0,
      explanation:
        "Gigi seri berbentuk pipih dan tajam untuk memotong makanan.",
    },
    {
      question: "🦎 Cicak memutuskan ekornya untuk?",
      answers: [
        "Mencari makan",
        "Berkembang biak",
        "Mengelabui musuh",
        "Tidur",
      ],
      correct: 2,
      explanation:
        "Autotomi adalah kemampuan memutuskan ekor untuk mengelabui predator.",
    },
    {
      question: "🦟 Penyakit Demam Berdarah ditularkan oleh?",
      answers: ["Lalat", "Nyamuk Aedes", "Kecoa", "Tikus"],
      correct: 1,
      explanation: "Nyamuk Aedes aegypti adalah vektor virus Dengue.",
    },
    {
      question: "🌬️ Manusia bernapas menghirup gas?",
      answers: ["Oksigen", "Karbon Dioksida", "Nitrogen", "Helium"],
      correct: 0,
      explanation: "Manusia membutuhkan Oksigen (O2) untuk metabolisme tubuh.",
    },
  ],
  sedang: [
    {
      question: "🧫 'Pabrik energi' sel adalah?",
      answers: ["Ribosom", "Mitokondria", "Lisosom", "Kloroplas"],
      correct: 1,
      explanation: "Mitokondria tempat respirasi seluler menghasilkan ATP.",
    },
    {
      question: "🌿 Zat hijau daun disebut?",
      answers: ["Karoten", "Xantofil", "Klorofil", "Antosianin"],
      correct: 2,
      explanation: "Klorofil adalah pigmen fotosintetik hijau.",
    },
    {
      question: "🦎 Hewan berdarah dingin disebut?",
      answers: ["Poikiloterm", "Homoiterm", "Mamalia", "Aves"],
      correct: 0,
      explanation:
        "Poikiloterm suhu tubuhnya mengikuti lingkungan (cth: Reptil).",
    },
    {
      question: "🔬 Membran sel bersifat?",
      answers: ["Impermeabel", "Permeabel", "Selektif Permeabel", "Mati"],
      correct: 2,
      explanation:
        "Hanya zat tertentu yang boleh masuk/keluar (Selektif Permeabel).",
    },
    {
      question: "🌱 Hasil fotosintesis adalah?",
      answers: ["O2 & CO2", "Glukosa & O2", "Air & CO2", "Glukosa & Air"],
      correct: 1,
      explanation: "CO2 + Air + Cahaya -> Glukosa + Oksigen.",
    },
    {
      question: "❤️ Bagian jantung pemompa darah ke seluruh tubuh?",
      answers: ["Serambi Kanan", "Serambi Kiri", "Bilik Kanan", "Bilik Kiri"],
      correct: 3,
      explanation: "Bilik (Ventrikel) Kiri memiliki otot paling tebal.",
    },
    {
      question: "🍄 Jamur tidak berfotosintesis karena tak punya?",
      answers: ["Dinding sel", "Inti", "Klorofil", "Akar"],
      correct: 2,
      explanation: "Jamur bersifat heterotrof (tidak punya klorofil).",
    },
    {
      question: "🥛 Bakteri pembuat yoghurt?",
      answers: ["E. coli", "Lactobacillus", "Salmonella", "Rhizobium"],
      correct: 1,
      explanation: "Lactobacillus bulgaricus memfermentasi susu.",
    },
    {
      question: "🕸️ Hubungan timbal balik makhluk hidup?",
      answers: ["Adaptasi", "Evolusi", "Simbiosis", "Kompetisi"],
      correct: 2,
      explanation: "Simbiosis adalah interaksi erat antar dua organisme.",
    },
    {
      question: "🌾 Akar tumbuhan monokotil?",
      answers: ["Tunggang", "Serabut", "Gantung", "Napas"],
      correct: 1,
      explanation: "Tumbuhan berkeping satu (Monokotil) berakar serabut.",
    },
    // Soal Tambahan Sedang
    {
      question: "🌵 Tumbuhan kaktus memiliki daun berbentuk duri untuk?",
      answers: [
        "Mengusir hama",
        "Mengurangi penguapan",
        "Menyimpan air",
        "Fotosintesis",
      ],
      correct: 1,
      explanation:
        "Duri mengurangi luas permukaan sehingga penguapan air berkurang.",
    },
    {
      question: "🦠 Bakteri berkembang biak dengan cara?",
      answers: ["Bertelur", "Melahirkan", "Membelah diri", "Spora"],
      correct: 2,
      explanation: "Bakteri melakukan pembelahan biner (amitosis).",
    },
    {
      question: "🥜 Tumbuhan kacang-kacangan kaya akan?",
      answers: ["Karbohidrat", "Lemak", "Protein Nabati", "Mineral"],
      correct: 2,
      explanation: "Kacang-kacangan adalah sumber protein nabati utama.",
    },
    {
      question: "🐍 Ular termasuk kelompok hewan?",
      answers: ["Amfibi", "Reptil", "Aves", "Mamalia"],
      correct: 1,
      explanation: "Ular adalah reptil yang berjalan melata.",
    },
    {
      question: "🧠 Bagian otak yang mengatur keseimbangan?",
      answers: ["Otak Besar", "Otak Kecil", "Batang Otak", "Sumsum"],
      correct: 1,
      explanation:
        "Cerebellum (Otak Kecil) mengatur koordinasi dan keseimbangan.",
    },
  ],
  sulit: [
    {
      question: "🧬 Pembelahan sel kelamin (gamet)?",
      answers: ["Mitosis", "Meiosis", "Amitosis", "Sitokinesis"],
      correct: 1,
      explanation: "Meiosis menghasilkan sel anak dengan 1/2 kromosom induk.",
    },
    {
      question: "🌿 Reaksi terang fotosintesis terjadi di?",
      answers: ["Stroma", "Grana", "Membran", "Lamela"],
      correct: 1,
      explanation: "Reaksi terang di Grana/Tilakoid, Reaksi gelap di Stroma.",
    },
    {
      question: "🦠 Sintesis protein terjadi di?",
      answers: ["Badan Golgi", "Ribosom", "Lisosom", "Vakuola"],
      correct: 1,
      explanation: "Ribosom menerjemahkan mRNA menjadi rantai protein.",
    },
    {
      question: "🐾 Mamalia bertelur (Monotremata)?",
      answers: ["Kanguru", "Koala", "Platipus", "Paus"],
      correct: 2,
      explanation: "Platipus adalah mamalia purba yang bertelur.",
    },
    {
      question: "🧫 Teori 'Omnis cellula e cellula' oleh?",
      answers: ["Hooke", "Schleiden", "Virchow", "Mendel"],
      correct: 2,
      explanation: "Virchow: Semua sel berasal dari sel sebelumnya.",
    },
    {
      question: "💉 Resipien universal golongan darah?",
      answers: ["A", "B", "AB", "O"],
      correct: 2,
      explanation:
        "AB tidak memiliki antibodi plasma, bisa terima semua darah.",
    },
    {
      question: "💊 Enzim pengubah amilum di mulut?",
      answers: ["Pepsin", "Renin", "Ptialin", "Lipase"],
      correct: 2,
      explanation: "Ptialin (Amilase) mencerna karbohidrat di mulut.",
    },
    {
      question: "🦠 Virus bersifat?",
      answers: ["Seluler", "Multiseluler", "Aseluler", "Prokariot"],
      correct: 2,
      explanation: "Virus bukan sel, hanya materi genetik berselubung protein.",
    },
    {
      question: "🧬 Pasangan Adenin (A) pada DNA?",
      answers: ["Guanin", "Sitosin", "Timin", "Urasil"],
      correct: 2,
      explanation: "Pada DNA: A-T (Adenin-Timin) dan G-C (Guanin-Sitosin).",
    },
    {
      question: "🌾 Hormon pematangan buah?",
      answers: ["Auksin", "Giberelin", "Sitokinin", "Gas Etilen"],
      correct: 3,
      explanation: "Gas Etilen mempercepat pematangan buah.",
    },
    // Soal Tambahan Sulit
    {
      question: "🧪 Enzim yang memecah lemak menjadi asam lemak?",
      answers: ["Amilase", "Protease", "Lipase", "Maltase"],
      correct: 2,
      explanation: "Lipase adalah enzim pencerna lemak.",
    },
    {
      question: "🌲 Tumbuhan berbiji terbuka disebut?",
      answers: ["Angiospermae", "Gymnospermae", "Bryophyta", "Pteridophyta"],
      correct: 1,
      explanation:
        "Gymnospermae (cth: Pinus) bijinya tidak dibungkus daging buah.",
    },
    {
      question: "🐟 Organ ekskresi pada ikan adalah?",
      answers: ["Paru-paru", "Kulit", "Ginjal & Insang", "Hati"],
      correct: 2,
      explanation:
        "Ikan mengeluarkan limbah nitrogen melalui insang dan ginjal.",
    },
    {
      question: "🧬 Kromosom manusia normal berjumlah?",
      answers: ["23 pasang", "46 pasang", "22 pasang", "44 pasang"],
      correct: 0,
      explanation: "Manusia memiliki 23 pasang (46 buah) kromosom.",
    },
    {
      question: "🦠 Bakteri penyebab TBC?",
      answers: ["Salmonella", "Vibrio", "Mycobacterium", "Clostridium"],
      correct: 2,
      explanation: "Mycobacterium tuberculosis menyebabkan penyakit TBC.",
    },
  ],
};

// --- CONFIG & STATE ---
let currentDifficulty = null;
let currentQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let answered = false;
let sfxEnabled = true;
let totalQuestionsToPlay = 10; // Default

// --- AUDIO MANAGER ---
const audio = {
  correct: document.getElementById("sfx-correct"),
  wrong: document.getElementById("sfx-wrong"),
  click: document.getElementById("sfx-click"),
  win: document.getElementById("sfx-win"),
  play: function (type) {
    if (sfxEnabled && this[type]) {
      this[type].currentTime = 0;
      this[type].play().catch((e) => console.log("Audio play failed:", e));
    }
  },
};

// --- INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
  createFloatingCells();
  setupEventListeners();
  updateQuestionCountDisplay();
});

// --- EVENT LISTENERS ---
function setupEventListeners() {
  // Difficulty Buttons
  document.querySelectorAll(".difficulty-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      audio.play("click");
      document
        .querySelectorAll(".difficulty-btn")
        .forEach((b) => b.classList.remove("selected"));
      this.classList.add("selected");
      currentDifficulty = this.dataset.level;
      document.getElementById("startBtn").disabled = false;
    });
  });

  // Main Game Buttons
  document.getElementById("startBtn").addEventListener("click", startGame);
  document.getElementById("nextBtn").addEventListener("click", nextQuestion);
  document.getElementById("restartBtn").addEventListener("click", restartGame);
  document.getElementById("homeBtn").addEventListener("click", goHome);

  // Settings Modal Logic
  const settingsModal = document.getElementById("settingsModal");
  const settingsBtn = document.getElementById("settingsBtn");
  const closeSettings = document.getElementById("closeSettings");

  settingsBtn.addEventListener("click", () => {
    audio.play("click");
    settingsModal.classList.remove("hidden");
  });

  closeSettings.addEventListener("click", () => {
    settingsModal.classList.add("hidden");
  });

  // Close on outside click
  settingsModal.addEventListener("click", (e) => {
    if (e.target === settingsModal) settingsModal.classList.add("hidden");
  });

  // SFX Toggle
  document.getElementById("sfxToggle").addEventListener("change", (e) => {
    sfxEnabled = e.target.checked;
  });

  // Question Count Slider
  const qSlider = document.getElementById("questionCountSlider");
  qSlider.addEventListener("input", (e) => {
    totalQuestionsToPlay = parseInt(e.target.value);
    updateQuestionCountDisplay();
  });

  // Tabs Logic (Pengaturan vs Info)
  const tabBtns = document.querySelectorAll(".tab-btn");
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      // Remove active class from all
      document
        .querySelectorAll(".tab-btn")
        .forEach((b) => b.classList.remove("active"));
      document
        .querySelectorAll(".tab-content")
        .forEach((c) => c.classList.add("hidden"));

      // Add active to clicked
      e.target.classList.add("active");

      // Show content
      const tabId = e.target.dataset.tab;
      document.getElementById(`tab-${tabId}`).classList.remove("hidden");
    });
  });
}

function updateQuestionCountDisplay() {
  document.getElementById("questionCountDisplay").textContent =
    totalQuestionsToPlay + " Soal";
}

// --- GAME LOGIC ---

function startGame() {
  audio.play("click");
  if (!currentDifficulty) return;

  // 1. Ambil semua soal dari kategori yang dipilih
  const allQuestions = [...questions[currentDifficulty]];

  // 2. Acak urutan soal
  const shuffled = allQuestions.sort(() => 0.5 - Math.random());

  // 3. Potong array sesuai jumlah yang dipilih di slider
  // (Jika soal tersedia kurang dari pilihan, ambil semua yang ada)
  const limit = Math.min(totalQuestionsToPlay, shuffled.length);
  currentQuestions = shuffled.slice(0, limit);

  currentQuestionIndex = 0;
  score = 0;

  // Update UI
  document.getElementById("startScreen").classList.add("hidden");
  document.getElementById("quizScreen").classList.remove("hidden");
  document.getElementById("totalQuestions").textContent =
    currentQuestions.length;
  document.getElementById("score").textContent = "0";

  updateProgressBar();
  loadQuestion();
}

function loadQuestion() {
  if (currentQuestionIndex >= currentQuestions.length) {
    showCompletion();
    return;
  }

  answered = false;
  const question = currentQuestions[currentQuestionIndex];

  // Reset UI
  document.getElementById("currentQNum").textContent = currentQuestionIndex + 1;
  document.getElementById("questionText").textContent = question.question;
  document.getElementById("explanationBox").classList.add("hidden");

  // Reset Tombol Next
  const nextBtn = document.getElementById("nextBtn");
  nextBtn.disabled = true;
  nextBtn.innerHTML = `Jawab Dulu <i class="fas fa-search ml-2"></i>`;
  nextBtn.style.background = "#cbd5e0";

  updateProgressBar();

  const answersGrid = document.getElementById("answersGrid");
  answersGrid.innerHTML = "";

  question.answers.forEach((answer, index) => {
    const btn = document.createElement("button");
    btn.className = "answer-btn";
    // Hapus "A.", "B." agar lebih bersih, atau biarkan jika suka
    btn.textContent = answer;

    btn.addEventListener("click", () =>
      checkAnswer(index, question.correct, question.explanation)
    );
    answersGrid.appendChild(btn);
  });
}

function checkAnswer(selected, correct, explanation) {
  if (answered) return;
  answered = true;

  const buttons = document.querySelectorAll(".answer-btn");
  let isCorrect = selected === correct;

  buttons.forEach((btn, index) => {
    btn.disabled = true;
    if (index === correct) {
      btn.classList.add("correct");
      // Icon Centang
      btn.innerHTML += ` <i class="fas fa-check float-right mt-1"></i>`;
    } else if (index === selected && !isCorrect) {
      btn.classList.add("incorrect");
      // Icon Silang
      btn.innerHTML += ` <i class="fas fa-times float-right mt-1"></i>`;
    }
  });

  if (isCorrect) {
    score++;
    document.getElementById("score").textContent = score * 10;
    audio.play("correct");
  } else {
    audio.play("wrong");
  }

  document.getElementById("explanationText").textContent = explanation;
  document.getElementById("explanationBox").classList.remove("hidden");

  const nextBtn = document.getElementById("nextBtn");
  nextBtn.disabled = false;
  nextBtn.innerHTML = `Lanjut <i class="fas fa-arrow-right ml-2"></i>`;
  nextBtn.style.background = "#1e4d2b";
}

function nextQuestion() {
  audio.play("click");
  currentQuestionIndex++;
  loadQuestion();
}

function updateProgressBar() {
  const progress = (currentQuestionIndex / currentQuestions.length) * 100;
  document.getElementById("progressBar").style.width = `${progress}%`;
}

function showCompletion() {
  audio.play("win");
  document.getElementById("quizScreen").classList.add("hidden");
  document.getElementById("completionScreen").classList.remove("hidden");

  document.getElementById("finalScore").textContent = score * 10;
  document.getElementById("finalCorrectCount").textContent = score;
  document.getElementById("finalWrongCount").textContent =
    currentQuestions.length - score;

  const percentage = (score / currentQuestions.length) * 100;
  let title, message, emoji;

  if (percentage >= 80) {
    title = "Profesor Biologi! 🎓";
    message = "Luar biasa! Wawasanmu tentang alam sangat mendalam.";
    emoji = "🧬";
  } else if (percentage >= 60) {
    title = "Asisten Lab Handal 🧪";
    message = "Kerja bagus! Sedikit lagi kamu akan menjadi ahli.";
    emoji = "🧪";
  } else {
    title = "Peneliti Pemula 🌱";
    message = "Jangan menyerah! Teruslah belajar.";
    emoji = "🌱";
  }

  document.getElementById("achievementTitle").textContent = title;
  document.getElementById("completionMessage").textContent = message;
  document.querySelector(".badge-emoji").textContent = emoji;

  createFloatingLeaves();
}

function restartGame() {
  audio.play("click");
  document.getElementById("completionScreen").classList.add("hidden");
  startGame();
}

function goHome() {
  audio.play("click");
  document.getElementById("completionScreen").classList.add("hidden");
  document.getElementById("quizScreen").classList.add("hidden");
  document.getElementById("startScreen").classList.remove("hidden");

  currentDifficulty = null;
  document
    .querySelectorAll(".difficulty-btn")
    .forEach((b) => b.classList.remove("selected"));
  document.getElementById("startBtn").disabled = true;
}

// --- ANIMATION ---
function createFloatingCells() {
  const cellsContainer = document.getElementById("floatingCells");
  if (!cellsContainer) return;
  const emojis = ["🦠", "🔬", "🧫", "🧬", "🩸", "🌿"];
  for (let i = 0; i < 15; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    cell.style.left = Math.random() * 100 + "%";
    cell.style.top = Math.random() * 100 + "%";
    cell.style.animationDelay = Math.random() * 5 + "s";
    cell.style.animationDuration = 10 + Math.random() * 10 + "s";
    cellsContainer.appendChild(cell);
  }
}

function createFloatingLeaves() {
  const leavesContainer = document.getElementById("floatingLeaves");
  leavesContainer.innerHTML = "";
  for (let i = 0; i < 20; i++) {
    setTimeout(() => {
      const leaf = document.createElement("div");
      leaf.className = "leaf";
      leaf.textContent = "🍃";
      leaf.style.left = Math.random() * 100 + "%";
      leaf.style.position = "absolute";
      leaf.style.animation = "fall 4s linear";
      leaf.style.opacity = "0";
      leaf.style.fontSize = "24px";
      leavesContainer.appendChild(leaf);
      setTimeout(() => leaf.remove(), 4000);
    }, i * 200);
  }
}
