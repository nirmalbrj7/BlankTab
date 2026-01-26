import { AppStorage } from '../utils/storage.js';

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
            desc.textContent = "Discovering new word...";

            try {
                // Strategy: Try to get a valid word with definition
                // We'll try up to 3 times to get a word that actually has a definition
                let found = false;
                let attempts = 0;

                while (!found && attempts < 3) {
                    attempts++;
                    try {
                        // 1. Get a Random Word via background script
                        const wordResponse = await new Promise(resolve => {
                            chrome.runtime.sendMessage({
                                type: 'FETCH_EXTERNAL',
                                url: 'https://random-word-api.herokuapp.com/word?number=1'
                            }, resolve);
                        });

                        if (!wordResponse?.success) throw new Error("Word API Failed");
                        const [word] = wordResponse.data;

                        // 2. Get Definition via background script
                        const defResponse = await new Promise(resolve => {
                            chrome.runtime.sendMessage({
                                type: 'FETCH_EXTERNAL',
                                url: `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`
                            }, resolve);
                        });

                        if (!defResponse?.success) {
                            // Word has no definition, try again
                            continue;
                        }

                        const data = defResponse.data;
                        if (Array.isArray(data) && data.length > 0) {
                            const entry = data[0];
                            const def = entry.meanings[0]?.definitions[0]?.definition || "No definition found.";
                            const pos = entry.meanings[0]?.partOfSpeech || "word";
                            const example = entry.meanings[0]?.definitions[0]?.example || "";

                            title.textContent = word.charAt(0).toUpperCase() + word.slice(1);
                            desc.innerHTML = `
                                <strong>${pos}</strong>: ${def}
                                ${example ? `<br><br><em>"${example}"</em>` : ''}
                            `;
                            found = true;
                        }
                    } catch (innerE) {
                        console.log("Retry word fetch...");
                    }
                }

                if (!found) throw new Error("Could not find a valid word after retries");

            } catch (e) {
                console.warn("Dictionary fetch failed, using fallback.", e);
                const fallbackWords = [
                    { word: "Serendipity", def: "The occurrence of events by chance in a happy or beneficial way." },
                    { word: "Petrichor", def: "A pleasant smell that frequently accompanies the first rain after a long period of warm, dry weather." },
                    { word: "Ineffable", def: "Too great or extreme to be expressed or described in words." },
                    { word: "Ephemeral", def: "Lasting for a very short time." },
                    { word: "Sonder", def: "The realization that each random passerby is living a life as vivid and complex as your own." },
                    { word: "Vellichor", def: "The strange wistfulness of used bookstores." },
                    { word: "Opia", def: "The ambiguous intensity of looking someone in the eye, which can feel simultaneously invasive and vulnerable." }
                ];
                // Select based on date to keep it consistent as "Word of Day" fallback
                const dayIndex = new Date().getDate() % fallbackWords.length;
                title.textContent = fallbackWords[dayIndex].word;
                desc.textContent = fallbackWords[dayIndex].def + " (Offline Mode)";
            }
        };

        // Check if we already have today's word stored to avoid API spam on every new tab
        const today = new Date().toDateString();
        const stored = await AppStorage.get('todaysWord');

        if (stored && stored.date === today) {
            title.textContent = stored.word;
            desc.textContent = stored.def;
        } else {
            await fetchWordData();
            // Store it
            await AppStorage.set('todaysWord', {
                date: today,
                word: title.textContent,
                def: desc.textContent
            });
        }

        refresh.onclick = async () => {
            await fetchWordData();
            // Update storage to new "forced" word for the rest of session
            await AppStorage.set('todaysWord', {
                date: today,
                word: title.textContent,
                def: desc.textContent
            });
        };
    }
};
