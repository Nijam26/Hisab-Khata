<div align="center">
  <img src="./khata-book-logo.svg" width="96" alt="Hisab Khata logo" />
  <h1>হিসাব খাতা</h1>
  <p><strong>Hisab Khata</strong> — a calm, local-first income and expense tracker for everyday personal finance.</p>
  <p>
    <img src="https://img.shields.io/badge/Vanilla_JS-no_build-F7DF1E?logo=javascript&logoColor=black" alt="Vanilla JavaScript — no build step" />
    <img src="https://img.shields.io/badge/Local--first-browser_only-2F6B55" alt="Local-first — browser only" />
    <img src="https://img.shields.io/badge/Language-English_%26_Bengali-CF6041" alt="English and Bengali" />
    <img src="https://img.shields.io/badge/License-MIT-3F7A5F" alt="MIT License" />
  </p>
</div>

Hisab Khata is a small personal ledger built with plain HTML, CSS, and JavaScript. It keeps
income, expenses, categories, and the balance between them in one quiet interface. There is no
account, backend, build step, or analytics script — your ledger lives in this browser’s
`localStorage`.

It is designed for everyday use in **English or বাংলা**, with a dashboard, side-by-side ledgers,
customizable cards, a live theme editor, and JSON backup/restore. Amounts are in Bangladeshi Taka
(৳).

> **Private by default.** Hisab Khata has no server and does not send your financial records
> anywhere. Keep backups private because they contain your complete ledger.

## Contents

- [Why Hisab Khata](#why-hisab-khata)
- [Features](#features)
- [Quick start](#quick-start)
- [Using the app](#using-the-app)
- [Financial calculations](#financial-calculations)
- [Data, privacy, and storage](#data-privacy-and-storage)
- [Backup and restore](#backup-and-restore)
- [Project structure](#project-structure)
- [Tech stack](#tech-stack)
- [Browser support](#browser-support)
- [Contributing](#contributing)
- [License](#license)

## Why Hisab Khata

- **Local-first.** No sign-up, server, sync account, or telemetry. Records stay on this device.
- **Two complete ledgers.** Income and expenses each have their own entries, filters, categories,
  and dashboard.
- **Made for reading.** A warm paper-and-ink interface, a month-at-a-glance dashboard, and charts
  that are easy to scan.
- **Bilingual throughout.** The interface, dates, numbers, accessibility labels, and built-in
  category names switch between English and বাংলা.
- **Easy to carry.** Export a versioned JSON backup and restore it on another computer.
- **No build required.** Open the app and use it; the source is the product.

## Features

### Ledger management

- Add, edit, delete, and duplicate income and expense entries with a date, category, amount, and
  description.
- Undo a deletion from the confirmation toast.
- Search descriptions and categories.
- Filter by category, date range, or amount.
- Quick date presets: **This month**, **Last month**, **Last 3 months**, **This year**, **All time**,
  and **Custom range**.
- Sort by newest, oldest, highest amount, or lowest amount.
- Paginate long ledgers, 10 rows at a time.
- Export the current filtered result to CSV.

### Dashboard

The **Overview** page shows:

- Monthly **Total income**, **Total expenses**, **Net savings**, and **Savings rate** cards.
- All-time **Total income** and **Cash in hand** cards.
- A six-month **Monthly Income vs Expenses** chart.
- An **Expense Breakdown** donut that can switch between expenses and income.
- The five most recent transactions from both ledgers.

Amounts are blurred by default. Click a card to reveal its amount; click again to hide it.

### Income and expenses pages

- The **Income** page has four summary cards — **Total Income**, **This Month**, **Average Income**,
  and **Largest Income** — plus **Income by Month** and **Income Trend** charts.
- The **Expenses** page has four summary cards — **Total Expenses**, **This Month**,
  **Average Expense**, and **Largest Expense** — plus **Monthly Spending** and **Daily Spending**
  charts.
- The page filter bar controls the cards, charts, and ledger together.
- The two page charts sit side by side, and expand to full width when only one is visible.

### Categories

- Manage **expense categories** from the Expenses page and **income categories** from the Income
  page.
- Search, sort, add, edit, recolor, re-icon, archive, restore, and delete categories.
- Deleting a category in use transfers its entries to another active category of the same type.
- Bangla category names are fully supported.
- Built-in income categories: **Salary**, **Freelance**, **Business**, **Investments**, **Gifts**,
  and **Other income**.

### Card controls

Every summary card and chart card on the Overview, Income, and Expenses pages has a small **−**
control. Hidden cards collect beneath the section with a **+** chip, so they can be restored at any
time. The choice is saved per device.

### Personalization

- **Light** and **Night** modes.
- Five curated palettes: **Ledger**, **Clay**, **Tide**, **Dusk**, and **Fern**.
- Custom accent, sidebar, background, and button colors.
- Separate custom palettes for Light and Night.
- The whole interface switches between **English** and **বাংলা** from the top-right corner.
- Built-in category names, dates, month names, numbers, and counts follow the active language.

### Backup and privacy

- Download a single JSON file containing categories, income, expenses, language, and theme settings.
- Restore that file on another computer; restore replaces the current ledger rather than merging.
- No account, backend, tracking script, or cloud sync is included.

## Quick start

Hisab Khata has no dependencies to install.

1. Download this repository as a ZIP, or clone it:

   ```bash
   git clone <repository-url>
   ```

2. Open `index.html` in a modern browser.

For the most reliable local setup, serve the folder instead of using `file://`:

```bash
python -m http.server 8080
```

Then visit <http://localhost:8080>.

The Google Fonts stylesheet is optional. If it is blocked or unavailable, the interface falls back to
system fonts. To keep the page fully self-hosted, download the fonts locally and update the font links
in `index.html`.

Because this is a static site with no build step, it can also be published directly with **GitHub
Pages**: in the repository, open **Settings → Pages**, choose **Deploy from a branch**, and publish
the `main` branch from the repository root.

On first open, the app loads a small sample ledger so the dashboard and charts are explorable. Use
**Clear sample** to remove only the sample entries; your own entries are kept.

## Using the app

1. **Add an entry.** Use **Add income** on the Income page or **Add expense** on the Expenses page.
2. **Filter the view.** Use the page filter bar to choose a category, date preset, date range, or
   amount range. Open the page tables to search, sort, or export the results.
3. **Read the dashboard.** Overview cards answer “how is this month going?”, while the Income and
   Expenses cards answer “how is this filtered set doing?”.
4. **Tidy the page.** Hide cards you do not need and restore them from the **+** chips below each
   section.
5. **Make it yours.** Open **Appearance** in the sidebar to choose a mode, palette, or custom colors.
6. **Move the ledger.** Open **Backup** to download a JSON backup, or restore one on another computer.

## Financial calculations

The same rules are used everywhere:

| Metric | Rule |
| --- | --- |
| **Net savings** | Total income − total expenses |
| **Savings rate** | (Net savings ÷ total income) × 100 |
| **Average income** | Total income ÷ income transaction count |
| **Average expense** | Total expenses ÷ expense transaction count |
| **Largest income** | Maximum individual income transaction |
| **Largest expense** | Maximum individual expense transaction |

When total income is zero, **Savings rate** displays **N/A** instead of dividing by zero.

The Overview applies the rules to the current calendar month. The Income and Expenses pages apply
them to the current page filters.

## Data, privacy, and storage

All ledger data is stored in the browser’s `localStorage`. Nothing is uploaded to a server.

- **No account** is required.
- **No backend or database** is used.
- **No analytics or tracking script** is included.
- **No cloud sync** exists; use Backup to move data between devices.
- Clearing the browser’s site data removes the ledger. Download a backup first.
- Browser storage is not encrypted. Use your device’s account and screen-lock protections if others
  share the computer.

The app’s own storage keys are:

```text
khata.categories.v1
khata.expenses.v1
khata.incomes.v1
khata.sample.v1
khata.sample-version.v1
khata.theme.v1
khata.theme-css.v1
khata.language.v1
khata.hidden-cards.v1
```

Card visibility is a per-device UI preference. It is intentionally not included in the JSON backup.

<details>
<summary><strong>Data model</strong></summary>

```js
category = {
  id,
  name,
  icon,
  color,
  kind: "expense" | "income",
  archived,
  createdAt
}

expense = {
  id,
  date: "YYYY-MM-DD",
  categoryId,
  amount,
  description,
  createdAt
}

income = {
  id,
  date: "YYYY-MM-DD",
  sourceId, // points to an income category
  amount,
  description,
  createdAt
}
```

</details>

## Backup and restore

Open **Backup** in the sidebar.

- **Download JSON** creates a versioned `hisab-khata-backup-YYYY-MM-DD.json` file containing
  categories, expenses, incomes, language, and appearance settings.
- **Restore a backup** previews the file and replaces the ledger on this computer. There is no
  automatic merge; export the current device first if you might need it again.
- Backup files are plain JSON and are not encrypted. Store them privately.

## Project structure

```text
.
├── index.html          Page structure, forms, modals, and icon sprite
├── styles.css          Visual system, responsive layout, modals, and charts
├── app.js              State, storage, CRUD, filters, charts, and accessibility
├── khata-book-logo.svg  Hisab Khata book mark
├── LICENSE             MIT License
└── README.md           This file
```

## Tech stack

- Semantic HTML
- Modern CSS (custom properties, Grid, Flexbox, `color-mix()`, responsive rules)
- Vanilla JavaScript (ES2020+)
- Inline SVG for icons and charts
- `localStorage` for persistence
- `Blob` + object URLs for JSON and CSV downloads

No package manager, bundler, framework, or runtime dependency is required.

## Browser support

Hisab Khata targets current evergreen browsers:

- Chrome / Edge
- Firefox
- Safari

It uses modern web platform features such as `color-mix()`, CSS Grid, `Intl`, and `localStorage`.
Internet Explorer is not supported. For the intended local experience, use a current browser and
serve the folder as described above.

## Contributing

Contributions are welcome.

1. Fork the repository and create a focused branch.
2. Keep the project **build-free and dependency-free** unless there is a strong reason to change that.
3. Check your changes in both **English** and **বাংলা**, and in both **Light** and **Night** modes.
4. Verify Add/Edit/Delete, filters, CSV, backup/restore, and category management on both pages.
5. Open a pull request with a clear description and, if relevant, screenshots.

There is no automated test runner in the repository yet; manual verification is expected.

## License

Released under the [MIT License](LICENSE).

<p align="center"><sub>Built for keeping a quiet, honest ledger.</sub></p>
