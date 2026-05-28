const SIZES = {
  sm: { w: "8.25rem", code: "1.75rem", name: "0.59375rem", pad: "0.625rem 0.625rem 0.5625rem" },
  md: { w: "10.5rem", code: "2.5rem", name: "0.6875rem", pad: "0.75rem 0.75rem 0.6875rem" },
  lg: { w: "13.75rem", code: "3.375rem", name: "0.8125rem", pad: "1rem 1rem 0.875rem" },
};

export default function TierStamp({ tier, active, size = "md", onClick }) {
  const sizes = SIZES[size];
  return (
    <button
      onClick={onClick}
      className="stamp"
      data-active={active ? "true" : "false"}
      style={{
        width: sizes.w,
        padding: sizes.pad,
        background: active ? "var(--ink)" : "transparent",
        color: active ? "var(--paper)" : "var(--ink)",
        borderColor: "var(--ink)",
        cursor: onClick ? "pointer" : "default",
      }}
    >
      <div style={{ fontFamily: "var(--mono)", fontSize: "0.5625rem", letterSpacing: ".14em", opacity: .65, marginBottom: "0.25rem" }}>
        AI USE · TIER
      </div>
      <div style={{ fontFamily: "var(--display)", fontWeight: 800, fontSize: sizes.code, lineHeight: .9, letterSpacing: "-.02em" }}>
        {tier.code}
      </div>
      <div style={{ marginTop: "0.375rem", height: "0.0625rem", background: active ? "var(--paper)" : "var(--ink)", opacity: .35 }} />
      <div style={{ marginTop: "0.375rem", fontFamily: "var(--display)", fontWeight: 700, fontSize: sizes.name, letterSpacing: ".06em" }}>
        {tier.name}
      </div>
      <div style={{ marginTop: "0.125rem", fontFamily: "var(--mono)", fontSize: "0.5rem", letterSpacing: ".08em", opacity: .7, textTransform: "uppercase" }}>
        {tier.tag}
      </div>
    </button>
  );
}
