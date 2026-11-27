import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test('register, login, convert, read history, renew in SSR and logout with real MongoDB', async ({
  page,
  context,
}) => {
  const email = `browser-${randomUUID()}@example.test`;
  const password = 'Browser-Password-123';
  await page.goto('/register');
  await page.getByLabel('Nombre', { exact: true }).fill('Ana Pérez');
  await page.getByLabel('Correo electrónico').fill(email);
  await page.getByLabel('Contraseña', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Crear cuenta', exact: true }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.getByLabel('Correo electrónico').fill(email);
  await page.getByLabel('Contraseña', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Iniciar sesión', exact: true }).click();
  await expect(page).toHaveURL('/');
  const initial = await context.cookies();
  expect(initial.find((cookie) => cookie.name === 'kambista_access')?.httpOnly).toBe(
    true,
  );
  expect(initial.find((cookie) => cookie.name === 'kambista_refresh')?.httpOnly).toBe(
    true,
  );
  expect(await page.evaluate(() => document.cookie)).not.toContain('kambista_');
  await page.getByRole('textbox', { name: 'Monto que entregas' }).fill('100');
  await page.getByRole('button', { name: 'Confirmar cambio' }).click();
  const receipt = page.getByRole('dialog', { name: 'Operación confirmada' });
  await expect(receipt).toContainText('373.90');
  await receipt.getByRole('link', { name: 'Ver operaciones' }).click();
  await expect(page.getByText('1 operación', { exact: true })).toBeVisible();
  await page
    .getByRole('link', { name: /Ver detalle/ })
    .filter({ visible: true })
    .click();
  await expect(page.getByRole('heading', { name: 'Detalle de operación' })).toBeVisible();
  await expect(page.getByText('S/ 3.733', { exact: true })).toBeVisible();

  // Missing access cookie forces server-side renewal during a full page request.
  await context.clearCookies({ name: 'kambista_access' });
  await page.goto('/history');
  await expect(page).toHaveURL('/history');
  await expect(page.getByText('1 operación', { exact: true })).toBeVisible();
  const renewed = await context.cookies();
  expect(renewed.find((cookie) => cookie.name === 'kambista_access')).toBeTruthy();
  expect(renewed.find((cookie) => cookie.name === 'kambista_refresh')?.value).not.toBe(
    initial.find((cookie) => cookie.name === 'kambista_refresh')?.value,
  );

  // An invalid JWT exercises renewal and one retry in the BFF business handler.
  await context.addCookies([
    {
      name: 'kambista_access',
      value: 'expired-token',
      url: 'http://localhost:3189',
      httpOnly: true,
    },
  ]);
  const response = await page.request.get(
    '/api/transactions/history?startDate=2020-01-01&endDate=2099-12-31&page=1&limit=20',
  );
  expect(response.ok()).toBe(true);
  expect((await response.json()).total).toBe(1);
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect(
    (await context.cookies()).filter((cookie) => cookie.name.startsWith('kambista_')),
  ).toHaveLength(0);
  await page.goto('/history');
  await expect(page).toHaveURL(/\/login$/);
});
