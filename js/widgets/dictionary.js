export const DictionaryWidget = {
    id: 'dictionary',
    name: 'Word of Day',
    description: 'Learn a new word every day.',
    icon: '📖',
    render: () => {
        const div = document.createElement('div');
        div.className = 'widget glass dictionary-widget';
        div.innerHTML = `
            <div class="widget-header">
                <h3>Word of the Day</h3>
                <div class="widget-controls">
                    <button id="refresh-word" title="New Word">↻</button>
                    <button class="resize-btn">⤢</button>
                    <button class="remove-widget-btn">×</button>
                </div>
            </div>
            <div class="word-content">
                <h2 id="dict-word">Loading...</h2>
                <div id="dict-def-container" style="max-height: 150px; overflow-y: auto;">
                    <p id="dict-def" style="font-style: italic;">Fetching new word...</p>
                </div>
            </div>
        `;
        return div;
    },
    init: async () => {
        const title = document.getElementById('dict-word');
        const desc = document.getElementById('dict-def');
        const refresh = document.getElementById('refresh-word');
        if (!title) return;

        const fetchWordData = async () => {
            title.textContent = "Loading...";
            desc.textContent = "Searching for a word...";

            try {
                // 1. Get a random word
                // Using random-word-api.herokuapp.com
                const randRes = await fetch('https://random-word-api.herokuapp.com/word?number=1');
                const randData = await randRes.json();
                const word = randData[0];

                if (!word) throw new Error("No word found");

                // 2. Get definition
                const defRes = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);

                if (!defRes.ok) {
                    // Start over if no definition found (common with random words)
                    // limit retries to avoid infinite loops, but here we just show error/fallback
                    // for simplicity.
                    throw new Error("Definition not found for " + word);
                }

                const defData = await defRes.json();
                const firstDef = defData[0]?.meanings[0]?.definitions[0]?.definition;

                if (firstDef) {
                    title.textContent = word.charAt(0).toUpperCase() + word.slice(1);
                    desc.textContent = firstDef;
                } else {
                    throw new Error("No meaningful definition found");
                }

            } catch (e) {
                console.warn("Dictionary fetch failed, retrying once...", e);
                // Fallback to static list if API fails
                const fallbackWords = [
                    { word: "Serendipity", def: "The occurrence of events by chance in a happy or beneficial way." },
                    { word: "Petrichor", def: "A pleasant smell that frequently accompanies the first rain after a long period of warm, dry weather." },
                    { word: "Ineffable", def: "Too great or extreme to be expressed or described in words." }
                ];
                const cleanParams = Math.floor(Math.random() * fallbackWords.length);
                title.textContent = fallbackWords[cleanParams].word;
                desc.textContent = fallbackWords[cleanParams].def + " (Fallback Mode)";
            }
        };

        // Check if we already have today's word stored to avoid API spam on every new tab
        const today = new Date().toDateString();
        const stored = await Storage.get('todaysWord');

        if (stored && stored.date === today) {
            title.textContent = stored.word;
            desc.textContent = stored.def;
        } else {
            await fetchWordData();
            // Store it
            await Storage.set('todaysWord', {
                date: today,
                word: title.textContent,
                def: desc.textContent
            });
        }

        refresh.onclick = async () => {
            await fetchWordData();
            // Update storage to new "forced" word for the rest of session
            await Storage.set('todaysWord', {
                date: today,
                word: title.textContent,
                def: desc.textContent
            });
        };
    }
};
