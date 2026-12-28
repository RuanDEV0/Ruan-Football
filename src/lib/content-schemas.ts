import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const date = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
const period = z
  .object({ start: date, end: date.optional() })
  .refine((value) => !value.end || value.end >= value.start, {
    message: 'O fim do período não pode anteceder o início.',
  });
// Mês desconhecido fica de fora, em vez de receber um valor plausível (regra 1 do AGENTS.md).
const yearOrMonth = z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/);
const studyPeriod = z
  .object({ start: yearOrMonth.optional(), end: yearOrMonth.optional() })
  .refine((value) => value.start !== undefined || value.end !== undefined, {
    message: 'Informe o início ou o fim.',
  })
  .refine((value) => !value.start || !value.end || value.end >= value.start, {
    message: 'O fim do período não pode anteceder o início.',
  });
const gridPosition = z.number().int().positive();
const diagram = z
  .object({
    caption: text,
    nodes: z
      .array(
        z.object({
          id: text,
          label: text,
          detail: text.optional(),
          col: gridPosition,
          row: gridPosition,
        }),
      )
      .min(2),
    edges: z.array(z.object({ from: text, to: text, label: text.optional() })).min(1),
  })
  .refine(
    ({ nodes, edges }) => {
      const ids = new Set(nodes.map(({ id }) => id));
      return (
        ids.size === nodes.length && edges.every(({ from, to }) => ids.has(from) && ids.has(to))
      );
    },
    { message: 'O diagrama liga caixas inexistentes ou repetidas.' },
  );
const publicUrl = z.url({ protocol: /^https?$/ });
const base = z.object({ title: text, publishable: z.boolean() });

function withoutPending<T extends z.ZodType<{ publishable: boolean }>>(schema: T): T {
  return schema.refine(
    (value) => !value.publishable || !JSON.stringify(value).includes('[[PENDENTE'),
    { message: 'Conteúdo público contém informação pendente.' },
  );
}

export const projectSchema = withoutPending(
  base.extend({
    summary: text,
    order: z.number().int().nonnegative(),
    featured: z.boolean(),
    /** Ausente enquanto a situação não estiver confirmada. */
    status: z.enum(['development', 'staging', 'production', 'completed']).optional(),
    role: text,
    period,
    /** `repository`: datas do primeiro e do último commit, não do projeto declarado por Ruan. */
    periodBasis: z.enum(['project', 'repository']).default('project'),
    stack: z.array(text).min(1),
    links: z.object({
      repository: publicUrl.optional(),
      website: publicUrl.optional(),
      mobile: publicUrl.optional(),
      demo: publicUrl.optional(),
      docs: publicUrl.optional(),
    }),
    diagram: diagram.optional(),
    cover: text.optional(),
  }),
);
export const experienceSchema = withoutPending(
  base.extend({
    organization: text,
    role: text,
    period,
    summary: text,
    stack: z.array(text).default([]),
  }),
);
export const educationSchema = withoutPending(
  base.extend({
    institution: text,
    kind: z.enum(['degree', 'course']),
    period: studyPeriod,
    workload: text.optional(),
    status: z.enum(['ongoing', 'completed', 'paused']),
    summary: text,
  }),
);
export const certificationSchema = withoutPending(
  base.extend({
    issuer: text,
    issued: date,
    expires: date.optional(),
    credential: publicUrl.optional(),
  }),
);
