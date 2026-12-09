# User Stories and Current Backlog

Created retrospectively on December 8, 2026 to organize the implemented product and remaining work. Status reflects source code and automated checks. This document does not establish historical sprint activity.

| ID | User story | Acceptance criteria | Current status |
|---|---|---|---|
| US-01 | As a student, I want approved campus posts so that I can find relevant information. | Approved titled rows appear; drafts and blank titles are excluded. | Implemented and tested |
| US-02 | As a student, I want date-based views so that I can distinguish current, upcoming, and past events. | Automatic date placement works across the three views. | Implemented and tested |
| US-03 | As a student, I want to select interests so that my board reflects my activities. | Choices persist; General remains included; any matching tag qualifies once. | Implemented and tested |
| US-04 | As a student, I want to open event details so that I can see the location and participation instructions. | Card opens supplied details and safe links. | Implemented; manual dialog review pending |
| US-05 | As a student, I want relevant urgent notices at the top so that I can notice changes quickly. | Notices appear across tabs, follow interests, and respect expiration. | Implemented and tested |
| US-06 | As a student, I want to refresh information so that I know how current it is. | Both sources refresh; timestamps reflect successful checks. | Implemented and tested |
| US-07 | As a student with a poor connection, I want saved information so that the board remains useful. | Saved feed survives reload and is labeled; empty successful feed clears old data. | Automated logic tested; device offline test pending |
| US-08 | As a student, I want upcoming weather so that I can plan travel around campus. | Forecast starts at current hour with aligned temperature/rain values. | Implemented and tested |
| US-09 | As a desktop user, I want a wider layout so that screen space is used well. | Weather and announcements appear side by side on wide screens. | Implemented; final device matrix pending |
| US-10 | As a student, I want phone alerts so that I learn about updates while the board is closed. | Matching devices receive one alert; General reaches all enabled devices; tap opens details. | Planned; scope confirmation required |
| US-11 | As a maintainer, I want automated checks so that regressions are caught before merging. | Lint and tests pass locally and on GitHub PRs. | Local pass; GitHub run pending |
| US-12 | As a teammate, I want understandable setup instructions so that I can run and review the project. | README instructions work from a clean checkout. | Documentation updated; teammate walkthrough pending |

## Remaining work before submission

1. Confirm the required feature scope against the approved proposal.
2. Upload this revision through a reviewed pull request and confirm Actions runs.
3. Complete the manual test matrix and resolve failures.
4. Deploy the runtime files and verify the live application.
5. Record actual remaining contributions and complete instructor peer evaluations.

Assignees, sprint dates, estimates, and completion links should be entered in the real project board when agreed by the team.
