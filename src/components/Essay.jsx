export default function Essay({ activePreset, onSelectPreset }) {
  return (
    <div className="essay">
      <div className="essay-block">
        <h3>The Idea</h3>
        <h2>Tell readers what AI actually did. Let them choose.</h2>
        <p>
          "Written with AI" is too vague to be useful. It lumps a typo-fixer and a ghostwriter
          into the same bucket — and that's how honest authors get tarred alongside slop generators.
        </p>
        <p>
          This label gives readers a <strong>single tier rating</strong> for the gist, plus an
          <strong> ingredient panel</strong> for the details. Authors disclose what they used and
          how. Readers decide what they're comfortable buying. No bans. No suspicion. Just a label.
        </p>
      </div>

      <div className="essay-block">
        <h3>How to Read It</h3>
        <h2>The stamp is the elevator pitch. The panel is the ingredients list.</h2>
        <p>
          The stamp on the back of the book gives a reader the gist in one glance — the same
          job <strong>G / PG / PG-13 / R</strong> does for film. The panel underneath itemizes
          what AI actually touched, and how deeply.
        </p>
        <div className="legend">
          <div className="legend-row">
            <span className="term">— None</span>
            <span className="desc">AI never came near this category.</span>
          </div>
          <div className="legend-row">
            <span className="term">▮ Advisory</span>
            <span className="desc">AI flagged an issue. The author resolved it by hand.</span>
          </div>
          <div className="legend-row">
            <span className="term">▮▮ Applied</span>
            <span className="desc">AI made the change directly. Author reviewed.</span>
          </div>
          <div className="legend-row">
            <span className="term">▮▮▮ Generated</span>
            <span className="desc">AI produced new text or imagery from scratch.</span>
          </div>
        </div>
      </div>

      <div className="essay-block">
        <h3>Try It On Your Book</h3>
        <h2>Pick a profile that's close, then fine-tune.</h2>
        <p>
          Each preset is the same fictional novel disclosed under a different workflow.
          Click one to see the tier and ingredient panel update. Then use the
          <strong> Edit</strong> button above the label to swap in your own title, author, and ingredient
          levels. When it looks right, hit <strong>Export</strong> above the label to print, save
          a PDF, or copy a clean text disclosure.
        </p>
        <div className="presets">
          {[
            ["pure", "Pure Human"],
            ["toolkit", "Toolkit Workflow"],
            ["polished", "AI-Polished"],
            ["assisted", "AI-Assisted"],
            ["cowritten", "Co-Written"],
            ["authored", "AI-Authored"],
          ].map(([k, label]) => (
            <button
              key={k}
              className="preset-btn"
              aria-pressed={activePreset === k ? "true" : "false"}
              onClick={() => onSelectPreset(k)}
            >{label}</button>
          ))}
        </div>
      </div>

      <div className="essay-block makers-block">
        <h3>A Note From The Makers</h3>
        <h2>The irony that this label was <em>made with Claude</em> should not be lost on the reader.</h2>
        <p>
          We built a tool for disclosing AI use with the help of an AI. That's the point.
          The line isn't between people who touch these tools and people who don't —
          it's between people who tell you, and people who don't.
        </p>
        <div className="irony-stamp">
          <span>SELF</span>
          <span>AWARE</span>
        </div>
      </div>

      <div className="essay-block sources-block">
        <h3>Sources & Further Reading</h3>
        <ol className="sources-list">
          <li>
            <a href="https://github.com/NTBooks/manuscript-editor-toolkit" target="_blank" rel="noopener">
              <span className="src-num">01</span>
              <span className="src-body">
                <span className="src-title">Manuscript Editor Toolkit</span>
                <span className="src-meta">NTBooks · GitHub · open-source Claude Code commands for editorial-only AI use. The original taxonomy this label expands on.</span>
              </span>
              <span className="src-arrow">↗</span>
            </a>
          </li>
          <li>
            <a href="https://lumpdepot.com/blog/2026-05-08-the-inherent-hypocrisy-of-the-anti-ai-sentiment" target="_blank" rel="noopener">
              <span className="src-num">02</span>
              <span className="src-body">
                <span className="src-title">The Inherent Hypocrisy of the Anti-AI Sentiment</span>
                <span className="src-meta">LUMP Depot · 2026-05-08 · the "how many carbs does this book have?" framing that shaped this design.</span>
              </span>
              <span className="src-arrow">↗</span>
            </a>
          </li>
        </ol>
      </div>
    </div>
  );
}
