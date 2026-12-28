import { expect, test } from '@playwright/test';
import { profile } from '@/data/profile';

test('the resume is complete in HTML and has a PDF version', async ({ page, request }) => {
  await page.goto('/curriculo');
  for (const name of ['Objetivo', 'Experiência', 'Projetos', 'Formação', 'Tecnologias'])
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  const download = page.getByRole('link', { name: 'Baixar em PDF' });
  await expect(download).toHaveAttribute('href', profile.resume);
  const pdf = await request.get(profile.resume);
  expect(pdf.headers()['content-type']).toContain('application/pdf');
  expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-');
});

test('printing the resume leaves out the site navigation', async ({ page }) => {
  await page.goto('/curriculo');
  await page.emulateMedia({ media: 'print' });
  await expect(
    page.getByRole('navigation', { name: 'Principal', includeHidden: true }),
  ).toBeHidden();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(profile.fullName);
});
