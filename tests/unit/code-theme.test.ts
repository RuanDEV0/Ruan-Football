import { expect, it } from 'vitest';
import { classifyTokens } from '@/lib/code-theme';

it('replaces inline token colors with classes, because the CSP blocks style attributes', () => {
  const node = { properties: { style: 'color:var(--astro-code-token-string)' } };
  classifyTokens(node);
  expect(node.properties).toEqual({ class: 'token-string' });
});

it('drops the inline style of plain text and of the block', () => {
  const node = { properties: { class: 'astro-code', style: 'background:#000;overflow-x:auto' } };
  classifyTokens(node);
  expect(node.properties).toEqual({ class: 'astro-code' });
});
