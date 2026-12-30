import { Fragment, type ReactNode } from 'react';
import { Picture } from '@/components/ui/picture';
import { projects, type ProjectId } from '@/data/projects';
import { BuildConsole } from './build-console';
import { LoanGallery } from './loan-gallery';
import { RiderForm } from './rider-form';
import { WorkBoard } from './work-board';

const LOANS = [
  {
    name: 'Payday loans',
    src: '/lagoon/img/primoo-payday.webp',
    alt: 'PrimOO payday loans. Emergency billing? We sabi the feeling.',
  },
  {
    name: 'Rent loans',
    src: '/lagoon/img/primoo-rent.webp',
    alt: 'PrimOO rent loans. Rent’s due? We dey for you.',
  },
  {
    name: 'Salary advance',
    src: '/lagoon/img/primoo-salary.webp',
    alt: 'PrimOO salary advance. Salary still far? No wahala.',
  },
];

/** Rendered here so the board can stay a client component without carrying the image code. */
const shots = Object.fromEntries(
  projects.map(({ id, art: { desktop, mobile } }) => [
    id,
    <Fragment key={id}>
      <Picture
        className="desktop-shot"
        sizes="(max-width: 820px) 100vw, 45vw"
        quality={85}
        {...desktop}
        alt={desktop.alt}
      />
      {mobile && (
        <Picture
          className="mobile-shot"
          sizes="(max-width: 820px) 72vw, 12vw"
          quality={85}
          {...mobile}
          alt={mobile.alt}
        />
      )}
    </Fragment>,
  ]),
) as Record<ProjectId, ReactNode>;

function Sunrise() {
  return (
    <svg className="sunrise" viewBox="0 0 600 520" aria-hidden="true">
      <circle cx="300" cy="260" r="251" fill="#006458" />
      <path fill="#008475" d="M51 283Q96 80 292 74Q494 75 549 283Q470 194 300 229T51 283" />
      <path
        d="M4 315h36l24-13h68l23-11h73M404 201h76l24-10h81M35 161h87l13-9h76M417 364h165"
        fill="none"
        stroke="#fff6c3"
        strokeWidth="3"
      />
      <path
        fill="#004d44"
        d="M68 352h39v-27h28v-68h30v30h35v72h180v-63h45v24h40v-91h35v67h23v55h13A254 254 0 0 1 68 352Z"
      />
      <path
        d="M19 412q180-36 413-7t155-12M30 425l80-12m350 3 86 7"
        stroke="#ffa419"
        strokeWidth="7"
        fill="none"
      />
    </svg>
  );
}

export function Work() {
  return (
    <WorkBoard
      shots={shots}
      exhibits={{
        gigsecure: (
          <div className="exhibit rider">
            <Sunrise />
            <RiderForm />
          </div>
        ),
        aether: <BuildConsole />,
        primoo: (
          <LoanGallery names={LOANS.map(({ name }) => name)}>
            {LOANS.map(({ name, src, alt }) => (
              <a key={name} className="loan" href="https://getprimoo.com/" target="_blank" rel="noopener">
                <Picture
                  src={src}
                  width={780}
                  height={1130}
                  alt={alt}
                  quality={85}
                  sizes="(max-width: 680px) 310px, 23vw"
                />
              </a>
            ))}
          </LoanGallery>
        ),
        erad: (
          <a
            className="exhibit monogram"
            href="https://eradinvest.co/"
            target="_blank"
            rel="noopener"
            aria-label="Visit ERAD Investment"
          >
            <Picture
              src="/lagoon/img/erad.webp"
              width={1440}
              height={1100}
              quality={85}
              sizes="(max-width: 820px) 733px, 893px"
              alt="ERAD’s gold monogram over deep blue"
            />
          </a>
        ),
        cksi: (
          <figure className="exhibit outreach">
            <Picture
              src="/lagoon/img/iwaya.jpg"
              alt="A speaker holds a Sickle Cell Fighter sign and a microphone."
              width={1000}
              height={1250}
              quality={85}
              sizes="(max-width: 820px) 490px, 50vw"
            />
            <figcaption>
              Iwaya, Lagos <span>Photo by CKSI</span>
            </figcaption>
          </figure>
        ),
      }}
    />
  );
}
