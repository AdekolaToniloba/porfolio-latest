'use client';

import { useState } from 'react';

/** One of Aether's buttons and one of its cards, rebuilt in plain CSS. */
export function SlabDemo() {
  const [flipped, setFlipped] = useState(false);
  const flip = () => setFlipped(!flipped);
  return (
    <div className="slabs">
      {/* The button below does the same for a keyboard, and the status says which face is showing. */}
      <div className="slab" data-flipped={flipped} onClick={flip} role="status">
        <span className="slab-in">
          <span className="slab-face" aria-hidden={flipped}>
            <small>Health score</small> <b>84</b>
          </span>
          <span className="slab-face back" aria-hidden={!flipped}>
            <small>Detailed stats</small> <span>Issues found: 2</span> <span>Analyzed: 6</span>
          </span>
        </span>
      </div>
      <button type="button" className="b-go" aria-pressed={flipped} onClick={flip}>
        Flip the card
      </button>
      <p className="c-note">Sample numbers.</p>
    </div>
  );
}
