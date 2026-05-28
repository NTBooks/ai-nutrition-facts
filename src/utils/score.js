import { TIERS } from '../data/tiers';
import { LEVELS } from '../data/levels';
import { INGREDIENTS } from '../data/ingredients';

const LEVEL_MULT = { none: 0, advisory: 0.05, applied: 0.4, generated: 1 };

export function computeScore(values) {
  let score = 0;
  for (const ing of INGREDIENTS) {
    const v = values[ing.id] || "none";
    if (v === "none") continue;
    const mult = v === "generated" ? 1 : v === "applied" ? 0.4 : 0.05;
    score += ing.weight * mult;
  }
  return Math.min(100, Math.round(score * 10) / 10);
}

export function scoreBreakdown(values) {
  const rows = [];
  let raw = 0;
  for (const ing of INGREDIENTS) {
    const v = values[ing.id] || "none";
    if (v === "none" || ing.weight === 0) continue;
    const mult = LEVEL_MULT[v];
    const contrib = ing.weight * mult;
    if (contrib === 0) continue;
    raw += contrib;
    rows.push({ id: ing.id, label: ing.label, level: v, weight: ing.weight, mult, contrib: Math.round(contrib * 10) / 10 });
  }
  rows.sort((a, b) => b.contrib - a.contrib);
  const final = Math.min(100, Math.round(raw * 10) / 10);
  const clamped = raw > 100;
  return { rows, raw: Math.round(raw * 10) / 10, final, clamped };
}

export function tierForScore(score) {
  for (const t of TIERS) if (score <= t.max) return t;
  return TIERS[TIERS.length - 1];
}

export function humanPercent(score) {
  const pct = Math.max(0, Math.min(100, 100 - score));
  return Math.round(pct);
}
