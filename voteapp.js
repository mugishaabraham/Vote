const candidates = [
  {
    id: "c1",
    name: "Dieu Aime Mugisha",
    role: "Doyen",
    focus: "Education & Entertainment",
    party: "S5 PCM",
  },
  {
    id: "c2",
    name: "Roseline Meroxy",
    role: "Doyenne",
    focus: "Social activity boosting & Entertainment",
    party: "S5 MCB",
  },
  {
    id: "c3",
    name: "Bruce Mbuto",
    role: "Doyen",
    focus: "Sports improvement & Entertainment",
    party: "S5 MPC",
  },
  {
    id: "c4",
    name: "Ines Teta",
    role: "Doyenne",
    focus: "Focus on improving the quality of education and social activities",
    party: "S5 PCB",
  },
];

const STORAGE_KEY = "voteapp-ledger";

const authForm = document.querySelector("#authForm");
const ballotPanel = document.querySelector("#ballot");
const signaturePanel = document.querySelector("#signature");
const receiptPanel = document.querySelector("#receipt");
const candidateGrid = document.querySelector("#candidateGrid");
const ledger = document.querySelector("#ledger");
const clearSignature = document.querySelector("#clearSignature");
const submitVote = document.querySelector("#submitVote");
const clearLedger = document.querySelector("#clearLedger");
const signatureCanvas = document.querySelector("#signatureCanvas");
const ctx = signatureCanvas.getContext("2d");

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

function setPanelEnabled(panel, enabled) {
  panel.setAttribute("aria-disabled", enabled ? "false" : "true");
}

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
      document
        .querySelectorAll(".candidate")
        .forEach((item) => item.classList.remove("selected"));
      card.classList.add("selected");
      setPanelEnabled(signaturePanel, true);
      signaturePanel.scrollIntoView({ behavior: "smooth" });
    });

    candidateGrid.appendChild(card);
  });
}

function unlockBallot(formData) {
  voterProfile = Object.fromEntries(formData.entries());
  setPanelEnabled(ballotPanel, true);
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

function getPoint(event) {
  const rect = signatureCanvas.getBoundingClientRect();
  const source = event.touches ? event.touches[0] : event;
  return {
    x: source.clientX - rect.left,
    y: source.clientY - rect.top,
  };
}

function startDrawing(event) {
  if (signaturePanel.getAttribute("aria-disabled") === "true") return;
  isDrawing = true;
  hasSignature = true;
  const point = getPoint(event);
  ctx.beginPath();
  ctx.moveTo(point.x, point.y);
}

function draw(event) {
  if (!isDrawing) return;
  const point = getPoint(event);
  ctx.lineTo(point.x, point.y);
  ctx.stroke();
}

function stopDrawing() {
  isDrawing = false;
}

function clearPad() {
  ctx.clearRect(0, 0, signatureCanvas.width, signatureCanvas.height);
  hasSignature = false;
}

function addLedgerEntry(entry) {
  const entries = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  entries.unshift(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  renderLedger();
}

function renderLedger() {
  const entries = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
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
  document.querySelector("#receiptMeta").textContent = `${entry.voterId} · ${entry.district} · ${entry.phone}`;
  document.querySelector("#receiptCandidate").textContent = entry.candidate;
  document.querySelector("#receiptTime").textContent = entry.time;
  setPanelEnabled(receiptPanel, true);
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
    phone: voterProfile.phone,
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
if (clearLedger) {
  clearLedger.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    renderLedger();
  });
}

authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(authForm);
  unlockBallot(formData);
});

renderCandidates();
renderLedger();
resizeCanvas();
observeFadeIns();
