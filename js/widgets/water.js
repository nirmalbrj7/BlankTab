import { AppStorage } from '../utils/storage.js';

export const WaterWidget = {
    id: 'water',
    name: 'Water Tracker',
    description: 'Log daily hydration goals.',
    icon: '💧',
    render: () => {
        const div = document.createElement('div');
        div.className = 'widget glass water-widget';
        div.innerHTML = `
            <div class="widget-header">
                <h3>Hydration</h3>
                <div class="widget-controls">
                    <button class="resize-btn">⤢</button>
                    <button class="remove-widget-btn">×</button>
                </div>
            </div>
            <div class="water-container">
                <div id="water-count" class="water-count">0</div>
                <div class="water-controls">
                    <button id="water-minus" class="water-btn">-</button>
                    <button id="water-plus" class="water-btn">+</button>
                </div>
                <p style="text-align: center; opacity: 0.6; margin-top: 0.5rem;">Daily Goal: 8</p>
            </div>
        `;
        return div;
    },
    init: async () => {
        let count = await AppStorage.get('waterCount') || 0;
        const display = document.getElementById('water-count');
        const plus = document.getElementById('water-plus');
        const minus = document.getElementById('water-minus');

        if (!display) return;

        const update = async () => {
            display.textContent = count;
            await AppStorage.set('waterCount', count);
        };
        update();

        plus.onclick = () => { count++; update(); };
        minus.onclick = () => { if (count > 0) count--; update(); };
    }
};
