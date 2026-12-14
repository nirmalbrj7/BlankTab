import { AppStorage } from '../utils/storage.js';
import { dashboardCard } from './dashboard-card.js';

const DEFAULT_ZONES = ['Asia/Kathmandu', 'America/Halifax', 'UTC'];
const COMMON_ZONES = [...DEFAULT_ZONES, 'America/New_York', 'America/Toronto',
    'America/Vancouver', 'America/Los_Angeles', 'Europe/London', 'Europe/Paris',
    'Asia/Kolkata', 'Asia/Tokyo', 'Australia/Sydney', 'Pacific/Auckland'];
const MAX_ZONES = 8;
const formatters = new Map();

export function clockFormatter(zone) {
    if (typeof zone !== 'string' || !zone || zone.length > 100) return undefined;
    if (!formatters.has(zone)) {
        try {
            formatters.set(zone, new Intl.DateTimeFormat(undefined, {
                timeZone: zone, hour: 'numeric', minute: '2-digit',
                weekday: 'short', month: 'short', day: 'numeric',
                timeZoneName: 'shortOffset'
            }));
        } catch (error) {
            if (error instanceof RangeError) return undefined;
            throw error;
        }
    }
    return formatters.get(zone);
}

function normalizeZones(value) {
    if (!Array.isArray(value)) return [...DEFAULT_ZONES];
    const seen = new Set();
    return value.filter(zone => {
        const key = clockFormatter(zone)?.resolvedOptions().timeZone;
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
    }).slice(0, MAX_ZONES);
}

export const WorldClockWidget = {
    id: 'world-clock',
    name: 'World Clock',
    description: 'Compare local times and dates across cities, including daylight saving.',
    icon: '🌐',
    render: () => {
        const root = dashboardCard('World Clock', 'world-clock-widget');
        root.insertAdjacentHTML('beforeend', `
            <ul class="dashboard-list world-clock-list"></ul>
            <form class="dashboard-form world-clock-form">
                <label for="blanktab-zone">Add a time zone</label>
                <div class="dashboard-form-fields">
                    <input id="blanktab-zone" list="blanktab-zone-options" placeholder="e.g. Europe/London" required maxlength="100" autocomplete="off" spellcheck="false">
                    <datalist id="blanktab-zone-options"></datalist>
                    <button class="dashboard-action" type="submit">Add</button>
                </div>
                <p class="dashboard-status" role="status"></p>
            </form>`);
        return root;
    },
    init(root) {
        const list = root.querySelector('.world-clock-list');
        const input = root.querySelector('input');
        const options = root.querySelector('datalist');
        const form = root.querySelector('form');
        const submit = form.querySelector('button');
        const status = root.querySelector('.dashboard-status');
        const timeZones = [...new Set([...COMMON_ZONES, ...(Intl.supportedValuesOf?.('timeZone') ?? [])])];
        let zones = [];
        let clocks = [];
        let active = true;
        let timer;

        // Build suggestions only when the user interacts with the input.
        input.addEventListener('focus', () => {
            const fragment = document.createDocumentFragment();
            for (const zone of timeZones) {
                const option = document.createElement('option');
                option.value = zone;
                fragment.append(option);
            }
            options.append(fragment);
        }, { once: true });

        const update = () => {
            const now = new Date();
            for (const [formatter, output] of clocks) {
                output.textContent = formatter.format(now);
            }
        };
        const show = () => {
            list.replaceChildren();
            clocks = [];
            if (!zones.length) {
                const empty = document.createElement('li');
                empty.textContent = 'Add a city or time zone to get started.';
                list.append(empty);
            }
            for (const zone of zones) {
                const row = document.createElement('li');
                const detail = document.createElement('div');
                const label = document.createElement('strong');
                label.textContent = zone.replaceAll('_', ' ');
                const output = document.createElement('span');
                output.className = 'world-clock-time';
                detail.append(label, output);
                const remove = document.createElement('button');
                remove.type = 'button';
                remove.className = 'dashboard-action';
                remove.textContent = 'Remove';
                remove.setAttribute('aria-label', 'Remove ' + zone);
                remove.addEventListener('click', () => {
                    zones = zones.filter(item => item !== zone);
                    persist();
                    show();
                    input.focus();
                });
                row.append(detail, remove);
                list.append(row);
                clocks.push([clockFormatter(zone), output]);
            }
            update();
        };
        function persist() {
            status.textContent = '';
            AppStorage.set('worldClockZones', zones).catch(() => {
                if (active) status.textContent = 'Could not save your time zones.';
            });
        }
        input.disabled = submit.disabled = true;
        AppStorage.get('worldClockZones').then(value => {
            if (!active) return;
            zones = normalizeZones(value);
            show();
        }).catch(() => {
            if (!active) return;
            zones = [...DEFAULT_ZONES];
            show();
            status.textContent = 'Could not load saved time zones.';
        }).finally(() => {
            if (!active) return;
            input.disabled = submit.disabled = false;
            timer = setInterval(update, 1000);
        });

        form.addEventListener('submit', event => {
            event.preventDefault();
            const zone = input.value.trim();
            const formatter = clockFormatter(zone);
            if (!formatter) {
                status.textContent = 'Choose a city/time zone, for example Asia/Kathmandu.';
                return;
            }
            const key = formatter.resolvedOptions().timeZone;
            if (zones.some(saved => clockFormatter(saved).resolvedOptions().timeZone === key)) {
                status.textContent = 'That time zone is already displayed.';
                return;
            }
            if (zones.length >= MAX_ZONES) {
                status.textContent = 'You can display up to 8 time zones.';
                return;
            }
            zones = [...zones, timeZones.find(item => item.toLowerCase() === zone.toLowerCase()) ?? key];
            input.value = '';
            persist();
            show();
        });

        return () => {
            active = false;
            clearInterval(timer);
        };
    }
};
