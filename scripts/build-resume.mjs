// Imprime /curriculo em public/cv (docs/ai/guides/assets.md). Rode depois de mudar experiência,
// projetos, formação ou perfil: `pnpm assets:resume`.
import { chromium } from '@playwright/test';
import { dev } from 'astro';

const server = await dev({ logLevel: 'error', server: { port: 4391, host: '127.0.0.1' } });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${String(server.address.port)}/curriculo`, {
    waitUntil: 'networkidle',
  });
  // Links internos apontariam para o servidor local; no PDF, só o texto permanece.
  await page.evaluate(() => {
    for (const link of document.querySelectorAll('.resume a[href^="/"]'))
      link.replaceWith(...link.childNodes);
  });
  await page.pdf({ path: 'public/cv/ruan-oliveira-cv.pdf', preferCSSPageSize: true, tagged: true });
} finally {
  await browser.close();
  await server.stop();
}
