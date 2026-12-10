# Rubric Evidence and Submission Checklist

Assessment updated — December 9, 2026  
Rubric — SCS 374 Software Engineering Capstone Project, Fall 2026  
Deadline reported by student — Thursday, December 10, 2026

## Scrum process and Agile delivery — 25 points

- [x] Current user-story backlog and acceptance criteria documented in BACKLOG.md.
- [x] Current project board and seven delivery issues created and inspected (December 9). Earlier sprint history remains unverified.
- [x] Link each remaining task to a story and acceptance criteria.
- [ ] Record real planning, stand-up, review, and retrospective evidence where it exists.
- [ ] Supply actual sprint boundaries and progress/velocity evidence.
- [ ] Confirm completed work against the agreed scope.

The newly written backlog is retrospective. Historical sprint practice remains unverified.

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
- [Published deployment](https://app.netlify.com/projects/celebrated-marigold-561838/deploys/6b19672b63dfe91d736466c3)

Source revision: `c22a83726885d14ca1ab199a1f4a5aeff39cd0fa`.
Deployment observed published December 9, 2026 at 9:35 AM Eastern.

## Remaining information from the author

- Phone model, browser, and specific checks performed (Gavin reported it working).
- Written review evidence, if available; Chris Duran’s usability feedback is recorded below.
- Instructor-approved scope, particularly phone push delivery.
- Actual sprint/planning records and contributions, where available.
- Completed instructor peer evaluations.
- Any Canvas requirements for a separate report, presentation, or video.

This checklist is an evidence inventory, not a guarantee of rubric points.

## December 9 author update

Gavin reports that the phone and web app work well apart from phone notifications. He chose to defer phone push notifications; instructor acceptance of that scope remains unverified. Chris Duran reviewed the app and praised readability and ease of use, as reported by Gavin. Device models, browsers and individual phone test steps were not supplied.

- [x] Nine-slide editable presentation with speaker notes created.
- [x] Editable retrospective planning chart created December 9; it is not historical sprint evidence.

## New phone push scope — December 9

Gavin requested phone push after the prior submission package. Local implementation and 32 automated tests are complete. The prior live deployment and CI evidence do not validate this new revision. Required before claiming completed phone alerts: upload/review the new source, configure Netlify environment keys, deploy Functions/Blobs, run iPhone and Android delivery checks, and update the presentation and source package to the accepted result.
