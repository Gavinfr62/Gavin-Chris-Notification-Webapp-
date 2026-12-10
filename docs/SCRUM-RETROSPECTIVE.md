# Retrospective Planning, Reviews, and Lessons Learned

Project: Campus Today Board  
Prepared: December 10, 2026  
Source: Gavin Fazekas’s recollection, collected during submission preparation, alongside the project artifacts linked below.

## Basis and limits

This account reconstructs the informal development process. Gavin recalls starting about twelve weeks before submission, setting weekly feature goals, and checking in with Chris Duran every other week. Dates and cadence are approximate. This document does not claim contemporaneous meeting minutes, six formally defined sprints, daily stand-ups, story-point estimates, or recorded velocity. The retrospective Gantt is an illustrative allocation of work, not proof of when individual features were completed.

## Planning and review process

Gavin chose the weekly goals and consulted Chris about his choices. Goals included category selection and UI improvements. They aimed to complete a feature during most roughly two-week periods.

At their every-other-week check-ins, Gavin showed Chris both working and unfinished features. They reviewed progress and selected what felt most important to tackle next. Gavin recalls that they generally agreed on issues and priorities. He did not identify a specific feature change caused by disagreement or by a distinct request from Chris.

The process can be described as a recurring cycle:

1. Gavin selected a feature goal and consulted Chris.
2. Gavin developed the feature, with weekly goals guiding progress.
3. At the next check-in, Gavin demonstrated completed and unfinished work.
4. They jointly prioritized the most important remaining work.

This resembles informal iteration planning, increment review, and backlog reprioritization. Formal Scrum roles and ceremonies were not documented in the information supplied.

## Work reviewed through the project

The following maps the delivered product to the current backlog. It does not assign features to invented sprint dates or claim a separate meeting for every row.

| Feature area | Backlog reference | Delivered result and evidence |
|---|---|---|
| Category and interest selection | US-03 | Saved interests personalize the board while General remains included; application tests cover persistence and matching. |
| Interface and event details | US-04, US-09 | Detail dialogs and layouts for different screen sizes; Chris’s readability/ease-of-use feedback was reported by Gavin. |
| Announcement publishing and board views | US-01, US-02, US-05 | Published Sheet feed, date-based views and urgent notices; automated checks cover core filtering rules. |
| Refresh, saved information and weather | US-06, US-07, US-08 | Combined refresh, saved-feed recovery and upcoming weather; automated checks cover failures and forecast alignment. |
| Phone notifications | US-10 | Netlify Functions/Blobs and Web Push; PR #9 merged, and Gavin reported receiving a new Sheet announcement on iPhone. |
| Quality and handoff | US-11, US-12 | Repeatable tests, lint, CI, README and submission documentation; latest implementation suite has 32 passing tests. |

Detailed requirements and remaining acceptance checks are in [SRS.md](SRS.md), [BACKLOG.md](BACKLOG.md), [TEST-REPORT.md](TEST-REPORT.md), and [PHONE-NOTIFICATIONS.md](PHONE-NOTIFICATIONS.md).

## Retrospective collected at submission

| Topic | Gavin’s recollection |
|---|---|
| What went well | Adding UI features. |
| What was difficult | Deciding what to do next and trying to get everything done. |
| Scope outcome | Gavin believes all intended features were completed; he did not identify any feature postponed because time ran out. |
| Collaboration | Every-other-week demonstrations and discussions with Chris helped determine the next priority; they generally reached the same consensus. |

Feature completion is Gavin’s assessment. It does not mean every device/browser acceptance test is complete or that the instructor has accepted every requirement. Android push, offline and complete keyboard checks remain documented separately.

## Proposed improvements for a future project

These are recommendations derived from the retrospective, not practices claimed to have occurred:

- Maintain a ranked backlog so the next task is clear.
- Select an achievable feature goal for each two-week period and state its acceptance criteria before development.
- Record a short check-in note with demonstrated work, unfinished work, obstacles and the next agreed priority.
- Test features throughout development and reserve time for device checks and submission preparation.
- Record actual completion dates before trying to measure throughput or velocity.

## Contributions

Gavin reports implementing the application and choosing initial priorities. Chris participated in recurring progress discussions and shared prioritization decisions. Gavin also reports that Chris praised the app’s readability and ease of use. This account does not attribute implementation work or formal GitHub code reviews to Chris.

## Dated artifact evidence

- [Current project board](https://github.com/users/Gavinfr62/projects/1): created during final preparation; not evidence of a historical twelve-week board.
- [Merged quality-improvement PR #8](https://github.com/Gavinfr62/Gavin-Chris-Notification-Webapp-/pull/8).
- [Merged phone-push PR #9](https://github.com/Gavinfr62/Gavin-Chris-Notification-Webapp-/pull/9).
- [Passing main CI](https://github.com/Gavinfr62/Gavin-Chris-Notification-Webapp-/actions/runs/48478318362).
- [Published main deployment, December 10](https://app.netlify.com/projects/celebrated-marigold-561838/deploys/6b1a3680a379426f2695928f).
- [Development history](DEVELOPMENT-HISTORY.md): recorded implementation milestones and contribution statement.

These artifacts support delivered work. The approximate check-in cadence and planning process above are based on Gavin’s recollection, not inferred from commit timestamps.
