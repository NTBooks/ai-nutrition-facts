import { TIERS } from '../data/tiers';
import TierStamp from './TierStamp';

export default function Hero({ activeTierCode, onSelectTier }) {
  return (
    <section className="hero">
      <h1 className="display">
        How many <em>carbs</em> does this&nbsp;book&nbsp;have?
      </h1>
      <p className="lede">
        Banning AI from publishing is a fight we already lost.{" "}
        <strong>Labeling is the fight worth winning.</strong> This is a back-jacket
        disclosure system that tells readers exactly how AI was used in a book —
        from spelling fixes to fully generated prose — so they can choose what to read.
        Six tiers up top. Granular ingredient panel below.
      </p>
      <p className="lede" style={{ marginTop: "0.75rem", fontStyle: "italic" }}>
        This is the <strong>fiction edition</strong>. Non-fiction edition coming soon.
      </p>

      <div className="tiers">
        <div className="tiers-head">
          <div>
            <div className="lbl">The Six Tiers</div>
            <h2>From hand-written to fully machine-authored.</h2>
          </div>
          <div className="lbl">Click a stamp to jump to it →</div>
        </div>
        <div className="tiers-row">
          {TIERS.map(tt => (
            <TierStamp
              key={tt.code}
              tier={tt}
              active={tt.code === activeTierCode}
              size="md"
              onClick={() => onSelectTier(tt.code)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
