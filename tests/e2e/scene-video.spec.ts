import { expect, test } from '@playwright/test';
import { stepIntoField } from './field-clock';

test('the goal screen opens the video in a dialog that pauses the scene and returns the focus', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await stepIntoField(page);
  await page.clock.resume();
  await page.getByRole('button', { name: 'Pênalti', exact: true }).click();
  const open = page.getByRole('button', { name: 'Assistir ao vídeo' });
  await open.click();
  const dialog = page.getByRole('dialog', { name: 'Pênalti' });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('video')).toHaveAttribute('controls', '');
  await expect(page.locator('[data-stage]')).toHaveAttribute('data-paused', '');
  await dialog.getByRole('button', { name: 'Fechar vídeo' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('[data-stage]')).not.toHaveAttribute('data-paused', '');
  await expect(open).toBeFocused();
  expect(
    // Fechado, o diálogo sai da árvore de acessibilidade; o seletor precisa ser o do DOM.
    await page
      .locator('[data-video-dialog] video')
      .evaluate((video) => (video as HTMLVideoElement).paused),
  ).toBe(true);
});
