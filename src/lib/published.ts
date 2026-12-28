// Ponto único de leitura das coleções públicas: páginas, telas do campo e currículo usam a mesma ordem.
import { getCollection, type CollectionEntry } from 'astro:content';
import { isPublishable } from './publication';

export async function publishedProjects(): Promise<CollectionEntry<'projetos'>[]> {
  const projects = await getCollection('projetos', isPublishable);
  return projects.sort((a, b) => a.data.order - b.data.order);
}

export async function publishedExperience(): Promise<CollectionEntry<'experiencia'>[]> {
  const jobs = await getCollection('experiencia', isPublishable);
  return jobs.sort((a, b) => b.data.period.start.localeCompare(a.data.period.start));
}

export async function publishedEducation(): Promise<CollectionEntry<'formacao'>[]> {
  const items = await getCollection('formacao', isPublishable);
  return items.sort((a, b) => Number(a.data.kind === 'course') - Number(b.data.kind === 'course'));
}

export async function publishedCertifications(): Promise<CollectionEntry<'certificacoes'>[]> {
  const items = await getCollection('certificacoes', isPublishable);
  return items.sort((a, b) => b.data.issued.localeCompare(a.data.issued));
}
