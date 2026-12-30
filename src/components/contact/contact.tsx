import { AbyssSeal, LogButton } from '@/components/treasure-hunt/hunt-buttons';
import { fit } from '@/components/ui/fit';
import { site } from '@/data/site';
import { CopyEmail } from './copy-email';

const LINKS = [
  { label: 'GitHub', href: site.links.github },
  { label: 'LinkedIn', href: site.links.linkedin },
  { label: 'X', href: site.links.x },
  { label: 'Hashnode', href: site.links.hashnode },
];

export function Contact() {
  return (
    <section className="shore" id="contact" suppressHydrationWarning>
      <div className="shore-copy">
        <h2>What are you building?</h2>
        <p>
          I’m open to frontend roles and contract work. Tell me about the part of your product you’re still
          figuring out.
        </p>
        <ul className="links">
          {LINKS.map(({ label, href }) => (
            <li key={href}>
              <a href={href}>{label}</a>
            </li>
          ))}
          <li>
            <LogButton />
          </li>
        </ul>
      </div>
      <div className="mailrow fitbox">
        <a className="mail fit" href={`mailto:${site.email}`} style={fit('mail')}>
          {site.email}
        </a>
        <CopyEmail />
      </div>
      <AbyssSeal />
      <canvas id="sea2" aria-hidden="true" />
    </section>
  );
}
