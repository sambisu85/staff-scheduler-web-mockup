# Staff Scheduler Web Mockup

Standalone React/Vite prototype for exploring a web-based Staff Scheduler MVP.

## What It Shows

- Schedule timeline with staff/project lanes.
- Assignment block selection and one-day override indicators.
- Move versus copy preview behavior.
- Browser-local save, reload, reset, and undo.
- Burn Forecast, Staffing Needs, People & Settings, and Projects workspaces.

## Local Development

```powershell
npm ci
npm run dev -- --host 127.0.0.1 --port 5173
```

## Build

```powershell
npm run build
```

## GitHub Pages

The included workflow deploys the app with GitHub Pages. After publishing this repository and enabling **Settings -> Pages -> Source: GitHub Actions**, the share URL will be:

```text
https://sambisu85.github.io/staff-scheduler-web-mockup/
```
