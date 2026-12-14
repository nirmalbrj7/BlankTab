import { AppStorage } from '../utils/storage.js';

function parseBookmarkUrl(value) {
    const trimmed = typeof value === 'string' ? value.trim() : '';
    if (!trimmed) return null;
    try {
        const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`);
        if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return null;
        return url;
    } catch {
        return null;
    }
}

export const BookmarksWidget = {
    id: 'bookmarks',
    name: 'Shortcuts',
    description: 'Quick links to your favorite sites.',
    icon: '🔗',
    render: () => {
        const div = document.createElement('div');
        div.className = 'widget glass bookmarks-widget';
        div.innerHTML = `
            <div class="widget-header">
                <h3>Bookmarks</h3>
                <div class="widget-controls">
                    <button id="add-bm-btn" title="Add Link">+</button>
                    <button class="resize-btn">⤢</button>
                    <button class="remove-widget-btn">×</button>
                </div>
            </div>
            <div id="bm-grid" class="bm-grid"></div>
        `;
        return div;
    },
    init: async () => {
        const grid = document.getElementById('bm-grid');
        const addBtn = document.getElementById('add-bm-btn');
        if (!grid) return;

        let links = await AppStorage.get('bookmarks') || [
            { name: 'Google', url: 'https://google.com' },
            { name: 'YouTube', url: 'https://youtube.com' }
        ];

        const render = () => {
            grid.innerHTML = '';
            links.forEach((link, i) => {
                const item = document.createElement('div');
                item.className = 'bm-item glass';
                const url = parseBookmarkUrl(link?.url);
                const destination = document.createElement(url ? 'a' : 'span');
                destination.className = 'bm-link';
                if (url) {
                    destination.href = url.href;
                    destination.target = '_blank';
                    destination.rel = 'noopener noreferrer';
                }
                destination.textContent = link?.name || url?.hostname || 'Invalid link';

                const remove = document.createElement('button');
                remove.className = 'bm-del';
                remove.type = 'button';
                remove.title = 'Delete bookmark';
                remove.textContent = '×';
                item.append(destination, remove);
                remove.onclick = async () => {
                    links.splice(i, 1);
                    await AppStorage.set('bookmarks', links);
                    render();
                };
                grid.appendChild(item);
            });
        };

        addBtn.onclick = async () => {
            const url = prompt('Enter URL:');
            if (url) {
                const destination = parseBookmarkUrl(url);
                if (!destination) {
                    alert('Enter a valid http:// or https:// link.');
                    return;
                }
                const name = prompt('Enter Name:')?.trim() || destination.hostname;
                links.push({ name, url: destination.href });
                await AppStorage.set('bookmarks', links);
                render();
            }
        };

        render();
    }
};
