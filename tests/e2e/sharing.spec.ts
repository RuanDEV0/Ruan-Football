import { expect, test } from '@playwright/test';
import { profile } from '@/data/profile';

test('pages describe themselves when shared and stay out of search until launch', async ({
  page,
}) => {
  await page.goto('/projetos/sirius');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Sírius/);
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
    'content',
    /.{40,}/,
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await page.goto('/');
  const data: unknown = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ?? '',
  );
  expect(data).toMatchObject({
    '@type': 'Person',
    name: profile.fullName,
    sameAs: [profile.linkedin, profile.github],
  });
});
