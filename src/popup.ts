type CalmCard = {
  id: string;
  emoji: string;
  label: string;
};

type BreathingPhaseName = "inhale" | "hold" | "exhale";

type BreathingPhase = {
  name: BreathingPhaseName;
  labelKey: string;
  seconds: number;
};

type DoneRecord = {
  breathingCount: number;
  cardCounts: Record<string, number>;
};

type StoredAppState = {
  calmCards: CalmCard[];
  doneRecord: DoneRecord;
  parentPin?: string;
};

const breathingPhases: BreathingPhase[] = [
  { name: "inhale", labelKey: "phaseInhale", seconds: 4 },
  { name: "hold", labelKey: "phaseHold", seconds: 2 },
  { name: "exhale", labelKey: "phaseExhale", seconds: 6 },
];

const presetCalmCards: Array<Omit<CalmCard, "label"> & { labelKey: string }> = [
  { id: "drink-water", emoji: "💧", labelKey: "presetDrinkWater" },
  { id: "hug-self", emoji: "🤗", labelKey: "presetHugSelf" },
  { id: "count", emoji: "🔢", labelKey: "presetCount" },
  { id: "favorite-place", emoji: "🏡", labelKey: "presetFavoritePlace" },
];

const calmCardsStorageKey = "calmStepsCards";
const doneRecordStorageKey = "calmStepsDoneRecord";
const parentPinStorageKey = "calmStepsParentPin";
const emptyDoneRecord: DoneRecord = {
  breathingCount: 0,
  cardCounts: {},
};

const t = (key: string, substitutions?: string | string[]): string => {
  const message = chrome.i18n.getMessage(key, substitutions);
  return message || key;
};

const countTimes = (countValue: number): string =>
  t("countTimes", String(countValue));

const copyPresetCalmCards = (): CalmCard[] =>
  presetCalmCards.map((card) => ({
    id: card.id,
    emoji: card.emoji,
    label: t(card.labelKey),
  }));

const copyEmptyDoneRecord = (): DoneRecord => ({
  breathingCount: emptyDoneRecord.breathingCount,
  cardCounts: { ...emptyDoneRecord.cardCounts },
});

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("#app was not found");
}

document.title = t("extName");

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
    grid-template-columns: 40px minmax(0, 1fr) auto auto;
    align-items: center;
    gap: 10px;
    min-height: 52px;
    border: 1px solid #ded6c8;
    border-radius: 8px;
    padding: 8px;
    background: #ffffff;
    text-align: left;
  }

  .calm-card--child {
    grid-template-columns: 40px minmax(0, 1fr) auto;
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
    overflow-wrap: anywhere;
  }

  .card-done {
    display: grid;
    justify-items: center;
    gap: 2px;
  }

  .card-done__count {
    color: #4b5a4f;
    font-size: 11px;
    font-weight: 700;
    line-height: 1.2;
  }

  .card-actions {
    display: grid;
    grid-template-columns: repeat(2, 28px);
    gap: 4px;
  }

  .icon-button {
    display: grid;
    place-items: center;
    width: 28px;
    min-width: 28px;
    height: 28px;
    border: 1px solid #c9d4c8;
    border-radius: 8px;
    color: #2d4c37;
    background: #f6fbf5;
    font-weight: 800;
    line-height: 1;
  }

  .icon-button:disabled {
    color: #9aa59b;
    background: #f2f1ec;
  }

  .record-summary {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .record-summary__item {
    display: grid;
    gap: 2px;
    border: 1px solid #ded6c8;
    border-radius: 8px;
    padding: 8px;
    background: #ffffff;
  }

  .record-summary__label {
    color: #4b5a4f;
    font-size: 12px;
    font-weight: 700;
  }

  .record-summary__value {
    color: #243026;
    font-size: 18px;
    font-weight: 800;
    line-height: 1.2;
  }

  .mode-status {
    display: grid;
    gap: 4px;
    color: #4b5a4f;
    font-size: 12px;
    font-weight: 700;
  }

  .mode-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 6px;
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

const isCalmCard = (value: unknown): value is CalmCard => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const card = value as Record<string, unknown>;
  return (
    typeof card.id === "string" &&
    typeof card.emoji === "string" &&
    typeof card.label === "string"
  );
};

const isDoneRecord = (value: unknown): value is DoneRecord => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const record = value as Record<string, unknown>;
  const cardCounts = record.cardCounts;

  return (
    typeof record.breathingCount === "number" &&
    Number.isInteger(record.breathingCount) &&
    record.breathingCount >= 0 &&
    !!cardCounts &&
    typeof cardCounts === "object" &&
    Object.values(cardCounts).every(
      (countValue) =>
        typeof countValue === "number" &&
        Number.isInteger(countValue) &&
        countValue >= 0,
    )
  );
};

const loadStoredAppState = async (): Promise<StoredAppState> =>
  new Promise((resolve) => {
    chrome.storage.local.get(
      [calmCardsStorageKey, doneRecordStorageKey, parentPinStorageKey],
      (items) => {
        const storedCards = items[calmCardsStorageKey];
        const hasStoredCards = Object.prototype.hasOwnProperty.call(
          items,
          calmCardsStorageKey,
        );
        const calmCards =
          Array.isArray(storedCards) && storedCards.every(isCalmCard)
            ? storedCards
            : copyPresetCalmCards();
        const storedRecord = items[doneRecordStorageKey];
        const doneRecord = isDoneRecord(storedRecord)
          ? {
              breathingCount: storedRecord.breathingCount,
              cardCounts: { ...storedRecord.cardCounts },
            }
          : copyEmptyDoneRecord();
        const storedPin = items[parentPinStorageKey];
        const parentPin =
          typeof storedPin === "string" && storedPin ? storedPin : undefined;

        if (!hasStoredCards) {
          chrome.storage.local.set({ [calmCardsStorageKey]: calmCards }, () => {
            resolve({ calmCards, doneRecord, parentPin });
          });
          return;
        }

        resolve({ calmCards, doneRecord, parentPin });
      },
    );
  });

const saveCalmCards = async (cards: CalmCard[]): Promise<void> =>
  new Promise((resolve) => {
    chrome.storage.local.set({ [calmCardsStorageKey]: cards }, resolve);
  });

const saveDoneRecord = async (record: DoneRecord): Promise<void> =>
  new Promise((resolve) => {
    chrome.storage.local.set({ [doneRecordStorageKey]: record }, resolve);
  });

const saveParentPin = async (pin: string): Promise<void> =>
  new Promise((resolve) => {
    chrome.storage.local.set({ [parentPinStorageKey]: pin }, resolve);
  });

const createCalmCardId = (): string => `card-${crypto.randomUUID()}`;

const normalizeCardText = (value: string): string => value.trim();

const normalizePin = (value: string): string => value.trim();

const isValidPin = (pin: string): boolean => /^[0-9]{4,8}$/.test(pin);

const createCalmCardButton = (
  card: CalmCard,
  index: number,
  totalCards: number,
  actions: {
    onDone: (cardId: string) => void;
    onEdit: (cardId: string) => void;
    onDelete: (cardId: string) => void;
    onMove: (cardId: string, direction: -1 | 1) => void;
  },
  doneCount: number,
  canEdit: boolean,
): HTMLDivElement => {
  const item = document.createElement("div");
  item.className = canEdit ? "calm-card" : "calm-card calm-card--child";
  item.dataset.cardId = card.id;

  const emoji = document.createElement("span");
  emoji.className = "calm-card__emoji";
  emoji.textContent = card.emoji;

  const label = document.createElement("span");
  label.className = "calm-card__label";
  label.textContent = card.label;

  const doneGroup = document.createElement("div");
  doneGroup.className = "card-done";

  const doneButton = document.createElement("button");
  doneButton.className = "secondary-button";
  doneButton.type = "button";
  doneButton.textContent = t("doneButton");
  doneButton.setAttribute("aria-label", t("cardDoneAria", card.label));
  doneButton.addEventListener("click", () => actions.onDone(card.id));

  const doneCountText = document.createElement("span");
  doneCountText.className = "card-done__count";
  doneCountText.textContent = countTimes(doneCount);

  doneGroup.append(doneButton, doneCountText);

  const actionGroup = document.createElement("div");
  actionGroup.className = "card-actions";

  const moveUpButton = document.createElement("button");
  moveUpButton.className = "icon-button";
  moveUpButton.type = "button";
  moveUpButton.textContent = "↑";
  moveUpButton.title = t("moveUp");
  moveUpButton.setAttribute("aria-label", t("moveUpAria", card.label));
  moveUpButton.disabled = index === 0;
  moveUpButton.addEventListener("click", () => actions.onMove(card.id, -1));

  const moveDownButton = document.createElement("button");
  moveDownButton.className = "icon-button";
  moveDownButton.type = "button";
  moveDownButton.textContent = "↓";
  moveDownButton.title = t("moveDown");
  moveDownButton.setAttribute("aria-label", t("moveDownAria", card.label));
  moveDownButton.disabled = index === totalCards - 1;
  moveDownButton.addEventListener("click", () => actions.onMove(card.id, 1));

  const editButton = document.createElement("button");
  editButton.className = "icon-button";
  editButton.type = "button";
  editButton.textContent = "✎";
  editButton.title = t("edit");
  editButton.setAttribute("aria-label", t("editAria", card.label));
  editButton.addEventListener("click", () => actions.onEdit(card.id));

  const deleteButton = document.createElement("button");
  deleteButton.className = "icon-button";
  deleteButton.type = "button";
  deleteButton.textContent = "×";
  deleteButton.title = t("delete");
  deleteButton.setAttribute("aria-label", t("deleteAria", card.label));
  deleteButton.addEventListener("click", () => actions.onDelete(card.id));

  if (canEdit) {
    actionGroup.append(moveUpButton, moveDownButton, editButton, deleteButton);
    item.append(emoji, label, doneGroup, actionGroup);
    return item;
  }

  item.append(emoji, label, doneGroup);
  return item;
};

const render = async (): Promise<void> => {
  const storedState = await loadStoredAppState();
  let calmCards = storedState.calmCards;
  let doneRecord = storedState.doneRecord;
  let parentPin = storedState.parentPin;
  let isParentMode = false;
  app.textContent = "";

  const shell = document.createElement("main");
  shell.className = "app-shell";
  shell.setAttribute("aria-label", t("extName"));

  const breathingSection = document.createElement("section");
  breathingSection.className = "panel";
  breathingSection.setAttribute("aria-labelledby", "breathing-title");

  const breathingHeader = document.createElement("div");
  breathingHeader.className = "panel__header";

  const breathingTitle = document.createElement("h2");
  breathingTitle.id = "breathing-title";
  breathingTitle.className = "panel__title";
  breathingTitle.textContent = t("breathingTitle");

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
  phase.textContent = t(breathingPhases[0].labelKey);

  const count = document.createElement("div");
  count.className = "breathing-count";
  count.id = "breathing-count";
  count.textContent = String(breathingPhases[0].seconds);

  circle.append(phase, count);

  const cycleRow = document.createElement("div");
  cycleRow.className = "control-row";

  const cycleLabel = document.createElement("label");
  cycleLabel.htmlFor = "breathing-cycles";
  cycleLabel.textContent = t("cycleLabel");

  const cycleSelect = document.createElement("select");
  cycleSelect.id = "breathing-cycles";
  cycleSelect.name = "breathing-cycles";

  for (const value of [3, 5]) {
    const option = document.createElement("option");
    option.value = String(value);
    option.textContent = countTimes(value);
    cycleSelect.append(option);
  }

  cycleRow.append(cycleLabel, cycleSelect);

  const startButton = document.createElement("button");
  startButton.className = "primary-button";
  startButton.id = "breathing-start";
  startButton.type = "button";
  startButton.textContent = t("startButton");

  const progress = document.createElement("div");
  progress.className = "breathing-progress";
  progress.id = "breathing-progress";
  progress.setAttribute("aria-live", "polite");
  progress.textContent = t("notStarted");

  const recordSection = document.createElement("section");
  recordSection.className = "panel";
  recordSection.setAttribute("aria-labelledby", "record-title");

  const recordTitle = document.createElement("h2");
  recordTitle.id = "record-title";
  recordTitle.className = "panel__title";
  recordTitle.textContent = t("recordTitle");

  const recordSummary = document.createElement("div");
  recordSummary.className = "record-summary";
  recordSummary.setAttribute("aria-live", "polite");

  const modeSection = document.createElement("section");
  modeSection.className = "panel";
  modeSection.setAttribute("aria-labelledby", "mode-title");

  const modeHeader = document.createElement("div");
  modeHeader.className = "panel__header";

  const modeTitle = document.createElement("h2");
  modeTitle.id = "mode-title";
  modeTitle.className = "panel__title";
  modeTitle.textContent = t("modeTitle");

  const modeActions = document.createElement("div");
  modeActions.className = "mode-actions";

  const modeSwitchButton = document.createElement("button");
  modeSwitchButton.className = "secondary-button";
  modeSwitchButton.type = "button";

  const changePinButton = document.createElement("button");
  changePinButton.className = "secondary-button";
  changePinButton.type = "button";
  changePinButton.textContent = t("changePinButton");

  modeActions.append(modeSwitchButton, changePinButton);
  modeHeader.append(modeTitle, modeActions);

  const modeStatus = document.createElement("div");
  modeStatus.className = "mode-status";
  modeStatus.setAttribute("aria-live", "polite");

  const renderDoneRecord = (): void => {
    const cardTotal = Object.values(doneRecord.cardCounts).reduce(
      (total, countValue) => total + countValue,
      0,
    );

    recordSummary.textContent = "";

    const breathingItem = document.createElement("div");
    breathingItem.className = "record-summary__item";

    const breathingLabel = document.createElement("span");
    breathingLabel.className = "record-summary__label";
    breathingLabel.textContent = t("breathingTitle");

    const breathingValue = document.createElement("span");
    breathingValue.className = "record-summary__value";
    breathingValue.textContent = countTimes(doneRecord.breathingCount);

    breathingItem.append(breathingLabel, breathingValue);

    const cardsItem = document.createElement("div");
    cardsItem.className = "record-summary__item";

    const cardsLabel = document.createElement("span");
    cardsLabel.className = "record-summary__label";
    cardsLabel.textContent = t("cardsRecordLabel");

    const cardsValue = document.createElement("span");
    cardsValue.className = "record-summary__value";
    cardsValue.textContent = countTimes(cardTotal);

    cardsItem.append(cardsLabel, cardsValue);
    recordSummary.append(breathingItem, cardsItem);
  };

  const persistDoneRecord = async (): Promise<void> => {
    await saveDoneRecord(doneRecord);
    renderDoneRecord();
  };

  const markBreathingDone = async (): Promise<void> => {
    doneRecord = {
      ...doneRecord,
      breathingCount: doneRecord.breathingCount + 1,
    };
    await persistDoneRecord();
  };

  let breathingTimer: number | undefined;
  let isBreathing = false;

  const stopBreathing = (): void => {
    if (breathingTimer !== undefined) {
      window.clearTimeout(breathingTimer);
      breathingTimer = undefined;
    }

    isBreathing = false;
    cycleSelect.disabled = false;
    startButton.textContent = t("startButton");
    phase.textContent = t(breathingPhases[0].labelKey);
    count.textContent = String(breathingPhases[0].seconds);
    progress.textContent = t("notStarted");
    resetBreathingCircleClass(circle, "idle");
  };

  const startBreathing = (): void => {
    const totalCycles = Number(cycleSelect.value);
    let currentCycle = 1;
    let phaseIndex = 0;
    let remainingSeconds = breathingPhases[phaseIndex].seconds;

    isBreathing = true;
    cycleSelect.disabled = true;
    startButton.textContent = t("stopButton");

    const tick = (): void => {
      const currentPhase = breathingPhases[phaseIndex];
      phase.textContent = t(currentPhase.labelKey);
      count.textContent = String(remainingSeconds);
      progress.textContent = t("cycleProgress", [
        String(currentCycle),
        String(totalCycles),
      ]);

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
        phase.textContent = t("completePhase");
        count.textContent = "0";
        progress.textContent = t("cycleProgress", [
          String(totalCycles),
          String(totalCycles),
        ]);
        void markBreathingDone();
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
  cardsTitle.textContent = t("cardsTitle");

  const addCardButton = document.createElement("button");
  addCardButton.className = "secondary-button";
  addCardButton.id = "card-add";
  addCardButton.type = "button";
  addCardButton.textContent = t("addCardButton");

  cardsHeader.append(cardsTitle, addCardButton);

  const cardGrid = document.createElement("div");
  cardGrid.className = "card-grid";
  cardGrid.id = "calm-card-list";
  cardGrid.setAttribute("aria-label", t("cardListAria"));

  const rerenderCards = (): void => {
    cardGrid.textContent = "";
    cardGrid.append(
      ...calmCards.map((card, index) =>
        createCalmCardButton(card, index, calmCards.length, {
          onDone: markCardDone,
          onEdit: editCard,
          onDelete: deleteCard,
          onMove: moveCard,
        }, doneRecord.cardCounts[card.id] ?? 0, isParentMode),
      ),
    );
  };

  const renderMode = (): void => {
    modeStatus.textContent = isParentMode
      ? t("parentModeStatus")
      : t("childModeStatus");
    modeSwitchButton.textContent = isParentMode
      ? t("switchToChildMode")
      : t("switchToParentMode");
    changePinButton.hidden = !isParentMode;
    addCardButton.hidden = !isParentMode;
    rerenderCards();
  };

  const promptForNewPin = async (): Promise<string | undefined> => {
    const pin = normalizePin(window.prompt(t("newPinPrompt"), "") ?? "");

    if (!pin) {
      return undefined;
    }

    if (!isValidPin(pin)) {
      window.alert(t("invalidPinAlert"));
      return undefined;
    }

    await saveParentPin(pin);
    parentPin = pin;
    return pin;
  };

  const enterParentMode = async (): Promise<void> => {
    if (!parentPin) {
      const newPin = await promptForNewPin();
      if (!newPin) {
        return;
      }

      isParentMode = true;
      renderMode();
      return;
    }

    const inputPin = normalizePin(window.prompt(t("pinPrompt"), "") ?? "");
    if (inputPin !== parentPin) {
      window.alert(t("wrongPinAlert"));
      return;
    }

    isParentMode = true;
    renderMode();
  };

  const leaveParentMode = (): void => {
    isParentMode = false;
    renderMode();
  };

  const markCardDone = async (cardId: string): Promise<void> => {
    if (!calmCards.some((card) => card.id === cardId)) {
      return;
    }

    doneRecord = {
      ...doneRecord,
      cardCounts: {
        ...doneRecord.cardCounts,
        [cardId]: (doneRecord.cardCounts[cardId] ?? 0) + 1,
      },
    };

    await persistDoneRecord();
    rerenderCards();
  };

  const persistCards = async (): Promise<void> => {
    await saveCalmCards(calmCards);
    rerenderCards();
  };

  const addCard = async (): Promise<void> => {
    if (!isParentMode) {
      return;
    }

    const emoji = normalizeCardText(window.prompt(t("emojiPrompt"), "🌿") ?? "");
    if (!emoji) {
      return;
    }

    const label = normalizeCardText(window.prompt(t("labelPrompt"), "") ?? "");
    if (!label) {
      return;
    }

    calmCards = [...calmCards, { id: createCalmCardId(), emoji, label }];
    await persistCards();
  };

  const editCard = async (cardId: string): Promise<void> => {
    if (!isParentMode) {
      return;
    }

    const targetCard = calmCards.find((card) => card.id === cardId);
    if (!targetCard) {
      return;
    }

    const emoji = normalizeCardText(
      window.prompt(t("emojiPrompt"), targetCard.emoji) ?? "",
    );
    if (!emoji) {
      return;
    }

    const label = normalizeCardText(
      window.prompt(t("labelPrompt"), targetCard.label) ?? "",
    );
    if (!label) {
      return;
    }

    calmCards = calmCards.map((card) =>
      card.id === cardId ? { ...card, emoji, label } : card,
    );
    await persistCards();
  };

  const deleteCard = async (cardId: string): Promise<void> => {
    if (!isParentMode) {
      return;
    }

    const targetCard = calmCards.find((card) => card.id === cardId);
    if (!targetCard || !window.confirm(t("deleteConfirm", targetCard.label))) {
      return;
    }

    calmCards = calmCards.filter((card) => card.id !== cardId);
    await persistCards();
  };

  const moveCard = async (
    cardId: string,
    direction: -1 | 1,
  ): Promise<void> => {
    if (!isParentMode) {
      return;
    }

    const currentIndex = calmCards.findIndex((card) => card.id === cardId);
    const nextIndex = currentIndex + direction;

    if (
      currentIndex < 0 ||
      nextIndex < 0 ||
      nextIndex >= calmCards.length
    ) {
      return;
    }

    const reorderedCards = [...calmCards];
    const [movedCard] = reorderedCards.splice(currentIndex, 1);
    reorderedCards.splice(nextIndex, 0, movedCard);
    calmCards = reorderedCards;
    await persistCards();
  };

  addCardButton.addEventListener("click", () => {
    void addCard();
  });

  modeSwitchButton.addEventListener("click", () => {
    if (isParentMode) {
      leaveParentMode();
      return;
    }

    void enterParentMode();
  });

  changePinButton.addEventListener("click", () => {
    void promptForNewPin();
  });

  renderDoneRecord();
  renderMode();

  cardsSection.append(cardsHeader, cardGrid);
  modeSection.append(modeHeader, modeStatus);
  recordSection.append(recordTitle, recordSummary);
  shell.append(breathingSection, modeSection, cardsSection, recordSection);
  app.append(shell);
};

void render();
