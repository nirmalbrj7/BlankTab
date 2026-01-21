import { AppStorage } from '../utils/storage.js';

export const CalculatorWidget = {
    id: 'calculator',
    name: 'Quick Calc',
    description: 'Simple arithmetic tool.',
    icon: '🧮',
    render: () => {
        const div = document.createElement('div');
        div.className = 'widget glass calc-widget';
        div.innerHTML = `
            <div class="widget-header">
                <h3>Quick Calc</h3>
                <div class="widget-controls">
                    <button class="resize-btn" title="Toggle Size">⤢</button>
                    <button class="remove-widget-btn" title="Remove">×</button>
                </div>
            </div>
            <input type="text" id="calc-display" class="calc-display" readonly value="0">
            <div class="calc-grid">
                <button class="calc-btn op" data-val="C">C</button>
                <button class="calc-btn op" data-val="/">/</button>
                <button class="calc-btn op" data-val="*">×</button>
                <button class="calc-btn op" data-val="-">-</button>
                <button class="calc-btn" data-val="7">7</button>
                <button class="calc-btn" data-val="8">8</button>
                <button class="calc-btn" data-val="9">9</button>
                <button class="calc-btn op" data-val="+">+</button>
                <button class="calc-btn" data-val="4">4</button>
                <button class="calc-btn" data-val="5">5</button>
                <button class="calc-btn" data-val="6">6</button>
                <button class="calc-btn op" data-val="=">=</button>
                <button class="calc-btn" data-val="1">1</button>
                <button class="calc-btn" data-val="2">2</button>
                <button class="calc-btn" data-val="3">3</button>
                <button class="calc-btn" data-val="0">0</button>
            </div>
        `;
        return div;
    },
    init: () => {
        const display = document.getElementById('calc-display');
        if (!display) return;
        let currentExp = '';

        document.querySelectorAll('.calc-btn').forEach(btn => {
            btn.onclick = () => {
                const val = btn.dataset.val;
                if (val === 'C') {
                    currentExp = '';
                    display.value = '0';
                } else if (val === '=') {
                    try {
                        display.value = eval(currentExp) || '0';
                        currentExp = display.value;
                    } catch {
                        display.value = 'Error';
                        currentExp = '';
                    }
                } else {
                    currentExp += val;
                    display.value = currentExp;
                }
            };
        });
    }
};
