// Conteúdo real das coleções: o que é público não pode ter pendência nem ferir as regras do AGENTS.md.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { skillGroups } from '@/data/skills';

const root = new URL('../../src/content/', import.meta.url);
const read = (collection: string): { slug: string; text: string }[] =>
  readdirSync(new URL(`${collection}/`, root))
    .filter((name) => name.endsWith('.md'))
    .map((name) => ({
      slug: name.replace('.md', ''),
      text: readFileSync(new URL(`${collection}/${name}`, root), 'utf8'),
    }));
const isPublic = ({ text }: { text: string }): boolean => /^publishable: true$/m.test(text);

const SECTIONS = [
  'Problema',
  'Minha participação',
  'Solução',
  'Decisões técnicas',
  'Evidências',
  'Aprendizados',
  'Links',
];

describe('public content', () => {
  it('has the planned featured cases, in order', () => {
    const featured = read('projetos')
      .filter((entry) => isPublic(entry) && /^featured: true$/m.test(entry.text))
      .sort(
        (a, b) =>
          Number(/^order: (\d+)/m.exec(a.text)?.[1]) - Number(/^order: (\d+)/m.exec(b.text)?.[1]),
      )
      .map(({ slug }) => slug);
    expect(featured).toEqual(['sirius', 'openrastro', 'ecoweb']);
  });

  it('never carries a pending marker', () => {
    for (const collection of ['projetos', 'experiencia', 'formacao', 'certificacoes'])
      for (const entry of read(collection).filter(isPublic))
        expect(entry.text, `${collection}/${entry.slug}`).not.toContain('[[PENDENTE');
  });

  it('follows the seven sections of the plan in every public case', () => {
    for (const { slug, text } of read('projetos').filter(isPublic))
      expect(
        [...text.matchAll(/^## (.+)$/gm)].map((match) => match[1]),
        slug,
      ).toEqual(SECTIONS);
  });

  it('ties every skill to a published project or job', () => {
    const used = ['projetos', 'experiencia']
      .flatMap(read)
      .filter(isPublic)
      .map(({ text }) => text.split('---')[1] ?? '')
      .join('\n');
    for (const { skills } of skillGroups)
      for (const skill of skills) expect(used, skill).toContain(`- ${skill}\n`);
  });
});
