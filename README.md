Submit a hackathon project on HackIndia with at least 3 working screens or flows that show clear visual hierarchy, spacing, readable type, accessible contrast, empty and error states, and understandable button or error copy.

---

# Track expenses — Student Budget Dashboard

A 3-screen interactive UI/UX web prototype built for the HackIndia UI/UX course project.

## Working Screens & Flows

1. **Screen 1 — `Track expenses` (`#track`)**
   - Shows the most important information first (**Remaining this month**, progress bar, and budget status pill) alongside a single primary action (**Add expense**).
   - Groups **Recent expenses** above **Category split** (per `screen-audit.md`) and tucks secondary actions (**Budget settings**, **Export CSV**, **Clear all expenses**, **Load sample data**) inside the `⋯` menu and quiet footer link.
   - Displays clear empty states when no expenses are logged.

2. **Screen 2 — `Add expense` (`#add`)**
   - Full-width, left-aligned form for logging a new expense (name, amount, category, date) with one primary **Save expense** action and a secondary **Cancel** button.
   - Includes accessible field-level error states (`aria-invalid`, `aria-describedby`, clear corrective copy) and a live budget-overrun warning if an entry exceeds the remaining monthly budget.

3. **Screen 3 — `Budget settings` (`#settings`)**
   - Lets students update their monthly budget limit with inline validation and **Save budget** primary action.
   - Lists saved expenses with individual **Remove** actions, **Clear all expenses** (to preview empty states), and **Load sample data**.

## UI/UX Principles Applied

- **Visual Hierarchy:** One short screen title, one primary CTA per screen, grouped information cards, secondary actions moved lower or behind a menu.
- **Spacing Scale (`4px` base):** Strictly uses `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, and `48px` tokens.
- **Edge Alignment:** Shared left edge across headings, body text, form fields, cards, and full-width primary buttons.
- **Colour Palette & Contrast:** Single brand teal (`#0f766e`), neutral surfaces/borders/text, and semantic status colours (`success`, `warning`, `error`) meeting WCAG AA contrast.

## How to Run

Open `index.html` directly in any modern browser (no build step or dependencies required). Data persists locally in `localStorage`.

---

# Track expenses — Student Budget Dashboard

A 3-screen interactive UI/UX web prototype built for the HackIndia UI/UX course project.

## Working Screens & Flows

1. **Screen 1 — `Track expenses` (`#track`)**
   - Shows the most important information first (**Remaining this month**, progress bar, and budget status pill) alongside a single primary action (**Add expense**).
   - Groups **Recent expenses** above **Category split** (per `screen-audit.md`) and tucks secondary actions (**Budget settings**, **Export CSV**, **Clear all expenses**, **Load sample data**) inside the `⋯` menu and quiet footer link.
   - Displays clear empty states when no expenses are logged.

2. **Screen 2 — `Add expense` (`#add`)**
   - Full-width, left-aligned form for logging a new expense (name, amount, category, date) with one primary **Save expense** action and a secondary **Cancel** button.
   - Includes accessible field-level error states (`aria-invalid`, `aria-describedby`, clear corrective copy) and a live budget-overrun warning if an entry exceeds the remaining monthly budget.

3. **Screen 3 — `Budget settings` (`#settings`)**
   - Lets students update their monthly budget limit with inline validation and **Save budget** primary action.
   - Lists saved expenses with individual **Remove** actions, **Clear all expenses** (to preview empty states), and **Load sample data**.

## UI/UX Principles Applied

- **Visual Hierarchy:** One short screen title, one primary CTA per screen, grouped information cards, secondary actions moved lower or behind a menu.
- **Spacing Scale (`4px` base):** Strictly uses `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, and `48px` tokens.
- **Edge Alignment:** Shared left edge across headings, body text, form fields, cards, and full-width primary buttons.
- **Colour Palette & Contrast:** Single brand teal (`#0f766e`), neutral surfaces/borders/text, and semantic status colours (`success`, `warning`, `error`) meeting WCAG AA contrast.

## How to Run

Open `index.html` directly in any modern browser (no build step or dependencies required). Data persists locally in `localStorage`.
