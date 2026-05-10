export function PalmSilhouette({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 280" className={className} aria-hidden="true">
      <g fill="currentColor">
        <path d="M97 280 Q100 200 99 130 L101 130 Q102 200 103 280 Z" />
        <path d="M99 134 C 60 110, 30 90, 8 70 C 35 95, 70 115, 99 122 Z" />
        <path d="M101 134 C 140 108, 168 85, 192 60 C 165 90, 130 116, 101 122 Z" />
        <path d="M99 128 C 70 90, 50 50, 32 8 C 60 50, 88 90, 99 118 Z" />
        <path d="M101 128 C 128 88, 148 50, 168 12 C 142 60, 115 96, 101 118 Z" />
        <path d="M100 124 C 92 80, 96 38, 100 0 C 104 40, 108 82, 100 124 Z" />
      </g>
    </svg>
  );
}
