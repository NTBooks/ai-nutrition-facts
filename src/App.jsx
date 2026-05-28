import { useState, useEffect } from 'react';
import { PRESETS } from './data/presets';
import { INGREDIENTS } from './data/ingredients';
import { computeScore, tierForScore, humanPercent } from './utils/score';
import Topbar from './components/Topbar';
import Hero from './components/Hero';
import Essay from './components/Essay';
import ExportBar from './components/ExportBar';
import NutritionLabel from './components/NutritionLabel';
import ScoreLedger from './components/ScoreLedger';
import Toast from './components/Toast';
import clLogo from '../CL-Logo-White.png';

const TWEAK_DEFAULTS = {
  preset: "pure",
  theme: "cream",
  title: "The Lantern Keeper",
  author: "M. R. Halloway",
  publisher: "Driftwood Press",
  edition: "First edition · 2026",
  words: 92400,
  values: Object.fromEntries(INGREDIENTS.map(i => [i.id, "none"])),
};

const TIER_PRESET_MAP = { H: "pure", HE: "toolkit", HP: "polished", AA: "assisted", AC: "cowritten", AI: "authored" };

export default function App() {
  const [t, setT] = useState(TWEAK_DEFAULTS);
  const setTweak = (update) => {
    if (typeof update === "object") {
      setT(prev => ({ ...prev, ...update }));
    }
  };

  const [toast, setToast] = useState(null);
  const [editing, setEditing] = useState(false);
  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => setToast(null), 1800);
  };

  useEffect(() => {
    document.body.setAttribute("data-theme", t.theme || "cream");
  }, [t.theme]);

  const data = {
    title: t.title,
    author: t.author,
    publisher: t.publisher,
    edition: t.edition,
    words: t.words,
    values: t.values,
  };

  const score = computeScore(t.values);
  const tier = tierForScore(score);
  const human = humanPercent(score);

  const applyPreset = (key) => {
    const p = PRESETS[key];
    if (!p) return;
    setTweak({
      preset: key,
      title: p.title,
      author: p.author,
      publisher: p.publisher,
      edition: p.edition,
      words: p.words,
      values: { ...p.values },
    });
  };

  const setIngredient = (id, level) => {
    const next = { ...t.values, [id]: level };
    setTweak({ values: next, preset: "custom" });
  };

  return (
    <>
      <Topbar />

      <div className="page">
        <Hero
          activeTierCode={tier.code}
          onSelectTier={(code) => applyPreset(TIER_PRESET_MAP[code] || "toolkit")}
        />

        <section className="grid">
          <Essay activePreset={t.preset} onSelectPreset={applyPreset} />

          <div className="label-wrap">
            <ExportBar data={data} tier={tier} score={score} humanPct={human} showToast={showToast} editing={editing} onToggleEdit={() => setEditing(e => !e)} />
            <NutritionLabel
              data={data}
              tier={tier}
              score={score}
              humanPct={human}
              editing={editing}
              onChangeField={(k, v) => setTweak({ [k]: v })}
              onChangeIngredient={setIngredient}
            />
            <ScoreLedger values={t.values} score={score} />
          </div>
        </section>

        <div className="pagefoot">
          <span>Open standard · self-reported · no enforcement body</span>
          <span>Fiction edition · Non-fiction coming soon</span>
          <span>AI Nutrition Label · v0.2</span>
        </div>
      </div>

      <Toast message={toast} />

      <footer className="site-footer">
        <span>Powered by</span>
        <a href="https://chainletterlabs.com" target="_blank" rel="noopener noreferrer">
          <img src={clLogo} alt="Chain Letter Labs" className="cl-logo" />
        </a>
      </footer>
    </>
  );
}
