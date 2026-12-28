import { describe, expect, it } from 'vitest';
import { layoutDiagram, type DiagramSpec } from '@/lib/diagram';
import { projectSchema } from '@/lib/content-schemas';

const spec: DiagramSpec = {
  caption: 'Fluxo de exemplo',
  nodes: [
    { id: 'api', label: 'API', detail: 'recebe', col: 1, row: 1 },
    { id: 'db', label: 'Banco', col: 2, row: 1 },
    { id: 'worker', label: 'Worker', col: 2, row: 2 },
  ],
  edges: [
    { from: 'api', to: 'db', label: 'grava' },
    { from: 'worker', to: 'db' },
  ],
};

describe('architecture diagram', () => {
  it('keeps every box inside the canvas without overlapping, in both orientations', () => {
    for (const orientation of ['wide', 'narrow'] as const) {
      const { width, height, boxes } = layoutDiagram(spec, orientation);
      for (const box of boxes) {
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        expect(box.y + box.height).toBeLessThanOrEqual(height);
      }
      for (const a of boxes)
        for (const b of boxes)
          if (a.id !== b.id)
            expect(
              a.x + a.width <= b.x ||
                b.x + b.width <= a.x ||
                a.y + a.height <= b.y ||
                b.y + b.height <= a.y,
            ).toBe(true);
    }
  });

  it('turns columns into rows on narrow screens', () => {
    const wide = layoutDiagram(spec, 'wide');
    const narrow = layoutDiagram(spec, 'narrow');
    expect(wide.width).toBeGreaterThan(wide.height);
    expect(narrow.width).toBeLessThan(wide.width);
    const [api, db] = narrow.boxes;
    expect(api && db && api.y < db.y).toBe(true);
  });

  it('ends each arrow at the border of the target box', () => {
    const { arrows, boxes } = layoutDiagram(spec, 'wide');
    const db = boxes.find(({ id }) => id === 'db');
    const [first, second] = arrows;
    expect(first?.to.x).toBeCloseTo(db?.x ?? NaN);
    expect(second?.to.y).toBeCloseTo((db?.y ?? NaN) + (db?.height ?? NaN));
  });

  it('describes the connections in text for assistive technology', () => {
    expect(layoutDiagram(spec, 'wide').description).toEqual([
      'API → Banco: grava',
      'Worker → Banco',
    ]);
  });
});

it('rejects a project diagram that references an unknown box', () => {
  const project = {
    title: 'Exemplo',
    summary: 'Fixture',
    order: 0,
    featured: false,
    role: 'Exemplo',
    period: { start: '2026-11' },
    stack: ['Exemplo'],
    links: {},
    publishable: false,
    diagram: spec,
  };
  expect(projectSchema.safeParse(project).success).toBe(true);
  expect(
    projectSchema.safeParse({
      ...project,
      diagram: { ...spec, edges: [{ from: 'api', to: 'nope' }] },
    }).success,
  ).toBe(false);
});

it('breaks horizontal labels so they fit between the boxes of a narrow screen', () => {
  const spec = {
    caption: 'c',
    nodes: [
      { id: 'a', label: 'A', col: 1, row: 1 },
      { id: 'b', label: 'B', col: 1, row: 2 },
    ],
    edges: [{ from: 'a', to: 'b', label: 'retira e grava' }],
  };
  expect(layoutDiagram(spec, 'narrow').arrows[0]?.labelLines).toEqual(['retira e', 'grava']);
  expect(layoutDiagram(spec, 'wide').arrows[0]?.labelLines).toEqual(['retira e grava']);
});
