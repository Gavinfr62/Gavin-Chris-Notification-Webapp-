# Development History and Contribution Statement

## Basis of this record

This account was assembled on December 8, 2026 from the retained project conversation and existing files. Dates identify documented discussion or implementation milestones. This is a retrospective account, not a record of historical Scrum ceremonies or GitHub reviews.

## Documented milestones

| Date | Work recorded |
|---|---|
| November 3, 2026 | Located the previous Campus Today project on the Mac and identified the existing weather and announcement implementation. Discussed tags, General updates, event details, urgent notices, refresh, and future phone alerts. |
| November 10, 2026 | Implemented browser-saved interest preferences, multi-tag matching, event detail dialogs, urgent notices across tabs, combined refresh, saved announcements, and check timestamps. Extended the sheet fields. |
| November 12, 2026 | Added a desktop two-column layout. Inspected the live Netlify page. Diagnosed blank cards caused by approved sheet rows without titles. The user cleared those rows. Drafted an SRS in the conversation. |
| December 8, 2026 | Reviewed the course rubric and repository screenshots. Added repeatable automated tests, linting, CI configuration, updated submission documentation, blank-title validation, corrected hourly forecast selection, and tightened service-worker cache handling. |

## Contribution statement

Gavin reported on December 8 that the work completed so far was his. The provided GitHub screenshot showed Gavin as the single listed contributor. Chris Duran provided a usability review, according to Gavin, praising readability and ease of use. No implementation contribution by Chris is asserted.

AI assistance was used for implementation, debugging, test creation, and documentation in this project conversation. Gavin should review the submitted code and explain its behavior, design choices, and limitations. Any course-required AI disclosure should be completed using the instructor's policy.

Future contributions should be added with the actual contributor, date, task, and supporting issue, commit, or review link.

## What this record can establish

It identifies the features and decisions documented during development. GitHub commit history, PR review history, sprint records, and peer evaluations must be assessed from their own evidence. Newly added documentation or CI configuration does not establish earlier use of those practices.

## December 9–10 delivery updates

December 9: PR #8 merged after review readiness was confirmed. Tests and CI passed; the board deployed. A presentation and explicitly retrospective 12-week chart were prepared. Gavin then requested phone push through the existing Netlify hosting. The implementation added Web Push, Netlify Functions/Blobs and tests (32 total passing).

December 10: Gavin reported that a newly created Sheet announcement arrived on his iPhone as a Campus Today notification. PR #9 merged into main at commit `30b267944d097fa0e0a5f20ea5c7efd995f7f2e3`. Post-merge CI passed, and Netlify published main at 12:20 AM Eastern. Documentation and presentation were updated to reflect the delivered feature and remaining device checks.

Evidence: [PR #9](https://github.com/Gavinfr62/Gavin-Chris-Notification-Webapp-/pull/9), [main CI](https://github.com/Gavinfr62/Gavin-Chris-Notification-Webapp-/actions/runs/48478318362), [production deploy](https://app.netlify.com/projects/celebrated-marigold-561838/deploys/6b1a3680a379426f2695928f).

## Planning recollection collected December 10

Gavin recalls starting approximately twelve weeks earlier, setting weekly goals himself with input from Chris, and checking in with Chris every other week. They aimed to complete a feature in most of those periods. Gavin demonstrated working and unfinished features; they agreed on the most important next work. He reports that UI additions went well, while prioritization and finishing the work were difficult, and believes all intended features were completed. See [SCRUM-RETROSPECTIVE.md](SCRUM-RETROSPECTIVE.md) for the account and its evidence limits.
