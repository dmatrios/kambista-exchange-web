import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function expectAccessible(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(
    results.violations.map((item) => ({
      id: item.id,
      description: item.description,
      nodes: item.nodes.map((node) => node.target),
    })),
  ).toEqual([]);
}

test('signed-in user can review an estimate and confirm a conversion', async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/api/auth/session', (route) =>
    route.fulfill({ json: { authenticated: false } }),
  );
  await page.route('**/api/auth/login', async (route) => {
    expect(route.request().postDataJSON()).toEqual({
      email: 'juan@example.com',
      password: 'contraseña123',
    });
    await route.fulfill({
      json: {
        usuario: {
          id: 'user-1',
          nombre: 'Juan Pérez',
          email: 'juan@example.com',
          rol: 'user',
        },
      },
    });
  });
  await page.route('**/api/exchange-rates/latest', (route) =>
    route.fulfill({
      json: {
        id: 'rate-1',
        compra: '3.733',
        venta: '3.739',
        origen: 'SUNAT',
        moneda: 'USD',
        fecha: '2026-11-26',
        fetchedAt: '2026-11-26T15:00:00.000Z',
      },
    }),
  );
  await page.route('**/api/transactions', async (route) => {
    expect(route.request().postDataJSON()).toEqual({
      monedaOrigen: 'USD',
      monedaDestino: 'PEN',
      monto: 100,
    });
    await route.fulfill({
      status: 201,
      json: {
        id: '65a000000000000000000099',
        monedaOrigen: 'USD',
        monedaDestino: 'PEN',
        monto: 100,
        montoCambiado: 373.9,
        tipoCambio: 3.739,
        fecha: '2026-11-26T15:00:00.000Z',
      },
    });
  });

  await page.goto('/login');
  await page.waitForLoadState('networkidle');
  await page.getByLabel('Correo electrónico').fill('juan@example.com');
  await page.getByLabel('Contraseña', { exact: true }).fill('contraseña123');
  const loginResponse = page.waitForResponse(
    (response) => response.url().endsWith('/api/auth/login'),
    { timeout: 5_000 },
  );
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  expect((await loginResponse).ok()).toBe(true);

  await expect(page).toHaveURL('/');
  await expectAccessible(page);
  const amountField = page.getByRole('textbox', { name: 'Monto que entregas' });
  await amountField.fill('100');
  await amountField.pressSequentially('abc');
  await expect(amountField).toHaveValue('100');
  await amountField.fill('250abc');
  await expect(amountField).toHaveValue('100');
  await amountField.fill('100,50');
  await expect(amountField).toHaveValue('100.50');
  await amountField.fill('100');
  await expect(page.getByText(/S\/\s*373\.90/)).toBeVisible();
  await page.getByRole('button', { name: 'Invertir monedas' }).click();
  await expect(page.getByText('Tasa de compra', { exact: true })).toBeVisible();
  await expect(page.locator('output')).toContainText('26.79');
  await page.getByRole('button', { name: 'Invertir monedas' }).click();
  await page.getByRole('button', { name: 'Confirmar cambio' }).click();
  await expect(page.getByText('Operación confirmada')).toBeVisible();
  const receipt = page.getByRole('dialog', { name: 'Operación confirmada' });
  await expect(receipt).toContainText('65a000000000000000000099');
  await expect(receipt).toContainText('3.739');
  await expect(receipt).toContainText('Fecha y hora de Lima');
  await expectAccessible(page);
  await page.screenshot({
    path: test.info().outputPath('receipt-mobile.png'),
    fullPage: true,
  });
  await receipt.getByRole('button', { name: 'Volver a cambiar' }).click();
  await expect(receipt).toBeHidden();
  await expect(page.getByRole('button', { name: 'Confirmar cambio' })).toBeFocused();
  await page.getByRole('button', { name: 'Confirmar cambio' }).click();
  await expect(page.getByText(/373\.90/).last()).toBeVisible();
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  let failHistory = false;
  await page.route('**/api/transactions/history?**', async (route) => {
    const query = new URL(route.request().url()).searchParams;
    if (failHistory)
      return route.fulfill({ status: 503, json: { message: 'Historial no disponible' } });
    const includesToday =
      query.get('startDate')! <= today && query.get('endDate')! >= today;
    return route.fulfill({
      json: {
        items: includesToday
          ? [
              {
                id: '65a000000000000000000099',
                monedaOrigen: 'USD',
                monedaDestino: 'PEN',
                monto: 100,
                montoCambiado: 373.9,
                tipoCambio: 3.739,
                fecha: new Date().toISOString(),
              },
            ]
          : [],
        page: 1,
        limit: 20,
        total: includesToday ? 1 : 0,
        pages: includesToday ? 1 : 0,
      },
    });
  });
  await page.getByRole('link', { name: 'Ver operaciones' }).click();
  await expect(page.getByText('1 operación', { exact: true })).toBeVisible();
  await expectAccessible(page);
  await expect(page.getByRole('list', { name: 'Operaciones' })).toContainText('373.90');
  await page.route('**/api/transactions/65a000000000000000000099', (route) =>
    route.fulfill({
      json: {
        id: '65a000000000000000000099',
        monedaOrigen: 'USD',
        monedaDestino: 'PEN',
        monto: 100,
        montoCambiado: 373.9,
        tipoCambio: 3.739,
        fecha: '2026-11-26T15:00:00Z',
        compra: 3.733,
        venta: 3.739,
        origenTipoCambio: 'SUNAT',
        fechaTipoCambio: '2026-11-26',
      },
    }),
  );
  await page
    .getByRole('list', { name: 'Operaciones' })
    .getByRole('link', { name: /Ver detalle/ })
    .click();
  await expect(page.getByRole('heading', { name: 'Detalle de operación' })).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Comprobante de operación' }),
  ).toContainText('65a000000000000000000099');
  await expect(page.getByText('S/ 3.733', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Volver a operaciones' }).click();
  await expect(page.getByText('1 operación', { exact: true })).toBeVisible();
  const search = page.getByRole('button', { name: 'Buscar' });
  const initialColor = await search.evaluate(
    (button) => getComputedStyle(button).backgroundColor,
  );
  await search.hover();
  await expect
    .poll(() => search.evaluate((button) => getComputedStyle(button).backgroundColor))
    .not.toBe(initialColor);
  await expect(page.getByLabel('ID de usuario')).toHaveCount(0);
  await page.getByRole('button', { name: /^Desde/ }).click();
  const calendar = page.getByRole('dialog');
  await expectAccessible(page);
  await page.keyboard.press('Escape');
  await expect(calendar).toBeHidden();
  await expect(page.getByRole('button', { name: /^Desde/ })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(calendar).toBeVisible();
  await calendar.getByRole('spinbutton', { name: 'Año' }).fill('2020');
  await calendar.getByRole('spinbutton', { name: 'Año' }).press('Tab');
  await calendar.getByRole('combobox', { name: 'Mes' }).selectOption('1');
  const calendarBox = await calendar.boundingBox();
  expect(calendarBox!.width).toBeLessThanOrEqual(374);
  expect(calendarBox!.x).toBeGreaterThanOrEqual(0);
  await calendar.locator('[data-value="2020-01-01"]').click();
  await page.getByRole('button', { name: /^Hasta/ }).click();
  await calendar.getByRole('spinbutton', { name: 'Año' }).fill('2020');
  await calendar.getByRole('spinbutton', { name: 'Año' }).press('Tab');
  await calendar.getByRole('combobox', { name: 'Mes' }).selectOption('1');
  await calendar.locator('[data-value="2020-01-02"]').click();
  await search.click();
  await expect(page.getByText('No hay operaciones en este rango')).toBeVisible();
  await page.getByRole('button', { name: 'Limpiar filtros' }).click();
  await expect(page.getByText('1 operación', { exact: true })).toBeVisible();
  failHistory = true;
  await search.click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByText('No hay operaciones en este rango')).toBeHidden();
  failHistory = false;
  await search.click();
  await expect(page.getByText('1 operación', { exact: true })).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    )
    .toBe(true);
});

test('redirects unauthenticated users to sign in', async ({ page }) => {
  await page.route('**/api/auth/session', (route) =>
    route.fulfill({ json: { authenticated: false } }),
  );

  await page.goto('/');

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Inicia sesión' })).toBeVisible();
});

test('login keeps the form readable on desktop and mobile', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/login');
  await expect(page.getByRole('button', { name: 'Iniciar sesión' })).toBeEnabled();
  const panel = page.getByRole('complementary', {
    name: 'Cambio de divisas',
    includeHidden: true,
  });
  await expect(panel).toBeVisible();
  await expectAccessible(page);
  await page.screenshot({
    path: test.info().outputPath('login-desktop.png'),
    fullPage: true,
  });
  const form = await page.locator('form').boundingBox();
  expect(form?.width).toBeLessThanOrEqual(420);
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(panel).toBeHidden();
  await expect(page.getByRole('button', { name: 'Iniciar sesión' })).toBeInViewport();
  await expectAccessible(page);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});

test('admin can find a person by name and return to their own history', async ({
  page,
}) => {
  const requests: string[] = [];
  await page.route('**/api/auth/session', (route) =>
    route.fulfill({ json: { authenticated: false } }),
  );
  await page.route('**/api/auth/login', (route) =>
    route.fulfill({
      json: {
        usuario: {
          id: 'admin-1',
          nombre: 'Administrador',
          email: 'admin@example.com',
          rol: 'admin',
        },
      },
    }),
  );
  await page.route('**/api/exchange-rates/latest', (route) =>
    route.fulfill({ status: 503, json: { message: 'Sin cotización' } }),
  );
  await page.route('**/api/transactions/history?**', (route) => {
    requests.push(new URL(route.request().url()).searchParams.get('userId') ?? '');
    return route.fulfill({ json: { items: [], page: 1, limit: 20, total: 0, pages: 0 } });
  });
  await page.route('**/api/admin/users?**', (route) =>
    route.fulfill({
      json: [
        {
          id: '65a000000000000000000002',
          nombre: 'María Pérez',
          email: 'maria@example.com',
        },
      ],
    }),
  );
  await page.goto('/login');
  await page.waitForLoadState('networkidle');
  await page.getByLabel('Correo electrónico').fill('admin@example.com');
  await page.getByLabel('Contraseña', { exact: true }).fill('password123');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await expect(page).toHaveURL('/');
  await page
    .getByRole('navigation', { name: 'Navegación principal' })
    .getByRole('link', { name: 'Operaciones' })
    .click();
  const filter = page.getByLabel('Consultar usuario', { exact: true });
  await expectAccessible(page);
  await filter.fill('María');
  await page.getByRole('button', { name: /María Pérez maria@example.com/ }).click();
  await page.getByRole('button', { name: 'Buscar' }).click();
  await expect.poll(() => requests.at(-1)).toBe('65a000000000000000000002');
  await page.getByRole('button', { name: 'Limpiar filtros' }).click();
  await expect(filter).toHaveValue('');
  await expect.poll(() => requests.at(-1)).toBe('');
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test('admin activity updates after an operation event', async ({ page }) => {
  await page.addInitScript(() => {
    class ActivitySource extends EventTarget {
      onerror: (() => void) | null = null;
      private listener = () =>
        this.dispatchEvent(new MessageEvent('transaction', { data: '{}' }));
      constructor() {
        super();
        window.addEventListener('test-transaction', this.listener);
        queueMicrotask(() =>
          this.dispatchEvent(new MessageEvent('ready', { data: 'connected' })),
        );
      }
      close() {
        window.removeEventListener('test-transaction', this.listener);
      }
    }
    Object.defineProperty(window, 'EventSource', { value: ActivitySource });
  });
  await page.route('**/api/auth/session', (route) =>
    route.fulfill({ json: { authenticated: false } }),
  );
  await page.route('**/api/auth/login', (route) =>
    route.fulfill({
      json: {
        usuario: {
          id: 'admin-1',
          nombre: 'Admin',
          email: 'admin@example.com',
          rol: 'admin',
        },
      },
    }),
  );
  await page.route('**/api/exchange-rates/latest', (route) =>
    route.fulfill({ status: 503, json: {} }),
  );
  let created = false;
  await page.route('**/api/admin/transactions', (route) =>
    route.fulfill({
      json: created
        ? [
            {
              id: '65a000000000000000000099',
              monedaOrigen: 'USD',
              monedaDestino: 'PEN',
              monto: 100,
              montoCambiado: 373.9,
              tipoCambio: 3.739,
              fecha: new Date().toISOString(),
              usuario: {
                id: '65a000000000000000000002',
                nombre: 'María Pérez',
                email: 'maria@example.com',
              },
            },
          ]
        : [],
    }),
  );
  await page.goto('/login');
  await page.waitForLoadState('networkidle');
  await page.getByLabel('Correo electrónico').fill('admin@example.com');
  await page.getByLabel('Contraseña', { exact: true }).fill('password123');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await expect(page).toHaveURL('/');
  await page
    .getByRole('navigation', { name: 'Navegación principal' })
    .getByRole('link', { name: 'Actividad', exact: true })
    .click();
  await expect(page.getByText('En vivo', { exact: true })).toBeVisible();
  await expect(
    page.getByText('Todavía no hay operaciones confirmadas para esta consulta.'),
  ).toBeVisible();
  created = true;
  await page.evaluate(() => window.dispatchEvent(new Event('test-transaction')));
  await expect(page.getByRole('list', { name: 'Actividad de usuarios' })).toContainText(
    'María Pérez',
  );
  await expect(page.getByRole('list', { name: 'Actividad de usuarios' })).toContainText(
    '373.90',
  );
  await expectAccessible(page);
});

test('history pagination keeps the applied filters and returns to the first page on search', async ({
  page,
}) => {
  const queries: URLSearchParams[] = [];
  await page.route('**/api/auth/session', (route) =>
    route.fulfill({ json: { authenticated: false } }),
  );
  await page.route('**/api/auth/login', (route) =>
    route.fulfill({
      json: {
        usuario: { id: 'user-1', nombre: 'Ana', email: 'ana@example.test', rol: 'user' },
      },
    }),
  );
  await page.route('**/api/exchange-rates/latest', (route) =>
    route.fulfill({ status: 503, json: {} }),
  );
  await page.route('**/api/transactions/history?**', (route) => {
    const query = new URL(route.request().url()).searchParams;
    queries.push(query);
    const pageNumber = Number(query.get('page'));
    return route.fulfill({
      json: {
        items: [
          {
            id: `operation-${pageNumber}`,
            monedaOrigen: 'USD',
            monedaDestino: 'PEN',
            monto: pageNumber * 100,
            montoCambiado: pageNumber * 373.9,
            tipoCambio: 3.739,
            fecha: new Date().toISOString(),
          },
        ],
        total: 21,
        page: pageNumber,
        pages: 2,
        limit: 20,
      },
    });
  });
  await page.goto('/login');
  await page.getByLabel('Correo electrónico').fill('ana@example.test');
  await page.getByLabel('Contraseña', { exact: true }).fill('password123');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await expect(page).toHaveURL('/');
  await page
    .getByRole('navigation', { name: 'Navegación principal' })
    .getByRole('link', { name: 'Operaciones' })
    .click();
  await expect(page.getByText('Página 1 de 2 · 21 operaciones')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Anterior' })).toBeDisabled();
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await expect(page.getByText('Página 2 de 2 · 21 operaciones')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Siguiente' })).toBeDisabled();
  expect(queries.at(-1)?.get('startDate')).toBe(queries[0].get('startDate'));
  expect(queries.at(-1)?.get('endDate')).toBe(queries[0].get('endDate'));
  await page.getByRole('button', { name: 'Buscar' }).click();
  await expect(page.getByText('Página 1 de 2 · 21 operaciones')).toBeVisible();
  await expectAccessible(page);
});
