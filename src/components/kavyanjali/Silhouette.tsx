// Placeholder poet at a microphone, shown until a real photo is added in src/data/kavyanjali.ts.
// Five variants (hair, long hair, cap + beard, shawl, glasses) so a lineup doesn't look cloned.
// The fill gradient is defined once on the page (<SilhouetteDefs />); colours live in kavyanjali.css.

const extras = [
  <path key="0" d="M35 46C34 30 44 27 51 28C60 28 66 34 65 46C60 38 44 36 35 46Z" />,
  <path key="1" d="M34 50C30 24 70 24 66 50C68 70 72 88 70 100L60 82C66 60 60 38 50 38C40 38 34 60 40 82L30 100C28 88 32 70 34 50Z" />,
  <>
    <path d="M36 40C36 30 64 30 64 40L62 33H38Z" />
    <path d="M38 62C42 74 58 74 62 62C60 70 40 70 38 62Z" />
  </>,
  <>
    <path d="M35 46C34 30 44 27 51 28C60 28 66 34 65 46C60 38 44 36 35 46Z" />
    <path className="rim" d="M22 92C40 84 64 96 80 124" />
    <path className="rim" d="M28 88C46 82 70 94 86 120" />
  </>,
  <>
    <path d="M35 44C36 28 64 28 65 44C58 38 42 38 35 44Z" />
    <circle className="rim" cx="44" cy="50" r="4.5" />
    <circle className="rim" cx="56" cy="50" r="4.5" />
  </>,
];

export function Silhouette({ variant }: { variant: number }) {
  return (
    <svg className="sil" viewBox="0 0 100 130" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <g fill="url(#kv-sil)">
        <path d="M6 130C8 96 26 84 41 80L43 70H57L59 80C74 84 92 96 94 130Z" />
        <ellipse cx="50" cy="50" rx="14.5" ry="18" />
        {extras[variant % extras.length]}
      </g>
      <path className="rim" d="M68 130V74L60 66" />
      <rect className="mic" x="55" y="60" width="7" height="11" rx="3.5" transform="rotate(-40 58 66)" />
    </svg>
  );
}

export function SilhouetteDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <linearGradient id="kv-sil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="sil-top" />
          <stop offset="1" className="sil-bottom" />
        </linearGradient>
      </defs>
    </svg>
  );
}
