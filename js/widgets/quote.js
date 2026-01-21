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
            if (quoteText) quoteText.textContent = "Loading motivation...";
            if (quoteAuthor) quoteAuthor.textContent = "";

            try {
                // Primary: DummyJSON (Reliable, high uptime)
                const res = await fetch('https://dummyjson.com/quotes/random');

                if (!res.ok) throw new Error("API Failed");

                const data = await res.json();
                // dummyjson returns { id: 1, quote: "...", author: "..." }

                if (data.quote && data.author) {
                    if (quoteText) quoteText.textContent = `"${data.quote}"`;
                    if (quoteAuthor) quoteAuthor.textContent = `— ${data.author}`;
                } else {
                    throw new Error("Invalid format");
                }

            } catch (e) {
                console.warn("Quote API failed", e);
                // Fallback: ZenQuotes (via proxy if needed, or just static list)
                // Using a high-quality static list is often better than a flaky API as a last resort
                const fallbacks = [
                    { t: "The only way to do great work is to love what you do.", a: "Steve Jobs" },
                    { t: "Believe you can and you're halfway there.", a: "Theodore Roosevelt" },
                    { t: "Act as if what you do makes a difference. It does.", a: "William James" },
                    { t: "Success is not final, failure is not fatal: it is the courage to continue that counts.", a: "Winston Churchill" }
                ];
                const rand = fallbacks[Math.floor(Math.random() * fallbacks.length)];

                if (quoteText) quoteText.textContent = `"${rand.t}"`;
                if (quoteAuthor) quoteAuthor.textContent = `— ${rand.a}`;
            }
        };

        if (refreshBtn) refreshBtn.onclick = fetchQuote;

        // Initial fetch
        await fetchQuote();
    }
};
