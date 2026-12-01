import { isSafeMarkdownHref } from '../security/urlValidator';

export type InlineToken =
  | { type: 'text'; text: string }
  | { type: 'code'; text: string }
  | { type: 'strong'; text: string }
  | { type: 'italic'; text: string }
  | { type: 'math'; raw: string; display: string }
  | { type: 'link'; label: string; href: string };

export type MarkdownBlock =
  | { type: 'heading'; level: 1 | 2 | 3; tokens: InlineToken[] }
  | { type: 'code'; language: string; code: string }
  | { type: 'math'; raw: string; display: string }
  | { type: 'table'; headers: InlineToken[][]; rows: InlineToken[][][] }
  | { type: 'list'; ordered: boolean; items: InlineToken[][] }
  | { type: 'blockquote'; tokens: InlineToken[] }
  | { type: 'paragraph'; tokens: InlineToken[] };

const LATEX_SYMBOLS: Record<string, string> = {
  '\\alpha': 'α',
  '\\beta': 'β',
  '\\gamma': 'γ',
  '\\delta': 'δ',
  '\\epsilon': 'ε',
  '\\varepsilon': 'ε',
  '\\theta': 'θ',
  '\\lambda': 'λ',
  '\\mu': 'μ',
  '\\pi': 'π',
  '\\sigma': 'σ',
  '\\tau': 'τ',
  '\\phi': 'φ',
  '\\omega': 'ω',
  '\\Delta': 'Δ',
  '\\Sigma': 'Σ',
  '\\Theta': 'Θ',
  '\\Omega': 'Ω',
  '\\sum': '∑',
  '\\prod': '∏',
  '\\int': '∫',
  '\\nabla': '∇',
  '\\partial': '∂',
  '\\infty': '∞',
  '\\times': '×',
  '\\cdot': '·',
  '\\pm': '±',
  '\\le': '≤',
  '\\leq': '≤',
  '\\ge': '≥',
  '\\geq': '≥',
  '\\ne': '≠',
  '\\neq': '≠',
  '\\approx': '≈',
  '\\equiv': '≡',
  '\\to': '→',
  '\\rightarrow': '→',
  '\\leftarrow': '←',
  '\\leftrightarrow': '↔',
  '\\Rightarrow': '⇒',
  '\\in': '∈',
  '\\notin': '∉',
  '\\subset': '⊂',
  '\\cup': '∪',
  '\\cap': '∩',
  '\\forall': '∀',
  '\\exists': '∃',
  '\\dots': '…',
  '\\ldots': '…',
  '\\cdots': '⋯',
};

/**
 * Pure, XSS-safe LaTeX-to-Unicode pretty formatter for engineering formulas.
 * Produces plain text only (zero HTML injection).
 */
export function formatLatexReadable(raw: string): string {
  let out = raw.trim();
  // Unwrap \text{...}, \mathrm{...}, \mathbf{...}, \operatorname{...}
  out = out.replace(/\\(?:text|mathrm|mathbf|mathit|operatorname)\{([^{}]*)\}/g, '$1');
  // Replace simple \frac{a}{b} -> (a) / (b)
  for (let pass = 0; pass < 3; pass += 1) {
    out = out.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)');
  }
  // Replace \sqrt{x} -> √(x)
  out = out.replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');
  // Remove sizing delimiters \left, \right, \, \; \! \:
  out = out.replace(/\\(?:left|right)\b/g, '').replace(/\\[,;!:\s]/g, ' ');
  // Replace known LaTeX symbols
  out = out.replace(/\\[A-Za-z]+/g, (cmd) => LATEX_SYMBOLS[cmd] ?? cmd);
  // Simplify ^{T} -> ^T and _{k} -> _k
  out = out.replace(/\^\{([^{}]+)\}/g, '^$1').replace(/_\{([^{}]+)\}/g, '_$1');
  return out.replace(/\s+/g, ' ').trim();
}

function isLikelyMathExpression(inner: string): boolean {
  const trimmed = inner.trim();
  if (!trimmed || trimmed.length > 200) return false;
  // Avoid matching plain currency amounts like "$10" or "$50.00"
  if (/^\d+(?:[.,]\d+)?$/.test(trimmed)) return false;
  return true;
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((cell) => cell.trim());
}

function isTableSeparatorLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return false;
  const cells = splitTableRow(trimmed);
  return cells.length >= 2 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

/**
 * Parses inline markdown tokens (code spans, inline math, bold, italic, safe links) strictly as data AST.
 * Raw HTML tags are preserved as harmless literal text (never interpreted as HTML).
 */
export function parseInlineTokens(input: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const pattern =
    /(`[^`\n]+`|\$(?!\s)([^$\n]+?)(?<!\s)\$|\*\*[^*\n]+\*\*|\*(?!\s)([^*\n]+?)(?<!\s)\*|\[([^\]\n]+)\]\(([^)\s]+)\))/g;
  let lastIndex = 0;

  for (const match of input.matchAll(pattern)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      tokens.push({ type: 'text', text: input.slice(lastIndex, idx) });
    }

    const full = match[0];
    if (full.startsWith('`') && full.endsWith('`')) {
      tokens.push({ type: 'code', text: full.slice(1, -1) });
    } else if (full.startsWith('$') && full.endsWith('$') && match[2]) {
      const rawMath = match[2];
      if (isLikelyMathExpression(rawMath)) {
        tokens.push({ type: 'math', raw: rawMath, display: formatLatexReadable(rawMath) });
      } else {
        tokens.push({ type: 'text', text: full });
      }
    } else if (full.startsWith('**') && full.endsWith('**')) {
      tokens.push({ type: 'strong', text: full.slice(2, -2) });
    } else if (full.startsWith('*') && full.endsWith('*') && match[3]) {
      tokens.push({ type: 'italic', text: match[3] });
    } else if (match[4] && match[5]) {
      const label = match[4];
      const href = match[5];
      if (isSafeMarkdownHref(href)) {
        tokens.push({ type: 'link', label, href });
      } else {
        // Unsafe scheme (e.g. javascript:, data:) degraded safely to plain text
        tokens.push({ type: 'text', text: label });
      }
    }
    lastIndex = idx + full.length;
  }

  if (lastIndex < input.length) {
    tokens.push({ type: 'text', text: input.slice(lastIndex) });
  }

  return tokens;
}

/**
 * Pure, XSS-safe Markdown block parser for 404 Found AI output.
 * Produces structured AST blocks rendered strictly through React elements (zero raw HTML sinks).
 */
export function parseSafeMarkdown(markdown: string): MarkdownBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Skip empty lines
    if (line.trim() === '') {
      i += 1;
      continue;
    }

    // Fenced code block ```lang
    const fenceMatch = line.match(/^```([a-zA-Z0-9_+-]*)\s*$/);
    if (fenceMatch) {
      const language = fenceMatch[1] || 'text';
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].startsWith('```')) {
        i += 1;
      }
      blocks.push({ type: 'code', language, code: codeLines.join('\n') });
      continue;
    }

    // Display math block $$ ... $$
    const trimmed = line.trim();
    if (trimmed.startsWith('$$')) {
      if (trimmed.length > 4 && trimmed.endsWith('$$')) {
        const raw = trimmed.slice(2, -2).trim();
        blocks.push({ type: 'math', raw, display: formatLatexReadable(raw) });
        i += 1;
        continue;
      }
      const mathLines: string[] = [];
      const firstRemainder = trimmed.slice(2).trim();
      if (firstRemainder) mathLines.push(firstRemainder);
      i += 1;
      while (i < lines.length && !lines[i].trim().endsWith('$$')) {
        mathLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) {
        const closing = lines[i].trim().slice(0, -2).trim();
        if (closing) mathLines.push(closing);
        i += 1;
      }
      const raw = mathLines.join(' ').trim();
      if (raw) {
        blocks.push({ type: 'math', raw, display: formatLatexReadable(raw) });
      }
      continue;
    }

    // GFM Markdown table: header row + separator row
    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      isTableSeparatorLine(lines[i + 1])
    ) {
      const headerCells = splitTableRow(line);
      if (headerCells.length >= 2) {
        const headers = headerCells.map((cell) => parseInlineTokens(cell));
        i += 2;
        const rows: InlineToken[][][] = [];
        while (i < lines.length && lines[i].trim() !== '' && lines[i].includes('|')) {
          const rowCells = splitTableRow(lines[i]);
          const normalized = headers.map((_, colIdx) =>
            parseInlineTokens(rowCells[colIdx] ?? '')
          );
          rows.push(normalized);
          i += 1;
        }
        blocks.push({ type: 'table', headers, rows });
        continue;
      }
    }

    // Headings # .. ###
    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3;
      blocks.push({ type: 'heading', level, tokens: parseInlineTokens(headingMatch[2].trim()) });
      i += 1;
      continue;
    }

    // Blockquote >
    if (line.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) {
        quoteLines.push(lines[i].slice(2));
        i += 1;
      }
      blocks.push({ type: 'blockquote', tokens: parseInlineTokens(quoteLines.join(' ').trim()) });
      continue;
    }

    // Unordered list - or *
    if (/^\s*[-*]\s+/.test(line)) {
      const items: InlineToken[][] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(parseInlineTokens(lines[i].replace(/^\s*[-*]\s+/, '').trim()));
        i += 1;
      }
      blocks.push({ type: 'list', ordered: false, items });
      continue;
    }

    // Ordered list 1.
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: InlineToken[][] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(parseInlineTokens(lines[i].replace(/^\s*\d+\.\s+/, '').trim()));
        i += 1;
      }
      blocks.push({ type: 'list', ordered: true, items });
      continue;
    }

    // Paragraph (coalesce contiguous plain text lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].startsWith('```') &&
      !lines[i].trim().startsWith('$$') &&
      !(lines[i].includes('|') && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) &&
      !/^#{1,3}\s+/.test(lines[i]) &&
      !lines[i].startsWith('> ') &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i += 1;
    }
    blocks.push({ type: 'paragraph', tokens: parseInlineTokens(paraLines.join('\n')) });
  }

  return blocks;
}
