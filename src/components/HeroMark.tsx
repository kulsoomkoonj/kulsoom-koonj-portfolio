/** KK monogram for the home hero. */
export function HeroMark() {
  return (
    <div className="hero-mark">
      <svg
        className="hs-mark"
        viewBox="0 0 128 128"
        width={640}
        height={640}
        role="img"
        aria-label="Kulsoom Koonj"
      >
        <defs>
          <linearGradient id="hero-kk" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#4f46e5" />
            <stop offset="1" stopColor="#1e1b4b" />
          </linearGradient>
        </defs>
        <rect x="6" y="6" width="116" height="116" rx="28" fill="url(#hero-kk)" />
        <rect x="14" y="14" width="100" height="100" rx="22" fill="none" stroke="#c7d2fe" strokeWidth="2" />
        <text
          x="64"
          y="80"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="46"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight="700"
        >
          KK
        </text>
      </svg>
    </div>
  );
}
