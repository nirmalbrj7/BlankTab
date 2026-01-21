import { AppStorage } from '../utils/storage.js';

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

            <div id="weather-setup" class="hidden" style="text-align:center; padding: 0.5rem;">
                <input type="text" id="city-input" placeholder="City Name" style="width:100%; padding:0.6rem; margin-bottom:0.5rem; border-radius:8px; border:1px solid rgba(255,255,255,0.2); background:rgba(0,0,0,0.2); color: white;">
                <div style="display:flex; gap:0.5rem;">
                    <button id="save-city-btn" class="primary-btn" style="flex:1; padding:0.5rem; font-size:0.9rem;">Search</button>
                    <button id="geo-btn" class="primary-btn" style="flex:1; padding:0.5rem; font-size:0.9rem; background: rgba(255,255,255,0.1);">📍 My Loc</button>
                </div>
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
        const savedLoc = await AppStorage.get('weatherLocation');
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

                        await AppStorage.set('weatherLocation', location);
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

        // Use ID selector for better performance/reliability
        const geoBtn = document.getElementById('geo-btn');
        if (geoBtn) {
            geoBtn.onclick = async () => {
                const originalText = "📍 My Loc";
                geoBtn.textContent = "Locating...";

                const handleSuccess = async (lat, lon, cityName = null) => {
                    location = {
                        name: cityName || 'Current Location',
                        lat: lat,
                        lon: lon
                    };

                    if (!cityName) {
                        try {
                            const revRes = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
                            const revData = await revRes.json();
                            if (revData.city || revData.locality) {
                                location.name = revData.city || revData.locality;
                            }
                        } catch (e) { console.warn("Reverse geo failed", e); }
                    }

                    await AppStorage.set('weatherLocation', location);
                    await fetchWeather();
                    showDisplay();
                    geoBtn.textContent = originalText;
                };

                const handleError = async (msg) => {
                    console.warn(msg);
                    geoBtn.textContent = "IP Loc...";
                    try {
                        const ipRes = await fetch('https://ipapi.co/json/');
                        if (!ipRes.ok) throw new Error("IP API Failed");
                        const ipData = await ipRes.json();
                        await handleSuccess(ipData.latitude, ipData.longitude, ipData.city);
                    } catch (e) {
                        alert("Could not detect location. Please type your city.");
                        geoBtn.textContent = originalText;
                    }
                };

                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                        (pos) => handleSuccess(pos.coords.latitude, pos.coords.longitude),
                        (err) => handleError("Geo Error: " + err.message)
                    );
                } else {
                    handleError("Geo Not Supported");
                }
            };
        }


    }
};
