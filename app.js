const STORAGE_KEY = "hackindia_student_budget_v1";
const CATEGORIES = ["Food & Mess", "Transport", "Study & Books", "Personal & Other"];
const DAYS_LEFT = 17;

function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getRelativeIso(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function createDefaultState() {
  return {
    monthlyBudget: 8000,
    expenses: [
      { id: "exp-1", title: "Campus canteen lunch", amount: 120, category: "Food & Mess", date: getRelativeIso(0) },
      { id: "exp-2", title: "Metro card recharge", amount: 300, category: "Transport", date: getRelativeIso(1) },
      { id: "exp-3", title: "Lab manual & printouts", amount: 180, category: "Study & Books", date: getRelativeIso(2) },
      { id: "exp-4", title: "Hostel mess groceries", amount: 450, category: "Food & Mess", date: getRelativeIso(3) },
      { id: "exp-5", title: "Mobile data pack", amount: 450, category: "Personal & Other", date: getRelativeIso(5) },
      { id: "exp-6", title: "Reference textbook", amount: 670, category: "Study & Books", date: getRelativeIso(6) },
      { id: "exp-7", title: "Semester bus pass", amount: 800, category: "Transport", date: getRelativeIso(8) },
      { id: "exp-8", title: "Monthly mess pass", amount: 1580, category: "Food & Mess", date: getRelativeIso(10) },
    ],
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    if (
      typeof parsed?.monthlyBudget !== "number" ||
      !Array.isArray(parsed?.expenses)
    ) {
      return createDefaultState();
    }
    return parsed;
  } catch {
    return createDefaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / privacy mode errors cleanly
  }
}

let state = loadState();
let toastTimer = null;

// Screen containers
const screens = {
  track: document.getElementById("screen-track"),
  add: document.getElementById("screen-add"),
  settings: document.getElementById("screen-settings"),
};

// Screen 1 elements
const moreMenuBtn = document.getElementById("moreMenuBtn");
const moreMenu = document.getElementById("moreMenu");
const menuSettingsBtn = document.getElementById("menuSettingsBtn");
const exportCsvBtn = document.getElementById("exportCsvBtn");
const menuClearBtn = document.getElementById("menuClearBtn");
const menuResetBtn = document.getElementById("menuResetBtn");
const goAddExpenseBtn = document.getElementById("goAddExpenseBtn");
const footerSettingsBtn = document.getElementById("footerSettingsBtn");

const budgetStatusPill = document.getElementById("budgetStatusPill");
const remainingAmountEl = document.getElementById("remainingAmount");
const budgetTotalTextEl = document.getElementById("budgetTotalText");
const budgetProgressBar = document.getElementById("budgetProgressBar");
const budgetProgressFill = document.getElementById("budgetProgressFill");
const spentAmountTextEl = document.getElementById("spentAmountText");
const percentUsedTextEl = document.getElementById("percentUsedText");

const recentCountMeta = document.getElementById("recentCountMeta");
const recentExpenseList = document.getElementById("recentExpenseList");
const recentEmptyState = document.getElementById("recentEmptyState");

const categoryTotalMeta = document.getElementById("categoryTotalMeta");
const categoryList = document.getElementById("categoryList");
const categoryEmptyState = document.getElementById("categoryEmptyState");

// Screen 2 elements
const addBackBtn = document.getElementById("addBackBtn");
const addCancelBtn = document.getElementById("addCancelBtn");
const addExpenseForm = document.getElementById("addExpenseForm");
const addFormAlert = document.getElementById("addFormAlert");
const expenseTitleInput = document.getElementById("expenseTitleInput");
const expenseTitleError = document.getElementById("expenseTitleError");
const expenseAmountInput = document.getElementById("expenseAmountInput");
const expenseAmountError = document.getElementById("expenseAmountError");
const expenseCategoryInput = document.getElementById("expenseCategoryInput");
const expenseDateInput = document.getElementById("expenseDateInput");
const expenseDateError = document.getElementById("expenseDateError");

// Screen 3 elements
const settingsBackBtn = document.getElementById("settingsBackBtn");
const budgetSettingsForm = document.getElementById("budgetSettingsForm");
const settingsCurrentBudgetMeta = document.getElementById("settingsCurrentBudgetMeta");
const monthlyBudgetInput = document.getElementById("monthlyBudgetInput");
const monthlyBudgetError = document.getElementById("monthlyBudgetError");
const settingsExpenseCountMeta = document.getElementById("settingsExpenseCountMeta");
const settingsExpenseList = document.getElementById("settingsExpenseList");
const settingsEmptyState = document.getElementById("settingsEmptyState");
const settingsClearBtn = document.getElementById("settingsClearBtn");
const settingsResetBtn = document.getElementById("settingsResetBtn");

const toast = document.getElementById("toast");

function formatINR(value) {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

function formatDateLabel(isoDate) {
  const today = getTodayIso();
  const yesterday = getRelativeIso(1);
  if (isoDate === today) return "Today";
  if (isoDate === yesterday) return "Yesterday";

  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function getTotalSpent() {
  return state.expenses.reduce((sum, item) => sum + item.amount, 0);
}

function showToast(message, isError = false) {
  toast.textContent = message;
  toast.classList.toggle("toast-error", isError);
  toast.hidden = false;

  if (toastTimer) {
    clearTimeout(toastTimer);
  }
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3000);
}

function setMenuOpen(isOpen) {
  moreMenu.hidden = !isOpen;
  moreMenuBtn.setAttribute("aria-expanded", String(isOpen));
}

function setFieldError(inputEl, errorEl, message) {
  if (message) {
    inputEl.setAttribute("aria-invalid", "true");
    inputEl.setAttribute("aria-describedby", errorEl.id);
    errorEl.textContent = message;
    errorEl.hidden = false;
  } else {
    inputEl.removeAttribute("aria-invalid");
    inputEl.removeAttribute("aria-describedby");
    errorEl.textContent = "";
    errorEl.hidden = true;
  }
}

function clearAddFormErrors() {
  setFieldError(expenseTitleInput, expenseTitleError, "");
  setFieldError(expenseAmountInput, expenseAmountError, "");
  setFieldError(expenseDateInput, expenseDateError, "");
  addFormAlert.hidden = true;
  addFormAlert.textContent = "";
}

function updateAddBudgetWarning() {
  const entered = Number(expenseAmountInput.value);
  const remaining = state.monthlyBudget - getTotalSpent();

  if (Number.isFinite(entered) && entered > 0 && entered > remaining) {
    const overBy = entered - Math.max(remaining, 0);
    addFormAlert.textContent =
      remaining > 0
        ? `Heads up: this puts you ${formatINR(overBy)} over your monthly budget.`
        : `Heads up: your monthly budget is already exceeded by ${formatINR(Math.abs(remaining))}.`;
    addFormAlert.hidden = false;
  } else {
    addFormAlert.hidden = true;
    addFormAlert.textContent = "";
  }
}

function renderTrackScreen() {
  const totalSpent = getTotalSpent();
  const remaining = state.monthlyBudget - totalSpent;
  const percentUsed = state.monthlyBudget > 0 ? Math.round((totalSpent / state.monthlyBudget) * 100) : 0;
  const clampedWidth = Math.min(Math.max(percentUsed, 0), 100);

  if (remaining < 0) {
    remainingAmountEl.textContent = `-${formatINR(Math.abs(remaining))}`;
    remainingAmountEl.classList.add("is-over");
  } else {
    remainingAmountEl.textContent = formatINR(remaining);
    remainingAmountEl.classList.remove("is-over");
  }

  budgetTotalTextEl.textContent = `of ${formatINR(state.monthlyBudget)} budget`;
  spentAmountTextEl.textContent = `${formatINR(totalSpent)} spent`;
  percentUsedTextEl.textContent = `${percentUsed}% used`;
  budgetProgressFill.style.width = `${clampedWidth}%`;
  budgetProgressBar.setAttribute("aria-valuenow", String(clampedWidth));

  budgetStatusPill.classList.remove("status-success", "status-warning", "status-error");
  budgetProgressFill.classList.remove("is-warning", "is-over");

  if (percentUsed > 100) {
    budgetStatusPill.classList.add("status-error");
    budgetStatusPill.textContent = `Over budget · ${DAYS_LEFT}d left`;
    budgetProgressFill.classList.add("is-over");
  } else if (percentUsed >= 80) {
    budgetStatusPill.classList.add("status-warning");
    budgetStatusPill.textContent = `Tight budget · ${DAYS_LEFT}d left`;
    budgetProgressFill.classList.add("is-warning");
  } else {
    budgetStatusPill.classList.add("status-success");
    budgetStatusPill.textContent = `On track · ${DAYS_LEFT}d left`;
  }

  // Recent expenses (up to 4 most recent)
  const sorted = [...state.expenses].sort((a, b) => b.date.localeCompare(a.date));
  const recent = sorted.slice(0, 4);
  recentCountMeta.textContent =
    state.expenses.length === 0
      ? "0 logged"
      : `${recent.length} of ${state.expenses.length} shown`;

  recentExpenseList.innerHTML = "";
  if (recent.length === 0) {
    recentExpenseList.hidden = true;
    recentEmptyState.hidden = false;
  } else {
    recentExpenseList.hidden = false;
    recentEmptyState.hidden = true;

    for (const item of recent) {
      const li = document.createElement("li");
      li.className = "expense-row";

      const info = document.createElement("div");
      info.className = "expense-info";

      const name = document.createElement("span");
      name.className = "expense-name";
      name.textContent = item.title;

      const detail = document.createElement("span");
      detail.className = "expense-detail";
      detail.textContent = `${item.category} · ${formatDateLabel(item.date)}`;

      info.append(name, detail);

      const amount = document.createElement("span");
      amount.className = "expense-amount";
      amount.textContent = `-${formatINR(item.amount)}`;

      li.append(info, amount);
      recentExpenseList.appendChild(li);
    }
  }

  // Category split
  categoryTotalMeta.textContent = `${formatINR(totalSpent)} total`;
  categoryList.innerHTML = "";

  if (state.expenses.length === 0 || totalSpent === 0) {
    categoryList.hidden = true;
    categoryEmptyState.hidden = false;
  } else {
    categoryList.hidden = false;
    categoryEmptyState.hidden = true;

    const totalsByCategory = CATEGORIES.map((cat) => {
      const total = state.expenses
        .filter((item) => item.category === cat)
        .reduce((sum, item) => sum + item.amount, 0);
      return { name: cat, total };
    })
      .filter((entry) => entry.total > 0)
      .sort((a, b) => b.total - a.total);

    for (const entry of totalsByCategory) {
      const share = Math.round((entry.total / totalSpent) * 100);
      const li = document.createElement("li");
      li.className = "category-row";

      const top = document.createElement("div");
      top.className = "category-top";

      const catName = document.createElement("span");
      catName.className = "category-name";
      catName.textContent = entry.name;

      const catVal = document.createElement("span");
      catVal.className = "category-value";
      catVal.textContent = `${formatINR(entry.total)} · ${share}%`;

      top.append(catName, catVal);

      const track = document.createElement("div");
      track.className = "category-bar-track";

      const fill = document.createElement("div");
      fill.className = "category-bar-fill";
      fill.style.width = `${share}%`;

      track.appendChild(fill);
      li.append(top, track);
      categoryList.appendChild(li);
    }
  }
}

function renderSettingsScreen() {
  settingsCurrentBudgetMeta.textContent = `Current: ${formatINR(state.monthlyBudget)}`;
  monthlyBudgetInput.value = String(state.monthlyBudget);
  setFieldError(monthlyBudgetInput, monthlyBudgetError, "");

  const sorted = [...state.expenses].sort((a, b) => b.date.localeCompare(a.date));
  const count = sorted.length;
  settingsExpenseCountMeta.textContent = `${count} ${count === 1 ? "entry" : "entries"}`;

  settingsExpenseList.innerHTML = "";
  settingsClearBtn.disabled = count === 0;

  if (count === 0) {
    settingsExpenseList.hidden = true;
    settingsEmptyState.hidden = false;
  } else {
    settingsExpenseList.hidden = false;
    settingsEmptyState.hidden = true;

    for (const item of sorted) {
      const li = document.createElement("li");
      li.className = "expense-row";

      const info = document.createElement("div");
      info.className = "expense-info";

      const name = document.createElement("span");
      name.className = "expense-name";
      name.textContent = item.title;

      const detail = document.createElement("span");
      detail.className = "expense-detail";
      detail.textContent = `${item.category} · ${formatDateLabel(item.date)}`;

      info.append(name, detail);

      const end = document.createElement("div");
      end.className = "expense-end";

      const amount = document.createElement("span");
      amount.className = "expense-amount";
      amount.textContent = formatINR(item.amount);

      const removeBtn = document.createElement("button");
      removeBtn.className = "row-action-btn";
      removeBtn.type = "button";
      removeBtn.textContent = "Remove";
      removeBtn.setAttribute("aria-label", `Remove ${item.title}`);
      removeBtn.addEventListener("click", () => {
        state.expenses = state.expenses.filter((entry) => entry.id !== item.id);
        saveState();
        renderAll();
        showToast(`Removed "${item.title}"`);
      });

      end.append(amount, removeBtn);
      li.append(info, end);
      settingsExpenseList.appendChild(li);
    }
  }
}

function renderAll() {
  renderTrackScreen();
  renderSettingsScreen();
}

function navigateTo(screenName, updateHash = true) {
  const target = screens[screenName] ? screenName : "track";
  setMenuOpen(false);

  for (const [key, section] of Object.entries(screens)) {
    section.hidden = key !== target;
  }

  if (updateHash) {
    window.location.hash = `#${target}`;
  }

  if (target === "add") {
    addExpenseForm.reset();
    expenseDateInput.value = getTodayIso();
    clearAddFormErrors();
    expenseTitleInput.focus();
  } else if (target === "settings") {
    renderSettingsScreen();
    monthlyBudgetInput.focus();
  } else {
    renderTrackScreen();
  }

  window.scrollTo({ top: 0, behavior: "instant" });
}

function syncFromHash() {
  const raw = window.location.hash.replace("#", "");
  if (raw === "add" || raw === "settings" || raw === "track") {
    navigateTo(raw, false);
  } else {
    navigateTo("track", false);
  }
}

// Menu controls
moreMenuBtn.addEventListener("click", (event) => {
  event.stopPropagation();
  setMenuOpen(moreMenu.hidden);
});

document.addEventListener("click", (event) => {
  if (!moreMenu.hidden && !moreMenu.contains(event.target) && event.target !== moreMenuBtn) {
    setMenuOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !moreMenu.hidden) {
    setMenuOpen(false);
    moreMenuBtn.focus();
  }
});

// Navigation actions
goAddExpenseBtn.addEventListener("click", () => navigateTo("add"));
menuSettingsBtn.addEventListener("click", () => navigateTo("settings"));
footerSettingsBtn.addEventListener("click", () => navigateTo("settings"));
addBackBtn.addEventListener("click", () => navigateTo("track"));
addCancelBtn.addEventListener("click", () => navigateTo("track"));
settingsBackBtn.addEventListener("click", () => navigateTo("track"));

// Screen 2: Add Expense validation & submission
expenseTitleInput.addEventListener("input", () => {
  if (expenseTitleInput.value.trim().length >= 2) {
    setFieldError(expenseTitleInput, expenseTitleError, "");
  }
});

expenseAmountInput.addEventListener("input", () => {
  const val = Number(expenseAmountInput.value);
  if (Number.isFinite(val) && val > 0) {
    setFieldError(expenseAmountInput, expenseAmountError, "");
  }
  updateAddBudgetWarning();
});

expenseDateInput.addEventListener("input", () => {
  if (expenseDateInput.value) {
    setFieldError(expenseDateInput, expenseDateError, "");
  }
});

addExpenseForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = expenseTitleInput.value.trim();
  const rawAmount = expenseAmountInput.value.trim();
  const amount = Number(rawAmount);
  const category = expenseCategoryInput.value;
  const date = expenseDateInput.value;

  let firstInvalid = null;

  if (!title) {
    setFieldError(
      expenseTitleInput,
      expenseTitleError,
      "Enter a short name for this expense, like 'Lunch' or 'Bus pass'."
    );
    firstInvalid = firstInvalid || expenseTitleInput;
  } else if (title.length < 2) {
    setFieldError(
      expenseTitleInput,
      expenseTitleError,
      "Expense name must be at least 2 characters."
    );
    firstInvalid = firstInvalid || expenseTitleInput;
  } else {
    setFieldError(expenseTitleInput, expenseTitleError, "");
  }

  if (!rawAmount || Number.isNaN(amount)) {
    setFieldError(
      expenseAmountInput,
      expenseAmountError,
      "Enter how much you spent using numbers only."
    );
    firstInvalid = firstInvalid || expenseAmountInput;
  } else if (amount <= 0) {
    setFieldError(
      expenseAmountInput,
      expenseAmountError,
      "Amount must be greater than ₹0."
    );
    firstInvalid = firstInvalid || expenseAmountInput;
  } else if (amount > 1000000) {
    setFieldError(
      expenseAmountInput,
      expenseAmountError,
      "Amount looks too high. Enter a value under ₹10,00,000."
    );
    firstInvalid = firstInvalid || expenseAmountInput;
  } else {
    setFieldError(expenseAmountInput, expenseAmountError, "");
  }

  if (!date) {
    setFieldError(expenseDateInput, expenseDateError, "Choose the date of this expense.");
    firstInvalid = firstInvalid || expenseDateInput;
  } else if (date > getTodayIso()) {
    setFieldError(
      expenseDateInput,
      expenseDateError,
      "Date cannot be in the future. Pick today or an earlier date."
    );
    firstInvalid = firstInvalid || expenseDateInput;
  } else {
    setFieldError(expenseDateInput, expenseDateError, "");
  }

  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  const newEntry = {
    id: `exp-${Date.now()}`,
    title,
    amount: Math.round(amount),
    category,
    date,
  };

  state.expenses.unshift(newEntry);
  saveState();
  renderAll();
  navigateTo("track");
  showToast(`Saved "${title}" (${formatINR(newEntry.amount)})`);
});

// Screen 3: Budget Settings validation & submission
monthlyBudgetInput.addEventListener("input", () => {
  const val = Number(monthlyBudgetInput.value);
  if (Number.isFinite(val) && val >= 100) {
    setFieldError(monthlyBudgetInput, monthlyBudgetError, "");
  }
});

budgetSettingsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const raw = monthlyBudgetInput.value.trim();
  const budget = Number(raw);

  if (!raw || Number.isNaN(budget)) {
    setFieldError(
      monthlyBudgetInput,
      monthlyBudgetError,
      "Enter a monthly budget using numbers only."
    );
    monthlyBudgetInput.focus();
    return;
  }

  if (budget < 100) {
    setFieldError(
      monthlyBudgetInput,
      monthlyBudgetError,
      "Monthly budget must be at least ₹100."
    );
    monthlyBudgetInput.focus();
    return;
  }

  if (budget > 10000000) {
    setFieldError(
      monthlyBudgetInput,
      monthlyBudgetError,
      "Enter a monthly budget under ₹1,00,00,000."
    );
    monthlyBudgetInput.focus();
    return;
  }

  setFieldError(monthlyBudgetInput, monthlyBudgetError, "");
  state.monthlyBudget = Math.round(budget);
  saveState();
  renderAll();
  navigateTo("track");
  showToast(`Monthly budget updated to ${formatINR(state.monthlyBudget)}`);
});

// Empty state & sample data actions
function clearAllExpenses() {
  setMenuOpen(false);
  if (state.expenses.length === 0) {
    showToast("Expenses are already empty.");
    return;
  }
  state.expenses = [];
  saveState();
  renderAll();
  showToast("Cleared all expenses (showing empty state)");
}

function resetSampleData() {
  setMenuOpen(false);
  state = createDefaultState();
  saveState();
  renderAll();
  showToast("Sample student budget data loaded");
}

menuClearBtn.addEventListener("click", clearAllExpenses);
settingsClearBtn.addEventListener("click", clearAllExpenses);
menuResetBtn.addEventListener("click", resetSampleData);
settingsResetBtn.addEventListener("click", resetSampleData);

// Export CSV with empty-state error message
exportCsvBtn.addEventListener("click", () => {
  setMenuOpen(false);

  if (state.expenses.length === 0) {
    showToast("Nothing to export yet. Add at least one expense first.", true);
    return;
  }

  const csvRows = [
    ["Item", "Category", "Date", "Amount (INR)"],
    ...state.expenses.map((item) => [
      item.title.replace(/"/g, '""'),
      item.category,
      item.date,
      String(item.amount),
    ]),
  ];

  const csvContent = csvRows
    .map((row) => row.map((cell) => `"${cell}"`).join(","))
    .join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "student-expenses.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  showToast(`Exported ${state.expenses.length} expenses to CSV`);
});

window.addEventListener("hashchange", syncFromHash);

renderAll();
syncFromHash();
