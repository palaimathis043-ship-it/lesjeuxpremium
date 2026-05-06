const toast = document.querySelector(".toast");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2600);
}

function readBest(key) {
  return Number(localStorage.getItem(key) || 0);
}

function saveBest(key, value) {
  localStorage.setItem(key, String(value));
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-game]");

  if (button) {
    const name = button.dataset.game;
    showToast(`${name} arrive dans la prochaine selection.`);
  }
});

function setupNeonRush() {
  const neonGame = document.querySelector("[data-neon-game]");

  if (!neonGame) {
    return;
  }

  const bestKey = "les-jeux-premium-neon-rush-best";
  const stage = neonGame.querySelector("[data-stage]");
  const target = neonGame.querySelector("[data-target]");
  const overlay = neonGame.querySelector("[data-overlay]");
  const startButton = neonGame.querySelector("[data-start-game]");
  const scoreValue = neonGame.querySelector("[data-score]");
  const timeValue = neonGame.querySelector("[data-time]");
  const comboValue = neonGame.querySelector("[data-combo]");
  const bestValue = neonGame.querySelector("[data-best]");

  let score = 0;
  let time = 30;
  let combo = 1;
  let running = false;
  let timer;
  let bestScore = readBest(bestKey);

  bestValue.textContent = bestScore;

  function updateHud() {
    scoreValue.textContent = score;
    timeValue.textContent = time;
    comboValue.textContent = `x${combo}`;
    bestValue.textContent = bestScore;
  }

  function moveTarget() {
    const targetSize = target.offsetWidth || 72;
    const stageBox = stage.getBoundingClientRect();
    const padding = targetSize / 2 + 12;
    const x = padding + Math.random() * Math.max(1, stageBox.width - padding * 2);
    const y = padding + Math.random() * Math.max(1, stageBox.height - padding * 2);

    target.style.left = `${x}px`;
    target.style.top = `${y}px`;
  }

  function endGame() {
    running = false;
    clearInterval(timer);
    target.classList.remove("is-active");

    if (score > bestScore) {
      bestScore = score;
      saveBest(bestKey, bestScore);
      showToast(`Nouveau record Neon Rush : ${bestScore} points.`);
    }

    overlay.querySelector("strong").textContent = "Partie terminee";
    overlay.querySelector("span").textContent = `Score final : ${score}. Record : ${bestScore}.`;
    startButton.textContent = "Rejouer";
    overlay.classList.add("is-visible");
    updateHud();
  }

  function startGame() {
    score = 0;
    time = 30;
    combo = 1;
    running = true;
    overlay.classList.remove("is-visible");
    target.classList.add("is-active");
    updateHud();
    moveTarget();

    clearInterval(timer);
    timer = setInterval(() => {
      time -= 1;
      updateHud();

      if (time <= 0) {
        endGame();
      }
    }, 1000);
  }

  startButton.addEventListener("click", startGame);

  target.addEventListener("click", () => {
    if (!running) {
      return;
    }

    score += 100 * combo;
    combo = Math.min(combo + 1, 9);
    updateHud();
    moveTarget();
  });
}

function setupVaultBreaker() {
  const game = document.querySelector("[data-vault-game]");

  if (!game) {
    return;
  }

  const bestKey = "les-jeux-premium-vault-breaker-best";
  const dial = game.querySelector(".vault-dial");
  const action = game.querySelector("[data-vault-action]");
  const readout = game.querySelector("[data-vault-readout]");
  const scoreValue = game.querySelector("[data-vault-score]");
  const locksValue = game.querySelector("[data-vault-locks]");
  const comboValue = game.querySelector("[data-vault-combo]");
  const bestValue = game.querySelector("[data-vault-best]");

  let score = 0;
  let locks = 0;
  let combo = 1;
  let angle = 210;
  let speed = 2.7;
  let running = false;
  let rafId;
  let best = readBest(bestKey);

  bestValue.textContent = best;

  function updateHud() {
    scoreValue.textContent = score;
    locksValue.textContent = `${locks}/12`;
    comboValue.textContent = `x${combo}`;
    bestValue.textContent = best;
  }

  function animate() {
    if (!running) {
      return;
    }

    angle = (angle + speed) % 360;
    dial.style.setProperty("--scanner-angle", `${angle}deg`);
    rafId = requestAnimationFrame(animate);
  }

  function finish() {
    running = false;
    cancelAnimationFrame(rafId);
    action.textContent = "Rejouer";

    if (score > best) {
      best = score;
      saveBest(bestKey, best);
      showToast(`Nouveau record Vault Breaker : ${best} points.`);
    }

    readout.textContent = `Termine : ${score} points. Record : ${best}.`;
    updateHud();
  }

  function start() {
    score = 0;
    locks = 0;
    combo = 1;
    angle = 210;
    speed = 2.7;
    running = true;
    action.textContent = "Percer";
    readout.textContent = "Frappe la zone doree.";
    updateHud();
    cancelAnimationFrame(rafId);
    animate();
  }

  function strike() {
    const distance = Math.min(Math.abs(angle), 360 - Math.abs(angle));
    let points = 0;

    if (distance <= 8) {
      points = 450;
      readout.textContent = "Parfait.";
    } else if (distance <= 18) {
      points = 260;
      readout.textContent = "Ouverture nette.";
    } else if (distance <= 34) {
      points = 110;
      readout.textContent = "Ca passe.";
    } else {
      combo = 1;
      readout.textContent = "Rate. Reprends le rythme.";
      updateHud();
      return;
    }

    score += points * combo;
    combo = Math.min(combo + 1, 8);
    locks += 1;
    speed += 0.22;
    updateHud();

    if (locks >= 12) {
      finish();
    }
  }

  action.addEventListener("click", () => {
    if (!running) {
      start();
      return;
    }

    strike();
  });

  updateHud();
}

function setupMirrorGrid() {
  const game = document.querySelector("[data-mirror-game]");

  if (!game) {
    return;
  }

  const bestKey = "les-jeux-premium-mirror-grid-best";
  const board = game.querySelector("[data-mirror-board]");
  const startButton = game.querySelector("[data-mirror-start]");
  const status = game.querySelector("[data-mirror-status]");
  const levelValue = game.querySelector("[data-mirror-level]");
  const scoreValue = game.querySelector("[data-mirror-score]");
  const stepValue = game.querySelector("[data-mirror-step]");
  const bestValue = game.querySelector("[data-mirror-best]");

  let sequence = [];
  let inputIndex = 0;
  let level = 1;
  let score = 0;
  let accepting = false;
  let best = readBest(bestKey);

  bestValue.textContent = best;

  for (let index = 0; index < 9; index += 1) {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "mirror-tile";
    tile.dataset.tile = String(index);
    tile.setAttribute("aria-label", `Case ${index + 1}`);
    board.append(tile);
  }

  const tiles = [...board.querySelectorAll(".mirror-tile")];

  function updateHud() {
    levelValue.textContent = level;
    scoreValue.textContent = score;
    stepValue.textContent = `${inputIndex}/${sequence.length}`;
    bestValue.textContent = best;
  }

  function lightTile(index) {
    tiles[index].classList.add("is-lit");
    setTimeout(() => {
      tiles[index].classList.remove("is-lit");
    }, 360);
  }

  function playSequence() {
    accepting = false;
    inputIndex = 0;
    updateHud();
    status.textContent = "Observe.";

    sequence.forEach((tileIndex, index) => {
      setTimeout(() => lightTile(tileIndex), 620 * index + 260);
    });

    setTimeout(() => {
      accepting = true;
      status.textContent = "A toi.";
    }, 620 * sequence.length + 260);
  }

  function nextLevel() {
    level += 1;
    score += 250 + sequence.length * 80;
    sequence.push(Math.floor(Math.random() * 9));
    updateHud();
    playSequence();
  }

  function endGame() {
    accepting = false;
    startButton.textContent = "Rejouer";

    if (score > best) {
      best = score;
      saveBest(bestKey, best);
      showToast(`Nouveau record Mirror Grid : ${best} points.`);
    }

    status.textContent = `Partie terminee. Score : ${score}.`;
    updateHud();
  }

  function start() {
    sequence = [Math.floor(Math.random() * 9)];
    inputIndex = 0;
    level = 1;
    score = 0;
    startButton.textContent = "Rejouer";
    updateHud();
    playSequence();
  }

  board.addEventListener("click", (event) => {
    const tile = event.target.closest("[data-tile]");

    if (!tile || !accepting) {
      return;
    }

    const value = Number(tile.dataset.tile);
    lightTile(value);

    if (value !== sequence[inputIndex]) {
      endGame();
      return;
    }

    inputIndex += 1;
    updateHud();

    if (inputIndex === sequence.length) {
      accepting = false;
      status.textContent = "Niveau valide.";
      setTimeout(nextLevel, 700);
    }
  });

  startButton.addEventListener("click", start);
  updateHud();
}

function setupPrismMatch() {
  const game = document.querySelector("[data-prism-game]");

  if (!game) {
    return;
  }

  const bestKey = "les-jeux-premium-prism-match-best";
  const colors = [
    { name: "Or", value: "#d7b46a" },
    { name: "Cyan", value: "#68d8d6" },
    { name: "Corail", value: "#e46d57" },
    { name: "Violet", value: "#8c7dff" },
  ];
  const board = game.querySelector("[data-prism-board]");
  const startButton = game.querySelector("[data-prism-start]");
  const targetValue = game.querySelector("[data-prism-target]");
  const scoreValue = game.querySelector("[data-prism-score]");
  const timeValue = game.querySelector("[data-prism-time]");
  const comboValue = game.querySelector("[data-prism-combo]");
  const bestValue = game.querySelector("[data-prism-best]");

  let score = 0;
  let time = 45;
  let combo = 1;
  let running = false;
  let targetColor = colors[0];
  let timer;
  let best = readBest(bestKey);

  colors.forEach((color) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "prism-tile";
    tile.dataset.color = color.name;
    tile.style.background = color.value;
    tile.style.color = "#101116";
    tile.textContent = color.name;
    board.append(tile);
  });

  const tiles = [...board.querySelectorAll(".prism-tile")];
  bestValue.textContent = best;

  function updateHud() {
    scoreValue.textContent = score;
    timeValue.textContent = time;
    comboValue.textContent = `x${combo}`;
    bestValue.textContent = best;
  }

  function chooseTarget() {
    targetColor = colors[Math.floor(Math.random() * colors.length)];
    targetValue.textContent = targetColor.name;
    targetValue.style.color = targetColor.value;

    tiles.forEach((tile) => {
      tile.classList.toggle("is-correct", tile.dataset.color === targetColor.name);
    });
  }

  function endGame() {
    running = false;
    clearInterval(timer);
    startButton.textContent = "Rejouer";

    if (score > best) {
      best = score;
      saveBest(bestKey, best);
      showToast(`Nouveau record Prism Match : ${best} points.`);
    } else {
      showToast(`Prism Match termine : ${score} points.`);
    }

    updateHud();
  }

  function start() {
    score = 0;
    time = 45;
    combo = 1;
    running = true;
    startButton.textContent = "En cours";
    updateHud();
    chooseTarget();

    clearInterval(timer);
    timer = setInterval(() => {
      time -= 1;
      updateHud();

      if (time <= 0) {
        endGame();
      }
    }, 1000);
  }

  board.addEventListener("click", (event) => {
    const tile = event.target.closest("[data-color]");

    if (!tile || !running) {
      return;
    }

    if (tile.dataset.color === targetColor.name) {
      score += 120 * combo;
      combo = Math.min(combo + 1, 10);
      chooseTarget();
    } else {
      combo = 1;
      score = Math.max(0, score - 80);
    }

    updateHud();
  });

  startButton.addEventListener("click", () => {
    if (!running) {
      start();
    }
  });

  chooseTarget();
  updateHud();
}

setupNeonRush();
setupVaultBreaker();
setupMirrorGrid();
setupPrismMatch();
