import { LEVELS } from '../data/levels';

export default function LevelBars({ level, maxDots = 3 }) {
  const filled = LEVELS[level]?.dot ?? 0;
  return (
    <span style={{ display: "inline-flex", gap: "0.125rem", verticalAlign: "middle" }}>
      {Array.from({ length: maxDots }, (_, i) => (
        <span key={i} style={{
          display: "inline-block", width: "0.5rem", height: "0.625rem",
          border: "0.0625rem solid var(--ink)",
          background: i < filled ? "var(--ink)" : "transparent",
        }} />
      ))}
    </span>
  );
}
