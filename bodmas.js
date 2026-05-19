const missions = [
  {
    expression: ["8", "+", "3", "×", "(", "12", "-", "7", ")"],
    answer: 23,
    steps: [
      { choice: "12 - 7", parts: ["12", "-", "7"], result: "5", next: ["8", "+", "3", "×", "5"] },
      { choice: "3 × 5", parts: ["3", "×", "5"], result: "15", next: ["8", "+", "15"] },
      { choice: "8 + 15", parts: ["8", "+", "15"], result: "23", next: ["23"] }
    ]
  },
  {
    expression: ["36", "÷", "(", "6", "+", "3", ")", "×", "2"],
    answer: 8,
    steps: [
      { choice: "6 + 3", parts: ["6", "+", "3"], result: "9", next: ["36", "÷", "9", "×", "2"] },
      { choice: "36 ÷ 9", parts: ["36", "÷", "9"], result: "4", next: ["4", "×", "2"] },
      { choice: "4 × 2", parts: ["4", "×", "2"], result: "8", next: ["8"] }
    ]
  },
  {
    expression: ["48", "÷", "(", "3", "+", "5", ")", "×", "2"],
    answer: 12,
    steps: [
      { choice: "3 + 5", parts: ["3", "+", "5"], result: "8", next: ["48", "÷", "8", "×", "2"] },
      { choice: "48 ÷ 8", parts: ["48", "÷", "8"], result: "6", next: ["6", "×", "2"] },
      { choice: "6 × 2", parts: ["6", "×", "2"], result: "12", next: ["12"] }
    ]
  },
  {
    expression: ["7", "×", "(", "6", "-", "2", ")", "-", "5"],
    answer: 23,
    steps: [
      { choice: "6 - 2", parts: ["6", "-", "2"], result: "4", next: ["7", "×", "4", "-", "5"] },
      { choice: "7 × 4", parts: ["7", "×", "4"], result: "28", next: ["28", "-", "5"] },
      { choice: "28 - 5", parts: ["28", "-", "5"], result: "23", next: ["23"] }
    ]
  },
  {
    expression: ["9", "+", "(", "5", "×", "4", ")", "-", "6"],
    answer: 23,
    steps: [
      { choice: "5 × 4", parts: ["5", "×", "4"], result: "20", next: ["9", "+", "20", "-", "6"] },
      { choice: "9 + 20", parts: ["9", "+", "20"], result: "29", next: ["29", "-", "6"] },
      { choice: "29 - 6", parts: ["29", "-", "6"], result: "23", next: ["23"] }
    ]
  },
  {
    expression: ["60", "-", "12", "÷", "3", "×", "4"],
    answer: 44,
    steps: [
      { choice: "12 ÷ 3", parts: ["12", "÷", "3"], result: "4", next: ["60", "-", "4", "×", "4"] },
      { choice: "4 × 4", parts: ["4", "×", "4"], result: "16", next: ["60", "-", "16"] },
      { choice: "60 - 16", parts: ["60", "-", "16"], result: "44", next: ["44"] }
    ]
  }
];

const decoys = [
  "8 + 3",
  "12 - 3",
  "6 + 4",
  "3 × 4",
  "48 ÷ 3",
  "7 - 5",
  "9 + 5",
  "60 - 12",
  "5 - 6"
];

const expressionEl = document.querySelector("#expression");
const stepBadge = document.querySelector("#stepBadge");
const calculationReveal = document.querySelector("#calculationReveal");
const targetsEl = document.querySelector("#targets");
const messageEl = document.querySelector("#message");
const funReactionEl = document.querySelector("#funReaction");
const finalAnswerEl = document.querySelector("#finalAnswer");
const celebrationEl = document.querySelector("#celebration");
const scoreEl = document.querySelector("#score");
const streakEl = document.querySelector("#streak");
const timerEl = document.querySelector("#timer");
const livesEl = document.querySelector("#lives");
const missionNumberEl = document.querySelector("#missionNumber");
const progressText = document.querySelector("#progressText");
const progressBar = document.querySelector("#progressBar");
const newRoundBtn = document.querySelector("#newRoundBtn");

let run = [];
let currentMission = 0;
let currentMove = 0;
let currentTokens = [];
let score = 0;
let streak = 0;
let lives = 3;
let secondsLeft = 60;
let timerId = null;

const correctReactions = [
  "💥 Boom. Number ninja move.",
  "🔓 Clean hit. The math door opened.",
  "🏆 That step just surrendered.",
  "⭐ Sharp choice. Gold star energy.",
  "⚡ Operation defeated."
];

const wrongReactions = [
  "🍌 Tiny math banana peel.",
  "⏳ Close, but BODMAS said wait.",
  "🚦 That move tried to jump the queue.",
  "🧐 Not that one yet.",
  "💨 The expression dodged it."
];

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function startRun() {
  stopTimer();
  run = shuffle(missions).slice(0, 5);
  currentMission = 0;
  currentMove = 0;
  score = 0;
  streak = 0;
  lives = 3;
  secondsLeft = 60;
  celebrationEl.classList.remove("show");
  updateStats();
  loadMission();
  startTimer();
}

function updateStats() {
  scoreEl.textContent = String(score);
  streakEl.textContent = String(streak);
  timerEl.textContent = String(secondsLeft);
  livesEl.textContent = String(lives);
  progressText.textContent = `${currentMission} / ${run.length}`;
  progressBar.style.width = `${(currentMission / run.length) * 100}%`;
  timerEl.closest(".timer-clock").classList.toggle("timer-low", secondsLeft <= 10);
}

function loadMission() {
  if (lives <= 0) {
    stopTimer();
    finishRun("Run over. Press New Run.");
    return;
  }

  if (currentMission >= run.length) {
    stopTimer();
    finishRun("Run complete. Nice work.");
    return;
  }

  const mission = run[currentMission];
  currentMove = 0;
  currentTokens = [...mission.expression];
  missionNumberEl.textContent = String(currentMission + 1);
  finalAnswerEl.textContent = "Answer: ?";
  messageEl.textContent = "Choose the next move.";
  setReaction("");
  calculationReveal.textContent = "Pick a move to calculate it.";
  calculationReveal.classList.remove("show");
  renderExpression();
  renderTargets();
  updateStats();
}

function renderExpression(highlightParts = []) {
  expressionEl.innerHTML = "";
  const highlightStart = findSequence(currentTokens, highlightParts);

  currentTokens.forEach((part, index) => {
    const token = document.createElement("span");
    token.className = "token";
    if (["+", "-", "×", "÷"].includes(part)) token.classList.add("operator");
    if (["(", ")"].includes(part)) token.classList.add("bracket");
    if (highlightStart >= 0 && index >= highlightStart && index < highlightStart + highlightParts.length) {
      token.classList.add("selected");
    }
    token.textContent = part;
    expressionEl.append(token);
  });
}

function renderSolvedExpression(resultParts, resultIndex, collapsedCount = 0) {
  expressionEl.innerHTML = "";

  resultParts.forEach((part, index) => {
    const token = document.createElement("span");
    token.className = "token";
    if (["+", "-", "×", "÷"].includes(part)) token.classList.add("operator");
    if (["(", ")"].includes(part)) token.classList.add("bracket");
    if (index === resultIndex) token.classList.add("new-result");
    if (index > resultIndex && collapsedCount > 0) {
      token.classList.add("slide-fill");
      token.style.setProperty("--slide-distance", `${collapsedCount * 64}px`);
    }
    token.textContent = part;
    expressionEl.append(token);
  });
}

function renderTargets() {
  const mission = run[currentMission];
  const step = mission.steps[currentMove];
  stepBadge.textContent = `Step ${currentMove + 1} of ${playableSteps(mission)}`;
  expressionEl.classList.remove("success", "miss");
  expressionEl.classList.remove("solving");
  calculationReveal.classList.remove("show");
  targetsEl.classList.remove("is-paused");
  const choices = [step.choice];

  while (choices.length < 3) {
    const pool = Math.random() > 0.45 ? mission.steps.map((item) => item.choice) : decoys;
    const candidate = pool[Math.floor(Math.random() * pool.length)];
    if (!choices.includes(candidate)) choices.push(candidate);
  }

  targetsEl.innerHTML = "";
  shuffle(choices).forEach((choice) => {
    const button = document.createElement("button");
    button.className = "target-button";
    button.type = "button";
    button.textContent = choice;
    button.addEventListener("click", () => pickMove(button, choice));
    targetsEl.append(button);
  });
}

function pickMove(button, choice) {
  const mission = run[currentMission];
  const step = mission.steps[currentMove];

  targetsEl.querySelectorAll("button").forEach((item) => {
    item.disabled = true;
    if (item.textContent === step.choice) item.classList.add("reveal");
  });

  if (choice === step.choice) {
    flashScreen("correct");
    button.classList.remove("reveal");
    button.classList.add("correct");
    expressionEl.classList.add("success");
    renderExpression(step.parts);
    calculationReveal.textContent = `${step.choice} = ${step.result}`;
    calculationReveal.classList.add("show");
    setReaction(randomItem(correctReactions));
    score += 10 + streak;
    streak += 1;
    showStreakMoment();
    messageEl.textContent = "Calculated in the expression.";

    window.setTimeout(() => {
      expressionEl.classList.add("solving");
    }, 380);

    window.setTimeout(() => {
      currentTokens = [...step.next];
      const resultIndex = findResultIndex(currentTokens, step.result);
      renderSolvedExpression(currentTokens, resultIndex, Math.max(0, step.parts.length - 1));
    }, 1250);

    window.setTimeout(() => {
      currentMove += 1;
      expressionEl.classList.remove("solving", "success");
      renderExpression();
      updateStats();

      if (currentMove >= playableSteps(mission)) {
        autoCompleteFinalStep(mission);
      } else {
        messageEl.textContent = "Choose the next move.";
        renderTargets();
      }
    }, 2300);
  } else {
    flashScreen("wrong");
    expressionEl.classList.add("miss");
    lives -= 1;
    streak = 0;
    button.classList.add("wrong");
    messageEl.textContent = `Missed. Correct move: ${step.choice}`;
    setReaction(randomItem(wrongReactions));
    updateStats();

    window.setTimeout(() => {
      if (lives <= 0) {
        stopTimer();
        finishRun("Run over. Press New Run.");
      } else {
        renderTargets();
      }
    }, 900);
  }

  updateStats();
}

function autoCompleteFinalStep(mission) {
  const step = mission.steps[currentMove];
  targetsEl.classList.add("is-paused");
  stepBadge.textContent = "Final step";
  expressionEl.classList.add("success");
  renderExpression(step.parts);
  calculationReveal.textContent = `${step.choice} = ${step.result}`;
  calculationReveal.classList.add("show");
  messageEl.textContent = "Final answer solves itself.";
  setReaction("🎊 Final step auto-cleared.");

  window.setTimeout(() => {
    expressionEl.classList.add("solving");
  }, 420);

  window.setTimeout(() => {
    currentTokens = [...step.next];
    const resultIndex = findResultIndex(currentTokens, step.result);
    renderSolvedExpression(currentTokens, resultIndex, Math.max(0, step.parts.length - 1));
  }, 1300);

  window.setTimeout(() => {
    expressionEl.classList.remove("solving", "success");
    renderExpression();
    finalAnswerEl.textContent = `Answer: ${mission.answer}`;
    messageEl.textContent = "Mission cleared.";
    currentMission += 1;
    updateStats();
    window.setTimeout(loadMission, 900);
  }, 2350);
}

function startTimer() {
  timerId = window.setInterval(() => {
    secondsLeft -= 1;
    updateStats();

    if (secondsLeft <= 0) {
      secondsLeft = 0;
      updateStats();
      stopTimer();
      targetsEl.innerHTML = "";
      messageEl.textContent = "Time up. Press New Run.";
      setReaction("⏰ Time ran out.");
      flashScreen("wrong");
    }
  }, 1000);
}

function stopTimer() {
  if (timerId) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function playableSteps(mission) {
  return Math.max(1, mission.steps.length - 1);
}

function findSequence(tokens, parts) {
  if (!parts.length) return -1;

  for (let index = 0; index <= tokens.length - parts.length; index += 1) {
    const matches = parts.every((part, offset) => tokens[index + offset] === part);
    if (matches) return index;
  }

  return -1;
}

function findResultIndex(tokens, result) {
  const exactIndex = tokens.indexOf(result);
  if (exactIndex >= 0) return exactIndex;
  return Math.max(0, tokens.length - 1);
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function setReaction(text) {
  funReactionEl.textContent = text;
  funReactionEl.classList.remove("pop");
  if (!text) return;
  window.requestAnimationFrame(() => funReactionEl.classList.add("pop"));
}

function flashScreen(type) {
  const className = type === "correct" ? "flash-correct" : "flash-wrong";
  document.body.classList.remove("flash-correct", "flash-wrong");
  window.requestAnimationFrame(() => {
    document.body.classList.add(className);
    window.setTimeout(() => document.body.classList.remove(className), 1200);
  });
}

function showStreakMoment() {
  const streakCard = streakEl.parentElement;
  streakCard.classList.remove("streak-glow");
  window.requestAnimationFrame(() => streakCard.classList.add("streak-glow"));

  if (streak > 1 && streak % 3 === 0) {
    celebrationEl.innerHTML = `
      <div class="celebration-burst">
        <strong>🎉 ${streak} streak! 🎉</strong>
        <span>Party popper unlocked</span>
      </div>
    `;
    celebrationEl.classList.remove("show");
    window.requestAnimationFrame(() => celebrationEl.classList.add("show"));
  }
}

function finishRun(message) {
  messageEl.textContent = message;
  targetsEl.innerHTML = "";
  progressText.textContent = `${Math.min(currentMission, run.length)} / ${run.length}`;
  progressBar.style.width = `${(Math.min(currentMission, run.length) / run.length) * 100}%`;
}

newRoundBtn.addEventListener("click", startRun);

startRun();
