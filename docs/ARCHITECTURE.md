# Architecture and Design Decisions

## System overview

The browser loads a static frontend from Netlify, with serverless Functions and Blobs supporting phone notifications. The page loads configuration and bundled sample announcements before app.js starts. The app requests published CSV announcement data and weather data independently, then renders their results.

Google Sheet → published CSV → parser and approval checks → board state → cards and details  
Student selections → browser storage → filtering and urgent-notice audience  
Weather service → current conditions and hourly forecast → weather panels  
Service worker → app-shell cache → offline page fallback

## Components

| Component | Responsibility |
|---|---|
| HTML and CSS | Page landmarks, dialogs, controls, single-column mobile and two-column desktop layout |
| Announcement parser | Reads quoted CSV, normalizes header names, checks approval/title, assigns board views |
| Preferences | Normalizes tags, saves selected interests, always includes General |
| Board rendering | Escapes content, builds cards, displays urgent notices and detail dialogs |
| Refresh coordinator | Starts both checks, disables overlapping refreshes, reports combined status |
| Browser storage | Stores preferences and last successful announcement feed with its address and check time |
| Service worker | Caches app assets and serves them after network failure |

These responsibilities are functions in app.js rather than separate modules. HTML, CSS, configuration, sample data, and service-worker behavior are separate files. Further separation of application logic would improve maintainability.

## Main data flow

1. Restore preferences and compatible saved announcements, if available.
2. Render the initial board and request weather and announcements.
3. Parse the feed and accept approved rows with nonblank titles.
4. Replace the board even when a successful feed contains no posts.
5. Save the successful result and check timestamp.
6. On failure, retain the last successful state and label it as saved.
7. Apply interest filtering to cards and independent interest matching to urgent notices.
8. Open details from either a card or urgent-notice button.

## Design decisions and tradeoffs

**Static frontend with serverless push.** One frontend supports multiple screen sizes. Netlify Functions send Web Push messages, and Netlify Blobs persists subscriptions and delivery state.

**Google Sheets publishing.** Publishers can update content without deploying code. Feed publication delays and editable data quality require clear status labels and validation.

**Browser-local preferences.** Preferences work without student accounts. They remain separate on different devices and browsers.

**General announcements.** General bypasses optional interest selection so campus-wide posts remain available.

**Native detail dialogs.** The dialog element provides a foundation for modal behavior. Real-browser focus, dismissal, and screen-reader behavior require manual testing.

**Offline snapshots.** Saved announcements preserve useful content during outages. The application displays the timestamp so students can judge its age. Weather from a successful request is retained during the current page session, but is not persisted across reloads.

**Independent freshness handling.** Live feed/weather requests use no-store and bypass the app-shell service-worker cache. The app labels saved feed data itself.

## Trust and failure boundaries

Announcement content is escaped or assigned as text. Event links accept HTTP and HTTPS only. The service worker stores successful same-origin responses, deletes only old Campus Today caches, and leaves other applications' caches intact. Request timeout logic limits feed and weather checks to 15 seconds.

## Remaining architecture work

Push subscriptions and server-side delivery are deployed, with iPhone receipt confirmed by Gavin. Cross-device account preferences and further modular extraction from app.js remain future work. The application is a campus information board whose current implementation has no guaranteed emergency-alert delivery mechanism.

## Push architecture

`push.js` obtains browser permission and registers a PushManager subscription. `push-config` exposes only the VAPID public key. `push-subscription` validates device endpoints, saves interests and supports a targeted test and removal. `push-dispatch` runs every five minutes, loads the CSV feed, filters by approval/date/interests, and sends encrypted Web Push messages. Netlify Blobs stores subscription credentials and recent delivery IDs. The service worker displays notifications and opens the app. Private keys remain in Netlify environment settings. `scripts/build.mjs` publishes an explicit static-file allowlist to `dist`.
