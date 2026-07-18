# Test Automation Framework — SauceDemo Login

A Playwright/TypeScript test automation framework covering the login functionality of [SauceDemo](https://www.saucedemo.com), built as a technical activity submission.

## Tech stack

- **Language:** TypeScript (a typed superset of JavaScript, one of the activity's listed language options; Playwright Test runs `.ts` files natively with no separate build step)
- **Framework:** Playwright Test
- **Application under test:** [saucedemo.com](https://www.saucedemo.com) — a publicly available demo e-commerce login application maintained by Sauce Labs for test automation practice

**Why TypeScript over plain JavaScript:** TypeScript was chosen as it adds static typing on top of JavaScript, catching type-related errors at compile time and improving long-term maintainability of the framework, while remaining fully compatible with Playwright's JavaScript-based test runner.

## Project structure

```
.
├── pages/                  # Page Object Model classes
│   ├── LoginPage.ts
│   └── InventoryPage.ts
├── fixtures/                # Custom Playwright fixtures (page object injection)
│   └── pageFixtures.ts
├── test-data/                # Centralised, data-driven test data
│   └── loginData.ts
├── tests/                   # Test specs
│   ├── login.positive.spec.ts
│   ├── login.negative.spec.ts
│   └── login.accessibility.spec.ts
├── utils/
│   └── logger.ts             # Lightweight execution logging
├── .github/workflows/
│   └── playwright.yml        # CI pipeline (GitHub Actions)
├── playwright.config.ts
├── tsconfig.json
├── package.json
├── .prettierrc.json
├── .prettierignore
└── .env.example
```

## Setup and running the tests

**Prerequisites:** Node.js 18+ and npm.

1. Clone the repository and move into the project folder.
2. Install dependencies:
   ```bash
   npm ci
   ```
3. Install Playwright's browser binaries (required once per machine/environment):
   ```bash
   npx playwright install --with-deps
   ```
4. Copy `.env.example` to `.env` and fill in the values (required - `BASE_URL` and credentials are read directly from the environment, with no hardcoded fallback in the config). For this challenge, use SauceDemo's base URL and its publicly documented standard test account:
   ```bash
   cp .env.example .env
   ```
   ```dotenv
   BASE_URL=https://www.saucedemo.com
   VALID_USERNAME=standard_user
   VALID_PASSWORD=secret_sauce
   ```
5. Run the full suite (all scenarios, across Chromium, Firefox and WebKit):
   ```bash
   npm test
   ```

### Other useful commands

```bash
npm run test:headed     # run with a visible browser window
npm run test:ui         # open Playwright's interactive UI mode
npm run test:ci         # run in CI mode locally (cross-platform via cross-env)
npm run report          # open the last HTML report
npm run typecheck       # type-check without emitting files
npm run lint            # ESLint (TypeScript + Playwright rules, type-aware)
npm run lint:fix        # ESLint with auto-fix
npm run check           # typecheck + lint + format:check, all together
npm run format          # auto-format all files with Prettier
npm run format:check    # check formatting without writing changes (used in CI)
```

After a run, an HTML report (with screenshots, video, and trace on failure) is generated in `playwright-report/`, and a JUnit XML result file is written to `test-results/junit-results.xml` for CI ingestion.

## Running in CI

The GitHub Actions workflow (`.github/workflows/playwright.yml`) runs on every push/PR to `main`. It requires the following to be set under **Settings → Secrets and variables → Actions** before the workflow will pass:

| Name             | Type       | Value for this challenge    |
| ---------------- | ---------- | --------------------------- |
| `BASE_URL`       | Variable   | `https://www.saucedemo.com` |
| `VALID_USERNAME` | Variable   | `standard_user`             |
| `VALID_PASSWORD` | **Secret** | `secret_sauce`              |

`BASE_URL` and `VALID_USERNAME` are set as repository **variables** - non-sensitive values, visible in logs. `VALID_PASSWORD` is set as a **secret** - even though SauceDemo's test password is publicly documented and not sensitive in this particular case, a password field is conventionally treated as sensitive, so it is handled that way here. The same pattern would carry over directly to a project with genuine credentials. GitHub masks secret values in workflow logs automatically.

The framework reads all three the same way locally (via `.env`) and in CI (via the variables/secret above) - there's no hardcoded fallback in either environment, so a missing value fails loudly rather than silently running against an unintended default.

## Test coverage

**Positive scenarios** (`login.positive.spec.ts`)
- Standard user logs in successfully and reaches the inventory page
- Successful login displays no error message
- Logged-in user can log out and is returned to the login page

**Negative scenarios** (`login.negative.spec.ts`) — data-driven from `test-data/loginData.ts`:
- Locked-out user
- Incorrect password
- Unregistered username
- Empty username
- Empty password
- Both fields empty
- Error message can be dismissed
- Error clears correctly after correcting credentials and resubmitting

Each negative case asserts both that the correct user-facing error message appears **and** that the user remains on the login page, to catch any case where invalid credentials might partially authenticate.

**Accessibility** (`login.accessibility.spec.ts`):
- Login page has no detectable WCAG 2.1 A/AA violations, scanned with axe-core via `@axe-core/playwright`

Automated accessibility scanning catches a meaningful subset of WCAG issues (missing labels, colour contrast, ARIA misuse) but not all of them - manual review and screen reader testing remain necessary for full WCAG coverage.

## Design choices and rationale

- **Page Object Model**: Locators and page interactions are encapsulated in `pages/`, separate from test intent in `tests/`. This keeps specs readable and means UI changes only require updating one file rather than every test that touches that element.

- **Custom fixtures**: `fixtures/pageFixtures.ts` extends Playwright's base test to inject ready-to-use page objects, removing repetitive instantiation from every test and keeping fixture scope per-test (consistent with Playwright's parallel execution model).

- **Data-driven negative testing**: Rather than one hand-written test per invalid-credential case, `login.negative.spec.ts` loops over a shared data array. New scenarios can be added as data only, without touching test logic.

- **Layered assertions**: Login success is verified by both URL and a content-level signal (the "Products" title and at least one inventory item rendering), not URL alone — this avoids false positives where a redirect occurs but the page fails to render correctly.

- **Reporting**: three reporters are configured (list, HTML, JUnit). JUnit XML is a standard, cross-tool format - in CI, `dorny/test-reporter` parses it into a readable summary directly in the workflow run (pass/fail counts per test, without needing to download and open the HTML report). Both the HTML report and raw JUnit XML are also uploaded as downloadable artifacts for deeper inspection.

- **Resilience for CI**: `trace: 'retain-on-failure'`, `screenshot: 'only-on-failure'` and `video: 'retain-on-failure'` keep local runs fast while still capturing full failure evidence in CI.

- **Environment configuration**: `BASE_URL` and credentials are read directly from the environment (`.env` locally; repository variables/secrets in CI - `VALID_PASSWORD` specifically as a secret, the others as plain variables), with no hardcoded fallback anywhere in the config - see "Running in CI" above for the required setup.

- **Node.js version alignment**: CI runs on Node.js 24 (the current Active LTS line), not an older pinned version, and `@types/node` is set to `^24.0.0` to match - `@types/node`'s major version tracks the Node.js major version it provides type definitions for, so the two should always move together rather than being upgraded independently.

- **Locator strategy**: locators follow Playwright's recommended priority - role/accessible-name first, then test attributes, falling back to id/class only where nothing better exists. SauceDemo's inputs have no `<label>` elements, so `getByLabel` isn't available; `getByTestId` is used instead (configured for the app's `data-test` attribute rather than Playwright's default `data-testid`). The login button is `<input type="submit" value="Login">`, which exposes an implicit "button" role with its `value` as the accessible name, so `getByRole('button', { name: 'Login' })` is used there. Two locators deliberately fall back to lower tiers after checking the real markup: the burger menu button (its `data-test` attribute sits on a decorative icon inside it, not the interactive element itself) and the login page logo (`.login_logo`, which has no `data-test`, role, or label at all) - in both cases, `id`/class is genuinely the most stable option available, not an unverified default.

- **Linting beyond type-checking**: `tsc --noEmit` catches type errors but not a missing `await` on a Playwright action or assertion - syntactically valid, but a common real cause of test flakiness, since the action fires and the test moves on before it resolves. ESLint with `@typescript-eslint/no-floating-promises` and `await-thenable` (both recommended in Playwright's own official best-practices documentation) closes that gap; `eslint-plugin-playwright` adds rules specific to test patterns, such as flagging a test with no assertion. Since this suite's assertions live inside Page Object methods (e.g. `expectErrorMessage`) rather than as inline `expect()` calls in the test body, the rule's default detection was reconfigured via `assertFunctionPatterns` to recognise that convention, rather than disabling the check outright.

- **Worker concurrency tuned to the target site**: Workers are capped at 3 (rather than Playwright's default of one-per-CPU-core) and navigation timeout extended to 30s, since SauceDemo is a shared public demo environment rather than an isolated test environment. An initial run with higher default concurrency produced intermittent `page.goto` timeouts under load - not a defect in the framework, but the site responding slowly to several simultaneous fresh page loads. Reducing concurrency and adding timeout headroom resolved this consistently on retest.

- **WebKit first-navigation cold start (observed, not a defect)**: On a first run after a clean install, the three WebKit positive-path tests showed a `page.goto` step taking ~22s, while the same step took under 1s on Chromium and Firefox and on subsequent WebKit runs. Trace analysis confirmed the time was spent entirely within navigation itself, before any page assertions ran - consistent with a one-time WebKit engine cold-start cost (cache/session/font initialisation) rather than an application or test issue. This is a known characteristic of WebKit in fresh local/CI environments. It was deliberately left untouched rather than masked with an inflated global timeout, since doing so would risk hiding genuine slowness in future runs.

- **Excluded users**: SauceDemo's `problem_user` and `performance_glitch_user` accounts have known, by-design UI defects/delays. These are deliberately excluded from the core login suite, as they test UI robustness and performance rather than login logic itself, and would be better covered by separate, purpose-built test cases.

## Improvements with more time

- Add a dedicated exploratory/regression suite for `problem_user` and `performance_glitch_user` to specifically characterise their known UI quirks.

- Add visual regression checks for the login page using Playwright's built-in screenshot comparison.

- Parameterise the base URL/environment more fully (e.g. dev/staging/prod) via `.env` and CI environment variables/secrets, rather than a single default.

- Add a lightweight API-level check (if/when an API layer is available) to validate auth behaviour independent of the UI, reducing reliance on UI-only verification.

- Extend CI to run against multiple Node versions and publish the HTML report automatically to a static hosting step or PR comment for easier review.

- Adopt Playwright's `storageState` to save and reuse an authenticated session, if the suite grew to include many tests on pages *beyond* login (e.g. cart, checkout) where repeating the login UI flow on every test would slow the suite without adding coverage. Not used here, since login is the functionality under test in this challenge - reusing a saved session would bypass the exact behaviour most of these tests are written to exercise.

- Shard the CI run across multiple parallel jobs (Playwright's `--shard` flag) once the suite grows large enough that wall-clock CI time becomes a bottleneck - not warranted yet at 36 tests across 3 browsers, which completes in well under a minute.

- Add mobile viewport coverage as additional Playwright projects (e.g. `devices['iPhone 14']`), since responsive login forms have real-world failure modes (overlapping elements, on-screen keyboard obscuring the submit button) that desktop-only testing wouldn't catch.

- Automate a Confluence summary report on each pipeline run, parsed from the JUnit/HTML output already generated, covering: total/passed/failed/flaky/skipped counts and pass rate; a per-browser breakdown (useful here specifically, since WebKit showed different timing behaviour to Chromium/Firefox during development - see the cold-start note above); failed/flaky test names linking directly to their trace and screenshot artifacts rather than just the overall pipeline; retry count and which attempt ultimately passed; run duration; and a link back to the workflow run and commit SHA so a reader can trace the report to the exact code state that produced it. A trend view comparing pass rate/duration against recent prior runs would extend this from a single-run snapshot into a regression-detection signal over time.
