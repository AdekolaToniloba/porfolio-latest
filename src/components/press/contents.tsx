'use client';

import Link from 'next/link';
import { useRef, useSyncExternalStore } from 'react';
import type { Entry } from '@/lib/content/entries';

const CHANGE = 'contents-filter';
const useQuery = () =>
  useSyncExternalStore(
    (notify) => {
      addEventListener(CHANGE, notify);
      addEventListener('popstate', notify);
      return () => {
        removeEventListener(CHANGE, notify);
        removeEventListener('popstate', notify);
      };
    },
    () => location.search,
    () => '',
  );

/** The magazine's contents. Filters live in the address, so a filtered list can be shared. */
export function Contents({ entries, topics }: { entries: Entry[]; topics: string[] }) {
  const query = new URLSearchParams(useQuery());
  const sources = [...new Set(entries.map((e) => e.source))];
  const topic = topics.find((t) => t === query.get('topic')) ?? '';
  const source = sources.find((s) => s === query.get('source')) ?? '';
  const all = useRef<HTMLButtonElement>(null);

  const shown = entries.filter((e) => (!topic || e.topic === topic) && (!source || e.source === source));
  const filtered = shown.length !== entries.length;

  function filter(next: { topic?: string; source?: string }) {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries({ topic, source, ...next })) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    url.hash = 'contents';
    history.replaceState(history.state, '', url);
    dispatchEvent(new Event(CHANGE));
  }

  return (
    <section id="contents" aria-labelledby="contents-title">
      <div className="contents-bar">
        <h2 id="contents-title">Contents</h2>
        <span className="scribble">pick a chapter!</span>
        <label>
          Source{' '}
          <select id="source" value={source} onChange={(e) => filter({ source: e.target.value })}>
            <option value="">All sources</option>
            {sources.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="filters" role="group" aria-label="Filter by topic">
        <button type="button" aria-pressed={!topic} onClick={() => filter({ topic: '' })} ref={all}>
          All
        </button>
        {topics.map((name) => (
          <button
            type="button"
            key={name}
            aria-pressed={topic === name}
            onClick={() => filter({ topic: name })}
          >
            {name}
          </button>
        ))}
      </div>
      <p id="count" role="status">
        {!filtered
          ? ''
          : shown.length
            ? `${shown.length} matching ${shown.length === 1 ? 'entry' : 'entries'}`
            : 'No entries match that combination.'}
      </p>
      <ol id="stories">
        {entries.map((entry, i) => {
          const external = entry.href.startsWith('https://');
          const row = (
            <>
              <span className="index">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3>{entry.title}</h3>
              </div>
              <div className="origin">
                <b>{entry.origin.name}</b>
                <small>{entry.origin.note}</small>
              </div>
              <span className="go" aria-hidden="true">
                {external ? '↗' : '→'}
              </span>
            </>
          );
          return (
            <li key={entry.href} hidden={!shown.includes(entry)}>
              {entry.href.startsWith('/writing/') ? (
                <Link href={entry.href}>{row}</Link>
              ) : (
                <a href={entry.href}>{row}</a>
              )}
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        id="clear"
        hidden={!filtered}
        onClick={() => {
          filter({ topic: '', source: '' });
          all.current?.focus();
        }}
      >
        Show all entries
      </button>
    </section>
  );
}
