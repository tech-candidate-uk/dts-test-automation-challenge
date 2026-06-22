import { test } from '../fixtures/pageFixtures';
import { negativeLoginScenarios, validUser } from '../test-data/loginData';
import { Logger } from '../utils/logger';

test.describe('Login - negative scenarios', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  for (const data of negativeLoginScenarios) {
    test(`rejects login - ${data.scenario}`, async ({ loginPage }) => {
      Logger.step(`Attempting login - ${data.scenario}`);
      await loginPage.login(data.username, data.password);

      await loginPage.expectErrorMessage(data.expectedError);
      await loginPage.expectOnLoginPage();
      Logger.info(`Correctly rejected: ${data.scenario}`);
    });
  }

  test('error message can be dismissed via close button', async ({ loginPage }) => {
    const lockedOutScenario = negativeLoginScenarios.find((s) => s.scenario === 'locked out user')!;
    await loginPage.login(lockedOutScenario.username, lockedOutScenario.password);
    await loginPage.expectErrorMessage(lockedOutScenario.expectedError);

    await loginPage.dismissError();
    await loginPage.expectNoErrorMessage();
  });

  test('error clears after correcting credentials and resubmitting', async ({
    loginPage,
    inventoryPage,
  }) => {
    const wrongPasswordScenario = negativeLoginScenarios.find(
      (s) => s.scenario === 'incorrect password',
    )!;
    await loginPage.login(wrongPasswordScenario.username, wrongPasswordScenario.password);
    await loginPage.expectErrorMessage(wrongPasswordScenario.expectedError);

    await loginPage.fillCredentials(validUser.username, validUser.password);
    await loginPage.loginButton.click();

    await inventoryPage.expectLoadedSuccessfully();
  });
});
