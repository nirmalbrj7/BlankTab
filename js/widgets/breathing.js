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
            <div class="breathing-circle">
                <span style="font-size: 2rem;">🧘</span>
            </div>
            <div class="breathing-text">Inhale (4s) • Hold (7s) • Exhale (8s)</div>
        `;
        return div;
    },
    init: () => { }
};
