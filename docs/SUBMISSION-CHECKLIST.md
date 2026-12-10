# Rubric Evidence and Submission Checklist

Assessment updated — December 10, 2026  
Rubric — SCS 374 Software Engineering Capstone Project, Fall 2026  
Deadline reported by student — Thursday, December 10, 2026

## Scrum process and Agile delivery — 25 points

- [x] Current user-story backlog and acceptance criteria documented in BACKLOG.md.
- [x] Current project board and seven delivery issues created and inspected (December 9). Earlier sprint history remains unverified.
- [x] Link each remaining task to a story and acceptance criteria.
- [x] Record Gavin’s retrospective account of weekly goals, every-other-week reviews with Chris, and lessons learned in SCRUM-RETROSPECTIVE.md.
- [ ] Supply contemporaneous meeting records or stand-up evidence if available; none is asserted by the retrospective.
- [ ] Supply actual sprint boundaries and progress/velocity evidence.
- [ ] Confirm completed work against the agreed scope.

The backlog and process account are retrospective. Gavin recalls weekly goals and roughly two-week feature/review periods. Exact sprint boundaries and velocity remain unverified. He believes all intended features were completed; instructor acceptance and the remaining test matrix are separate checks.

## GitHub workflow and collaboration — 25 points

- [x] CI workflow and dependency lockfile prepared locally.
- [x] Local lint and automated tests pass.
- [ ] Confirm that main blocks direct commits and requires appropriate checks/review.
- [x] Use feature branches for remaining changes.
- [x] Open PRs with clear descriptions and linked issues.
- [ ] Obtain substantive peer reviews before merging.
- [x] Confirm a successful GitHub Actions run.
- [ ] Review existing commit and PR history.

PR #8 used a feature branch and was merged after Gavin confirmed review readiness. Both PR and post-merge GitHub Actions runs passed. Gavin identified Chris Duran as an app reviewer and reported that Chris praised readability and ease of use. This documents usability feedback; a substantive GitHub code review, historical workflow, and branch protection remain unverified.

## Technical implementation and quality — 35 points

- [x] Current requirements, architecture, and limitations documented.
- [x] README includes installation, configuration, execution, and deployment instructions.
- [x] Blank-title and forecast regressions fixed.
- [x] Automated tests and measured coverage added.
- [x] Linter configured and run.
- [ ] Confirm instructor-approved core requirements, particularly phone alerts.
- [ ] Complete real-device, keyboard, and offline acceptance checks.
- [x] Verify this revision after deployment.
- [ ] Assess whether further modular decomposition is needed.

Measured coverage and its scope are recorded in TEST-REPORT.md. Most application behavior remains in app.js.

## Teamwork and peer evaluation — 15 points

- [ ] Record each member's actual work with supporting evidence.
- [ ] Complete genuine peer reviews of remaining changes.
- [ ] Complete instructor-provided peer-evaluation forms.
- [ ] Document any agreed division of remaining responsibilities.

Gavin reported that completed work so far was his. Chris Duran provided usability feedback, as reported by Gavin; no implementation contribution by Chris is asserted.

## Submission materials

- [x] Application source and configuration
- [x] README
- [x] SRS
- [x] Architecture/design explanation
- [x] Automated tests, lint configuration, and local results
- [x] CI workflow ready for GitHub
- [x] Retrospective development history
- [x] Retrospective planning/review account based on Gavin’s recollection
- [x] Current user-story backlog
- [x] Verified live deployment of the final revision
- [ ] Real GitHub process evidence and review links
- [ ] Completed manual acceptance record
- [ ] Peer evaluations
- [ ] Confirm any separate presentation or report instructions outside this rubric

## Verified submission links

- [Repository](https://github.com/Gavinfr62/Gavin-Chris-Notification-Webapp-)
- [Current project board](https://github.com/users/Gavinfr62/projects/1)
- [Merged pull request #8](https://github.com/Gavinfr62/Gavin-Chris-Notification-Webapp-/pull/8)
- [Passing PR checks](https://github.com/Gavinfr62/Gavin-Chris-Notification-Webapp-/actions/runs/48233691169)
- [Passing post-merge checks](https://github.com/Gavinfr62/Gavin-Chris-Notification-Webapp-/actions/runs/48234150272)
- [Live app](https://celebrated-marigold-561838.netlify.app/)
- [Published deployment](https://app.netlify.com/projects/celebrated-marigold-561838/deploys/6b1a3680a379426f2695928f)

Source revision: `30b267944d097fa0e0a5f20ea5c7efd995f7f2e3`.
Deployment observed published December 10, 2026 at 12:20 AM Eastern.

## Remaining information from the author

- Phone model, browser, and specific checks performed (Gavin reported it working).
- Written review evidence, if available; Chris Duran’s usability feedback is recorded below.
- Instructor-approved scope, particularly phone push delivery.
- Actual sprint/planning records and contributions, where available.
- Completed instructor peer evaluations.
- Any Canvas requirements for a separate report, presentation, or video.

This checklist is an evidence inventory, not a guarantee of rubric points.

## Historical December 9 author update (push deferral superseded)

Gavin reports that the phone and web app work well apart from phone notifications. He chose to defer phone push notifications; instructor acceptance of that scope remains unverified. Chris Duran reviewed the app and praised readability and ease of use, as reported by Gavin. Device models, browsers and individual phone test steps were not supplied.

- [x] Nine-slide editable presentation with speaker notes created.
- [x] Editable retrospective planning chart created December 9; it is not historical sprint evidence.

## Phone push delivery — December 10

- [x] Phone push implementation and 32 passing automated tests, lint and production build.
- [x] PR #9 merged into main: https://github.com/Gavinfr62/Gavin-Chris-Notification-Webapp-/pull/9
- [x] Post-merge CI passed: https://github.com/Gavinfr62/Gavin-Chris-Notification-Webapp-/actions/runs/48478318362
- [x] Netlify production now builds and publishes main with phone functions enabled.
- [x] Gavin confirmed that a new Sheet announcement appeared on his iPhone as a Campus Today notification.
- [x] Presentation and retrospective chart updated for the delivered phone-push scope.
- [ ] Android push and the remaining production acceptance checks in PHONE-NOTIFICATIONS.md.

The iPhone result is reported by Gavin. Device model, iOS version, app-closed state and tapping behavior were not recorded. Historical sprint evidence, substantive peer code review and instructor peer evaluations remain separate outstanding items above.
