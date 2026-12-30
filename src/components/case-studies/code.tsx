import { codeToHtml } from 'shiki';

interface CodeProps {
  /** File the code comes from, or what it shows. */
  name: string;
  lang: 'ts' | 'tsx' | 'md';
  children: string;
}

/** A piece of a project's code, highlighted at build time. */
export async function Code({ name, lang, children }: CodeProps) {
  const html = await codeToHtml(children.trim(), {
    lang,
    theme: 'github-dark-default',
    transformers: [
      {
        pre(node) {
          node.properties.role = 'region';
          node.properties['aria-label'] = name;
        },
      },
    ],
  });
  return (
    <figure className="code">
      <figcaption>{name}</figcaption>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  );
}
