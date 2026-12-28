// Tecnologias por área. Cada item precisa constar no `stack` de um projeto ou experiência publicada:
// a página mostra onde foi usada, e tests/unit/content-publication.test.ts confere (plano, seção 7).
export const skillGroups = [
  {
    label: 'Backend e APIs',
    skills: [
      'Python',
      'FastAPI',
      'Django',
      'Java',
      'Spring Boot',
      'Node.js',
      'Express',
      'JWT',
      'Swagger/OpenAPI',
    ],
  },
  { label: 'Dados', skills: ['PostgreSQL', 'MongoDB', 'Sequelize', 'JPA'] },
  { label: 'Interface', skills: ['TypeScript', 'React', 'Next.js', 'React Native', 'HTML e CSS'] },
  {
    label: 'Infraestrutura e automação',
    skills: ['Docker', 'AWS', 'GitHub Actions', 'Git', 'Playwright'],
  },
] as const;
