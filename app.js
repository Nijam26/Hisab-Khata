(() => {
  "use strict";

  /* ---------------------------------------------------------
     Constants
     --------------------------------------------------------- */
  const KEYS = {
    categories: "khata.categories.v1",
    expenses: "khata.expenses.v1",
    incomes: "khata.incomes.v1",
    sample: "khata.sample.v1",
    sampleVersion: "khata.sample-version.v1",
    lastCategory: "khata.last-category.v1",
    theme: "khata.theme.v1",
    themeCss: "khata.theme-css.v1",
    language: "khata.language.v1",
    hiddenCards: "khata.hidden-cards.v1",
  };

  const SAMPLE_VERSION = "3-income";

  const BACKUP_FORMAT = "hisab-khata-backup";
  const BACKUP_VERSION = 1;
  const BACKUP_MAX_BYTES = 10 * 1024 * 1024;

  const DEFAULT_CATEGORIES = [
    { id: "food", name: "Food & Dining", color: "#cf6947", icon: "food", kind: "expense" },
    { id: "transport", name: "Transport", color: "#4d7268", icon: "transport", kind: "expense" },
    { id: "shopping", name: "Shopping", color: "#b48a3d", icon: "shopping", kind: "expense" },
    { id: "bills", name: "Bills & Utilities", color: "#5d758a", icon: "bills", kind: "expense" },
    { id: "home", name: "Home", color: "#8a6f52", icon: "home", kind: "expense" },
    { id: "health", name: "Health", color: "#a2687d", icon: "health", kind: "expense" },
    { id: "leisure", name: "Leisure", color: "#7b8d58", icon: "leisure", kind: "expense" },
    { id: "other", name: "Other", color: "#877f73", icon: "tag", kind: "expense" },
  ];

  const CATEGORY_ICONS = [
    { id: "home", label: "Home" },
    { id: "food", label: "Food" },
    { id: "transport", label: "Transport" },
    { id: "shopping", label: "Shopping" },
    { id: "bills", label: "Bills" },
    { id: "health", label: "Health" },
    { id: "leisure", label: "Leisure" },
    { id: "travel", label: "Travel" },
    { id: "education", label: "Education" },
    { id: "gift", label: "Gift" },
    { id: "work", label: "Work" },
    { id: "chart", label: "Chart" },
    { id: "tag", label: "General" },
  ];

  const CATEGORY_ICON_IDS = new Set(CATEGORY_ICONS.map((icon) => icon.id));
  const CATEGORY_ICON_LABELS = new Map(CATEGORY_ICONS.map((icon) => [icon.id, icon.label]));

  const DEFAULT_CATEGORY_ICON_MAP = {
    food: "food",
    transport: "transport",
    shopping: "shopping",
    bills: "bills",
    home: "home",
    health: "health",
    leisure: "leisure",
    other: "tag",
  };

  const CATEGORY_COLORS = [
    "#cf6947",
    "#4d7268",
    "#b48a3d",
    "#5d758a",
    "#8a6f52",
    "#a2687d",
    "#7b8d58",
    "#877f73",
    "#b0563d",
    "#3f6c66",
    "#9c7b2f",
    "#6f6f8d",
  ];

  const SAMPLE_TEMPLATE = [
    { day: 1, description: "Rent", categoryId: "home", amount: 25000 },
    { day: 2, description: "Groceries at the market", categoryId: "food", amount: 3200 },
    { day: 3, description: "Metro & rickshaw", categoryId: "transport", amount: 850 },
    { day: 4, description: "Internet bill", categoryId: "bills", amount: 1200 },
    { day: 5, description: "Lunch at the office canteen", categoryId: "food", amount: 450 },
    { day: 6, description: "Household supplies", categoryId: "shopping", amount: 1450 },
    { day: 7, description: "Pharmacy run", categoryId: "health", amount: 620 },
    { day: 8, description: "Friday cinema", categoryId: "leisure", amount: 500 },
    { day: 9, description: "Electricity bill", categoryId: "bills", amount: 1850 },
    { day: 11, description: "Coffee with a friend", categoryId: "food", amount: 280 },
    { day: 13, description: "Weekend market", categoryId: "food", amount: 1750 },
    { day: 15, description: "Cab ride home", categoryId: "transport", amount: 420 },
    { day: 17, description: "Bookstore", categoryId: "shopping", amount: 650 },
    { day: 19, description: "Gym membership", categoryId: "health", amount: 1500 },
    { day: 21, description: "Dinner out", categoryId: "food", amount: 2200 },
    { day: 23, description: "Mobile plan", categoryId: "bills", amount: 599 },
    { day: 25, description: "Concert tickets", categoryId: "leisure", amount: 1800 },
    { day: 27, description: "Gift for a friend", categoryId: "other", amount: 1200 },
  ];

  const INCOME_SOURCES = [
    { id: "salary", name: "Salary", color: "#3f7a63", icon: "work", kind: "income" },
    { id: "freelance", name: "Freelance", color: "#547294", icon: "education", kind: "income" },
    { id: "business", name: "Business", color: "#9b7a3f", icon: "shopping", kind: "income" },
    { id: "investments", name: "Investments", color: "#6d6a9b", icon: "chart", kind: "income" },
    { id: "gifts", name: "Gifts", color: "#a2687d", icon: "gift", kind: "income" },
    { id: "other-income", name: "Other income", color: "#877f73", icon: "tag", kind: "income" },
  ];

  const DEFAULT_INCOME_CATEGORIES = INCOME_SOURCES.map((source) => ({
    id: source.id,
    name: source.name,
    color: source.color,
    icon: source.icon,
    kind: "income",
  }));

  const DEFAULT_CATEGORY_NAMES = new Map(
    [...DEFAULT_CATEGORIES, ...DEFAULT_INCOME_CATEGORIES].map((category) => [
      category.id,
      category.name,
    ])
  );

  const SAMPLE_INCOME_TEMPLATE = [
    { day: 1, description: "Monthly salary", sourceId: "salary", amount: 60000 },
    { day: 10, description: "Shop sales", sourceId: "business", amount: 6500 },
    { day: 18, description: "Client project", sourceId: "freelance", amount: 12000 },
    { day: 24, description: "Investment return", sourceId: "investments", amount: 1800 },
    { day: 27, description: "Gift received", sourceId: "gifts", amount: 1500 },
  ];

  const MONTH_FACTORS = [0.95, 1.04, 0.91, 1.02, 0.89, 1];

  const THEME_PRESETS = [
    {
      id: "ledger",
      name: "Ledger",
      note: "Warm paper",
      colors: {
        light: { background: "#f1ede4", sidebar: "#f8f4eb", accent: "#cf6041", button: "#234c40" },
        dark: { background: "#141a17", sidebar: "#1b2520", accent: "#e28a65", button: "#4b7d69" },
      },
    },
    {
      id: "clay",
      name: "Clay",
      note: "Earthy & warm",
      colors: {
        light: { background: "#f4ece3", sidebar: "#efe3d4", accent: "#b2603f", button: "#5d4033" },
        dark: { background: "#1b1512", sidebar: "#241b16", accent: "#dd9672", button: "#84604e" },
      },
    },
    {
      id: "tide",
      name: "Tide",
      note: "Cool & clear",
      colors: {
        light: { background: "#edf2ef", sidebar: "#e4ebe6", accent: "#397a6b", button: "#234f47" },
        dark: { background: "#101917", sidebar: "#17231f", accent: "#62a492", button: "#3c7264" },
      },
    },
    {
      id: "dusk",
      name: "Dusk",
      note: "Muted plum",
      colors: {
        light: { background: "#f1eef3", sidebar: "#e8e3ec", accent: "#7b5a8f", button: "#453a58" },
        dark: { background: "#17141b", sidebar: "#1f1a25", accent: "#b99bcc", button: "#6b5b84" },
      },
    },
    {
      id: "fern",
      name: "Fern",
      note: "Botanical",
      colors: {
        light: { background: "#eff3e9", sidebar: "#e7eddf", accent: "#6c8141", button: "#3f5834" },
        dark: { background: "#141a12", sidebar: "#1c2418", accent: "#a5b674", button: "#5b764a" },
      },
    },
  ];

  const THEME_PRESET_MAP = new Map(THEME_PRESETS.map((preset) => [preset.id, preset]));

  const TRANSLATIONS = {
    en: {
      "doc.title": "Hisab Khata — Personal money tracker",
      "nav.workspace": "Workspace",
      "nav.overview": "Overview",
      "nav.expenses": "Expenses",
      "nav.appearance": "Appearance",
      "sidebar.tagline": "personal ledger",
      "brand.name": "Hisab Khata",
      "brand.stamp": "HISAB KHATA",
      "language.label": "Language",
      "language.group": "Language",
      "page.overview": "Overview",
      "page.expenses": "Expenses",
      "page.income": "Income",
      "action.newExpense": "New expense",
      "aria.openNav": "Open navigation",
      "aria.closeNav": "Close navigation",
      "aria.mainNav": "Main navigation",
      "aria.home": "Hisab Khata home",
      "aria.sidebarScrim": "Close navigation",
      "summary.group": "Financial review",
      "chart.group": "Income and spending charts",
      "chart.categoryLegend": "Category breakdown",
      "sample.badge": "Preview",
      "sample.text": "These sample entries are here to show how Hisab Khata works.",
      "sample.clear": "Clear sample",
      "sample.clearedKeep": "Sample entries cleared. Your own entries are still here.",
      "sample.clearedReady": "Sample entries cleared. Your ledger is ready.",
      "summary.allTime": "All-time spend",
      "summary.averageCategory": "Average / category",
      "summary.largestCategory": "Largest category",
      "summary.spentIn": "Spent in {month}",
      "summary.noEntriesMonth": "No entries this month yet",
      "summary.entriesMonth": "{count} this month",
      "summary.firstMonth": "First month on record",
      "summary.quietMonth": "A quiet month so far",
      "summary.deltaMore": "more than {month}",
      "summary.deltaLess": "less than {month}",
      "summary.allSince": "{count} since {monthYear}",
      "summary.startLedger": "Your first entry starts the ledger",
      "summary.averageAcross": "Across {count} in use",
      "summary.noCategories": "No categories in use",
      "summary.nothingYet": "Nothing yet",
      "summary.addToSee": "Add an expense to see it here",
      "summary.percentSpending": "{percent}% of all spending",
      "chart.lastSixMonths": "Last six months",
      "chart.spendingByMonth": "Spending by month",
      "chart.sixMonthTotal": "Six-month total",
      "chart.allTime": "All time",
      "chart.byCategory": "By category",
      "chart.active": "Active",
      "chart.noSpending": "No spending yet",
      "chart.monthlyAppears": "Your monthly rhythm will appear here.",
      "chart.categoriesAppear": "Your categories will appear here.",
      "chart.ariaEmpty": "No spending recorded in the last six months.",
      "chart.ariaMonthly": "Spending by month. {summary}.",
      "chart.ariaCategory": "Spending by category. {summary}.",
      "chart.ariaIncomeCategory": "Income by category. {summary}.",
      "chart.legendMeta": "{count} · {avg} avg",
      "chart.donutAllTime": "all time",
      "ledger.kicker": "The details",
      "ledger.title": "Expenses",
      "ledger.resultCountAll": "{count}",
      "ledger.resultCountFiltered": "{filtered} of {total} entries",
      "ledger.filterSummaryAll": "{count} · {total}",
      "ledger.filterSummaryFiltered": "{count} shown · {total}",
      "ledger.emptyTitleBlank": "A blank page",
      "ledger.emptyCopyBlank": "Add your first expense and the story starts here.",
      "ledger.emptyTitleNoMatches": "No matches",
      "ledger.emptyCopyNoMatches": "Try widening the date or amount range, or clear the filters to see everything again.",
      "ledger.emptyAdd": "Add an expense",
      "ledger.emptyClear": "Clear filters",
      "ledger.caption": "Your expenses, filtered by the controls above",
      "page.footer": "Hisab Khata keeps everything in this browser. No account, no cloud. Use Backup & restore to move it to another computer.",
      "filters.category": "Category",
      "filters.dateRange": "Date range",
      "filters.amountRange": "Amount range",
      "filters.group": "Filter expenses",
      "filters.clear": "Clear",
      "filters.preset": "Date preset",
      "filters.presetThisMonth": "This month",
      "filters.presetLastMonth": "Last month",
      "filters.presetLast3": "Last 3 months",
      "filters.presetThisYear": "This year",
      "filters.presetAll": "All time",
      "filters.presetCustom": "Custom range",
      "filters.searchPlaceholder": "Search transactions",
      "filters.searchExpenses": "Search expenses",
      "filters.searchIncome": "Search income",
      "sort.dateDesc": "Newest first",
      "sort.dateAsc": "Oldest first",
      "sort.amountDesc": "Highest amount",
      "sort.amountAsc": "Lowest amount",
      "pagination.previous": "Previous",
      "pagination.next": "Next",
      "pagination.page": "Page {page} of {pages}",
      "csv.export": "Export CSV",
      "csv.exported": "CSV exported.",
      "csv.empty": "No entries to export.",
      "csv.date": "Date",
      "csv.description": "Description",
      "csv.category": "Category",
      "csv.amount": "Amount",
      "expense.duplicate": "Duplicate expense",
      "expense.duplicateAria": "Duplicate {name}",
      "expense.duplicated": "Expense duplicated.",
      "income.duplicate": "Duplicate income",
      "income.duplicateAria": "Duplicate {name}",
      "income.duplicated": "Income duplicated.",
      "filters.allCategories": "All categories",
      "filters.min": "Min",
      "filters.max": "Max",
      "filters.fromDate": "From date",
      "filters.toDate": "To date",
      "filters.minAmount": "Minimum amount",
      "filters.maxAmount": "Maximum amount",
      "table.date": "Date",
      "table.description": "Description",
      "table.category": "Category",
      "table.amount": "Amount",
      "table.source": "Category",
      "table.actions": "Actions",
      "table.sort": "Sort",
      "expense.kickerNew": "New entry",
      "expense.kickerEdit": "Edit entry",
      "expense.titleNew": "Add an expense",
      "expense.titleEdit": "Edit this expense",
      "expense.amount": "Amount",
      "expense.date": "Date",
      "expense.category": "Category",
      "expense.description": "Description",
      "expense.descriptionPlaceholder": "e.g. Groceries at the market",
      "expense.cancel": "Cancel",
      "expense.add": "Add expense",
      "expense.save": "Save changes",
      "expense.closeAria": "Close expense editor",
      "expense.errorAmount": "Enter an amount greater than 0.",
      "expense.errorDate": "Choose a valid date.",
      "expense.errorCategory": "Choose a category for this expense.",
      "expense.errorDescription": "Add a short description so you know what this was.",
      "expense.added": "Expense added.",
      "expense.updated": "Expense updated.",
      "expense.editAria": "Edit {name}",
      "expense.deleteAria": "Delete {name}",
      "expense.editTitle": "Edit entry",
      "expense.deleteTitle": "Delete entry",
      "expense.uncategorized": "Uncategorised",
      "expense.untitled": "Untitled expense",
      "expense.summaryGroup": "Expense summary",
      "expense.cardTotal": "Total Expenses",
      "expense.cardThisMonth": "This Month",
      "expense.cardAverage": "Average Expense",
      "expense.cardLargest": "Largest Expense",
      "expense.cardTotalSub": "All recorded expenses",
      "expense.cardThisMonthSub": "Expenses this month",
      "expense.cardAverageSub": "Average per transaction",
      "expense.cardLargestSub": "Highest individual expense",
      "expense.chartGroup": "Expense charts",
      "expense.chartKicker": "Expenses",
      "expense.byMonth": "Monthly Spending",
      "expense.byMonthDesc": "Monthly spending across the selected range.",
      "expense.rangeTotal": "Range total",
      "expense.daily": "Daily Spending",
      "expense.dailyDesc": "Daily totals throughout the month.",
      "expense.dailyDescFor": "Daily totals for {month}.",
      "expense.dailyTotal": "Month total",
      "expense.emptyChart": "No expenses in this range",
      "expense.emptyChartCopy": "Clear or widen the filters to see expense charts.",
      "expense.byMonthAria": "Monthly spending. {summary}.",
      "expense.dailyAria": "Daily spending in {month}. {summary}.",
      "expenseDelete.kicker": "Remove entry",
      "expenseDelete.title": "Delete this expense?",
      "expenseDelete.copy": "This entry will leave the ledger. You can undo the deletion from the notification.",
      "expenseDelete.keep": "Keep it",
      "expenseDelete.confirm": "Delete expense",
      "expenseDelete.closeAria": "Close delete dialog",
      "expenseDelete.deleted": "Expense deleted.",
      "expenseDelete.restored": "Expense restored.",
      "expenseDelete.alreadyRestored": "That expense is already in the ledger.",
      "expenseDelete.deleteFailed": "Couldn’t delete that expense. Nothing was removed.",
      "expenseDelete.restoreFailed": "Couldn’t restore that expense. Please try again.",
      "expenseDelete.undo": "Undo",
      "category.kicker": "Categories",
      "category.title": "Manage Categories",
      "category.default.food": "Food & Dining",
      "category.default.transport": "Transport",
      "category.default.shopping": "Shopping",
      "category.default.bills": "Bills & Utilities",
      "category.default.home": "Home",
      "category.default.health": "Health",
      "category.default.leisure": "Leisure",
      "category.default.other": "Other",
      "category.default.salary": "Salary",
      "category.default.freelance": "Freelance",
      "category.default.business": "Business",
      "category.default.investments": "Investments",
      "category.default.gifts": "Gifts",
      "category.default.other-income": "Other income",
      "category.subtitle": "Organize your expense categories.",
      "category.incomeSubtitle": "Organize your income categories.",
      "category.expensePanelTitle": "Expense categories",
      "category.incomePanelTitle": "Income categories",
      "category.manage": "Manage categories",
      "category.closeAria": "Close category manager",
      "category.searchPlaceholder": "Search categories",
      "category.searchAria": "Search categories",
      "category.add": "Add category",
      "category.sortName": "Name A–Z",
      "category.sortSpendDesc": "Highest amount",
      "category.sortSpendAsc": "Lowest amount",
      "category.sortCountDesc": "Most transactions",
      "category.sortAria": "Sort categories",
      "category.count": "{count}",
      "category.countSearch": "{found} of {total} categories",
      "category.archivedCount": "{count} archived",
      "category.archived": "Archived",
      "category.archivedOption": "{name} (archived)",
      "category.meta": "{count} · {total} spent",
      "category.metaIncome": "{count} · {total} received",
      "category.noneTitle": "No categories found",
      "category.noneText": "Try a different search.",
      "category.clearSearch": "Clear search",
      "category.editAria": "Edit {name}",
      "category.archiveAria": "Archive {name}",
      "category.restoreAria": "Restore {name}",
      "category.deleteAria": "Delete {name}",
      "category.keepActive": "Keep at least one active category.",
      "category.keepOne": "Keep at least one category.",
      "category.archivedToast": "“{name}” archived.",
      "category.restoredToast": "“{name}” restored.",
      "category.updatedToast": "Category updated.",
      "category.addedToast": "“{name}” added.",
      "category.saveFailed": "Couldn’t save category changes. Please try again.",
      "category.footer": "Editing updates every associated entry. Deleting always asks where those entries should go.",
      "category.editTitle": "Edit category",
      "category.addTitle": "Add category",
      "category.kickerEdit": "Edit category",
      "category.kickerNew": "New category",
      "category.editorSubtitleEdit": "Update this category’s name, icon, or color.",
      "category.editorSubtitleNew": "Give this category a name, icon, and color.",
      "category.editorCloseAria": "Close category editor",
      "category.nameLabel": "Category name",
      "category.namePlaceholder": "e.g. Travel",
      "category.iconLabel": "Icon",
      "category.colorLabel": "Color",
      "category.optional": "optional",
      "category.customColor": "Custom color",
      "category.cancel": "Cancel",
      "category.save": "Save category",
      "category.previewFallback": "Your category",
      "category.previewMeta": "{icon} icon · live preview",
      "category.errorName": "Enter a category name.",
      "category.errorLength": "Keep the name under 28 characters.",
      "category.errorDuplicate": "A category with that name already exists.",
      "category.colorAria": "Use color {color}",
      "category.colorTitle": "Use {color}",
      "category.customColorAria": "Choose a custom category color",
      "icon.home": "Home",
      "icon.food": "Food",
      "icon.transport": "Transport",
      "icon.shopping": "Shopping",
      "icon.bills": "Bills",
      "icon.health": "Health",
      "icon.leisure": "Leisure",
      "icon.travel": "Travel",
      "icon.education": "Education",
      "icon.gift": "Gift",
      "icon.work": "Work",
      "icon.chart": "Chart",
      "icon.tag": "General",
      "transfer.kicker": "Delete category",
      "transfer.titleDelete": "Delete category",
      "transfer.titleEmpty": "Delete this category?",
      "transfer.copyWithExpenses": "You’re deleting “{name}”. Its entries will be moved to the category you choose.",
      "transfer.copyEmpty": "Are you sure you want to delete “{name}”? This category has no associated entries.",
      "transfer.meta": "{count} · {total}",
      "transfer.label": "Transfer expenses to",
      "transfer.placeholder": "Choose an active category",
      "transfer.hint": "All entries will be reassigned. Their dates, amounts, and descriptions stay unchanged.",
      "transfer.cancel": "Cancel",
      "transfer.confirm": "Transfer & delete",
      "transfer.delete": "Delete category",
      "transfer.closeAria": "Close delete dialog",
      "transfer.chooseError": "Choose an active category to transfer the expenses to.",
      "transfer.movedToast": "Transferred {count} to {name} and deleted “{category}”.",
      "transfer.deletedToast": "“{name}” deleted.",
      "transfer.saveFailed": "Couldn’t move those expenses. Nothing was deleted.",
      "transfer.finishFailed": "Couldn’t finish the transfer. Nothing was deleted.",
      "appearance.kicker": "Make it yours",
      "appearance.title": "Appearance",
      "appearance.subtitle": "Choose a mood and a palette. Every change previews instantly and stays on this device.",
      "appearance.closeAria": "Close appearance settings",
      "appearance.mood": "Mood",
      "appearance.modeGroup": "Appearance mode",
      "appearance.light": "Light",
      "appearance.night": "Night",
      "appearance.moodLight": "Soft daylight",
      "appearance.moodDark": "Low-light comfort",
      "appearance.colorPreset": "Color preset",
      "appearance.presetGroup": "Color presets",
      "appearance.customColors": "Custom colors",
      "appearance.lightPalette": "Light palette",
      "appearance.nightPalette": "Night palette",
      "appearance.accent": "Accent",
      "appearance.accentHelp": "Highlights & charts",
      "appearance.sidebar": "Sidebar",
      "appearance.sidebarHelp": "Navigation panel",
      "appearance.background": "Background",
      "appearance.backgroundHelp": "Page canvas",
      "appearance.buttons": "Buttons",
      "appearance.buttonsHelp": "Primary actions",
      "appearance.customHint": "Editing any color switches to Custom. Light and Night each keep their own custom palette.",
      "appearance.reset": "Reset to default",
      "appearance.done": "Done",
      "appearance.resetToast": "Appearance reset to Ledger.",
      "appearance.accentAria": "Accent color",
      "appearance.sidebarAria": "Sidebar color",
      "appearance.backgroundAria": "Background color",
      "appearance.buttonAria": "Button color",
      "appearance.presetAria": "{name} preset, {note}",
      "theme.ledger.name": "Ledger",
      "theme.ledger.note": "Warm paper",
      "theme.clay.name": "Clay",
      "theme.clay.note": "Earthy & warm",
      "theme.tide.name": "Tide",
      "theme.tide.note": "Cool & clear",
      "theme.dusk.name": "Dusk",
      "theme.dusk.note": "Muted plum",
      "theme.fern.name": "Fern",
      "theme.fern.note": "Botanical",
      "theme.custom.name": "Custom",
      "theme.custom.note": "Your colors",
      "unit.entry.one": "entry",
      "unit.entry.many": "entries",
      "unit.entry.bn": "এন্ট্রি",
      "unit.expense.one": "expense",
      "unit.expense.many": "expenses",
      "unit.expense.bn": "খরচ",
      "unit.category.one": "category",
      "unit.category.many": "categories",
      "unit.category.bn": "ক্যাটাগরি",
      "unit.income.one": "income entry",
      "unit.income.many": "income entries",
      "unit.income.bn": "আয়",
      "unit.transaction.one": "transaction",
      "unit.transaction.many": "transactions",
      "unit.transaction.bn": "লেনদেন",
      "recent.kicker": "Latest activity",
      "recent.title": "Recent transactions",
      "recent.desc": "The latest five entries from both income and expenses.",
      "recent.caption": "Your five most recent transactions",
      "recent.type": "Type",
      "recent.incomeType": "Income",
      "recent.expenseType": "Expense",
      "recent.emptyTitle": "No transactions yet",
      "recent.emptyCopy": "Add income or an expense and it will appear here.",
      "summary.netThisMonth": "Net this month",
      "summary.income": "Income this month",
      "summary.expenses": "Expenses this month",
      "summary.savingsRate": "Savings rate",
      "summary.notApplicable": "N/A",
      "cards.hideAria": "Hide {name}",
      "cards.hideTitle": "Hide card",
      "cards.showAria": "Show {name}",
      "cards.showTitle": "Show card",
      "cards.hiddenLabel": "Hidden cards",
      "cards.groupAria": "Hidden summary cards",
      "cards.chartGroupAria": "Hidden chart cards",
      "summary.totalIncome": "Total income",
      "summary.totalExpenses": "Total expenses",
      "summary.netSavings": "Net savings",
      "summary.thisMonth": "This month",
      "summary.incomeMinusExpenses": "Income − expenses",
      "summary.ofMonthlyIncome": "Of monthly income",
      "summary.allTime": "All time",
      "summary.cashInHand": "Cash in hand",
      "summary.cashFormula": "Income − expenses, all time",
      "summary.showAmountAria": "Show {name} amount",
      "summary.hideAmountAria": "Hide {name} amount",
      "summary.savingsOf": "{percent}% saved",
      "summary.noIncomeMonth": "No income recorded this month",
      "summary.incomeAllTime": "All-time {amount} · {count}",
      "summary.expenseAllTime": "All-time {amount} · {count}",
      "summary.allTimeNet": "All-time net {amount}",
      "summary.addIncome": "Add income to measure savings",
      "summary.composition": "Income {income} · Expenses {expenses}",
      "summary.saved": "saved",
      "summary.noIncomeYet": "No income recorded yet",
      "summary.noExpensesYet": "No expenses recorded yet",
      "summary.overspent": "over income",
      "chart.cashFlowTitle": "Monthly Income vs Expenses",
      "chart.cashFlowDesc": "Compare your income and spending over the last six months.",
      "chart.cashFlowNote": "Monthly financial activity in BDT.",
      "chart.expenseBreakdown": "Expense Breakdown",
      "chart.breakdownDesc": "Understand where your money goes.",
      "chart.breakdownNote": "Expense distribution by category.",
      "chart.incomeBreakdown": "Income Breakdown",
      "chart.incomeBreakdownDesc": "See where your income comes from.",
      "chart.incomeBreakdownNote": "Income distribution by source.",
      "chart.sixMonthNet": "Six-month net",
      "chart.income": "Income",
      "chart.expenses": "Expenses",
      "chart.net": "net",
      "chart.categoryType": "Category chart type",
      "chart.ariaCashflow": "Income and expenses by month. {summary}.",
      "chart.ariaEmptyFlow": "No income or expenses recorded in the last six months.",
      "chart.noFlow": "No cash flow yet",
      "chart.flowAppears": "Add income or an expense to see the months fill in.",
      "chart.noIncome": "No income recorded yet",
      "chart.incomeAppears": "Your income sources will appear here.",
      "nav.income": "Income",
      "income.kicker": "Money in",
      "income.title": "Income",
      "income.add": "Add income",
      "income.added": "Income added.",
      "income.updated": "Income updated.",
      "income.kickerNew": "New income",
      "income.kickerEdit": "Edit income",
      "income.titleNew": "Add income",
      "income.titleEdit": "Edit this income",
      "income.amount": "Amount",
      "income.date": "Date",
      "income.source": "Category",
      "income.description": "Description",
      "income.descriptionPlaceholder": "e.g. Monthly salary",
      "income.cancel": "Cancel",
      "income.save": "Save changes",
      "income.submitAdd": "Add income",
      "income.closeAria": "Close income editor",
      "income.errorAmount": "Enter an amount greater than 0.",
      "income.errorDate": "Choose a valid date.",
      "income.errorSource": "Choose an income category.",
      "income.errorDescription": "Add a short description so you know what this was.",
      "income.untitled": "Untitled income",
      "income.editAria": "Edit {name}",
      "income.deleteAria": "Delete {name}",
      "income.editTitle": "Edit entry",
      "income.deleteTitle": "Delete entry",
      "income.deleteKicker": "Remove income",
      "income.deleteTitleModal": "Delete this income?",
      "income.deleteCopy": "This income will leave the ledger. You can undo the deletion from the notification.",
      "income.keep": "Keep it",
      "income.deleteConfirm": "Delete income",
      "income.deleteCloseAria": "Close delete dialog",
      "income.deleted": "Income deleted.",
      "income.restored": "Income restored.",
      "income.alreadyRestored": "That income is already in the ledger.",
      "income.deleteFailed": "Couldn’t delete that income. Nothing was removed.",
      "income.restoreFailed": "Couldn’t restore that income. Please try again.",
      "income.undo": "Undo",
      "income.filterGroup": "Filter income",
      "income.allSources": "All categories",
      "income.resultCountFiltered": "{filtered} of {total} income entries",
      "income.filterSummary": "{count} · {total}",
      "income.filterSummaryFiltered": "{count} shown · {total}",
      "income.emptyTitle": "No income yet",
      "income.emptyCopy": "Add your first income to see the full financial picture.",
      "income.emptyFilteredTitle": "No matching income",
      "income.emptyFilteredCopy": "Try widening the date or amount range, or clear the filters.",
      "income.emptyClear": "Clear filters",
      "income.caption": "Your income entries, filtered by the controls above",
      "income.summaryGroup": "Income summary",
      "income.cardTotal": "Total Income",
      "income.cardThisMonth": "This Month",
      "income.cardAverage": "Average Income",
      "income.cardLargest": "Largest Income",
      "income.cardTotalSub": "All recorded income",
      "income.cardThisMonthSub": "Income received this month",
      "income.cardAverageSub": "Average per income transaction",
      "income.cardLargestSub": "Highest individual income",
      "income.chartGroup": "Income charts",
      "income.chartKicker": "Income",
      "income.byMonth": "Income by Month",
      "income.byMonthDesc": "Monthly income across the selected range.",
      "income.rangeTotal": "Range total",
      "income.trend": "Income Trend",
      "income.trendDesc": "See whether income is rising or falling over time.",
      "income.emptyChart": "No income in this range",
      "income.emptyChartCopy": "Clear or widen the filters to see income charts.",
      "income.byMonthAria": "Income by month. {summary}.",
      "income.trendAria": "Monthly income trend. {summary}.",
      "incomeSource.salary": "Salary",
      "incomeSource.freelance": "Freelance",
      "incomeSource.business": "Business",
      "incomeSource.investments": "Investments",
      "incomeSource.gifts": "Gifts",
      "incomeSource.other-income": "Other income",
      "nav.backup": "Backup",
      "backup.kicker": "Your data",
      "backup.title": "Backup & restore",
      "backup.subtitle": "Download one file and open it on another computer. Your ledger stays yours.",
      "backup.exportTitle": "Save a backup",
      "backup.exportCopy": "Categories, income, expenses, and appearance settings in one JSON file.",
      "backup.exportButton": "Download JSON",
      "backup.exportNote": "Keep the file somewhere private.",
      "backup.importTitle": "Restore a backup",
      "backup.importCopy": "Choose a Hisab Khata JSON backup. This replaces the ledger on this computer.",
      "backup.chooseFile": "Choose backup file",
      "backup.fileHint": "JSON backup files only.",
      "backup.noFile": "No backup selected.",
      "backup.reading": "Reading backup…",
      "backup.selected": "{name} selected.",
      "backup.summary": "Backup from {date} · {categories} · {expenses} · {incomes}",
      "backup.replaceButton": "Replace this ledger",
      "backup.replaceNote": "This replaces all current data on this computer.",
      "backup.privacy": "Backups contain your financial data. Keep the file private.",
      "backup.closeAria": "Close backup dialog",
      "backup.errorInvalid": "That file isn’t a valid Hisab Khata backup.",
      "backup.errorVersion": "This backup version isn’t supported.",
      "backup.errorNewer": "This backup was made by a newer version of Hisab Khata.",
      "backup.errorRead": "Couldn’t read that file. Please try again.",
      "backup.errorLarge": "That file is too large to be a Hisab Khata backup.",
      "backup.errorCategories": "The backup doesn’t contain any valid categories.",
      "backup.exported": "Backup downloaded.",
      "backup.restored": "Backup restored.",
      "backup.restoreFailed": "Couldn’t restore the backup. Nothing was changed.",
    },
    bn: {
      "doc.title": "হিসাব খাতা — ব্যক্তিগত আয়-ব্যয়ের হিসাব",
      "nav.workspace": "ওয়ার্কস্পেস",
      "nav.overview": "সারসংক্ষেপ",
      "nav.expenses": "খরচ",
      "nav.appearance": "অ্যাপিয়ারেন্স",
      "sidebar.tagline": "ব্যক্তিগত খাতা",
      "brand.name": "হিসাব খাতা",
      "brand.stamp": "হিসাব খাতা",
      "language.label": "ভাষা",
      "language.group": "ভাষা",
      "page.overview": "সারসংক্ষেপ",
      "page.expenses": "খরচ",
      "page.income": "আয়",
      "action.newExpense": "নতুন খরচ",
      "aria.openNav": "নেভিগেশন খুলুন",
      "aria.closeNav": "নেভিগেশন বন্ধ করুন",
      "aria.mainNav": "প্রধান নেভিগেশন",
      "aria.home": "হিসাব খাতা হোম",
      "aria.sidebarScrim": "নেভিগেশন বন্ধ করুন",
      "summary.group": "আর্থিক পর্যালোচনা",
      "chart.group": "আয় ও খরচের চার্ট",
      "chart.categoryLegend": "ক্যাটাগরি বিশ্লেষণ",
      "sample.badge": "নমুনা",
      "sample.text": "হিসাব খাতা কীভাবে কাজ করে দেখানোর জন্য এই নমুনা এন্ট্রিগুলো দেওয়া আছে।",
      "sample.clear": "নমুনা মুছুন",
      "sample.clearedKeep": "নমুনা এন্ট্রি মুছে ফেলা হয়েছে। আপনার নিজের এন্ট্রিগুলো এখনো আছে।",
      "sample.clearedReady": "নমুনা এন্ট্রি মুছে ফেলা হয়েছে। খাতা প্রস্তুত।",
      "summary.allTime": "সর্বকালের খরচ",
      "summary.averageCategory": "গড় / ক্যাটাগরি",
      "summary.largestCategory": "সবচেয়ে বেশি খরচের ক্যাটাগরি",
      "summary.spentIn": "{month} মাসে খরচ",
      "summary.noEntriesMonth": "এই মাসে এখনো কোনো খরচ নেই",
      "summary.entriesMonth": "এই মাসে {count}",
      "summary.firstMonth": "হিসাবের প্রথম মাস",
      "summary.quietMonth": "এখনো শান্ত একটি মাস",
      "summary.deltaMore": "{month} থেকে বেশি",
      "summary.deltaLess": "{month} থেকে কম",
      "summary.allSince": "{monthYear} থেকে {count}",
      "summary.startLedger": "প্রথম খরচ যোগ করে হিসাব খাতা শুরু করুন",
      "summary.averageAcross": "ব্যবহৃত {count}র গড়",
      "summary.noCategories": "কোনো ক্যাটাগরি ব্যবহৃত হচ্ছে না",
      "summary.nothingYet": "এখনো কিছু নেই",
      "summary.addToSee": "এখানে দেখতে একটি খরচ যোগ করুন",
      "summary.percentSpending": "সব খরচের {percent}%",
      "chart.lastSixMonths": "গত ছয় মাস",
      "chart.spendingByMonth": "মাস অনুযায়ী খরচ",
      "chart.sixMonthTotal": "ছয় মাসের মোট",
      "chart.allTime": "সর্বকাল",
      "chart.byCategory": "ক্যাটাগরি",
      "chart.active": "সক্রিয়",
      "chart.noSpending": "এখনো কোনো খরচ নেই",
      "chart.monthlyAppears": "মাসভিত্তিক খরচ এখানে দেখা যাবে।",
      "chart.categoriesAppear": "ক্যাটাগরিগুলো এখানে দেখা যাবে।",
      "chart.ariaEmpty": "গত ছয় মাসে কোনো খরচ নেই।",
      "chart.ariaMonthly": "মাস অনুযায়ী খরচ। {summary}।",
      "chart.ariaCategory": "ক্যাটাগরি অনুযায়ী খরচ। {summary}।",
      "chart.ariaIncomeCategory": "ক্যাটাগরি অনুযায়ী আয়। {summary}।",
      "chart.legendMeta": "{count} · গড় {avg}",
      "chart.donutAllTime": "সর্বকাল",
      "ledger.kicker": "বিস্তারিত",
      "ledger.title": "খরচ",
      "ledger.resultCountAll": "{count}",
      "ledger.resultCountFiltered": "{total}টির মধ্যে {filtered}টি এন্ট্রি",
      "ledger.filterSummaryAll": "{count} · {total}",
      "ledger.filterSummaryFiltered": "{count} দেখানো হচ্ছে · {total}",
      "ledger.emptyTitleBlank": "খালি পাতা",
      "ledger.emptyCopyBlank": "প্রথম খরচ যোগ করে হিসাব খাতা শুরু করুন।",
      "ledger.emptyTitleNoMatches": "কিছু মেলেনি",
      "ledger.emptyCopyNoMatches": "তারিখ বা পরিমাণের সীমা বাড়িয়ে দেখুন, অথবা ফিল্টার মুছে সব দেখুন।",
      "ledger.emptyAdd": "খরচ যোগ করুন",
      "ledger.emptyClear": "ফিল্টার মুছুন",
      "ledger.caption": "উপরের ফিল্টার অনুযায়ী আপনার খরচ",
      "page.footer": "হিসাব খাতার সবকিছু এই ব্রাউজারে থাকে। কোনো অ্যাকাউন্ট বা ক্লাউড নেই। অন্য কম্পিউটারে নিতে ব্যাকআপ ও পুনরুদ্ধার ব্যবহার করুন।",
      "filters.category": "ক্যাটাগরি",
      "filters.dateRange": "তারিখের সীমা",
      "filters.amountRange": "পরিমাণের সীমা",
      "filters.group": "খরচ ফিল্টার করুন",
      "filters.clear": "মুছুন",
      "filters.preset": "তারিখের প্রিসেট",
      "filters.presetThisMonth": "এই মাস",
      "filters.presetLastMonth": "গত মাস",
      "filters.presetLast3": "গত ৩ মাস",
      "filters.presetThisYear": "এই বছর",
      "filters.presetAll": "সব সময়",
      "filters.presetCustom": "কাস্টম সীমা",
      "filters.searchPlaceholder": "লেনদেন খুঁজুন",
      "filters.searchExpenses": "খরচ খুঁজুন",
      "filters.searchIncome": "আয় খুঁজুন",
      "sort.dateDesc": "নতুন আগে",
      "sort.dateAsc": "পুরোনো আগে",
      "sort.amountDesc": "সর্বোচ্চ পরিমাণ",
      "sort.amountAsc": "সর্বনিম্ন পরিমাণ",
      "pagination.previous": "আগের",
      "pagination.next": "পরের",
      "pagination.page": "পৃষ্ঠা {page} / {pages}",
      "csv.export": "CSV এক্সপোর্ট",
      "csv.exported": "CSV এক্সপোর্ট হয়েছে।",
      "csv.empty": "এক্সপোর্ট করার মতো কোনো এন্ট্রি নেই।",
      "csv.date": "তারিখ",
      "csv.description": "বিবরণ",
      "csv.category": "ক্যাটাগরি",
      "csv.amount": "পরিমাণ",
      "expense.duplicate": "খরচ ডুপ্লিকেট",
      "expense.duplicateAria": "{name} ডুপ্লিকেট করুন",
      "expense.duplicated": "খরচ ডুপ্লিকেট হয়েছে।",
      "income.duplicate": "আয় ডুপ্লিকেট",
      "income.duplicateAria": "{name} ডুপ্লিকেট করুন",
      "income.duplicated": "আয় ডুপ্লিকেট হয়েছে।",
      "filters.allCategories": "সব ক্যাটাগরি",
      "filters.min": "সর্বনিম্ন",
      "filters.max": "সর্বোচ্চ",
      "filters.fromDate": "শুরুর তারিখ",
      "filters.toDate": "শেষের তারিখ",
      "filters.minAmount": "সর্বনিম্ন পরিমাণ",
      "filters.maxAmount": "সর্বোচ্চ পরিমাণ",
      "table.date": "তারিখ",
      "table.description": "বিবরণ",
      "table.category": "ক্যাটাগরি",
      "table.amount": "পরিমাণ",
      "table.source": "ক্যাটাগরি",
      "table.actions": "কার্যক্রম",
      "table.sort": "সাজান",
      "expense.kickerNew": "নতুন এন্ট্রি",
      "expense.kickerEdit": "এন্ট্রি এডিট",
      "expense.titleNew": "খরচ যোগ করুন",
      "expense.titleEdit": "এই খরচটি এডিট করুন",
      "expense.amount": "পরিমাণ",
      "expense.date": "তারিখ",
      "expense.category": "ক্যাটাগরি",
      "expense.description": "বিবরণ",
      "expense.descriptionPlaceholder": "যেমন: বাজারের কেনাকাটা",
      "expense.cancel": "বাতিল",
      "expense.add": "খরচ যোগ করুন",
      "expense.save": "পরিবর্তন সংরক্ষণ করুন",
      "expense.closeAria": "খরচ এডিটর বন্ধ করুন",
      "expense.errorAmount": "০-এর চেয়ে বেশি পরিমাণ লিখুন।",
      "expense.errorDate": "সঠিক তারিখ বাছুন।",
      "expense.errorCategory": "এই খরচের জন্য ক্যাটাগরি বাছুন।",
      "expense.errorDescription": "কী খরচ ছিল বুঝতে একটি ছোট বিবরণ দিন।",
      "expense.added": "খরচ যোগ হয়েছে।",
      "expense.updated": "খরচ আপডেট হয়েছে।",
      "expense.editAria": "{name} এডিট করুন",
      "expense.deleteAria": "{name} মুছুন",
      "expense.editTitle": "এন্ট্রি এডিট",
      "expense.deleteTitle": "এন্ট্রি মুছুন",
      "expense.uncategorized": "নামহীন ক্যাটাগরি",
      "expense.untitled": "শিরোনামহীন খরচ",
      "expense.summaryGroup": "খরচের সারসংক্ষেপ",
      "expense.cardTotal": "মোট খরচ",
      "expense.cardThisMonth": "এই মাস",
      "expense.cardAverage": "গড় খরচ",
      "expense.cardLargest": "সর্বোচ্চ খরচ",
      "expense.cardTotalSub": "সব খরচ",
      "expense.cardThisMonthSub": "এই মাসের খরচ",
      "expense.cardAverageSub": "প্রতি লেনদেনের গড়",
      "expense.cardLargestSub": "সর্বোচ্চ একক খরচ",
      "expense.chartGroup": "খরচের চার্ট",
      "expense.chartKicker": "খরচ",
      "expense.byMonth": "মাসিক খরচ",
      "expense.byMonthDesc": "নির্বাচিত সময়ের মাসিক খরচ।",
      "expense.rangeTotal": "সময়ের মোট",
      "expense.daily": "দৈনিক খরচ",
      "expense.dailyDesc": "মাসে দৈনিক খরচের ধরন।",
      "expense.dailyDescFor": "{month}-এ দৈনিক খরচ।",
      "expense.dailyTotal": "মাসের মোট",
      "expense.emptyChart": "এই সময়ে কোনো খরচ নেই",
      "expense.emptyChartCopy": "খরচের চার্ট দেখতে ফিল্টার মুছুন বা বাড়িয়ে দেখুন।",
      "expense.byMonthAria": "মাসিক খরচ। {summary}।",
      "expense.dailyAria": "{month}-এ দৈনিক খরচ। {summary}।",
      "expenseDelete.kicker": "এন্ট্রি মুছুন",
      "expenseDelete.title": "এই খরচটি মুছবেন?",
      "expenseDelete.copy": "এই এন্ট্রিটি খাতা থেকে মুছে যাবে। নোটিফিকেশন থেকে এটি ফিরিয়ে আনতে পারবেন।",
      "expenseDelete.keep": "রেখে দিন",
      "expenseDelete.confirm": "খরচ মুছুন",
      "expenseDelete.closeAria": "মুছে ফেলার ডায়ালগ বন্ধ করুন",
      "expenseDelete.deleted": "খরচ মুছে ফেলা হয়েছে।",
      "expenseDelete.restored": "খরচ ফিরিয়ে আনা হয়েছে।",
      "expenseDelete.alreadyRestored": "এই খরচটি ইতিমধ্যে খাতায় আছে।",
      "expenseDelete.deleteFailed": "খরচটি মোছা যায়নি। কিছুই মুছে ফেলা হয়নি।",
      "expenseDelete.restoreFailed": "খরচটি ফিরিয়ে আনা যায়নি। আবার চেষ্টা করুন।",
      "expenseDelete.undo": "ফিরিয়ে আনুন",
      "category.kicker": "ক্যাটাগরি",
      "category.title": "ক্যাটাগরি পরিচালনা",
      "category.default.food": "খাবার ও রেস্টুরেন্ট",
      "category.default.transport": "যাতায়াত",
      "category.default.shopping": "কেনাকাটা",
      "category.default.bills": "বিল ও ইউটিলিটি",
      "category.default.home": "বাসস্থান",
      "category.default.health": "স্বাস্থ্য",
      "category.default.leisure": "বিনোদন",
      "category.default.other": "অন্যান্য",
      "category.default.salary": "বেতন",
      "category.default.freelance": "ফ্রিল্যান্স",
      "category.default.business": "ব্যবসা",
      "category.default.investments": "বিনিয়োগ",
      "category.default.gifts": "উপহার",
      "category.default.other-income": "অন্যান্য আয়",
      "category.subtitle": "আপনার খরচের ক্যাটাগরিগুলো গুছিয়ে রাখুন।",
      "category.incomeSubtitle": "আপনার আয়ের ক্যাটাগরিগুলো গুছিয়ে রাখুন।",
      "category.expensePanelTitle": "খরচের ক্যাটাগরি",
      "category.incomePanelTitle": "আয়ের ক্যাটাগরি",
      "category.manage": "ক্যাটাগরি পরিচালনা",
      "category.closeAria": "ক্যাটাগরি ম্যানেজার বন্ধ করুন",
      "category.searchPlaceholder": "ক্যাটাগরি খুঁজুন",
      "category.searchAria": "ক্যাটাগরি খুঁজুন",
      "category.add": "ক্যাটাগরি যোগ করুন",
      "category.sortName": "নাম (অ–হ)",
      "category.sortSpendDesc": "সবচেয়ে বেশি পরিমাণ",
      "category.sortSpendAsc": "সবচেয়ে কম পরিমাণ",
      "category.sortCountDesc": "সবচেয়ে বেশি লেনদেন",
      "category.sortAria": "ক্যাটাগরি সাজান",
      "category.count": "{count}",
      "category.countSearch": "{total}টির মধ্যে {found}টি ক্যাটাগরি",
      "category.archivedCount": "{count}টি আর্কাইভ করা",
      "category.archived": "আর্কাইভ করা",
      "category.archivedOption": "{name} (আর্কাইভ করা)",
      "category.meta": "{count} · {total} খরচ হয়েছে",
      "category.metaIncome": "{count} · {total} আয় হয়েছে",
      "category.noneTitle": "কোনো ক্যাটাগরি পাওয়া যায়নি",
      "category.noneText": "অন্য কিছু দিয়ে খুঁজুন।",
      "category.clearSearch": "সার্চ মুছুন",
      "category.editAria": "{name} এডিট করুন",
      "category.archiveAria": "{name} আর্কাইভ করুন",
      "category.restoreAria": "{name} ফিরিয়ে আনুন",
      "category.deleteAria": "{name} মুছুন",
      "category.keepActive": "অন্তত একটি সক্রিয় ক্যাটাগরি রাখুন।",
      "category.keepOne": "অন্তত একটি ক্যাটাগরি রাখুন।",
      "category.archivedToast": "“{name}” আর্কাইভ করা হয়েছে।",
      "category.restoredToast": "“{name}” ফিরিয়ে আনা হয়েছে।",
      "category.updatedToast": "ক্যাটাগরি আপডেট হয়েছে।",
      "category.addedToast": "“{name}” যোগ করা হয়েছে।",
      "category.saveFailed": "ক্যাটাগরির পরিবর্তন সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।",
      "category.footer": "এডিট করলে সংশ্লিষ্ট সব এন্ট্রি আপডেট হয়। মুছলে সবসময় জিজ্ঞেস করা হয় এন্ট্রিগুলো কোথায় যাবে।",
      "category.editTitle": "ক্যাটাগরি এডিট করুন",
      "category.addTitle": "ক্যাটাগরি যোগ করুন",
      "category.kickerEdit": "ক্যাটাগরি এডিট",
      "category.kickerNew": "নতুন ক্যাটাগরি",
      "category.editorSubtitleEdit": "এই ক্যাটাগরির নাম, আইকন বা রং আপডেট করুন।",
      "category.editorSubtitleNew": "এই ক্যাটাগরির নাম, আইকন ও রং দিন।",
      "category.editorCloseAria": "ক্যাটাগরি এডিটর বন্ধ করুন",
      "category.nameLabel": "ক্যাটাগরির নাম",
      "category.namePlaceholder": "যেমন: ভ্রমণ",
      "category.iconLabel": "আইকন",
      "category.colorLabel": "রং",
      "category.optional": "ঐচ্ছিক",
      "category.customColor": "কাস্টম রং",
      "category.cancel": "বাতিল",
      "category.save": "ক্যাটাগরি সংরক্ষণ করুন",
      "category.previewFallback": "আপনার ক্যাটাগরি",
      "category.previewMeta": "{icon} আইকন · লাইভ প্রিভিউ",
      "category.errorName": "ক্যাটাগরির নাম লিখুন।",
      "category.errorLength": "নাম ২৮ অক্ষরের মধ্যে রাখুন।",
      "category.errorDuplicate": "এই নামে একটি ক্যাটাগরি আগেই আছে।",
      "category.colorAria": "{color} রং ব্যবহার করুন",
      "category.colorTitle": "{color} ব্যবহার করুন",
      "category.customColorAria": "কাস্টম ক্যাটাগরির রং বাছুন",
      "icon.home": "বাসস্থান",
      "icon.food": "খাবার",
      "icon.transport": "যাতায়াত",
      "icon.shopping": "কেনাকাটা",
      "icon.bills": "বিল",
      "icon.health": "স্বাস্থ্য",
      "icon.leisure": "বিনোদন",
      "icon.travel": "ভ্রমণ",
      "icon.education": "শিক্ষা",
      "icon.gift": "উপহার",
      "icon.work": "কাজ",
      "icon.chart": "চার্ট",
      "icon.tag": "সাধারণ",
      "transfer.kicker": "ক্যাটাগরি মুছুন",
      "transfer.titleDelete": "ক্যাটাগরি মুছুন",
      "transfer.titleEmpty": "এই ক্যাটাগরিটি মুছবেন?",
      "transfer.copyWithExpenses": "আপনি “{name}” মুছছেন। এর সব এন্ট্রি আপনার বেছে নেওয়া ক্যাটাগরিতে সরিয়ে নেওয়া হবে।",
      "transfer.copyEmpty": "আপনি কি “{name}” মুছতে চান? এই ক্যাটাগরির সঙ্গে কোনো এন্ট্রি নেই।",
      "transfer.meta": "{count} · {total}",
      "transfer.label": "খরচগুলো সরিয়ে নিন",
      "transfer.placeholder": "একটি সক্রিয় ক্যাটাগরি বাছুন",
      "transfer.hint": "সব এন্ট্রি নতুন ক্যাটাগরিতে যাবে। তাদের তারিখ, পরিমাণ ও বিবরণ অপরিবর্তিত থাকবে।",
      "transfer.cancel": "বাতিল",
      "transfer.confirm": "সরিয়ে মুছুন",
      "transfer.delete": "ক্যাটাগরি মুছুন",
      "transfer.closeAria": "মুছে ফেলার ডায়ালগ বন্ধ করুন",
      "transfer.chooseError": "খরচগুলো সরাতে একটি সক্রিয় ক্যাটাগরি বাছুন।",
      "transfer.movedToast": "{name}-এ {count} সরিয়ে “{category}” মুছে ফেলা হয়েছে।",
      "transfer.deletedToast": "“{name}” মুছে ফেলা হয়েছে।",
      "transfer.saveFailed": "খরচগুলো সরানো যায়নি। কিছুই মোছা হয়নি।",
      "transfer.finishFailed": "স্থানান্তর শেষ করা যায়নি। কিছুই মোছা হয়নি।",
      "appearance.kicker": "নিজের মতো সাজান",
      "appearance.title": "অ্যাপিয়ারেন্স",
      "appearance.subtitle": "মুড ও প্যালেট বাছুন। প্রতিটি পরিবর্তন সঙ্গে সঙ্গে দেখা যাবে এবং এই ডিভাইসে থাকবে।",
      "appearance.closeAria": "অ্যাপিয়ারেন্স সেটিংস বন্ধ করুন",
      "appearance.mood": "মুড",
      "appearance.modeGroup": "অ্যাপিয়ারেন্স মুড",
      "appearance.light": "দিন",
      "appearance.night": "রাত",
      "appearance.moodLight": "নরম দিনের আলো",
      "appearance.moodDark": "কম আলোর আরাম",
      "appearance.colorPreset": "রঙের প্রিসেট",
      "appearance.presetGroup": "রঙের প্রিসেট",
      "appearance.customColors": "কাস্টম রং",
      "appearance.lightPalette": "দিনের প্যালেট",
      "appearance.nightPalette": "রাতের প্যালেট",
      "appearance.accent": "অ্যাকসেন্ট",
      "appearance.accentHelp": "হাইলাইট ও চার্ট",
      "appearance.sidebar": "সাইডবার",
      "appearance.sidebarHelp": "নেভিগেশন প্যানেল",
      "appearance.background": "ব্যাকগ্রাউন্ড",
      "appearance.backgroundHelp": "পেজের পটভূমি",
      "appearance.buttons": "বাটন",
      "appearance.buttonsHelp": "প্রধান কাজ",
      "appearance.customHint": "যেকোনো রং বদলালে কাস্টম নির্বাচিত হবে। দিন ও রাতের জন্য আলাদা কাস্টম প্যালেট থাকবে।",
      "appearance.reset": "ডিফল্টে ফিরুন",
      "appearance.done": "শেষ",
      "appearance.resetToast": "অ্যাপিয়ারেন্স লেজার প্রিসেটে ফিরিয়ে আনা হয়েছে।",
      "appearance.accentAria": "অ্যাকসেন্ট রং",
      "appearance.sidebarAria": "সাইডবারের রং",
      "appearance.backgroundAria": "ব্যাকগ্রাউন্ডের রং",
      "appearance.buttonAria": "বাটনের রং",
      "appearance.presetAria": "{name} প্রিসেট, {note}",
      "theme.ledger.name": "লেজার",
      "theme.ledger.note": "উষ্ণ কাগজ",
      "theme.clay.name": "ক্লে",
      "theme.clay.note": "মাটির মতো উষ্ণ",
      "theme.tide.name": "টাইড",
      "theme.tide.note": "শান্ত ও পরিষ্কার",
      "theme.dusk.name": "ডাস্ক",
      "theme.dusk.note": "ম্লান বেগুনি",
      "theme.fern.name": "ফার্ন",
      "theme.fern.note": "উদ্ভিদময়",
      "theme.custom.name": "কাস্টম",
      "theme.custom.note": "আপনার রং",
      "unit.entry.one": "entry",
      "unit.entry.many": "entries",
      "unit.entry.bn": "এন্ট্রি",
      "unit.expense.one": "expense",
      "unit.expense.many": "expenses",
      "unit.expense.bn": "খরচ",
      "unit.category.one": "category",
      "unit.category.many": "categories",
      "unit.category.bn": "ক্যাটাগরি",
      "unit.income.one": "income entry",
      "unit.income.many": "income entries",
      "unit.income.bn": "আয়",
      "unit.transaction.one": "transaction",
      "unit.transaction.many": "transactions",
      "unit.transaction.bn": "লেনদেন",
      "recent.kicker": "সাম্প্রতিক কার্যকলাপ",
      "recent.title": "সাম্প্রতিক লেনদেন",
      "recent.desc": "আয় ও খরচ মিলিয়ে সর্বশেষ পাঁচটি এন্ট্রি।",
      "recent.caption": "আপনার সর্বশেষ পাঁচটি লেনদেন",
      "recent.type": "ধরন",
      "recent.incomeType": "আয়",
      "recent.expenseType": "খরচ",
      "recent.emptyTitle": "এখনো কোনো লেনদেন নেই",
      "recent.emptyCopy": "আয় বা খরচ যোগ করলে এখানে দেখা যাবে।",
      "summary.netThisMonth": "এ মাসের নিট",
      "summary.income": "এই মাসের আয়",
      "summary.expenses": "এই মাসের খরচ",
      "summary.savingsRate": "সঞ্চয়ের হার",
      "summary.notApplicable": "N/A",
      "cards.hideAria": "{name} কার্ডটি লুকান",
      "cards.hideTitle": "কার্ড লুকান",
      "cards.showAria": "{name} কার্ডটি দেখান",
      "cards.showTitle": "কার্ড দেখান",
      "cards.hiddenLabel": "লুকানো কার্ড",
      "cards.groupAria": "লুকানো সারসংক্ষেপ কার্ড",
      "cards.chartGroupAria": "লুকানো চার্ট কার্ড",
      "summary.totalIncome": "মোট আয়",
      "summary.totalExpenses": "মোট খরচ",
      "summary.netSavings": "নিট সঞ্চয়",
      "summary.thisMonth": "এই মাসে",
      "summary.incomeMinusExpenses": "আয় − খরচ",
      "summary.ofMonthlyIncome": "মাসিক আয়ের শতাংশ",
      "summary.allTime": "সর্বকাল",
      "summary.cashInHand": "হাতে নগদ",
      "summary.cashFormula": "আয় − খরচ, সর্বকাল",
      "summary.showAmountAria": "{name}-এর পরিমাণ দেখুন",
      "summary.hideAmountAria": "{name}-এর পরিমাণ লুকান",
      "summary.savingsOf": "{percent}% সঞ্চয়",
      "summary.noIncomeMonth": "এই মাসে কোনো আয় নেই",
      "summary.incomeAllTime": "সর্বকাল {amount} · {count}",
      "summary.expenseAllTime": "সর্বকাল {amount} · {count}",
      "summary.allTimeNet": "সর্বকালের নিট {amount}",
      "summary.addIncome": "সঞ্চয় মাপতে আয় যোগ করুন",
      "summary.composition": "আয় {income} · খরচ {expenses}",
      "summary.saved": "সঞ্চয়",
      "summary.noIncomeYet": "এখনো কোনো আয় নেই",
      "summary.noExpensesYet": "এখনো কোনো খরচ নেই",
      "summary.overspent": "আয়ের চেয়ে বেশি খরচ",
      "chart.cashFlowTitle": "মাসিক আয় বনাম খরচ",
      "chart.cashFlowDesc": "গত ছয় মাসে আপনার আয় ও খরচ তুলনা করুন।",
      "chart.cashFlowNote": "বাংলাদেশি টাকায় মাসিক আর্থিক কার্যকলাপ।",
      "chart.expenseBreakdown": "খরচের বিশ্লেষণ",
      "chart.breakdownDesc": "আপনার টাকা কোথায় যাচ্ছে বুঝুন।",
      "chart.breakdownNote": "ক্যাটাগরি অনুযায়ী খরচের বিভাজন।",
      "chart.incomeBreakdown": "আয়ের বিশ্লেষণ",
      "chart.incomeBreakdownDesc": "আপনার আয় কোথা থেকে আসছে দেখুন।",
      "chart.incomeBreakdownNote": "উৎস অনুযায়ী আয়ের বিভাজন।",
      "chart.sixMonthNet": "ছয় মাসের নিট",
      "chart.income": "আয়",
      "chart.expenses": "খরচ",
      "chart.net": "নিট",
      "chart.categoryType": "ক্যাটাগরি চার্টের ধরন",
      "chart.ariaCashflow": "মাস অনুযায়ী আয় ও খরচ। {summary}।",
      "chart.ariaEmptyFlow": "গত ছয় মাসে কোনো আয় বা খরচ নেই।",
      "chart.noFlow": "এখনো আয়-ব্যয় নেই",
      "chart.flowAppears": "মাসগুলোতে হিসাব দেখতে আয় বা খরচ যোগ করুন।",
      "chart.noIncome": "এখনো কোনো আয় নেই",
      "chart.incomeAppears": "আয়ের উৎসগুলো এখানে দেখা যাবে।",
      "nav.income": "আয়",
      "income.kicker": "আয়ের বিবরণ",
      "income.title": "আয়",
      "income.add": "আয় যোগ করুন",
      "income.added": "আয় যোগ হয়েছে।",
      "income.updated": "আয় আপডেট হয়েছে।",
      "income.kickerNew": "নতুন আয়",
      "income.kickerEdit": "আয় এডিট",
      "income.titleNew": "আয় যোগ করুন",
      "income.titleEdit": "এই আয়টি এডিট করুন",
      "income.amount": "পরিমাণ",
      "income.date": "তারিখ",
      "income.source": "ক্যাটাগরি",
      "income.description": "বিবরণ",
      "income.descriptionPlaceholder": "যেমন: মাসিক বেতন",
      "income.cancel": "বাতিল",
      "income.save": "পরিবর্তন সংরক্ষণ করুন",
      "income.submitAdd": "আয় যোগ করুন",
      "income.closeAria": "আয় এডিটর বন্ধ করুন",
      "income.errorAmount": "০-এর চেয়ে বেশি পরিমাণ লিখুন।",
      "income.errorDate": "সঠিক তারিখ বাছুন।",
      "income.errorSource": "আয়ের ক্যাটাগরি বাছুন।",
      "income.errorDescription": "কী আয় ছিল বুঝতে একটি ছোট বিবরণ দিন।",
      "income.untitled": "শিরোনামহীন আয়",
      "income.editAria": "{name} এডিট করুন",
      "income.deleteAria": "{name} মুছুন",
      "income.editTitle": "এন্ট্রি এডিট",
      "income.deleteTitle": "এন্ট্রি মুছুন",
      "income.deleteKicker": "আয় মুছুন",
      "income.deleteTitleModal": "এই আয়টি মুছবেন?",
      "income.deleteCopy": "এই আয়টি খাতা থেকে মুছে যাবে। নোটিফিকেশন থেকে এটি ফিরিয়ে আনতে পারবেন।",
      "income.keep": "রেখে দিন",
      "income.deleteConfirm": "আয় মুছুন",
      "income.deleteCloseAria": "মুছে ফেলার ডায়ালগ বন্ধ করুন",
      "income.deleted": "আয় মুছে ফেলা হয়েছে।",
      "income.restored": "আয় ফিরিয়ে আনা হয়েছে।",
      "income.alreadyRestored": "এই আয়টি ইতিমধ্যে খাতায় আছে।",
      "income.deleteFailed": "আয়টি মোছা যায়নি। কিছুই মুছে ফেলা হয়নি।",
      "income.restoreFailed": "আয়টি ফিরিয়ে আনা যায়নি। আবার চেষ্টা করুন।",
      "income.undo": "ফিরিয়ে আনুন",
      "income.filterGroup": "আয় ফিল্টার করুন",
      "income.allSources": "সব ক্যাটাগরি",
      "income.resultCountFiltered": "{total}টির মধ্যে {filtered}টি আয়ের এন্ট্রি",
      "income.filterSummary": "{count} · {total}",
      "income.filterSummaryFiltered": "{count} দেখানো হচ্ছে · {total}",
      "income.emptyTitle": "এখনো কোনো আয় নেই",
      "income.emptyCopy": "পূর্ণ আর্থিক চিত্র দেখতে প্রথম আয় যোগ করুন।",
      "income.emptyFilteredTitle": "মিলে যাওয়া আয় নেই",
      "income.emptyFilteredCopy": "তারিখ বা পরিমাণের সীমা বাড়িয়ে দেখুন, অথবা ফিল্টার মুছে সব দেখুন।",
      "income.emptyClear": "ফিল্টার মুছুন",
      "income.caption": "উপরের ফিল্টার অনুযায়ী আপনার আয়",
      "income.summaryGroup": "আয়ের সারসংক্ষেপ",
      "income.cardTotal": "মোট আয়",
      "income.cardThisMonth": "এই মাস",
      "income.cardAverage": "গড় আয়",
      "income.cardLargest": "সর্বোচ্চ আয়",
      "income.cardTotalSub": "সব আয়",
      "income.cardThisMonthSub": "এই মাসে প্রাপ্ত আয়",
      "income.cardAverageSub": "প্রতি আয় লেনদেনের গড়",
      "income.cardLargestSub": "সর্বোচ্চ একক আয়",
      "income.chartGroup": "আয়ের চার্ট",
      "income.chartKicker": "আয়",
      "income.byMonth": "মাস অনুযায়ী আয়",
      "income.byMonthDesc": "নির্বাচিত সময়ের মাসিক আয়।",
      "income.rangeTotal": "সময়ের মোট",
      "income.trend": "আয়ের প্রবণতা",
      "income.trendDesc": "সময়ের সঙ্গে আয় বাড়ছে না কমছে দেখুন।",
      "income.emptyChart": "এই সময়ে কোনো আয় নেই",
      "income.emptyChartCopy": "আয়ের চার্ট দেখতে ফিল্টার মুছুন বা বাড়িয়ে দেখুন।",
      "income.byMonthAria": "মাস অনুযায়ী আয়। {summary}।",
      "income.trendAria": "মাসিক আয়ের প্রবণতা। {summary}।",
      "incomeSource.salary": "বেতন",
      "incomeSource.freelance": "ফ্রিল্যান্স",
      "incomeSource.business": "ব্যবসা",
      "incomeSource.investments": "বিনিয়োগ",
      "incomeSource.gifts": "উপহার",
      "incomeSource.other-income": "অন্যান্য আয়",
      "nav.backup": "ব্যাকআপ",
      "backup.kicker": "আপনার তথ্য",
      "backup.title": "ব্যাকআপ ও পুনরুদ্ধার",
      "backup.subtitle": "একটি ফাইল ডাউনলোড করে অন্য কম্পিউটারে খুলুন। আপনার খাতা আপনারই থাকে।",
      "backup.exportTitle": "ব্যাকআপ সংরক্ষণ",
      "backup.exportCopy": "ক্যাটাগরি, আয়, খরচ ও অ্যাপিয়ারেন্স সেটিংস একটি JSON ফাইলে।",
      "backup.exportButton": "JSON ডাউনলোড",
      "backup.exportNote": "ফাইলটি নিরাপদ জায়গায় রাখুন।",
      "backup.importTitle": "ব্যাকআপ ফিরিয়ে আনুন",
      "backup.importCopy": "হিসাব খাতার JSON ব্যাকআপ বাছুন। এটি এই কম্পিউটারের খাতা প্রতিস্থাপন করবে।",
      "backup.chooseFile": "ব্যাকআপ ফাইল বাছুন",
      "backup.fileHint": "শুধু JSON ব্যাকআপ ফাইল।",
      "backup.noFile": "কোনো ব্যাকআপ বাছা হয়নি।",
      "backup.reading": "ব্যাকআপ পড়া হচ্ছে…",
      "backup.selected": "{name} বাছা হয়েছে।",
      "backup.summary": "{date}-এর ব্যাকআপ · {categories} · {expenses} · {incomes}",
      "backup.replaceButton": "এই খাতা প্রতিস্থাপন করুন",
      "backup.replaceNote": "এটি এই কম্পিউটারের সব বর্তমান তথ্য প্রতিস্থাপন করবে।",
      "backup.privacy": "ব্যাকআপে আপনার আর্থিক তথ্য থাকে। ফাইলটি গোপন রাখুন।",
      "backup.closeAria": "ব্যাকআপ ডায়ালগ বন্ধ করুন",
      "backup.errorInvalid": "ফাইলটি বৈধ হিসাব খাতা ব্যাকআপ নয়।",
      "backup.errorVersion": "এই ব্যাকআপ সংস্করণ সমর্থিত নয়।",
      "backup.errorNewer": "এই ব্যাকআপটি হিসাব খাতার নতুন সংস্করণে তৈরি।",
      "backup.errorRead": "ফাইলটি পড়া যায়নি। আবার চেষ্টা করুন।",
      "backup.errorLarge": "ফাইলটি হিসাব খাতার ব্যাকআপের জন্য খুব বড়।",
      "backup.errorCategories": "ব্যাকআপে কোনো বৈধ ক্যাটাগরি নেই।",
      "backup.exported": "ব্যাকআপ ডাউনলোড হয়েছে।",
      "backup.restored": "ব্যাকআপ ফিরিয়ে আনা হয়েছে।",
      "backup.restoreFailed": "ব্যাকআপ ফিরিয়ে আনা যায়নি। কিছুই বদলানো হয়নি।",
    },
  };

  const CURRENCY_SYMBOL = "৳";
  const numberFormatters = {
    en: {
      money: new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
      count: new Intl.NumberFormat("en-US"),
      compact: new Intl.NumberFormat("en-US", {
        notation: "compact",
        maximumFractionDigits: 1,
      }),
    },
    bn: {
      money: new Intl.NumberFormat("bn-BD", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
      count: new Intl.NumberFormat("bn-BD"),
      compact: new Intl.NumberFormat("bn-BD", {
        notation: "compact",
        maximumFractionDigits: 1,
      }),
    },
  };

  const PAGE_SIZE = 10;

  const state = {
    filters: {
      category: "all",
      preset: "all",
      from: "",
      to: "",
      min: "",
      max: "",
    },
    incomeFilters: {
      source: "all",
      preset: "all",
      from: "",
      to: "",
      min: "",
      max: "",
    },
    expenseSearch: "",
    incomeSearch: "",
    expenseSort: "date-desc",
    incomeSort: "date-desc",
    expensePage: 1,
    incomePage: 1,
    editingExpenseId: null,
    editingIncomeId: null,
    pendingExpenseId: null,
    pendingIncomeId: null,
    pendingCategoryId: null,
    editingCategoryId: null,
    categoryEditorMode: null,
    categorySearch: "",
    categorySort: "name",
    categoryEditorDraft: null,
    categoryChartMode: "expense",
    categoryKind: "expense",
    pendingBackup: null,
    activePage: "overview",
  };

  const CARD_GROUPS = [
    { id: "overview", grid: ".summary-grid", cardClass: "stat-card", kind: "summary" },
    { id: "income", grid: ".income-summary-grid", cardClass: "stat-card", kind: "summary" },
    { id: "expenses", grid: ".expense-summary-grid", cardClass: "stat-card", kind: "summary" },
    { id: "overviewCharts", grid: ".insight-grid", cardClass: "insight-card", kind: "chart" },
    { id: "incomeCharts", grid: ".income-chart-grid", cardClass: "insight-card", kind: "chart" },
    { id: "expenseCharts", grid: ".expense-chart-grid", cardClass: "insight-card", kind: "chart" },
  ];

  let hiddenCards = {
    overview: [],
    income: [],
    expenses: [],
    overviewCharts: [],
    incomeCharts: [],
    expenseCharts: [],
  };
  let cardVisibilityReady = false;

  let categories = [];
  let expenses = [];
  let incomes = [];
  let isSample = false;
  let storageAvailable = true;
  let toastTimer = null;
  let toastActionHandler = null;
  let lastFocusedElement = null;
  let themeState = null;
  let currentLanguage = "en";

  const modalStack = [];
  const focusReturn = new Map();

  /* ---------------------------------------------------------
     Small utilities
     --------------------------------------------------------- */
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const byId = (id) => document.getElementById(id);

  function icon(name, className = "icon") {
    return `<svg class="${className}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => {
      const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
      return entities[character];
    });
  }

  function escapeAttr(value) {
    return escapeHtml(value);
  }

  function normalizeHexColor(value, fallback = null) {
    if (typeof value !== "string") return fallback;
    let hex = value.trim();
    if (/^#[0-9a-f]{3}$/i.test(hex)) {
      hex = `#${hex
        .slice(1)
        .split("")
        .map((character) => character + character)
        .join("")}`;
    }
    return /^#[0-9a-f]{6}$/i.test(hex) ? hex.toLowerCase() : fallback;
  }

  function hexToRgb(value) {
    const hex = normalizeHexColor(value);
    if (!hex) return null;
    return {
      r: Number.parseInt(hex.slice(1, 3), 16),
      g: Number.parseInt(hex.slice(3, 5), 16),
      b: Number.parseInt(hex.slice(5, 7), 16),
    };
  }

  function rgbToHex({ r, g, b }) {
    const channel = (value) =>
      Math.max(0, Math.min(255, Math.round(value)))
        .toString(16)
        .padStart(2, "0");
    return `#${channel(r)}${channel(g)}${channel(b)}`;
  }

  function mixColors(colorA, colorB, weight = 0.5) {
    const a = hexToRgb(colorA);
    const b = hexToRgb(colorB);
    if (!a || !b) return normalizeHexColor(colorA, "#000000");
    const ratio = Math.max(0, Math.min(1, weight));
    return rgbToHex({
      r: a.r + (b.r - a.r) * ratio,
      g: a.g + (b.g - a.g) * ratio,
      b: a.b + (b.b - a.b) * ratio,
    });
  }

  function rgbaFromHex(value, alpha) {
    const rgb = hexToRgb(value);
    if (!rgb) return `rgba(0, 0, 0, ${alpha})`;
    return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
  }

  function relativeLuminance(value) {
    const rgb = hexToRgb(value);
    if (!rgb) return 1;
    const channel = (number) => {
      const normalized = number / 255;
      return normalized <= 0.03928
        ? normalized / 12.92
        : ((normalized + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(rgb.r) + 0.7152 * channel(rgb.g) + 0.0722 * channel(rgb.b);
  }

  function isDarkColor(value) {
    return relativeLuminance(value) < 0.36;
  }

  function readableInk(value) {
    return relativeLuminance(value) < 0.4 ? "#fffdf7" : "#17241f";
  }

  function roundMoney(value) {
    return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
  }

  function t(key, values = {}) {
    const dictionary = TRANSLATIONS[currentLanguage] || TRANSLATIONS.en;
    const template = dictionary[key] ?? TRANSLATIONS.en[key] ?? key;
    return String(template).replace(/\{(\w+)\}/g, (match, name) =>
      values[name] !== undefined && values[name] !== null ? String(values[name]) : match
    );
  }

  function formatNumber(value) {
    return numberFormatters[currentLanguage].count.format(Number(value) || 0);
  }

  function formatYear(value) {
    return new Intl.NumberFormat(currentLanguage === "bn" ? "bn-BD" : "en-US", {
      useGrouping: false,
    }).format(Number(value) || 0);
  }

  function countLabel(count, unit) {
    const number = formatNumber(count);
    if (currentLanguage === "bn") {
      return `${number}টি ${t(`unit.${unit}.bn`)}`;
    }
    return `${number} ${t(`unit.${unit}.${count === 1 ? "one" : "many"}`)}`;
  }

  function formatMoney(value) {
    return `${CURRENCY_SYMBOL}${numberFormatters[currentLanguage].money.format(Number(value) || 0)}`;
  }

  function formatCompactMoney(value) {
    const number = Number(value) || 0;
    if (currentLanguage === "bn") {
      return `${CURRENCY_SYMBOL}${numberFormatters.bn.compact.format(number)}`;
    }
    if (number >= 10000) return `${CURRENCY_SYMBOL}${Math.round(number / 1000)}k`;
    if (number >= 1000) return `${CURRENCY_SYMBOL}${(number / 1000).toFixed(1).replace(/\.0$/, "")}k`;
    if (number >= 100) return `${CURRENCY_SYMBOL}${Math.round(number)}`;
    return `${CURRENCY_SYMBOL}${number.toFixed(Number.isInteger(number) ? 0 : 2)}`;
  }

  function plural(count, singular, pluralWord) {
    return count === 1 ? singular : pluralWord;
  }

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function toISODate(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  function parseISODate(value) {
    const parts = String(value).split("-").map(Number);
    if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) return null;
    const date = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0, 0);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function isValidISODate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return false;
    const date = parseISODate(value);
    return Boolean(date) && toISODate(date) === value;
  }

  function todayISO() {
    return toISODate(new Date());
  }

  function monthKey(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
  }

  function presetDateRange(preset) {
    const now = new Date();
    if (preset === "this-month") {
      return {
        from: toISODate(new Date(now.getFullYear(), now.getMonth(), 1)),
        to: toISODate(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
      };
    }
    if (preset === "last-month") {
      return {
        from: toISODate(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
        to: toISODate(new Date(now.getFullYear(), now.getMonth(), 0)),
      };
    }
    if (preset === "last-3-months") {
      return {
        from: toISODate(new Date(now.getFullYear(), now.getMonth() - 2, 1)),
        to: toISODate(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
      };
    }
    if (preset === "this-year") {
      return {
        from: toISODate(new Date(now.getFullYear(), 0, 1)),
        to: toISODate(new Date(now.getFullYear(), 11, 31)),
      };
    }
    return { from: "", to: "" };
  }

  function applyDatePreset(kind, preset) {
    const isIncome = kind === "income";
    const target = isIncome ? state.incomeFilters : state.filters;
    const presetSelect = byId(isIncome ? "income-filter-preset" : "filter-preset");
    const fromInput = byId(isIncome ? "income-filter-from" : "filter-from");
    const toInput = byId(isIncome ? "income-filter-to" : "filter-to");

    target.preset = preset;
    if (presetSelect) presetSelect.value = preset;
    if (preset === "custom") return;

    const range = presetDateRange(preset);
    target.from = range.from;
    target.to = range.to;
    if (fromInput) fromInput.value = range.from;
    if (toInput) toInput.value = range.to;
  }

  function formatMonthName(date, style = "long") {
    return new Intl.DateTimeFormat(currentLanguage === "bn" ? "bn-BD" : "en-US", {
      month: style,
    }).format(date);
  }

  function formatDateParts(value) {
    const date = parseISODate(value) || new Date();
    const locale = currentLanguage === "bn" ? "bn-BD" : "en-GB";
    return {
      day: new Intl.DateTimeFormat(locale, { day: "2-digit" }).format(date),
      month: new Intl.DateTimeFormat(locale, { month: "short" }).format(date),
      year: new Intl.DateTimeFormat(locale, { year: "numeric" }).format(date),
    };
  }

  function formatDateFull(value) {
    const date = parseISODate(value);
    if (!date) return String(value);
    return new Intl.DateTimeFormat(currentLanguage === "bn" ? "bn-BD" : "en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  }

  function formatMonthYear(value) {
    const date = typeof value === "string" ? parseISODate(value) : value;
    if (!date) return "";
    return new Intl.DateTimeFormat(currentLanguage === "bn" ? "bn-BD" : "en-US", {
      month: "long",
      year: "numeric",
    }).format(date);
  }

  function uid(prefix = "id") {
    const randomPart = Math.random().toString(36).slice(2, 8);
    return `${prefix}-${Date.now().toString(36)}-${randomPart}`;
  }

  function sumAmounts(list) {
    return roundMoney(list.reduce((total, item) => total + (Number(item.amount) || 0), 0));
  }

  function getCategory(categoryId) {
    return (
      categories.find((category) => category.id === categoryId) ||
      getActiveCategories()[0] ||
      categories[categories.length - 1] ||
      null
    );
  }

  function isDefaultCategory(category) {
    if (!category) return false;
    return DEFAULT_CATEGORY_NAMES.get(category.id) === category.name;
  }

  function categoryDisplayName(category) {
    if (!category) return t("expense.uncategorized");
    if (isDefaultCategory(category)) {
      return t(`category.default.${category.id}`);
    }
    return category.name;
  }

  function getCategoriesByKind(kind) {
    return categories.filter((category) => category.kind === kind);
  }

  function getActiveCategories(kind = "expense") {
    const kindCategories = getCategoriesByKind(kind);
    const active = kindCategories.filter((category) => !category.archived);
    return active.length ? active : kindCategories;
  }

  function categoryIconMarkup(categoryIcon, className = "icon") {
    const safeIcon = CATEGORY_ICON_IDS.has(categoryIcon) ? categoryIcon : "tag";
    return `<svg class="${className}" aria-hidden="true"><use href="#i-${safeIcon}"></use></svg>`;
  }

  function getIncomeCategory(categoryId) {
    return (
      categories.find((category) => category.kind === "income" && category.id === categoryId) ||
      getActiveCategories("income")[0] ||
      getCategoriesByKind("income")[0] ||
      null
    );
  }

  function getIncomeSource(sourceId) {
    return getIncomeCategory(sourceId);
  }

  function incomeSourceName(sourceOrId) {
    const source =
      typeof sourceOrId === "string" ? getIncomeCategory(sourceOrId) : sourceOrId;
    return categoryDisplayName(source);
  }

  function incomeSourceIconMarkup(sourceId, className = "icon") {
    const source = getIncomeCategory(sourceId);
    return categoryIconMarkup(source ? source.icon : "tag", className);
  }

  function calculateIncomeSourceTotals() {
    return calculateCategoryTotals("income");
  }

  function formatSignedMoney(value) {
    const number = roundMoney(Number(value) || 0);
    if (number < 0) return `−${formatMoney(Math.abs(number))}`;
    if (number > 0) return `+${formatMoney(number)}`;
    return formatMoney(0);
  }

  function formatCompactSignedMoney(value) {
    const number = Number(value) || 0;
    if (number < 0) return `−${formatCompactMoney(Math.abs(number))}`;
    if (number > 0) return `+${formatCompactMoney(number)}`;
    return formatCompactMoney(0);
  }

  function formatPercentValue(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return "—";
    return `${new Intl.NumberFormat(currentLanguage === "bn" ? "bn-BD" : "en-US", {
      maximumFractionDigits: 1,
      minimumFractionDigits: 0,
    }).format(number)}%`;
  }

  function normalizeCategoryName(value) {
    return String(value).trim().replace(/\s+/g, " ");
  }

  function isTypingTarget(target) {
    return Boolean(
      target &&
        (target.matches("input, textarea, select") || target.isContentEditable)
    );
  }

  function activeFilterCount() {
    return Object.values(state.filters).filter((value) => {
      if (value === "all") return false;
      return String(value).trim() !== "";
    }).length;
  }

  function filtersAreActive() {
    return activeFilterCount() > 0 || state.expenseSearch.trim() !== "";
  }

  function normalizeDigits(value) {
    return String(value).replace(/[০-৯]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x09e6)
    );
  }

  function parseAmountInput(value) {
    if (value === null || value === undefined) return null;
    const cleaned = normalizeDigits(value).replace(/[৳$,\s]/g, "");
    if (cleaned === "") return null;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : null;
  }

  /* ---------------------------------------------------------
     Storage
     --------------------------------------------------------- */
  function storageWorks() {
    try {
      const probe = "__khata_probe__";
      window.localStorage.setItem(probe, "1");
      window.localStorage.removeItem(probe);
      return true;
    } catch {
      return false;
    }
  }

  function readStore(key) {
    if (!storageAvailable) return null;
    try {
      return window.localStorage.getItem(key);
    } catch {
      storageAvailable = false;
      return null;
    }
  }

  function writeStore(key, value) {
    if (!storageAvailable) return false;
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch {
      storageAvailable = false;
      return false;
    }
  }

  function removeStore(key) {
    if (!storageAvailable) return;
    try {
      window.localStorage.removeItem(key);
    } catch {
      storageAvailable = false;
    }
  }

  function persistCategories() {
    writeStore(KEYS.categories, JSON.stringify(categories));
  }

  function persistExpenses() {
    writeStore(KEYS.expenses, JSON.stringify(expenses));
  }

  function persistIncomes() {
    writeStore(KEYS.incomes, JSON.stringify(incomes));
  }

  function persistSampleFlag() {
    writeStore(KEYS.sample, String(isSample));
  }

  function inferCategoryIcon(name, id) {
    if (DEFAULT_CATEGORY_ICON_MAP[id]) return DEFAULT_CATEGORY_ICON_MAP[id];
    const value = String(name).toLocaleLowerCase();
    if (/(travel|trip|flight|hotel|holiday|vacation)/.test(value)) return "travel";
    if (/(food|dining|grocer|restaurant|coffee|cafe|meal|lunch|dinner)/.test(value)) return "food";
    if (/(transport|ride|metro|bus|cab|fuel|car|commute)/.test(value)) return "transport";
    if (/(shop|store|market|cloth|fashion)/.test(value)) return "shopping";
    if (/(bill|utility|internet|electric|water|phone|mobile|rent)/.test(value)) return "bills";
    if (/(home|house|apartment|furniture)/.test(value)) return "home";
    if (/(health|medical|doctor|pharmacy|gym|fitness)/.test(value)) return "health";
    if (/(leisure|entertain|cinema|movie|game|hobby|music)/.test(value)) return "leisure";
    if (/(education|school|college|course|book|learn)/.test(value)) return "education";
    if (/(gift|donation|present)/.test(value)) return "gift";
    if (/(work|office|business|freelance)/.test(value)) return "work";
    return "tag";
  }

  function defaultCategoriesForKind(kind) {
    const source = kind === "income" ? DEFAULT_INCOME_CATEGORIES : DEFAULT_CATEGORIES;
    return source.map((category) => ({
      ...category,
      kind,
      archived: false,
      createdAt: new Date().toISOString(),
    }));
  }

  function ensureCategoryKinds(list) {
    let next = [...list];
    let changed = false;

    ["expense", "income"].forEach((kind) => {
      const kindCategories = next.filter((category) => category.kind === kind);
      if (!kindCategories.length) {
        next.push(...defaultCategoriesForKind(kind));
        changed = true;
        return;
      }
      if (!kindCategories.some((category) => !category.archived)) {
        const first = next.find((category) => category.kind === kind);
        if (first) {
          first.archived = false;
          changed = true;
        }
      }
    });

    return changed ? next : list;
  }

  function normalizeCategoryList(parsed) {
    if (!Array.isArray(parsed)) return null;

    const seenIds = new Set();
    const seenNames = new Set();
    const loaded = [];

    parsed.forEach((entry, index) => {
      if (!entry || typeof entry !== "object") return;
      const name = normalizeCategoryName(entry.name);
      if (!name) return;
      const kind = entry.kind === "income" ? "income" : "expense";
      const nameKey = `${kind}::${name.toLocaleLowerCase()}`;
      if (seenNames.has(nameKey)) return;

      let id = String(entry.id || "").trim();
      if (!id || seenIds.has(id)) id = uid("cat");
      seenIds.add(id);
      seenNames.add(nameKey);

      const color = normalizeHexColor(entry.color, CATEGORY_COLORS[index % CATEGORY_COLORS.length]);
      const icon = CATEGORY_ICON_IDS.has(entry.icon) ? entry.icon : inferCategoryIcon(name, id);
      const createdAt =
        typeof entry.createdAt === "string" && !Number.isNaN(Date.parse(entry.createdAt))
          ? entry.createdAt
          : new Date().toISOString();

      loaded.push({
        id,
        name: name.slice(0, 28),
        color,
        icon,
        kind,
        archived: entry.archived === true,
        createdAt,
      });
    });

    if (!loaded.length) return null;
    ["expense", "income"].forEach((kind) => {
      const kindCategories = loaded.filter((category) => category.kind === kind);
      if (kindCategories.length && !kindCategories.some((category) => !category.archived)) {
        kindCategories[0].archived = false;
      }
    });
    return loaded;
  }

  function loadCategories() {
    const raw = readStore(KEYS.categories);
    if (raw === null) return null;

    try {
      return normalizeCategoryList(JSON.parse(raw));
    } catch {
      return null;
    }
  }

  function normalizeExpense(entry) {
    if (!entry || typeof entry !== "object") return null;

    const amount = Number(entry.amount);
    if (!Number.isFinite(amount) || amount <= 0) return null;

    const id = String(entry.id || "").trim() || uid("expense");
    const date = isValidISODate(entry.date) ? String(entry.date) : todayISO();
    const categoryId = String(entry.categoryId || "").trim();
    const expenseCategories = getCategoriesByKind("expense");
    const fallbackCategory =
      getActiveCategories("expense")[0] || expenseCategories[expenseCategories.length - 1];
    const resolvedCategoryId = expenseCategories.some((category) => category.id === categoryId)
      ? categoryId
      : fallbackCategory
        ? fallbackCategory.id
        : null;
    if (!resolvedCategoryId) return null;

    const description = String(entry.description || t("expense.untitled")).trim().slice(0, 90) || t("expense.untitled");
    const createdAt =
      typeof entry.createdAt === "string" && !Number.isNaN(Date.parse(entry.createdAt))
        ? entry.createdAt
        : new Date(`${date}T12:00:00`).toISOString();

    return {
      id,
      date,
      categoryId: resolvedCategoryId,
      amount: roundMoney(amount),
      description,
      createdAt,
    };
  }

  function loadExpenses() {
    const raw = readStore(KEYS.expenses);
    if (raw === null) return null;

    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map(normalizeExpense).filter(Boolean);
    } catch {
      return [];
    }
  }

  function normalizeIncome(entry) {
    if (!entry || typeof entry !== "object") return null;

    const amount = Number(entry.amount);
    if (!Number.isFinite(amount) || amount <= 0) return null;

    const id = String(entry.id || "").trim() || uid("income");
    const date = isValidISODate(entry.date) ? String(entry.date) : todayISO();
    const sourceId = getIncomeCategory(entry.sourceId)?.id || getActiveCategories("income")[0]?.id;
    if (!sourceId) return null;
    const description =
      String(entry.description || t("income.untitled")).trim().slice(0, 90) ||
      t("income.untitled");
    const createdAt =
      typeof entry.createdAt === "string" && !Number.isNaN(Date.parse(entry.createdAt))
        ? entry.createdAt
        : new Date(`${date}T12:00:00`).toISOString();

    return {
      id,
      date,
      sourceId,
      amount: roundMoney(amount),
      description,
      createdAt,
    };
  }

  function loadIncomes() {
    const raw = readStore(KEYS.incomes);
    if (raw === null) return null;

    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map(normalizeIncome).filter(Boolean);
    } catch {
      return [];
    }
  }

  function buildSampleExpenses() {
    const today = new Date();
    const generated = [];

    for (let offset = 5; offset >= 0; offset -= 1) {
      const monthDate = new Date(today.getFullYear(), today.getMonth() - offset, 1);
      const daysInMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();
      const factor = MONTH_FACTORS[5 - offset];

      SAMPLE_TEMPLATE.forEach((template, index) => {
        const day = Math.min(template.day, daysInMonth);
        if (offset === 0 && day > today.getDate()) return;

        const variation = 1 + (((template.day * 7 + offset * 3) % 5) - 2) * 0.018;
        const isRent = template.description === "Rent";
        const amount = roundMoney(template.amount * (isRent ? 1 : factor * variation));

        generated.push({
          id: `sample-${offset}-${index}`,
          date: toISODate(new Date(monthDate.getFullYear(), monthDate.getMonth(), day)),
          categoryId: template.categoryId,
          amount,
          description: template.description,
          createdAt: new Date(
            monthDate.getFullYear(),
            monthDate.getMonth(),
            day,
            12 + (index % 6),
            (index * 11) % 60
          ).toISOString(),
        });
      });
    }

    return generated.sort(compareExpensesDescending);
  }

  function buildSampleIncomes() {
    const today = new Date();
    const generated = [];
    const factors = [0.98, 1.03, 0.96, 1.02, 0.94, 1];

    for (let offset = 5; offset >= 0; offset -= 1) {
      const monthDate = new Date(today.getFullYear(), today.getMonth() - offset, 1);
      const daysInMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();
      const factor = factors[5 - offset];

      SAMPLE_INCOME_TEMPLATE.forEach((template, index) => {
        const day = Math.min(template.day, daysInMonth);
        if (offset === 0 && day > today.getDate()) return;

        const isSalary = template.sourceId === "salary";
        const variation = 1 + (((template.day * 5 + offset * 4) % 5) - 2) * 0.02;
        const amount = roundMoney(template.amount * (isSalary ? 1 : factor * variation));

        generated.push({
          id: `sample-income-${offset}-${index}`,
          date: toISODate(new Date(monthDate.getFullYear(), monthDate.getMonth(), day)),
          sourceId: template.sourceId,
          amount,
          description: template.description,
          createdAt: new Date(
            monthDate.getFullYear(),
            monthDate.getMonth(),
            day,
            10 + (index % 6),
            (index * 17) % 60
          ).toISOString(),
        });
      });
    }

    return generated.sort(compareExpensesDescending);
  }

  function compareExpensesDescending(a, b) {
    const dateComparison = b.date.localeCompare(a.date);
    if (dateComparison !== 0) return dateComparison;
    return String(b.createdAt).localeCompare(String(a.createdAt));
  }

  function initializeData() {
    storageAvailable = storageWorks();

    const storedCategories = loadCategories();
    categories = storedCategories
      ? ensureCategoryKinds(storedCategories)
      : [
          ...defaultCategoriesForKind("expense"),
          ...defaultCategoriesForKind("income"),
        ];
    if (!storedCategories || categories !== storedCategories) persistCategories();

    const storedExpenses = loadExpenses();
    const storedIncomes = loadIncomes();
    const firstRun = storedExpenses === null && storedIncomes === null;

    if (firstRun) {
      expenses = buildSampleExpenses();
      incomes = buildSampleIncomes();
      isSample = true;
      persistExpenses();
      persistIncomes();
      persistSampleFlag();
      writeStore(KEYS.sampleVersion, SAMPLE_VERSION);
    } else {
      expenses = storedExpenses || [];
      incomes = storedIncomes || [];
      isSample =
        readStore(KEYS.sample) === "true" &&
        (expenses.some((entry) => String(entry.id).startsWith("sample-")) ||
          incomes.some((entry) => String(entry.id).startsWith("sample-income-")));
      migrateSampleLedger();
    }

    // Keep orphaned entries attached to a real category.
    expenses = expenses.map(normalizeExpense).filter(Boolean);
    incomes = incomes.map(normalizeIncome).filter(Boolean);
  }

  function migrateSampleLedger() {
    const hasSampleEntries =
      expenses.some((entry) => String(entry.id).startsWith("sample-")) ||
      incomes.some((entry) => String(entry.id).startsWith("sample-income-"));
    if (!isSample || !hasSampleEntries) return;
    if (readStore(KEYS.sampleVersion) === SAMPLE_VERSION) return;

    const validCategoryIds = new Set(
      getCategoriesByKind("expense").map((category) => category.id)
    );
    const fallbackCategoryId = getActiveCategories("expense")[0]?.id;
    const refreshedExpenses = buildSampleExpenses().map((entry) =>
      validCategoryIds.has(entry.categoryId)
        ? entry
        : fallbackCategoryId
          ? { ...entry, categoryId: fallbackCategoryId }
          : entry
    );
    const refreshedIncomes = buildSampleIncomes();
    const userExpenses = expenses.filter((entry) => !String(entry.id).startsWith("sample-"));
    const userIncomes = incomes.filter((entry) => !String(entry.id).startsWith("sample-income-"));

    expenses = [...refreshedExpenses, ...userExpenses].sort(compareExpensesDescending);
    incomes = [...refreshedIncomes, ...userIncomes].sort(compareExpensesDescending);
    persistExpenses();
    persistIncomes();
    writeStore(KEYS.sampleVersion, SAMPLE_VERSION);
  }

  /* ---------------------------------------------------------
     Language
     --------------------------------------------------------- */
  function applyStaticTranslations() {
    const language = currentLanguage === "bn" ? "bn" : "en";
    document.documentElement.lang = language;
    document.documentElement.dir = "ltr";
    document.title = t("doc.title");

    $$("[data-i18n]").forEach((element) => {
      element.textContent = t(element.dataset.i18n);
    });
    $$("[data-i18n-placeholder]").forEach((element) => {
      element.placeholder = t(element.dataset.i18nPlaceholder);
    });
    $$("[data-i18n-aria-label]").forEach((element) => {
      element.setAttribute("aria-label", t(element.dataset.i18nAriaLabel));
    });
    $$("[data-i18n-title]").forEach((element) => {
      element.title = t(element.dataset.i18nTitle);
    });

    updateLanguageControls();
  }

  function updateLanguageControls() {
    $$("[data-language]").forEach((button) => {
      const active = button.dataset.language === currentLanguage;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function initializeLanguage() {
    const stored = readStore(KEYS.language);
    if (stored === "bn" || stored === "en") {
      currentLanguage = stored;
    } else {
      const browserLanguage = (navigator.language || "").toLowerCase();
      currentLanguage = browserLanguage.startsWith("bn") ? "bn" : "en";
    }
    applyStaticTranslations();
  }

  function setLanguage(language) {
    if (!["en", "bn"].includes(language) || language === currentLanguage) return;
    currentLanguage = language;
    writeStore(KEYS.language, currentLanguage);
    applyStaticTranslations();
    setDateLine();
    renderApp();
    if (themeState) syncThemeControls();
  }

  /* ---------------------------------------------------------
     Theme engine
     --------------------------------------------------------- */
  function createDefaultTheme() {
    const base = THEME_PRESET_MAP.get("ledger");
    return {
      mode: "light",
      preset: "ledger",
      custom: {
        light: { ...base.colors.light },
        dark: { ...base.colors.dark },
      },
    };
  }

  function normalizeTheme(raw) {
    const fallback = createDefaultTheme();
    if (!raw || typeof raw !== "object") return fallback;

    const mode = raw.mode === "dark" ? "dark" : "light";
    const preset =
      raw.preset === "custom" || THEME_PRESET_MAP.has(raw.preset)
        ? raw.preset
        : "ledger";
    const custom = {
      light: { ...fallback.custom.light },
      dark: { ...fallback.custom.dark },
    };

    if (raw.custom && typeof raw.custom === "object") {
      ["light", "dark"].forEach((customMode) => {
        if (!raw.custom[customMode] || typeof raw.custom[customMode] !== "object") return;
        ["background", "sidebar", "accent", "button"].forEach((role) => {
          const color = normalizeHexColor(raw.custom[customMode][role]);
          if (color) custom[customMode][role] = color;
        });
      });
    }

    return { mode, preset, custom };
  }

  function getThemePreset() {
    return THEME_PRESET_MAP.get(themeState.preset) || null;
  }

  function getThemePalette() {
    if (themeState.preset === "custom") {
      return themeState.custom[themeState.mode];
    }
    const preset = getThemePreset() || THEME_PRESET_MAP.get("ledger");
    return preset.colors[themeState.mode];
  }

  function buildThemeTokens(palette) {
    const background = normalizeHexColor(palette.background, "#f1ede4");
    const sidebar = normalizeHexColor(palette.sidebar, "#f8f4eb");
    const accent = normalizeHexColor(palette.accent, "#cf6041");
    const button = normalizeHexColor(palette.button, "#234c40");

    const bgDark = isDarkColor(background);
    const sidebarDark = isDarkColor(sidebar);
    const buttonDark = isDarkColor(button);

    const ink = bgDark ? "#f5f0e4" : "#1e2b25";
    const inkSoft = bgDark ? "#d9d5c8" : "#3a473f";
    const muted = bgDark ? "#aab2a8" : "#5f675e";
    const mutedLight = bgDark ? "#8f988e" : "#737a6f";

    const paperDeep = bgDark
      ? mixColors(background, "#000000", 0.18)
      : mixColors(background, "#000000", 0.045);
    const card = mixColors(background, "#ffffff", bgDark ? 0.075 : 0.82);
    const surface = mixColors(background, "#ffffff", bgDark ? 0.045 : 0.68);
    const cardSoft = bgDark
      ? mixColors(background, "#000000", 0.18)
      : mixColors(background, "#ffffff", 0.52);
    const inputBg = bgDark
      ? mixColors(card, "#ffffff", 0.035)
      : mixColors(card, "#ffffff", 0.62);
    const rowHover = bgDark
      ? mixColors(background, "#ffffff", 0.04)
      : mixColors(background, "#ffffff", 0.32);
    const line = mixColors(background, ink, bgDark ? 0.18 : 0.12);
    const lineStrong = mixColors(background, ink, bgDark ? 0.28 : 0.21);
    const hoverTint = rgbaFromHex(ink, bgDark ? 0.075 : 0.055);
    const dotColor = rgbaFromHex(ink, bgDark ? 0.085 : 0.055);
    const placeholder = mixColors(background, ink, bgDark ? 0.4 : 0.36);
    const focusRing = rgbaFromHex(accent, bgDark ? 0.3 : 0.2);

    const buttonInk = readableInk(button);
    const buttonMuted = rgbaFromHex(buttonInk, 0.76);
    const buttonHover = buttonDark
      ? mixColors(button, "#ffffff", 0.08)
      : mixColors(button, "#000000", 0.07);
    const buttonDeep = mixColors(button, "#000000", 0.24);

    const accentInk = readableInk(accent);
    const accentDark = bgDark
      ? mixColors(accent, "#ffffff", 0.12)
      : mixColors(accent, "#000000", 0.2);
    const accentWash = mixColors(accent, card, bgDark ? 0.82 : 0.86);

    const iconBg = bgDark
      ? mixColors(button, card, 0.78)
      : mixColors(accent, card, 0.86);
    const iconInk = mixColors(iconBg, ink, 0.76);
    const chartMuted = bgDark
      ? mixColors(button, background, 0.42)
      : mixColors(button, background, 0.7);

    const sidebarInk = sidebarDark ? "#f6f1e6" : mixColors(sidebar, "#1b2821", 0.9);    const sidebarMuted = sidebarDark
      ? rgbaFromHex("#f6f1e6", 0.62)
      : mixColors(sidebar, "#1b2821", 0.52);
    const sidebarLine = sidebarDark
      ? rgbaFromHex("#f6f1e6", 0.14)
      : mixColors(sidebar, "#1b2821", 0.12);
    const sidebarHover = sidebarDark
      ? rgbaFromHex("#f6f1e6", 0.08)
      : mixColors(sidebar, "#1b2821", 0.055);
    const sidebarCountBg = sidebarDark
      ? rgbaFromHex("#f6f1e6", 0.1)
      : rgbaFromHex("#1b2821", 0.06);
    const sidebarCountInk = sidebarMuted;
    const sidebarShadow = `16px 0 40px rgba(0, 0, 0, ${sidebarDark ? 0.38 : 0.14})`;

    const danger = bgDark ? "#e28c7a" : "#a34232";
    const dangerInk = readableInk(danger);
    const dangerWash = mixColors(card, danger, bgDark ? 0.18 : 0.12);
    const dangerHover = bgDark
      ? mixColors(danger, "#ffffff", 0.08)
      : "#8f3829";
    const positive = bgDark ? "#7bb598" : "#3f7a5f";

    const toastBg = mixColors(sidebar, "#000000", bgDark ? 0.28 : 0.68);
    const toastInk = readableInk(toastBg);
    const sampleBg = mixColors(accent, background, bgDark ? 0.86 : 0.9);
    const sampleBorder = mixColors(accent, line, 0.55);
    const sampleInk = mixColors(sampleBg, ink, 0.82);
    const sampleBadgeBg = mixColors(accent, sampleBg, 0.72);
    const sampleBadgeInk = readableInk(sampleBadgeBg);
    const modalCloseBg = rgbaFromHex(card, bgDark ? 0.72 : 0.8);

    return {
      colorScheme: bgDark ? "dark" : "light",
      vars: {
        "--paper": background,
        "--paper-deep": paperDeep,
        "--surface": surface,
        "--card": card,
        "--card-soft": cardSoft,
        "--input-bg": inputBg,
        "--row-hover": rowHover,
        "--hover-tint": hoverTint,
        "--dot-color": dotColor,
        "--ink": ink,
        "--ink-soft": inkSoft,
        "--muted": muted,
        "--muted-light": mutedLight,
        "--line": line,
        "--line-strong": lineStrong,
        "--forest": button,
        "--forest-deep": buttonDeep,
        "--button": button,
        "--button-hover": buttonHover,
        "--button-deep": buttonDeep,
        "--button-ink": buttonInk,
        "--button-muted": buttonMuted,
        "--icon-bg": iconBg,
        "--icon-ink": iconInk,
        "--accent": accent,
        "--accent-dark": accentDark,
        "--accent-wash": accentWash,
        "--accent-ink": accentInk,
        "--focus-ring": focusRing,
        "--chart-muted": chartMuted,
        "--danger": danger,
        "--danger-ink": dangerInk,
        "--danger-wash": dangerWash,
        "--danger-hover": dangerHover,
        "--positive": positive,
        "--placeholder": placeholder,
        "--selection-bg": accent,
        "--selection-ink": accentInk,
        "--sample-bg": sampleBg,
        "--sample-border": sampleBorder,
        "--sample-ink": sampleInk,
        "--sample-badge-bg": sampleBadgeBg,
        "--sample-badge-ink": sampleBadgeInk,
        "--sidebar-bg": sidebar,
        "--sidebar-ink": sidebarInk,
        "--sidebar-muted": sidebarMuted,
        "--sidebar-line": sidebarLine,
        "--sidebar-hover": sidebarHover,
        "--sidebar-count-bg": sidebarCountBg,
        "--sidebar-count-ink": sidebarCountInk,
        "--sidebar-shadow": sidebarShadow,
        "--toast-bg": toastBg,
        "--toast-ink": toastInk,
        "--modal-close-bg": modalCloseBg,
        "--shadow": bgDark
          ? "0 1px 1px rgba(0, 0, 0, 0.18), 0 12px 30px rgba(0, 0, 0, 0.22)"
          : "0 1px 1px rgba(31, 43, 37, 0.03), 0 10px 30px rgba(31, 43, 37, 0.035)",
        "--shadow-modal": bgDark
          ? "0 32px 90px rgba(0, 0, 0, 0.48), 0 2px 8px rgba(0, 0, 0, 0.28)"
          : "0 32px 90px rgba(20, 35, 29, 0.24), 0 2px 8px rgba(20, 35, 29, 0.1)",
      },
    };
  }

  function syncThemeControls() {
    if (!themeState) return;
    const palette = getThemePalette();
    const preset = getThemePreset();
    const isCustom = themeState.preset === "custom";

    $$("[data-theme-mode]").forEach((button) => {
      const active = button.dataset.themeMode === themeState.mode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    const moodNote = byId("mood-note");
    if (moodNote) {
      moodNote.textContent =
        themeState.mode === "dark" ? t("appearance.moodDark") : t("appearance.moodLight");
    }

    const customScope = byId("custom-scope-label");
    if (customScope) {
      customScope.textContent =
        themeState.mode === "dark" ? t("appearance.nightPalette") : t("appearance.lightPalette");
    }

    const activePreset = byId("active-preset-label");
    if (activePreset) {
      activePreset.textContent = isCustom
        ? t("theme.custom.name")
        : preset
          ? t(`theme.${preset.id}.name`)
          : t("theme.ledger.name");
    }

    ["accent", "sidebar", "background", "button"].forEach((role) => {
      const color = normalizeHexColor(palette[role], "#000000");
      const input = byId(`theme-color-${role}`);
      if (input && document.activeElement !== input) input.value = color;
      const hex = byId(`theme-${role}-hex`);
      if (hex) hex.textContent = color.toUpperCase();
    });

    renderThemePresets();
  }

  function previewMarkup(palette) {
    return `
      <span class="theme-preview" style="--preview-bg:${escapeAttr(palette.background)};--preview-sidebar:${escapeAttr(palette.sidebar)};--preview-accent:${escapeAttr(palette.accent)};--preview-button:${escapeAttr(palette.button)}">
        <span class="preview-sidebar" aria-hidden="true">
          <span class="preview-mark"></span>
          <span class="preview-nav-line is-active"></span>
          <span class="preview-nav-line"></span>
          <span class="preview-nav-line"></span>
        </span>
        <span class="preview-canvas" aria-hidden="true">
          <span class="preview-heading"></span>
          <span class="preview-row"><span class="preview-row-dot"></span><span class="preview-row-line"></span></span>
          <span class="preview-row"><span class="preview-row-dot"></span><span class="preview-row-line is-short"></span></span>
          <span class="preview-action"></span>
        </span>
      </span>
    `;
  }

  function renderThemePresets() {
    const list = byId("theme-preset-list");
    if (!list || !themeState) return;

    const cards = THEME_PRESETS.map((preset) => ({
      id: preset.id,
      name: t(`theme.${preset.id}.name`),
      note: t(`theme.${preset.id}.note`),
      palette: preset.colors[themeState.mode],
      custom: false,
    }));
    cards.push({
      id: "custom",
      name: t("theme.custom.name"),
      note: t("theme.custom.note"),
      palette: themeState.custom[themeState.mode],
      custom: true,
    });

    list.innerHTML = cards
      .map((card) => {
        const selected = themeState.preset === card.id;
        return `
          <button
            class="theme-preset${card.custom ? " theme-preset--custom" : ""}${selected ? " is-selected" : ""}"
            type="button"
            role="radio"
            aria-checked="${selected}"
            aria-label="${escapeAttr(t("appearance.presetAria", { name: card.name, note: card.note }))}"
            data-theme-preset="${card.id}"
            tabindex="${selected ? "0" : "-1"}"
          >
            ${previewMarkup(card.palette)}
            <span class="theme-preset-meta">
              <strong>${escapeHtml(card.name)}</strong>
              <span>${escapeHtml(card.note)}</span>
            </span>
            <span class="preset-check" aria-hidden="true">${icon("check")}</span>
          </button>
        `;
      })
      .join("");
  }

  function applyTheme(options = {}) {
    if (!themeState) return;
    const { persist = true } = options;
    const palette = getThemePalette();
    const tokens = buildThemeTokens(palette);
    const root = document.documentElement;

    Object.entries(tokens.vars).forEach(([name, value]) => {
      root.style.setProperty(name, value);
    });
    root.dataset.mode = themeState.mode;
    root.dataset.preset = themeState.preset;
    root.style.colorScheme = tokens.colorScheme;

    const themeColor = $('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute("content", palette.background);

    syncThemeControls();

    if (persist) {
      writeStore(KEYS.theme, JSON.stringify(themeState));
      writeStore(
        KEYS.themeCss,
        JSON.stringify({ mode: themeState.mode, colorScheme: tokens.colorScheme, vars: tokens.vars })
      );
    }
  }

  function initializeTheme() {
    let saved = null;
    const raw = readStore(KEYS.theme);
    if (raw !== null) {
      try {
        saved = JSON.parse(raw);
      } catch {
        saved = null;
      }
    }
    themeState = normalizeTheme(saved);
    applyTheme();
  }

  function setThemeMode(mode) {
    if (!["light", "dark"].includes(mode) || !themeState) return;
    if (themeState.mode === mode) return;
    themeState.mode = mode;
    applyTheme();
  }

  function setThemePreset(presetId) {
    if (!themeState) return;
    if (presetId !== "custom" && !THEME_PRESET_MAP.has(presetId)) return;
    if (themeState.preset === presetId) return;
    themeState.preset = presetId;
    applyTheme();
  }

  function handleThemeColorInput(input) {
    if (!themeState || !input) return;
    const role = input.dataset.themeColor;
    if (!["accent", "sidebar", "background", "button"].includes(role)) return;

    const color = normalizeHexColor(input.value);
    if (!color) return;

    if (themeState.preset !== "custom") {
      const base = getThemePreset() || THEME_PRESET_MAP.get("ledger");
      themeState.custom = {
        light: { ...base.colors.light },
        dark: { ...base.colors.dark },
      };
      themeState.preset = "custom";
    }

    themeState.custom[themeState.mode][role] = color;
    applyTheme();
  }

  function resetTheme() {
    themeState = createDefaultTheme();
    applyTheme();
    showToast(t("appearance.resetToast"));
  }

  function openAppearanceModal() {
    if (!themeState) return;
    syncThemeControls();
    $$("[data-theme-mode]").forEach((button) => {
      if (button.classList.contains("is-active")) {
        button.setAttribute("data-autofocus", "");
      } else {
        button.removeAttribute("data-autofocus");
      }
    });
    openModal("appearance-modal", document.activeElement);
  }

  function handleThemePresetKeydown(event) {
    const supported = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!supported.includes(event.key)) return;
    const list = byId("theme-preset-list");
    if (!list) return;

    const cards = $$("[data-theme-preset]", list);
    if (!cards.length) return;

    const focusedCard = event.target.closest("[data-theme-preset]");
    let index = cards.indexOf(focusedCard);
    if (index === -1) index = cards.findIndex((card) => card.getAttribute("aria-checked") === "true");
    if (index === -1) index = 0;

    let nextIndex = index;
    if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = cards.length - 1;
    else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % cards.length;
    } else {
      nextIndex = (index - 1 + cards.length) % cards.length;
    }

    event.preventDefault();
    const targetId = cards[nextIndex].dataset.themePreset;
    setThemePreset(targetId);
    window.requestAnimationFrame(() => {
      const refreshedCards = $$("[data-theme-preset]", list);
      const target =
        refreshedCards.find((card) => card.dataset.themePreset === targetId) ||
        refreshedCards.find((card) => card.getAttribute("aria-checked") === "true");
      target?.focus({ preventScroll: true });
    });
  }

  /* ---------------------------------------------------------
     Modal management
     --------------------------------------------------------- */
  function isVisibleElement(element) {
    if (!element || element.hidden) return false;
    const styles = window.getComputedStyle(element);
    if (styles.visibility === "hidden" || styles.display === "none") return false;
    return element.getClientRects().length > 0;
  }

  function getFocusableElements(container) {
    return $$(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      container
    ).filter(isVisibleElement);
  }

  function openModal(id, trigger = document.activeElement) {
    const modal = byId(id);
    if (!modal || modalStack.includes(id)) return;

    focusReturn.set(id, trigger instanceof HTMLElement ? trigger : document.activeElement);
    modal.hidden = false;
    const dialog = $(".modal-card", modal);
    if (dialog) dialog.scrollTop = 0;
    modalStack.push(id);
    document.body.classList.add("modal-open");

    window.requestAnimationFrame(() => {
      if (!dialog) return;
      const preferred = $$("[data-autofocus]", dialog).find(isVisibleElement);
      const focusable = getFocusableElements(dialog);
      const target = preferred || focusable[0] || dialog;
      target.focus({ preventScroll: true });
    });
  }

  function closeModal(id = modalStack[modalStack.length - 1], options = {}) {
    if (!id) return;
    const { restoreFocus = true } = options;
    const modal = byId(id);
    if (!modal) return;

    modal.hidden = true;
    const stackIndex = modalStack.lastIndexOf(id);
    if (stackIndex !== -1) modalStack.splice(stackIndex, 1);

    if (!modalStack.length) {
      document.body.classList.remove("modal-open");
    }

    if (id === "categories-modal") {
      state.categorySearch = "";
      state.editingCategoryId = null;
      state.categoryEditorMode = null;
      state.categoryEditorDraft = null;
    }
    if (id === "category-editor-modal") {
      state.editingCategoryId = null;
      state.categoryEditorMode = null;
      state.categoryEditorDraft = null;
    }
    if (id === "transfer-modal") {
      state.pendingCategoryId = null;
    }
    if (id === "expense-delete-modal") {
      state.pendingExpenseId = null;
    }
    if (id === "income-modal") {
      state.editingIncomeId = null;
    }
    if (id === "income-delete-modal") {
      state.pendingIncomeId = null;
    }
    if (id === "backup-modal") {
      state.pendingBackup = null;
    }

    if (restoreFocus) {
      const returnTarget = focusReturn.get(id);
      focusReturn.delete(id);

      window.requestAnimationFrame(() => {
        if (returnTarget instanceof HTMLElement && returnTarget.isConnected) {
          returnTarget.focus({ preventScroll: true });
          return;
        }
        const topModal = modalStack.length ? byId(modalStack[modalStack.length - 1]) : null;
        const topDialog = topModal ? $(".modal-card", topModal) : null;
        if (topDialog) {
          topDialog.focus({ preventScroll: true });
        } else if (lastFocusedElement instanceof HTMLElement && lastFocusedElement.isConnected) {
          lastFocusedElement.focus({ preventScroll: true });
        }
      });
    } else {
      focusReturn.delete(id);
    }
  }

  function trapModalFocus(event) {
    if (!modalStack.length || event.key !== "Tab") return;
    const modal = byId(modalStack[modalStack.length - 1]);
    const dialog = modal ? $(".modal-card", modal) : null;
    if (!dialog) return;

    const focusable = getFocusableElements(dialog);
    if (!focusable.length) {
      event.preventDefault();
      dialog.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const current = document.activeElement;

    if (event.shiftKey) {
      if (current === first || !dialog.contains(current)) {
        event.preventDefault();
        last.focus();
      }
    } else if (current === last || !dialog.contains(current)) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ---------------------------------------------------------
     Sidebar / navigation
     --------------------------------------------------------- */
  function openSidebar() {
    document.body.classList.add("nav-open");
    const toggle = byId("menu-toggle");
    if (toggle) toggle.setAttribute("aria-expanded", "true");
    const close = byId("sidebar-close");
    if (close) close.focus();
  }

  function closeSidebar(options = {}) {
    const { restoreFocus = true } = options;
    const wasOpen = document.body.classList.contains("nav-open");
    document.body.classList.remove("nav-open");
    const toggle = byId("menu-toggle");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    if (wasOpen && restoreFocus) toggle?.focus({ preventScroll: true });
  }

  function setActiveNav(name) {
    $$(".nav-item").forEach((item) => {
      item.classList.toggle("is-active", item.dataset.nav === name);
    });
  }

  function showPage(page, options = {}) {
    if (!["overview", "expenses", "income"].includes(page)) return;

    state.activePage = page;
    $$("[data-page-view]").forEach((view) => {
      view.hidden = view.dataset.pageView !== page;
    });
    setActiveNav(page);

    const title = byId("page-title");
    if (title) {
      title.dataset.i18n = `page.${page}`;
      title.textContent = t(`page.${page}`);
    }

    if (options.scroll !== false) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function openCategoriesModal(kind = "expense") {
    state.categoryKind = kind === "income" ? "income" : "expense";
    state.categorySearch = "";
    state.editingCategoryId = null;
    state.categoryEditorMode = null;
    state.categoryEditorDraft = null;
    updateCategoryManagerChrome();
    const search = byId("category-search");
    if (search) search.value = "";
    const sort = byId("category-sort");
    if (sort) sort.value = state.categorySort;
    const categoryList = byId("category-list");
    if (categoryList) categoryList.scrollTop = 0;
    renderCategoryManager();
    openModal("categories-modal", document.activeElement);
  }

  function updateCategoryManagerChrome() {
    const kicker = byId("categories-modal-kicker");
    if (kicker) {
      kicker.dataset.i18n =
        state.categoryKind === "income"
          ? "category.incomePanelTitle"
          : "category.expensePanelTitle";
      kicker.textContent = t(kicker.dataset.i18n);
    }
    const subtitle = byId("categories-modal-subtitle");
    if (subtitle) {
      subtitle.dataset.i18n =
        state.categoryKind === "income" ? "category.incomeSubtitle" : "category.subtitle";
      subtitle.textContent = t(subtitle.dataset.i18n);
    }
  }

  /* ---------------------------------------------------------
     Rendering — summary
     --------------------------------------------------------- */
  function syncStatCardPrivacy() {
    $$(".summary-grid .stat-card").forEach((card) => {
      const label = card.querySelector(".stat-label")?.textContent.trim() || "";
      const descriptor =
        card.querySelector(".stat-caption")?.textContent.trim() ||
        card.querySelector(".stat-foot > span:first-child")?.textContent.trim() ||
        "";
      const name = descriptor ? `${label} (${descriptor})` : label;
      const revealed = card.classList.contains("is-revealed");
      const number = card.querySelector(".stat-number");

      if (number) {
        if (revealed) {
          number.removeAttribute("aria-hidden");
        } else {
          number.setAttribute("aria-hidden", "true");
        }
      }
      card.setAttribute("aria-pressed", String(revealed));
      card.setAttribute(
        "aria-label",
        revealed
          ? `${name}: ${number ? number.textContent.trim() : ""}`
          : t("summary.showAmountAria", { name })
      );
    });
  }

  function initializeStatCardPrivacy() {
    $$(".summary-grid .stat-card").forEach((card) => {
      card.setAttribute("role", "button");
      card.tabIndex = 0;
      const toggle = () => {
        card.classList.toggle("is-revealed");
        syncStatCardPrivacy();
      };
      card.addEventListener("click", toggle);
      card.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        toggle();
      });
    });
    syncStatCardPrivacy();
  }

  function cardKey(card) {
    return card?.querySelector(".stat-number")?.id || card?.dataset.cardKey || card?.id || "";
  }

  function cardLabel(card) {
    return (
      card?.querySelector(".stat-label")?.textContent.trim() ||
      card?.querySelector(".card-title")?.textContent.trim() ||
      ""
    );
  }

  function loadHiddenCards() {
    const next = Object.fromEntries(CARD_GROUPS.map((group) => [group.id, []]));
    if (!storageAvailable) return next;
    try {
      const raw = readStore(KEYS.hiddenCards);
      if (!raw) return next;
      const parsed = JSON.parse(raw);
      CARD_GROUPS.forEach((group) => {
        if (Array.isArray(parsed[group.id])) {
          next[group.id] = parsed[group.id].filter((key) => typeof key === "string");
        }
      });
    } catch (error) {
      return next;
    }
    return next;
  }

  function persistHiddenCards() {
    writeStore(KEYS.hiddenCards, JSON.stringify(hiddenCards));
  }

  function ensureCardSlots() {
    CARD_GROUPS.forEach((group) => {
      const grid = $(group.grid);
      if (!grid) return;
      Array.from(grid.children)
        .filter((child) => child.classList.contains(group.cardClass))
        .forEach((card) => {
          const key = cardKey(card);
          if (!key || card.parentElement?.classList.contains("card-slot")) return;

          const slot = document.createElement("div");
          slot.className = "card-slot";
          slot.dataset.cardGroup = group.id;
          if (group.kind === "chart") {
            slot.classList.add("card-slot--chart");
          }
          if (card.classList.contains("stat-card--alltime")) {
            slot.classList.add("card-slot--wide");
          }
          if (card.classList.contains("stat-card--hero")) {
            slot.classList.add("card-slot--hero");
          }

          grid.insertBefore(slot, card);
          slot.appendChild(card);

          const hideButton = document.createElement("button");
          hideButton.type = "button";
          hideButton.className = "card-hide-button";
          hideButton.dataset.hideCard = key;
          hideButton.dataset.cardGroup = group.id;
          hideButton.innerHTML = icon("minus");
          slot.appendChild(hideButton);
        });
    });
  }

  function syncCardVisibilityUi() {
    if (!cardVisibilityReady) return;

    CARD_GROUPS.forEach((group) => {
      const grid = $(group.grid);
      if (!grid) return;
      const slots = $$(".card-slot", grid);
      const hiddenSet = new Set(hiddenCards[group.id] || []);

      slots.forEach((slot) => {
        const card = slot.querySelector(`.${group.cardClass}`);
        if (!card) return;
        const key = cardKey(card);
        const label = cardLabel(card);
        const hideButton = slot.querySelector(".card-hide-button");
        if (hideButton) {
          hideButton.dataset.hideCard = key;
          hideButton.dataset.cardGroup = group.id;
          hideButton.setAttribute("aria-label", t("cards.hideAria", { name: label }));
          hideButton.title = t("cards.hideTitle");
        }
        slot.hidden = hiddenSet.has(key);
      });

      if (group.kind === "chart") {
        const visibleCount = slots.filter((slot) => !slot.hidden).length;
        grid.classList.toggle("is-single", visibleCount === 1);
      }

      let rail = document.querySelector(
        `.card-hidden-rail[data-card-group="${group.id}"]`
      );
      if (!rail) {
        rail = document.createElement("div");
        rail.className = "card-hidden-rail";
        rail.dataset.cardGroup = group.id;
        grid.insertAdjacentElement("afterend", rail);
      }

      const hiddenSlots = slots.filter((slot) =>
        hiddenSet.has(cardKey(slot.querySelector(`.${group.cardClass}`)))
      );
      if (!hiddenSlots.length) {
        rail.hidden = true;
        rail.innerHTML = "";
        return;
      }

      rail.hidden = false;
      rail.setAttribute("role", "group");
      rail.setAttribute(
        "aria-label",
        t(group.kind === "chart" ? "cards.chartGroupAria" : "cards.groupAria")
      );
      rail.innerHTML = `
        <span class="card-hidden-label">${escapeHtml(t("cards.hiddenLabel"))}</span>
        ${hiddenSlots
          .map((slot) => {
            const card = slot.querySelector(`.${group.cardClass}`);
            const key = cardKey(card);
            const label = cardLabel(card);
            return `
              <button class="card-restore-chip" type="button" data-show-card="${escapeAttr(key)}" data-card-group="${group.id}" aria-label="${escapeAttr(t("cards.showAria", { name: label }))}" title="${escapeAttr(t("cards.showTitle"))}">
                ${icon("plus")}
                <span>${escapeHtml(label)}</span>
              </button>
            `;
          })
          .join("")}
      `;
    });
  }

  function hideSummaryCard(group, key) {
    if (!hiddenCards[group]) hiddenCards[group] = [];
    if (!hiddenCards[group].includes(key)) hiddenCards[group].push(key);
    persistHiddenCards();
    syncCardVisibilityUi();
    document
      .querySelector(
        `.card-hidden-rail[data-card-group="${group}"] [data-show-card="${key}"]`
      )
      ?.focus({ preventScroll: true });
  }

  function showSummaryCard(group, key) {
    hiddenCards[group] = (hiddenCards[group] || []).filter((id) => id !== key);
    persistHiddenCards();
    syncCardVisibilityUi();
    document
      .querySelector(
        `.card-hide-button[data-hide-card="${key}"][data-card-group="${group}"]`
      )
      ?.focus({ preventScroll: true });
  }

  function initializeCardVisibility() {
    hiddenCards = loadHiddenCards();
    ensureCardSlots();
    cardVisibilityReady = true;
    syncCardVisibilityUi();

    document.addEventListener("click", (event) => {
      const hideButton = event.target.closest("[data-hide-card]");
      if (hideButton) {
        event.preventDefault();
        hideSummaryCard(hideButton.dataset.cardGroup, hideButton.dataset.hideCard);
        return;
      }
      const showButton = event.target.closest("[data-show-card]");
      if (showButton) {
        event.preventDefault();
        showSummaryCard(showButton.dataset.cardGroup, showButton.dataset.showCard);
      }
    });
  }

  function renderSummary() {
    // Metric formulas are shared with the Income and Expenses dashboards.
    const now = new Date();
    const currentKey = monthKey(now);

    const currentExpenses = expenses.filter((entry) => entry.date.startsWith(currentKey));
    const currentIncomes = incomes.filter((entry) => entry.date.startsWith(currentKey));
    const currentExpenseTotal = sumAmounts(currentExpenses);
    const currentIncomeTotal = sumAmounts(currentIncomes);
    const currentNet = roundMoney(currentIncomeTotal - currentExpenseTotal);
    const savingsRate = currentIncomeTotal > 0 ? (currentNet / currentIncomeTotal) * 100 : null;
    const allIncomeTotal = sumAmounts(incomes);
    const allExpenseTotal = sumAmounts(expenses);
    const cashInHand = roundMoney(allIncomeTotal - allExpenseTotal);

    byId("hero-year").textContent = formatYear(now.getFullYear());
    byId("stat-income-total").textContent = formatMoney(currentIncomeTotal);
    byId("stat-expense-total").textContent = formatMoney(currentExpenseTotal);
    byId("stat-all-income").textContent = formatMoney(allIncomeTotal);
    byId("stat-cash-in-hand").textContent =
      cashInHand < 0
        ? `−${formatMoney(Math.abs(cashInHand))}`
        : formatMoney(cashInHand);
    byId("stat-cash-in-hand").classList.toggle("is-negative", cashInHand < 0);
    byId("stat-net-total").textContent = formatSignedMoney(currentNet);
    byId("stat-net-total").classList.toggle("is-negative", currentNet < 0);

    const savingsValue =
      savingsRate === null ? t("summary.notApplicable") : formatPercentValue(savingsRate);
    byId("stat-savings-rate").textContent = savingsValue;
    byId("stat-savings-rate").classList.toggle("is-negative", savingsRate !== null && savingsRate < 0);

    const meterFill = byId("savings-meter-fill");
    if (meterFill) {
      const meterValue =
        savingsRate === null ? 0 : Math.max(0, Math.min(100, savingsRate));
      meterFill.style.width = `${meterValue.toFixed(1)}%`;
      meterFill.classList.toggle("is-negative", savingsRate !== null && savingsRate < 0);
    }

    byId("nav-expense-count").textContent =
      expenses.length > 999 ? `${formatNumber(999)}+` : formatNumber(expenses.length);
    byId("nav-income-count").textContent =
      incomes.length > 999 ? `${formatNumber(999)}+` : formatNumber(incomes.length);
    syncStatCardPrivacy();
  }

  function calculateCategoryTotals(kind = "expense") {
    const totals = getCategoriesByKind(kind).map((category) => ({
      ...category,
      total: 0,
      count: 0,
    }));
    const byIdMap = new Map(totals.map((category) => [category.id, category]));
    const entries = kind === "income" ? incomes : expenses;
    const key = kind === "income" ? "sourceId" : "categoryId";

    entries.forEach((entry) => {
      const category = byIdMap.get(entry[key]);
      if (!category) return;
      category.total = roundMoney(category.total + entry.amount);
      category.count += 1;
    });

    return totals.sort((a, b) => b.total - a.total);
  }

  /* ---------------------------------------------------------
     Rendering — charts
     --------------------------------------------------------- */
  function niceAxisStep(maximum) {
    if (!Number.isFinite(maximum) || maximum <= 0) return 1;
    const rough = maximum / 4;
    const power = 10 ** Math.floor(Math.log10(rough));
    const normalized = rough / power;
    let nice = 10;
    [1, 1.5, 2, 2.5, 3, 4, 5].some((candidate) => {
      if (normalized <= candidate) {
        nice = candidate;
        return true;
      }
      return false;
    });
    return nice * power;
  }

  function renderMonthlyChart() {
    const chart = byId("monthly-chart");
    if (!chart) return;

    const now = new Date();
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
      return {
        key: monthKey(date),
        label: formatMonthName(date, "short"),
        fullLabel: formatMonthName(date),
        date,
        income: 0,
        expense: 0,
      };
    });

    incomes.forEach((entry) => {
      const bucket = months.find((month) => entry.date.startsWith(month.key));
      if (bucket) bucket.income = roundMoney(bucket.income + entry.amount);
    });
    expenses.forEach((entry) => {
      const bucket = months.find((month) => entry.date.startsWith(month.key));
      if (bucket) bucket.expense = roundMoney(bucket.expense + entry.amount);
    });

    const incomeTotal = roundMoney(months.reduce((sum, month) => sum + month.income, 0));
    const expenseTotal = roundMoney(months.reduce((sum, month) => sum + month.expense, 0));
    const netTotal = roundMoney(incomeTotal - expenseTotal);
    const maximum = Math.max(
      ...months.map((month) => Math.max(month.income, month.expense)),
      0
    );
    byId("six-month-total").textContent = formatSignedMoney(netTotal);

    if (!incomeTotal && !expenseTotal) {
      chart.classList.remove("has-data");
      chart.removeAttribute("role");
      chart.setAttribute("role", "img");
      chart.setAttribute("aria-label", t("chart.ariaEmptyFlow"));
      chart.innerHTML = `
        <div class="chart-empty">
          ${icon("chart")}
          <strong>${escapeHtml(t("chart.noFlow"))}</strong>
          <span>${escapeHtml(t("chart.flowAppears"))}</span>
        </div>
      `;
      return;
    }

    const currentMonthKey = monthKey(now);
    const summaryLabel = months
      .map(
        (month) =>
          `${month.fullLabel}: ${t("chart.income")} ${formatMoney(month.income)}, ${t("chart.expenses")} ${formatMoney(month.expense)}, ${t("chart.net")} ${formatSignedMoney(month.income - month.expense)}`
      )
      .join(", ");
    const axisStep = niceAxisStep(maximum);
    const axisMaximum = axisStep * 4;
    const axisTicks = [4, 3, 2, 1, 0].map((step) => step * axisStep);

    chart.setAttribute("role", "img");
    chart.setAttribute("aria-label", t("chart.ariaCashflow", { summary: summaryLabel }));
    chart.classList.add("has-data");

    chart.innerHTML = `
      <div class="bar-yaxis" aria-hidden="true">
        ${axisTicks.map((tick) => `<span>${formatCompactMoney(tick)}</span>`).join("")}
      </div>
      <div class="bar-grid" aria-hidden="true"></div>
      <div class="bar-bars" aria-hidden="true">
        ${months
          .map((month) => {
            const incomeHeight =
              month.income > 0 ? Math.max(4, (month.income / axisMaximum) * 100) : 0;
            const expenseHeight =
              month.expense > 0 ? Math.max(4, (month.expense / axisMaximum) * 100) : 0;
            const isCurrent = month.key === currentMonthKey;
            return `
              <div class="bar-col${isCurrent ? " is-current" : ""}" title="${escapeAttr(`${month.fullLabel}: ${t("chart.income")} ${formatMoney(month.income)} · ${t("chart.expenses")} ${formatMoney(month.expense)}`)}">
                <div class="bar-pair">
                  <div class="bar bar--income${month.income > 0 ? "" : " is-zero"}" style="--bar-height: ${incomeHeight.toFixed(2)}%"></div>
                  <div class="bar bar--expense${month.expense > 0 ? "" : " is-zero"}" style="--bar-height: ${expenseHeight.toFixed(2)}%"></div>
                </div>
                <span class="bar-month">${escapeHtml(month.label)}</span>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderCategoryChart() {
    const donut = byId("donut-chart");
    const legend = byId("category-legend");
    if (!donut || !legend) return;

    const isIncome = state.categoryChartMode === "income";
    const allData = isIncome ? calculateIncomeSourceTotals() : calculateCategoryTotals();
    const data = allData.filter((category) => category.total > 0);
    const total = isIncome ? sumAmounts(incomes) : sumAmounts(expenses);
    const unit = isIncome ? "income" : "expense";

    byId("category-chart-title").textContent = t(
      isIncome ? "chart.incomeBreakdown" : "chart.expenseBreakdown"
    );
    byId("category-chart-desc").textContent = t(
      isIncome ? "chart.incomeBreakdownDesc" : "chart.breakdownDesc"
    );
    byId("category-chart-note").textContent = t(
      isIncome ? "chart.incomeBreakdownNote" : "chart.breakdownNote"
    );

    $$("[data-category-chart]").forEach((button) => {
      const active = button.dataset.categoryChart === state.categoryChartMode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    if (!data.length || !total) {
      donut.classList.add("is-empty");
      donut.removeAttribute("aria-label");
      donut.innerHTML = `
        <div class="chart-empty">
          ${icon(isIncome ? "income" : "tag")}
          <strong>${escapeHtml(t(isIncome ? "chart.noIncome" : "chart.noSpending"))}</strong>
          <span>${escapeHtml(t(isIncome ? "chart.incomeAppears" : "chart.categoriesAppear"))}</span>
        </div>
      `;
      legend.innerHTML = "";
      legend.hidden = true;
      return;
    }

    donut.classList.remove("is-empty");
    legend.hidden = false;

    const segments = [];
    let offset = 0;

    data.forEach((category) => {
      const percentage = (category.total / total) * 100;
      const gap = data.length > 1 ? Math.min(0.8, percentage * 0.13) : 0;
      const dash = Math.max(percentage - gap, 0.35);
      segments.push(
        `<circle cx="60" cy="60" r="47" fill="none" stroke="${escapeAttr(category.color)}" stroke-width="12" pathLength="100" stroke-dasharray="${dash.toFixed(2)} ${(100 - dash).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}"></circle>`
      );
      offset += percentage;
    });

    const ariaSummary = data
      .map((category) => `${categoryDisplayName(category)}: ${formatMoney(category.total)}`)
      .join(". ");

    donut.innerHTML = `
      <svg viewBox="0 0 120 120" role="img" aria-label="${escapeAttr(t(isIncome ? "chart.ariaIncomeCategory" : "chart.ariaCategory", { summary: ariaSummary }))}">
        <circle cx="60" cy="60" r="47" fill="none" style="stroke: var(--line)" stroke-width="12"></circle>
        ${segments.join("")}
      </svg>
      <div class="donut-center">
        <strong>${formatCompactMoney(total)}</strong>
        <span>${escapeHtml(t("chart.donutAllTime"))}</span>
      </div>
    `;

    legend.innerHTML = data
      .map((category) => {
        const averageForEntry = category.count ? category.total / category.count : 0;
        return `
          <li class="legend-row" style="--cat-color: ${escapeAttr(category.color)}">
            <span class="legend-swatch" aria-hidden="true"></span>
            <div class="legend-copy">
              <span class="legend-name">${escapeHtml(categoryDisplayName(category))}</span>
              <span class="legend-meta">${escapeHtml(t("chart.legendMeta", { count: countLabel(category.count, unit), avg: formatMoney(averageForEntry) }))}</span>
            </div>
            <span class="legend-amount">${formatMoney(category.total)}</span>
          </li>
        `;
      })
      .join("");
  }

  /* ---------------------------------------------------------
     Rendering — filters, table, and empty states
     --------------------------------------------------------- */
  function sortEntriesByMode(entries, sortMode) {
    const list = [...entries];
    if (sortMode === "amount-desc") {
      return list.sort(
        (a, b) => b.amount - a.amount || compareExpensesDescending(a, b)
      );
    }
    if (sortMode === "amount-asc") {
      return list.sort(
        (a, b) => a.amount - b.amount || compareExpensesDescending(a, b)
      );
    }
    if (sortMode === "date-asc") {
      return list.sort((a, b) => compareExpensesDescending(b, a));
    }
    return list.sort(compareExpensesDescending);
  }

  function matchesTransactionSearch(entry, category, term) {
    if (!term) return true;
    const haystack = [
      entry.description,
      category ? category.name : "",
      category ? categoryDisplayName(category) : "",
      entry.amount,
      entry.date,
    ]
      .join(" ")
      .toLocaleLowerCase();
    return haystack.includes(term);
  }

  function getFilteredExpenses() {
    const minimum = parseAmountInput(state.filters.min);
    const maximum = parseAmountInput(state.filters.max);
    const from = state.filters.from;
    const to = state.filters.to;
    const term = state.expenseSearch.trim().toLocaleLowerCase();

    const filtered = expenses.filter((entry) => {
      if (state.filters.category !== "all" && entry.categoryId !== state.filters.category) return false;
      if (from && entry.date < from) return false;
      if (to && entry.date > to) return false;
      if (minimum !== null && entry.amount < minimum) return false;
      if (maximum !== null && entry.amount > maximum) return false;
      return matchesTransactionSearch(entry, getCategory(entry.categoryId), term);
    });

    return sortEntriesByMode(filtered, state.expenseSort);
  }

  function renderFilterCategories() {
    const select = byId("filter-category");
    if (!select) return;

    const expenseCategories = getCategoriesByKind("expense");
    const selected = expenseCategories.some(
      (category) => category.id === state.filters.category
    )
      ? state.filters.category
      : "all";

    state.filters.category = selected;
    select.innerHTML = `
      <option value="all">${escapeHtml(t("filters.allCategories"))}</option>
      ${expenseCategories
        .map(
          (category) =>
            `<option value="${escapeAttr(category.id)}">${escapeHtml(
              category.archived
                ? t("category.archivedOption", { name: categoryDisplayName(category) })
                : categoryDisplayName(category)
            )}</option>`
        )
        .join("")}
    `;
    select.value = selected;
  }

  function renderTransactions() {
    const filtered = getFilteredExpenses();
    const body = byId("expense-table-body");
    const tableScroll = byId("table-scroll");
    const empty = byId("expense-empty");
    const emptyTitle = byId("empty-title");
    const emptyCopy = byId("empty-copy");
    const emptyAction = byId("empty-action");
    const emptyArtUse = $("#empty-art use");
    const resultCount = byId("result-count");
    const filterSummary = byId("filter-summary");
    const clearButton = byId("clear-filters");
    const pageInfo = byId("expense-page-info");
    const pagePrevious = byId("expense-page-prev");
    const pageNext = byId("expense-page-next");
    const exportButton = byId("export-expenses-csv");

    const filteredTotal = sumAmounts(filtered);
    const active = filtersAreActive();
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    state.expensePage = Math.min(Math.max(1, state.expensePage), totalPages);
    const pageStart = (state.expensePage - 1) * PAGE_SIZE;
    const pageEntries = filtered.slice(pageStart, pageStart + PAGE_SIZE);

    clearButton.disabled = !active;
    clearButton.classList.toggle("is-active", active);
    exportButton.disabled = !filtered.length;
    pageInfo.textContent = t("pagination.page", {
      page: formatNumber(state.expensePage),
      pages: formatNumber(totalPages),
    });
    pagePrevious.disabled = state.expensePage <= 1;
    pageNext.disabled = state.expensePage >= totalPages;

    resultCount.textContent = active
      ? t("ledger.resultCountFiltered", {
          filtered: formatNumber(filtered.length),
          total: formatNumber(expenses.length),
        })
      : countLabel(expenses.length, "entry");

    filterSummary.textContent = t(
      active ? "ledger.filterSummaryFiltered" : "ledger.filterSummaryAll",
      {
        count: countLabel(filtered.length, "entry"),
        total: formatMoney(filteredTotal),
      }
    );

    if (!filtered.length) {
      tableScroll.hidden = true;
      empty.hidden = false;

      if (!expenses.length) {
        emptyTitle.textContent = t("ledger.emptyTitleBlank");
        emptyCopy.textContent = t("ledger.emptyCopyBlank");
        emptyAction.textContent = t("ledger.emptyAdd");
        emptyAction.dataset.action = "add";
        emptyArtUse.setAttribute("href", "#i-receipt");
      } else {
        emptyTitle.textContent = t("ledger.emptyTitleNoMatches");
        emptyCopy.textContent = t("ledger.emptyCopyNoMatches");
        emptyAction.textContent = t("ledger.emptyClear");
        emptyAction.dataset.action = "clear";
        emptyArtUse.setAttribute("href", "#i-alert");
      }

      body.innerHTML = "";
      return;
    }

    tableScroll.hidden = false;
    empty.hidden = true;

    body.innerHTML = pageEntries
      .map((entry) => {
        const category = getCategory(entry.categoryId);
        const date = formatDateParts(entry.date);
        const categoryName = category ? categoryDisplayName(category) : t("expense.uncategorized");
        const categoryColor = category ? category.color : "#877f73";
        return `
          <tr>
            <td class="cell-date">
              <time datetime="${escapeAttr(entry.date)}">
                <span class="date-main">${date.day} ${date.month}</span>
                <span class="date-year">${date.year}</span>
              </time>
            </td>
            <td class="cell-desc">
              <span class="expense-description" title="${escapeAttr(entry.description)}">${escapeHtml(entry.description)}</span>
            </td>
            <td class="cell-category">
              <span class="category-chip" style="--cat-color: ${escapeAttr(categoryColor)}">
                <span class="category-chip-icon" aria-hidden="true">${categoryIconMarkup(category ? category.icon : "tag")}</span>
                <span class="category-chip-name">${escapeHtml(categoryName)}</span>
              </span>
            </td>
            <td class="cell-amount">
              <span class="expense-amount">${formatMoney(entry.amount)}</span>
            </td>
            <td class="cell-actions">
              <div class="row-actions">
                <button class="icon-button" type="button" data-edit-expense="${escapeAttr(entry.id)}" aria-label="${escapeAttr(t("expense.editAria", { name: entry.description }))}" title="${escapeAttr(t("expense.editTitle"))}">
                  ${icon("pencil")}
                </button>
                <button class="icon-button" type="button" data-duplicate-expense="${escapeAttr(entry.id)}" aria-label="${escapeAttr(t("expense.duplicateAria", { name: entry.description }))}" title="${escapeAttr(t("expense.duplicate"))}">
                  ${icon("copy")}
                </button>
                <button class="icon-button icon-button--danger" type="button" data-delete-expense="${escapeAttr(entry.id)}" aria-label="${escapeAttr(t("expense.deleteAria", { name: entry.description }))}" title="${escapeAttr(t("expense.deleteTitle"))}">
                  ${icon("trash")}
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  /* ---------------------------------------------------------
     Rendering — expense dashboard
     --------------------------------------------------------- */
  function buildExpenseMonthBuckets(entries) {
    const from = isValidISODate(state.filters.from) ? parseISODate(state.filters.from) : null;
    const to = isValidISODate(state.filters.to) ? parseISODate(state.filters.to) : null;
    const sortedDates = entries.map((entry) => entry.date).sort();
    let start = from ? new Date(from.getFullYear(), from.getMonth(), 1) : null;
    let end = to ? new Date(to.getFullYear(), to.getMonth(), 1) : null;

    if (!from && !to) {
      if (!sortedDates.length) return [];
      const first = parseISODate(sortedDates[0]);
      const last = parseISODate(sortedDates[sortedDates.length - 1]);
      start = new Date(first.getFullYear(), first.getMonth(), 1);
      end = new Date(last.getFullYear(), last.getMonth(), 1);
    } else {
      if (!start) {
        start = sortedDates.length
          ? (() => {
              const date = parseISODate(sortedDates[0]);
              return new Date(date.getFullYear(), date.getMonth(), 1);
            })()
          : new Date();
      }
      if (!end) {
        end = sortedDates.length
          ? (() => {
              const date = parseISODate(sortedDates[sortedDates.length - 1]);
              return new Date(date.getFullYear(), date.getMonth(), 1);
            })()
          : new Date();
      }
    }

    if (start > end) return [];

    const buckets = [];
    const cursor = new Date(start.getFullYear(), start.getMonth(), 1);
    while (cursor <= end) {
      buckets.push({
        key: monthKey(cursor),
        label: formatMonthName(cursor, "short"),
        fullLabel: formatMonthName(cursor),
        total: 0,
        count: 0,
      });
      cursor.setMonth(cursor.getMonth() + 1);
    }

    const byKey = new Map(buckets.map((bucket) => [bucket.key, bucket]));
    entries.forEach((entry) => {
      const bucket = byKey.get(entry.date.slice(0, 7));
      if (!bucket) return;
      bucket.total = roundMoney(bucket.total + entry.amount);
      bucket.count += 1;
    });

    return buckets;
  }

  function renderExpenseSummaryCards(entries) {
    const total = sumAmounts(entries);
    const currentKey = monthKey(new Date());
    const thisMonth = sumAmounts(
      entries.filter((entry) => entry.date.startsWith(currentKey))
    );
    const average = entries.length ? total / entries.length : 0;
    const largest = entries.reduce((maximum, entry) => Math.max(maximum, entry.amount), 0);

    byId("expense-total-value").textContent = formatMoney(total);
    byId("expense-month-value").textContent = formatMoney(thisMonth);
    byId("expense-average-value").textContent = formatMoney(average);
    byId("expense-largest-value").textContent = formatMoney(largest);
  }

  function renderExpenseMonthChart(entries) {
    const chart = byId("expense-month-chart");
    if (!chart) return;
    const months = buildExpenseMonthBuckets(entries);
    const total = roundMoney(months.reduce((sum, month) => sum + month.total, 0));
    byId("expense-month-total").textContent = formatMoney(total);

    if (!months.length || !total) {
      chart.classList.remove("has-data");
      chart.style.minWidth = "";
      chart.setAttribute("role", "img");
      chart.setAttribute("aria-label", t("expense.emptyChart"));
      chart.innerHTML = `
        <div class="chart-empty">
          ${icon("chart")}
          <strong>${escapeHtml(t("expense.emptyChart"))}</strong>
          <span>${escapeHtml(t("expense.emptyChartCopy"))}</span>
        </div>
      `;
      return;
    }

    const axisStep = niceAxisStep(Math.max(...months.map((month) => month.total)));
    const axisMaximum = axisStep * 4;
    const axisTicks = [4, 3, 2, 1, 0].map((step) => step * axisStep);
    const currentKey = monthKey(new Date());
    const summary = months
      .map((month) => `${month.fullLabel}: ${formatMoney(month.total)}`)
      .join(", ");

    chart.classList.add("has-data");
    chart.style.minWidth = `${Math.max(320, months.length * 58)}px`;
    chart.setAttribute("role", "img");
    chart.setAttribute("aria-label", t("expense.byMonthAria", { summary }));
    chart.innerHTML = `
      <div class="bar-yaxis" aria-hidden="true">
        ${axisTicks.map((tick) => `<span>${formatCompactMoney(tick)}</span>`).join("")}
      </div>
      <div class="bar-grid" aria-hidden="true"></div>
      <div class="bar-bars" aria-hidden="true" style="grid-template-columns: repeat(${months.length}, minmax(34px, 1fr));">
        ${months
          .map((month) => {
            const height =
              month.total > 0 ? Math.max(4, (month.total / axisMaximum) * 100) : 0;
            return `
              <div class="bar-col${month.key === currentKey ? " is-current" : ""}" title="${escapeAttr(`${month.fullLabel}: ${formatMoney(month.total)}`)}">
                <span class="bar-amount">${formatCompactMoney(month.total)}</span>
                <div class="bar-track">
                  <div class="bar bar--expense${month.total > 0 ? "" : " is-zero"}" style="--bar-height: ${height.toFixed(2)}%"></div>
                </div>
                <span class="bar-month">${escapeHtml(month.label)}</span>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderExpenseDailyChart(entries) {
    const chart = byId("expense-daily-chart");
    const description = byId("expense-daily-desc");
    if (!chart || !description) return;

    const now = new Date();
    const focusDate = isValidISODate(state.filters.to)
      ? parseISODate(state.filters.to)
      : isValidISODate(state.filters.from)
        ? parseISODate(state.filters.from)
        : now;
    const focusKey = monthKey(focusDate);
    const daysInMonth = new Date(
      focusDate.getFullYear(),
      focusDate.getMonth() + 1,
      0
    ).getDate();
    const dailyTotals = Array.from({ length: daysInMonth }, () => 0);

    entries.forEach((entry) => {
      if (!entry.date.startsWith(focusKey)) return;
      const day = Number(entry.date.slice(8, 10));
      if (day >= 1 && day <= daysInMonth) {
        dailyTotals[day - 1] = roundMoney(dailyTotals[day - 1] + entry.amount);
      }
    });

    const total = roundMoney(dailyTotals.reduce((sum, amount) => sum + amount, 0));
    byId("expense-daily-total").textContent = formatMoney(total);
    description.textContent = t("expense.dailyDescFor", {
      month: formatMonthName(focusDate),
    });

    if (!total) {
      chart.classList.remove("has-data");
      chart.setAttribute("role", "img");
      chart.setAttribute("aria-label", t("expense.emptyChart"));
      chart.innerHTML = `
        <div class="chart-empty">
          ${icon("chart")}
          <strong>${escapeHtml(t("expense.emptyChart"))}</strong>
          <span>${escapeHtml(t("expense.emptyChartCopy"))}</span>
        </div>
      `;
      return;
    }

    const axisStep = niceAxisStep(Math.max(...dailyTotals));
    const axisMaximum = axisStep * 4;
    const axisTicks = [4, 3, 2, 1, 0].map((step) => step * axisStep);
    const currentDay =
      monthKey(now) === focusKey ? Number(todayISO().slice(8, 10)) : null;
    const summary = dailyTotals
      .map((amount, index) =>
        amount
          ? `${formatDateFull(`${focusKey}-${pad(index + 1)}`)}: ${formatMoney(amount)}`
          : null
      )
      .filter(Boolean)
      .join(", ");

    chart.classList.add("has-data");
    chart.setAttribute("role", "img");
    chart.setAttribute("aria-label", t("expense.dailyAria", {
      month: formatMonthName(focusDate),
      summary,
    }));
    chart.innerHTML = `
      <div class="bar-yaxis" aria-hidden="true">
        ${axisTicks.map((tick) => `<span>${formatCompactMoney(tick)}</span>`).join("")}
      </div>
      <div class="bar-grid" aria-hidden="true"></div>
      <div class="bar-bars" aria-hidden="true" style="grid-template-columns: repeat(${daysInMonth}, minmax(0, 1fr));">
        ${dailyTotals
          .map((amount, index) => {
            const day = index + 1;
            const height = amount > 0 ? Math.max(4, (amount / axisMaximum) * 100) : 0;
            const showLabel = day === 1 || day % 5 === 0 || day === daysInMonth;
            return `
              <div class="bar-col${currentDay === day ? " is-current" : ""}" title="${escapeAttr(`${formatDateFull(`${focusKey}-${pad(day)}`)}: ${formatMoney(amount)}`)}">
                <div class="bar-track">
                  <div class="bar bar--expense${amount > 0 ? "" : " is-zero"}" style="--bar-height: ${height.toFixed(2)}%"></div>
                </div>
                <span class="bar-month">${showLabel ? formatNumber(day) : ""}</span>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderExpenseDashboard() {
    const entries = getFilteredExpenses();
    renderExpenseSummaryCards(entries);
    renderExpenseMonthChart(entries);
    renderExpenseDailyChart(entries);
  }

  /* ---------------------------------------------------------
     Rendering — income
     --------------------------------------------------------- */
  function getFilteredIncomes() {
    const minimum = parseAmountInput(state.incomeFilters.min);
    const maximum = parseAmountInput(state.incomeFilters.max);
    const from = state.incomeFilters.from;
    const to = state.incomeFilters.to;
    const term = state.incomeSearch.trim().toLocaleLowerCase();

    const filtered = incomes.filter((entry) => {
      if (state.incomeFilters.source !== "all" && entry.sourceId !== state.incomeFilters.source) {
        return false;
      }
      if (from && entry.date < from) return false;
      if (to && entry.date > to) return false;
      if (minimum !== null && entry.amount < minimum) return false;
      if (maximum !== null && entry.amount > maximum) return false;
      return matchesTransactionSearch(
        entry,
        getIncomeCategory(entry.sourceId),
        term
      );
    });

    return sortEntriesByMode(filtered, state.incomeSort);
  }

  function renderIncomeFilterSources() {
    const select = byId("income-filter-source");
    if (!select) return;

    const sources = getCategoriesByKind("income");
    const selected = sources.some((source) => source.id === state.incomeFilters.source)
      ? state.incomeFilters.source
      : "all";

    state.incomeFilters.source = selected;
    select.innerHTML = `
      <option value="all">${escapeHtml(t("income.allSources"))}</option>
      ${sources
        .map(
          (source) =>
            `<option value="${escapeAttr(source.id)}">${escapeHtml(
              source.archived
                ? t("category.archivedOption", { name: categoryDisplayName(source) })
                : categoryDisplayName(source)
            )}</option>`
        )
        .join("")}
    `;
    select.value = selected;
  }

  function renderIncomes() {
    const filtered = getFilteredIncomes();
    const body = byId("income-table-body");
    const tableScroll = byId("income-table-scroll");
    const empty = byId("income-empty");
    const emptyTitle = byId("income-empty-title");
    const emptyCopy = byId("income-empty-copy");
    const emptyAction = byId("income-empty-action");
    const emptyArtUse = $("#income-empty-art use");
    const resultCount = byId("income-result-count");
    const filterSummary = byId("income-filter-summary");
    const clearButton = byId("income-clear-filters");
    const pageInfo = byId("income-page-info");
    const pagePrevious = byId("income-page-prev");
    const pageNext = byId("income-page-next");
    const exportButton = byId("export-incomes-csv");

    const filteredTotal = sumAmounts(filtered);
    const active = hasActiveIncomeFilters();
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    state.incomePage = Math.min(Math.max(1, state.incomePage), totalPages);
    const pageStart = (state.incomePage - 1) * PAGE_SIZE;
    const pageEntries = filtered.slice(pageStart, pageStart + PAGE_SIZE);

    clearButton.disabled = !active;
    clearButton.classList.toggle("is-active", active);
    exportButton.disabled = !filtered.length;
    pageInfo.textContent = t("pagination.page", {
      page: formatNumber(state.incomePage),
      pages: formatNumber(totalPages),
    });
    pagePrevious.disabled = state.incomePage <= 1;
    pageNext.disabled = state.incomePage >= totalPages;

    resultCount.textContent = active
      ? t("income.resultCountFiltered", {
          filtered: formatNumber(filtered.length),
          total: formatNumber(incomes.length),
        })
      : countLabel(incomes.length, "income");

    filterSummary.textContent = t(
      active ? "income.filterSummaryFiltered" : "income.filterSummary",
      {
        count: countLabel(filtered.length, "income"),
        total: formatMoney(filteredTotal),
      }
    );

    if (!filtered.length) {
      tableScroll.hidden = true;
      empty.hidden = false;

      if (!incomes.length) {
        emptyTitle.textContent = t("income.emptyTitle");
        emptyCopy.textContent = t("income.emptyCopy");
        emptyAction.textContent = t("income.add");
        emptyAction.dataset.action = "add";
        emptyArtUse.setAttribute("href", "#i-income");
      } else {
        emptyTitle.textContent = t("income.emptyFilteredTitle");
        emptyCopy.textContent = t("income.emptyFilteredCopy");
        emptyAction.textContent = t("income.emptyClear");
        emptyAction.dataset.action = "clear";
        emptyArtUse.setAttribute("href", "#i-alert");
      }

      body.innerHTML = "";
      return;
    }

    tableScroll.hidden = false;
    empty.hidden = true;

    body.innerHTML = pageEntries
      .map((entry) => {
        const source = getIncomeSource(entry.sourceId);
        const date = formatDateParts(entry.date);
        return `
          <tr>
            <td class="cell-date">
              <time datetime="${escapeAttr(entry.date)}">
                <span class="date-main">${date.day} ${date.month}</span>
                <span class="date-year">${date.year}</span>
              </time>
            </td>
            <td class="cell-desc">
              <span class="expense-description" title="${escapeAttr(entry.description)}">${escapeHtml(entry.description)}</span>
            </td>
            <td class="cell-category">
              <span class="category-chip income-source-chip" style="--cat-color: ${escapeAttr(source.color)}">
                <span class="category-chip-icon" aria-hidden="true">${incomeSourceIconMarkup(entry.sourceId)}</span>
                <span class="category-chip-name">${escapeHtml(incomeSourceName(source))}</span>
              </span>
            </td>
            <td class="cell-amount">
              <span class="expense-amount income-amount">+${formatMoney(entry.amount)}</span>
            </td>
            <td class="cell-actions">
              <div class="row-actions">
                <button class="icon-button" type="button" data-edit-income="${escapeAttr(entry.id)}" aria-label="${escapeAttr(t("income.editAria", { name: entry.description }))}" title="${escapeAttr(t("income.editTitle"))}">
                  ${icon("pencil")}
                </button>
                <button class="icon-button" type="button" data-duplicate-income="${escapeAttr(entry.id)}" aria-label="${escapeAttr(t("income.duplicateAria", { name: entry.description }))}" title="${escapeAttr(t("income.duplicate"))}">
                  ${icon("copy")}
                </button>
                <button class="icon-button icon-button--danger" type="button" data-delete-income="${escapeAttr(entry.id)}" aria-label="${escapeAttr(t("income.deleteAria", { name: entry.description }))}" title="${escapeAttr(t("income.deleteTitle"))}">
                  ${icon("trash")}
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function duplicateExpense(expenseId) {
    const source = expenses.find((entry) => entry.id === expenseId);
    if (!source) return;
    expenses = [
      ...expenses,
      {
        ...source,
        id: uid("expense"),
        createdAt: new Date().toISOString(),
      },
    ];
    state.expensePage = 1;
    persistExpenses();
    renderApp();
    showToast(t("expense.duplicated"));
  }

  function duplicateIncome(incomeId) {
    const source = incomes.find((entry) => entry.id === incomeId);
    if (!source) return;
    incomes = [
      ...incomes,
      {
        ...source,
        id: uid("income"),
        createdAt: new Date().toISOString(),
      },
    ];
    state.incomePage = 1;
    persistIncomes();
    renderApp();
    showToast(t("income.duplicated"));
  }

  function csvCell(value) {
    return `"${String(value ?? "").replace(/"/g, '""')}"`;
  }

  function exportTransactionsCsv(kind) {
    const isIncome = kind === "income";
    const entries = isIncome ? getFilteredIncomes() : getFilteredExpenses();
    if (!entries.length) {
      showToast(t("csv.empty"));
      return;
    }

    const rows = [["date", "description", "category", "amount"]];
    const headers = [
      t("csv.date"),
      t("csv.description"),
      t("csv.category"),
      t("csv.amount"),
    ];
    rows[0] = headers;
    entries.forEach((entry) => {
      const category = isIncome
        ? getIncomeCategory(entry.sourceId)
        : getCategory(entry.categoryId);
      rows.push([
        entry.date,
        entry.description,
        category ? categoryDisplayName(category) : t("expense.uncategorized"),
        entry.amount.toFixed(2),
      ]);
    });

    const csv = `\uFEFF${rows
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n")}`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hisab-khata-${kind}-${todayISO()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    showToast(t("csv.exported"));
  }

  function buildIncomeMonthBuckets(entries) {
    const now = new Date();
    const from = isValidISODate(state.incomeFilters.from)
      ? parseISODate(state.incomeFilters.from)
      : null;
    const to = isValidISODate(state.incomeFilters.to)
      ? parseISODate(state.incomeFilters.to)
      : null;
    const sortedDates = entries.map((entry) => entry.date).sort();
    let start = from ? new Date(from.getFullYear(), from.getMonth(), 1) : null;
    let end = to ? new Date(to.getFullYear(), to.getMonth(), 1) : null;

    if (!from && !to) {
      if (!sortedDates.length) return [];
      const first = parseISODate(sortedDates[0]);
      const last = parseISODate(sortedDates[sortedDates.length - 1]);
      start = new Date(first.getFullYear(), first.getMonth(), 1);
      end = new Date(last.getFullYear(), last.getMonth(), 1);
    } else {
      if (!start) {
        start = sortedDates.length
          ? (() => {
              const date = parseISODate(sortedDates[0]);
              return new Date(date.getFullYear(), date.getMonth(), 1);
            })()
          : new Date(now.getFullYear(), now.getMonth() - 5, 1);
      }
      if (!end) {
        end = sortedDates.length
          ? (() => {
              const date = parseISODate(sortedDates[sortedDates.length - 1]);
              return new Date(date.getFullYear(), date.getMonth(), 1);
            })()
          : new Date(now.getFullYear(), now.getMonth(), 1);
      }
    }

    if (start > end) return [];

    const buckets = [];
    const cursor = new Date(start.getFullYear(), start.getMonth(), 1);
    while (cursor <= end) {
      buckets.push({
        key: monthKey(cursor),
        label: formatMonthName(cursor, "short"),
        fullLabel: formatMonthName(cursor),
        total: 0,
        count: 0,
      });
      cursor.setMonth(cursor.getMonth() + 1);
    }

    const byKey = new Map(buckets.map((bucket) => [bucket.key, bucket]));
    entries.forEach((entry) => {
      const bucket = byKey.get(entry.date.slice(0, 7));
      if (!bucket) return;
      bucket.total = roundMoney(bucket.total + entry.amount);
      bucket.count += 1;
    });

    return buckets;
  }

  function renderIncomeSummaryCards(entries) {
    const total = sumAmounts(entries);
    const currentKey = monthKey(new Date());
    const thisMonth = sumAmounts(
      entries.filter((entry) => entry.date.startsWith(currentKey))
    );
    const average = entries.length ? total / entries.length : 0;
    const largest = entries.reduce((maximum, entry) => Math.max(maximum, entry.amount), 0);

    byId("income-total-value").textContent = formatMoney(total);
    byId("income-month-value").textContent = formatMoney(thisMonth);
    byId("income-average-value").textContent = formatMoney(average);
    byId("income-largest-value").textContent = formatMoney(largest);
  }

  function renderIncomeMonthChart(entries) {
    const chart = byId("income-month-chart");
    if (!chart) return;
    const months = buildIncomeMonthBuckets(entries);
    const total = roundMoney(months.reduce((sum, month) => sum + month.total, 0));
    byId("income-month-total").textContent = formatMoney(total);

    if (!months.length || !total) {
      chart.classList.remove("has-data");
      chart.style.minWidth = "";
      chart.setAttribute("role", "img");
      chart.setAttribute("aria-label", t("income.emptyChart"));
      chart.innerHTML = `
        <div class="chart-empty">
          ${icon("chart")}
          <strong>${escapeHtml(t("income.emptyChart"))}</strong>
          <span>${escapeHtml(t("income.emptyChartCopy"))}</span>
        </div>
      `;
      return;
    }

    const axisStep = niceAxisStep(Math.max(...months.map((month) => month.total)));
    const axisMaximum = axisStep * 4;
    const axisTicks = [4, 3, 2, 1, 0].map((step) => step * axisStep);
    const currentKey = monthKey(new Date());
    const summary = months
      .map((month) => `${month.fullLabel}: ${formatMoney(month.total)}`)
      .join(", ");

    chart.classList.add("has-data");
    chart.style.minWidth = `${Math.max(320, months.length * 58)}px`;
    chart.setAttribute("role", "img");
    chart.setAttribute("aria-label", t("income.byMonthAria", { summary }));
    chart.innerHTML = `
      <div class="bar-yaxis" aria-hidden="true">
        ${axisTicks.map((tick) => `<span>${formatCompactMoney(tick)}</span>`).join("")}
      </div>
      <div class="bar-grid" aria-hidden="true"></div>
      <div class="bar-bars" aria-hidden="true" style="grid-template-columns: repeat(${months.length}, minmax(34px, 1fr));">
        ${months
          .map((month) => {
            const height =
              month.total > 0 ? Math.max(4, (month.total / axisMaximum) * 100) : 0;
            return `
              <div class="bar-col${month.key === currentKey ? " is-current" : ""}" title="${escapeAttr(`${month.fullLabel}: ${formatMoney(month.total)}`)}">
                <span class="bar-amount">${formatCompactMoney(month.total)}</span>
                <div class="bar-track">
                  <div class="bar bar--income${month.total > 0 ? "" : " is-zero"}" style="--bar-height: ${height.toFixed(2)}%"></div>
                </div>
                <span class="bar-month">${escapeHtml(month.label)}</span>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderIncomeTrendChart(entries) {
    const container = byId("income-trend-chart");
    if (!container) return;
    const months = buildIncomeMonthBuckets(entries);
    const total = roundMoney(months.reduce((sum, month) => sum + month.total, 0));

    if (!months.length || !total) {
      container.innerHTML = `
        <div class="chart-empty">
          ${icon("chart")}
          <strong>${escapeHtml(t("income.emptyChart"))}</strong>
          <span>${escapeHtml(t("income.emptyChartCopy"))}</span>
        </div>
      `;
      return;
    }

    const width = Math.max(640, months.length * 62);
    const height = 220;
    const left = 50;
    const right = 16;
    const top = 14;
    const bottom = 30;
    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;
    const maximum = Math.max(...months.map((month) => month.total));
    const step = niceAxisStep(maximum);
    const axisMaximum = step * 4;
    const ticks = [4, 3, 2, 1, 0].map((index) => index * step);
    const points = months.map((month, index) => ({
      x: months.length === 1 ? left + plotWidth / 2 : left + (index * plotWidth) / (months.length - 1),
      y: top + (1 - month.total / axisMaximum) * plotHeight,
      month,
    }));
    const baseline = top + plotHeight;
    const linePoints = points.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
    const areaPath = `M ${points[0].x.toFixed(1)} ${baseline} L ${points
      .map((point) => `${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
      .join(" L ")} L ${points[points.length - 1].x.toFixed(1)} ${baseline} Z`;
    const labelStep = Math.max(1, Math.ceil(months.length / 8));
    const summary = months
      .map((month) => `${month.fullLabel}: ${formatMoney(month.total)}`)
      .join(", ");

    const grid = ticks
      .map((tick, index) => {
        const y = top + (index / 4) * plotHeight;
        return `
          <line class="trend-grid" x1="${left}" x2="${width - right}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"></line>
          <text class="trend-label" x="${left - 7}" y="${(y + 3).toFixed(1)}" text-anchor="end">${formatCompactMoney(tick)}</text>
        `;
      })
      .join("");

    const labels = points
      .map((point, index) => {
        if (index % labelStep !== 0 && index !== points.length - 1) return "";
        return `<text class="trend-label" x="${point.x.toFixed(1)}" y="${height - 8}" text-anchor="middle">${escapeHtml(point.month.label)}</text>`;
      })
      .join("");

    const dots = points
      .map(
        (point) =>
          `<circle class="trend-dot" cx="${point.x.toFixed(1)}" cy="${point.y.toFixed(1)}" r="3"></circle>`
      )
      .join("");

    container.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" style="min-width: ${Math.max(560, width)}px" role="img" aria-label="${escapeAttr(t("income.trendAria", { summary }))}">
        ${grid}
        <path class="trend-area" d="${areaPath}"></path>
        <polyline class="trend-line" points="${linePoints}"></polyline>
        ${dots}
        ${labels}
      </svg>
    `;
  }

  function renderIncomeDashboard() {
    const entries = getFilteredIncomes();
    renderIncomeSummaryCards(entries);
    renderIncomeMonthChart(entries);
    renderIncomeTrendChart(entries);
  }

  function hasActiveIncomeFilters() {
    if (state.incomeSearch.trim() !== "") return true;
    return Object.values(state.incomeFilters).some((value) => {
      if (value === "all") return false;
      return String(value).trim() !== "";
    });
  }

  function syncIncomeFiltersFromForm() {
    state.incomeFilters = {
      source: byId("income-filter-source").value || "all",
      preset: byId("income-filter-preset").value || "all",
      from: byId("income-filter-from").value,
      to: byId("income-filter-to").value,
      min: byId("income-filter-min").value,
      max: byId("income-filter-max").value,
    };
  }

  function clearIncomeFilters(options = {}) {
    state.incomeFilters = { source: "all", preset: "all", from: "", to: "", min: "", max: "" };
    state.incomeSearch = "";
    state.incomeSort = "date-desc";
    state.incomePage = 1;
    byId("income-filter-source").value = "all";
    byId("income-filter-preset").value = "all";
    byId("income-filter-from").value = "";
    byId("income-filter-to").value = "";
    byId("income-filter-min").value = "";
    byId("income-filter-max").value = "";
    byId("income-search").value = "";
    byId("income-sort").value = "date-desc";
    renderIncomes();
    renderIncomeDashboard();

    if (options.focus) byId("income-filter-source").focus();
  }

  /* ---------------------------------------------------------
     Rendering — recent activity
     --------------------------------------------------------- */
  function renderRecentTransactions() {
    const body = byId("recent-table-body");
    const tableScroll = byId("recent-table-scroll");
    const empty = byId("recent-empty");
    const count = byId("recent-count");
    if (!body || !tableScroll || !empty || !count) return;

    const recent = [
      ...expenses.map((entry) => ({ ...entry, kind: "expense" })),
      ...incomes.map((entry) => ({ ...entry, kind: "income" })),
    ]
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) ||
          String(b.createdAt).localeCompare(String(a.createdAt))
      )
      .slice(0, 5);

    count.textContent = countLabel(recent.length, "transaction");

    if (!recent.length) {
      tableScroll.hidden = true;
      empty.hidden = false;
      body.innerHTML = "";
      return;
    }

    tableScroll.hidden = false;
    empty.hidden = true;

    body.innerHTML = recent
      .map((entry) => {
        const isIncome = entry.kind === "income";
        const date = formatDateParts(entry.date);
        const typeLabel = t(isIncome ? "recent.incomeType" : "recent.expenseType");
        const amount = isIncome
          ? `+${formatMoney(entry.amount)}`
          : `−${formatMoney(entry.amount)}`;
        return `
          <tr class="recent-row">
            <td class="recent-date">
              <time datetime="${escapeAttr(entry.date)}" title="${escapeAttr(formatDateFull(entry.date))}">${date.day} ${date.month}</time>
            </td>
            <td class="recent-description" title="${escapeAttr(entry.description)}">${escapeHtml(entry.description)}</td>
            <td class="recent-type">
              <span class="type-pill type-pill--${isIncome ? "income" : "expense"}">${escapeHtml(typeLabel)}</span>
            </td>
            <td class="recent-amount recent-amount--${isIncome ? "income" : "expense"}">${amount}</td>
          </tr>
        `;
      })
      .join("");
  }

  /* ---------------------------------------------------------
     Rendering — category manager
     --------------------------------------------------------- */
  function renderCategoryManager() {
    const list = byId("category-list");
    if (!list) return;

    const kind = state.categoryKind === "income" ? "income" : "expense";
    const unit = kind === "income" ? "income" : "expense";
    const kindCategories = getCategoriesByKind(kind);
    const totals = calculateCategoryTotals(kind);
    const totalsMap = new Map(totals.map((category) => [category.id, category]));
    const searchTerm = state.categorySearch.trim().toLocaleLowerCase();
    const sortLocale = currentLanguage === "bn" ? "bn" : "en";
    const activeCount = kindCategories.filter((category) => !category.archived).length;
    const archivedCount = kindCategories.length - activeCount;

    const filtered = kindCategories
      .filter(
        (category) =>
          !searchTerm ||
          category.name.toLocaleLowerCase().includes(searchTerm) ||
          categoryDisplayName(category).toLocaleLowerCase().includes(searchTerm)
      )
      .sort((a, b) => {
        const totalA = totalsMap.get(a.id)?.total || 0;
        const totalB = totalsMap.get(b.id)?.total || 0;
        const countA = totalsMap.get(a.id)?.count || 0;
        const countB = totalsMap.get(b.id)?.count || 0;
        const nameA = categoryDisplayName(a);
        const nameB = categoryDisplayName(b);
        const byName = nameA.localeCompare(nameB, sortLocale);

        if (state.categorySort === "spend-desc") {
          return totalB - totalA || byName;
        }
        if (state.categorySort === "spend-asc") {
          return totalA - totalB || byName;
        }
        if (state.categorySort === "count-desc") {
          return countB - countA || totalB - totalA || byName;
        }
        return byName;
      });

    const countText = searchTerm
      ? t("category.countSearch", {
          found: formatNumber(filtered.length),
          total: formatNumber(kindCategories.length),
        })
      : `${countLabel(kindCategories.length, "category")}${
          archivedCount
            ? ` · ${t("category.archivedCount", { count: formatNumber(archivedCount) })}`
            : ""
        }`;
    byId("category-count-label").textContent = countText;

    if (!filtered.length) {
      list.innerHTML = `
        <li class="category-empty">
          <span class="category-empty-icon" aria-hidden="true">${icon("search")}</span>
          <strong>${escapeHtml(t("category.noneTitle"))}</strong>
          <span>${escapeHtml(t("category.noneText"))}</span>
          <button class="text-link" type="button" data-clear-category-search>${escapeHtml(t("category.clearSearch"))}</button>
        </li>
      `;
      return;
    }

    list.innerHTML = filtered
      .map((category) => {
        const categoryTotal = totalsMap.get(category.id) || { total: 0, count: 0 };
        const displayName = categoryDisplayName(category);
        const canDelete =
          kindCategories.length > 1 && (category.archived || activeCount > 1);
        const canArchive = !category.archived && activeCount > 1;
        const editLabel = t("category.editAria", { name: displayName });
        const archiveLabel = t(
          category.archived ? "category.restoreAria" : "category.archiveAria",
          { name: displayName }
        );
        const deleteLabel = t("category.deleteAria", { name: displayName });
        const metaKey = kind === "income" ? "category.metaIncome" : "category.meta";
        return `
          <li class="category-row${category.archived ? " is-archived" : ""}" data-category-id="${escapeAttr(category.id)}">
            <span class="category-icon" style="--cat-color: ${escapeAttr(category.color)}" aria-hidden="true">
              ${categoryIconMarkup(category.icon)}
            </span>
            <div class="category-row-main">
              <span class="category-name-line">
                <span class="category-name">${escapeHtml(displayName)}</span>
                ${category.archived ? `<span class="category-badge">${escapeHtml(t("category.archived"))}</span>` : ""}
              </span>
              <span class="category-meta">${escapeHtml(t(metaKey, { count: countLabel(categoryTotal.count, unit), total: formatMoney(categoryTotal.total) }))}</span>
            </div>
            <div class="category-row-actions">
              <button class="icon-button" type="button" data-edit-category="${escapeAttr(category.id)}" aria-label="${escapeAttr(editLabel)}" title="${escapeAttr(editLabel)}">
                ${icon("pencil")}
              </button>
              ${
                category.archived
                  ? `<button class="icon-button" type="button" data-restore-category="${escapeAttr(category.id)}" aria-label="${escapeAttr(archiveLabel)}" title="${escapeAttr(archiveLabel)}">${icon("restore")}</button>`
                  : `<button class="icon-button" type="button" data-archive-category="${escapeAttr(category.id)}" aria-label="${escapeAttr(archiveLabel)}" title="${escapeAttr(canArchive ? archiveLabel : t("category.keepActive"))}" ${canArchive ? "" : "disabled"}>${icon("archive")}</button>`
              }
              <button class="icon-button icon-button--danger" type="button" data-delete-category="${escapeAttr(category.id)}" aria-label="${escapeAttr(deleteLabel)}" title="${escapeAttr(canDelete ? deleteLabel : t("category.keepActive"))}" ${canDelete ? "" : "disabled"}>
                ${icon("trash")}
              </button>
            </div>
          </li>
        `;
      })
      .join("");
  }

  function renderApp() {
    renderSummary();
    renderMonthlyChart();
    renderCategoryChart();
    renderFilterCategories();
    renderTransactions();
    renderExpenseDashboard();
    renderIncomeFilterSources();
    renderIncomes();
    renderIncomeDashboard();
    renderRecentTransactions();
    renderCategoryManager();
    updateSampleNote();
    syncCardVisibilityUi();
  }

  function updateSampleNote() {
    const note = byId("sample-note");
    if (!note) return;
    const hasSampleEntries =
      expenses.some((entry) => String(entry.id).startsWith("sample-")) ||
      incomes.some((entry) => String(entry.id).startsWith("sample-income-"));
    note.hidden = !(isSample && hasSampleEntries);
  }

  function syncSampleState() {
    const hasSampleEntries =
      expenses.some((entry) => String(entry.id).startsWith("sample-")) ||
      incomes.some((entry) => String(entry.id).startsWith("sample-income-"));
    if (!hasSampleEntries && isSample) {
      isSample = false;
      persistSampleFlag();
    }
    updateSampleNote();
  }

  /* ---------------------------------------------------------
     Toast
     --------------------------------------------------------- */
  function hideToast() {
    const toast = byId("toast");
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.classList.remove("is-visible");
    const action = byId("toast-action");
    if (action) action.hidden = true;
    toastActionHandler = null;
  }

  function showToast(message, options = {}) {
    const toast = byId("toast");
    const copy = byId("toast-message");
    const action = byId("toast-action");
    if (!toast || !copy) return;

    const { actionLabel = "", onAction = null, duration = actionLabel ? 6200 : 2800 } = options;
    copy.textContent = message;

    if (action) {
      action.hidden = !actionLabel;
      action.textContent = actionLabel || "";
      toastActionHandler = actionLabel && typeof onAction === "function" ? onAction : null;
    } else {
      toastActionHandler = null;
    }

    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
      if (action) action.hidden = true;
      toastActionHandler = null;
    }, duration);
  }

  /* ---------------------------------------------------------
     Income editor
     --------------------------------------------------------- */
  function renderIncomeSourceOptions(selectedId) {
    const select = byId("income-source");
    if (!select) return;

    const activeSources = getActiveCategories("income");
    const selectedSource = categories.find(
      (category) => category.kind === "income" && category.id === selectedId
    );
    const options = [...activeSources];
    if (selectedSource && !options.some((source) => source.id === selectedSource.id)) {
      options.push(selectedSource);
    }

    select.innerHTML = options
      .map(
        (source) =>
          `<option value="${escapeAttr(source.id)}">${escapeHtml(
            source.archived
              ? t("category.archivedOption", { name: categoryDisplayName(source) })
              : categoryDisplayName(source)
          )}</option>`
      )
      .join("");

    const value = options.some((source) => source.id === selectedId)
      ? selectedId
      : options[0]?.id || "";
    select.value = value;
  }

  function openIncomeEditor(incomeId = null) {
    const form = byId("income-form");
    const income = incomeId ? incomes.find((entry) => entry.id === incomeId) : null;
    state.editingIncomeId = income ? income.id : null;

    form.reset();
    clearIncomeError();

    byId("income-modal-kicker").textContent = income
      ? t("income.kickerEdit")
      : t("income.kickerNew");
    byId("income-modal-title").textContent = income
      ? t("income.titleEdit")
      : t("income.titleNew");
    byId("income-submit-label").textContent = income
      ? t("income.save")
      : t("income.submitAdd");

    renderIncomeSourceOptions(income ? income.sourceId : null);

    if (income) {
      byId("income-amount").value = income.amount.toFixed(2);
      byId("income-date").value = income.date;
      byId("income-description").value = income.description;
    } else {
      byId("income-amount").value = "";
      byId("income-date").value = todayISO();
      byId("income-description").value = "";
    }

    openModal("income-modal", document.activeElement);
  }

  function clearIncomeError() {
    const error = byId("income-error");
    if (error) {
      error.hidden = true;
      error.textContent = "";
    }
    $("#income-modal .amount-wrap")?.classList.remove("is-invalid");
    ["income-amount", "income-date", "income-source", "income-description"].forEach((id) => {
      byId(id)?.removeAttribute("aria-invalid");
    });
  }

  function showIncomeError(message, fieldId = null) {
    const error = byId("income-error");
    if (error) {
      error.textContent = message;
      error.hidden = false;
    }
    if (fieldId) {
      const field = byId(fieldId);
      if (field) {
        field.setAttribute("aria-invalid", "true");
        field.focus();
        if (fieldId === "income-amount") $("#income-modal .amount-wrap")?.classList.add("is-invalid");
      }
    }
  }

  function handleIncomeSubmit(event) {
    event.preventDefault();
    clearIncomeError();

    const amount = parseAmountInput(byId("income-amount").value);
    const date = byId("income-date").value;
    const sourceId = byId("income-source").value;
    const description = byId("income-description").value.trim();

    if (amount === null || amount <= 0 || amount >= 1000000000) {
      showIncomeError(t("income.errorAmount"), "income-amount");
      return;
    }
    if (!isValidISODate(date)) {
      showIncomeError(t("income.errorDate"), "income-date");
      return;
    }
    if (!categories.some((category) => category.kind === "income" && category.id === sourceId)) {
      showIncomeError(t("income.errorSource"), "income-source");
      return;
    }
    if (!description) {
      showIncomeError(t("income.errorDescription"), "income-description");
      return;
    }

    const roundedAmount = roundMoney(amount);
    const existing = state.editingIncomeId
      ? incomes.find((entry) => entry.id === state.editingIncomeId)
      : null;

    if (existing) {
      existing.amount = roundedAmount;
      existing.date = date;
      existing.sourceId = sourceId;
      existing.description = description.slice(0, 90);
      persistIncomes();
      closeModal("income-modal");
      renderApp();
      showToast(t("income.updated"));
    } else {
      incomes.push({
        id: uid("income"),
        amount: roundedAmount,
        date,
        sourceId,
        description: description.slice(0, 90),
        createdAt: new Date().toISOString(),
      });
      persistIncomes();
      state.incomePage = 1;
      closeModal("income-modal");
      renderApp();
      showToast(t("income.added"));
    }
  }

  /* ---------------------------------------------------------
     Expense editor
     --------------------------------------------------------- */
  function openExpenseEditor(expenseId = null) {
    const form = byId("expense-form");
    const expense = expenseId ? expenses.find((entry) => entry.id === expenseId) : null;
    state.editingExpenseId = expense ? expense.id : null;

    form.reset();
    clearExpenseError();

    byId("expense-modal-kicker").textContent = expense
      ? t("expense.kickerEdit")
      : t("expense.kickerNew");
    byId("expense-modal-title").textContent = expense
      ? t("expense.titleEdit")
      : t("expense.titleNew");
    byId("expense-submit-label").textContent = expense
      ? t("expense.save")
      : t("expense.add");

    const storedLastCategory = readStore(KEYS.lastCategory);
    const activeCategories = getActiveCategories();
    const storedCategoryIsActive = activeCategories.some(
      (category) => category.id === storedLastCategory
    );
    const defaultCategory =
      (storedLastCategory && storedCategoryIsActive && storedLastCategory) ||
      activeCategories[0]?.id ||
      categories[0]?.id ||
      "";

    renderExpenseCategoryOptions(expense ? expense.categoryId : defaultCategory);

    if (expense) {
      byId("expense-amount").value = expense.amount.toFixed(2);
      byId("expense-date").value = expense.date;
      byId("expense-description").value = expense.description;
    } else {
      byId("expense-amount").value = "";
      byId("expense-date").value = todayISO();
      byId("expense-description").value = "";
    }

    openModal("expense-modal", document.activeElement);
  }

  function renderExpenseCategoryOptions(selectedId) {
    const select = byId("expense-category");
    if (!select) return;

    const activeCategories = getActiveCategories("expense");
    const selectedCategory = categories.find(
      (category) => category.kind === "expense" && category.id === selectedId
    );
    const options = [...activeCategories];
    if (selectedCategory && !options.some((category) => category.id === selectedCategory.id)) {
      options.push(selectedCategory);
    }

    select.innerHTML = options
      .map(
        (category) =>
          `<option value="${escapeAttr(category.id)}">${escapeHtml(
            category.archived
              ? t("category.archivedOption", { name: categoryDisplayName(category) })
              : categoryDisplayName(category)
          )}</option>`
      )
      .join("");

    const value = options.some((category) => category.id === selectedId)
      ? selectedId
      : options[0]?.id || "";
    select.value = value;
  }

  function clearExpenseError() {
    const error = byId("expense-error");
    if (error) {
      error.hidden = true;
      error.textContent = "";
    }
    $("#expense-modal .amount-wrap")?.classList.remove("is-invalid");
    ["expense-amount", "expense-date", "expense-category", "expense-description"].forEach((id) => {
      byId(id)?.removeAttribute("aria-invalid");
    });
  }

  function showExpenseError(message, fieldId = null) {
    const error = byId("expense-error");
    if (error) {
      error.textContent = message;
      error.hidden = false;
    }
    if (fieldId) {
      const field = byId(fieldId);
      if (field) {
        field.setAttribute("aria-invalid", "true");
        field.focus();
        if (fieldId === "expense-amount") $("#expense-modal .amount-wrap")?.classList.add("is-invalid");
      }
    }
  }

  function handleExpenseSubmit(event) {
    event.preventDefault();
    clearExpenseError();

    const amountField = byId("expense-amount");
    const dateField = byId("expense-date");
    const categoryField = byId("expense-category");
    const descriptionField = byId("expense-description");

    const amount = parseAmountInput(amountField.value);
    const date = dateField.value;
    const categoryId = categoryField.value;
    const description = descriptionField.value.trim();

    if (amount === null || amount <= 0 || amount >= 1000000000) {
      showExpenseError(t("expense.errorAmount"), "expense-amount");
      return;
    }
    if (!isValidISODate(date)) {
      showExpenseError(t("expense.errorDate"), "expense-date");
      return;
    }
    if (!categories.some((category) => category.kind === "expense" && category.id === categoryId)) {
      showExpenseError(t("expense.errorCategory"), "expense-category");
      return;
    }
    if (!description) {
      showExpenseError(t("expense.errorDescription"), "expense-description");
      return;
    }

    const roundedAmount = roundMoney(amount);
    const existing = state.editingExpenseId
      ? expenses.find((entry) => entry.id === state.editingExpenseId)
      : null;

    if (existing) {
      existing.amount = roundedAmount;
      existing.date = date;
      existing.categoryId = categoryId;
      existing.description = description.slice(0, 90);
      writeStore(KEYS.lastCategory, categoryId);
      persistExpenses();
      closeModal("expense-modal");
      renderApp();
      showToast(t("expense.updated"));
    } else {
      expenses.push({
        id: uid("expense"),
        amount: roundedAmount,
        date,
        categoryId,
        description: description.slice(0, 90),
        createdAt: new Date().toISOString(),
      });
      writeStore(KEYS.lastCategory, categoryId);
      persistExpenses();
      state.expensePage = 1;
      closeModal("expense-modal");
      renderApp();
      showToast(t("expense.added"));
    }
  }

  /* ---------------------------------------------------------
     Expense deletion
     --------------------------------------------------------- */
  function requestExpenseDelete(expenseId) {
    const expense = expenses.find((entry) => entry.id === expenseId);
    if (!expense) return;

    state.pendingExpenseId = expense.id;
    const category = getCategory(expense.categoryId);
    const copy = byId("expense-delete-copy");
    copy.textContent = t("expenseDelete.copy");

    const preview = byId("delete-preview");
    preview.innerHTML = `
      <div class="delete-preview-main">
        <span class="delete-preview-description">${escapeHtml(expense.description)}</span>
        <span class="delete-preview-meta">${escapeHtml(category ? categoryDisplayName(category) : t("expense.uncategorized"))} · ${formatDateFull(expense.date)}</span>
      </div>
      <span class="delete-preview-amount">${formatMoney(expense.amount)}</span>
    `;

    openModal("expense-delete-modal", document.activeElement);
  }

  function confirmExpenseDelete() {
    if (!state.pendingExpenseId) return;
    const expense = expenses.find((entry) => entry.id === state.pendingExpenseId);
    if (!expense) {
      closeModal("expense-delete-modal");
      return;
    }

    const deletedExpense = { ...expense };
    const nextExpenses = expenses.filter((entry) => entry.id !== expense.id);
    if (!writeStore(KEYS.expenses, JSON.stringify(nextExpenses))) {
      showToast(t("expenseDelete.deleteFailed"));
      return;
    }

    expenses = nextExpenses;
    closeModal("expense-delete-modal", { restoreFocus: false });
    renderApp();
    syncSampleState();

    const nextTarget =
      $("[data-edit-expense]", byId("expense-table-body")) ||
      (byId("expense-empty").hidden ? null : byId("empty-action")) ||
      byId("new-expense-button");
    nextTarget?.focus({ preventScroll: true });
    showToast(t("expenseDelete.deleted"), {
      actionLabel: t("expenseDelete.undo"),
      onAction: () => restoreDeletedExpense(deletedExpense),
    });
  }

  function restoreDeletedExpense(expense) {
    if (!expense || expenses.some((entry) => entry.id === expense.id)) {
      showToast(t("expenseDelete.alreadyRestored"));
      return;
    }

    const restored = { ...expense };
    if (!categories.some((category) => category.kind === "expense" && category.id === restored.categoryId)) {
      const fallback = getActiveCategories("expense")[0];
      if (fallback) restored.categoryId = fallback.id;
    }

    const nextExpenses = [...expenses, restored];
    if (!writeStore(KEYS.expenses, JSON.stringify(nextExpenses))) {
      showToast(t("expenseDelete.restoreFailed"));
      return;
    }

    expenses = nextExpenses;
    renderApp();
    showToast(t("expenseDelete.restored"));

    window.requestAnimationFrame(() => {
      const restoredButton = $$("[data-edit-expense]").find(
        (button) => button.dataset.editExpense === restored.id
      );
      (restoredButton || byId("new-expense-button"))?.focus({ preventScroll: true });
    });
  }

  /* ---------------------------------------------------------
     Income deletion
     --------------------------------------------------------- */
  function requestIncomeDelete(incomeId) {
    const income = incomes.find((entry) => entry.id === incomeId);
    if (!income) return;

    state.pendingIncomeId = income.id;
    const source = getIncomeSource(income.sourceId);
    byId("income-delete-copy").textContent = t("income.deleteCopy");

    const preview = byId("income-delete-preview");
    preview.innerHTML = `
      <div class="delete-preview-main">
        <span class="delete-preview-description">${escapeHtml(income.description)}</span>
        <span class="delete-preview-meta">${escapeHtml(incomeSourceName(source))} · ${formatDateFull(income.date)}</span>
      </div>
      <span class="delete-preview-amount income-amount">+${formatMoney(income.amount)}</span>
    `;

    openModal("income-delete-modal", document.activeElement);
  }

  function confirmIncomeDelete() {
    if (!state.pendingIncomeId) return;
    const income = incomes.find((entry) => entry.id === state.pendingIncomeId);
    if (!income) {
      closeModal("income-delete-modal");
      return;
    }

    const deletedIncome = { ...income };
    const nextIncomes = incomes.filter((entry) => entry.id !== income.id);
    if (!writeStore(KEYS.incomes, JSON.stringify(nextIncomes))) {
      showToast(t("income.deleteFailed"));
      return;
    }

    incomes = nextIncomes;
    closeModal("income-delete-modal", { restoreFocus: false });
    renderApp();
    syncSampleState();

    const nextTarget =
      $("[data-edit-income]", byId("income-table-body")) ||
      (byId("income-empty").hidden ? null : byId("income-empty-action")) ||
      byId("new-income-button");
    nextTarget?.focus({ preventScroll: true });
    showToast(t("income.deleted"), {
      actionLabel: t("income.undo"),
      onAction: () => restoreDeletedIncome(deletedIncome),
    });
  }

  function restoreDeletedIncome(income) {
    if (!income || incomes.some((entry) => entry.id === income.id)) {
      showToast(t("income.alreadyRestored"));
      return;
    }

    const nextIncomes = [...incomes, { ...income }];
    if (!writeStore(KEYS.incomes, JSON.stringify(nextIncomes))) {
      showToast(t("income.restoreFailed"));
      return;
    }

    incomes = nextIncomes;
    renderApp();
    showToast(t("income.restored"));

    window.requestAnimationFrame(() => {
      const restoredButton = $$("[data-edit-income]").find(
        (button) => button.dataset.editIncome === income.id
      );
      (restoredButton || byId("new-income-button"))?.focus({ preventScroll: true });
    });
  }

  /* ---------------------------------------------------------
     Backup and restore
     --------------------------------------------------------- */
  function resetBackupUi() {
    state.pendingBackup = null;
    byId("backup-file").value = "";
    byId("backup-file-name").textContent = t("backup.noFile");
    byId("backup-summary").hidden = true;
    byId("backup-summary").textContent = "";
    byId("backup-error").hidden = true;
    byId("backup-error").textContent = "";
    byId("backup-restore").disabled = true;
    byId("backup-choose").disabled = false;
  }

  function openBackupModal() {
    resetBackupUi();
    openModal("backup-modal", document.activeElement);
  }

  function createBackupPayload() {
    return {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      app: "Hisab Khata",
      exportedAt: new Date().toISOString(),
      counts: {
        categories: categories.length,
        expenses: expenses.length,
        incomes: incomes.length,
      },
      data: {
        categories: categories.map((category) => ({
          id: category.id,
          name: category.name,
          icon: category.icon,
          color: category.color,
          kind: category.kind,
          archived: category.archived,
          createdAt: category.createdAt,
        })),
        expenses: expenses.map((entry) => ({
          id: entry.id,
          date: entry.date,
          categoryId: entry.categoryId,
          amount: entry.amount,
          description: entry.description,
          createdAt: entry.createdAt,
        })),
        incomes: incomes.map((entry) => ({
          id: entry.id,
          date: entry.date,
          sourceId: entry.sourceId,
          amount: entry.amount,
          description: entry.description,
          createdAt: entry.createdAt,
        })),
      },
      settings: {
        language: currentLanguage,
        theme: themeState
          ? {
              mode: themeState.mode,
              preset: themeState.preset,
              custom: themeState.custom,
            }
          : null,
      },
      sample: {
        active: isSample,
        version: SAMPLE_VERSION,
      },
    };
  }

  function downloadBackup() {
    const data = JSON.stringify(createBackupPayload(), null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hisab-khata-backup-${todayISO()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t("backup.exported"));
  }

  function backupImportError(key) {
    const error = new Error(key);
    error.backupKey = key;
    return error;
  }

  function dedupeById(entries) {
    const seen = new Set();
    return entries.filter((entry) => {
      if (seen.has(entry.id)) return false;
      seen.add(entry.id);
      return true;
    });
  }

  function prepareBackupImport(payload) {
    if (
      !payload ||
      typeof payload !== "object" ||
      Array.isArray(payload) ||
      payload.format !== BACKUP_FORMAT
    ) {
      throw backupImportError("backup.errorInvalid");
    }

    const version = Number(payload.version);
    if (!Number.isInteger(version) || version < 1) {
      throw backupImportError("backup.errorVersion");
    }
    if (version > BACKUP_VERSION) {
      throw backupImportError("backup.errorNewer");
    }

    const rawData = payload.data;
    if (!rawData || typeof rawData !== "object") {
      throw backupImportError("backup.errorInvalid");
    }

    const normalizedCategories = normalizeCategoryList(rawData.categories);
    if (!normalizedCategories) {
      throw backupImportError("backup.errorCategories");
    }
    const importedCategories = ensureCategoryKinds(normalizedCategories);
    if (!Array.isArray(rawData.expenses) || !Array.isArray(rawData.incomes)) {
      throw backupImportError("backup.errorInvalid");
    }

    const previousCategories = categories;
    let importedExpenses = [];
    let importedIncomes = [];
    categories = importedCategories;

    try {
      importedExpenses = dedupeById(
        rawData.expenses.map(normalizeExpense).filter(Boolean)
      );
      importedIncomes = dedupeById(
        rawData.incomes.map(normalizeIncome).filter(Boolean)
      );
    } finally {
      categories = previousCategories;
    }

    const settings = payload.settings && typeof payload.settings === "object"
      ? payload.settings
      : {};
    const language = settings.language === "bn" || settings.language === "en"
      ? settings.language
      : null;
    const theme = settings.theme && typeof settings.theme === "object"
      ? normalizeTheme(settings.theme)
      : null;
    const exportedAt =
      typeof payload.exportedAt === "string" && !Number.isNaN(Date.parse(payload.exportedAt))
        ? payload.exportedAt
        : null;
    const hasSampleEntries =
      importedExpenses.some((entry) => String(entry.id).startsWith("sample-")) ||
      importedIncomes.some((entry) => String(entry.id).startsWith("sample-income-"));
    const sampleActive = payload.sample?.active === true && hasSampleEntries;

    return {
      categories: importedCategories,
      expenses: importedExpenses,
      incomes: importedIncomes,
      language,
      theme,
      isSample: sampleActive,
      exportedAt,
    };
  }

  function showBackupError(key) {
    const error = byId("backup-error");
    error.textContent = key ? t(key) : "";
    error.hidden = !key;
  }

  async function handleBackupFileChange(event) {
    const input = event.currentTarget;
    const file = input.files && input.files[0];
    state.pendingBackup = null;
    byId("backup-restore").disabled = true;
    byId("backup-summary").hidden = true;
    byId("backup-summary").textContent = "";
    showBackupError(null);

    if (!file) {
      byId("backup-file-name").textContent = t("backup.noFile");
      return;
    }

    byId("backup-file-name").textContent = t("backup.selected", { name: file.name });

    if (file.size > BACKUP_MAX_BYTES) {
      showBackupError("backup.errorLarge");
      input.value = "";
      return;
    }

    byId("backup-file-name").textContent = t("backup.reading");

    try {
      const text = await file.text();
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch {
        throw backupImportError("backup.errorInvalid");
      }
      const prepared = prepareBackupImport(parsed);
      if (byId("backup-modal").hidden) return;

      state.pendingBackup = prepared;
      const dateLabel = prepared.exportedAt
        ? formatDateFull(prepared.exportedAt.slice(0, 10))
        : formatDateFull(todayISO());
      byId("backup-file-name").textContent = t("backup.selected", { name: file.name });
      byId("backup-summary").textContent = t("backup.summary", {
        date: dateLabel,
        categories: countLabel(prepared.categories.length, "category"),
        expenses: countLabel(prepared.expenses.length, "expense"),
        incomes: countLabel(prepared.incomes.length, "income"),
      });
      byId("backup-summary").hidden = false;
      byId("backup-restore").disabled = false;
    } catch (error) {
      if (byId("backup-modal").hidden) return;
      state.pendingBackup = null;
      byId("backup-file-name").textContent = t("backup.selected", { name: file.name });
      showBackupError(error.backupKey || "backup.errorRead");
    } finally {
      input.value = "";
    }
  }

  function applyPendingBackup() {
    const prepared = state.pendingBackup;
    if (!prepared) return;

    const nextLanguage = prepared.language || currentLanguage;
    const writes = [
      writeStore(KEYS.categories, JSON.stringify(prepared.categories)),
      writeStore(KEYS.expenses, JSON.stringify(prepared.expenses)),
      writeStore(KEYS.incomes, JSON.stringify(prepared.incomes)),
      writeStore(KEYS.sample, String(prepared.isSample)),
      writeStore(KEYS.sampleVersion, SAMPLE_VERSION),
      writeStore(KEYS.language, nextLanguage),
    ];

    if (prepared.theme) {
      writes.push(writeStore(KEYS.theme, JSON.stringify(prepared.theme)));
    }

    if (writes.some((written) => !written)) {
      showBackupError("backup.restoreFailed");
      return;
    }

    categories = prepared.categories;
    expenses = prepared.expenses;
    incomes = prepared.incomes;
    isSample = prepared.isSample;
    currentLanguage = nextLanguage;
    if (prepared.theme) themeState = prepared.theme;
    removeStore(KEYS.lastCategory);

    state.filters = { category: "all", preset: "all", from: "", to: "", min: "", max: "" };
    state.incomeFilters = { source: "all", preset: "all", from: "", to: "", min: "", max: "" };
    state.expenseSearch = "";
    state.incomeSearch = "";
    state.expenseSort = "date-desc";
    state.incomeSort = "date-desc";
    state.expensePage = 1;
    state.incomePage = 1;
    state.editingExpenseId = null;
    state.editingIncomeId = null;
    state.pendingExpenseId = null;
    state.pendingIncomeId = null;
    state.pendingCategoryId = null;
    state.editingCategoryId = null;
    state.categoryEditorDraft = null;
    state.categorySearch = "";
    state.categorySort = "name";
    state.categoryChartMode = "expense";
    state.pendingBackup = null;

    byId("filter-category").value = "all";
    byId("filter-preset").value = "all";
    byId("filter-from").value = "";
    byId("filter-to").value = "";
    byId("filter-min").value = "";
    byId("filter-max").value = "";
    byId("expense-search").value = "";
    byId("expense-sort").value = "date-desc";
    byId("income-filter-source").value = "all";
    byId("income-filter-preset").value = "all";
    byId("income-filter-from").value = "";
    byId("income-filter-to").value = "";
    byId("income-filter-min").value = "";
    byId("income-filter-max").value = "";
    byId("income-search").value = "";
    byId("income-sort").value = "date-desc";

    closeModal("backup-modal");
    applyStaticTranslations();
    setDateLine();

    if (themeState) {
      if (prepared.theme) {
        applyTheme();
      } else {
        syncThemeControls();
      }
    }

    renderApp();
    showToast(t("backup.restored"));
  }

  /* ---------------------------------------------------------
     Category management
     --------------------------------------------------------- */
  function validateCategoryName(value, excludeId = null, kind = state.categoryKind) {
    const name = normalizeCategoryName(value);
    if (!name) return t("category.errorName");
    if (name.length > 28) return t("category.errorLength");
    const lowered = name.toLocaleLowerCase();
    const duplicate = categories.some((category) => {
      if (category.kind !== kind || category.id === excludeId) return false;
      return (
        category.name.toLocaleLowerCase() === lowered ||
        categoryDisplayName(category).toLocaleLowerCase() === lowered
      );
    });
    if (duplicate) return t("category.errorDuplicate");
    return "";
  }

  function nextCategoryColor(kind = state.categoryKind) {
    const kindCategories = getCategoriesByKind(kind);
    const used = new Set(kindCategories.map((category) => category.color.toLowerCase()));
    return (
      CATEGORY_COLORS.find((color) => !used.has(color.toLowerCase())) ||
      CATEGORY_COLORS[kindCategories.length % CATEGORY_COLORS.length]
    );
  }

  function commitCategories(nextCategories) {
    if (!writeStore(KEYS.categories, JSON.stringify(nextCategories))) {
      showToast(t("category.saveFailed"));
      return false;
    }
    categories = nextCategories;
    return true;
  }

  function commitCategoryTransfer(nextCategories, nextEntries, kind = "expense") {
    const key = kind === "income" ? KEYS.incomes : KEYS.expenses;
    const previousEntries = kind === "income" ? incomes : expenses;
    const entriesSaved = writeStore(key, JSON.stringify(nextEntries));
    if (!entriesSaved) {
      showToast(t("transfer.saveFailed"));
      return false;
    }

    const categoriesSaved = writeStore(KEYS.categories, JSON.stringify(nextCategories));
    if (!categoriesSaved) {
      writeStore(key, JSON.stringify(previousEntries));
      showToast(t("transfer.finishFailed"));
      return false;
    }

    categories = nextCategories;
    if (kind === "income") {
      incomes = nextEntries;
    } else {
      expenses = nextEntries;
    }
    return true;
  }

  function showCategoryEditorError(message) {
    const error = byId("category-editor-error");
    const input = byId("category-editor-name");
    if (error) {
      error.textContent = message;
      error.hidden = !message;
    }
    if (input) {
      if (message) {
        input.setAttribute("aria-invalid", "true");
        input.focus();
      } else {
        input.removeAttribute("aria-invalid");
      }
    }
  }

  function updateCategoryEditorPreview() {
    if (!state.categoryEditorDraft) return;
    const input = byId("category-editor-name");
    const preview = byId("category-editor-preview");
    if (!preview) return;

    const name = normalizeCategoryName(input ? input.value : "") || t("category.previewFallback");
    const iconLabel = t(`icon.${CATEGORY_ICON_IDS.has(state.categoryEditorDraft.icon) ? state.categoryEditorDraft.icon : "tag"}`);
    preview.innerHTML = `
      <span class="category-icon category-icon--preview" style="--cat-color: ${escapeAttr(state.categoryEditorDraft.color)}" aria-hidden="true">
        ${categoryIconMarkup(state.categoryEditorDraft.icon)}
      </span>
      <span class="category-editor-preview-copy">
        <strong>${escapeHtml(name)}</strong>
        <span>${escapeHtml(t("category.previewMeta", { icon: iconLabel }))}</span>
      </span>
    `;
  }

  function syncCategoryEditorColor(color, options = {}) {
    const { updateInput = true } = options;
    const colorGrid = byId("category-color-grid");
    if (colorGrid) {
      $$("[data-category-color-option]", colorGrid).forEach((button) => {
        const selected =
          button.dataset.categoryColorOption.toLowerCase() === color.toLowerCase();
        button.classList.toggle("is-selected", selected);
        button.setAttribute("aria-pressed", String(selected));
      });
    }

    const customColor = byId("category-color-custom");
    if (customColor && updateInput) customColor.value = color;
    const hex = byId("category-color-hex");
    if (hex) hex.textContent = color.toUpperCase();
    updateCategoryEditorPreview();
  }

  function renderCategoryEditor() {
    if (!state.categoryEditorDraft) return;
    const iconGrid = byId("category-icon-grid");
    const colorGrid = byId("category-color-grid");
    if (!iconGrid || !colorGrid) return;

    iconGrid.innerHTML = CATEGORY_ICONS.map((item) => {
      const selected = state.categoryEditorDraft.icon === item.id;
      const label = t(`icon.${item.id}`);
      return `
        <button class="category-icon-option${selected ? " is-selected" : ""}" type="button" data-category-icon-option="${item.id}" aria-label="${escapeAttr(label)}" aria-pressed="${selected}" title="${escapeAttr(label)}">
          ${categoryIconMarkup(item.id)}
        </button>
      `;
    }).join("");

    colorGrid.innerHTML = CATEGORY_COLORS.map((color) => {
      const selected = state.categoryEditorDraft.color.toLowerCase() === color.toLowerCase();
      return `
        <button class="category-color-option${selected ? " is-selected" : ""}" type="button" data-category-color-option="${color}" style="--swatch-color: ${color}" aria-label="${escapeAttr(t("category.colorAria", { color }))}" aria-pressed="${selected}" title="${escapeAttr(t("category.colorTitle", { color: color.toUpperCase() }))}"></button>
      `;
    }).join("");

    syncCategoryEditorColor(state.categoryEditorDraft.color);
  }

  function openCategoryEditor(categoryId = null) {
    const category = categoryId ? categories.find((entry) => entry.id === categoryId) : null;
    if (categoryId && !category) return;
    if (category) {
      state.categoryKind = category.kind === "income" ? "income" : "expense";
    }

    state.categoryEditorMode = category ? "edit" : "create";
    state.editingCategoryId = category ? category.id : null;
    state.categoryEditorDraft = category
      ? {
          name: categoryDisplayName(category),
          isDefaultCanonical: isDefaultCategory(category),
          icon: category.icon,
          color: category.color,
          kind: category.kind,
        }
      : {
          name: "",
          isDefaultCanonical: false,
          icon: "tag",
          color: nextCategoryColor(state.categoryKind),
          kind: state.categoryKind,
        };

    byId("category-editor-kicker").textContent = category
      ? t("category.kickerEdit")
      : t("category.kickerNew");
    byId("category-editor-title").textContent = category
      ? t("category.editTitle")
      : t("category.addTitle");
    byId("category-editor-subtitle").textContent = category
      ? t("category.editorSubtitleEdit")
      : t("category.editorSubtitleNew");
    byId("category-editor-name").value = state.categoryEditorDraft.name;
    showCategoryEditorError("");
    renderCategoryEditor();
    openModal("category-editor-modal", document.activeElement);
  }

  function handleCategoryEditorSubmit(event) {
    event.preventDefault();
    if (!state.categoryEditorDraft) return;

    const input = byId("category-editor-name");
    const name = normalizeCategoryName(input.value);
    const kind = state.categoryEditorDraft.kind || state.categoryKind;
    const validation = validateCategoryName(name, state.editingCategoryId, kind);
    if (validation) {
      showCategoryEditorError(validation);
      return;
    }

    const categoryId = state.editingCategoryId;
    const editingCategory = categoryId
      ? categories.find((category) => category.id === categoryId)
      : null;
    const icon = CATEGORY_ICON_IDS.has(state.categoryEditorDraft.icon)
      ? state.categoryEditorDraft.icon
      : "tag";
    const color = normalizeHexColor(state.categoryEditorDraft.color, nextCategoryColor(kind));
    const storedName =
      editingCategory &&
      state.categoryEditorDraft.isDefaultCanonical &&
      name === categoryDisplayName(editingCategory)
        ? editingCategory.name
        : name;
    let nextCategories;

    if (categoryId) {
      nextCategories = categories.map((category) =>
        category.id === categoryId ? { ...category, name: storedName, icon, color } : category
      );
    } else {
      nextCategories = [
        ...categories,
        {
          id: uid("cat"),
          name: storedName,
          icon,
          color,
          kind,
          archived: false,
          createdAt: new Date().toISOString(),
        },
      ];
    }

    if (!commitCategories(nextCategories)) return;

    const savedCategory = categoryId
      ? categories.find((category) => category.id === categoryId)
      : categories[categories.length - 1];

    if (!categoryId) {
      state.categorySearch = "";
      const search = byId("category-search");
      if (search) search.value = "";
    }

    closeModal("category-editor-modal", { restoreFocus: false });
    renderApp();
    focusCategoryRowAction(savedCategory.id, "[data-edit-category]");
    showToast(
      categoryId
        ? t("category.updatedToast")
        : t("category.addedToast", {
            name: savedCategory ? categoryDisplayName(savedCategory) : storedName,
          })
    );
  }

  function focusCategoryRowAction(categoryId, actionSelector) {
    window.requestAnimationFrame(() => {
      const row = $$("[data-category-id]", byId("category-list")).find(
        (item) => item.dataset.categoryId === categoryId
      );
      const target = row?.querySelector(actionSelector);
      if (!target) {
        byId("add-category-button")?.focus({ preventScroll: true });
        return;
      }
      target.focus({ preventScroll: true });
      row.scrollIntoView({ block: "nearest" });
    });
  }

  function toggleCategoryArchive(categoryId) {
    const category = categories.find((entry) => entry.id === categoryId);
    if (!category) return;

    const nextArchived = !category.archived;
    const kindCategories = getCategoriesByKind(category.kind);
    const activeCount = kindCategories.filter((entry) => !entry.archived).length;
    if (nextArchived && activeCount <= 1) {
      showToast(t("category.keepActive"));
      return;
    }

    const nextCategories = categories.map((entry) =>
      entry.id === categoryId ? { ...entry, archived: nextArchived } : entry
    );
    if (!commitCategories(nextCategories)) return;

    renderApp();
    focusCategoryRowAction(
      categoryId,
      nextArchived ? "[data-restore-category]" : "[data-archive-category]"
    );
    showToast(
      t(nextArchived ? "category.archivedToast" : "category.restoredToast", {
        name: categoryDisplayName(category),
      })
    );
  }

  function requestCategoryDelete(categoryId) {
    const category = categories.find((entry) => entry.id === categoryId);
    if (!category) return;
    const kind = category.kind === "income" ? "income" : "expense";
    const kindCategories = getCategoriesByKind(kind);
    if (kindCategories.length <= 1) {
      showToast(t("category.keepOne"));
      return;
    }

    const activeCount = kindCategories.filter((entry) => !entry.archived).length;
    if (!category.archived && activeCount <= 1) {
      showToast(t("category.keepActive"));
      return;
    }

    state.pendingCategoryId = categoryId;
    const categoryEntries =
      kind === "income"
        ? incomes.filter((entry) => entry.sourceId === categoryId)
        : expenses.filter((entry) => entry.categoryId === categoryId);
    const categoryTotal = sumAmounts(categoryEntries);
    const otherCategories = kindCategories
      .filter((entry) => !entry.archived && entry.id !== categoryId)
      .sort((a, b) =>
        categoryDisplayName(a).localeCompare(
          categoryDisplayName(b),
          currentLanguage === "bn" ? "bn" : "en"
        )
      );
    const unit = kind === "income" ? "income" : "expense";

    const title = byId("transfer-title");
    const copy = byId("transfer-copy");
    const fields = byId("transfer-fields");
    const select = byId("transfer-target");
    const confirm = byId("confirm-transfer");

    const transferIcon = byId("transfer-icon");
    transferIcon.style.setProperty("--cat-color", category.color);
    transferIcon.innerHTML = categoryIconMarkup(category.icon);
    byId("transfer-name").textContent = categoryDisplayName(category);
    byId("transfer-meta").textContent = t("transfer.meta", {
      count: countLabel(categoryEntries.length, unit),
      total: formatMoney(categoryTotal),
    });

    select.innerHTML =
      `<option value="" disabled>${escapeHtml(t("transfer.placeholder"))}</option>` +
      otherCategories
        .map(
          (entry) =>
            `<option value="${escapeAttr(entry.id)}">${escapeHtml(categoryDisplayName(entry))}</option>`
        )
        .join("");
    select.value = "";
    select.removeAttribute("aria-invalid");

    if (categoryEntries.length) {
      title.textContent = t("transfer.titleDelete");
      copy.textContent = t("transfer.copyWithExpenses", { name: categoryDisplayName(category) });
      fields.hidden = false;
      confirm.textContent = t("transfer.confirm");
      confirm.disabled = true;
    } else {
      title.textContent = t("transfer.titleEmpty");
      copy.textContent = t("transfer.copyEmpty", { name: categoryDisplayName(category) });
      fields.hidden = true;
      confirm.textContent = t("transfer.delete");
      confirm.disabled = false;
    }

    openModal("transfer-modal", document.activeElement);
  }

  function confirmCategoryDelete() {
    const categoryId = state.pendingCategoryId;
    if (!categoryId) return;

    const category = categories.find((entry) => entry.id === categoryId);
    if (!category) {
      closeModal("transfer-modal", { restoreFocus: false });
      return;
    }
    const kind = category.kind === "income" ? "income" : "expense";
    const kindCategories = getCategoriesByKind(kind);
    if (kindCategories.length <= 1) {
      showToast(t("category.keepOne"));
      return;
    }

    const categoryEntries =
      kind === "income"
        ? incomes.filter((entry) => entry.sourceId === categoryId)
        : expenses.filter((entry) => entry.categoryId === categoryId);
    const targetId = byId("transfer-target").value;
    const target = kindCategories.find((entry) => entry.id === targetId);

    if (
      categoryEntries.length &&
      (!target || target.id === categoryId || target.archived)
    ) {
      byId("transfer-target").setAttribute("aria-invalid", "true");
      byId("transfer-target").focus();
      showToast(t("transfer.chooseError"));
      return;
    }

    const movedCount = categoryEntries.length;
    const nextEntries = movedCount
      ? kind === "income"
        ? incomes.map((entry) =>
            entry.sourceId === categoryId ? { ...entry, sourceId: target.id } : entry
          )
        : expenses.map((entry) =>
            entry.categoryId === categoryId ? { ...entry, categoryId: target.id } : entry
          )
      : kind === "income"
        ? incomes
        : expenses;

    const nextCategories = categories.filter((entry) => entry.id !== categoryId);

    if (!commitCategoryTransfer(nextCategories, nextEntries, kind)) return;

    if (kind === "expense" && state.filters.category === categoryId) {
      state.filters.category = "all";
    }
    if (kind === "income" && state.incomeFilters.source === categoryId) {
      state.incomeFilters.source = "all";
    }
    if (kind === "expense" && readStore(KEYS.lastCategory) === categoryId && target) {
      writeStore(KEYS.lastCategory, target.id);
    }
    state.pendingCategoryId = null;
    state.editingCategoryId = null;

    closeModal("transfer-modal", { restoreFocus: false });
    renderApp();

    const managerDialog = $("#categories-modal .modal-card");
    managerDialog?.focus({ preventScroll: true });

    if (movedCount) {
      showToast(
        t("transfer.movedToast", {
          count: countLabel(movedCount, kind === "income" ? "income" : "expense"),
          name: categoryDisplayName(target),
          category: categoryDisplayName(category),
        })
      );
    } else {
      showToast(t("transfer.deletedToast", { name: categoryDisplayName(category) }));
    }
  }

  /* ---------------------------------------------------------
     Sample data
     --------------------------------------------------------- */
  function clearSampleData() {
    const sampleEntries =
      expenses.some((entry) => String(entry.id).startsWith("sample-")) ||
      incomes.some((entry) => String(entry.id).startsWith("sample-income-"));
    if (!sampleEntries) {
      isSample = false;
      persistSampleFlag();
      updateSampleNote();
      return;
    }

    expenses = expenses.filter((entry) => !String(entry.id).startsWith("sample-"));
    incomes = incomes.filter((entry) => !String(entry.id).startsWith("sample-income-"));
    isSample = false;
    persistExpenses();
    persistIncomes();
    persistSampleFlag();
    renderApp();
    showToast(t(expenses.length || incomes.length ? "sample.clearedKeep" : "sample.clearedReady"));
  }

  /* ---------------------------------------------------------
     Filters
     --------------------------------------------------------- */
  function syncFiltersFromForm() {
    state.filters = {
      category: byId("filter-category").value || "all",
      preset: byId("filter-preset").value || "all",
      from: byId("filter-from").value,
      to: byId("filter-to").value,
      min: byId("filter-min").value,
      max: byId("filter-max").value,
    };
  }

  function clearFilters(options = {}) {
    state.filters = { category: "all", preset: "all", from: "", to: "", min: "", max: "" };
    state.expenseSearch = "";
    state.expenseSort = "date-desc";
    state.expensePage = 1;
    byId("filter-category").value = "all";
    byId("filter-preset").value = "all";
    byId("filter-from").value = "";
    byId("filter-to").value = "";
    byId("filter-min").value = "";
    byId("filter-max").value = "";
    byId("expense-search").value = "";
    byId("expense-sort").value = "date-desc";
    renderTransactions();
    renderExpenseDashboard();

    if (options.focus) {
      byId("filter-category").focus();
    }
  }

  /* ---------------------------------------------------------
     Event wiring
     --------------------------------------------------------- */
  function bindEvents() {
    byId("menu-toggle")?.addEventListener("click", openSidebar);
    byId("sidebar-close")?.addEventListener("click", closeSidebar);
    byId("sidebar-scrim")?.addEventListener("click", closeSidebar);

    $$("[data-language]").forEach((button) => {
      button.addEventListener("click", () => setLanguage(button.dataset.language));
    });

    $$(".nav-item").forEach((item) => {
      item.addEventListener("click", () => {
        const destination = item.dataset.nav;
        if (destination === "appearance") {
          closeSidebar();
          openAppearanceModal();
          return;
        }
        if (destination === "backup") {
          closeSidebar();
          openBackupModal();
          return;
        }

        closeSidebar();
        showPage(destination);
      });
    });

    byId("new-expense-button")?.addEventListener("click", () => openExpenseEditor());

    byId("expense-table-body")?.addEventListener("click", (event) => {
      const editButton = event.target.closest("[data-edit-expense]");
      if (editButton) {
        openExpenseEditor(editButton.dataset.editExpense);
        return;
      }
      const duplicateButton = event.target.closest("[data-duplicate-expense]");
      if (duplicateButton) {
        duplicateExpense(duplicateButton.dataset.duplicateExpense);
        return;
      }
      const deleteButton = event.target.closest("[data-delete-expense]");
      if (deleteButton) requestExpenseDelete(deleteButton.dataset.deleteExpense);
    });

    byId("empty-action")?.addEventListener("click", (event) => {
      if (event.currentTarget.dataset.action === "clear") {
        clearFilters({ focus: true });
      } else {
        openExpenseEditor();
      }
    });

    byId("expense-form")?.addEventListener("submit", handleExpenseSubmit);
    byId("expense-form")?.addEventListener("input", clearExpenseError);

    byId("confirm-expense-delete")?.addEventListener("click", confirmExpenseDelete);

    byId("new-income-button")?.addEventListener("click", () => openIncomeEditor());

    byId("income-table-body")?.addEventListener("click", (event) => {
      const editButton = event.target.closest("[data-edit-income]");
      if (editButton) {
        openIncomeEditor(editButton.dataset.editIncome);
        return;
      }
      const duplicateButton = event.target.closest("[data-duplicate-income]");
      if (duplicateButton) {
        duplicateIncome(duplicateButton.dataset.duplicateIncome);
        return;
      }
      const deleteButton = event.target.closest("[data-delete-income]");
      if (deleteButton) requestIncomeDelete(deleteButton.dataset.deleteIncome);
    });

    byId("income-empty-action")?.addEventListener("click", (event) => {
      if (event.currentTarget.dataset.action === "clear") {
        clearIncomeFilters({ focus: true });
      } else {
        openIncomeEditor();
      }
    });

    byId("income-form")?.addEventListener("submit", handleIncomeSubmit);
    byId("income-form")?.addEventListener("input", clearIncomeError);
    byId("confirm-income-delete")?.addEventListener("click", confirmIncomeDelete);

    byId("manage-expense-categories")?.addEventListener("click", () =>
      openCategoriesModal("expense")
    );
    byId("manage-income-categories")?.addEventListener("click", () =>
      openCategoriesModal("income")
    );

    byId("backup-export")?.addEventListener("click", downloadBackup);
    byId("backup-choose")?.addEventListener("click", () => byId("backup-file").click());
    byId("backup-file")?.addEventListener("change", handleBackupFileChange);
    byId("backup-restore")?.addEventListener("click", applyPendingBackup);

    byId("income-filter-form")?.addEventListener("input", (event) => {
      if (!event.target.matches('input[type="text"]')) return;
      syncIncomeFiltersFromForm();
      state.incomePage = 1;
      renderIncomes();
      renderIncomeDashboard();
    });

    byId("income-filter-form")?.addEventListener("change", (event) => {
      if (!event.target.matches('select, input[type="date"]')) return;
      if (event.target.id === "income-filter-preset") {
        applyDatePreset("income", event.target.value);
      } else if (event.target.matches('input[type="date"]')) {
        const hasDate = byId("income-filter-from").value || byId("income-filter-to").value;
        byId("income-filter-preset").value = hasDate ? "custom" : "all";
      }
      syncIncomeFiltersFromForm();
      state.incomePage = 1;
      renderIncomes();
      renderIncomeDashboard();
    });

    byId("income-clear-filters")?.addEventListener("click", () =>
      clearIncomeFilters({ focus: true })
    );

    $$("[data-category-chart]").forEach((button) => {
      button.addEventListener("click", () => {
        if (state.categoryChartMode === button.dataset.categoryChart) return;
        state.categoryChartMode = button.dataset.categoryChart;
        renderCategoryChart();
      });
    });

    byId("add-category-button")?.addEventListener("click", () => openCategoryEditor());

    byId("category-search")?.addEventListener("input", (event) => {
      state.categorySearch = event.target.value;
      renderCategoryManager();
    });

    byId("category-sort")?.addEventListener("change", (event) => {
      state.categorySort = event.target.value || "name";
      renderCategoryManager();
    });

    byId("category-list")?.addEventListener("click", (event) => {
      const editButton = event.target.closest("[data-edit-category]");
      if (editButton) {
        openCategoryEditor(editButton.dataset.editCategory);
        return;
      }
      const deleteButton = event.target.closest("[data-delete-category]");
      if (deleteButton) {
        requestCategoryDelete(deleteButton.dataset.deleteCategory);
        return;
      }
      const archiveButton = event.target.closest("[data-archive-category]");
      if (archiveButton) {
        toggleCategoryArchive(archiveButton.dataset.archiveCategory);
        return;
      }
      const restoreButton = event.target.closest("[data-restore-category]");
      if (restoreButton) {
        toggleCategoryArchive(restoreButton.dataset.restoreCategory);
        return;
      }
      if (event.target.closest("[data-clear-category-search]")) {
        state.categorySearch = "";
        byId("category-search").value = "";
        renderCategoryManager();
        byId("category-search").focus();
      }
    });

    byId("category-editor-form")?.addEventListener("submit", handleCategoryEditorSubmit);

    byId("category-editor-name")?.addEventListener("input", (event) => {
      if (state.categoryEditorDraft) state.categoryEditorDraft.name = event.target.value;
      showCategoryEditorError("");
      updateCategoryEditorPreview();
    });

    byId("category-icon-grid")?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-category-icon-option]");
      if (!button || !state.categoryEditorDraft) return;
      const selectedIcon = button.dataset.categoryIconOption;
      state.categoryEditorDraft.icon = selectedIcon;
      renderCategoryEditor();
      window.requestAnimationFrame(() => {
        if (byId("category-editor-modal").hidden) return;
        const target = $(`[data-category-icon-option="${selectedIcon}"]`);
        target?.focus({ preventScroll: true });
      });
    });

    byId("category-color-grid")?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-category-color-option]");
      if (!button || !state.categoryEditorDraft) return;
      const color = normalizeHexColor(button.dataset.categoryColorOption);
      if (!color) return;
      state.categoryEditorDraft.color = color;
      renderCategoryEditor();
      window.requestAnimationFrame(() => {
        if (byId("category-editor-modal").hidden) return;
        const target = $(`[data-category-color-option="${color}"]`);
        target?.focus({ preventScroll: true });
      });
    });

    byId("category-color-custom")?.addEventListener("input", (event) => {
      if (!state.categoryEditorDraft) return;
      const color = normalizeHexColor(event.target.value);
      if (!color) return;
      state.categoryEditorDraft.color = color;
      syncCategoryEditorColor(color, { updateInput: false });
    });

    byId("confirm-transfer")?.addEventListener("click", confirmCategoryDelete);

    byId("transfer-target")?.addEventListener("change", (event) => {
      if (byId("transfer-fields").hidden) return;
      event.target.removeAttribute("aria-invalid");
      byId("confirm-transfer").disabled = !event.target.value;
    });

    $$("[data-theme-mode]").forEach((button) => {
      button.addEventListener("click", () => setThemeMode(button.dataset.themeMode));
    });

    byId("theme-preset-list")?.addEventListener("click", (event) => {
      const preset = event.target.closest("[data-theme-preset]");
      if (!preset) return;
      const presetId = preset.dataset.themePreset;
      setThemePreset(presetId);
      window.requestAnimationFrame(() => {
        const target = $$("[data-theme-preset]").find(
          (card) => card.dataset.themePreset === presetId
        );
        target?.focus({ preventScroll: true });
      });
    });
    byId("theme-preset-list")?.addEventListener("keydown", handleThemePresetKeydown);

    $$("[data-theme-color]").forEach((input) => {
      input.addEventListener("input", () => handleThemeColorInput(input));
    });

    byId("theme-reset")?.addEventListener("click", resetTheme);

    byId("clear-sample")?.addEventListener("click", clearSampleData);

    byId("toast-action")?.addEventListener("click", () => {
      const action = toastActionHandler;
      hideToast();
      if (action) action();
    });

    byId("filter-form")?.addEventListener("submit", (event) => event.preventDefault());
    byId("income-filter-form")?.addEventListener("submit", (event) =>
      event.preventDefault()
    );

    byId("filter-form")?.addEventListener("input", (event) => {
      if (!event.target.matches('input[type="text"]')) return;
      syncFiltersFromForm();
      state.expensePage = 1;
      renderTransactions();
      renderExpenseDashboard();
    });

    byId("filter-form")?.addEventListener("change", (event) => {
      if (!event.target.matches('select, input[type="date"]')) return;
      if (event.target.id === "filter-preset") {
        applyDatePreset("expense", event.target.value);
      } else if (event.target.matches('input[type="date"]')) {
        const hasDate = byId("filter-from").value || byId("filter-to").value;
        byId("filter-preset").value = hasDate ? "custom" : "all";
      }
      syncFiltersFromForm();
      state.expensePage = 1;
      renderTransactions();
      renderExpenseDashboard();
    });

    byId("clear-filters")?.addEventListener("click", () => clearFilters({ focus: true }));

    byId("expense-search")?.addEventListener("input", (event) => {
      state.expenseSearch = event.target.value;
      state.expensePage = 1;
      renderTransactions();
      renderExpenseDashboard();
    });

    byId("income-search")?.addEventListener("input", (event) => {
      state.incomeSearch = event.target.value;
      state.incomePage = 1;
      renderIncomes();
      renderIncomeDashboard();
    });

    byId("expense-sort")?.addEventListener("change", (event) => {
      state.expenseSort = event.target.value;
      state.expensePage = 1;
      renderTransactions();
    });

    byId("income-sort")?.addEventListener("change", (event) => {
      state.incomeSort = event.target.value;
      state.incomePage = 1;
      renderIncomes();
    });

    byId("expense-page-prev")?.addEventListener("click", () => {
      if (state.expensePage <= 1) return;
      state.expensePage -= 1;
      renderTransactions();
    });

    byId("expense-page-next")?.addEventListener("click", () => {
      const totalPages = Math.max(1, Math.ceil(getFilteredExpenses().length / PAGE_SIZE));
      if (state.expensePage >= totalPages) return;
      state.expensePage += 1;
      renderTransactions();
    });

    byId("income-page-prev")?.addEventListener("click", () => {
      if (state.incomePage <= 1) return;
      state.incomePage -= 1;
      renderIncomes();
    });

    byId("income-page-next")?.addEventListener("click", () => {
      const totalPages = Math.max(1, Math.ceil(getFilteredIncomes().length / PAGE_SIZE));
      if (state.incomePage >= totalPages) return;
      state.incomePage += 1;
      renderIncomes();
    });

    byId("export-expenses-csv")?.addEventListener("click", () =>
      exportTransactionsCsv("expense")
    );

    byId("export-incomes-csv")?.addEventListener("click", () =>
      exportTransactionsCsv("income")
    );

    document.addEventListener("click", (event) => {
      const closeTrigger = event.target.closest("[data-close-modal]");
      if (closeTrigger) {
        closeModal(closeTrigger.dataset.closeModal);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (modalStack.length) {
          event.preventDefault();
          closeModal();
          return;
        }
        if (document.body.classList.contains("nav-open")) {
          closeSidebar();
          return;
        }
      }

      if (event.key === "Tab") {
        trapModalFocus(event);
        return;
      }

      if (modalStack.length) return;

      if (
        (event.key === "n" || event.key === "N") &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isTypingTarget(event.target)
      ) {
        event.preventDefault();
        openExpenseEditor();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1020 && document.body.classList.contains("nav-open")) {
        closeSidebar({ restoreFocus: false });
      }
    });
  }

  function setDateLine() {
    const dateLine = byId("date-line");
    if (!dateLine) return;
    const formatted = new Intl.DateTimeFormat(currentLanguage === "bn" ? "bn-BD" : "en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date());
    dateLine.textContent = currentLanguage === "en" ? formatted.toUpperCase() : formatted;
  }

  /* ---------------------------------------------------------
     Boot
     --------------------------------------------------------- */
  function init() {
    initializeData();
    initializeLanguage();
    lastFocusedElement = document.body;
    initializeTheme();
    setDateLine();
    renderApp();
    bindEvents();
    initializeStatCardPrivacy();
    initializeCardVisibility();
    showPage("overview", { scroll: false });
  }

  init();
})();
