> Historical prototype notes for commit 68e157c. See [the current guide](README.md) for the beta.

# ExamRadar Bug Fix Report

## Syllabus Manager

- Root cause: the dashboard `.unit-list` class was reused for syllabus markup and enforced `position:absolute`, so syllabus units collapsed near the right edge.
- Fix: introduced `.syllabus-unit-list`, added a two-panel source/course grid, structured unit controls, topic editing/deleting, coverage bars, sample loading, text parsing, saving, and empty state handling.

## Analysis Processing

- Replaced the flat text/timeline layout with a two-column radar workspace, animated document fragments, live counters, structured 10-stage timeline, active/completed/pending states, and full-width progress.
- The demo sequence remains explicitly labeled illustrative.

## Question Explorer

- Added separate year and marks badges, readable unit/topic labels, bookmark buttons, priority labels, sorting, repeated-only filtering, and an empty state.
- The details drawer retains bookmark and revision actions.

## Reports

- Replaced concatenated report cards with report type, icon, title, description, subject, date, view/download actions, and options control.
- Added a useful empty state and generated report PDF downloads.

## Planner

- Added timer reset and persistence for remaining timer and completed tasks.
- Resume behavior distinguishes a partially completed timer from a fresh start.

## Responsive and Theme

- Added global mobile overflow containment and route-level responsive stacking.
- Preserved the existing dark palette and added semantic light-theme surface and navigation overrides.

## Build Verification

- TypeScript and production build pass.
- Priority routes rendered in browser automation without horizontal overflow in the 1440 desktop check.
