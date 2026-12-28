import type { CollectionEntry } from 'astro:content';

type Project = CollectionEntry<'projetos'>['data'];

export const statusLabels = {
  development: 'Em desenvolvimento',
  staging: 'Em homologação',
  production: 'Em produção',
  completed: 'Concluído',
} as const satisfies Record<NonNullable<Project['status']>, string>;

export const linkLabels = {
  repository: 'Repositório',
  website: 'Código do site',
  mobile: 'Código do aplicativo',
  demo: 'Demonstração',
  docs: 'Documentação',
} as const satisfies Record<keyof Project['links'], string>;

export function projectRoute(slug: string): string {
  return `/projetos/${slug}`;
}
