import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object for the post-login Products/Inventory page.
 * Login success is verified via URL plus a rendered element, to avoid
 * a false pass where the redirect happens but the page fails to load.
 *
 * The burger menu button has no data-test attribute (only its decorative
 * icon does), so id is the most stable locator available for it.
 */
export class InventoryPage {
  readonly page: Page;
  readonly pageTitle: Locator;
  readonly burgerMenuButton: Locator;
  readonly logoutLink: Locator;
  readonly inventoryItems: Locator;

  constructor(page: Page) {
    this.page = page;
    this.pageTitle = page.getByTestId('title');
    this.burgerMenuButton = page.locator('#react-burger-menu-btn');
    this.logoutLink = page.getByRole('link', { name: 'Logout' });
    this.inventoryItems = page.getByTestId('inventory-item');
  }

  async expectLoadedSuccessfully(): Promise<void> {
    await expect(this.page).toHaveURL(/inventory\.html$/);
    await expect(this.pageTitle).toHaveText('Products');
    await expect(this.inventoryItems.first()).toBeVisible();
  }

  async logout(): Promise<void> {
    await this.burgerMenuButton.click();
    await this.logoutLink.click();
  }
}
