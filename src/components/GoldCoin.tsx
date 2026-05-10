export function GoldCoin({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="inline-block"
    >
      <defs>
        <radialGradient id="g1" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fef6dd" />
          <stop offset="55%" stopColor="#f2c84b" />
          <stop offset="100%" stopColor="#7a5a08" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="10.5" fill="url(#g1)" stroke="#c8920e" strokeWidth="0.6" />
      <circle cx="12" cy="12" r="7.5" fill="none" stroke="#7a5a08" strokeOpacity="0.6" strokeWidth="0.5" />
      <path
        d="M9.4 8.6 h5.2 m-3.5 0 v6.8 m-1.7 0 h5.2"
        stroke="#7a5a08"
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function fmtGold(n: number): string {
  return n.toLocaleString('en-US');
}
