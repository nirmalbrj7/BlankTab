export const QuoteWidget = {
    id: 'quote',
    name: 'Daily Inspiration',
    description: 'A new quote every day.',
    icon: '✨',
    render: () => {
        const div = document.createElement('div');
        div.className = 'widget glass quote-widget';
        div.innerHTML = `
            <div class="widget-header">
                <h3>Quote</h3>
                 <div class="widget-controls">
                    <button class="resize-btn" title="Resize">⤢</button>
                    <button id="refresh-quote" title="New Quote">↻</button>
                    <button class="remove-widget-btn" title="Remove">×</button>
                </div>
            </div>
            <div class="quote-text" id="quote-text">Loading inspiration...</div>
            <div class="quote-author" id="quote-author"></div>
        `;
        return div;
    },
    init: async () => {
        const quoteText = document.getElementById('quote-text');
        const quoteAuthor = document.getElementById('quote-author');
        const refreshBtn = document.getElementById('refresh-quote');

        const fetchQuote = async () => {
            if (quoteText) quoteText.textContent = "Loading...";
            if (quoteAuthor) quoteAuthor.textContent = "";

            try {
                // Fetch from the requested Stoic API
                const res = await fetch('https://stoic.tekloon.net/stoic-quote');
                const data = await res.json();

                // API structure expected: { data: { quote: "...", author: "..." } } or similar
                // Based on standard stoic api responses. If it fails, fallback.

                if (data && data.data) {
                    if (quoteText) quoteText.textContent = `"${data.data.quote}"`;
                    if (quoteAuthor) quoteAuthor.textContent = `— ${data.data.author}`;
                } else if (data && data.quote) {
                    // Sometimes APIs return direct objects
                    if (quoteText) quoteText.textContent = `"${data.quote}"`;
                    if (quoteAuthor) quoteAuthor.textContent = `— ${data.author}`;
                }

            } catch (e) {
                console.error("Quote fetch failed", e);
                if (quoteText) quoteText.textContent = '"The obstacle is the way."';
                if (quoteAuthor) quoteAuthor.textContent = '— Ryan Holiday (Fallback)';
            }
        };

        if (refreshBtn) refreshBtn.onclick = fetchQuote;

        // Initial fetch
        await fetchQuote();
    }
};
