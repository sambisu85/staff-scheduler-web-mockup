# Staff Scheduler Web MVP Plan

## Purpose

This worktree is for validating a web-based direction without disturbing the desktop release path. The first deliverable is a local mockup that tests navigation, scheduling flow, move/copy semantics, persistence expectations, and project economics visibility before committing to a production web architecture.

## MVP Scope

- Schedule workspace with staff/project timeline lanes, assignment blocks, one-day override indicators, selection, move preview, copy preview, save, undo, and reload.
- Burn Forecast workspace with EAC, ETC, margin, and burn-rate rollups based on seeded project economics.
- Staffing Needs workspace with open role gaps and coverage status.
- People & Settings and Projects workspaces as compact master-data views.
- Local browser persistence for mockup state only. Production persistence remains a later API/database decision.

## Production Migration Direction

- Frontend: React, TypeScript, Vite or equivalent build pipeline, componentized timeline and dashboard surfaces, Playwright coverage for scheduling flows.
- Backend: ASP.NET Core API that reuses domain/service logic where practical instead of duplicating scheduling math in TypeScript.
- Data: keep EF Core patterns initially, then decide SQLite versus PostgreSQL after multi-user and deployment requirements are confirmed.
- Scheduling semantics: preserve `AssignmentBlock` as the source of truth, preserve one-day `AssignmentOverride` behavior, and make move versus copy explicit in the UI.
- Economics: keep EAC as latest actual cost plus scheduled labor ETC plus forecast non-labor ETC.

## Phased Path

1. Mockup: validate web information architecture, timeline density, inspector flow, move/copy mental model, and reload/persistence affordances.
2. Thin vertical slice: read-only API for schedule board, economics, staffing gaps, people, and projects.
3. Scheduling mutations: assignment create/edit, move, copy, override add/remove/replace, undo/recovery boundaries, and audit trail.
4. Multi-user readiness: auth, concurrency strategy, optimistic updates, conflict handling, and deployment telemetry.
5. Release hardening: automated browser coverage, data migration plan, manual smoke checklist, and desktop-to-web parity review.
