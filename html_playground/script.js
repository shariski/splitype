const text = "Hello split keyboard world!";
const typingText = document.getElementById("typing-text");

let currentIndex = 0;

// Render text with each letter in a span
for (let char of text) {
  const span = document.createElement("span");
  span.textContent = char;
  span.classList.add("char");
  typingText.appendChild(span);
}

const chars = document.querySelectorAll(".char");
updateCursor();

// Listen for key presses
document.addEventListener("keydown", (e) => {
  if (e.key.length === 1) {
    if (currentIndex < chars.length) {
      if (e.key === chars[currentIndex].textContent) {
        chars[currentIndex].classList.add("correct");
      } else {
        chars[currentIndex].classList.add("incorrect");
      }
      currentIndex++;
      updateCursor();
    }
  } else if (e.key === "Backspace") {
    if (currentIndex > 0) {
      currentIndex--;
      chars[currentIndex].classList.remove("correct", "incorrect");
      updateCursor();
    }
  }
});

// Update cursor position
function updateCursor() {
  // Remove old cursor
  document.querySelectorAll(".cursor").forEach(el => el.remove());

  if (currentIndex < chars.length) {
    const cursor = document.createElement("span");
    cursor.classList.add("cursor");
    chars[currentIndex].appendChild(cursor);
  }
}
