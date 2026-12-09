# Verification Report

## Run summary

Run recorded — December 8, 2026  
Environment — Local macOS, Node.js 24.22.3  
Result — 18 tests passed, 0 failed  
Lint — Passed with no errors  
CI configuration — Node.js 22 on GitHub Actions; remote run pending

Commands:

```sh
npm ci
npm run lint
npm run test:coverage
```

## Measured coverage

| Runtime source | Lines | Branches | Functions |
|---|---:|---:|---:|
| app.js | 98.88% | 91.03% | 100% |
| sw.js | 100% | 100% | 100% |
| Combined | 98.95% | 91.58% | 100% |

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

## Manual acceptance checks still required

| Check | Steps | Expected result | Status |
|---|---|---|---|
| Desktop layout | Open at 1280px width | Weather left, board right, no horizontal page overflow | Pending for final revision |
| Tablet layout | Open at 768px width | Readable stacked content and four weather metrics | Pending |
| Phone layout | Open at 375px width and on real phones | Cards, labels, and dialogs fit | Pending |
| Keyboard | Tab through controls; open/close dialog | Visible focus, usable controls, Escape closes, focus returns | Pending |
| Preferences | Save interests, close and reopen browser | Same interests restored on same browser | Pending on real browser |
| Live Google feed | Publish a clearly labeled test event and refresh | Correct title, tags, details, and board | Pending |
| Offline installation | Load online, then disable network and reload | App shell loads and saved posts are labeled | Pending |
| Urgent expiry | Add an expiring test notice and refresh after expiration | Notice leaves top banner | Pending |
| Link behavior | Open an event URL from a detail window | Correct external page opens | Pending |
| Final deployment | Upload runtime ZIP and repeat smoke checks | Deployed behavior matches this revision | Pending |

A November 12 browser inspection confirmed the wider desktop layout and live weather in the earlier deployment. It is not counted as a full acceptance test of this revised code. No phone push tests were run because delivery is not implemented.
