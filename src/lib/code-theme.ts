// O Shiki colore com o atributo `style`, que a CSP de public/_headers bloqueia (`style-src 'self'`).
// As cores ficam em src/styles/case-study.css, por classe.
interface HighlightedNode {
  properties: Record<string, unknown>;
}

const TOKEN_COLOR = /color:var\(--astro-code-(token-[a-z-]+)\)/;

export function classifyTokens(node: HighlightedNode): void {
  const { style, ...properties } = node.properties;
  const token = typeof style === 'string' ? TOKEN_COLOR.exec(style)?.[1] : undefined;
  node.properties = token ? { ...properties, class: token } : properties;
}
