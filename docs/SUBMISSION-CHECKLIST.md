# Rubric Evidence and Submission Checklist

Assessment date — December 8, 2026  
Rubric — SCS 374 Software Engineering Capstone Project, Fall 2026  
Deadline reported by student — Thursday, December 10, 2026

## Scrum process and Agile delivery — 25 points

- [x] Current user-story backlog and acceptance criteria documented in BACKLOG.md.
- [ ] Confirm the actual project board and issue history.
- [ ] Link each remaining task to a story and acceptance criteria.
- [ ] Record real planning, stand-up, review, and retrospective evidence where it exists.
- [ ] Supply actual sprint boundaries and progress/velocity evidence.
- [ ] Confirm completed work against the agreed scope.

The newly written backlog is retrospective. Historical sprint practice remains unverified.

## GitHub workflow and collaboration — 25 points

- [x] CI workflow and dependency lockfile prepared locally.
- [x] Local lint and automated tests pass.
- [ ] Confirm that main blocks direct commits and requires appropriate checks/review.
- [ ] Use feature branches for remaining changes.
- [ ] Open PRs with clear descriptions and linked issues.
- [ ] Obtain substantive peer reviews before merging.
- [ ] Confirm a successful GitHub Actions run.
- [ ] Review existing commit and PR history.

The supplied screenshot showed two commits, one current branch, and one contributor. Deleted branches and closed PR history were not inspected. Configuring a workflow locally does not establish a successful remote run.

## Technical implementation and quality — 35 points

- [x] Current requirements, architecture, and limitations documented.
- [x] README includes installation, configuration, execution, and deployment instructions.
- [x] Blank-title and forecast regressions fixed.
- [x] Automated tests and measured coverage added.
- [x] Linter configured and run.
- [ ] Confirm instructor-approved core requirements, particularly phone alerts.
- [ ] Complete real-device, keyboard, and offline acceptance checks.
- [ ] Verify this revision after deployment.
- [ ] Assess whether further modular decomposition is needed.

Measured coverage and its scope are recorded in TEST-REPORT.md. Most application behavior remains in app.js.

## Teamwork and peer evaluation — 15 points

- [ ] Record each member's actual work with supporting evidence.
- [ ] Complete genuine peer reviews of remaining changes.
- [ ] Complete instructor-provided peer-evaluation forms.
- [ ] Document any agreed division of remaining responsibilities.

Gavin reported that completed work so far was his. No contribution by Chris is asserted in this package.

## Submission materials

- [x] Application source and configuration
- [x] README
- [x] SRS
- [x] Architecture/design explanation
- [x] Automated tests, lint configuration, and local results
- [x] CI workflow ready for GitHub
- [x] Retrospective development history
- [x] Current user-story backlog
- [ ] Verified live deployment of the final revision
- [ ] Real GitHub process evidence and review links
- [ ] Completed manual acceptance record
- [ ] Peer evaluations
- [ ] Confirm any separate presentation or report instructions outside this rubric

## Suggested PR description

This revision validates announcement titles, corrects upcoming-hour forecast selection, and improves cache isolation. It adds automated application/service-worker tests, linting, a GitHub Actions workflow, and documentation for requirements, architecture, setup, and verification.

Validation completed locally includes 18 passing tests and a clean lint result. The test report states measured coverage and the remaining real-device checks.
