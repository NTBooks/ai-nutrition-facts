export const INGREDIENTS = [
  { id: "brainstorm", group: "PRE-WRITING", label: "Brainstorming & ideation", sub: "premise, themes, what-ifs", allow: ["none", "advisory", "applied", "generated"], weight: 6 },
  { id: "outline", group: "PRE-WRITING", label: "Outline & structure", sub: "chapter beats, plot scaffold", allow: ["none", "advisory", "applied", "generated"], weight: 10 },
  { id: "bible", group: "PRE-WRITING", label: "Story bible / worldbuilding", sub: "characters, settings, lore", allow: ["none", "advisory", "applied", "generated"], weight: 8 },

  { id: "prose", group: "PROSE", label: "Prose generation", sub: "narrative paragraphs, scenes", allow: ["none", "generated"], weight: 60 },
  { id: "dialog", group: "PROSE", label: "Dialog generation", sub: "character speech", allow: ["none", "generated"], weight: 35 },
  { id: "rewrite", group: "PROSE", label: "Voice / passage rewrite", sub: "in author's style", allow: ["none", "applied", "generated"], weight: 30 },

  { id: "developmental", group: "EDITORIAL", label: "Developmental edit", sub: "structure, arc, pacing notes", allow: ["none", "advisory", "applied"], weight: 4 },
  { id: "line", group: "EDITORIAL", label: "Line edit", sub: "sentence-level rephrasing", allow: ["none", "advisory", "applied"], weight: 18 },
  { id: "copy", group: "EDITORIAL", label: "Copy edit", sub: "grammar, punctuation", allow: ["none", "advisory", "applied"], weight: 8 },
  { id: "spell", group: "EDITORIAL", label: "Spelling & typos", sub: "mechanical proofing", allow: ["none", "advisory", "applied"], weight: 3 },

  { id: "continuity", group: "ANALYSIS", label: "Continuity audit", sub: "characters, objects, settings", allow: ["none", "advisory", "applied"], weight: 2 },
  { id: "chronology", group: "ANALYSIS", label: "Chronology audit", sub: "timeline consistency", allow: ["none", "advisory", "applied"], weight: 2 },
  { id: "pov", group: "ANALYSIS", label: "POV discipline", sub: "viewpoint consistency", allow: ["none", "advisory", "applied"], weight: 2 },
  { id: "pacing", group: "ANALYSIS", label: "Pacing analysis", sub: "beat structure, tension arc", allow: ["none", "advisory", "applied"], weight: 2 },
  { id: "research", group: "ANALYSIS", label: "Research assistance", sub: "facts, references", allow: ["none", "advisory", "applied"], weight: 4 },

  { id: "translation", group: "PRODUCTION", label: "Translation", sub: "from another language", allow: ["none", "applied", "generated"], weight: 25 },
  { id: "cover", group: "PRODUCTION", label: "Cover art", sub: "front jacket image", allow: ["none", "applied", "generated"], weight: 0 },
  { id: "audiobook", group: "PRODUCTION", label: "Audiobook narration", sub: "synthetic voice / TTS", allow: ["none", "applied", "generated"], weight: 0 },
  { id: "synopsis", group: "PRODUCTION", label: "Synopsis", sub: "plot summary for pitch / catalog", allow: ["none", "advisory", "applied", "generated"], weight: 0 },
  { id: "blurb", group: "PRODUCTION", label: "Marketing copy", sub: "back-cover blurb, query letter", allow: ["none", "advisory", "applied", "generated"], weight: 0 },
];

export const GROUPS = ["PRE-WRITING", "PROSE", "EDITORIAL", "ANALYSIS", "PRODUCTION"];
