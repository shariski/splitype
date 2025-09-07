const typingArea = document.getElementById("typingArea");
const wpmDisplay = document.getElementById("wpm");
const ovrAcyDisplay = document.getElementById("ovrAcy");
const leftAcyDisplay = document.getElementById("leftAcy");
const rightAcyDisplay = document.getElementById("rightAcy");
const textToType = document.getElementById("textToType").innerText;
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
const typingData = [];
let startTime = null;
let totalCorrectKeyStrokes = 0;
let wpm = 0;
let summaryResult;
let isFinished = false;
let report = false;
const interval = setInterval(() => {
    if (!startTime)
        return;
    const now = Date.now();
    const elapsedMinutes = (now - startTime) / 1000 / 60; // convert ms → min
    wpm = elapsedMinutes > 0 ? (totalCorrectKeyStrokes / 5) / elapsedMinutes : 0;
    wpm = Math.round((wpm + Number.EPSILON) * 100) / 100;
    console.log('Current WPM:', wpm);
    if (isFinished) {
        clearInterval(interval);
        console.log('Typing finished! Final WPM:', wpm);
    }
}, 1000); // update every second
for (let i = 0; i < textToType.length; i++) {
    const letter = textToType[i];
    const initData = { char_index: i, target: letter, typed: null, half: keyHalfMap[letter], typed_at: null, correct: null };
    typingData.push(initData);
}
function startTyping() {
    if (!startTime)
        startTime = Date.now();
}
// function calculateWPM(): number {
//   if (!startTime) return 0;
//   const timeMinutes = (Date.now() - startTime) / 1000 / 60;
//   return Math.round((totalCorrectKeyStrokes / 5) / timeMinutes) || 0;
// }
function calculateAccuracy() {
    const leftHalf = typingData.filter(o => o.half === 'left');
    const rightHalf = typingData.filter(o => o.half === 'right');
    const safeDivide = (correct, total) => total === 0 ? 0 : Math.round(((correct / total) * 100 + Number.EPSILON) * 100) / 100;
    return {
        ovrAcy: safeDivide(typingData.filter(o => o.correct === true).length, typingData.filter(o => o.correct !== null).length),
        leftAcy: safeDivide(leftHalf.filter(o => o.correct === true).length, leftHalf.filter(o => o.correct !== null).length),
        rightAcy: safeDivide(rightHalf.filter(o => o.correct === true).length, rightHalf.filter(o => o.correct !== null).length)
    };
}
function updateStats() {
    wpmDisplay.textContent = wpm.toString();
    summaryResult = calculateAccuracy();
    ovrAcyDisplay.textContent = summaryResult.ovrAcy.toString() + '%';
    leftAcyDisplay.textContent = summaryResult.leftAcy.toString() + '%';
    rightAcyDisplay.textContent = summaryResult.rightAcy.toString() + '%';
}
typingArea.addEventListener("input", () => {
    startTyping();
    const typedText = typingArea.value;
    const index = typedText.length - 1;
    const currentChar = typedText[index];
    const targetData = typingData[index];
    if (typedText.length === typingData.length) {
        isFinished = true;
    }
    else {
        isFinished = false;
    }
    if (currentChar !== undefined) {
        if (targetData?.typed === null) {
            targetData.typed = currentChar;
            targetData.typed_at = new Date();
            if (currentChar !== targetData.target) {
                targetData.correct = false;
            }
            else {
                targetData.correct = true;
                totalCorrectKeyStrokes++;
            }
        }
    }
    console.log(targetData);
    if (!isFinished) {
        updateStats();
    }
    else {
        typingArea.disabled = true;
        if (!report) {
            fetch("/stats", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    summary: {
                        case_id: 1,
                        wpm: wpm,
                        ovr_acy: summaryResult.ovrAcy,
                        left_acy: summaryResult.leftAcy,
                        right_acy: summaryResult.rightAcy
                    },
                    stats: typingData
                })
            })
                .then(response => response.json())
                .catch(error => console.error(error));
            const errorFrequency = Object.entries(typingData.reduce((a, { target, correct }) => {
                if (!correct) {
                    a[target] = (a[target] || 0) + 1;
                }
                else {
                    a[target] = (a[target] || 0) + 0;
                }
                return a;
            }, {}))
                .sort((a, b) => a[0].localeCompare(b[0]))
                .map(([target, count]) => ({ target, count }));
            const labels = errorFrequency.map(item => item.target);
            const counts = errorFrequency.map(item => item.count);
            new Chart(chartCtx, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                            label: 'Incorrect Count',
                            data: counts,
                            backgroundColor: 'rgba(255, 99, 132, 0.7)',
                            borderColor: 'rgba(255, 99, 132, 1)',
                            borderWidth: 1
                        }]
                },
                options: {
                    scales: {
                        y: {
                            beginAtZero: true,
                            precision: 0,
                            ticks: {
                                stepSize: 1,
                                precision: 0
                            }
                        }
                    }
                }
            });
            report = true;
        }
    }
});
typingArea.addEventListener("keydown", function (event) {
    console.log(event);
});
