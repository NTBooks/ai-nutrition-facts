import { LEVELS } from '../data/levels';
import { INGREDIENTS, GROUPS } from '../data/ingredients';
import TierStamp from './TierStamp';
import LevelBars from './LevelBars';

export default function NutritionLabel({ data, tier, score, humanPct, editing, onChangeField, onChangeIngredient }) {
  return (
    <div className={"label" + (editing ? " label--editing" : "")}>
      <div className="label-head">
        <div className="label-eyebrow">
          <span>AI INGREDIENT LABEL</span>
          <span>· · ·</span>
          {editing ? (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              PER <input
                type="number"
                className="label-edit-inline label-edit-num"
                value={data.words}
                min="0" step="500"
                onChange={e => onChangeField("words", Number(e.target.value) || 0)}
              /> WORDS
            </span>
          ) : (
            <span>PER {data.words.toLocaleString()} WORDS</span>
          )}
        </div>
        <h1 className="label-title">AI Nutrition Facts</h1>
        <div className="label-meta">
          {[
            ["title", "Title", data.title],
            ["author", "Author", data.author],
            ["edition", "Edition", data.edition],
            ["publisher", "Publisher", data.publisher],
          ].map(([key, label, val]) => (
            <div key={key}>
              <span className="meta-k">{label}</span>
              {editing ? (
                <input
                  className="label-edit-inline label-edit-meta"
                  value={val}
                  placeholder={label}
                  onChange={e => onChangeField(key, e.target.value)}
                />
              ) : (
                <span className="meta-v">{val}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="label-rule label-rule--thick" />

      <div className="label-summary">
        <TierStamp tier={tier} active={true} size="md" />
        <div className="label-summary-text">
          <div className="kv">
            <span>AI Influence Score</span>
            <span className="num">{score}<span className="num-sm"> / 100</span></span>
          </div>
          <div className="kv">
            <span>Human-Authored Prose</span>
            <span className="num">{humanPct}<span className="num-sm">%</span></span>
          </div>
          <p className="label-blurb">{tier.blurb}</p>
        </div>
      </div>

      <div className="label-rule label-rule--thick" />

      <div className={"label-cols" + (editing ? " label-cols--edit" : "")}>
        <span>Ingredient</span>
        {editing ? (
          <span style={{ textAlign: "right" }}>AI Use Level</span>
        ) : (
          <>
            <span style={{ textAlign: "right" }}>AI Use</span>
            <span style={{ textAlign: "right", letterSpacing: ".04em" }}>Level</span>
          </>
        )}
      </div>
      <div className="label-rule" />

      {GROUPS.map(group => {
        const items = INGREDIENTS.filter(i => i.group === group);
        return (
          <div key={group}>
            <div className="label-group">{group}</div>
            {items.map(ing => {
              const v = data.values[ing.id] || "none";
              const lvl = LEVELS[v];
              return (
                <div key={ing.id} className={"ing-row" + (editing ? " ing-row--edit" : "")} data-none={!editing && v === "none" ? "true" : "false"}>
                  <div>
                    <div className="ing-label">{ing.label}</div>
                    <div className="ing-sub">{ing.sub}</div>
                  </div>
                  {editing ? (
                    <div className="ing-edit-levels">
                      {ing.allow.map(a => (
                        <button
                          key={a}
                          className={"ing-lvl-btn" + (v === a ? " is-on" : "") + " ing-lvl-" + a}
                          onClick={() => onChangeIngredient(ing.id, a)}
                        >
                          {LEVELS[a].short}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <>
                      <div className="ing-state">
                        <strong>{lvl.label}</strong>
                      </div>
                      <div className="ing-bars"><LevelBars level={v} maxDots={Math.max(LEVELS[ing.allow[ing.allow.length - 1]].dot, 2)} /></div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}

      <div className="label-rule label-rule--thick" />

      <div className="label-foot">
        <p>
          <strong>Advisory</strong> means an AI tool flagged a problem; the author resolved it by hand.
          <strong> Applied</strong> means an AI tool made the change directly.
          <strong> Generated</strong> means an AI tool produced new text.
        </p>
        <p>
          Disclosure follows the <em>Author-Disclosed AI Use</em> framework. Ratings are self-reported.
          Readers may use this label to decide whether they want to read this book — the same way they
          read carbs and protein on the back of a box.
        </p>
        <div className="label-cert">
          <div>
            <div className="cert-eyebrow">Self-disclosed by</div>
            <div className="cert-name">{data.author}</div>
          </div>
          <div className="cert-stamp" style={{ borderColor: "var(--accent)", color: "var(--accent)" }}>
            <span>SELF</span>
            <span>DISCLOSED</span>
          </div>
        </div>
      </div>
    </div>
  );
}
