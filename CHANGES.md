# GharKharcha — Placement-Ready Upgrade: What Changed

## Maintenance pass — bug fixes & feature cleanup (this update)

SMTP was never configured in `backend/.env` (all `SMTP_*` values were blank),
so the email-dependent features below were **incomplete/non-functional** and
have been fully removed rather than left half-working, per project decision:

- **Forgot / Reset Password** — removed end-to-end: `ForgotPassword.jsx`,
  `ResetPassword.jsx`, `authService.forgotPassword/resetPassword`,
  `AuthContext.resetPassword`, the `/forgot-password` and
  `/reset-password/:token` routes, the backend `forgotPassword`/`resetPassword`
  controllers + routes + validators, `utils/generateResetToken.js`,
  `utils/mailer.js`, and the `resetPasswordToken`/`resetPasswordExpires`
  fields on the `User` model. Login's "Forgot password?" link is gone too.
- **Email My Report** — removed `reportService.js`, the "Email Me My Report"
  button on the Reports page, `backend/controllers/reportController.js`,
  `backend/routes/reportRoutes.js`, `backend/utils/emailReport.js`, and the
  monthly-report cron job in `server.js`. **Export CSV** and **Export PDF**
  remain and are unaffected. `nodemailer` was dropped from
  `backend/package.json` since nothing uses it anymore.

Other fixes in this pass:
- **Logout** now redirects to the Landing page (`/`) instead of `/login`,
  from both the Navbar and the Profile page, and still fully clears the
  stored token/user.
- **Notifications** now actually cover Expense Added / Updated / Deleted and
  Profile Updated, in addition to the existing Budget Alert / Budget Exceeded
  events — each pushes a persistent entry into the notification bell (backed
  by the existing `NotificationContext`/localStorage), not just a toast.
- **Profile Updated** needed a real update flow to hook into, so
  `Profile.jsx` gained a small inline "Edit name" control backed by a new
  `PUT /api/auth/profile` endpoint (`authController.updateProfile`).
- **Social links** — GitHub/LinkedIn on the Landing page (Contact section
  and footer) now point to the real profiles; the placeholder mailto "Email"
  button/link has been removed from both places.
- **Landing page stats strip** — restyled with icon-accented glass cards on
  a richer primary-color gradient background, replacing the flat solid-green
  block. Content/copy is unchanged; this is a visual-only update.

---

This is a summary of everything added/modified on top of your existing MERN
project. Nothing in the original architecture, auth flow, or CRUD routes was
removed — only extended.

## Setup (do this first)

```bash
# backend
cd backend
npm install          # installs node-cron, nodemailer (new) + existing deps
cp .env.example .env # if you don't already have one — otherwise just edit .env
npm run dev

# frontend
cd frontend
npm install           # installs i18next, react-i18next, i18next-browser-languagedetector,
                       # jspdf, jspdf-autotable (new) + existing deps
npm run dev
```

I could not run `npm install` or a build here (this sandbox has no network
access and the uploaded `node_modules` was a Windows build, incompatible with
this Linux container), so please run a build locally and fix anything your
specific dependency versions surface — but every file was hand-reviewed and
brace/paren-balance and JSON-validity checked.

## Feature 1 — Voice Expense Entry
- `useSpeechRecognition.js` rewritten: browser-only `SpeechRecognition` /
  `webkitSpeechRecognition`, with `supported` detection, start/stop, and
  mapped error messages (no speech, mic denied, no mic, network).
- `SpeechButton.jsx` rewritten: start/stop button, pulsing "Listening..."
  indicator, transcript preview, inline error banner, example phrases.
- `voiceParser.js` (already present) parses "Milk 60", "Petrol 1200" etc. into
  `{title, amount, category}`.
- **`ExpenseForm.jsx` built from scratch** and wired to all of the above —
  voice prefills the fields, user can still edit everything before saving.

## Feature 2 — Multilingual Support (react-i18next)
- `src/i18n/index.js` + `locales/{en,hi,ta,te}.json`.
- Instant switching (no refresh) via a language dropdown in the Navbar.
- Translated: Navbar, Sidebar, Dashboard headings/stat labels, the entire
  ExpenseForm (labels, placeholders, validation messages), Budget page,
  Reports buttons, and all budget alerts.
- Login/Register/Landing/Profile were left in English — they follow the exact
  same `useTranslation()` pattern, so extending coverage there is a
  copy-paste job if you want full app coverage for the interview demo.

## Feature 3 — Budget Alerts
- Backend (`dashboardController`, `budgetController`) now returns an
  uncapped `budgetPercentage` + `budgetAlertLevel` (`safe/warning/danger/exceeded`)
  at 80% / 90% / 100%.
- `BudgetAlert.jsx` — a banner shown on Dashboard and Budget pages, yellow at
  80%, orange at 90%, red at 100%+.

## Feature 4 — Recurring Expenses
- `Expense` model gained `isRecurring`, `recurringFrequency`, `recurringEndDate`,
  `nextRecurringDate`, `parentRecurringId`.
- `utils/recurringExpense.js` materializes due occurrences (weekly/monthly/yearly).
  It runs automatically whenever `/api/expenses`, `/api/budget`, or
  `/api/dashboard` is hit, **and** via a daily `node-cron` job in `server.js`
  as a safety net for when nobody's actively using the app.
- `ExpenseForm.jsx` has a "Make this a recurring expense" checkbox with
  frequency + optional end date. `ExpenseCard.jsx` shows a small recurring
  badge.

## Feature 5 — Advanced Analytics
- `dashboardController` now returns: weekly chart data (last 7 days),
  highest/lowest single expense, average daily & monthly expense, and an
  expense trend vs. last month (%, up/down).
- New `ExpenseWeeklyChart.jsx`. Dashboard and Reports pages both show the
  full set: pie (by category), 6-month bar, weekly bar, daily line (Reports),
  recent transactions, and the new stat cards.

## Feature 6 — Export (CSV & PDF)
- Backend: `GET /api/expenses/export/csv` streams a CSV (auth-protected).
- Frontend: `utils/exportUtils.js` — `exportExpensesToCSV()` downloads that
  CSV via an authenticated blob fetch; `exportExpensesToPDF()` builds a PDF
  client-side with `jspdf` + `jspdf-autotable` from whatever expenses are
  currently loaded. Buttons live on the Expenses list and Reports pages.

## Feature 7 — Dark Mode
- `tailwind.config.js` → `darkMode: "class"`.
- `ThemeContext.jsx` + `useTheme.js` — toggle persisted in `localStorage`,
  applied by toggling `.dark` on `<html>`. Toggle button in the Navbar.
- Dark variants added to the shared `.card`, `.btn-primary`, `.btn-secondary`,
  `.input-field` classes (used almost everywhere), plus explicit `dark:`
  classes on Navbar, Sidebar, MainLayout, Dashboard, Budget, Reports,
  ExpenseList, ExpenseCard, StatCard, BudgetCard, BudgetAlert. Login/Register/
  Landing/Profile weren't touched — same pattern applies if you want 100%
  coverage.

## Feature 8 — Monthly Email Reports
- `utils/mailer.js` — a Nodemailer transporter built from `SMTP_*` env vars
  (see `backend/.env`). Fails soft (logs + returns `{sent:false}`) if SMTP
  isn't configured, so nothing crashes without credentials.
- `utils/emailReport.js` — builds the HTML report (total, budget status,
  category breakdown, highest category) and sends it.
- Automated: a `node-cron` job in `server.js` runs at 08:00 on the 1st of
  every month and emails every user their previous month's report.
- On-demand: `POST /api/reports/email` + an "Email Me My Report" button on
  the Reports page, for demoing without waiting for the 1st of the month.
- **To actually receive emails**, fill in `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`
  in `backend/.env` (e.g. Gmail SMTP + an App Password).

## Known scope notes
- i18n and dark mode are fully wired end-to-end and cover the core app
  surfaces called out in the spec; Login/Register/Landing/Profile were
  intentionally left as-is to keep this change set reviewable — extending
  them is mechanical (same `useTranslation()` / `dark:` patterns already used
  elsewhere).
- I couldn't run `npm install` or a production build in this environment
  (no network access, and the project's checked-in `node_modules` was built
  for Windows). Please run a local build before your interview/demo.
