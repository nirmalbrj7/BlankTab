export const PomodoroWidget = {
    id: 'pomodoro',
    name: 'Focus Timer',
    description: 'Stay productive with 25m intervals.',
    icon: '🍅',
    render: () => {
        const div = document.createElement('div');
        div.className = 'widget glass pomodoro-widget';
        div.innerHTML = `
            <div class="widget-header">
                <h3>Focus Timer</h3>
                <div class="widget-controls">
                    <button class="resize-btn">⤢</button>
                    <button class="remove-widget-btn">×</button>
                </div>
            </div>
            <div id="pomodoro-display" class="timer-display">25:00</div>
            <div class="timer-controls">
                <button id="pomo-start" class="timer-btn">Start</button>
                <button id="pomo-reset" class="timer-btn">Reset</button>
            </div>
        `;
        return div;
    },
    init: () => {
        let timeLeft = 25 * 60;
        let timerId = null;
        const display = document.getElementById('pomodoro-display');
        const startBtn = document.getElementById('pomo-start');
        const resetBtn = document.getElementById('pomo-reset');

        if (!display) return;

        const updateDisplay = () => {
            const m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
            const s = (timeLeft % 60).toString().padStart(2, '0');
            display.textContent = `${m}:${s}`;
        };

        startBtn.onclick = () => {
            if (timerId) {
                clearInterval(timerId);
                timerId = null;
                startBtn.textContent = 'Start';
            } else {
                timerId = setInterval(() => {
                    if (timeLeft > 0) {
                        timeLeft--;
                        updateDisplay();
                    } else {
                        clearInterval(timerId);
                        alert("Time's up! Take a break.");
                    }
                }, 1000);
                startBtn.textContent = 'Pause';
            }
        };

        resetBtn.onclick = () => {
            clearInterval(timerId);
            timerId = null;
            timeLeft = 25 * 60;
            updateDisplay();
            startBtn.textContent = 'Start';
        };
    }
};
