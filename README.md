# Campus Today Board

A responsive campus announcements and Greensburg weather application developed for the Seton Hill University software engineering class project.

[Live application](https://celebrated-marigold-561838.netlify.app/)

The live application may lag behind this source folder until a new deployment is uploaded.

## Features

- Approved announcements from a published Google Sheet CSV feed
- Today, Week, and Past views with automatic date sorting
- Multiple interest tags, browser-saved preferences, and General announcements
- Detail windows containing full descriptions, location, time, organizer, and optional links
- Relevant urgent notices above the weather, with expiration support
- Combined announcement/weather refresh and last-successful-check timestamps
- Saved announcements when the live feed cannot be reached
- Phone, tablet, and desktop layouts
- Installable app metadata and a service worker that caches the application shell

Phone push notifications run on Netlify Functions and Blobs. Gavin confirmed receiving a newly created announcement on his iPhone from Campus Today. PR #9 is merged and deployed from main as of December 10, 2026. Android delivery and the remaining device checks are not yet verified. See [Phone notification setup](docs/PHONE-NOTIFICATIONS.md). Preferences remain specific to each browser/device.

## Run locally

The website uses plain HTML, CSS, and JavaScript. It needs no frontend compilation.

From this directory, with Python 3 installed:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. Use HTTPS on a hosted site for service-worker and installation behavior. Opening HTML directly from disk is unsuitable for a complete offline/PWA test.

## Install development tools and run checks

Install Node.js 22.13 or newer with npm. From this directory:

```sh
npm ci
npm run lint
npm test
npm run test:coverage
```

The lockfile fixes the installed dependency versions. Coverage reports are generated in `coverage/`. Open `coverage/index.html` to inspect the report.

The GitHub workflow in `.github/workflows/ci.yml` runs lint and coverage tests on pushes to main and pull requests targeting main. A local passing result does not establish that a GitHub workflow has run.

## Configure the announcement feed

1. Create a sheet using the header names below or the supplied CSV template.
2. Publish the intended sheet as CSV.
3. Put its published CSV address in `announcementsFeedUrl` in `config.js`.
4. Deploy the website.
5. Maintain announcement content in the sheet and press Refresh in the app.

Published sheet contents are accessible to readers of the feed. Keep internal moderation notes and private contact details outside the published sheet.

| Field | Behavior |
|---|---|
| status | Use approved to publish and draft while preparing a post. Empty status is hidden. |
| title | Required nonblank headline. Incomplete rows are skipped. |
| body | Brief description on the card. |
| date | Event date, preferably YYYY-MM-DD. Used for automatic sorting. |
| board | Blank or auto sorts by date. daily, weekly, and archive manually select a view. |
| tags | Semicolon-separated interests, such as visual-arts;clubs. Overrides category and tag. |
| label | Short card label. |
| time | Event time shown in details. |
| details | Full description. Falls back to body when empty. |
| location | Building, room, or meeting place. |
| submitted_by | Organizer name. The optional organizer field takes precedence. |
| priority | urgent adds an urgent badge and may show the top banner. |
| url | Optional HTTP or HTTPS event/registration link. |
| expires_at | Optional ISO timestamp, including offset, for urgent-banner expiration. |
| category / tag | Legacy fallback fields when tags is empty. |
| type / updated | Legacy metadata compatibility. The UI shows its own check timestamp. |

Built-in tags are general, visual-arts, performing-arts, athletics, academic, campus-life, student-services, and clubs. New feed tags also appear in the preference chooser.

General is always included in the personalized view. Following any tag on a post is enough to match it. Browsing all announcements does not change the saved interests that control urgent notices.

Week currently contains all future events, including those more than seven days away. Expiration affects the urgent banner, not removal of the card from its board tab. Recalculation occurs when the board renders or refreshes.

## Deployment

For a manual Netlify deployment, publish these runtime files at the site root:

```text
index.html
styles.css
app.js
announcements.js
config.js
sw.js
manifest.webmanifest
icons/
```

The deployment ZIP supplied with the submission contains only these files. Keep the development tools, tests, and documentation in GitHub. Increment the service-worker cache version when changing cached assets. This version uses today-board-v21.

After deployment, test the live URL, refresh both feeds, open event details, and confirm preferences survive a reload.

## Project structure

| Path | Responsibility |
|---|---|
| index.html / styles.css | Accessible page structure and responsive layout |
| app.js | Feed parsing, preferences, weather, rendering, and refresh coordination |
| announcements.js | Bundled sample posts for an unavailable/unconfigured feed |
| config.js | Published feed address |
| sw.js | Application-shell cache and offline request fallback |
| tests/ | Automated application and service-worker tests |
| docs/ | Requirements, architecture, verification, history, and rubric checklist |

## Submission documentation

- [Requirements and acceptance criteria](docs/SRS.md)
- [Architecture and design decisions](docs/ARCHITECTURE.md)
- [Test results and manual test checklist](docs/TEST-REPORT.md)
- [Development history and contribution statement](docs/DEVELOPMENT-HISTORY.md)
- [Rubric evidence and remaining tasks](docs/SUBMISSION-CHECKLIST.md)
- [User stories and current backlog](docs/BACKLOG.md)

## Known limitations

Push delivery is deployed with iPhone receipt reported by Gavin; Android and the full production acceptance matrix remain unverified. Preferences are specific to a browser. Actual device compatibility, keyboard focus behavior, and installation/offline flows require manual testing. Browser date/time handling outside the campus time zone needs further verification. Application logic remains concentrated in app.js, and modular decomposition is a future maintainability improvement.

## Deploying the notification-enabled revision

Use `npm run build` and publish `dist` with the Netlify functions in `netlify/functions`. A runtime-only ZIP upload cannot deploy the sender. Follow [PHONE-NOTIFICATIONS.md](docs/PHONE-NOTIFICATIONS.md) for private environment keys, opt-in, delivery behavior and acceptance checks.
