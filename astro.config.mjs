import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { classifyTokens } from './src/lib/code-theme';

// Domínio pendente (decisão 12.5): prévias não recebem canonical nem sitemap fictícios.
const site = process.env.PUBLIC_SITE_URL;

export default defineConfig({
  output: 'static',
  build: { inlineStylesheets: 'never' },
  markdown: {
    shikiConfig: {
      theme: 'css-variables',
      transformers: [{ pre: classifyTokens, span: classifyTokens }],
    },
  },
  ...(site ? { site } : {}),
  integrations: [
    ...(site ? [sitemap()] : []),
    {
      name: 'local-editorial-review',
      hooks: {
        'astro:config:setup': ({ command, injectRoute }) => {
          if (command === 'dev') {
            injectRoute({
              pattern: '/revisao',
              entrypoint: './src/components/EditorialReview.astro',
            });
          }
        },
      },
    },
  ],
  vite: {
    build: {
      // Scripts pequenos embutidos no HTML seriam bloqueados pela CSP de public/_headers.
      assetsInlineLimit: 0,
      rollupOptions: {
        output: { manualChunks: (id) => (id.includes('/three/') ? 'three' : undefined) },
      },
    },
  },
});
