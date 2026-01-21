import { AppStorage } from '../utils/storage.js';

export const NotesWidget = {
    id: 'notes',
    name: 'Sticky Notes',
    description: 'Jot down quick thoughts.',
    icon: '📌',
    render: () => {
        const div = document.createElement('div');
        div.className = 'widget glass notes-widget';
        div.innerHTML = `
            <div class="widget-header">
                <h3>Quick Notes</h3>
                 <div class="widget-controls">
                    <button class="resize-btn">⤢</button>
                    <button class="remove-widget-btn">×</button>
                </div>
            </div>
            <textarea id="notes-area" placeholder="Write something down..."></textarea>
        `;
        return div;
    },
    init: async () => {
        const area = document.getElementById('notes-area');
        if (!area) return;
        area.value = await AppStorage.get('notes') || '';
        let timeout;
        area.oninput = () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => AppStorage.set('notes', area.value), 500);
        };
    }
};
