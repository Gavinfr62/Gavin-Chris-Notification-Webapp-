# Phone notifications

Implementation status: PR #9 merged and deployed from main on December 10, 2026. Gavin confirmed that a newly created Google Sheet announcement appeared on his iPhone as a notification from Campus Today. This is a user-reported device result. Exact model, iOS version, app-closed state, tap behavior and delivery latency were not recorded.

## Deployment

The old runtime-only ZIP cannot deploy this feature. Use a Netlify build from the source repository or `netlify deploy --build` after authenticating the CLI. The build runs `npm run build`, publishes only `dist`, and bundles the three functions from `netlify/functions`. Use Node 22.12 or newer. Do not publish the source directory as the static site.

1. Run `npm ci`, `npm run lint`, `npm run test:coverage`, and `npm run build`.
2. Run `npm run push:keys` once. It creates an ignored, private `.env.push` file and refuses to overwrite it.
3. In the existing Netlify project's environment settings, import the four values from `.env.push`: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, and `ANNOUNCEMENTS_FEED_URL`. Give them Functions scope in the production context. Never put the private key in config.js, GitHub, a slide, or the static publish folder.
4. Deploy the source with Netlify's build process. Verify `push-config`, `push-subscription`, and scheduled `push-dispatch` exist. Confirm the production schedule runs every five minutes.
5. Check `/.netlify/functions/push-config`: it must report enabled and expose only the public key. Check function logs for failures without recording subscription credentials.

Netlify supplies Blob storage credentials to functions. Preserve the VAPID key pair across deploys. Rotating keys requires devices to unsubscribe and enable again. Review Netlify usage in the project dashboard: scheduled functions and Blob operations consume hosting resources.

## Student workflow

Save interests, then select Enable phone notifications and allow the permission prompt. General is always included; without saved interests, notifications are General-only. Browse-all mode changes the visible board, not alert preferences. Use Send test notification to check delivery. The test button confirms push-service acceptance, not guaranteed device receipt.

On iPhone/iPad, use iOS/iPadOS 16.4 or newer, add the site to the Home Screen from Safari, open that installed app, and enable alerts there. On a supported Android browser, open the HTTPS site and opt in. Permission denial is changed in device/browser settings. Turn off notifications unsubscribes the browser even if the server is temporarily unavailable.

## Publisher behavior

The sender checks the configured CSV feed about every five minutes. Use status Approved, Published, or Live. Push deliberately requires explicit approval even if the board accepts blank statuses. Date values must be ISO YYYY-MM-DD; blank dates are allowed. Archived/Past rows, past dates in America/New_York, blank titles, metadata and expired items do not send. Keep the active feed below 1,000 rows.

The initial subscription records current eligible posts without delivering a backlog. Newly approved matching posts send automatically. Tags match the student's saved interests, and General always matches. Editing title/body/date/time/tags/priority creates a new notification version. Reordering identical rows does not. Tapping an alert opens or focuses the board; it does not currently deep-link to an individual event.

## Reliability and privacy

Netlify Blobs stores device push endpoints, encryption keys, selected tags, a hashed management token, timestamps and recent delivery IDs. The raw management token stays on the device. It is a capability credential, not a student account. The subscription endpoint checks same-origin requests, validates allowed push providers and key sizes, and uses Netlify rate limits. Push provider endpoints are restricted to Apple, Google FCM and Mozilla.

Existing posts are seeded on opt-in; unrelated posts are marked seen. Temporary send failures retry later. The sender removes expired push endpoints (404/410) and subscriptions not refreshed by opening the app for 90 days. Each run limits delivery to three new alerts per device and rotates through devices within its execution budget. A lease reduces overlapping runs. Conditional writes prevent replacing newer preferences, but delivery is best effort: a crash after sending and before saving may cause a repeat. Stable notification tags group repeated versions on the device. This is a course prototype, not an emergency-alert system or a guarantee of instant delivery.

## Production acceptance checklist

- [x] Functions deployed and configured on the existing Netlify site
- [x] New Sheet announcement received on iPhone as a Campus Today notification (Gavin report)
- [ ] iPhone installed app: allow permission, test with app closed, tap alert
- [ ] Android: allow permission, test with app closed, tap alert
- [ ] New General post reaches opted-in devices
- [ ] Art-only post reaches Art selection but not Athletics-only selection
- [ ] Pending, old, archived and pre-subscription posts do not alert
- [ ] Saved interests update the server
- [ ] Disable stops delivery
- [ ] Observe the scheduled job and check retries/expired subscriptions

References: https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/ ; https://docs.netlify.com/build/functions/scheduled-functions/ ; https://docs.netlify.com/build/data-and-storage/netlify-blobs/
