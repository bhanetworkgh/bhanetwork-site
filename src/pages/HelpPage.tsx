import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { HELP_PAGES } from '../content/help';
import { NotFound } from './NotFound';

/**
 * /support/<slug>: one pilot help page, the same text vFarm Assist answers
 * from (src/content/help.ts). The body is the dashboard's markdown, drawn with
 * the few shapes it uses: ## and ### headings, paragraphs, numbered steps,
 * bullets, "- [ ]" checks and **bold**.
 */
export function HelpPage({ slug }: { slug: string }) {
  const page = HELP_PAGES.find((p) => p.slug === slug);
  if (!page) return <NotFound />;
  const others = HELP_PAGES.filter((p) => p.slug !== slug);
  return (
    <section className="container section narrow prose support">
      <p className="pill-label">vFarm pilot help</p>
      <h1 className="display-sm">{page.title}</h1>
      <p className="dim">
        For vFarm pilot operators. This is the same text our assistant, vFarm Assist, answers from.
      </p>
      {blocks(page.body)}
      <h2>More pilot help</h2>
      <ul>
        {others.map((p) => (
          <li key={p.slug}>
            <Link className="link" to={`/support/${p.slug}`}>
              {p.title}
            </Link>
          </li>
        ))}
        <li>
          <Link className="link" to="/support">
            How to reach us
          </Link>
        </li>
      </ul>
    </section>
  );
}

type Block =
  | { kind: 'h2' | 'h3' | 'p'; text: string }
  | { kind: 'ol' | 'ul' | 'checks'; items: string[] };

function parse(body: string): Block[] {
  const out: Block[] = [];
  for (const chunk of body.split(/\n\s*\n/)) {
    const lines = chunk.split('\n').filter((l) => l.trim() !== '');
    if (lines.length === 0) continue;
    const first = lines[0];
    if (first.startsWith('### ')) out.push({ kind: 'h3', text: first.slice(4) });
    else if (first.startsWith('## ')) out.push({ kind: 'h2', text: first.slice(3) });
    else if (lines.every((l) => l.startsWith('- [ ] ')))
      out.push({ kind: 'checks', items: lines.map((l) => l.slice(6)) });
    else if (lines.every((l) => l.startsWith('- ')))
      out.push({ kind: 'ul', items: lines.map((l) => l.slice(2)) });
    else if (lines.every((l) => /^\d+\. /.test(l)))
      out.push({ kind: 'ol', items: lines.map((l) => l.replace(/^\d+\. /, '')) });
    else out.push({ kind: 'p', text: lines.join(' ') });
  }
  return out;
}

/** A bare https address in the body becomes a link; the text itself is unchanged, so it still matches the library. */
function links(text: string, key: string): ReactNode[] {
  return text.split(/(https:\/\/[^\s)]+)/).map((part, i) =>
    part.startsWith('https://') ? (
      <a key={`${key}-${i}`} className="link" href={part} target="_blank" rel="noopener noreferrer">
        {part}
      </a>
    ) : (
      part
    ),
  );
}

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/).flatMap((part, i): ReactNode[] =>
    part.startsWith('**') && part.endsWith('**') ? [<strong key={i}>{part.slice(2, -2)}</strong>] : links(part, String(i)),
  );
}

function blocks(body: string): ReactNode[] {
  return parse(body).map((b, i) => {
    switch (b.kind) {
      case 'h2':
        return <h2 key={i}>{inline(b.text)}</h2>;
      case 'h3':
        return <h3 key={i}>{inline(b.text)}</h3>;
      case 'p':
        return <p key={i}>{inline(b.text)}</p>;
      case 'ol':
        return (
          <ol key={i}>
            {b.items.map((item, j) => (
              <li key={j}>{inline(item)}</li>
            ))}
          </ol>
        );
      case 'ul':
        return (
          <ul key={i}>
            {b.items.map((item, j) => (
              <li key={j}>{inline(item)}</li>
            ))}
          </ul>
        );
      case 'checks':
        return (
          <ul key={i} className="help-checks">
            {b.items.map((item, j) => (
              <li key={j}>
                <span className="help-check-box" aria-hidden="true" />
                {inline(item)}
              </li>
            ))}
          </ul>
        );
    }
  });
}
