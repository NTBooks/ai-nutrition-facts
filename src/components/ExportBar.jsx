import { useState } from 'react';
import { buildDisclosureText, downloadFile, exportLabelSVG, buildLabelHTML } from '../utils/export';

export default function ExportBar({ data, tier, score, humanPct, showToast, editing, onToggleEdit }) {
  const [flash, setFlash] = useState(null);
  const flashBtn = (k) => { setFlash(k); setTimeout(() => setFlash(null), 600); };

  const onPrint = () => { flashBtn("print"); setTimeout(() => window.print(), 80); };

  const onCopy = async () => {
    const txt = buildDisclosureText({ data, tier, score, humanPct });
    try {
      await navigator.clipboard.writeText(txt);
      flashBtn("copy");
      showToast("Copied to clipboard");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = txt; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); showToast("Copied to clipboard"); } catch { }
      document.body.removeChild(ta);
    }
  };

  const onSVG = () => {
    const svg = exportLabelSVG({ data, tier, score, humanPct });
    if (!svg) return;
    const safe = (data.title || "ai-nutrition-label").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
    downloadFile(safe + "-label.svg", svg, "image/svg+xml");
    flashBtn("svg");
    showToast("Downloaded .svg");
  };

  const onHTML = async () => {
    const html = buildLabelHTML({ data, tier, score, humanPct });
    if (!html) return;
    flashBtn("html");
    try {
      await navigator.clipboard.writeText(html);
      showToast("HTML snippet copied");
    } catch {
      const safe = (data.title || "ai-nutrition-label").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
      downloadFile(safe + "-label.html", html, "text/html");
      showToast("Downloaded .html");
    }
  };

  return (
    <div className="export-bar" data-print="hide">
      <span className="lbl">Export</span>
      <button className={"export-btn" + (flash === "print" ? " flash" : "")} onClick={onPrint} title="Print or Save as PDF">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 5V2h8v3M4 12H2V6h12v6h-2M4 9h8v5H4z" /></svg>
        PDF
      </button>
      <button className={"export-btn" + (flash === "svg" ? " flash" : "")} onClick={onSVG} title="Download label as SVG">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="1" y="1" width="14" height="14" rx="1.5" /><path d="M4 11c1-2 2-4 4-4s2 3 4 1" /></svg>
        SVG
      </button>
      <button className={"export-btn" + (flash === "html" ? " flash" : "")} onClick={onHTML} title="Copy embeddable HTML snippet">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 5L2.5 8 6 11M10 5l3.5 3-3.5 3" /></svg>
        HTML
      </button>
      <button className={"export-btn" + (flash === "copy" ? " flash" : "")} onClick={onCopy} title="Copy disclosure text">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="5" y="5" width="9" height="9" /><path d="M2 11V2h9v3" /></svg>
        Copy text
      </button>
      <button className={"export-btn export-btn-edit" + (editing ? " is-editing" : "")} onClick={onToggleEdit} title={editing ? "Done editing" : "Edit label in place"}>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M11.5 1.5l3 3L5 14H2v-3z" />{!editing && <path d="M9.5 3.5l3 3" />}</svg>
        {editing ? "Done" : "Edit"}
      </button>
    </div>
  );
}
