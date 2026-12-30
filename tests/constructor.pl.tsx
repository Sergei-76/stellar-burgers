import { test, expect, type Page } from '@playwright/test';

const BUN_ID = '643d69a5c3f7b9001cfa093c';
const MAIN_ID = '643d69a5c3f7b9001cfa0941';

const interceptBackend = async (page: Page): Promise<void> => {
  await page.routeFromHAR('./tests/hars/ingredients.har', {
    url: '**/api/ingredients*',
    update: false,
  });
  await page.routeFromHAR('./tests/hars/auth-user.har', {
    url: '**/api/auth/user*',
    update: false,
  });
  await page.routeFromHAR('./tests/hars/order.har', {
    url: '**/api/orders*',
    update: false,
  });
};

const setFakeTokens = async (page: Page): Promise<void> => {
  await page.addInitScript(() => {
    localStorage.setItem('accessToken', 'fake-access-token');
    localStorage.setItem('refreshToken', 'fake-refresh-token');
    document.cookie = 'accessToken=fake-access-token; path=/';
  });
};

test.describe('конструктор на моковых данных из HAR', () => {
  test.setTimeout(60_000);
  test.beforeEach(async ({ page }) => {
    await interceptBackend(page);
    await page.goto('/');
  });

  test('ингредиенты загружаются из HAR', async ({ page }) => {
    await expect(page.getByTestId(`ingredient-card-${BUN_ID}`)).toBeVisible({
      timeout: 15000,
    });
  });

  test('булка и начинка добавляются в конструктор', async ({ page }) => {
    await page
      .getByTestId(`ingredient-card-${BUN_ID}`)
      .getByRole('button', { name: /добавить/i })
      .click();

    await expect(page.getByTestId('bun_top')).toContainText('Краторная булка');
    await expect(page.getByTestId('bun_bottom')).toContainText('Краторная булка');

    await page
      .getByTestId(`ingredient-card-${MAIN_ID}`)
      .getByRole('button', { name: /добавить/i })
      .click();

    const fillings = page.getByTestId('fillings');
    await expect(fillings.getByTestId('no-fillings')).toBeHidden();
    await expect(fillings.locator('li')).toHaveCount(1);
    await expect(
      fillings.locator('li').filter({
        hasText: 'Биокотлета из марсианской Магнолии',
      })
    ).toHaveCount(1);
  });

  test('модалка ингредиента открывается и закрывается крестиком', async ({ page }) => {
    await page.getByTestId(`ingredient-card-${BUN_ID}`).click();

    const modal = page.getByRole('dialog');
    await expect(modal).toBeVisible();

    await modal.getByRole('button', { name: /закрыть/i }).click();
    await expect(modal).not.toBeVisible();
  });

  test('модалка ингредиента закрывается кликом по оверлею', async ({ page }) => {
    await page.getByTestId(`ingredient-card-${BUN_ID}`).click();

    const modal = page.getByRole('dialog');
    await expect(modal).toBeVisible();
    await page.mouse.click(5, 5);
    await expect(modal).not.toBeVisible();
  });

  test('в модалке данные именно того ингредиента, по которому кликнули', async ({
    page,
  }) => {
    await page.getByTestId(`ingredient-card-${MAIN_ID}`).click();

    const modal = page.getByRole('dialog');
    await expect(modal).toBeVisible();

    await expect(modal.getByText('Биокотлета из марсианской Магнолии')).toBeVisible();
    await expect(modal.getByText('4242', { exact: true })).toBeVisible();
    await expect(modal.getByText('420', { exact: true })).toBeVisible();
    await expect(modal.getByText('142', { exact: true })).toBeVisible();
    await expect(modal.getByText('242', { exact: true })).toBeVisible();
  });
});

test.describe('создание заказа', () => {
  test.beforeEach(async ({ page }) => {
    await interceptBackend(page);
    await setFakeTokens(page);
    await page.goto('/');
  });

  test('заказ оформляется, конструктор очищается', async ({ page }) => {
    await page
      .getByTestId(`ingredient-card-${BUN_ID}`)
      .getByRole('button', { name: /добавить/i })
      .click();
    await page
      .getByTestId(`ingredient-card-${MAIN_ID}`)
      .getByRole('button', { name: /добавить/i })
      .click();

    await page.getByTestId('checkout-button').click();

    const modal = page.getByRole('dialog');
    await expect(modal).toBeVisible();
    await expect(modal.getByText('12345')).toBeVisible();

    await modal.getByRole('button', { name: /закрыть/i }).click();
    await expect(modal).not.toBeVisible();
    await expect(page.getByTestId('no-buns-top')).toBeVisible();
    await expect(page.getByTestId('no-buns-bottom')).toBeVisible();
    await expect(page.getByTestId('no-fillings')).toBeVisible();
  });
});
