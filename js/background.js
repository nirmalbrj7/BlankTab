// Serve only the calendar request used by the new-tab page.
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (sender.id !== chrome.runtime.id || request?.type !== 'FETCH_NEPALI_DATE') return;

    fetch('https://nepalidate.quiktoolbox.com/today', {
        credentials: 'omit',
        redirect: 'error'
    })
        .then(response => {
            if (!response.ok) throw new Error(`Calendar API returned HTTP ${response.status}`);
            return response.json();
        })
        .then(data => sendResponse({ success: true, data }))
        .catch(error => sendResponse({ success: false, error: error.message }));

    return true;
});
