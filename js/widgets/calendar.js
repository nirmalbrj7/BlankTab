import { NepaliDateUtil } from '../utils/nepali-date.js';

export const NepaliCalendarWidget = {
    id: 'nepali-calendar',
    name: 'Nepali Calendar',
    description: 'Current Nepali Date (Miti).',
    icon: '📅',
    render: () => {
        const div = document.createElement('div');
        div.className = 'widget glass nepali-widget';
        div.innerHTML = `
            <div class="widget-header">
                <h3>Nepali Patro</h3>
                <div class="widget-controls">
                    <button class="resize-btn" title="Change Size">⤢</button>
                    <button class="remove-widget-btn" title="Remove">×</button>
                </div>
            </div>
            <div class="nepali-date-display">
                <div class="nepali-day" id="np-day">1</div>
                <div class="nepali-month-year" id="np-month-year">Baishakh 2081</div>
                <div class="nepali-weekday" id="np-weekday">Sunday</div>
            </div>
        `;
        return div;
    },
    init: () => {
        const npDay = document.getElementById('np-day');
        const npMY = document.getElementById('np-month-year');
        const npWeek = document.getElementById('np-weekday');

        const update = () => {
            const date = NepaliDateUtil.getCurrentDate();
            if (npDay) npDay.textContent = date.day;
            if (npMY) npMY.textContent = `${date.month} ${date.year}`;
            if (npWeek) npWeek.textContent = date.dayOfWeek;
        };

        update();
        // Update every minute (overkill but safe)
        setInterval(update, 60000);
    }
};
