// A prévia do Astro não aplica public/_headers: a política real é acrescentada aqui a cada documento,
// para que um script ou estilo inline não quebre só na hospedagem (plano, Etapa 8).
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { navigation } from '@/data/navigation';

const policy =
  /Content-Security-Policy: (.+)/.exec(
    readFileSync(new URL('../../public/_headers', import.meta.url), 'utf8'),
  )?.[1] ?? '';

test('every page works under the published content security policy', async ({ page }) => {
  expect(policy).toContain("default-src 'self'");
  const violations: string[] = [];
  page.on('console', (message) => {
    if (/content.security.policy/i.test(message.text())) violations.push(message.text());
  });
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') {
      await route.continue();
      return;
    }
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: { ...response.headers(), 'content-security-policy': policy },
    });
  });
  for (const path of ['/', ...navigation.map(({ route }) => route), '/projetos/sirius', '/404']) {
    await page.goto(path);
    await page.waitForLoadState('load');
    expect(violations, path).toEqual([]);
  }
});
