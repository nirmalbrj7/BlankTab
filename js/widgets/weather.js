export const WeatherWidget = {
    id: 'weather',
    name: 'Weather',
    description: 'Local forecast via Open-Meteo.',
    icon: '⛅',
    render: () => {
        const div = document.createElement('div');
        div.className = 'widget glass weather-widget';
        div.innerHTML = `
            <div class="widget-header">
                <h3>Weather</h3>
                <div class="widget-controls">
                    <button id="change-loc-btn" title="Change Location">📍</button>
                    <button class="resize-btn" title="Resize">⤢</button>
                    <button class="remove-widget-btn" title="Remove">×</button>
                </div>
            </div>
            
            <div id="weather-display">
                <div class="weather-temp" id="val-temp">--°C</div>
                <div class="weather-desc" id="val-desc">Loading...</div>
                <div style="margin-top:0.5rem; opacity:0.6; font-size:0.8rem;" id="val-loc">...</div>
            </div>

            <div id="weather-setup" class="hidden" style="text-align:center;">
                <input type="text" id="city-input" placeholder="Enter City (e.g. London)" style="width:100%; padding:0.5rem; margin-bottom:0.5rem; border-radius:8px; border:none;">
                <button id="save-city-btn" class="primary-btn" style="padding:0.4rem; font-size:0.9rem;">Save</button>
            </div>
        `;
        return div;
    },
    init: async () => {
        const displayDiv = document.getElementById('weather-display');
        const setupDiv = document.getElementById('weather-setup');

        const tempEl = document.getElementById('val-temp');
        const descEl = document.getElementById('val-desc');
        const locEl = document.getElementById('val-loc');

        const cityInput = document.getElementById('city-input');
        const saveBtn = document.getElementById('save-city-btn');
        const changeLocBtn = document.getElementById('change-loc-btn');

        if (!tempEl) return;

        // Load saved location
        const savedLoc = await Storage.get('weatherLocation');
        // Default to Kathmandu if nothing saved
        let location = savedLoc || { name: 'Kathmandu', lat: 27.71, lon: 85.32 };

        const showSetup = () => {
            displayDiv.classList.add('hidden');
            setupDiv.classList.remove('hidden');
        };

        const showDisplay = () => {
            setupDiv.classList.add('hidden');
            displayDiv.classList.remove('hidden');
        };

        const fetchWeather = async () => {
            try {
                // Open-Meteo free API
                const url = `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lon}&current_weather=true`;
                const res = await fetch(url);
                const data = await res.json();

                if (data.current_weather) {
                    tempEl.textContent = `${data.current_weather.temperature}°C`;
                    // Simple code mapping could be added here, raw code for now
                    // Just showing "Clear/Cloudy" dummy fallback or using code if possible?
                    // Open-Meteo returns 'weathercode'. Let's map a few common ones.
                    const code = data.current_weather.weathercode;
                    let cond = 'Unknown';
                    if (code === 0) cond = 'Clear Sky';
                    else if (code < 3) cond = 'Partly Cloudy';
                    else if (code < 50) cond = 'Foggy';
                    else if (code < 80) cond = 'Rainy';
                    else cond = 'Stormy';

                    descEl.textContent = cond;
                    locEl.textContent = location.name;
                }
            } catch (e) {
                console.error("Weather fetch failed", e);
                tempEl.textContent = "--";
                descEl.textContent = "Error";
            }
        };

        // If no location saved ever, show setup
        if (!savedLoc && !localStorage.getItem('weatherInitSkipped')) {
            // Actually, let's just default to Kathmandu to look nice, user can change.
            await fetchWeather();
        } else {
            await fetchWeather();
        }

        if (changeLocBtn) {
            changeLocBtn.onclick = showSetup;
        }

        if (saveBtn) {
            saveBtn.onclick = async () => {
                const query = cityInput.value.trim();
                if (!query) return;

                saveBtn.textContent = "Search...";
                try {
                    // Geocoding
                    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${query}&count=1&language=en&format=json`);
                    const geoData = await geoRes.json();

                    if (geoData.results && geoData.results.length > 0) {
                        const res = geoData.results[0];
                        location = {
                            name: `${res.name}, ${res.country_code}`,
                            lat: res.latitude,
                            lon: res.longitude
                        };

                        await Storage.set('weatherLocation', location);
                        await fetchWeather();
                        showDisplay();
                        cityInput.value = '';
                    } else {
                        alert("City not found.");
                    }
                } catch (e) {
                    alert("Error searching city.");
                }
                saveBtn.textContent = "Save";
            };
        }
    }
};
