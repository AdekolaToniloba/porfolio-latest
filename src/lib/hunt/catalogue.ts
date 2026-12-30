import type { HuntId } from './progress';

export interface Rubbing {
  /** Where to look. */
  href: string;
  clue: string;
  title: string;
  text: string;
}

/** Every spoiler in one place. It loads with the first discovery or the first look at the map. */
export const LOG: Record<HuntId, Rubbing> = {
  drums: {
    href: '#top',
    clue: 'Try the horn five times. The conductor knows the beat.',
    title: 'The drums of liberation',
    text: 'Five honks for Gear 5. The sun turns white because that is who he is.',
  },
  dawn: {
    href: '#top',
    clue: 'Drag the moon all the way back to dawn. Watch the D in Adekola.',
    title: 'The will of D.',
    text: 'It only lights up at dawn.',
  },
  case: {
    href: '#top',
    clue: 'Someone crossed something out on the luggage.',
    title: '3D2Y',
    text: 'Three days crossed out. Two years to get stronger.',
  },
  hat: {
    href: '#top',
    clue: 'The pink one on the roof is not a bag.',
    title: 'The doctor’s hat',
    text: 'It belongs to a reindeer. Do not call him a raccoon dog.',
  },
  horns: {
    href: '#top',
    clue: 'Who left those horns on the roof?',
    title: 'Thunder Bagua',
    text: 'Kaido’s luggage. The conductor charged him for two seats.',
  },
  band: {
    href: '#top',
    clue: 'The conductor is holding on with his left arm. Look at the wrist.',
    title: 'The mark of a friend',
    text: 'Raised in silence, for a princess who stayed behind.',
  },
  snail: {
    href: '#pay',
    clue: 'Send the money when the network is slow, and listen to the phone.',
    title: 'Purupurupuru',
    text: 'Every call in that world goes through a snail.',
  },
  wano: {
    href: '#wano',
    clue: 'Check the destination still painted on the danfo in About.',
    title: 'Wano',
    text: 'The cherry blossom is out.',
  },
  forgotten: {
    href: '/work/gigsecure',
    clue: 'Give the rider an answer in GigSecure. Then make the form forget.',
    title: 'When does a man die?',
    text: 'A quack doctor had the best answer.',
  },
  ice: {
    href: '/work/gigsecure',
    clue: 'Pass the GigSecure tests twice. The second run is cold.',
    title: 'Ice Age',
    text: 'Aokiji froze the entire bay. The build can wait.',
  },
  skybell: {
    href: '#skybell',
    clue: 'Follow the birds. The bell only sounds above daylight clouds.',
    title: 'The golden bell',
    text: 'From Skypiea, loud enough for Cricket to hear.',
  },
  imu: {
    href: '#top',
    clue: 'Take the moon to 23:00. Find the empty seat in the sky before dawn.',
    title: 'The empty throne',
    text: 'Someone was sitting there after all.',
  },
  quake: {
    href: '#top',
    clue: 'Steer to the far left edge of the sea, then sound the horn at the fracture.',
    title: 'Marineford',
    text: 'Whitebeard cracked the air before the water moved.',
  },
  room: {
    href: '#work',
    clue: 'Switch between Waves and Index twice. Open ROOM beside the switch and put the page back together.',
    title: 'ROOM',
    text: 'Four pieces, one operating theatre. Trafalgar Law approves.',
  },
  threads: {
    href: '#threads',
    clue: 'Pluck the lines under the career bus. Cut the cage from the outside in.',
    title: 'Birdcage',
    text: 'Doflamingo has the whole route on strings.',
  },
  records: {
    href: '#records',
    clue: 'Tap the apple in Writing. Sync all six satellites. Each pulse flips a pair.',
    title: 'Punk Records',
    text: 'A signal from Egghead. Six satellites just synced.',
  },
  elbaf: {
    href: '#elbaf',
    clue: 'Tap Elbaf in About. Grow the tree from the roots up.',
    title: 'Elbaf',
    text: 'Heavy footsteps in the branches of the Adam Tree.',
  },
  seal: {
    href: '#seal',
    clue: 'Trace the star on the Back to top seal. Skip one point at a time.',
    title: 'The Abyss',
    text: 'The Holy Knights left a shortcut. The seal now takes you straight to the top.',
  },
  lost: {
    href: '/swords/wrong-turn',
    clue: 'Ask the swordsman for directions.',
    title: 'The wrong way',
    text: 'He would have been home by now if the road had not moved.',
  },
};
