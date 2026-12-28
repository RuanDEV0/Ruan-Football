export interface DiagramNode {
  readonly id: string;
  readonly label: string;
  readonly detail?: string | undefined;
  /** Posição na grade, a partir de 1, na orientação larga. */
  readonly col: number;
  readonly row: number;
}
export interface DiagramSpec {
  readonly caption: string;
  readonly nodes: readonly DiagramNode[];
  readonly edges: readonly {
    readonly from: string;
    readonly to: string;
    readonly label?: string | undefined;
  }[];
}
interface Point {
  readonly x: number;
  readonly y: number;
}
export interface DiagramBox extends Point {
  readonly id: string;
  readonly label: string;
  readonly detailLines: readonly string[];
  readonly width: number;
  readonly height: number;
}
export interface DiagramArrow {
  readonly from: Point;
  readonly to: Point;
  /** Quebrado para caber no vão entre as caixas quando a ligação é horizontal. */
  readonly labelLines: readonly string[];
}
export interface DiagramLayout {
  readonly width: number;
  readonly height: number;
  readonly boxes: readonly DiagramBox[];
  readonly arrows: readonly DiagramArrow[];
  readonly description: readonly string[];
}

// Em tela estreita a grade gira: colunas viram linhas, para o texto não encolher abaixo do legível.
const metrics = {
  wide: { box: 212, height: 92, gapX: 96, gapY: 64, charsPerLine: 27, charsPerLabel: 15 },
  narrow: { box: 144, height: 104, gapX: 60, gapY: 52, charsPerLine: 17, charsPerLabel: 8 },
} as const;
const MARGIN = 4;

function wrap(text: string, charsPerLine: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= charsPerLine)
      lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

function borderPoint(box: DiagramBox, towards: Point): Point {
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const dx = towards.x - center.x;
  const dy = towards.y - center.y;
  const scale = Math.min(
    dx === 0 ? Infinity : box.width / 2 / Math.abs(dx),
    dy === 0 ? Infinity : box.height / 2 / Math.abs(dy),
  );
  return { x: center.x + dx * scale, y: center.y + dy * scale };
}

export function layoutDiagram(spec: DiagramSpec, orientation: keyof typeof metrics): DiagramLayout {
  const { box, height, gapX, gapY, charsPerLine, charsPerLabel } = metrics[orientation];
  const boxes = spec.nodes.map(({ id, label, detail, col, row }): DiagramBox => {
    const [column, line] = orientation === 'wide' ? [col, row] : [row, col];
    return {
      id,
      label,
      detailLines: detail ? wrap(detail, charsPerLine) : [],
      x: MARGIN + (column - 1) * (box + gapX),
      y: MARGIN + (line - 1) * (height + gapY),
      width: box,
      height,
    };
  });
  const byId = new Map(boxes.map((item) => [item.id, item]));
  const arrows: DiagramArrow[] = [];
  const description: string[] = [];
  for (const { from, to, label } of spec.edges) {
    const source = byId.get(from);
    const target = byId.get(to);
    if (!source || !target) throw new Error(`Ligação do diagrama sem caixa: ${from} → ${to}`);
    const centerOf = (item: DiagramBox): Point => ({
      x: item.x + item.width / 2,
      y: item.y + item.height / 2,
    });
    arrows.push({
      from: borderPoint(source, centerOf(target)),
      to: borderPoint(target, centerOf(source)),
      labelLines: label ? (source.y === target.y ? wrap(label, charsPerLabel) : [label]) : [],
    });
    description.push(`${source.label} → ${target.label}${label ? `: ${label}` : ''}`);
  }
  return {
    width: Math.max(...boxes.map((item) => item.x + item.width)) + MARGIN,
    height: Math.max(...boxes.map((item) => item.y + item.height)) + MARGIN,
    boxes,
    arrows,
    description,
  };
}
