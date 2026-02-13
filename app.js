const candidates = [
  {
    id: "c1",
    name: "Dr. Amina R. Sule",
    role: "President",
    focus: "Education & digital access",
    party: "Unity Forward",
  },
  {
    id: "c2",
    name: "Kwame Mensah",
    role: "President",
    focus: "Healthcare equity",
    party: "People's Voice",
  },
  {
    id: "c3",
    name: "Lena Ortiz",
    role: "President",
    focus: "Jobs & clean energy",
    party: "Green Rise",
  },
  {
    id: "c4",
    name: "Samir Patel",
    role: "President",
    focus: "Infrastructure renewal",
    party: "Civic Union",
  },
];

const authForm = document.querySelector("#authForm");
const ballotPanel = document.querySelector("#ballot");
const signaturePanel = document.querySelector("#signature");
const receiptPanel = document.querySelector("#receipt");
const candidateGrid = document.querySelector("#candidateGrid");
const ledger = document.querySelector("#ledger");
const clearSignature = document.querySelector("#clearSignature");
const submitVote = document.querySelector("#submitVote");
const signatureCanvas = document.querySelector("#signatureCanvas");
const ctx = signatureCanvas.getContext("2d");
const DEFAULT_ALLOWED = [
  "STU-2026-001",
  "STU-2026-002",
  "STU-2026-003",
  "STU-2026-004",
  "STU-2026-005",
];

let voterProfile = null;
let selectedCandidate = null;
let isDrawing = false;
let hasSignature = false;

const scrollButtons = document.querySelectorAll("[data-scroll]");
scrollButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const target = document.querySelector(button.dataset.scroll);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  });
});

function renderCandidates() {
  candidateGrid.innerHTML = "";
  candidates.forEach((candidate, index) => {
    const card = document.createElement("article");
    card.className = "candidate fade-in";
    card.style.animationDelay = `${index * 0.08}s`;
    card.innerHTML = `
      <span class="tag">${candidate.party}</span>
      <h3>${candidate.name}</h3>
      <p>${candidate.role}</p>
      <p>${candidate.focus}</p>
      <button class="ghost" type="button">Select Candidate</button>
    `;

    card.querySelector("button").addEventListener("click", () => {
      selectedCandidate = candidate;
      document.querySelectorAll(".candidate").forEach((item) => item.classList.remove("selected"));
      card.classList.add("selected");
      signaturePanel.setAttribute("aria-disabled", "false");
      signaturePanel.scrollIntoView({ behavior: "smooth" });
    });

    candidateGrid.appendChild(card);
  });
}

function unlockBallot(formData) {
  voterProfile = Object.fromEntries(formData.entries());
  const allowed = loadAllowedIds();
  const voterId = (voterProfile.voterId || "").toUpperCase().trim();
  if (!allowed.includes(voterId)) {
    alert("This Student ID is not on the allowed list.");
    return;
  }
  ballotPanel.setAttribute("aria-disabled", "false");
  ballotPanel.scrollIntoView({ behavior: "smooth" });
}

function resizeCanvas() {
  const ratio = Math.max(window.devicePixelRatio || 1, 1);
  const { width, height } = signatureCanvas.getBoundingClientRect();
  signatureCanvas.width = width * ratio;
  signatureCanvas.height = height * ratio;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(ratio, ratio);
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = "#0a0f1a";
}

function startDrawing(event) {
  if (signaturePanel.getAttribute("aria-disabled") === "true") return;
  isDrawing = true;
  hasSignature = true;
  ctx.beginPath();
  ctx.moveTo(getX(event), getY(event));
}

function draw(event) {
  if (!isDrawing) return;
  ctx.lineTo(getX(event), getY(event));
  ctx.stroke();
}

function stopDrawing() {
  isDrawing = false;
}

function getX(event) {
  const rect = signatureCanvas.getBoundingClientRect();
  return (event.touches ? event.touches[0].clientX : event.clientX) - rect.left;
}

function getY(event) {
  const rect = signatureCanvas.getBoundingClientRect();
  return (event.touches ? event.touches[0].clientY : event.clientY) - rect.top;
}

function clearPad() {
  ctx.clearRect(0, 0, signatureCanvas.width, signatureCanvas.height);
  hasSignature = false;
}

function addLedgerEntry(entry) {
  const entries = JSON.parse(localStorage.getItem("vote-ledger") || "[]");
  entries.unshift(entry);
  localStorage.setItem("vote-ledger", JSON.stringify(entries));
  renderLedger();
}

function renderLedger() {
  const entries = JSON.parse(localStorage.getItem("vote-ledger") || "[]");
  ledger.innerHTML = "";

  if (entries.length === 0) {
    ledger.innerHTML = "<p>No votes recorded yet.</p>";
    return;
  }

  entries.forEach((entry) => {
    const item = document.createElement("div");
    item.className = "ledger-item";
    item.innerHTML = `
      <strong>${entry.name}</strong>
      <span>${entry.voterId}</span>
      <span>${entry.district}</span>
      <span>${entry.candidate}</span>
      <span>${entry.time}</span>
    `;
    ledger.appendChild(item);
  });
}

function setReceipt(entry) {
  document.querySelector("#receiptName").textContent = entry.name;
  document.querySelector("#receiptMeta").textContent = `${entry.voterId} · ${entry.district}`;
  document.querySelector("#receiptCandidate").textContent = entry.candidate;
  document.querySelector("#receiptTime").textContent = entry.time;
  receiptPanel.setAttribute("aria-disabled", "false");
  receiptPanel.scrollIntoView({ behavior: "smooth" });
}

function handleSubmitVote() {
  if (!voterProfile) {
    alert("Please enter your voter credentials first.");
    return;
  }
  if (!selectedCandidate) {
    alert("Please select a candidate.");
    return;
  }
  if (!hasSignature) {
    alert("Please add your signature before submitting.");
    return;
  }

  const entry = {
    name: voterProfile.name,
    voterId: voterProfile.voterId,
    district: voterProfile.district,
    candidate: selectedCandidate.name,
    time: new Date().toLocaleString(),
  };

  addLedgerEntry(entry);
  setReceipt(entry);
}

function observeFadeIns() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  document.querySelectorAll(".fade-in").forEach((el) => observer.observe(el));
}

window.addEventListener("resize", resizeCanvas);

signatureCanvas.addEventListener("mousedown", startDrawing);
signatureCanvas.addEventListener("mousemove", draw);
signatureCanvas.addEventListener("mouseup", stopDrawing);
signatureCanvas.addEventListener("mouseleave", stopDrawing);

signatureCanvas.addEventListener("touchstart", startDrawing, { passive: true });
signatureCanvas.addEventListener("touchmove", draw, { passive: true });
signatureCanvas.addEventListener("touchend", stopDrawing);

clearSignature.addEventListener("click", clearPad);
submitVote.addEventListener("click", handleSubmitVote);

authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(authForm);
  unlockBallot(formData);
});

renderCandidates();
renderLedger();
resizeCanvas();
observeFadeIns();

function loadAllowedIds() {
  return DEFAULT_ALLOWED.map((id) => String(id || "").toUpperCase().trim()).filter(Boolean);
}
