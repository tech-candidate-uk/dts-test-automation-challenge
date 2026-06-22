import { test } from '../fixtures/pageFixtures';
import { validUser } from '../test-data/loginData';
import { Logger } from '../utils/logger';

test.describe('Login - positive scenarios', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can log in with valid credentials', async ({ loginPage, inventoryPage }) => {
    Logger.step(`Logging in as ${validUser.username}`);
    await loginPage.login(validUser.username, validUser.password);

    await inventoryPage.expectLoadedSuccessfully();
    Logger.info('Login successful - inventory page loaded as expected');
  });

  test('successful login does not display an error message', async ({
    loginPage,
    inventoryPage,
  }) => {
    await loginPage.login(validUser.username, validUser.password);
    await inventoryPage.expectLoadedSuccessfully();
    await loginPage.expectNoErrorMessage();
  });

  test('logged in user can log out and return to login page', async ({
    loginPage,
    inventoryPage,
  }) => {
    await loginPage.login(validUser.username, validUser.password);
    await inventoryPage.expectLoadedSuccessfully();

    await inventoryPage.logout();
    await loginPage.expectOnLoginPage();
  });
});
