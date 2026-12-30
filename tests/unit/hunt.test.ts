import { describe, expect, it } from 'vitest';
import { LOG } from '@/lib/hunt/catalogue';
import {
  discovered,
  freshVoyage,
  hinted,
  HUNT_IDS,
  isAligned,
  isComplete,
  joined,
  landed,
  parseVoyage,
  revealed,
  stoneReady,
  STONES,
  turned,
  unseen,
  type Voyage,
} from '@/lib/hunt/progress';

const findAll = (v: Voyage) => HUNT_IDS.reduce(discovered, v);
const align = (v: Voyage) =>
  STONES.reduce((state, _, i) => {
    while (state.rot[i]) state = turned(state, i);
    return state;
  }, v);

describe('Road to Laftel', () => {
  it('has nineteen discoveries, each with a clue and exactly one stone', () => {
    expect(HUNT_IDS).toHaveLength(19);
    expect(Object.keys(LOG).sort()).toEqual([...HUNT_IDS].sort());
    expect(STONES.flatMap((s) => s.ids).sort()).toEqual([...HUNT_IDS].sort());
  });

  it('lands Luffy without hints, Buggy with some and Blackbeard with all', () => {
    expect(landed(align(findAll(freshVoyage()))).ending).toBe('luffy');
    expect(landed(align(findAll(hinted(freshVoyage(), 'ice')))).ending).toBe('buggy');
    expect(landed(align(findAll(revealed(freshVoyage())))).ending).toBe('blackbeard');
    const oneByOne = HUNT_IDS.reduce(hinted, freshVoyage());
    expect(landed(align(findAll(oneByOne))).ending).toBe('blackbeard');
  });

  it('keeps stones locked until their set is found', () => {
    const v = freshVoyage();
    expect(turned(v, 0)).toBe(v);
    const set = STONES[0].ids.reduce(discovered, v);
    expect(stoneReady(set, 0)).toBe(true);
    expect(turned(set, 0).rot[0]).toBe((STONES[0].turn + 1) % 4);
  });

  it('will not land early or change an ending', () => {
    const early = findAll(freshVoyage());
    expect(isAligned(early)).toBe(false);
    expect(landed(early)).toBe(early);
    const done = landed(align(early));
    expect(landed({ ...done, clues: [...HUNT_IDS] }).ending).toBe('luffy');
    expect(turned(done, 0)).toBe(done);
  });

  it('does not count a hint for something already found', () => {
    const v = revealed(discovered(freshVoyage(), 'wano'));
    expect(v.clues).not.toContain('wano');
    expect(v.clues).toHaveLength(18);
    expect(unseen(v)).toEqual([]);
  });

  it('drops an ending the rest of the save does not support, so the stones still turn', () => {
    const odd = parseVoyage('{"ending":"luffy","scar":true,"rot":[2,1,3,2]}');
    expect([odd.ending, odd.scar]).toEqual(['', false]);
    expect(landed(align(findAll(odd))).ending).toBe('luffy');
  });

  it('joins a carried voyage to the stored one without losing anything', () => {
    const stored = discovered(hinted(freshVoyage(), 'ice'), 'hat');
    const both = joined(stored, discovered(discovered(freshVoyage(), 'hat'), 'band'));
    expect([both.got, both.clues]).toEqual([['hat', 'band'], ['ice']]);
  });

  it('survives damaged storage', () => {
    for (const raw of [
      null,
      '',
      '{',
      '[]',
      '7',
      '{"got":7,"rot":[9]}',
      '{"got":["nope","wano","wano"],"ending":"zoro"}',
    ])
      expect(isComplete(parseVoyage(raw))).toBe(false);
    expect(parseVoyage('{"got":["nope","wano","wano"]}').got).toEqual(['wano']);
    expect(parseVoyage('null')).toEqual(freshVoyage());
    const v = landed(align(findAll(freshVoyage())));
    expect(parseVoyage(JSON.stringify(v))).toEqual(v);
  });
});
