/**
 * Signature motif: concentric topographic rings evoking Situ Lengkong's island
 * (Nusa Gede) — Panjalu's defining landmark. Decorative only.
 */
export function Contour({ className }: { className?: string }) {
  const rings = Array.from({ length: 9 });
  return (
    <svg
      viewBox="0 0 480 480"
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
      className={className}
    >
      {rings.map((_, i) => {
        const rx = 34 + i * 24;
        const ry = 26 + i * 18;
        const cx = 240 + Math.sin(i * 1.2) * 8;
        const cy = 250 + Math.cos(i * 1.1) * 6;
        return (
          <ellipse
            key={i}
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            stroke="currentColor"
            strokeWidth={1.25}
          />
        );
      })}
    </svg>
  );
}

/** Thin contour band used as a section divider. */
export function ContourDivider({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 40"
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="none"
      className={className}
    >
      {[0, 8, 16].map((o) => (
        <path
          key={o}
          d={`M0 ${28 - o} C 200 ${10 - o}, 380 ${34 - o}, 600 ${20 - o} S 1000 ${8 - o}, 1200 ${24 - o}`}
          stroke="currentColor"
          strokeWidth={1.25}
        />
      ))}
    </svg>
  );
}
