# Chrome Web Store privacy disclosures: BlankTab 1.1.0

Use the wording below for the submitted 1.1.0 build (manifest and source at commit `1c11ece`). If the manifest or behaviors change before resubmission, update the explanations and data disclosures to match.

## Single purpose

BlankTab replaces the browser’s new-tab page with a customizable dashboard. Its calendar, weather, dictionary, quotes, tasks, notes, bookmarks, clocks and other widgets are displayed on that dashboard. It does not inject scripts into third-party pages or run remotely hosted executable code.

## Storage permission

The `storage` permission lets BlankTab remember installed widgets, layout, themes, notes, tasks, bookmarks and links, time zones, countdowns, the Water Tracker count, and the chosen weather location across new tabs and browser restarts. It uses browser-managed `chrome.storage.sync`, so supported data can sync across devices through the user’s browser settings. BlankTab does not send notes, tasks, bookmarks or countdowns to the listed widget APIs.

## Host permissions justification

Paste this section into the host permission justification field if it fits; use the same text as review notes if the field is shorter. Each host supports a specific dashboard widget. All network responses are used as data, not as executable code.

| Origin | Trigger and purpose | Data sent |
| --- | --- | --- |
| `https://nepalidate.quiktoolbox.com/*` | The Nepali Calendar loads and refreshes the current Bikram Sambat date and calendar details using the extension service worker’s fixed `GET /today` endpoint. | No saved user content or location is sent; credentials are omitted. |
| `https://api.open-meteo.com/*` | The Weather widget fetches current conditions using `GET /v1/forecast` when enabled and when the location changes. | Latitude and longitude for the selected location, initially Kathmandu. |
| `https://geocoding-api.open-meteo.com/*` | The Weather widget resolves a city to coordinates only when the user runs a manual city search. | The typed city query. |
| `https://api.bigdatacloud.net/*` | After the user selects “My Loc” and the browser returns coordinates, reverse geocoding provides a readable city or locality label for the Weather widget. | Latitude and longitude. |
| `https://ipapi.co/*` | After the user selects “My Loc,” if browser geolocation is unavailable or denied, IP geolocation provides an approximate city and coordinates for Weather. | No location payload is supplied; the service estimates location from the request’s IP. |
| `https://random-word-api.herokuapp.com/*` | The Dictionary widget requests an automatically selected English word when it needs a new selection. | No user-supplied word or text. |
| `https://api.dictionaryapi.dev/*` | The Dictionary widget retrieves the definition for the selected word. | The automatically selected English word. |
| `https://dummyjson.com/*` | The Quotes widget requests a random quote when the widget loads or its refresh button is used. | No saved user content. |

These are eight named HTTPS origins, not permission to read all sites. Network services receive standard request metadata such as IP addresses. Inbox shortcuts open provider pages directly, without mailbox API permissions or authentication tokens.

## Reviewer notes

- Open a new tab to see the calendar and dictionary. The Weather and Quotes widgets can be added from the widget marketplace. In Weather, test a manual city search and “My Loc”; the latter has a fallback if browser geolocation is denied.
- Disclose Health information conservatively for the manually entered Water Tracker hydration count, kept in browser-managed extension sync and not sent to widget APIs. Bookmarks are manually entered shortcuts, not recorded browsing history.
- The weather flow handles location. Do not claim “no location data” or “everything stays on-device” for this build. The Privacy practices answers and privacy policy should reflect browser-managed sync and the data sent to providers. Review the categories against the actual user-entered dashboard data; do not treat the absence of developer telemetry as proof that no data is handled.
- If review flags unnecessary access, the best next build change is to remove IP geolocation and reverse geocoding and fall back to manual city entry. That can remove two hosts without dropping weather. Only describe those permissions as removed after uploading a package that actually removes them.
- For a public privacy URL use [the existing GitHub Pages policy](https://nirmalbrj7.github.io/blanktab-extension/) or the portfolio policy once its deployment is verified.

Official reference: [Chrome Web Store Use of Permissions](https://developer.chrome.com/docs/webstore/program-policies/permissions).
