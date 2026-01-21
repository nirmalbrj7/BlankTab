export const BreathingWidget = {
    id: 'breathing',
    name: 'Zen Breath',
    description: 'Relax with 4-7-8 breathing.',
    icon: '🧘',
    render: () => {
        const div = document.createElement('div');
        div.className = 'widget glass breathing-widget';
        div.innerHTML = `
            <div class="widget-header">
                <h3>Zen Breath</h3>
                <div class="widget-controls">
                    <button class="resize-btn">⤢</button>
                    <button class="remove-widget-btn">×</button>
                </div>
            </div>
            <div class="breathing-container">
                <div class="breathing-circle">
                    <div class="breathing-timer">4</div>
                </div>
                <div class="breathing-phase">Inhale</div>
                <div class="breathing-instruction">4-7-8 Technique</div>
            </div>
        `;
        return div;
    },
    init: () => {
        const widgetEl = document.querySelector('.breathing-widget');
        if (!widgetEl) return;

        const circle = widgetEl.querySelector('.breathing-circle');
        const timerText = widgetEl.querySelector('.breathing-timer');
        const phaseText = widgetEl.querySelector('.breathing-phase');
        if (!circle || !timerText || !phaseText) return;

        const phases = [
            { name: 'Inhale', duration: 4, class: 'inhale' },
            { name: 'Hold', duration: 7, class: 'hold' },
            { name: 'Exhale', duration: 8, class: 'exhale' }
        ];

        let currentPhaseIdx = 0;
        let timeLeft = phases[0].duration;

        const updateBreathing = () => {
            const phase = phases[currentPhaseIdx];

            // Update Text
            phaseText.textContent = phase.name;
            timerText.textContent = timeLeft;

            // Update Classes for Animation/Color
            circle.className = `breathing-circle ${phase.class}`;

            if (timeLeft <= 1) {
                currentPhaseIdx = (currentPhaseIdx + 1) % phases.length;
                timeLeft = phases[currentPhaseIdx].duration;
            } else {
                timeLeft--;
            }
        };

        // Initial call
        updateBreathing();

        // Timer interval
        const interval = setInterval(() => {
            // Check if element still exists in DOM (to stop interval when widget removed)
            if (!document.body.contains(circle)) {
                clearInterval(interval);
                return;
            }
            updateBreathing();
        }, 1000);
    }
};

