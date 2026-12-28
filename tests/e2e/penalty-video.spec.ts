import { expect, test } from '@playwright/test';
import { penaltyVideo } from '@/data/penalty';

test('the video is optional: controls, captions and nothing downloaded before play', async ({
  page,
}) => {
  const mediaRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('.mp4')) mediaRequests.push(request.url());
  });
  await page.goto('/sobre#penalti');
  const video = page.locator('#penalti video');
  await expect(video).toBeVisible();
  await expect(video).toHaveAttribute('controls', '');
  await expect(video).toHaveAttribute('preload', 'none');
  await expect(video).not.toHaveAttribute('autoplay');
  await expect(video.locator('track')).toHaveAttribute('srclang', 'pt-BR');
  await page.waitForLoadState('networkidle');
  expect(mediaRequests).toEqual([]);
});

test('every video file is published with its content type', async ({ request }) => {
  for (const { src } of penaltyVideo.sources) {
    const response = await request.head(src);
    expect(response.status(), src).toBe(200);
    expect(response.headers()['content-type']).toContain('video/mp4');
  }
  expect((await request.get(penaltyVideo.poster)).status()).toBe(200);
  expect(await (await request.get(penaltyVideo.captions)).text()).toMatch(/^WEBVTT/);
});
