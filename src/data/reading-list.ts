export interface Pick {
  kind: string;
  title: string;
  href: string;
  why: string;
}

export interface Shelf {
  name: string;
  picks: Pick[];
  exercise: string;
}

export const shelves: Shelf[] = [
  {
    name: 'Engineering notes',
    picks: [
      {
        kind: 'Article · Dan Abramov',
        title: 'A Complete Guide to useEffect',
        href: 'https://overreacted.io/a-complete-guide-to-useeffect/',
        why: 'Watch how one mental model supports a long series of small examples. Borrow that structure when explaining why a component sees stale data.',
      },
      {
        kind: 'Video · Jake Archibald',
        title: 'In The Loop',
        href: 'https://www.youtube.com/watch?v=cCOL7MC4Pl0',
        why: 'Pause before each browser example runs. Notice how making a prediction gives you a reason to care about the next diagram.',
      },
      {
        kind: 'Article · Slack Engineering',
        title: 'Service Workers at Slack',
        href: 'https://slack.engineering/service-workers-at-slack-our-quest-for-faster-boot-times-and-offline-support/',
        why: 'Trace which parts of the client can load without a network. Compare them with what the GigSecure form can restore locally.',
      },
    ],
    exercise:
      'Write down one wrong assumption about a reload or reconnect. Let the reader reproduce it before you show the fix.',
  },
  {
    name: 'Behind the build',
    picks: [
      {
        kind: 'Article · Stripe Engineering',
        title: 'Online migrations at scale',
        href: 'https://stripe.com/blog/online-migrations',
        why: 'Read for the order of the rollout. Each stage narrows a risk, which gives a complicated infrastructure story a clear plot.',
      },
      {
        kind: 'Video · Chrome for Developers',
        title: 'How Core Web Vitals and Lighthouse saved Zalando’s release',
        href: 'https://www.youtube.com/watch?v=sInYS-EZ2Hg',
        why: 'Follow how a team makes a performance issue visible before release. Try the same narrative with the GigSecure test gate.',
      },
      {
        kind: 'Video · Design Review',
        title: 'How Stripe Built Their New Website',
        href: 'https://www.youtube.com/watch?v=ypzNhwpmOD4',
        why: 'Listen for the connection between a business goal and a visual decision. Use that lens for a breakdown of the ERAD homepage.',
      },
    ],
    exercise:
      'Pick one hard release. Sketch the old behaviour, the change, a failure you planned for and the evidence you have about the result.',
  },
  {
    name: 'Design details',
    picks: [
      {
        kind: 'Article · Emil Kowalski',
        title: 'Good vs Great Animations',
        href: 'https://emilkowal.ski/ui/good-vs-great-animations',
        why: 'Study the side-by-side comparisons. Recreate one comparison with your own interaction, including a reduced-motion version.',
      },
      {
        kind: 'Video · Apple',
        title: 'Design for spatial interaction',
        href: 'https://www.youtube.com/watch?v=-eGCO-5C69g',
        why: 'Look for the moment a physical gesture becomes a digital response. Where should the feedback appear when someone drags the sun?',
      },
    ],
    exercise:
      'Take two versions of one button. Change a single variable, then ask readers what they expect to happen on the next tap.',
  },
  {
    name: 'Interactive storytelling',
    picks: [
      {
        kind: 'Interactive essay · Bartosz Ciechanowski',
        title: 'Sound',
        href: 'https://ciechanow.ski/sound/',
        why: 'Pay attention to how the explanation picks up after each experiment. A useful model for describing the lagoon’s telephone effects.',
      },
      {
        kind: 'Video · The Coding Train',
        title: 'Additive Waves',
        href: 'https://www.youtube.com/watch?v=okfZRl4Xw-c',
        why: 'Watch the effect of combining waves. Try drawing the lagoon with a single sine wave before adding the higher frequencies.',
      },
      {
        kind: 'Collection · The Pudding',
        title: 'Visual essay resources',
        href: 'https://pudding.cool/resources/',
        why: 'Explore how a visual idea develops into an explainer. Pick the question before choosing the illustration.',
      },
    ],
    exercise:
      'Find the one number that changes how an animation feels. Turn it into a slider and write a question the reader can answer with it.',
  },
  {
    name: 'Essays and editing',
    picks: [
      {
        kind: 'Essay · Paul Graham',
        title: 'Write Simply',
        href: 'https://essays.paulgraham.com/simply.html',
        why: 'Read for rhythm. Try replacing an abstract opening with one moment at the keyboard.',
      },
      {
        kind: 'Course · Google',
        title: 'Technical Writing One',
        href: 'https://developers.google.com/tech-writing/one/summary',
        why: 'Use the course summary as an editing checklist. Define the audience and check that one term means one thing throughout the piece.',
      },
      {
        kind: 'Video · Jess Lin',
        title: 'How To Write About Software',
        href: 'https://www.youtube.com/watch?v=_fIIoFTRUOk',
        why: 'Work out who can review your draft and what they can catch. Ask one reviewer to run the code and another to follow the story.',
      },
    ],
    exercise:
      'Draft the story of a bug in plain language. Give it to another engineer and ask where they first had to reread a sentence.',
  },
];
