const textContainer = document.getElementById("textToType");
const hiddenInput = document.getElementById("hiddenInput");
const chars = textContainer.querySelectorAll(".char");
const wpmElem = document.getElementById("wpm");
const accuracyElem = document.getElementById("accuracy");

let currentIndex = 0;
let startTime = null;
let correctCount = 0;
let totalTyped = 0;

function updateStats() {
  const elapsedMinutes = (Date.now() - startTime) / 60000;
  const wpm = elapsedMinutes > 0 ? Math.round((correctCount / 5) / elapsedMinutes) : 0;
  const accuracy = totalTyped > 0 ? Math.round((correctCount / totalTyped) * 100) : 100;
  wpmElem.textContent = wpm;
  accuracyElem.textContent = accuracy + "%";
}

hiddenInput.addEventListener("input", (e) => {
  if (!startTime) startTime = Date.now();

  const typedChar = e.target.value.slice(-1); // last typed character
  const currentChar = chars[currentIndex];

  if (!currentChar) return; // finished typing

  totalTyped++;

  if (typedChar === currentChar.textContent) {
    currentChar.classList.add("correct");
    correctCount++;
  } else {
    currentChar.classList.add("incorrect");
  }

  currentIndex++;
  updateStats();
});

// Keep focus on hidden input so typing works anywhere
document.addEventListener("keydown", () => hiddenInput.focus());
