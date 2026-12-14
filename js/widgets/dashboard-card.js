export function dashboardCard(name, className) {
    const root = document.createElement('div');
    root.className = 'widget glass ' + className;
    root.innerHTML = `
        <div class="widget-header">
            <h3></h3>
            <div class="widget-controls">
                <button type="button" class="resize-btn">⤢</button>
                <button type="button" class="remove-widget-btn">×</button>
            </div>
        </div>`;
    root.querySelector('h3').textContent = name;
    root.querySelector('.resize-btn').setAttribute('aria-label', 'Resize ' + name);
    root.querySelector('.remove-widget-btn').setAttribute('aria-label', 'Remove ' + name);
    return root;
}
