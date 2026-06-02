import { LEVELS } from '../data/levels';
import { INGREDIENTS, GROUPS } from '../data/ingredients';

export function buildDisclosureText({ data, tier, score, humanPct }) {
  const lines = [];
  lines.push("AI USE DISCLOSURE — " + (data.title || "Untitled"));
  if (data.author) lines.push("by " + data.author);
  if (data.edition) lines.push(data.edition);
  if (data.publisher) lines.push(data.publisher);
  lines.push("");
  lines.push("TIER: " + tier.code + " — " + tier.name);
  lines.push(tier.tag);
  lines.push("");
  lines.push("AI Influence Score: " + score + " / 100");
  lines.push("Human-Authored Prose: " + humanPct + "%");
  lines.push("Word count: " + Number(data.words || 0).toLocaleString());
  lines.push("");
  lines.push(tier.blurb);
  lines.push("");
  const groups = ["PRE-WRITING", "PROSE", "EDITORIAL", "ANALYSIS", "PRODUCTION"];
  for (const g of groups) {
    lines.push("─ " + g + " ─");
    for (const ing of INGREDIENTS.filter(i => i.group === g)) {
      const v = data.values[ing.id] || "none";
      lines.push("  " + ing.label.padEnd(28, " ") + "  " + LEVELS[v].label);
    }
    lines.push("");
  }
  lines.push("Self-disclosed by " + (data.author || "the author") + ".");
  lines.push("Open standard · author-disclosed AI use · fiction edition");
  lines.push("Non-fiction edition coming soon.");
  return lines.join("\n");
}

// A self-describing, machine-readable snapshot of the disclosure. Because the
// app is a client-rendered SPA, crawlers and bots see no label in the source
// HTML — this JSON is what makes an exported snippet legible to machines.
export function buildLabelData({ data, tier, score, humanPct }) {
  const ingredients = INGREDIENTS.map(ing => {
    const key = data.values[ing.id] || "none";
    const lvl = LEVELS[key] || LEVELS.none;
    return {
      id: ing.id,
      group: ing.group,
      label: ing.label,
      detail: ing.sub,
      level: key,
      levelLabel: lvl.label,
      dots: lvl.dot,
    };
  });

  // PropertyValue rows are the schema.org-recognized way to carry custom facts,
  // so a generic search-engine parser can read them (it ignores the bespoke
  // aiUseDisclosure block below).
  const pv = (propertyID, name, value, extra = {}) =>
    ({ "@type": "PropertyValue", propertyID, name, value, ...extra });
  const additionalProperty = [
    pv("ai-use:tier", "AI Use Tier", `${tier.code} — ${tier.name}`),
    pv("ai-use:influence-score", "AI Influence Score", score, { maxValue: 100 }),
    pv("ai-use:human-prose-pct", "Human-Authored Prose", humanPct, { unitText: "PERCENT" }),
    ...ingredients.map(i => pv(`ai-use:${i.id}`, i.label, i.levelLabel)),
  ];

  return {
    "@context": "https://schema.org",
    "@type": "Book",
    name: data.title || "Untitled",
    author: data.author ? { "@type": "Person", name: data.author } : undefined,
    publisher: data.publisher ? { "@type": "Organization", name: data.publisher } : undefined,
    bookEdition: data.edition || undefined,
    additionalProperty,
    // Bonus: a fully-structured, self-describing disclosure for bespoke
    // consumers. Generic schema.org parsers ignore unknown keys; the headline
    // facts above (additionalProperty) are what they actually read.
    aiUseDisclosure: {
      standard: "Author-Disclosed AI Use",
      edition: "fiction",
      version: "0.2",
      disclosedBy: "author",
      selfReported: true,
      wordCount: Number(data.words) || undefined,
      tier: { code: tier.code, name: tier.name, tag: tier.tag, summary: tier.blurb },
      aiInfluenceScore: { value: score, max: 100 },
      humanAuthoredProsePct: humanPct,
      ingredients,
      // Format descriptor: lets a parser interpret the values above without
      // fetching any external schema.
      format: {
        groups: GROUPS,
        levelScale: Object.entries(LEVELS).map(([key, v]) => ({
          key,
          label: v.label,
          short: v.short,
          dots: v.dot,
        })),
      },
    },
  };
}

// A clean, portable HTML snippet another author can paste onto their own page.
// Semantic tables with a single scoped <style> block, system fonts, no external
// dependencies. Machine-readability is built into the visible markup as
// schema.org/Book microdata (so it survives CMS sanitizers that strip
// <script>), with a JSON-LD block appended as a bonus for sites that keep it.
export function buildLabelHTML({ data, tier, score, humanPct }) {
  const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const num = n => Number(n || 0).toLocaleString();

  // Everything is scoped under this unique class so the snippet can't collide
  // with the host page's own styles.
  const ns = "ainf";

  // Three-box AI-use meter, e.g. ■■□ for "applied".
  const dots = n => {
    let s = "";
    for (let i = 0; i < 3; i++) s += `<span class="${ns}-box${i < n ? " is-on" : ""}"></span>`;
    return s;
  };

  const groupsMap = {};
  for (const ing of INGREDIENTS) (groupsMap[ing.group] = groupsMap[ing.group] || []).push(ing);

  const rows = [];

  // Top strip: kicker + per-N-words.
  rows.push(
    `<tr><td class="${ns}-pad ${ns}-strip">` +
    `<span class="${ns}-kicker">AI Ingredient Label</span>` +
    `<span class="${ns}-kicker ${ns}-right">Per ${esc(num(data.words))} words</span>` +
    `</td></tr>`
  );

  // Title.
  rows.push(`<tr><td class="${ns}-pad"><div class="${ns}-title">AI Nutrition Facts</div></td></tr>`);

  // Metadata grid. Each value carries its schema.org/Book microdata property.
  const meta = [["Title", data.title, "name"], ["Author", data.author, "author"], ["Edition", data.edition, "bookEdition"], ["Publisher", data.publisher, "publisher"]]
    .filter(([, v]) => v)
    .map(([k, v, prop]) =>
      `<tr><th class="${ns}-meta-k">${esc(k)}</th><td class="${ns}-meta-v" itemprop="${prop}">${esc(v)}</td></tr>`
    ).join("");
  if (meta) {
    rows.push(`<tr><td class="${ns}-pad"><table class="${ns}-sub"><tbody>${meta}</tbody></table></td></tr>`);
  }

  // Tier + score band.
  rows.push(
    `<tr><td class="${ns}-pad"><table class="${ns}-sub ${ns}-band"><tbody><tr>` +
    `<td class="${ns}-tier" itemprop="additionalProperty" itemscope itemtype="https://schema.org/PropertyValue">` +
    `<meta itemprop="propertyID" content="ai-use:tier" />` +
    `<meta itemprop="name" content="AI Use Tier" />` +
    `<meta itemprop="value" content="${esc(tier.code)} &mdash; ${esc(tier.name)}" />` +
    `<div class="${ns}-kicker">AI Use &middot; Tier</div>` +
    `<div class="${ns}-tier-code">${esc(tier.code)}</div>` +
    `<div class="${ns}-tier-name">${esc(tier.name)}</div>` +
    `<div class="${ns}-tier-tag">${esc(tier.tag)}</div>` +
    `</td>` +
    `<td class="${ns}-stat">` +
    `<div itemprop="additionalProperty" itemscope itemtype="https://schema.org/PropertyValue">` +
    `<meta itemprop="propertyID" content="ai-use:influence-score" />` +
    `<div class="${ns}-stat-k"><span itemprop="name">AI Influence Score</span></div>` +
    `<div class="${ns}-stat-v"><span itemprop="value">${esc(score)}</span><span class="${ns}-stat-u"> / 100</span><meta itemprop="maxValue" content="100" /></div>` +
    `</div>` +
    `<div itemprop="additionalProperty" itemscope itemtype="https://schema.org/PropertyValue">` +
    `<meta itemprop="propertyID" content="ai-use:human-prose-pct" />` +
    `<div class="${ns}-stat-k ${ns}-gap"><span itemprop="name">Human-Authored Prose</span></div>` +
    `<div class="${ns}-stat-v"><span itemprop="value">${esc(humanPct)}</span><span class="${ns}-stat-u">%</span><meta itemprop="unitText" content="PERCENT" /></div>` +
    `</div>` +
    `</td>` +
    `</tr></tbody></table></td></tr>`
  );
  rows.push(`<tr><td class="${ns}-pad"><p class="${ns}-blurb">${esc(tier.blurb)}</p></td></tr>`);

  // Ingredient table.
  const ingRows = [
    `<tr><th class="${ns}-col">Ingredient</th><th class="${ns}-col ${ns}-right">AI Use</th></tr>`,
  ];
  for (const group of GROUPS) {
    ingRows.push(`<tr><td colspan="2" class="${ns}-group">${esc(group)}</td></tr>`);
    for (const ing of groupsMap[group]) {
      const key = data.values[ing.id] || "none";
      const lvl = LEVELS[key] || LEVELS.none;
      const off = key === "none";
      ingRows.push(
        `<tr class="${ns}-row${off ? " is-off" : ""}" itemprop="additionalProperty" itemscope itemtype="https://schema.org/PropertyValue">` +
        `<td class="${ns}-ing"><meta itemprop="propertyID" content="ai-use:${ing.id}" /><div class="${ns}-ing-name" itemprop="name">${esc(ing.label)}</div><div class="${ns}-ing-sub">${esc(ing.sub)}</div></td>` +
        `<td class="${ns}-use">` +
        `<div class="${ns}-use-lbl${off ? "" : " is-on"}"><span itemprop="value">${esc(lvl.label)}</span></div>` +
        `<div class="${ns}-meter">${dots(lvl.dot)}</div>` +
        `</td></tr>`
      );
    }
  }
  rows.push(`<tr><td class="${ns}-pad"><table class="${ns}-sub ${ns}-ings"><tbody>${ingRows.join("")}</tbody></table></td></tr>`);

  // Footer.
  rows.push(
    `<tr><td class="${ns}-pad ${ns}-foot ${ns}-foot-top">` +
    `<strong>Advisory</strong> means an AI tool flagged a problem; the author resolved it by hand. ` +
    `<strong>Applied</strong> means an AI tool made the change directly. ` +
    `<strong>Generated</strong> means an AI tool produced new text.` +
    `</td></tr>`
  );
  rows.push(
    `<tr><td class="${ns}-pad ${ns}-foot">` +
    `Disclosure follows the Author-Disclosed AI Use framework (fiction edition). Ratings are self-reported by ` +
    `<em>${esc(data.author || "the author")}</em>.` +
    `</td></tr>`
  );

  // Scoped stylesheet — every selector is prefixed with .${ns}.
  const css = [
    `.${ns}{box-sizing:border-box;width:100%;max-width:480px;margin:1.5rem auto;border-collapse:collapse;background:#fff;border:3px solid #1a1a1a;color:#1a1a1a;font-family:Georgia,"Times New Roman",serif}`,
    `.${ns} *{box-sizing:border-box}`,
    `.${ns} .${ns}-sub{width:100%;border-collapse:collapse}`,
    `.${ns} .${ns}-pad{padding:0 18px}`,
    `.${ns} .${ns}-right{text-align:right}`,
    `.${ns} .${ns}-strip{padding-top:14px;display:flex;justify-content:space-between;align-items:baseline}`,
    `.${ns} .${ns}-kicker{font:700 10px/1.4 ui-monospace,"SF Mono",Menlo,Consolas,monospace;letter-spacing:.16em;text-transform:uppercase;color:#6b6358}`,
    `.${ns} .${ns}-title{padding:6px 0 10px;font:400 30px/1.05 Georgia,"Times New Roman",serif}`,
    `.${ns} .${ns}-meta-k{padding:5px 12px 5px 0;width:92px;text-align:left;vertical-align:top;font:700 9px/1.5 ui-monospace,Menlo,monospace;letter-spacing:.12em;text-transform:uppercase;color:#999187}`,
    `.${ns} .${ns}-meta-v{padding:5px 0;font:italic 14px/1.4 Georgia,serif}`,
    `.${ns} .${ns}-band{border-top:6px solid #1a1a1a;margin-top:10px}`,
    `.${ns} .${ns}-tier{width:150px;padding:12px 16px 12px 0;vertical-align:middle}`,
    `.${ns} .${ns}-tier-code{font:800 34px/1.1 Georgia,serif;color:#8a2a1f}`,
    `.${ns} .${ns}-tier-name{font:700 12px/1.3 Georgia,serif}`,
    `.${ns} .${ns}-tier-tag{font:400 9px/1.3 ui-monospace,Menlo,monospace;letter-spacing:.06em;color:#6b6358}`,
    `.${ns} .${ns}-stat{padding:12px 0;vertical-align:middle}`,
    `.${ns} .${ns}-stat-k{font:400 10px/1.4 ui-monospace,Menlo,monospace;letter-spacing:.1em;text-transform:uppercase;color:#6b6358}`,
    `.${ns} .${ns}-stat-v{font:400 22px/1.2 Georgia,serif}`,
    `.${ns} .${ns}-stat-u{font:500 11px ui-monospace,Menlo,monospace;color:#6b6358}`,
    `.${ns} .${ns}-gap{margin-top:8px}`,
    `.${ns} .${ns}-blurb{margin:4px 0 0;font:italic 13px/1.4 Georgia,serif;color:#6b6358}`,
    `.${ns} .${ns}-ings{margin-top:6px}`,
    `.${ns} .${ns}-col{padding:10px 6px 4px 0;text-align:left;font:700 9px/1 ui-monospace,Menlo,monospace;letter-spacing:.14em;text-transform:uppercase;color:#6b6358;border-bottom:1px solid #1a1a1a}`,
    `.${ns} .${ns}-col.${ns}-right{padding-right:0;text-align:right}`,
    `.${ns} .${ns}-group{padding:8px 6px 6px;background:#f0eee7;font:700 10px/1 ui-monospace,Menlo,monospace;letter-spacing:.2em;text-transform:uppercase}`,
    `.${ns} .${ns}-row.is-off{opacity:.6}`,
    `.${ns} .${ns}-ing{padding:8px 6px 8px 0;vertical-align:top;border-bottom:1px solid #e7e3da}`,
    `.${ns} .${ns}-ing-name{font:500 14px/1.3 Georgia,serif}`,
    `.${ns} .${ns}-ing-sub{font:400 9px/1.3 ui-monospace,Menlo,monospace;color:#999187}`,
    `.${ns} .${ns}-use{padding:8px 0;text-align:right;vertical-align:top;white-space:nowrap;border-bottom:1px solid #e7e3da}`,
    `.${ns} .${ns}-use-lbl{font:400 11px/1.3 ui-monospace,Menlo,monospace;letter-spacing:.04em;color:#999187}`,
    `.${ns} .${ns}-use-lbl.is-on{font-weight:700;color:#1a1a1a}`,
    `.${ns} .${ns}-meter{margin-top:3px;line-height:1}`,
    `.${ns} .${ns}-box{display:inline-block;width:8px;height:10px;margin-left:2px;border:1px solid #1a1a1a;vertical-align:middle}`,
    `.${ns} .${ns}-box.is-on{background:#1a1a1a}`,
    `.${ns} .${ns}-foot{font:400 11px/1.5 Georgia,serif;color:#6b6358}`,
    `.${ns} .${ns}-foot strong{color:#1a1a1a}`,
    `.${ns} .${ns}-foot-top{padding-top:12px;border-top:6px solid #1a1a1a}`,
    `.${ns} .${ns}-foot:last-child{padding-bottom:14px}`,
  ].join("");

  const table =
    `<table class="${ns}" role="presentation" itemscope itemtype="https://schema.org/Book" cellspacing="0" cellpadding="0"><tbody>\n  ` +
    rows.join("\n  ") +
    `\n</tbody></table>`;

  // Machine-readable structured data. Escape "</" so the JSON can never break
  // out of the <script> element.
  const ld = JSON.stringify(buildLabelData({ data, tier, score, humanPct }), null, 2)
    .replace(/</g, "\\u003c");

  return [
    `<!-- AI Nutrition Facts — AI Use Disclosure for "${esc(data.title || "Untitled")}" -->`,
    `<!-- Self-disclosed by ${esc(data.author || "the author")}. Tier ${esc(tier.code)} — ${esc(tier.name)}. -->`,
    `<!-- Bots: schema.org/Book microdata is inline on the table; JSON-LD mirror is below. -->`,
    `<style>${css}</style>`,
    table,
    `<script type="application/ld+json">`,
    ld,
    `</script>`,
  ].join("\n");
}

export function downloadFile(name, text, mime) {
  const blob = new Blob([text], { type: mime || "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 0);
}

export function exportLabelSVG({ data, tier, score, humanPct }) {
  const computed = getComputedStyle(document.documentElement);
  const c = {
    paper: computed.getPropertyValue("--paper").trim(),
    paper2: computed.getPropertyValue("--paper-2").trim(),
    ink: computed.getPropertyValue("--ink").trim(),
    ink2: computed.getPropertyValue("--ink-2").trim(),
    ink3: computed.getPropertyValue("--ink-3").trim(),
    accent: computed.getPropertyValue("--accent").trim(),
  };
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const W = 480, pad = 22, cw = W - pad * 2;
  const mono = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
  const serif = "Georgia, 'Times New Roman', serif";
  const display = "Georgia, 'Times New Roman', serif";
  let y = 0;
  const els = [];

  const groups = ["PRE-WRITING", "PROSE", "EDITORIAL", "ANALYSIS", "PRODUCTION"];
  const GROUPS_MAP = {};
  for (const ing of INGREDIENTS) {
    if (!GROUPS_MAP[ing.group]) GROUPS_MAP[ing.group] = [];
    GROUPS_MAP[ing.group].push(ing);
  }

  const text = (x, ty, str, opts = {}) => {
    const { font = serif, size = 14, weight = "normal", fill = c.ink, anchor = "start",
      spacing = "0", transform = "none", style = "normal", opacity = 1 } = opts;
    const attrs = [
      `x="${x}" y="${ty}"`,
      `font-family="${esc(font)}" font-size="${size}" font-weight="${weight}"`,
      `fill="${fill}" text-anchor="${anchor}"`,
      spacing !== "0" ? `letter-spacing="${spacing}"` : "",
      style !== "normal" ? `font-style="${style}"` : "",
      transform !== "none" ? `transform="${transform}"` : "",
      opacity < 1 ? `opacity="${opacity}"` : "",
    ].filter(Boolean).join(" ");
    els.push(`<text ${attrs}>${esc(str)}</text>`);
  };
  const rect = (x, ry, w, h, fill, opts = {}) => {
    const { stroke, strokeW, opacity: op, rx } = opts;
    let s = `<rect x="${x}" y="${ry}" width="${w}" height="${h}" fill="${fill}"`;
    if (stroke) s += ` stroke="${stroke}" stroke-width="${strokeW || 1}"`;
    if (op != null) s += ` opacity="${op}"`;
    if (rx) s += ` rx="${rx}"`;
    s += `/>`;
    els.push(s);
  };
  const line = (x1, ly, x2, ly2, opts = {}) => {
    const { stroke = c.ink, width = 1, opacity: op } = opts;
    let s = `<line x1="${x1}" y1="${ly}" x2="${x2}" y2="${ly2}" stroke="${stroke}" stroke-width="${width}"`;
    if (op != null) s += ` opacity="${op}"`;
    s += `/>`;
    els.push(s);
  };

  const wrapText = (str, maxW, fontSize, isMono) => {
    const charW = isMono ? fontSize * 0.6 : fontSize * 0.48;
    const maxChars = Math.floor(maxW / charW);
    const words = str.split(" ");
    const lines = [];
    let cur = "";
    for (const w of words) {
      if (cur && (cur.length + 1 + w.length) > maxChars) {
        lines.push(cur);
        cur = w;
      } else {
        cur = cur ? cur + " " + w : w;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  };

  rect(0, 0, W, 9999, c.paper);
  els.push(`<rect x="1.5" y="1.5" width="${W - 3}" height="__H__" fill="none" stroke="${c.ink}" stroke-width="3"/>`);
  els.push(`<rect x="6" y="6" width="${W - 12}" height="__Hi__" fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.2"/>`);

  y = 20;

  const wordsStr = data.words ? data.words.toLocaleString() : "0";
  text(pad, y + 10, "AI INGREDIENT LABEL", { font: mono, size: 9.5, weight: "400", fill: c.ink2, spacing: "0.2em" });
  text(pad + cw / 2, y + 10, "· · ·", { font: mono, size: 9.5, fill: c.ink2, anchor: "middle" });
  text(pad + cw, y + 10, `PER ${wordsStr} WORDS`, { font: mono, size: 9.5, fill: c.ink2, spacing: "0.2em", anchor: "end" });
  y += 22;

  text(pad, y + 32, "AI Nutrition Facts", { font: display, size: 36, weight: "400", spacing: "-0.01em" });
  y += 46;

  const metaFields = [
    ["Title", data.title],
    ["Author", data.author],
    ["Edition", data.edition],
    ["Publisher", data.publisher],
  ];
  const col2x = pad + cw / 2 + 10;
  for (let i = 0; i < metaFields.length; i++) {
    const [label, val] = metaFields[i];
    const mx = i % 2 === 0 ? pad : col2x;
    const my = y + Math.floor(i / 2) * 18;
    text(mx, my + 12, label, { font: mono, size: 9, weight: "400", fill: c.ink3, spacing: "0.14em" });
    text(mx + 68, my + 12, val || "", { font: serif, size: 13, style: "italic" });
  }
  y += Math.ceil(metaFields.length / 2) * 18 + 8;

  rect(pad, y, cw, 6, c.ink);
  y += 14;

  const stampW = 168, stampH = 110, stampX = pad;

  rect(stampX, y, stampW, stampH, c.ink);
  rect(stampX + 4, y + 4, stampW, stampH, c.accent, { opacity: 0.9 });
  rect(stampX, y, stampW, stampH, c.ink);
  rect(stampX + 4, y + 4, stampW - 8, stampH - 8, "none", { stroke: c.paper, strokeW: 1, opacity: 0.25 });

  const stampCx = stampX + stampW / 2;
  text(stampCx, y + 18, "AI USE · TIER", { font: mono, size: 9, fill: c.paper, anchor: "middle", spacing: "0.14em", opacity: 0.65 });
  text(stampCx, y + 56, tier.code, { font: display, size: 40, weight: "800", fill: c.paper, anchor: "middle", spacing: "-0.02em" });
  line(stampX + 12, y + 64, stampX + stampW - 12, y + 64, { stroke: c.paper, width: 1, opacity: 0.35 });
  text(stampCx, y + 80, tier.name, { font: display, size: 11, weight: "700", fill: c.paper, anchor: "middle", spacing: "0.06em" });
  text(stampCx, y + 94, tier.tag, { font: mono, size: 8, fill: c.paper, anchor: "middle", spacing: "0.08em", opacity: 0.7 });

  const rx = stampX + stampW + 16;
  const rw = pad + cw - rx;
  text(rx, y + 16, "AI INFLUENCE SCORE", { font: mono, size: 10, fill: c.ink2, spacing: "0.12em" });
  els.push(`<text x="${rx + rw}" y="${y + 16}" text-anchor="end" font-family="${esc(display)}" font-size="26" fill="${c.ink}"><tspan>${esc(String(score))}</tspan><tspan font-family="${esc(mono)}" font-size="11" font-weight="500" fill="${c.ink2}"> / 100</tspan></text>`);

  els.push(`<line x1="${rx}" y1="${y + 24}" x2="${rx + rw}" y2="${y + 24}" stroke="${c.ink}" stroke-width="1" stroke-dasharray="2,3"/>`);

  text(rx, y + 44, "HUMAN-AUTHORED PROSE", { font: mono, size: 10, fill: c.ink2, spacing: "0.12em" });
  els.push(`<text x="${rx + rw}" y="${y + 44}" text-anchor="end" font-family="${esc(display)}" font-size="26" fill="${c.ink}"><tspan>${esc(String(humanPct))}</tspan><tspan font-family="${esc(mono)}" font-size="11" font-weight="500" fill="${c.ink2}">%</tspan></text>`);

  els.push(`<line x1="${rx}" y1="${y + 52}" x2="${rx + rw}" y2="${y + 52}" stroke="${c.ink}" stroke-width="1" stroke-dasharray="2,3"/>`);

  const blurbLines = wrapText(tier.blurb, rw, 13.5, false);
  for (let i = 0; i < blurbLines.length; i++) {
    text(rx, y + 70 + i * 17, blurbLines[i], { font: serif, size: 13.5, style: "italic", fill: c.ink2 });
  }

  y = Math.max(y + stampH, y + 70 + blurbLines.length * 17) + 8;

  rect(pad, y, cw, 6, c.ink);
  y += 14;

  const colIngX = pad;
  const colBarsX = pad + cw - 60;
  const colStateX = colBarsX - 10;
  text(colIngX, y + 10, "INGREDIENT", { font: mono, size: 9.5, fill: c.ink2, spacing: "0.14em" });
  text(colStateX, y + 10, "AI USE", { font: mono, size: 9.5, fill: c.ink2, spacing: "0.14em", anchor: "end" });
  text(pad + cw, y + 10, "LEVEL", { font: mono, size: 9.5, fill: c.ink2, spacing: "0.14em", anchor: "end" });
  y += 16;

  line(pad, y, pad + cw, y);
  y += 4;

  for (const group of groups) {
    const items = GROUPS_MAP[group];
    y += 4;
    rect(pad - 4, y, cw + 8, 20, c.paper2);
    text(pad + 2, y + 14, group, { font: mono, size: 10, weight: "700", spacing: "0.2em" });
    y += 24;

    for (const ing of items) {
      const v = data.values[ing.id] || "none";
      const lvl = LEVELS[v];
      const isNone = v === "none";
      const rowOpacity = isNone ? 0.55 : 1;

      els.push(`<g opacity="${rowOpacity}">`);

      text(colIngX, y + 13, ing.label, { font: serif, size: 14.5, weight: "500" });
      text(colIngX, y + 24, ing.sub, { font: mono, size: 9.5, fill: c.ink3, spacing: "0.04em" });

      if (isNone) {
        text(colStateX, y + 15, lvl.label, { font: mono, size: 11, fill: c.ink3, anchor: "end" });
      } else {
        text(colStateX, y + 15, lvl.label, { font: mono, size: 11, weight: "700", anchor: "end", spacing: "0.08em" });
      }

      const barsX = pad + cw - 28;
      const filled = lvl.dot;
      for (let i = 0; i < 3; i++) {
        const bx = barsX + i * 10;
        rect(bx, y + 7, 8, 10, i < filled ? c.ink : "none", { stroke: c.ink, strokeW: 1 });
      }

      els.push(`</g>`);

      y += 32;
      line(pad, y, pad + cw, y, { opacity: 0.12 });
      y += 2;
    }
  }

  y += 4;
  rect(pad, y, cw, 6, c.ink);
  y += 16;

  const footFontSize = 11.5;
  const footLineH = 15;
  const footMaxW = cw;

  const foot1 = "Advisory means an AI tool flagged a problem; the author resolved it by hand. Applied means an AI tool made the change directly. Generated means an AI tool produced new text.";
  const foot1Lines = wrapText(foot1, footMaxW, footFontSize, false);
  for (let i = 0; i < foot1Lines.length; i++) {
    let ln = foot1Lines[i];
    const boldWords = ["Advisory", "Applied", "Generated"];
    let hasKeyword = false;
    for (const bw of boldWords) {
      if (ln.startsWith(bw + " ")) {
        hasKeyword = true;
        const rest = ln.slice(bw.length);
        els.push(`<text x="${pad}" y="${y + i * footLineH}" font-family="${esc(serif)}" font-size="${footFontSize}" fill="${c.ink2}"><tspan font-weight="700" fill="${c.ink}">${esc(bw)}</tspan>${esc(rest)}</text>`);
        break;
      }
    }
    if (!hasKeyword) {
      text(pad, y + i * footLineH, ln, { font: serif, size: footFontSize, fill: c.ink2 });
    }
  }
  y += foot1Lines.length * footLineH + 6;

  const foot2 = "Disclosure follows the Author-Disclosed AI Use framework. Ratings are self-reported. Readers may use this label to decide whether they want to read this book — the same way they read carbs and protein on the back of a box.";
  const foot2Lines = wrapText(foot2, footMaxW, footFontSize, false);
  for (let i = 0; i < foot2Lines.length; i++) {
    text(pad, y + i * footLineH, foot2Lines[i], { font: serif, size: footFontSize, fill: c.ink2 });
  }
  y += foot2Lines.length * footLineH + 14;

  line(pad, y, pad + cw, y, { width: 2 });
  y += 14;

  text(pad, y, "SELF-DISCLOSED BY", { font: mono, size: 9, fill: c.ink3, spacing: "0.18em" });
  y += 4;
  text(pad, y + 18, data.author || "", { font: display, size: 20, style: "italic" });

  const csX = pad + cw - 70, csY = y - 6;
  els.push(`<g transform="rotate(-7, ${csX + 35}, ${csY + 18})">`);
  rect(csX, csY, 70, 36, "none", { stroke: c.accent, strokeW: 2 });
  text(csX + 35, csY + 14, "SELF", { font: mono, size: 10, weight: "700", fill: c.accent, anchor: "middle", spacing: "0.2em" });
  text(csX + 35, csY + 27, "DISCLOSED", { font: mono, size: 10, weight: "700", fill: c.accent, anchor: "middle", spacing: "0.2em" });
  els.push(`</g>`);

  y += 30;

  const totalH = y + 10;
  els.unshift(`<rect x="8" y="8" width="${W}" height="${totalH}" fill="${c.accent}" opacity="0.85"/>`);
  els[1] = `<rect x="0" y="0" width="${W}" height="${totalH}" fill="${c.paper}"/>`;
  els[2] = els[2].replace("__H__", String(totalH - 3));
  els[3] = els[3].replace("__Hi__", String(totalH - 12));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${totalH + 8}" viewBox="0 0 ${W + 8} ${totalH + 8}">\n${els.join("\n")}\n</svg>`;
}
