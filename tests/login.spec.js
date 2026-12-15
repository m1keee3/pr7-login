const { randomBytes, randomUUID } = require('node:crypto');
const { test, expect } = require('@playwright/test');

async function dismissFirstVisitNotices(page) {
  await page.goto('/');

  await expect(page.getByText('All Products', { exact: true })).toBeVisible();
  const welcomeClose = page.getByRole('button', { name: 'Close Welcome Banner' });
  await expect(welcomeClose).toBeVisible();
  await welcomeClose.click();
  await expect(welcomeClose).toBeHidden();

  const cookieDismiss = page.getByRole('button', { name: 'dismiss cookie message' });
  await expect(cookieDismiss).toBeVisible();
  await cookieDismiss.click();
  await expect(cookieDismiss).toBeHidden();
}

async function openLogin(page) {
  await page.goto('/#/login');
  await expect(page.getByRole('heading', { name: 'Login', exact: true })).toBeVisible();
}

async function registerFreshTrainingAccount(page) {
  await dismissFirstVisitNotices(page);
  await page.goto('/#/register');
  await expect(page.getByRole('heading', { name: 'User Registration' })).toBeVisible();

  const email = `pr7-${randomUUID()}@example.com`;
  const password = `p7-${randomBytes(8).toString('hex')}`;

  await page.getByRole('textbox', { name: 'Email address field' }).fill(email);
  await page.getByRole('textbox', { name: 'Field for the password' }).fill(password);
  await page.getByRole('textbox', { name: 'Field to confirm the password' }).fill(password);
  await page.locator('#securityQuestionControl').click();
  await page.getByRole('option', { name: 'Your favorite book?' }).click();
  await page.getByRole('textbox', { name: 'Field for the answer to the security question' }).fill('pr7-fixture-answer');
  await page.locator('#registerButton').click();
  await expect(page).toHaveURL(/#\/login$/);

  const accountButton = page.getByRole('button', { name: 'Show/hide account menu' });
  await accountButton.click();
  const logoutItem = page.getByRole('menuitem', { name: 'Logout' });
  if (await logoutItem.isVisible()) {
    await logoutItem.click();
    await expect(logoutItem).toBeHidden();
  }

  // Reload the app shell to clear Angular Material's lingering menu backdrop after logout.
  await page.goto('/');

  return { email, password };
}

test('JS-TC-01 — вход с корректными данными', async ({ page }) => {
  const user = await registerFreshTrainingAccount(page);
  await openLogin(page);

  await page.getByRole('textbox', { name: 'Text field for the login email' }).fill(user.email);
  await page.getByRole('textbox', { name: 'Text field for the login password' }).fill(user.password);
  await page.locator('#loginButton').click();
  await page.getByRole('button', { name: 'Show/hide account menu' }).click();

  await expect(page.getByRole('menuitem', { name: 'Go to user profile' })).toContainText(user.email);
  await expect(page.getByRole('menuitem', { name: 'Logout' })).toBeVisible();
});

test('JS-TC-02 — вход недоступен при пустых обязательных полях', async ({ page }) => {
  await dismissFirstVisitNotices(page);
  await openLogin(page);

  await expect(page.getByRole('textbox', { name: 'Text field for the login email' })).toHaveValue('');
  await expect(page.getByRole('textbox', { name: 'Text field for the login password' })).toHaveValue('');
  await expect(page.locator('#loginButton')).toBeDisabled();
});

test('JS-TC-03 — неверный пароль показывает сообщение об ошибке', async ({ page }) => {
  const user = await registerFreshTrainingAccount(page);
  await openLogin(page);

  await page.getByRole('textbox', { name: 'Text field for the login email' }).fill(user.email);
  await page.getByRole('textbox', { name: 'Text field for the login password' }).fill(`${user.password}-wrong`);
  await page.locator('#loginButton').click();

  await expect(page).toHaveURL(/#\/login$/);
  await expect(page.getByText('Invalid email or password.', { exact: true })).toBeVisible();
});
