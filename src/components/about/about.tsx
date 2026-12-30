import { TrialButton } from '@/components/treasure-hunt/hunt-buttons';
import { experience } from '@/data/experience';
import { WanoButton } from './wano-button';

function LagoonBridge() {
  return (
    <svg
      className="lagoon-bridge"
      viewBox="0 0 1440 230"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <circle cx="1120" cy="131" r="88" fill="var(--orb)" />
      <path
        fill="currentColor"
        opacity=".11"
        d="M0 215v-55h84v-38h26v38h43v-21h53v-28h24v42h17v-67h44v72h68v-24h55v27h50v-18h50v23h148v-44h31v19h39v-21h80v39h90v-47h48v29h85v19h54v-24h42v22h40v-57h43v61h65v-26h83v88Z"
      />
      <path d="M0 162H1440V230H0Z" fill="var(--skyT)" opacity=".32" />
      <path
        d="M30 184h154m50 20h85m225-13h311m11 14h185m16-30h123m45 10h112M964 183h44m-600 16h49"
        stroke="var(--paper)"
        strokeWidth="4"
      />
      <g fill="currentColor" opacity=".63">
        <path d="M0 168h1440v8H0zM105 178h12v20h-12zM270 178h12v20h-12zM435 178h12v20h-12zM600 178h12v20h-12zM765 178h12v20h-12zM930 178h12v20h-12zM1095 178h12v20h-12zM1260 178h12v20h-12z" />
        <path d="M938 17l-9 150h18z" />
        <path
          d="M938 34L699 168m239-134L746 168m192-134L793 168m145-134L840 168m98-134L887 168M938 34l239 134M938 34l192 134M938 34l145 134M938 34l98 134M938 34l51 134"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path d="M589 81q16-3 22 5 11-14 22-10-19 7-21 17ZM656 48q9-1 16 4 6-7 16-6-11 4-15 12Z" />
      </g>
    </svg>
  );
}

export function About() {
  return (
    <section className="about paper" id="about">
      <div className="wrap">
        <h2 className="big">Why a danfo?</h2>
        <div className="cols">
          <p>
            I started building for the web at LASIEC in 2019. Now I lead frontend work at NITHUB, on the same
            University of Lagos campus where I studied computer science.
          </p>
          <p>
            My reading list got mixed up with Lagos traffic. In Lagos you flag down a yellow bus. In{' '}
            <em>One Piece</em> you put a crew together and head out to sea. I figured the conductor could
            handle both.
          </p>
          <p>
            I’m up to{' '}
            <TrialButton trial="elbaf" className="wano">
              Elbaf
            </TrialButton>{' '}
            in the manga. The danfo still says <WanoButton />. If you need directions,{' '}
            <a href="/swords/wrong-turn" rel="nofollow">
              ask the guy with three swords
            </a>
            .
          </p>
        </div>
      </div>
      <div className="road" id="road">
        <LagoonBridge />
        {/* eslint-disable-next-line @next/next/no-img-element -- a 3 KB vector */}
        <img className="roadbus" src="/lagoon/img/danfo.svg" alt="" width="330" height="190" />
        <TrialButton trial="threads" className="stripes" label="Pluck the two lines under the bus" />
        <ol>
          {experience.map(({ place, when }) => (
            <li key={place}>
              <b>{place}</b>
              <span>{when}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
