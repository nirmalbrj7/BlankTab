# Privacy and security

BlankTab has no built-in analytics. Saved preferences, tasks, notes, bookmarks,
time zones and countdowns use browser-managed sync storage. Your browser may
sync that data across signed-in devices. The inbox widget only opens links to
email providers; it never requests mailbox access or stores sign-in tokens.

Existing data widgets make requests to the calendar, weather, geocoding,
dictionary, and quote providers listed in the manifest. Weather can use browser
location (when granted), or its IP-based fallback when location is unavailable.
The extension previously requested third-party bookmark icons; new versions
render the bookmark labels without making icon requests.

To report a security issue, use a private GitHub advisory if enabled or email
**contact@nirmalad.com.np**. Please do not include account tokens or mail content.

See the [public privacy policy](https://nirmalbrj7.github.io/blanktab-extension/) and the [host-by-host Chrome review notes](docs/chrome-review-1.1.0.md).
