# Verification Report

## Run summary

Latest run recorded — December 9, 2026  
Environment — Local macOS, Node.js 24.22.3  
Result — 32 tests passed, 0 failed  
Lint — Passed with no errors  
CI — Node.js 22 on GitHub Actions; PR #9 and post-merge main checks passed (verified December 10)

Commands:

```sh
npm ci
npm run lint
npm run test:coverage
```

## Measured coverage

| Runtime scope | Lines/statements | Branches | Functions |
|---|---:|---:|---:|
| app.js, sw.js, push.js, lib/*.mjs, netlify/functions/*.mjs | 98.30% | 88.25% | 94.91% |

Coverage is measured by c8/V8. It does not measure HTML/CSS layout or prove native device compatibility. Static configuration/sample-data files are outside this coverage denominator. Browser and push-provider network responses use controlled test doubles.

The application tests execute the actual script and page markup in jsdom with simulated network responses. Native dialog methods are substituted for DOM-state testing. Service-worker tests execute the actual worker script with simulated browser cache/network APIs.

## Automated scenarios

1. Approved complete rows display; drafts and blank titles are excluded.
2. CSV quoted commas, escaped quotes, multiline text, and CRLF parse correctly.
3. Preferences save, reload, retain General, and allow browsing all posts.
4. Multiple tags match once and legacy category/tag fields work.
5. Automatic dates select Today, Week, and Past; invalid boards are excluded.
6. Urgent notices respect interests, tabs, expiration, and duplicate records.
7. Detail windows show full descriptions, metadata, and permitted links.
8. Embedded HTML is rendered as text.
9. Failed refresh retains data/timestamps; a successful empty feed clears them.
10. Saved feed reload requires the matching feed address and excludes blank titles.
11. JSON feeds exclude blank titles; malformed feeds retain prior good data.
12. Storage errors leave live display and preference selection usable.
13. Refresh requests both sources and suppresses overlapping attempts.
14. Forecast starts at the current hour with aligned values.
15. HTTP failures and missing feed configuration receive clear labels.
16. Worker installation caches shell assets and activation scopes cache cleanup.
17. Live requests bypass worker caching; network failure uses saved shell content.
18. Only successful same-origin responses are cached.

The additional push tests cover permission and registration, subscription ownership, interest syncing, approval/date filtering, General delivery, initial backlog suppression, deduplication, transient retries, expired endpoints and notification clicks. Total: 32 passing tests across the suite.

## Findings resolved in this revision

- Approved rows with empty titles generated blank cards.
- The forecast displayed the first eight hours of the response rather than upcoming hours.
- Equivalent urgent rows could evade deduplication when an omitted time normalized differently between tabs.
- Worker activation could remove unrelated application caches.
- Worker fetch handling could cache unsuccessful responses and used an overly broad origin-prefix comparison.

## Manual acceptance record

| Check | Steps | Expected result | Status |
|---|---|---|---|
| Desktop layout | Open at 1280px width | Weather left, board right, no horizontal page overflow | Passed in desktop Safari at the available window size; exact 1280px not measured |
| Tablet layout | Open at 768px width | Readable stacked content and four weather metrics | Pending |
| Phone layout | Open at 375px width and on real phones | Cards, labels, and dialogs fit | User reported working; model/browser and individual checks not yet supplied |
| Keyboard | Tab through controls; open/close dialog | Visible focus, usable controls, Escape closes, focus returns | Details opened and dismissed; complete keyboard traversal and focus return not verified |
| Preferences | Save interests, close and reopen browser | Same interests restored on same browser | Passed save and page-reload smoke check in Safari; full browser restart not tested |
| Live Google feed | Publish a clearly labeled test event and refresh | Correct title, tags, details, and board | Pending |
| Offline installation | Load online, then disable network and reload | App shell loads and saved posts are labeled | Pending |
| Urgent expiry | Add an expiring test notice and refresh after expiration | Notice leaves top banner | Pending |
| Link behavior | Open an event URL from a detail window | Correct external page opens | Pending |
| Final deployment | Build from main and verify served files/config | Deployed behavior matches merged source | Published December 10 at 12:20 AM Eastern from main @30b2679; runtime files match and push-config reports enabled |
| iPhone push | Create a new Sheet announcement after opt-in | Campus Today notification arrives | Passed, reported by Gavin December 10; full device details not recorded |

A November 12 browser inspection confirmed the wider desktop layout and live weather in the earlier deployment. It is not counted as a full acceptance test of this revised code. Phone push was added after that inspection; see the December 10 record below.

## December 9 live smoke-test evidence

Published deployment: https://app.netlify.com/projects/celebrated-marigold-561838/deploys/6b19672b63dfe91d736466c3
Source revision: c22a83726885d14ca1ab199a1f4a5aeff39cd0fa
CI evidence: https://github.com/Gavinfr62/Gavin-Chris-Notification-Webapp-/actions/runs/48234150272

Observed in Safari on macOS: live weather and an existing General announcement loaded; forecast advanced from Now to 10 AM onward at approximately 9:35 AM; event details opened and closed; selected interests persisted across a page reload; the General announcement remained visible under personalization; Today/Week/Past tabs responded; refresh completed; desktop weather/announcement columns displayed side by side.

The feed contained one General announcement, so live multi-category filtering, urgent expiration, and new Sheet edits were not exercised. Gavin subsequently reported the phone experience working; no phone model/browser or detailed acceptance results were supplied. That earlier smoke test did not cover Android, offline installation or phone push. The Visual arts preference was used during Safari testing; browse-all mode was restored afterward.

## Historical author confirmation — December 9 (superseded for push scope)

Gavin reports that both the phone and web versions work well, excluding phone notifications, which he wishes to defer. Chris Duran reviewed the app and complimented readability and ease of use, according to Gavin. This is reported usability feedback, not a recorded code review or a complete device/browser acceptance matrix.

## December 10 production and iPhone evidence

- PR #9 merged: https://github.com/Gavinfr62/Gavin-Chris-Notification-Webapp-/pull/9
- Main source revision: `30b267944d097fa0e0a5f20ea5c7efd995f7f2e3`
- Passing post-merge CI: https://github.com/Gavinfr62/Gavin-Chris-Notification-Webapp-/actions/runs/48478318362
- Published production deploy: https://app.netlify.com/projects/celebrated-marigold-561838/deploys/6b1a3680a379426f2695928f
- Netlify showed main published December 10 at 12:20 AM Eastern, with automatic publishing from main enabled.
- HTTP checks returned 200 for index.html, app.js, push.js and sw.js, with contents matching the local implementation. The push-config endpoint returned enabled=true.
- Three production functions and the five-minute push-dispatch schedule were observed on the preceding feature-branch deployment of the same runtime code.
- Gavin reported receipt of a notification from the Campus Today app on an iPhone after creating a new test announcement in Google Sheets. This verifies reported automatic feed-to-device delivery, rather than only the test button.

Exact iPhone model/iOS version, elapsed delivery time, app-closed/locked state and tapping the alert were not recorded. Android delivery, production interest-isolation, disable behavior, retry failures and full offline/keyboard tests remain pending. The automated suite covers these code paths where described, but does not substitute for real-device acceptance.
