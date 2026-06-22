import { test, expect } from '../fixtures/pageFixtures';
import AxeBuilder from '@axe-core/playwright';

// Scoped to WCAG 2.1 A and AA, matching the JD's WCAG-aligned accessibility
// requirement. Automated scans catch a meaningful subset of WCAG violations
// (missing labels, colour contrast, ARIA misuse) but not all of them - manual
// review and screen reader testing remain necessary for full coverage.
test.describe('Login page - accessibility', () => {
  test('has no detectable WCAG 2.1 A/AA violations', async ({ page, loginPage }) => {
    await loginPage.goto();

    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();

    expect(results.violations).toEqual([]);
  });
});
