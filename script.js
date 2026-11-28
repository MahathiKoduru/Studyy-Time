// --- 0. PERSONALIZED WELCOME NAME ---
function loadSisterName() {
  const name = localStorage.getItem("sisterName");
  document.getElementById("welcome-title").innerText = name
    ? `🎯 All the Best, ${name}!`
    : "🎯 CBSE 10th Prep";
}

function editSisterName() {
  const current = localStorage.getItem("sisterName") || "";
  const newName = prompt("Enter her name for the welcome banner:", current);
  if (newName !== null) {
    localStorage.setItem("sisterName", newName.trim());
    loadSisterName();
  }
}
loadSisterName();
// --- 1. DARK MODE ---
function toggleDarkMode() {
  document.body.classList.toggle("dark-mode");
  const isDark = document.body.classList.contains("dark-mode");
  localStorage.setItem("darkMode", isDark);
  document.getElementById("theme-toggle").innerText = isDark ? "☀️ Light" : "🌙 Dark";
}
if (localStorage.getItem("darkMode") === "true") {
  document.body.classList.add("dark-mode");
  document.getElementById("theme-toggle").innerText = "☀️ Light";
}

// --- 2. STUDY TIME TRACKER & TIMER ---
const todayKey = new Date().toLocaleDateString();
let savedStudyData = JSON.parse(localStorage.getItem("studyTime")) || { date: todayKey, seconds: 0 };
if (savedStudyData.date !== todayKey) {
  savedStudyData = { date: todayKey, seconds: 0 };
}

function updateStudyBanner() {
  const mins = Math.floor(savedStudyData.seconds / 60);
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  document.getElementById("total-studied").innerText =
    hrs > 0 ? `${hrs} hr ${remMins} mins` : `${remMins} mins`;
}
updateStudyBanner();

let selectedDuration = 25 * 60;
let timeLeft = selectedDuration;
let timerInterval = null;
let isRunning = false;
let distractions = 0;

function setTimerMinutes(mins) {
  if (isRunning) return;
  selectedDuration = mins * 60;
  timeLeft = selectedDuration;
  updateTimerDisplay();
}

function updateTimerDisplay() {
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  document.getElementById("timer-display").innerText =
    `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function startTimer() {
  if (isRunning) return;
  isRunning = true;
  document.getElementById("status-msg").innerText = "Focus mode ON! Do not leave this app.";
  document.getElementById("status-msg").style.color = "#16a34a";

  timerInterval = setInterval(() => {
    if (timeLeft > 0) {
      timeLeft--;
      savedStudyData.seconds++;
      localStorage.setItem("studyTime", JSON.stringify(savedStudyData));
      updateStudyBanner();
      updateTimerDisplay();
    } else {
      clearInterval(timerInterval);
      isRunning = false;
      alert("🎉 Awesome! Session complete and added to your daily study time!");
    }
  }, 1000);
}

function resetTimer() {
  clearInterval(timerInterval);
  isRunning = false;
  timeLeft = selectedDuration;
  updateTimerDisplay();
  document.getElementById("status-msg").innerText = "Ready when you are!";
  document.getElementById("status-msg").style.color = "";
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden && isRunning) {
    clearInterval(timerInterval);
    isRunning = false;
    distractions++;
    document.getElementById("distraction-count").innerText = distractions;
    document.getElementById("status-msg").innerText = "⚠️ Timer paused! You left the study screen.";
    document.getElementById("status-msg").style.color = "#ef4444";
  }
});

// --- 3. EXAM CALENDAR & REMINDERS ---
let exams = JSON.parse(localStorage.getItem("cbseExams")) || [];

function renderExams() {
  const list = document.getElementById("exam-list");
  list.innerHTML = "";
  const todayStr = new Date().toISOString().split("T")[0];

  exams.sort((a, b) => new Date(a.date) - new Date(b.date));

  exams.forEach((exam, index) => {
    const diffDays = Math.ceil((new Date(exam.date) - new Date(todayStr)) / (1000 * 60 * 60 * 24));
    let badgeText = diffDays > 0 ? `${diffDays} days left` : diffDays === 0 ? "🚨 TODAY!" : "Completed";

    if (diffDays === 0 && !exam.reminded) {
      alert(`📅 EXAM REMINDER: Today is your ${exam.subject} exam! Best of luck!`);
      exam.reminded = true;
      localStorage.setItem("cbseExams", JSON.stringify(exams));
    }

    list.innerHTML += `
      <li>
        <div><strong>${exam.subject}</strong> <small>(${exam.date})</small></div>
        <div>
          <span class="tag">${badgeText}</span>
          <button class="del-btn" onclick="deleteExam(${index})">✕</button>
        </div>
      </li>`;
  });
}

function addExamDate() {
  const subject = document.getElementById("exam-subject").value.trim();
  const date = document.getElementById("exam-date").value;
  if (!subject || !date) return alert("Please enter both exam name and date!");
  exams.push({ subject, date, reminded: false });
  localStorage.setItem("cbseExams", JSON.stringify(exams));
  document.getElementById("exam-subject").value = "";
  renderExams();
}

function deleteExam(index) {
  exams.splice(index, 1);
  localStorage.setItem("cbseExams", JSON.stringify(exams));
  renderExams();
}
renderExams();

// --- 4. CUSTOM CBSE SYLLABUS CHECKLIST ---
let topics = JSON.parse(localStorage.getItem("cbseTopics")) || [
  { subject: "Maths", text: "Quadratic Equations - NCERT Ex 4.1 & 4.2", done: false },
  { subject: "Science", text: "Electricity - Ohm's Law & Circuits", done: false }
];

function renderTopics() {
  const list = document.getElementById("subject-list");
  list.innerHTML = "";
  let doneCount = 0;

  topics.forEach((item, index) => {
    if (item.done) doneCount++;
    list.innerHTML += `
      <li>
        <label style="display:flex; align-items:center; gap:8px; flex:1; text-decoration:${item.done ? 'line-through' : 'none'}">
          <input type="checkbox" ${item.done ? "checked" : ""} onchange="toggleTopic(${index})">
          <span><span class="tag">${item.subject}</span>${item.text}</span>
        </label>
        <button class="del-btn" onclick="deleteTopic(${index})">✕</button>
      </li>`;
  });

  const percent = topics.length ? Math.round((doneCount / topics.length) * 100) : 0;
  document.getElementById("progress-text").innerText = `${percent}%`;
  document.getElementById("progress-fill").style.width = `${percent}%`;
}

function addTopic() {
  const subject = document.getElementById("subject-select").value;
  const text = document.getElementById("topic-input").value.trim();
  if (!text) return;
  topics.push({ subject, text, done: false });
  localStorage.setItem("cbseTopics", JSON.stringify(topics));
  document.getElementById("topic-input").value = "";
  renderTopics();
}

function toggleTopic(index) {
  topics[index].done = !topics[index].done;
  localStorage.setItem("cbseTopics", JSON.stringify(topics));
  renderTopics();
}

function deleteTopic(index) {
  topics.splice(index, 1);
  localStorage.setItem("cbseTopics", JSON.stringify(topics));
  renderTopics();
}
renderTopics();

// --- 5. CBSE FORMULA VAULT ---
let formulas = JSON.parse(localStorage.getItem("cbseFormulas")) || [
  { cat: "Maths", text: "Quadratic Formula: x = [-b ± √(b² - 4ac)] / 2a" },
  { cat: "Maths", text: "Trigonometry: sin²θ + cos²θ = 1 | 1 + tan²θ = sec²θ" },
  { cat: "Maths", text: "AP nth Term: aₙ = a + (n - 1)d" },
  { cat: "Science", text: "Mirror Formula: 1/f = 1/v + 1/u | Magnification m = -v/u" },
  { cat: "Science", text: "Ohm's Law: V = I × R | Power P = V × I = I²R" },
  { cat: "Science", text: "Plaster of Paris: CaSO₄·½H₂O (gypsum heated at 373K)" }
];
let currentFilter = "All";

function renderFormulas() {
  const container = document.getElementById("formula-container");
  container.innerHTML = "";
  formulas
    .filter(f => currentFilter === "All" || f.cat === currentFilter)
    .forEach(f => {
      container.innerHTML += `<div class="formula-item"><strong>[${f.cat}]</strong> ${f.text}</div>`;
    });
}

function filterFormulas(cat, btn) {
  currentFilter = cat;
  document.querySelectorAll(".formula-tabs .chip").forEach(c => c.classList.remove("active"));
  btn.classList.add("active");
  renderFormulas();
}

function addFormula() {
  const cat = document.getElementById("new-formula-cat").value;
  const text = document.getElementById("new-formula-text").value.trim();
  if (!text) return;
  formulas.unshift({ cat, text });
  localStorage.setItem("cbseFormulas", JSON.stringify(formulas));
  document.getElementById("new-formula-text").value = "";
  renderFormulas();
}
renderFormulas();

// --- 6. AI DOUBT SOLVER ---
// --- 6. AI DOUBT SOLVER (TEXT, VOICE & PHOTO) ---

// A. Voice Search using Web Speech API
function startVoiceDoubt() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    return alert("Voice recognition is not supported in this browser. Please use Google Chrome!");
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-IN"; // Tuned for Indian English accent!
  recognition.interimResults = false;

  const voiceBtn = document.getElementById("voice-btn");
  voiceBtn.innerText = "🛑 Listening...";
  voiceBtn.classList.add("recording");

  recognition.onresult = (event) => {
    const spokenText = event.results[0][0].transcript;
    const box = document.getElementById("doubt-input");
    box.value = box.value ? box.value + " " + spokenText : spokenText;
  };

  recognition.onerror = () => {
    alert("Could not hear clearly. Please try speaking again!");
  };

  recognition.onend = () => {
    voiceBtn.innerText = "🎤 Speak Doubt";
    voiceBtn.classList.remove("recording");
  };

  recognition.start();
}

// B. Photo Upload & Text Extraction (OCR)
async function scanPhotoDoubt(event) {
  const file = event.target.files[0];
  if (!file) return;

  const previewBox = document.getElementById("photo-preview-box");
  const previewImg = document.getElementById("photo-preview");
  const statusText = document.getElementById("ocr-status");

  // Show image preview
  previewImg.src = URL.createObjectURL(file);
  previewBox.style.display = "block";
  statusText.innerText = "🔍 Reading text from photo... please wait 5-10 seconds...";

  try {
    const result = await Tesseract.recognize(file, "eng");
    const extractedText = result.data.text.trim();

    if (extractedText) {
      document.getElementById("doubt-input").value = extractedText;
      statusText.innerText = "✅ Text extracted! Edit if needed, then tap Ask Gemini/ChatGPT.";
    } else {
      statusText.innerText = "⚠️ Couldn't read clear text. Try a brighter, closer photo.";
    }
  } catch (error) {
    statusText.innerText = "❌ Error reading image. Try again.";
  }
}

// C. Send Doubt to AI
function askAI(tool) {
  const doubt = document.getElementById("doubt-input").value.trim();
  if (!doubt) return alert("Type, speak, or upload a photo of a CBSE question first!");
  const prompt = encodeURIComponent(`Explain this CBSE Class 10 question simply step-by-step: ${doubt}`);

  if (tool === "gemini") {
    window.open(`https://google.com{prompt}`, "_blank");
  } else {
    window.open(`https://chatgpt.com{prompt}`, "_blank");
  }
}
// --- 7. PAGE NAVIGATION ---
function switchPage(page) {
  document.getElementById("page-home").style.display = page === "home" ? "block" : "none";
  document.getElementById("page-cards").style.display = page === "cards" ? "block" : "none";
  document.getElementById("nav-home").classList.toggle("active", page === "home");
  document.getElementById("nav-cards").classList.toggle("active", page === "cards");
}

// --- 8. COLORFUL STICKY NOTEPAD ---
let selectedNoteColor = "#fef08a";
let stickyNotes = JSON.parse(localStorage.getItem("cbseNotes")) || [
  { text: "Revise Ray Diagrams for Concave Mirror before Friday!", color: "#fef08a" },
  { text: "Formula: Area of Sector = (θ/360) × πr²", color: "#bae6fd" }
];

function selectNoteColor(color, dot) {
  selectedNoteColor = color;
  document.querySelectorAll(".color-dot").forEach(d => d.classList.remove("selected"));
  dot.classList.add("selected");
}

function renderNotes() {
  const grid = document.getElementById("notes-grid");
  grid.innerHTML = "";
  stickyNotes.forEach((note, index) => {
    grid.innerHTML += `
      <div class="sticky-note" style="background:${note.color};">
        <button class="del-note" onclick="deleteNote(${index})">✕</button>
        <p>${note.text}</p>
      </div>`;
  });
}

function addStickyNote() {
  const input = document.getElementById("note-input");
  const text = input.value.trim();
  if (!text) return;
  stickyNotes.unshift({ text, color: selectedNoteColor });
  localStorage.setItem("cbseNotes", JSON.stringify(stickyNotes));
  input.value = "";
  renderNotes();
}

function deleteNote(index) {
  stickyNotes.splice(index, 1);
  localStorage.setItem("cbseNotes", JSON.stringify(stickyNotes));
  renderNotes();
}
renderNotes();

// --- 9. ALL-SUBJECTS FLASHCARDS (CAMERA + AI) ---
let flashcards = JSON.parse(localStorage.getItem("cbseFlashcards")) || [
  { subject: "Science", front: "What is the functional unit of the kidney?", back: "Nephron", image: null, flipped: false },
  { subject: "SST", front: "When did the Non-Cooperation Movement begin?", back: "January 1921", image: null, flipped: false }
];
let currentCardFilter = "All";
let pendingCardImage = null;

// Compress uploaded/camera photo so localStorage stays fast and doesn't fill up
function handleFlashcardPhoto(event) {
  const file = event.target.files;
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement("canvas");
      const maxWidth = 500;
      const scale = maxWidth / img.width;
      canvas.width = maxWidth;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      pendingCardImage = canvas.toDataURL("image/jpeg", 0.7);
      document.getElementById("fc-photo-status").innerText = "✅ Photo ready! Add a title/answer and tap Save Flashcard.";
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function renderFlashcards() {
  const grid = document.getElementById("flashcards-grid");
  grid.innerHTML = "";

  flashcards.forEach((card, index) => {
    if (currentCardFilter !== "All" && card.subject !== currentCardFilter) return;

    const sideLabel = card.flipped ? "BACK (Answer)" : "FRONT (Tap to flip)";
    const content = card.flipped
      ? `<p><strong>${card.back || "No back text"}</strong></p>`
      : `<p><strong>${card.front || "Visual Flashcard"}</strong></p>${card.image ? `<img src="${card.image}" alt="Flashcard photo">` : ""}`;

    grid.innerHTML += `
      <div class="flashcard ${card.flipped ? 'flipped' : ''}" onclick="flipCard(${index})">
        <div class="fc-header">
          <span><strong>[${card.subject}]</strong> • ${sideLabel}</span>
          <button class="del-btn" style="color:inherit;" onclick="event.stopPropagation(); deleteFlashcard(${index})">✕</button>
        </div>
        ${content}
      </div>`;
  });
}

function filterCards(subject, btn) {
  currentCardFilter = subject;
  btn.parentElement.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
  btn.classList.add("active");
  renderFlashcards();
}

function flipCard(index) {
  flashcards[index].flipped = !flashcards[index].flipped;
  renderFlashcards();
}

function addFlashcard() {
  const subject = document.getElementById("fc-subject").value;
  const front = document.getElementById("fc-front").value.trim();
  const back = document.getElementById("fc-back").value.trim();

  if (!front && !pendingCardImage) {
    return alert("Please enter a front question or upload a flashcard photo!");
  }

  flashcards.unshift({
    subject,
    front: front || "Photo Flashcard",
    back: back || "Review the photo on the front!",
    image: pendingCardImage,
    flipped: false
  });

  localStorage.setItem("cbseFlashcards", JSON.stringify(flashcards));
  document.getElementById("fc-front").value = "";
  document.getElementById("fc-back").value = "";
  document.getElementById("fc-photo-status").innerText = "";
  pendingCardImage = null;
  renderFlashcards();
}

function deleteFlashcard(index) {
  flashcards.splice(index, 1);
  localStorage.setItem("cbseFlashcards", JSON.stringify(flashcards));
  renderFlashcards();
}

// AI Flashcard Helper
function generateFlashcardsAI() {
  const topic = document.getElementById("ai-fc-topic").value.trim();
  const subject = document.getElementById("fc-subject").value;
  if (!topic) return alert("Enter a CBSE chapter or topic name first!");

  const prompt = encodeURIComponent(
    `Create 5 important CBSE Class 10 ${subject} revision flashcards for the topic "${topic}". Format strictly as: Question | Answer (one per line, no numbering or bold text so I can copy-paste them directly).`
  );
  window.open(`https://google.com{prompt}`, "_blank");
}

function importAIFlashcards() {
  const raw = document.getElementById("ai-fc-paste").value.trim();
  const subject = document.getElementById("fc-subject").value;
  if (!raw) return alert("Paste the Question | Answer lines from Gemini first!");

  const lines = raw.split("\n");
  let added = 0;
  lines.forEach(line => {
    const parts = line.split("|");
    if (parts.length >= 2) {
      flashcards.unshift({
        subject,
        front: parts.trim(),
        back: parts.trim(),
        image: null,
        flipped: false
      });
      added++;
    }
  });

  if (added > 0) {
    localStorage.setItem("cbseFlashcards", JSON.stringify(flashcards));
    document.getElementById("ai-fc-paste").value = "";
    renderFlashcards();
    alert(`🎉 Imported ${added} new ${subject} flashcards!`);
  } else {
    alert("Make sure each line uses a '|' between Question and Answer (e.g. What is pH of pure water? | 7)");
  }
}

renderFlashcards();
// --- 10. PERSONAL PIN LOCK ---
function initPinLock() {
  const savedPin = localStorage.getItem("userStudyPin");
  const screen = document.getElementById("pin-screen");
  const title = document.getElementById("pin-title");
  const sub = document.getElementById("pin-subtitle");
  const btn = document.getElementById("pin-submit-btn");

  screen.style.display = "flex";
  if (savedPin) {
    title.innerText = "🔒 Enter Your Study PIN";
    sub.innerText = "Enter your 4-digit PIN to unlock your dashboard:";
    btn.innerText = "Unlock App";
  } else {
    title.innerText = "🛡️ Set Your Study PIN";
    sub.innerText = "Choose a 4-digit PIN so only you can open your app:";
    btn.innerText = "Set PIN & Start";
  }
}

function handlePinSubmit() {
  const entered = document.getElementById("pin-input").value.trim();
  if (entered.length !== 4 || isNaN(entered)) {
    return alert("Please enter a valid 4-digit number!");
  }

  const savedPin = localStorage.getItem("userStudyPin");
  if (!savedPin) {
    localStorage.setItem("userStudyPin", entered);
    document.getElementById("pin-screen").style.display = "none";
    document.getElementById("pin-input").value = "";
    alert("✅ PIN saved! Remember this 4-digit PIN to unlock your app.");
  } else if (entered === savedPin) {
    document.getElementById("pin-screen").style.display = "none";
    document.getElementById("pin-input").value = "";
  } else {
    alert("❌ Wrong PIN! Try again.");
    document.getElementById("pin-input").value = "";
  }
}

function lockAppNow() {
  initPinLock();
}
initPinLock();

// --- 11. REGISTER OFFLINE SERVICE WORKER ---
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

