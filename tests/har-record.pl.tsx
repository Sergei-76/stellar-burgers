import { test, expect } from '@playwright/test';

const EMAIL = process.env.TEST_USER_EMAIL;
const PASSWORD = process.env.TEST_USER_PASSWORD;

type LoginResponse = {
  success: boolean;
  accessToken: string;
  refreshToken: string;
};

test('записывает HAR-файлы с ответами бэкенда', async ({ page }) => {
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
  const login = await page.request.post(
    'https://norma.education-services.ru/api/auth/login',
    {
      data: { email: EMAIL, password: PASSWORD },
    }
  );

  const body = (await login.json()) as LoginResponse;

  const access = body.accessToken;
  const refresh = body.refreshToken;

  await page.addInitScript(
    ([token, refresh]) => {
      localStorage.setItem('accessToken', token);
      localStorage.setItem('refreshToken', refresh);
      document.cookie = `accessToken=${token}; path=/`;
    },
    [access, refresh]
  );

  await page.goto('/');

  await expect(page.getByTestId('ingredient-card-643d69a5c3f7b9001cfa093c')).toBeVisible(
    { timeout: 15000 }
  );

  await page
    .getByTestId('ingredient-card-643d69a5c3f7b9001cfa093c')
    .getByRole('button', { name: /добавить/i })
    .click();
  await page
    .getByTestId('ingredient-card-643d69a5c3f7b9001cfa0941')
    .getByRole('button', { name: /добавить/i })
    .click();

  await page.getByTestId('checkout-button').click();
  const modal = page.getByRole('dialog');
  await expect(modal).toBeVisible();
});
