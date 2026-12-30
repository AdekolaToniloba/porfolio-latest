import { InlineScript } from '@/components/ui/inline-script';
import { Arrow } from '@/components/ui/icons';
import { HuntInvitation } from '@/components/treasure-hunt/hunt-invitation';
import { LogButton } from '@/components/treasure-hunt/hunt-buttons';
import { SKYLINE_WIDTHS } from '@/data/lettering';
import { site } from '@/data/site';
import { poseScript } from '@/lib/lagoon/boot';
import { Flock } from './flock';
import { HeroSecrets } from './hero-secrets';
import { LagoonMount } from './lagoon-mount';
import { LagoonStill } from './lagoon-still';
import { LagosClock } from './lagos-clock';
import { RoofControls } from './roof-controls';

/**
 * Everything a visitor reads here is in the document. A short inline script places the sun and the
 * lettering before the first paint, then the engine takes over the same nodes.
 */
export function Hero() {
  return (
    <section className="hero" id="top" suppressHydrationWarning>
      <canvas className="air" id="air" aria-hidden="true" suppressHydrationWarning />
      <Flock />
      <div className="hero-copy">
        <p className="lead">
          I’m a frontend engineer in Lagos. I care about how an interface feels, right down to the last tap.
        </p>
        <div className="row">
          <a className="btn" href="#work">
            See my work <Arrow />
          </a>
          <a className="txt" href={site.cv} download>
            Download CV
          </a>
        </div>
      </div>
      <div
        className="orb"
        id="orb"
        role="slider"
        tabIndex={0}
        aria-label="Time over Lagos Lagoon. Drag or use the arrow keys."
        aria-valuemin={5}
        aria-valuemax={23}
        aria-valuenow={13}
        suppressHydrationWarning
      >
        <i />
        <div className="instruction" aria-hidden="true">
          <span suppressHydrationWarning dangerouslySetInnerHTML={{ __html: 'Drag the sun' }} />
          <svg
            width="64"
            height="35"
            viewBox="0 0 66 35"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M2 5q8 19 28 21t32-12m-15 2 16-3-6 15" />
          </svg>
        </div>
      </div>
      <h1
        className="skyline"
        id="skyline"
        aria-label="Toni Adekola"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: 'Toni Adekola' }}
      />
      <LagoonStill />
      <canvas id="sea" aria-hidden="true" />
      <RoofControls />
      <div className="deck">
        <LagosClock />
        <LogButton icon />
      </div>
      <HuntInvitation />
      <HeroSecrets />
      <InlineScript code={poseScript(SKYLINE_WIDTHS)} />
      <LagoonMount />
    </section>
  );
}
