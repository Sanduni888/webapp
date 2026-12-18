// --- Custom Vector Mushroom & Grass Sprites ---
const SVG_SPRITES = {
  chanterelle: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="56" rx="16" ry="4" fill="rgba(0,0,0,0.35)"/>
      <path d="M25 28 L23 52 C23 55, 41 55, 41 52 L39 28 Z" fill="#fcd34d" stroke="#78350f" stroke-width="2.5"/>
      <path d="M10 22 Q18 32, 32 30 Q46 32, 54 22 Q44 12, 32 15 Q20 12, 10 22 Z" fill="#f59e0b" stroke="#78350f" stroke-width="2.5"/>
      <path d="M22 28 L25 38 M32 30 L32 40 M42 28 L39 38" stroke="#b45309" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
  button: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="56" rx="15" ry="4" fill="rgba(0,0,0,0.35)"/>
      <rect x="25" y="32" width="14" height="21" rx="5" fill="#e2e8f0" stroke="#334155" stroke-width="2.5"/>
      <path d="M14 34 C14 14, 50 14, 50 34 Z" fill="#ffffff" stroke="#334155" stroke-width="2.5"/>
      <ellipse cx="26" cy="22" rx="5" ry="2.5" fill="#f1f5f9"/>
    </svg>`,
  toadstool: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="56" rx="16" ry="4" fill="rgba(0,0,0,0.35)"/>
      <path d="M26 32 L24 53 C24 56, 40 56, 40 53 L38 32 Z" fill="#fef3c7" stroke="#7f1d1d" stroke-width="2.5"/>
      <path d="M22 39 Q32 43, 42 39" fill="none" stroke="#991b1b" stroke-width="2"/>
      <path d="M10 33 C10 12, 54 12, 54 33 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/>
      <circle cx="22" cy="23" r="3.5" fill="#ffffff"/>
      <circle cx="33" cy="18" r="4" fill="#ffffff"/>
      <circle cx="43" cy="25" r="3" fill="#ffffff"/>
      <circle cx="31" cy="28" r="2.5" fill="#ffffff"/>
    </svg>`,
  picked: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="52" rx="18" ry="6" fill="#064e3b" opacity="0.7"/>
      <path d="M32 50 C24 40, 16 38, 12 42 C18 46, 24 48, 32 50 Z" fill="#4ade80"/>
      <path d="M32 50 C40 40, 48 38, 52 42 C46 46, 40 48, 32 50 Z" fill="#22c55e"/>
      <path d="M32 50 C30 38, 28 30, 32 24 C36 30, 34 38, 32 50 Z" fill="#86efac"/>
    </svg>`
};

// Render Field Guide Icons on Start Screen
document.getElementById("guide-chanterelle").innerHTML = SVG_SPRITES.chanterelle;
document.getElementById("guide-button").innerHTML = SVG_SPRITES.button;
document.getElementById("guide-toadstool").innerHTML = SVG_SPRITES.toadstool;

// --- Custom Forager + Basket Cursor Tracking ---
const playerCursor = document.getElementById("player-cursor");
window.addEventListener("mousemove", (e) => {
  playerCursor.style.left = `${e.clientX}px`;
  playerCursor.style.top = `${e.clientY}px`;
});

window.addEventListener("mousedown", () => {
  playerCursor.classList.add("pluck-bounce");
  setTimeout(() => playerCursor.classList.remove("pluck-bounce"), 160);
});

// --- Generate Falling Forest Leaves Continuously ---
function initFallingLeaves() {
  const container = document.getElementById("falling-leaves-layer");
  const leafColors = ["#f59e0b", "#ea580c", "#eab308", "#84cc16", "#d97706"];

  for (let i = 0; i < 28; i++) {
    const leaf = document.createElement("div");
    leaf.className = "leaf";
    const size = 14 + Math.random() * 14;
    const color = leafColors[i % leafColors.length];

    leaf.style.left = `${Math.random() * 100}%`;
    leaf.style.width = `${size}px`;
    leaf.style.height = `${size}px`;
    leaf.style.animationDuration = `${7 + Math.random() * 9}s`;
    leaf.style.animationDelay = `-${Math.random() * 12}s`;

    leaf.innerHTML = `
      <svg viewBox="0 0 32 32" width="${size}" height="${size}">
        <path d="M4 28 C6 12, 18 4, 28 4 C28 14, 20 26, 4 28 Z" fill="${color}" stroke="#451a03" stroke-width="1.5"/>
        <path d="M4 28 L24 8" stroke="#451a03" stroke-width="1.2"/>
      </svg>
    `;
    container.appendChild(leaf);
  }
}
initFallingLeaves();

// --- Game State ---
const gameState = {
  playerName: "Forager",
  score: 0,
  moves: 0,
  targetScore: 50
};

const MUSHROOM_TYPES = [
  { key: "chanterelle", name: "Chanterelle", points: 5, label: "Golden Cap" },
  { key: "button", name: "Button", points: 3, label: "White Cap" },
  { key: "toadstool", name: "Toadstool", points: -5, label: "Red Spotted" }
];

// --- Screen Management ---
const screens = {
  age: document.getElementById("screen-age"),
  minor: document.getElementById("screen-minor"),
  win: document.getElementById("screen-win")
};

function showOverlay(key) {
  Object.values(screens).forEach((el) => el.classList.remove("active"));
  if (key && screens[key]) {
    screens[key].classList.add("active");
    document.body.classList.remove("playing-mode");
  } else {
    document.body.classList.add("playing-mode");
  }
}

// --- 1. Age Gate API Call ---
document.getElementById("age-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const nameVal = document.getElementById("player-name").value.trim();
  const ageVal = document.getElementById("player-age").value;

  gameState.playerName = nameVal || "Forager";

  const response = await fetch("/api/verify-age", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ age: ageVal })
  });
  const result = await response.json();

  if (result.allowed) {
    startNewGame();
  } else {
    document.getElementById("minor-message").textContent = result.message;
    showOverlay("minor");
  }
});

document.getElementById("btn-try-again").addEventListener("click", () => {
  document.getElementById("player-age").value = "";
  showOverlay("age");
});

// --- 2. Scatter Mushrooms Across the Forest Floor (Guaranteed 50+ Points Visible) ---
function startNewGame() {
  gameState.score = 0;
  gameState.moves = 0;
  document.getElementById("hud-name").textContent = gameState.playerName;
  document.getElementById("game-hud").classList.remove("hidden");
  showOverlay(null);
  updateHUD();
  scatterMushroomsOnGround();
}

function scatterMushroomsOnGround() {
  const ground = document.getElementById("mushroom-ground-layer");
  ground.innerHTML = "";

  // Guaranteed pool of 18 mushrooms visible at once:
  // 8 Chanterelles (+40 pts) + 6 Button Mushrooms (+18 pts) = 58 edible points available on screen,
  // plus 4 Poison Toadstools (-20 pts) as hazards!
  const mushroomPool = [
    ...Array(8).fill(MUSHROOM_TYPES[0]),
    ...Array(6).fill(MUSHROOM_TYPES[1]),
    ...Array(4).fill(MUSHROOM_TYPES[2])
  ];

  // Shuffle the pool randomly
  for (let i = mushroomPool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mushroomPool[i], mushroomPool[j]] = [mushroomPool[j], mushroomPool[i]];
  }

  // Distribute across a jittered 6x3 woodland grid so all 18 are cleanly visible without overlapping
  const cols = 6;
  const rows = 3;

  mushroomPool.forEach((mushroom, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);

    const cellWidth = 90 / cols;
    const cellHeight = 82 / rows;

    const x = 5 + col * cellWidth + (0.2 + Math.random() * 0.6) * cellWidth;
    const y = 8 + row * cellHeight + (0.2 + Math.random() * 0.6) * cellHeight;
    const scale = 0.85 + (y / 100) * 0.3;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ground-mushroom";
    btn.style.left = `${x}%`;
    btn.style.top = `${y}%`;
    btn.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(2)})`;
    btn.innerHTML = `
      ${SVG_SPRITES[mushroom.key]}
      <span class="mush-tag">${mushroom.label}</span>
    `;

    btn.addEventListener("click", (e) => pluckGroundMushroom(e, btn, mushroom));
    ground.appendChild(btn);
  });
}

function pluckGroundMushroom(event, btn, mushroom) {
  if (btn.classList.contains("picked")) return;

  btn.classList.add("picked");
  gameState.moves += 1;
  gameState.score += mushroom.points;

  const sign = mushroom.points > 0 ? `+${mushroom.points}` : `${mushroom.points}`;
  btn.innerHTML = `
    ${SVG_SPRITES.picked}
    <span class="mush-tag">${sign} pts</span>
  `;

  spawnScorePopup(event.clientX, event.clientY, sign, mushroom.points > 0);

  const banner = document.getElementById("feedback-banner");
  if (mushroom.points > 0) {
    banner.textContent = `Plucked ${mushroom.name}! ${sign} points added to your basket.`;
    banner.style.background = "rgba(220, 252, 231, 0.95)";
    banner.style.color = "#14532d";
    banner.style.borderColor = "#86efac";
  } else {
    banner.textContent = `Poisonous ${mushroom.name}! ${sign} points lost.`;
    banner.style.background = "rgba(254, 226, 226, 0.95)";
    banner.style.color = "#991b1b";
    banner.style.borderColor = "#fca5a5";
  }

  updateHUD();

  // If the player clicked toadstools and ran out of edible points on screen, sprout a fresh batch
  const unpicked = document.querySelectorAll(".ground-mushroom:not(.picked)").length;
  if (unpicked === 0 && gameState.score < gameState.targetScore) {
    setTimeout(() => {
      banner.textContent = "Fresh mushrooms sprouted across the forest floor!";
      scatterMushroomsOnGround();
    }, 650);
  }
}

function spawnScorePopup(x, y, text, isPositive) {
  const pop = document.createElement("div");
  pop.className = `score-pop ${isPositive ? "plus" : "minus"}`;
  pop.textContent = text;
  pop.style.left = `${x}px`;
  pop.style.top = `${y - 10}px`;
  document.body.appendChild(pop);
  setTimeout(() => pop.remove(), 950);
}

function updateHUD() {
  document.getElementById("hud-score").textContent = gameState.score;
  document.getElementById("hud-moves").textContent = gameState.moves;

  const pct = Math.max(0, Math.min(100, (gameState.score / gameState.targetScore) * 100));
  document.getElementById("score-fill").style.width = `${pct}%`;

  const gateBtn = document.getElementById("btn-exit-forest");
  const gateLabel = document.getElementById("gate-label");

  if (gameState.score >= gameState.targetScore) {
    gateBtn.disabled = false;
    gateBtn.className = "forest-gate unlocked";
    gateLabel.innerHTML = "<strong>EXIT GATE OPEN!</strong><span>Click here to escape</span>";
  } else {
    gateBtn.disabled = true;
    gateBtn.className = "forest-gate locked";
    const needed = gameState.targetScore - gameState.score;
    gateLabel.innerHTML = `<strong>EXIT GATE LOCKED</strong><span>Need ${needed} more pts</span>`;
  }
}

// --- 3. Escape Forest & Save Score to Server JSON ---
document.getElementById("btn-exit-forest").addEventListener("click", async () => {
  if (gameState.score < gameState.targetScore) return;

  document.getElementById("win-name").textContent = gameState.playerName;
  document.getElementById("win-score").textContent = gameState.score;
  document.getElementById("win-moves").textContent = gameState.moves;

  const response = await fetch("/api/scores", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: gameState.playerName,
      score: gameState.score,
      moves: gameState.moves
    })
  });
  const data = await response.json();
  renderLeaderboard(data.leaderboard || []);
  showOverlay("win");
});

function renderLeaderboard(entries) {
  const list = document.getElementById("leaderboard-list");
  list.innerHTML = "";
  entries.forEach((entry, idx) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span>#${idx + 1} <strong>${entry.name}</strong> &bull; ${entry.moves} picks</span>
      <span><strong>${entry.score} pts</strong></span>
    `;
    list.appendChild(li);
  });
}

document.getElementById("btn-play-again").addEventListener("click", () => {
  document.getElementById("game-hud").classList.add("hidden");
  showOverlay("age");
});
