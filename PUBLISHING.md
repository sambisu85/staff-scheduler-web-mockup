# Publishing

This repository is intended to be the standalone GitHub repo for the Staff Scheduler web mockup.

## Expected URL

If the repository is named `staff-scheduler-web-mockup`, the GitHub Pages URL will be:

```text
https://sambisu85.github.io/staff-scheduler-web-mockup/
```

## GitHub Setup

1. Push this repository to GitHub.
2. In the repository, open **Settings -> Pages**.
3. Set **Build and deployment -> Source** to **GitHub Actions**.
4. Run the **Deploy GitHub Pages** workflow manually, or push to `main`.

## Local Validation

```powershell
npm ci
npm run build
npm run dev -- --host 127.0.0.1 --port 5173
```

To test the GitHub Pages base path locally:

```powershell
$env:GITHUB_PAGES_BASE="/staff-scheduler-web-mockup/"
npm run build
Remove-Item Env:\GITHUB_PAGES_BASE
```

## Sharing Notes

- This MVP mockup has no backend and no shared database.
- Schedule changes are stored in each viewer's browser `localStorage`.
- The desktop WPF app, SQLite database, and local `.tmp/` files are not included.
