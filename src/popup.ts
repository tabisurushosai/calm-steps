type CalmCard = {
  id: string;
  emoji: string;
  label: string;
};

type BreathingPhaseName = "inhale" | "hold" | "exhale";

type BreathingPhase = {
  name: BreathingPhaseName;
  label: string;
  seconds: number;
};

const breathingPhases: BreathingPhase[] = [
  { name: "inhale", label: "吸う", seconds: 4 },
  { name: "hold", label: "止める", seconds: 2 },
  { name: "exhale", label: "吐く", seconds: 6 },
];

const starterCards: CalmCard[] = [
  { id: "drink-water", emoji: "💧", label: "水を飲む" },
  { id: "hug-self", emoji: "🤗", label: "ぎゅっとする" },
  { id: "count", emoji: "🔢", label: "数をかぞえる" },
];

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("#app was not found");
}

const style = document.createElement("style");
style.textContent = `
  :root {
    color: #243026;
    background: #f7f2ea;
  }

  body {
    box-sizing: border-box;
    margin: 0;
    width: 320px;
    min-height: 460px;
    padding: 14px;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    background: #f7f2ea;
  }

  h3 {
    margin: 0 0 10px;
    font-size: 18px;
    line-height: 1.3;
  }

  button,
  select {
    font: inherit;
  }

  .app-shell {
    display: grid;
    gap: 12px;
  }

  .panel {
    display: grid;
    gap: 10px;
    padding: 12px;
    border: 1px solid #ded6c8;
    border-radius: 8px;
    background: #fffdf8;
  }

  .panel__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .panel__title {
    margin: 0;
    font-size: 15px;
    line-height: 1.35;
  }

  .breathing-guide {
    display: grid;
    justify-items: center;
    gap: 10px;
  }

  .breathing-circle {
    display: grid;
    place-items: center;
    width: 112px;
    aspect-ratio: 1;
    border-radius: 50%;
    border: 4px solid #80a889;
    background: #dcebdd;
    transform: scale(0.84);
    transition: transform 180ms ease;
    will-change: transform;
  }

  .breathing-circle--inhale {
    animation: breathe-in 4s linear forwards;
  }

  .breathing-circle--hold {
    animation: breathe-hold 2s linear forwards;
  }

  .breathing-circle--exhale {
    animation: breathe-out 6s linear forwards;
  }

  .breathing-circle--idle {
    transform: scale(0.84);
  }

  @keyframes breathe-in {
    from {
      transform: scale(0.84);
    }

    to {
      transform: scale(1.08);
    }
  }

  @keyframes breathe-hold {
    from,
    to {
      transform: scale(1.08);
    }
  }

  @keyframes breathe-out {
    from {
      transform: scale(1.08);
    }

    to {
      transform: scale(0.84);
    }
  }

  .breathing-phase {
    font-size: 20px;
    font-weight: 700;
  }

  .breathing-count {
    font-size: 36px;
    font-weight: 800;
    line-height: 1;
  }

  .control-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .control-row label {
    font-size: 13px;
    color: #4b5a4f;
  }

  .breathing-progress {
    min-height: 18px;
    color: #4b5a4f;
    font-size: 13px;
    font-weight: 700;
  }

  .primary-button {
    min-height: 36px;
    border: 0;
    border-radius: 8px;
    padding: 8px 12px;
    color: #fff;
    background: #3f6f51;
    font-weight: 700;
  }

  .secondary-button {
    min-height: 32px;
    border: 1px solid #b8c7b8;
    border-radius: 8px;
    padding: 6px 10px;
    color: #2d4c37;
    background: #eef6ee;
    font-weight: 700;
  }

  .card-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .calm-card {
    display: grid;
    grid-template-columns: 40px 1fr;
    align-items: center;
    gap: 10px;
    min-height: 52px;
    border: 1px solid #ded6c8;
    border-radius: 8px;
    padding: 8px;
    background: #ffffff;
    text-align: left;
  }

  .calm-card__emoji {
    display: grid;
    place-items: center;
    width: 40px;
    aspect-ratio: 1;
    border-radius: 8px;
    background: #f0eadf;
    font-size: 24px;
  }

  .calm-card__label {
    font-size: 15px;
    font-weight: 700;
  }
`;
document.head.append(style);

const resetBreathingCircleClass = (
  circle: HTMLDivElement,
  phaseName: BreathingPhaseName | "idle",
): void => {
  circle.classList.remove(
    "breathing-circle--idle",
    "breathing-circle--inhale",
    "breathing-circle--hold",
    "breathing-circle--exhale",
  );
  void circle.offsetWidth;
  circle.classList.add(`breathing-circle--${phaseName}`);
};

const createCalmCardButton = (card: CalmCard): HTMLButtonElement => {
  const button = document.createElement("button");
  button.className = "calm-card";
  button.type = "button";
  button.dataset.cardId = card.id;

  const emoji = document.createElement("span");
  emoji.className = "calm-card__emoji";
  emoji.textContent = card.emoji;

  const label = document.createElement("span");
  label.className = "calm-card__label";
  label.textContent = card.label;

  button.append(emoji, label);
  return button;
};

const render = (): void => {
  app.textContent = "";

  const shell = document.createElement("main");
  shell.className = "app-shell";
  shell.setAttribute("aria-label", "おちつくれんしゅう");

  const breathingSection = document.createElement("section");
  breathingSection.className = "panel";
  breathingSection.setAttribute("aria-labelledby", "breathing-title");

  const breathingHeader = document.createElement("div");
  breathingHeader.className = "panel__header";

  const breathingTitle = document.createElement("h2");
  breathingTitle.id = "breathing-title";
  breathingTitle.className = "panel__title";
  breathingTitle.textContent = "深呼吸";

  breathingHeader.append(breathingTitle);

  const breathingGuide = document.createElement("div");
  breathingGuide.className = "breathing-guide";

  const circle = document.createElement("div");
  circle.className = "breathing-circle breathing-circle--idle";
  circle.id = "breathing-circle";
  circle.setAttribute("aria-live", "polite");

  const phase = document.createElement("div");
  phase.className = "breathing-phase";
  phase.id = "breathing-phase";
  phase.textContent = "吸う";

  const count = document.createElement("div");
  count.className = "breathing-count";
  count.id = "breathing-count";
  count.textContent = String(breathingPhases[0].seconds);

  circle.append(phase, count);

  const cycleRow = document.createElement("div");
  cycleRow.className = "control-row";

  const cycleLabel = document.createElement("label");
  cycleLabel.htmlFor = "breathing-cycles";
  cycleLabel.textContent = "回数";

  const cycleSelect = document.createElement("select");
  cycleSelect.id = "breathing-cycles";
  cycleSelect.name = "breathing-cycles";

  for (const value of [3, 5]) {
    const option = document.createElement("option");
    option.value = String(value);
    option.textContent = `${value}回`;
    cycleSelect.append(option);
  }

  cycleRow.append(cycleLabel, cycleSelect);

  const startButton = document.createElement("button");
  startButton.className = "primary-button";
  startButton.id = "breathing-start";
  startButton.type = "button";
  startButton.textContent = "はじめる";

  const progress = document.createElement("div");
  progress.className = "breathing-progress";
  progress.id = "breathing-progress";
  progress.setAttribute("aria-live", "polite");
  progress.textContent = "まだ始まっていません";

  let breathingTimer: number | undefined;
  let isBreathing = false;

  const stopBreathing = (): void => {
    if (breathingTimer !== undefined) {
      window.clearTimeout(breathingTimer);
      breathingTimer = undefined;
    }

    isBreathing = false;
    cycleSelect.disabled = false;
    startButton.textContent = "はじめる";
    phase.textContent = breathingPhases[0].label;
    count.textContent = String(breathingPhases[0].seconds);
    progress.textContent = "まだ始まっていません";
    resetBreathingCircleClass(circle, "idle");
  };

  const startBreathing = (): void => {
    const totalCycles = Number(cycleSelect.value);
    let currentCycle = 1;
    let phaseIndex = 0;
    let remainingSeconds = breathingPhases[phaseIndex].seconds;

    isBreathing = true;
    cycleSelect.disabled = true;
    startButton.textContent = "とめる";

    const tick = (): void => {
      const currentPhase = breathingPhases[phaseIndex];
      phase.textContent = currentPhase.label;
      count.textContent = String(remainingSeconds);
      progress.textContent = `${currentCycle}/${totalCycles}回`;

      if (remainingSeconds === currentPhase.seconds) {
        resetBreathingCircleClass(circle, currentPhase.name);
      }

      if (remainingSeconds > 1) {
        remainingSeconds -= 1;
        breathingTimer = window.setTimeout(tick, 1000);
        return;
      }

      phaseIndex += 1;

      if (phaseIndex >= breathingPhases.length) {
        phaseIndex = 0;
        currentCycle += 1;
      }

      if (currentCycle > totalCycles) {
        stopBreathing();
        phase.textContent = "できた";
        count.textContent = "0";
        progress.textContent = `${totalCycles}/${totalCycles}回`;
        return;
      }

      remainingSeconds = breathingPhases[phaseIndex].seconds;
      breathingTimer = window.setTimeout(tick, 1000);
    };

    tick();
  };

  startButton.addEventListener("click", () => {
    if (isBreathing) {
      stopBreathing();
      return;
    }

    startBreathing();
  });

  breathingGuide.append(circle, cycleRow, progress, startButton);
  breathingSection.append(breathingHeader, breathingGuide);

  const cardsSection = document.createElement("section");
  cardsSection.className = "panel";
  cardsSection.setAttribute("aria-labelledby", "cards-title");

  const cardsHeader = document.createElement("div");
  cardsHeader.className = "panel__header";

  const cardsTitle = document.createElement("h2");
  cardsTitle.id = "cards-title";
  cardsTitle.className = "panel__title";
  cardsTitle.textContent = "落ち着く方法";

  const addCardButton = document.createElement("button");
  addCardButton.className = "secondary-button";
  addCardButton.id = "card-add";
  addCardButton.type = "button";
  addCardButton.textContent = "追加";

  cardsHeader.append(cardsTitle, addCardButton);

  const cardGrid = document.createElement("div");
  cardGrid.className = "card-grid";
  cardGrid.id = "calm-card-list";
  cardGrid.setAttribute("aria-label", "落ち着く方法カード");
  cardGrid.append(...starterCards.map(createCalmCardButton));

  cardsSection.append(cardsHeader, cardGrid);
  shell.append(breathingSection, cardsSection);
  app.append(shell);
};

render();
