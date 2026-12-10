# Software Requirements Specification

## Document control

Project — Seton Hill University Campus Today Board  
Course — SCS 374 Software Engineering  
Team — Gavin and Chris  
Revision — 0.3, December 10, 2026  
Status — Submission draft based on the implementation and project discussion. Instructor-approved scope must still be confirmed.

## Purpose and scope

The application gives students a central place to browse campus announcements, inspect event details, follow interests, and view Greensburg weather. Publishers maintain approved posts in Google Sheets. The website is hosted on Netlify and adapts to phone, tablet, and desktop screens.

The implemented release supports in-app announcements and preferences. Device push notification code has been added using Netlify Functions and Blobs. Production functions are deployed. Gavin confirmed a new Sheet announcement arriving as an iPhone notification. The remaining device and delivery acceptance checks are documented in PHONE-NOTIFICATIONS.md.

## Users and dependencies

Students browse and personalize the board. Publishers create and approve sheet rows. A maintainer configures the feed and deploys releases. Live information depends on the published Google Sheet, the Open-Meteo weather service, and network availability. Access to the editing sheet is controlled through Google account permissions.

## Functional requirements and acceptance criteria

| ID | Requirement | Acceptance criterion | Status |
|---|---|---|---|
| FR-01 | Display approved, complete announcements | Approved rows with nonblank titles appear. Draft and blank-title rows do not. | Implemented; automated test |
| FR-02 | Sort posts by date | With auto selected, today's dates appear in Today, future dates in Week, and past dates in Past. | Implemented; automated test |
| FR-03 | Support manual board assignment | daily, weekly, and archive override automatic placement. Unknown board names are excluded. | Implemented; automated test |
| FR-04 | Save student interests | Saving interests changes the personalized view and restores choices on reload in the same browser. | Implemented; automated test |
| FR-05 | Include General and match multiple tags | General remains included. Matching any selected tag displays a post once. | Implemented; automated test |
| FR-06 | Allow browsing all posts | Switching off the interest filter displays all approved posts in the selected tab. | Implemented; automated test |
| FR-07 | Open event details | Clicking a card shows the full description and supplied metadata. Only valid HTTP/HTTPS links appear. | Implemented; automated test |
| FR-08 | Display relevant urgent notices across tabs | General and subscribed urgent posts appear above weather even when Past is selected. Expired or past-dated notices are excluded. | Implemented; automated test |
| FR-09 | Refresh both sources | One refresh checks announcements and weather. A second overlapping attempt creates no duplicate requests. | Implemented; automated test |
| FR-10 | Show freshness and recover from failure | Failed announcement checks retain saved posts and the original successful timestamp. A successful empty feed clears old posts. | Implemented; automated test |
| FR-11 | Display current and upcoming weather | Forecast begins at the current campus hour using the corresponding temperature/rain values. | Implemented; automated test |
| FR-12 | Support offline app-shell caching | Installation caches runtime files, failed page requests use saved content, and feed requests retain their own freshness handling. | Worker logic tested; actual offline installation pending |
| FR-13 | Deliver tag-based phone alerts | New approved General and matching-interest posts alert opted-in devices. Initial registration suppresses backlog. Tapping opens the board. Delivery uses deduplication but is best effort. | Implemented; automated checks pass; iPhone receipt reported; Android and full device matrix pending |

## Quality requirements

| ID | Requirement | Verification |
|---|---|---|
| NFR-01 | Adapt to phone, tablet, and desktop widths | Manual checks at 375, 768, and 1280 pixels, plus real devices |
| NFR-02 | Provide keyboard-operable controls and labeled dialogs | Manual Tab, Enter, Escape, and focus-return checks |
| NFR-03 | Render feed content safely | Automated HTML-escaping and URL-protocol tests |
| NFR-04 | Remain usable when external services fail | Automated failure, saved-data, and overlapping-refresh tests |
| NFR-05 | Provide repeatable quality checks | npm scripts for lint, tests, and coverage; GitHub CI configuration |
| NFR-06 | Document setup and maintenance | README includes local execution, feed configuration, deployment, and limitations |

## Data rules

Dates should use YYYY-MM-DD. Expiration should include a timezone offset. Tags use semicolon-separated slugs. Empty titles never produce cards. General is the default when no tag/category exists. The Week view currently includes all future dates. The published sheet should contain only information appropriate for students.

## Acceptance and outstanding decisions

The automated tests cover the implemented business rules using simulated services. Final acceptance requires the manual tests in TEST-REPORT.md, confirmation of the instructor-approved scope, and confirmation of the remaining device checks. PR #9 is merged and deployed from main on December 10, 2026.

Decisions pending include launch publishers, the final tag list, whether push alerts belong in the required submission, and responsibility for maintenance after the course.

## Phone push extension — December 9

Opted-in devices receive new, explicitly approved General posts and posts matching saved interests. Existing posts do not alert on initial registration. Students can test and disable alerts. The sender checks about every five minutes, with delivery subject to hosting, browser and operating-system behavior. iPhone requires a Home Screen installation. See PHONE-NOTIFICATIONS.md for exact acceptance checks and data handling.
