# Hisab Khata — Category management plan

## Objective

Make category management a self-contained feature inside the existing dashboard. Preserve the
current typography, sidebar, cards, charts, and transaction table; do not add a new page or
navigation layer.

## Flow

### 1. Category manager

`Sidebar → Categories` opens a centered modal while the dashboard stays visible behind it.

- Search categories by name.
- Sort by name, highest spending, lowest spending, or most transactions.
- Each row shows the category icon, name, expense count, and total spent.
- Each row provides Edit, Archive/Restore, and Delete actions.
- Add Category opens a smaller editor modal.

### 2. Add / edit category

The category editor contains:

- Required name with case-insensitive duplicate validation.
- Optional icon picker, with a default icon.
- Optional color picker, with an automatically assigned default color.
- A live preview of the icon, color, and name.
- Inline error messages and Save/Cancel actions.

Editing only updates the category record. Expenses continue to reference the same category ID, so
all existing transaction dates, amounts, descriptions, and IDs remain untouched.

### 3. Archive / restore

- Archived categories remain associated with historical expenses and chart totals.
- Archived categories are excluded from the new-expense category list.
- They remain available in the ledger filter so historical records can be reviewed.
- At least one active category always remains.

### 4. Delete

**Empty category:** a confirmation dialog with the category name and a note that it has no
associated expenses. Cancel leaves everything unchanged.

**Category with expenses:** a transfer dialog showing the category, expense count, and total.

- The destination dropdown lists only other active categories.
- A destination is required.
- Confirming transfers every associated expense in one commit.
- Expense IDs, dates, amounts, and descriptions are preserved.
- The source category is removed only after the transfer write succeeds.
- Expense records are written before the category record, so an interrupted operation cannot leave
  expenses pointing at a missing category.

### 5. Undo expense deletion

Deleting an expense shows a confirmation first. After confirmation, the toast offers an **Undo**
action; choosing it re-inserts the same expense object and restores the dashboard.

## Data

```js
category = { id, name, icon, color, archived, createdAt }
expense  = { id, date: 'YYYY-MM-DD', categoryId, amount, description, createdAt }
```

Existing stored categories are migrated with an inferred icon, `archived: false`, and a
`createdAt` value. Missing category references fall back to an active category rather than
orphaning transactions.

## Dashboard synchronization

Every category mutation calls the normal render path, updating:

- Summary cards and category totals.
- Monthly and category charts.
- Transaction rows and category icons.
- Category filter options.
- Category counts and manager rows.

No page reload is used.

## Acceptance status

- [x] Category manager modal with search, sorting, and Add Category.
- [x] Add/edit with icon, color, live preview, and validation.
- [x] Associated transaction displays update with category edits.
- [x] Archive and restore, with active-category guard.
- [x] Empty-category confirmation.
- [x] Required active destination and atomic-safe transfer for populated categories.
- [x] Dashboard totals, charts, filters, and lists stay synchronized.
- [x] Undo for expense deletion.
- [x] Escape/backdrop dismissal, focus trapping, and labelled controls.
