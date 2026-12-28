// Gera do personagem 3D as imagens do site: boneco com fundo transparente (/sobre) e imagem de
// compartilhamento (public/og.jpg). Rode depois de mudar o personagem: `pnpm assets:images`.
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { dev } from 'astro';

const server = await dev({ logLevel: 'error', server: { port: 4392, host: '127.0.0.1' } });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const url = `http://127.0.0.1:${String(server.address.port)}/contato`;
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(url);
  // A primeira importação pode reotimizar as dependências do Vite e recarregar a página.
  await page.evaluate(() => import('/src/experience/debug/studio.ts').then(() => 0)).catch(() => 0);
  await page.waitForTimeout(1500);
  await page.goto(url);
  const portrait = await page.evaluate(async () => {
    const { renderShot } = await import('/src/experience/debug/studio.ts');
    const canvas = Object.assign(document.createElement('canvas'), { width: 960, height: 1200 });
    renderShot(canvas, {
      clip: 'greet',
      atS: 0.8,
      turnDeg: 12,
      camera: [-0.12, 1.1, 4.7],
      target: [-0.12, 0.93, 0],
    });
    return canvas.toDataURL('image/png');
  });
  await mkdir('src/assets/personagem', { recursive: true });
  await writeFile(
    'src/assets/personagem/ruan-boneco.png',
    Buffer.from(portrait.slice(portrait.indexOf(',') + 1), 'base64'),
  );
  await page.evaluate(async () => {
    const { renderShot } = await import('/src/experience/debug/studio.ts');
    const { profile } = await import('/src/data/profile.ts');
    const canvas = Object.assign(document.createElement('canvas'), { width: 1200, height: 630 });
    renderShot(canvas, {
      clip: 'greet',
      atS: 0.8,
      turnDeg: 6,
      camera: [-0.95, 1.1, 4.5],
      target: [-0.95, 0.88, 0],
      background: 0x0f1c2b,
    });
    const title = Object.assign(document.createElement('h1'), { textContent: profile.name });
    const role = Object.assign(document.createElement('p'), { textContent: `${profile.title}.` });
    document.body.replaceChildren(canvas, title, role);
    const style = document.createElement('style');
    style.textContent = `
      body { margin: 0; width: 1200px; height: 630px; overflow: hidden; position: relative; }
      canvas { position: absolute; inset: 0; }
      h1, p { position: absolute; left: 72px; width: 560px; margin: 0; color: #f2f2e9; }
      h1 { top: 190px; font-size: 84px; line-height: 1.05; }
      p { top: 400px; font-size: 34px; line-height: 1.35; }`;
    document.body.append(style);
  });
  await page.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 86 });
} finally {
  await browser.close();
  await server.stop();
}
