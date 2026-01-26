export const NepaliCalendarWidget = {
    id: 'nepali-calendar',
    name: 'Nepali Calendar',
    description: 'Current Nepali Date (Miti) & Tithi.',
    icon: '📅',
    render: () => {
        const div = document.createElement('div');
        div.className = 'widget glass nepali-widget';
        div.innerHTML = `
            <div class="widget-header">
                <h3>Nepali Patro</h3>
                <div class="widget-controls">
                    <button class="resize-btn" title="Change Size">⤢</button>
                    <button class="remove-widget-btn" title="Remove">×</button>
                </div>
            </div>
            <div class="nepali-date-display loading" id="nepali-content">
                <div class="nepali-day" id="np-day">...</div>
                <div class="nepali-month-year" id="np-month-year">Loading...</div>
                <div class="nepali-weekday" id="np-weekday"></div>
                <div class="nepali-tithi" id="np-tithi"></div>
                <div class="nepali-event" id="np-event"></div>
            </div>
        `;
        return div;
    },
    init: () => {
        const npDay = document.getElementById('np-day');
        const npMY = document.getElementById('np-month-year');
        const npWeek = document.getElementById('np-weekday');
        const npTithi = document.getElementById('np-tithi');
        const npEvent = document.getElementById('np-event');
        const container = document.getElementById('nepali-content');

        const fetchDate = async () => {
            try {
                // Use background script to bypass CORS
                chrome.runtime.sendMessage({ type: 'FETCH_NEPALI_DATE' }, (response) => {
                    if (container) container.classList.remove('loading');

                    if (chrome.runtime.lastError) {
                        console.warn('Background script connection warning:', chrome.runtime.lastError.message);
                        if (npMY) npMY.textContent = 'Reload Ext';
                        return;
                    }

                    if (response && response.success) {
                        const data = response.data;

                        // Using optional chaining and safety checks to prevent "Date Error"
                        if (npDay && data?.bs?.day) npDay.textContent = data.bs.day;
                        if (npMY && data?.bs) {
                            npMY.textContent = `${data.bs.monthNp} ${data.bs.year}`;
                        }
                        if (npWeek && data?.bs?.dayOfWeekNp) {
                            npWeek.textContent = data.bs.dayOfWeekNp;
                        }

                        if (npTithi && data?.tithi) {
                            npTithi.textContent = `${data.tithi.nameNp || data.tithi.name} (${data.tithi.pakshaNp || data.tithi.paksha})`;
                        } else if (npTithi) {
                            npTithi.textContent = '';
                        }

                        // Check if data.holiday exists
                        if (npEvent && data?.holiday?.isHoliday) {
                            npEvent.textContent = `🎉 ${data.holiday.name?.en || data.holiday.name}`;
                            npEvent.style.display = 'block';
                        } else if (npEvent) {
                            npEvent.style.display = 'none';
                        }
                    } else {
                        console.error('API Fetch failed via background:', response?.error);
                        if (npMY) npMY.textContent = 'Fetch Error';
                    }
                });

            } catch (error) {
                console.error('Failed to fetch Nepali date:', error);
                if (container) container.classList.remove('loading');
                if (npMY) npMY.textContent = 'Retry';
            }
        };

        fetchDate();

        // Refresh every 1 hour to stay reasonably updated
        setInterval(fetchDate, 1 * 60 * 60 * 1000);
    }
};
