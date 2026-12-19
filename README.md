# Verdure

A mobile-friendly habit tracker by Abdul Wasi Rasooli. Choose a daily routine or a flexible weekly target, record check-ins and review progress. Verdure runs as static HTML, CSS and native JavaScript modules.

## Run locally

From the project root, run `python3 -m http.server 8000` and visit <http://localhost:8000>. Use an HTTP server because browsers restrict module imports from local files. There are no runtime dependencies.

Run `npm test` with Node 20 or newer. No package installation is needed.

## Where to make changes

| File                    | Responsibility                                      |
| ----------------------- | --------------------------------------------------- |
| `index.html`            | Page layout and habit form template                 |
| `css/base.css`          | Typography, header and shared controls              |
| `css/dashboard.css`     | Daily checklist, weekly view and responsive layout  |
| `css/dialogs.css`       | Editor, settings and notifications                  |
| `assets/hills.svg`      | Dashboard landscape                                 |
| `js/app.js`             | Navigation, events, saving and midnight refresh     |
| `js/calendar.js`        | Local dates, goals, streaks and report calculations |
| `js/dashboard.js`       | Checklist and progress views                        |
| `js/editor.js`          | Creating, editing, viewing and deleting habits      |
| `js/storage.js`         | Data validation, compatibility and persistence      |
| `js/settings.js`        | Profile, notifications, backups and email draft     |
| `js/reminders.js`       | Scheduling and duplicate prevention                 |
| `js/ui.js`              | Icons, escaping, dialogs and notices                |
| `tests/verdure.test.js` | Storage, calendar and reminder regression tests     |

## How tracking works

- Choose a date to correct a missed check-in. Future days and days before a habit starts cannot be checked.
- The daily view lists all active habits. The weekly view counts each habit up to its target, Monday through Sunday. A new habit's first target is capped at the number of days remaining that week.
- A streak counts consecutive days with any check-in. An unfinished current day leaves yesterday's streak intact.
- The rolling 30-day report measures checked days across all active habits. This includes rest days for flexible habits. Weekly goals measure whether you reached your chosen frequency.
- Reminders require the page to stay open. Browser throttling may delay or prevent notifications. Email opens a draft in your own email client.

## Data and deployment

Data stays in local storage on the current browser and origin. Use Settings to download a JSON backup before switching devices or clearing browser data. Backups include personal notes. Restoring replaces current data after confirmation.

Verdure reads the deployed site's vd_habits, vd_log, vd_profile and vd_fired keys. If the deployed habit key is missing, it reads the original GitHub verdure_habits_v1 and verdure_log_v1 pair. Saving writes the deployed format and leaves the old keys untouched.

Use the existing Netlify project to retain the domain and browser storage. The site needs no build command. Publish the repository root, or upload a folder containing index.html, assets, css and js for a manual deploy. A preview has separate storage. Test there with sample data before publishing to production.
