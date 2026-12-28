import { profile } from '@/data/profile';

/** Dados de pessoa para buscadores (plano, Etapa 8), só com o que já é público em /contato e /sobre. */
export function personData(site: URL | undefined): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.fullName,
    alternateName: profile.name,
    description: profile.title,
    address: { '@type': 'PostalAddress', addressLocality: 'Boa Vista', addressRegion: 'RR' },
    sameAs: [profile.linkedin, profile.github],
    ...(site ? { url: site.href } : {}),
  });
}
