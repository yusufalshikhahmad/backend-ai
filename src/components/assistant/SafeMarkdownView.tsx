import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { parseSafeMarkdown, type InlineToken } from '../../ai/markdown/safeMarkdown';
import { useAcademy } from '../../context/AcademyContext';

interface SafeMarkdownViewProps {
  content: string;
}

const CodeFenceBlock: React.FC<{ language: string; code: string }> = ({ language, code }) => {
  const { lang } = useAcademy();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <div
      className="my-3 overflow-hidden rounded-xl border"
      style={{
        backgroundColor: 'var(--color-canvas)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div
        className="flex items-center justify-between border-b px-3 py-1.5 text-xs"
        style={{
          backgroundColor: 'var(--color-surface-2)',
          borderColor: 'var(--color-border)',
          color: 'var(--color-text-muted)',
        }}
      >
        <span className="ltr-isolate font-mono">{language || 'text'}</span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? (lang === 'ar' ? 'تم النسخ' : 'Copied') : lang === 'ar' ? 'نسخ' : 'Copy'}</span>
        </button>
      </div>
      <pre
        dir="ltr"
        className="ltr-isolate overflow-x-auto p-3.5 font-mono text-xs leading-relaxed"
        style={{ color: 'var(--color-text-primary)' }}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
};

export const SafeMarkdownView: React.FC<SafeMarkdownViewProps> = ({ content }) => {
  const { navigate } = useAcademy();
  const blocks = useMemo(() => parseSafeMarkdown(content), [content]);

  const renderInline = (tokens: InlineToken[], keyPrefix: string) =>
    tokens.map((token, idx) => {
      const k = `${keyPrefix}-${idx}`;
      if (token.type === 'code') {
        return (
          <code
            key={k}
            dir="ltr"
            className="ltr-isolate mx-0.5 rounded px-1.5 py-0.5 font-mono text-[0.85em]"
            style={{
              backgroundColor: 'var(--color-surface-2)',
              color: 'var(--color-accent-text)',
            }}
          >
            {token.text}
          </code>
        );
      }
      if (token.type === 'strong') {
        return (
          <strong key={k} className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            {token.text}
          </strong>
        );
      }
      if (token.type === 'italic') {
        return (
          <em key={k} className="italic" style={{ color: 'var(--color-text-primary)' }}>
            {token.text}
          </em>
        );
      }
      if (token.type === 'math') {
        return (
          <span
            key={k}
            dir="ltr"
            title={token.raw}
            data-testid="safe-markdown-inline-math"
            className="ltr-isolate mx-0.5 inline-block rounded border px-1.5 py-0.5 font-mono text-[0.88em]"
            style={{
              backgroundColor: 'var(--color-surface-2)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
          >
            {token.display}
          </span>
        );
      }
      if (token.type === 'link') {
        if (token.href.startsWith('/')) {
          return (
            <button
              key={k}
              type="button"
              onClick={() => navigate(token.href)}
              className="font-semibold underline underline-offset-2"
              style={{ color: 'var(--color-accent-text)' }}
            >
              {token.label}
            </button>
          );
        }
        return (
          <a
            key={k}
            href={token.href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline underline-offset-2"
            style={{ color: 'var(--color-accent-text)' }}
          >
            {token.label}
          </a>
        );
      }
      return <React.Fragment key={k}>{token.text}</React.Fragment>;
    });

  return (
    <div className="space-y-2.5 text-sm leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
      {blocks.map((block, idx) => {
        const key = `md-${idx}`;
        if (block.type === 'code') {
          return <CodeFenceBlock key={key} language={block.language} code={block.code} />;
        }
        if (block.type === 'math') {
          return (
            <div
              key={key}
              dir="ltr"
              title={block.raw}
              data-testid="safe-markdown-display-math"
              className="ltr-isolate my-2.5 overflow-x-auto rounded-xl border px-4 py-3 text-center font-mono text-sm font-medium"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border-strong)',
                color: 'var(--color-text-primary)',
              }}
            >
              {block.display}
            </div>
          );
        }
        if (block.type === 'table') {
          return (
            <div
              key={key}
              data-testid="safe-markdown-table"
              className="my-3 overflow-x-auto rounded-xl border"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <table className="w-full border-collapse text-start text-xs">
                <thead>
                  <tr
                    style={{
                      backgroundColor: 'var(--color-surface-2)',
                      borderBottom: '1px solid var(--color-border)',
                    }}
                  >
                    {block.headers.map((headTokens, colIdx) => (
                      <th
                        key={`${key}-th-${colIdx}`}
                        scope="col"
                        className="px-3 py-2 text-start font-bold"
                        style={{ color: 'var(--color-text-primary)' }}
                      >
                        {renderInline(headTokens, `${key}-th-${colIdx}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, rowIdx) => (
                    <tr
                      key={`${key}-tr-${rowIdx}`}
                      style={{
                        borderTop: rowIdx > 0 ? '1px solid var(--color-border)' : undefined,
                      }}
                    >
                      {row.map((cellTokens, colIdx) => (
                        <td
                          key={`${key}-td-${rowIdx}-${colIdx}`}
                          className="px-3 py-2 align-top"
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          {renderInline(cellTokens, `${key}-td-${rowIdx}-${colIdx}`)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (block.type === 'heading') {
          const sizeClass =
            block.level === 1 ? 'text-base font-bold' : block.level === 2 ? 'text-sm font-bold' : 'text-sm font-semibold';
          return (
            <p key={key} className={`pt-1 ${sizeClass}`} style={{ color: 'var(--color-text-primary)' }}>
              {renderInline(block.tokens, key)}
            </p>
          );
        }
        if (block.type === 'blockquote') {
          return (
            <blockquote
              key={key}
              className="rounded-lg border px-3.5 py-2 text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-secondary)',
              }}
            >
              {renderInline(block.tokens, key)}
            </blockquote>
          );
        }
        if (block.type === 'list') {
          const ListTag = block.ordered ? 'ol' : 'ul';
          return (
            <ListTag
              key={key}
              className={`space-y-1 ps-5 ${block.ordered ? 'list-decimal' : 'list-disc'}`}
            >
              {block.items.map((itemTokens, itemIdx) => (
                <li key={`${key}-li-${itemIdx}`} style={{ color: 'var(--color-text-primary)' }}>
                  {renderInline(itemTokens, `${key}-li-${itemIdx}`)}
                </li>
              ))}
            </ListTag>
          );
        }
        return (
          <p key={key} className="whitespace-pre-wrap">
            {renderInline(block.tokens, key)}
          </p>
        );
      })}
    </div>
  );
};
