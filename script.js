const storageKey = "flashcard-quiz-app-deck";

const starterCards = [
  {
    question: "What does HTML stand for?",
    answer: "HyperText Markup Language."
  },
  {
    question: "What is the purpose of CSS?",
    answer: "CSS styles the visual presentation of web pages such as layout, color, spacing, and typography."
  },
  {
    question: "What does JavaScript add to a website?",
    answer: "JavaScript adds behavior and interactivity such as button actions, form handling, and dynamic updates."
  }
];

const flashcard = document.querySelector("#flashcard");
const questionText = document.querySelector("#questionText");
const answerText = document.querySelector("#answerText");
const cardIndexBadge = document.querySelector("#cardIndexBadge");
const progressText = document.querySelector("#progressText");
const deckCount = document.querySelector("#deckCount");
const listCount = document.querySelector("#listCount");
const toggleAnswerBtn = document.querySelector("#toggleAnswerBtn");
const prevBtn = document.querySelector("#prevBtn");
const nextBtn = document.querySelector("#nextBtn");
const flashcardForm = document.querySelector("#flashcardForm");
const questionInput = document.querySelector("#questionInput");
const answerInput = document.querySelector("#answerInput");
const saveBtn = document.querySelector("#saveBtn");
const cancelEditBtn = document.querySelector("#cancelEditBtn");
const deckList = document.querySelector("#deckList");
const template = document.querySelector("#cardItemTemplate");

let flashcards = loadFlashcards();
let currentCardIndex = 0;
let isShowingAnswer = false;
let editingCardId = null;

function loadFlashcards() {
  try {
    const savedDeck = JSON.parse(localStorage.getItem(storageKey));

    if (Array.isArray(savedDeck) && savedDeck.length > 0) {
      return savedDeck;
    }
  } catch (error) {
    console.warn("Unable to parse saved flashcards.", error);
  }

  return starterCards.map(createCardRecord);
}

function createCardRecord(card) {
  return {
    id: crypto.randomUUID(),
    question: card.question.trim(),
    answer: card.answer.trim()
  };
}

function saveFlashcards() {
  localStorage.setItem(storageKey, JSON.stringify(flashcards));
}

function renderViewer() {
  const hasCards = flashcards.length > 0;
  const currentCard = hasCards ? flashcards[currentCardIndex] : null;

  if (!hasCards) {
    questionText.textContent = "No flashcards yet. Add your first card to start studying.";
    answerText.textContent = "Create a question and answer using the form on the right.";
    cardIndexBadge.textContent = "Card 0";
    progressText.textContent = "0 / 0";
    deckCount.textContent = "0 cards";
    toggleAnswerBtn.textContent = "Show Answer";
    toggleAnswerBtn.disabled = true;
    prevBtn.disabled = true;
    nextBtn.disabled = true;
    flashcard.classList.remove("is-flipped");
    return;
  }

  questionText.textContent = currentCard.question;
  answerText.textContent = currentCard.answer;
  cardIndexBadge.textContent = `Card ${currentCardIndex + 1}`;
  progressText.textContent = `${currentCardIndex + 1} / ${flashcards.length}`;
  deckCount.textContent = `${flashcards.length} ${flashcards.length === 1 ? "card" : "cards"}`;
  toggleAnswerBtn.textContent = isShowingAnswer ? "Hide Answer" : "Show Answer";
  toggleAnswerBtn.disabled = false;
  prevBtn.disabled = currentCardIndex === 0;
  nextBtn.disabled = currentCardIndex === flashcards.length - 1;
  flashcard.classList.toggle("is-flipped", isShowingAnswer);
}

function renderDeckList() {
  deckList.innerHTML = "";
  listCount.textContent = `${flashcards.length} ${flashcards.length === 1 ? "item" : "items"}`;

  if (flashcards.length === 0) {
    const emptyState = document.createElement("div");
    emptyState.className = "empty-state";
    emptyState.textContent = "Your custom deck is empty. Add a flashcard to begin.";
    deckList.append(emptyState);
    return;
  }

  flashcards.forEach((card, index) => {
    const fragment = template.content.cloneNode(true);
    const item = fragment.querySelector(".deck-item");
    const question = fragment.querySelector(".deck-item-question");
    const answer = fragment.querySelector(".deck-item-answer");
    const editBtn = fragment.querySelector(".deck-edit-btn");
    const deleteBtn = fragment.querySelector(".deck-delete-btn");

    question.textContent = `${index + 1}. ${card.question}`;
    answer.textContent = card.answer;

    editBtn.addEventListener("click", () => startEditing(card.id));
    deleteBtn.addEventListener("click", () => deleteCard(card.id));
    item.addEventListener("click", (event) => {
      if (event.target.closest("button")) {
        return;
      }

      currentCardIndex = index;
      isShowingAnswer = false;
      renderViewer();
    });

    deckList.append(fragment);
  });
}

function renderApp() {
  renderViewer();
  renderDeckList();
  saveFlashcards();
}

function resetForm() {
  flashcardForm.reset();
  editingCardId = null;
  saveBtn.textContent = "Add Flashcard";
  cancelEditBtn.hidden = true;
}

function startEditing(cardId) {
  const card = flashcards.find((item) => item.id === cardId);

  if (!card) {
    return;
  }

  editingCardId = cardId;
  questionInput.value = card.question;
  answerInput.value = card.answer;
  saveBtn.textContent = "Save Changes";
  cancelEditBtn.hidden = false;
  questionInput.focus();
}

function deleteCard(cardId) {
  flashcards = flashcards.filter((card) => card.id !== cardId);

  if (currentCardIndex >= flashcards.length) {
    currentCardIndex = Math.max(0, flashcards.length - 1);
  }

  if (editingCardId === cardId) {
    resetForm();
  }

  isShowingAnswer = false;
  renderApp();
}

toggleAnswerBtn.addEventListener("click", () => {
  isShowingAnswer = !isShowingAnswer;
  renderViewer();
});

prevBtn.addEventListener("click", () => {
  if (currentCardIndex > 0) {
    currentCardIndex -= 1;
    isShowingAnswer = false;
    renderViewer();
  }
});

nextBtn.addEventListener("click", () => {
  if (currentCardIndex < flashcards.length - 1) {
    currentCardIndex += 1;
    isShowingAnswer = false;
    renderViewer();
  }
});

flashcardForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const question = questionInput.value.trim();
  const answer = answerInput.value.trim();

  if (!question || !answer) {
    return;
  }

  if (editingCardId) {
    flashcards = flashcards.map((card) =>
      card.id === editingCardId ? { ...card, question, answer } : card
    );
  } else {
    flashcards.push(createCardRecord({ question, answer }));
    currentCardIndex = flashcards.length - 1;
  }

  isShowingAnswer = false;
  resetForm();
  renderApp();
});

cancelEditBtn.addEventListener("click", () => {
  resetForm();
});

renderApp();
