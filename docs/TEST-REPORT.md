# Verification Report

## Run summary

Latest run recorded — December 9, 2026  
Environment — Local macOS, Node.js 24.22.3  
Result — 18 tests passed, 0 failed  
Lint — Passed with no errors  
CI — Node.js 22 on GitHub Actions; PR and post-merge runs passed

Commands:

```sh
npm ci
npm run lint
npm run test:coverage
```

## Measured coverage

| Runtime source | Lines | Branches | Functions |
|---|---:|---:|---:|
| app.js | 98.88% | 91.07% | 100% |
| sw.js | 100% | 100% | 100% |
| Combined | 98.95% | 91.61% | 100% |

Coverage is measured by c8/V8 for app.js and sw.js. It does not measure HTML/CSS layout or prove native device compatibility. Static configuration/sample-data files are outside this coverage denominator.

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
| Final deployment | Upload runtime ZIP and repeat smoke checks | Deployed behavior matches this revision | Published December 9 at 9:35 AM Eastern; Safari smoke checks passed |

A November 12 browser inspection confirmed the wider desktop layout and live weather in the earlier deployment. It is not counted as a full acceptance test of this revised code. No phone push tests were run because delivery is not implemented.

## December 9 live smoke-test evidence

Published deployment: https://app.netlify.com/projects/celebrated-marigold-561838/deploys/6b19672b63dfe91d736466c3
Source revision: c22a83726885d14ca1ab199a1f4a5aeff39cd0fa
CI evidence: https://github.com/Gavinfr62/Gavin-Chris-Notification-Webapp-/actions/runs/48234150272

Observed in Safari on macOS: live weather and an existing General announcement loaded; forecast advanced from Now to 10 AM onward at approximately 9:35 AM; event details opened and closed; selected interests persisted across a page reload; the General announcement remained visible under personalization; Today/Week/Past tabs responded; refresh completed; desktop weather/announcement columns displayed side by side.

The feed contained one General announcement, so live multi-category filtering, urgent expiration, and new Sheet edits were not exercised. Gavin subsequently reported the phone experience working; no phone model/browser or detailed acceptance results were supplied. No Android, offline, installation, or phone-push result is claimed. The Visual arts preference was used during Safari testing; browse-all mode was restored afterward.

## Additional author confirmation — December 9

Gavin reports that both the phone and web versions work well, excluding phone notifications, which he wishes to defer. Chris Duran reviewed the app and complimented readability and ease of use, according to Gavin. This is reported usability feedback, not a recorded code review or a complete device/browser acceptance matrix.

## Local notification extension checks — December 9

32 tests passed; lint and static production build passed. Expanded coverage includes app.js, sw.js, push.js, lib/*.mjs and netlify/functions/*.mjs: 98.30% lines/statements, 88.25% branches, 94.91% functions. Browser push and hosting/storage responses use controlled test doubles. Tests cover permissions, registration ownership, interest syncing, no initial backlog, approval/date filtering, General delivery, transient retries, deduplication, expired subscriptions and notification clicks. Production function credentials, actual scheduled execution, browser permission prompts and real device receipt remain unverified. The earlier deployment/CI evidence applies to the pre-push revision.
