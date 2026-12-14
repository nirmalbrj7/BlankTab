/**
 * BlankTab - Main Application Logic
 */
import { AppStorage } from './utils/storage.js';
import { TodoWidget } from './widgets/todo.js';
import { NotesWidget } from './widgets/notes.js';
import { WeatherWidget } from './widgets/weather.js';
import { PomodoroWidget } from './widgets/pomodoro.js';
import { WaterWidget } from './widgets/water.js';
import { QuoteWidget } from './widgets/quote.js';
import { BreathingWidget } from './widgets/breathing.js';
import { CalculatorWidget } from './widgets/calculator.js';
import { DictionaryWidget } from './widgets/dictionary.js';
import { NepaliCalendarWidget } from './widgets/calendar.js';
import { BookmarksWidget } from './widgets/bookmarks.js';
import { WorldClockWidget } from './widgets/world-clock.js';
import { CountdownWidget } from './widgets/countdown.js';
import { InboxLinksWidget } from './widgets/inbox-links.js';

// --- Registry ---
const WIDGET_REGISTRY = {
    [TodoWidget.id]: TodoWidget,
    [NotesWidget.id]: NotesWidget,
    [WeatherWidget.id]: WeatherWidget,
    [PomodoroWidget.id]: PomodoroWidget,
    [WaterWidget.id]: WaterWidget,
    [QuoteWidget.id]: QuoteWidget,
    [BreathingWidget.id]: BreathingWidget,
    [CalculatorWidget.id]: CalculatorWidget,
    [DictionaryWidget.id]: DictionaryWidget,
    [NepaliCalendarWidget.id]: NepaliCalendarWidget,
    [BookmarksWidget.id]: BookmarksWidget,
    [WorldClockWidget.id]: WorldClockWidget,
    [CountdownWidget.id]: CountdownWidget,
    [InboxLinksWidget.id]: InboxLinksWidget
};

// --- State ---
let installedWidgets = []; // Array of IDs
const widgetCleanup = new Map();
let widgetSizes = {}; // Map ID -> 'wide' | 'full' | undefined (normal)

// --- DnD State ---
let dragSrcId = null;

// --- Core Logic ---

async function loadState() {
    installedWidgets = await AppStorage.get('installedWidgets');
    if (!installedWidgets) {
        // Default widgets for new user
        installedWidgets = ['clock', 'nepali-calendar', 'dictionary', 'bookmarks', 'todo'];
    }

    widgetSizes = await AppStorage.get('widgetSizes') || {};

    // Theme
    const settings = await AppStorage.get('settings');
    const sel = document.getElementById('theme-select');
    const theme = Array.from(sel.options).some(option => option.value === settings?.theme)
        ? settings.theme : 'dark';
    document.body.dataset.theme = theme;
    sel.value = theme;
}

async function saveState() {
    await AppStorage.set('installedWidgets', installedWidgets.filter(id => id !== 'clock'));
    await AppStorage.set('widgetSizes', widgetSizes);
}

// --- Dashboard Rendering ---

async function renderDashboard() {
    const container = document.getElementById('widget-container');
    for (const cleanup of widgetCleanup.values()) cleanup();
    widgetCleanup.clear();
    container.replaceChildren();

    for (const id of installedWidgets) {
        if (id === 'clock') continue; // Skip header elements if they got in list

        const widget = WIDGET_REGISTRY[id];
        if (widget) {
            const el = widget.render();
            el.dataset.id = id;
            el.setAttribute('draggable', 'true');

            // Apply Size
            const size = widgetSizes[id];
            if (size === 'wide') {
                el.classList.add('wide');
            } else if (size === 'full') {
                el.classList.add('full');
            }

            // Drag and Drop Events
            el.addEventListener('dragstart', handleDragStart);
            el.addEventListener('dragover', handleDragOver);
            el.addEventListener('dragleave', handleDragLeave);
            el.addEventListener('drop', handleDrop);
            el.addEventListener('dragend', handleDragEnd);

            // Bind Control Events (Resize / Remove)
            const resizeBtn = el.querySelector('.resize-btn');
            if (resizeBtn) {
                resizeBtn.onclick = async () => {
                    // Cycle: Normal -> Wide -> Full -> Normal
                    const currentSize = widgetSizes[id];
                    if (!currentSize) {
                        widgetSizes[id] = 'wide';
                        el.classList.add('wide');
                    } else if (currentSize === 'wide') {
                        widgetSizes[id] = 'full';
                        el.classList.remove('wide');
                        el.classList.add('full');
                    } else {
                        delete widgetSizes[id];
                        el.classList.remove('wide', 'full');
                    }
                    await AppStorage.set('widgetSizes', widgetSizes);
                };
            }

            const removeBtn = el.querySelector('.remove-widget-btn');
            if (removeBtn) {
                removeBtn.onclick = async () => {
                    if (confirm(`Remove ${widget.name}?`)) {
                        installedWidgets = installedWidgets.filter(w => w !== id);
                        await AppStorage.set('installedWidgets', installedWidgets);
                        renderDashboard();
                    }
                };
            }

            container.appendChild(el);

            // Init Logic (Delay for DOM)
            setTimeout(() => {
                if (!el.isConnected) return;
                const cleanup = widget.init?.(el);
                if (typeof cleanup === 'function') widgetCleanup.set(el, cleanup);
            }, 0);
        }
    }
}

// --- Drag and Drop Handlers ---

function handleDragStart(e) {
    dragSrcId = this.dataset.id;
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', dragSrcId);
}

function handleDragOver(e) {
    if (e.preventDefault) {
        e.preventDefault(); // Necessary. Allows us to drop.
    }
    e.dataTransfer.dropEffect = 'move';

    const target = this.closest('.widget');
    if (target && target.dataset.id !== dragSrcId) {
        target.classList.add('drag-over');
    }
    return false;
}

function handleDragLeave(e) {
    this.classList.remove('drag-over');
}

async function handleDrop(e) {
    if (e.stopPropagation) {
        e.stopPropagation(); // stops the browser from redirecting.
    }

    const target = this.closest('.widget');
    if (target) target.classList.remove('drag-over');

    const targetId = target ? target.dataset.id : null;

    if (dragSrcId && targetId && dragSrcId !== targetId) {
        // Reorder array
        const srcIdx = installedWidgets.indexOf(dragSrcId);
        const tgtIdx = installedWidgets.indexOf(targetId);

        if (srcIdx > -1 && tgtIdx > -1) {
            installedWidgets.splice(srcIdx, 1);
            installedWidgets.splice(tgtIdx, 0, dragSrcId);

            await saveState();
            await renderDashboard(); // Re-render to reflect order
        }
    }
    return false;
}

function handleDragEnd(e) {
    this.classList.remove('dragging');
    document.querySelectorAll('.widget').forEach(w => w.classList.remove('drag-over'));
}


// --- Marketplace ---

function renderMarketplace() {
    const grid = document.getElementById('marketplace-grid');
    grid.innerHTML = '';

    Object.values(WIDGET_REGISTRY).forEach(widget => {
        const isInstalled = installedWidgets.includes(widget.id);
        const item = document.createElement('div');
        item.className = 'market-item';
        item.innerHTML = `
            <div class="market-icon-container" style="font-size: 1.5rem;">${widget.icon}</div>
            <h4>${widget.name}</h4>
            <p>${widget.description}</p>
            <button class="install-btn ${isInstalled ? 'remove' : ''}">
                ${isInstalled ? 'Remove' : 'Install'}
            </button>
        `;

        item.querySelector('button').onclick = async () => {
            if (isInstalled) {
                installedWidgets = installedWidgets.filter(id => id !== widget.id);
            } else {
                installedWidgets.push(widget.id);
            }
            await AppStorage.set('installedWidgets', installedWidgets);
            renderMarketplace(); // Update button state
            renderDashboard();   // Update background
        };

        grid.appendChild(item);
    });
}

// --- Global UI ---

function updateClock() {
    const now = new Date();
    document.getElementById('clock').textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    document.getElementById('date').textContent = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
}

// --- Initialization ---

document.addEventListener('DOMContentLoaded', async () => {
    try {
        await loadState();
    } catch (error) {
        console.warn('Could not load dashboard preferences.', error);
        if (!installedWidgets?.length) installedWidgets = ['nepali-calendar', 'dictionary', 'bookmarks', 'todo'];
    }

    // Initial Render
    updateClock();
    setInterval(updateClock, 1000);

    await renderDashboard();

    // Event Listeners
    document.getElementById('marketplace-toggle').onclick = () => {
        renderMarketplace();
        document.getElementById('marketplace-modal').classList.remove('hidden');
    };

    document.getElementById('settings-toggle').onclick = () => {
        document.getElementById('settings-panel').classList.remove('hidden');
    };

    document.querySelectorAll('.close-modal').forEach(b => {
        b.onclick = () => {
            document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
        };
    });

    document.getElementById('save-settings').onclick = async () => {
        const theme = document.getElementById('theme-select').value;
        const status = document.getElementById('settings-status');
        try {
            const settings = await AppStorage.get('settings');
            await AppStorage.set('settings', { ...settings, theme });
            document.body.dataset.theme = theme;
            status.textContent = '';
            document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
        } catch {
            status.textContent = 'Could not save settings. Please try again.';
        }
    };
});
