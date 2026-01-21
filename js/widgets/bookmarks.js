import { AppStorage } from '../utils/storage.js';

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
                item.innerHTML = `
                    <a href="${link.url}" target="_blank" class="bm-link">
                        <img src="https://www.google.com/s2/favicons?domain=${link.url}&sz=32" onerror="this.src='icon.png'">
                        <span>${link.name}</span>
                    </a>
                    <button class="bm-del" title="Delete">×</button>
                `;
                item.querySelector('.bm-del').onclick = async (e) => {
                    e.stopPropagation(); // prevent click on link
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
                const name = prompt('Enter Name:') || 'Link';
                const finalUrl = url.startsWith('http') ? url : `https://${url}`;
                links.push({ name, url: finalUrl });
                await AppStorage.set('bookmarks', links);
                render();
            }
        };

        render();
    }
};
