import { AppStorage } from '../utils/storage.js';
import { dashboardCard } from './dashboard-card.js';

const DAY_MS = 86400000;
export function daysUntil(date, now = new Date()) {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
    const target = new Date(date + 'T00:00:00Z');
    if (!Number.isFinite(target.getTime()) || target.toISOString().slice(0, 10) !== date) return null;
    // Compare civil date labels rather than elapsed hours across DST changes.
    const today = new Date(0);
    today.setUTCFullYear(now.getFullYear(), now.getMonth(), now.getDate());
    return (target.getTime() - today.getTime()) / DAY_MS;
}

export const CountdownWidget = {
    id: 'countdown',
    name: 'Countdown',
    description: 'See the calendar days until a deadline or event.',
    icon: '⏳',
    render: () => {
        const root = dashboardCard('Countdown', 'countdown-widget');
        root.insertAdjacentHTML('beforeend', `
            <p class="countdown-result">Choose an event date.</p>
            <form class="dashboard-form">
                <label for="blanktab-countdown-date">Event date</label>
                <div class="dashboard-form-fields">
                    <input id="blanktab-countdown-date" type="date" required max="9999-12-31">
                    <button class="dashboard-action" type="submit">Save</button>
                </div>
                <p class="dashboard-status" role="status"></p>
            </form>`);
        return root;
    },
    init(root) {
        const field = root.querySelector('input');
        const form = root.querySelector('form');
        const button = form.querySelector('button');
        const output = root.querySelector('.countdown-result');
        const status = root.querySelector('.dashboard-status');
        let committed;
        let active = true;
        field.disabled = button.disabled = true;
        function show() {
            const days = daysUntil(committed);
            output.textContent = days === null ? 'Choose an event date.'
                : days === 0 ? 'Today'
                : days > 0 ? days + (days === 1 ? ' day left' : ' days left')
                : -days + (days === -1 ? ' day ago' : ' days ago');
        }
        AppStorage.get('countdownDate').then(date => {
            if (!active) return;
            committed = date;
            if (daysUntil(date) !== null) field.value = date;
            show();
        }).catch(() => {
            if (active) status.textContent = 'Could not load your saved date.';
        }).finally(() => {
            if (active) field.disabled = button.disabled = false;
        });
        form.addEventListener('submit', async event => {
            event.preventDefault();
            if (daysUntil(field.value) === null) return;
            const date = field.value;
            button.disabled = true;
            try {
                await AppStorage.set('countdownDate', date);
                if (!active) return;
                committed = date;
                status.textContent = 'Date saved.';
                show();
            } catch {
                if (active) status.textContent = 'Could not save your date.';
            } finally {
                if (active) button.disabled = false;
            }
        });
        const timer = setInterval(show, 30_000);
        return () => {
            active = false;
            clearInterval(timer);
        };
    }
};
