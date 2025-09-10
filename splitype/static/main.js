// Get DOM Elements
const typingArea = document.getElementById("typingArea");
const wpmDisplay = document.getElementById("wpm");
const ovrAcyDisplay = document.getElementById("ovrAcy");
const leftAcyDisplay = document.getElementById("leftAcy");
const rightAcyDisplay = document.getElementById("rightAcy");
const textContainer = document.getElementById("textContainer");
const errorCanvas = document.getElementById("frequencyChart");
const chartCtx = errorCanvas.getContext('2d');
const keyHalfMap = {
    // Left hand
    '1': 'left', '2': 'left', '3': 'left', '4': 'left', '5': 'left',
    '`': 'left', 'q': 'left', 'w': 'left', 'e': 'left', 'r': 'left', 't': 'left',
    ' ': 'left', 'a': 'left', 's': 'left', 'd': 'left', 'f': 'left', 'g': 'left',
    'z': 'left', 'x': 'left', 'c': 'left', 'v': 'left', 'b': 'left',
    '!': 'left', '@': 'left', '#': 'left', '$': 'left', '%': 'left',
    '~': 'left', 'Q': 'left', 'W': 'left', 'E': 'left', 'R': 'left', 'T': 'left',
    'A': 'left', 'S': 'left', 'D': 'left', 'F': 'left', 'G': 'left',
    'Z': 'left', 'X': 'left', 'C': 'left', 'V': 'left', 'B': 'left',
    // Right hand
    '6': 'right', '7': 'right', '8': 'right', '9': 'right', '0': 'right',
    'y': 'right', 'u': 'right', 'i': 'right', 'o': 'right', 'p': 'right', '-': 'right',
    'h': 'right', 'j': 'right', 'k': 'right', 'l': 'right', ';': 'right', "'": 'right',
    'n': 'right', 'm': 'right', ',': 'right', '.': 'right', '/': 'right',
    '\n': 'right',
    '^': 'right', '&': 'right', '*': 'right', '(': 'right', ')': 'right',
    'Y': 'right', 'U': 'right', 'I': 'right', 'O': 'right', 'P': 'right', '_': 'right',
    'H': 'right', 'J': 'right', 'K': 'right', 'L': 'right', ':': 'right', '"': 'right',
    'N': 'right', 'M': 'right', '<': 'right', '>': 'right', '?': 'right',
};
let typingData = [];
let textToType;
let currentIndex = 0;
let startTime = null;
let totalCorrectKeyStrokes = 0;
let wpm = 0;
let summaryResult;
let isFinished = false;
let isResetting = false;
let report = false;
let chartInstance = null;
let wpmInterval;
// --- INITIALIZATION ---
// Populate the text container with spans and initialize typingData
async function initTyping() {
    // Default text
    textToType = "The quick brown fox jumps over the lazy dog".trim();
    try {
        // Fetch a joke
        const response = await fetch("https://icanhazdadjoke.com", {
            headers: {
                "Accept": "application/json",
                "User-Agent": "Splitype (https://gitlab.com/shariski)"
            }
        });
        const data = await response.json();
        if (data?.joke) {
            textToType = data.joke.trim();
        }
    }
    catch (err) {
        console.warn("Failed to fetch joke, using default text.");
    }
    // Now populate textContainer
    for (let i = 0; i < textToType.length; i++) {
        const char = textToType[i];
        const span = document.createElement('span');
        span.innerText = char;
        textContainer.appendChild(span);
        typingData.push({
            char_index: i,
            target: char,
            typed: null,
            half: keyHalfMap[char] ?? 'right',
            typed_at: null,
            correct: null,
            element: span
        });
    }
    // Set the initial cursor
    typingData[0].element.classList.add('cursor');
    // Make the textarea focus when the text container is clicked
    textContainer.addEventListener('click', () => {
        typingArea.focus();
    });
}
// Call the async initializer
initTyping();
// --- CORE LOGIC ---
async function safeReset() {
    if (isResetting)
        return;
    isResetting = true;
    reset();
    await initTyping();
    isResetting = false;
}
function reset() {
    if (wpmInterval) {
        clearInterval(wpmInterval);
    }
    wpmInterval = undefined;
    wpm = 0;
    typingData = [];
    currentIndex = 0;
    startTime = null;
    totalCorrectKeyStrokes = 0;
    report = false;
    resetDisplay();
    isFinished = false;
}
function resetDisplay() {
    textContainer?.replaceChildren();
    wpmDisplay.textContent = wpm.toString();
    typingArea.disabled = false;
    updateStats();
    if (isFinished)
        chartInstance.destroy();
}
function startTyping() {
    if (!startTime) {
        startTime = Date.now();
        // Start the WPM interval timer only when typing begins
        wpmInterval = setInterval(updateWPM, 1000);
    }
}
function updateWPM() {
    if (!startTime || isFinished)
        return;
    const elapsedMinutes = (Date.now() - startTime) / 60000;
    const grossWPM = (totalCorrectKeyStrokes / 5) / elapsedMinutes;
    wpm = Math.round(grossWPM > 0 ? grossWPM : 0);
    wpmDisplay.textContent = wpm.toString();
}
function calculateAccuracy() {
    const typedChars = typingData.filter(o => o.correct !== null);
    const correctChars = typedChars.filter(o => o.correct === true);
    const leftTyped = typedChars.filter(o => o.half === 'left');
    const rightTyped = typedChars.filter(o => o.half === 'right');
    const leftCorrect = leftTyped.filter(o => o.correct === true);
    const rightCorrect = rightTyped.filter(o => o.correct === true);
    const safeDivide = (correct, total) => total === 0 ? 100 : Math.round((correct / total) * 100);
    return {
        ovrAcy: safeDivide(correctChars.length, typedChars.length),
        leftAcy: safeDivide(leftCorrect.length, leftTyped.length),
        rightAcy: safeDivide(rightCorrect.length, rightTyped.length)
    };
}
function updateStats() {
    // WPM is updated by its own interval
    summaryResult = calculateAccuracy();
    ovrAcyDisplay.textContent = summaryResult.ovrAcy.toString() + '%';
    leftAcyDisplay.textContent = summaryResult.leftAcy.toString() + '%';
    rightAcyDisplay.textContent = summaryResult.rightAcy.toString() + '%';
}
function finishTest() {
    isFinished = true;
    // typingArea.disabled = true;
    // Final WPM and Accuracy calculation
    updateWPM();
    updateStats();
    if (wpmInterval) {
        clearInterval(wpmInterval);
        wpmInterval = undefined;
    }
    // Remove cursor from last character
    if (currentIndex > 0) {
        typingData[currentIndex - 1].element.classList.remove('cursor');
    }
    else {
        typingData[0].element.classList.remove('cursor');
    }
    if (!report) {
        sendReport();
        renderChart();
        report = true;
    }
}
// --- EVENT HANDLING ---
typingArea.addEventListener("keydown", (event) => {
    // Handle refresh when hit Tab
    if (event.key === 'Tab') {
        event.preventDefault();
        safeReset();
        return;
    }
    if (isFinished)
        return;
    startTyping();
    const currentData = typingData[currentIndex];
    // Handle Backspace
    if (event.key === 'Backspace') {
        if (currentIndex === 0)
            return; // Can't go back further
        // Remove cursor from current position
        currentData.element.classList.remove('cursor');
        currentIndex--; // Move back
        const prevData = typingData[currentIndex];
        // Reset previous character's state
        prevData.element.className = 'cursor'; // Reset classes and add cursor
        if (prevData.correct) {
            totalCorrectKeyStrokes--; // Decrement if it was a correct stroke
            prevData.typed = null;
            prevData.correct = null;
            prevData.typed_at = null;
        }
    }
    // Handle regular character input
    else if (event.key.length === 1) { // Process only single characters
        currentData.typed = event.key;
        currentData.typed_at = new Date();
        currentData.element.classList.remove('cursor');
        if (currentData.target === event.key) {
            currentData.correct = currentData.correct === null ? true : currentData.correct;
            currentData.element.classList.add('correct');
            totalCorrectKeyStrokes++;
        }
        else {
            currentData.correct = false;
            currentData.element.classList.add('incorrect');
        }
        currentIndex++;
        // Check if test is finished
        if (currentIndex === typingData.length) {
            finishTest();
        }
        else {
            // Move cursor to the next character
            typingData[currentIndex].element.classList.add('cursor');
        }
        updateStats();
    }
    event.preventDefault(); // Prevent default actions like typing in the textarea
});
// --- FINAL REPORTING ---
function sendReport() {
    fetch("/stats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            summary: {
                case_id: 1,
                wpm: wpm,
                ovr_acy: summaryResult.ovrAcy,
                left_acy: summaryResult.leftAcy,
                right_acy: summaryResult.rightAcy
            },
            stats: typingData.map(({ element, ...rest }) => rest) // Exclude DOM element from JSON
        })
    })
        .then(response => response.json())
        .catch(error => console.error(error));
}
function renderChart() {
    const errorFrequency = Object.entries(typingData.reduce((a, { target, correct }) => {
        if (!correct) {
            a[target] = (a[target] || 0) + 1;
        }
        else {
            a[target] = (a[target] || 0) + 0;
        }
        return a;
    }, {}))
        .sort((a, b) => b[1] - a[1]) // Sort by count descending
        .map(([target, count]) => ({ target, count }));
    const labels = errorFrequency.map(item => item.target === ' ' ? 'Space' : item.target);
    const counts = errorFrequency.map(item => item.count);
    chartInstance = new Chart(chartCtx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                    label: 'Mistake Frequency',
                    data: counts,
                    backgroundColor: 'rgba(255, 99, 132, 0.7)',
                }]
        },
        options: {
            scales: {
                x: {
                    ticks: {
                        autoSkip: false
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1,
                    }
                }
            }
        }
    });
}
