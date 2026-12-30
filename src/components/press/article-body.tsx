import { evaluate } from '@mdx-js/mdx';
import { Children, isValidElement, type ComponentProps, type ReactNode } from 'react';
import * as runtime from 'react/jsx-runtime';
import { codeToHtml } from 'shiki';
import type { Article } from '@/lib/content/articles';
import { CopyLab, DraftLab, SeaLab, SocketLab } from './labs';

const LANGUAGES: Record<string, string> = { js: 'JavaScript', ts: 'TypeScript', tsx: 'TSX', bash: 'Shell' };

/** Fenced code, highlighted at build time. */
async function Snippet({ children }: { children?: ReactNode }) {
  const code = Children.toArray(children)[0];
  if (!isValidElement<{ className?: string; children?: string }>(code)) return <pre>{children}</pre>;
  const lang = /language-(\w+)/.exec(code.props.className ?? '')?.[1] ?? 'text';
  const label = LANGUAGES[lang] ?? 'Code';
  const html = await codeToHtml(String(code.props.children).trimEnd(), {
    lang,
    theme: 'github-dark',
    transformers: [
      {
        pre(node) {
          node.properties.role = 'region';
          node.properties['aria-label'] = `${label} sample`;
        },
      },
    ],
  });
  return (
    <div
      className="snippet"
      dangerouslySetInnerHTML={{ __html: `<div class="code-label">${label}</div>${html}` }}
    />
  );
}

function Plate({ alt, ...image }: ComponentProps<'img'>) {
  return (
    <figure className="plate">
      {/* eslint-disable-next-line @next/next/no-img-element -- vector */}
      <img alt={alt} {...image} />
    </figure>
  );
}

function Sbs({ question, children }: { question: string; children: ReactNode }) {
  return (
    <aside className="sbs-note" aria-label="Reader’s corner">
      <h2>
        <em>SBS</em> Reader’s corner
      </h2>
      <details open>
        <summary>{question}</summary>
        <div className="sbs-answer">
          <b>Toni</b> {children}
        </div>
      </details>
    </aside>
  );
}

function RoundTrips() {
  return (
    <figure className="diagram">
      <svg
        viewBox="0 0 640 205"
        role="img"
        aria-label="Edits go from the form to a device draft and can be restored. Submission goes to the server, which returns a receipt."
      >
        <path d="M20 20H185V180H20ZM452 20H620V180H452Z" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M239 62H402V140H239Z" fill="#ffcf21" stroke="currentColor" strokeWidth="3" />
        <path
          d="M238 82H152l10 -9m-10 9 10 9M152 118h86l-10 -9m10 9-10 9M404 82h86l-10 -9m10 9-10 9M490 118h-86l10 -9m-10 9 10 9"
          stroke="currentColor"
          strokeWidth="3"
          fill="none"
        />
        <g textAnchor="middle" fontSize="24" fontFamily="Hanken" fontWeight="700">
          <text x="102" y="56">
            Device
          </text>
          <text x="320" y="108">
            Form
          </text>
          <text x="536" y="56">
            Server
          </text>
          <text x="88" y="90">
            Save
          </text>
          <text x="88" y="126">
            Restore
          </text>
          <text x="558" y="90">
            Submit
          </text>
          <text x="558" y="126">
            Receipt
          </text>
        </g>
      </svg>
      <figcaption>Two round trips. Only one needs a network.</figcaption>
    </figure>
  );
}

const components = {
  pre: Snippet,
  Plate,
  Sbs,
  RoundTrips,
  SeaLab,
  DraftLab,
  SocketLab,
  CopyLab,
};

interface Node {
  type: string;
  depth?: number;
  data?: { hProperties?: { id: string } };
  children?: Node[];
}

/** Gives each heading the id its line in the contents points at. */
const anchor = (headings: Article['headings']) => () => (tree: Node) => {
  const found = tree.children?.filter((node) => node.type === 'heading' && node.depth === 2) ?? [];
  if (found.length !== headings.length) throw new Error('Write article headings as "## Heading" lines');
  found.forEach((node, i) => (node.data = { hProperties: { id: headings[i].id } }));
};

export async function ArticleBody({ body, headings }: Pick<Article, 'body' | 'headings'>) {
  const { default: Content } = await evaluate(body, { ...runtime, remarkPlugins: [anchor(headings)] });
  return <Content components={components} />;
}
