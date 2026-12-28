import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const cases = [
  { slug: 'sirius', title: 'Sírius' },
  { slug: 'openrastro', title: 'OpenRastro' },
  { slug: 'ecoweb', title: 'EcoWeb' },
  { slug: 'cofrinho', title: 'Cofrinho' },
  { slug: 'car-diagnosis-scheduling', title: 'Car Diagnosis Scheduling System' },
  { slug: 'games-list', title: 'Management Games System' },
] as const;

test('the project list leads to every case, complete without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  for (const { slug, title } of cases) {
    await page.goto('/projetos');
    await page.getByRole('main').getByRole('link', { name: title, exact: true }).click();
    await expect(page).toHaveURL(`/projetos/${slug}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    for (const section of ['Problema', 'Minha participação', 'Solução', 'Evidências'])
      await expect(page.getByRole('heading', { name: section, exact: true })).toBeVisible();
    await expect(page.getByRole('figure').first()).toBeVisible();
  }
  await context.close();
});

for (const { slug } of cases)
  test(`the ${slug} case is accessible and fits a 320px screen`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto(`/projetos/${slug}`);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations.filter(({ impact }) => impact === 'serious' || impact === 'critical'),
    ).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  });

test('the main case shows the real screens with alternative text and highlighted requests', async ({
  page,
}) => {
  await page.goto('/projetos/sirius');
  const screens = page.locator('.case-body img');
  await expect(screens).toHaveCount(2);
  for (const screen of await screens.all()) {
    await expect(screen).toHaveAttribute('alt', /.{40,}/);
    await expect(screen).toHaveAttribute('width', /\d+/);
  }
  await expect(page.locator('.case-body pre .token-string').first()).toBeVisible();
  await expect(page.getByText('Em homologação', { exact: true })).toBeVisible();
});
