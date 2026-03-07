const MIN_NUMBER = 1;
const MAX_NUMBER = 100;
const STORAGE_KEY = "numberGuessing.totalAttempts";

const FEEDBACK_OPTIONS = {
    high: [
        "A little high — try a smaller number.",
        "Too high this time. Go lower.",
        "Close, but that guess is above the target.",
    ],
    low: [
        "A little low — go higher.",
        "Too low. Try a bigger number.",
        "Nice try, but the target is higher.",
    ],
};

const state = {
    targetNumber: generateTargetNumber(),
    userGuesses: [],
    attempts: 0,
    totalAttempts: loadTotalAttempts(),
    gameOver: false,
};

const elements = {
    rangeMin: document.getElementById("range-min"),
    rangeMax: document.getElementById("range-max"),
    rangeMinHeader: document.getElementById("range-min-header"),
    rangeMaxHeader: document.getElementById("range-max-header"),
    totalAttempts: document.getElementById("total-attempts"),

    homeScreen: document.getElementById("home-screen"),
    gameScreen: document.getElementById("game-screen"),
    gameOverScreen: document.getElementById("game-over-screen"),

    homeForm: document.getElementById("home-guess-form"),
    homeInput: document.getElementById("home-guess-input"),
    homeError: document.getElementById("home-error"),
    gameResetButton: document.getElementById("reset-button-game"),

    gameForm: document.getElementById("game-guess-form"),
    gameInput: document.getElementById("game-guess-input"),
    gameError: document.getElementById("game-error"),

    feedback: document.getElementById("feedback"),
    attemptsDisplay: document.getElementById("attempts-display"),
    previousGuesses: document.getElementById("previous-guesses"),

    gameOverMessage: document.getElementById("game-over-message"),
    resetButton: document.getElementById("reset-button"),
};

function generateTargetNumber() {
    return Math.floor(Math.random() * (MAX_NUMBER - MIN_NUMBER + 1)) + MIN_NUMBER;
}

function loadTotalAttempts() {
    try {
        const storedValue = Number.parseInt(localStorage.getItem(STORAGE_KEY), 10);
        if (Number.isFinite(storedValue) && storedValue >= 0) {
            return storedValue;
        }
    } catch (error) {
        return 0;
    }

    return 0;
}

function saveTotalAttempts() {
    try {
        localStorage.setItem(STORAGE_KEY, String(state.totalAttempts));
    } catch (error) {
        return;
    }
}

function showScreen(screenName) {
    elements.homeScreen.classList.toggle("hidden", screenName !== "home");
    elements.gameScreen.classList.toggle("hidden", screenName !== "game");
    elements.gameOverScreen.classList.toggle("hidden", screenName !== "over");
}

function clearError(errorElement, inputElement) {
    errorElement.textContent = "";
    inputElement.classList.remove("input--invalid");
}

function setError(errorElement, inputElement, message) {
    errorElement.textContent = message;
    inputElement.classList.add("input--invalid");
}

function setFeedback(message, type = "info") {
    elements.feedback.textContent = message;
    elements.feedback.classList.remove(
        "message--info",
        "message--success",
        "feedback-pop",
        "feedback--info",
        "feedback--success"
    );

    if (type === "success") {
        elements.feedback.classList.add("message--success");
        elements.feedback.classList.add("feedback--success");
    } else {
        elements.feedback.classList.add("message--info");
        elements.feedback.classList.add("feedback--info");
    }

    requestAnimationFrame(() => {
        elements.feedback.classList.add("feedback-pop");
    });
}

function getRandomOption(options) {
    const index = Math.floor(Math.random() * options.length);
    return options[index];
}

function updateAttemptsDisplay() {
    elements.attemptsDisplay.textContent = String(state.attempts);
    elements.totalAttempts.textContent = String(state.totalAttempts);
}

function renderPreviousGuesses() {
    elements.previousGuesses.innerHTML = "";

    if (state.userGuesses.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.className = "guess-chip guess-chip--empty";
        emptyItem.textContent = "No guesses yet.";
        elements.previousGuesses.append(emptyItem);
        return;
    }

    state.userGuesses.forEach((guess) => {
        const listItem = document.createElement("li");
        listItem.className = "guess-chip";
        listItem.textContent = String(guess);
        elements.previousGuesses.append(listItem);
    });
}

function validateGuess(rawValue) {
    const trimmedValue = rawValue.trim();

    if (!trimmedValue) {
        return { error: "Please enter a guess before submitting." };
    }

    const parsedValue = Number(trimmedValue);

    if (!Number.isFinite(parsedValue)) {
        return { error: "Please enter a valid numeric value." };
    }

    if (!Number.isSafeInteger(parsedValue)) {
        return { error: "The value is too large. Enter a smaller whole number." };
    }

    if (!Number.isInteger(parsedValue)) {
        return { error: "Please enter a whole number only." };
    }

    if (parsedValue < 0) {
        return { error: "Negative numbers are not allowed." };
    }

    if (parsedValue < MIN_NUMBER || parsedValue > MAX_NUMBER) {
        return { error: `Please enter a number between ${MIN_NUMBER} and ${MAX_NUMBER}.` };
    }

    return { guess: parsedValue };
}

function processGuess(guess) {
    if (state.userGuesses.includes(guess)) {
        setFeedback("You already tried that number. Pick a different one.");
        return;
    }

    state.userGuesses.push(guess);
    state.attempts += 1;
    state.totalAttempts += 1;

    saveTotalAttempts();
    updateAttemptsDisplay();
    renderPreviousGuesses();

    if (guess === state.targetNumber) {
        state.gameOver = true;
        setFeedback(`Nice! ${guess} is the correct number.`, "success");
        showGameOverScreen();
        return;
    }

    if (guess > state.targetNumber) {
        setFeedback(getRandomOption(FEEDBACK_OPTIONS.high));
        return;
    }

    setFeedback(getRandomOption(FEEDBACK_OPTIONS.low));
}

function showGameOverScreen() {
    const attemptLabel = state.attempts === 1 ? "attempt" : "attempts";
    elements.gameOverMessage.textContent = `Great job — you found ${state.targetNumber} in ${state.attempts} ${attemptLabel}.`;
    showScreen("over");
}

function handleGuessSubmission(event, source) {
    event.preventDefault();

    if (state.gameOver) {
        return;
    }

    const isHomeSource = source === "home";
    const inputElement = isHomeSource ? elements.homeInput : elements.gameInput;
    const errorElement = isHomeSource ? elements.homeError : elements.gameError;

    clearError(elements.homeError, elements.homeInput);
    clearError(elements.gameError, elements.gameInput);

    const validationResult = validateGuess(inputElement.value);

    if (validationResult.error) {
        setError(errorElement, inputElement, validationResult.error);
        inputElement.focus();
        return;
    }

    processGuess(validationResult.guess);
    inputElement.value = "";

    if (state.gameOver) {
        return;
    }

    if (isHomeSource) {
        showScreen("game");
    }

    elements.gameInput.focus();
}

function resetGame() {
    state.targetNumber = generateTargetNumber();
    state.userGuesses = [];
    state.attempts = 0;
    state.gameOver = false;

    elements.homeForm.reset();
    elements.gameForm.reset();

    clearError(elements.homeError, elements.homeInput);
    clearError(elements.gameError, elements.gameInput);

    setFeedback("Fresh round started. Take your best shot.");
    updateAttemptsDisplay();
    renderPreviousGuesses();
    showScreen("home");

    elements.homeInput.focus();
}

function initializeGame() {
    elements.rangeMin.textContent = String(MIN_NUMBER);
    elements.rangeMax.textContent = String(MAX_NUMBER);

    if (elements.rangeMinHeader) {
        elements.rangeMinHeader.textContent = String(MIN_NUMBER);
    }

    if (elements.rangeMaxHeader) {
        elements.rangeMaxHeader.textContent = String(MAX_NUMBER);
    }

    updateAttemptsDisplay();
    renderPreviousGuesses();
    setFeedback("Take your best shot.");
    showScreen("home");

    elements.homeForm.addEventListener("submit", (event) => {
        handleGuessSubmission(event, "home");
    });

    elements.gameForm.addEventListener("submit", (event) => {
        handleGuessSubmission(event, "game");
    });

    if (elements.gameResetButton) {
        elements.gameResetButton.addEventListener("click", resetGame);
    }

    elements.resetButton.addEventListener("click", resetGame);
}

initializeGame();
