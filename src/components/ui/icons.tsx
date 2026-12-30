export function Arrow() {
  return (
    <svg
      className="arr"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  );
}

export function Mark({ width = 60, height = 36 }: { width?: number; height?: number }) {
  return (
    <svg viewBox="0 0 64 38" width={width} height={height} fill="currentColor" aria-hidden="true">
      <path
        d="M1 4h35l-3 8H22l-7 22H5l7-22H0zM18 34L39 4h12l5 30H46l-.6-5H32l-3 5zm19-12h8l-1-10z"
        fillRule="evenodd"
      />
      <path d="M1 35q12-4 24 0t24-1q8-3 14-1-5 1-11 4H1z" />
    </svg>
  );
}

export function MapIcon() {
  return (
    <svg
      width="27"
      height="26"
      viewBox="0 0 30 26"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        d="m2 6 8-4 10 4 8-4v18l-8 4-10-4-8 4zM10 2v7m0 6v5M20 6v18M5 16q8-9 9-4t4 0"
        strokeDasharray="105 0 2 1"
      />
      <path d="m22 9 4 5m0-5-4 5" />
    </svg>
  );
}
