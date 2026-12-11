# Tarbiyyat Points Tracker

A responsive React app for recording Tarbiyyat activities and automatically calculating points from the scoring schedule.

## Features

- Activity list grouped into Tarbiyyat, Aitmaad, Talim, SeJ, WeA, KeK and Qaid's discretion.
- Automatically calculates points using the supplied scoring rules.
- Add a date, quantity and optional note to each activity.
- Filter entries by category, this week, this month or all time.
- View filtered points, all-time points and number of entries.
- Delete an individual entry, reset all data, or export the visible log as CSV.
- Saves data in the browser's local storage.

## Run locally

Install Node.js (LTS), then run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Publish on GitHub Pages

1. Create a new GitHub repository and upload these project files.
2. In `vite.config.js`, change `base: "/"` to `base: "/YOUR-REPOSITORY-NAME/"` (for example `base: "/tarbiyyat-tracker/"`).
3. In `package.json`, add this field at the top level:

   ```json
   "homepage": "https://YOUR-GITHUB-USERNAME.github.io/YOUR-REPOSITORY-NAME/"
   ```

4. Run:

   ```bash
   npm install
   npm run deploy
   ```

5. In GitHub, open **Settings → Pages** and select the `gh-pages` branch (root folder) as the publishing source.

## Important notes / assumptions

- This version is a single-user browser app. Entries are saved on the device/browser where they are entered; there is no login, shared database, or automatic syncing between devices.
- The app allows multiple entries for activities described as daily, weekly or monthly. The user can record each completed occurrence. For example, log monthly Tahajjud once for the month when completed.
- "Book of the year – started" and "Book of the year – completed" are separate activities, as specified in the supplied table.
- The points values are kept in `src/main.jsx` in the `GROUPS` array, so they can be edited easily.
- The app currently treats Qaid's discretion as a 100-point award per entry.
