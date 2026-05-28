import { useMemo } from 'react';
import { LEVELS } from '../data/levels';
import { scoreBreakdown } from '../utils/score';

export default function ScoreLedger({ values, score }) {
  const breakdown = useMemo(() => scoreBreakdown(values), [values]);
  return (
    <section className="ledger" data-print="hide">
      <header className="ledger-head">
        <div>
          <div className="ledger-eyebrow">How the score is calculated</div>
          <h3 className="ledger-title">Score Ledger</h3>
        </div>
        <div className="ledger-total">
          <span className="ledger-total-num">{breakdown.final}</span>
          <span className="ledger-total-unit"> / 100</span>
        </div>
      </header>

      <div className="ledger-formula">
        <div className="ledger-eq">
          <span className="kw">score</span>
          <span className="op">=</span>
          <span className="kw">Σ</span>
          <span>(</span>
          <span className="kw">weight</span>
          <span className="op">×</span>
          <span className="kw">level&nbsp;multiplier</span>
          <span>)</span>
        </div>
        <div className="ledger-mults">
          <span><b>advisory</b> ×&nbsp;0.05</span>
          <span className="sep">·</span>
          <span><b>applied</b> ×&nbsp;0.40</span>
          <span className="sep">·</span>
          <span><b>generated</b> ×&nbsp;1.00</span>
        </div>
      </div>

      {breakdown.rows.length === 0 ? (
        <div className="ledger-empty">
          No AI use disclosed. Every line evaluates to <b>0</b>. Score = <b>0</b>.
        </div>
      ) : (
        <table className="ledger-table">
          <thead>
            <tr>
              <th>Ingredient</th>
              <th>Level</th>
              <th className="r">Weight</th>
              <th className="r">×&nbsp;mult</th>
              <th className="r">=&nbsp;contribution</th>
            </tr>
          </thead>
          <tbody>
            {breakdown.rows.map(r => (
              <tr key={r.id}>
                <td>{r.label}</td>
                <td className="lvl">{LEVELS[r.level].label}</td>
                <td className="r">{r.weight}</td>
                <td className="r">{r.mult.toFixed(2)}</td>
                <td className="r strong">{r.contrib.toFixed(2)}</td>
              </tr>
            ))}
            <tr className="ledger-total-row">
              <td colSpan="4">
                Raw total{breakdown.clamped && <span className="raw"> &nbsp;(clamped to 100)</span>}
              </td>
              <td className="r strong">{breakdown.raw.toFixed(2)}</td>
            </tr>
            {breakdown.clamped && (
              <tr className="ledger-total-row">
                <td colSpan="4">Final score</td>
                <td className="r strong">{breakdown.final.toFixed(2)}</td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      <p className="ledger-note">
        Weights reflect how much each disclosure should move the score. <b>Prose
          generation (60)</b> dominates because that's what the discourse actually
        cares about; <b>translation and voice rewrites</b> are mid-weight; audits
        and proofing are low. <b>Production lines</b> — cover, audiobook,
        synopsis, blurb — appear on the back-jacket label but contribute zero to
        the score. They describe the package, not the prose.
      </p>
    </section>
  );
}
