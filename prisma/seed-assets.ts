import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export type ScreenKind =
  | "home"
  | "editor"
  | "library"
  | "settings"
  | "player"
  | "game"
  | "levels"
  | "chats"
  | "calls"
  | "notes"
  | "board"
  | "stats"
  | "shows";

export type AssetSpec = {
  slug: string;
  name: string;
  palette: [string, string];
  screens: [ScreenKind, ScreenKind, ScreenKind];
};

export type GeneratedAssets = { iconUrl: string; screenshots: string[] };

type Random = () => number;

const WIDTH = 360;
const HEIGHT = 780;
const CONTENT_TOP = 124;
const NAV_TOP = 706;

const SCREEN_TITLES: Record<ScreenKind, string> = {
  home: "Home",
  editor: "Editor",
  library: "Library",
  settings: "Settings",
  player: "Now playing",
  game: "Playing",
  levels: "Levels",
  chats: "Chats",
  calls: "Call log",
  notes: "Notes",
  board: "My tasks",
  stats: "Signal map",
  shows: "Shows",
};

const PROJECT_ROOT = fileURLToPath(new URL("../", import.meta.url));
const ICON_DIR = path.join(PROJECT_ROOT, "public", "icons");
const SCREENSHOT_DIR = path.join(PROJECT_ROOT, "public", "screenshots");

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// deterministic artwork across seed runs
function mulberry32(seed: number): Random {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const range = (r: Random, min: number, max: number) => min + Math.round(r() * (max - min));

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function initials(name: string): string {
  const words = name
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/\s+/)
    .map((word) => word[0] ?? "")
    .join("");
  return words.slice(0, 2).toUpperCase();
}

function iconSvg(spec: AssetSpec): string {
  const letters = initials(spec.name);
  const fontSize = letters.length > 1 ? 58 : 74;
  const [start, end] = spec.palette;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192" width="192" height="192" role="img" aria-label="${escapeXml(spec.name)} icon">
  <defs>
    <linearGradient id="g" x1="0.2" y1="0" x2="0.8" y2="1">
      <stop offset="0" stop-color="${start}"/>
      <stop offset="1" stop-color="${end}"/>
    </linearGradient>
    <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.28"/>
      <stop offset="0.5" stop-color="#ffffff" stop-opacity="0.06"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="well" cx="0.5" cy="0.42" r="0.72">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.16"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0.18"/>
    </radialGradient>
  </defs>
  <rect width="192" height="192" rx="52" fill="url(#g)"/>
  <rect x="8" y="8" width="176" height="176" rx="46" fill="none" stroke="#ffffff" stroke-opacity="0.25" stroke-width="2"/>
  <rect width="192" height="192" rx="52" fill="url(#well)"/>
  <rect width="192" height="96" rx="52" fill="url(#sheen)"/>
  <circle cx="164" cy="30" r="7" fill="#ffffff" opacity="0.4"/>
  <circle cx="26" cy="162" r="5" fill="#ffffff" opacity="0.28"/>
  <text x="96" y="98" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="${fontSize}" fill="#ffffff" fill-opacity="0.96">${escapeXml(letters)}</text>
</svg>
`;
}

function bar(x: number, y: number, width: number, height: number, fill: string, radius = height / 2): string {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${fill}"/>`;
}

function label(x: number, y: number, text: string, options: { size?: number; fill?: string; weight?: number; anchor?: "start" | "middle" | "end" } = {}): string {
  const { size = 12, fill = "#94a3b8", weight = 400, anchor = "start" } = options;
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Arial, Helvetica, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}">${escapeXml(text)}</text>`;
}

function listRow(y: number, r: Random, tileFill: string, trailing: "" | "toggle" | "chevron" | "badge" | "play" = ""): string {
  const wide = trailing === "";
  const first = range(r, wide ? 150 : 120, wide ? 240 : 170);
  const second = range(r, 90, wide ? 190 : 150);
  const knobX = r() > 0.35 ? 312 : 288;
  const extras = {
    "": "",
    toggle: `<rect x="280" y="${y + 19}" width="44" height="18" rx="9" fill="#10b981"/><circle cx="${knobX}" cy="${y + 28}" r="7" fill="#ffffff"/>`,
    chevron: `<path d="M322 ${y + 20} l8 8 -8 8" stroke="#64748b" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    badge: `<rect x="296" y="${y + 21}" width="36" height="14" rx="7" fill="${tileFill}"/>`,
    play: `<circle cx="314" cy="${y + 28}" r="14" fill="${tileFill}"/><path d="M310 ${y + 21} l10 7 -10 7 z" fill="#0b1220"/>`,
  }[trailing];
  return [
    `<rect x="20" y="${y}" width="320" height="56" rx="14" fill="#111a2e" stroke="#1f2b44"/>`,
    `<rect x="32" y="${y + 10}" width="36" height="36" rx="10" fill="${tileFill}"/>`,
    bar(80, y + 14, first, 9, "#e2e8f0"),
    bar(80, y + 31, second, 8, "#475569"),
    extras,
  ].join("");
}

function gridTiles(r: Random, palette: [string, string], count: number): string {
  const cells: string[] = [];
  const perRow = 2;
  const cellW = 152;
  const cellH = 126;
  for (let index = 0; index < count; index += 1) {
    const x = 20 + (index % perRow) * (cellW + 16);
    const y = CONTENT_TOP + 40 + Math.floor(index / perRow) * (cellH + 14);
    if (y + cellH > NAV_TOP - 8) break;
    const shade = index % 2 === 0 ? palette[0] : palette[1];
    cells.push(
      `<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" rx="16" fill="${shade}" opacity="0.85"/>` +
        `<rect x="${x + 12}" y="${y + 74}" width="${range(r, 70, 112)}" height="9" rx="4.5" fill="#ffffff" opacity="0.9"/>` +
        `<rect x="${x + 12}" y="${y + 90}" width="${range(r, 40, 84)}" height="7" rx="3.5" fill="#ffffff" opacity="0.5"/>` +
        (r() > 0.6 ? `<circle cx="${x + cellW - 22}" cy="${y + 24}" r="10" fill="#ffffff" opacity="0.35"/>` : ""),
    );
  }
  return cells.join("");
}

function barChart(r: Random, palette: [string, string]): string {
  const baseY = 560;
  const bars: string[] = [
    `<rect x="20" y="${CONTENT_TOP + 34}" width="320" height="440" rx="18" fill="#111a2e" stroke="#1f2b44"/>`,
    `<line x1="28" y1="${baseY}" x2="332" y2="${baseY}" stroke="#334155" stroke-width="1"/>`,
  ];
  for (let index = 0; index < 7; index += 1) {
    const height = range(r, 60, 260);
    const x = 34 + index * 44;
    bars.push(bar(x, baseY - height, 22, height, index % 2 === 0 ? palette[0] : palette[1], 6));
    bars.push(label(x + 11, baseY + 22, `CH ${index + 1}`, { anchor: "middle", size: 11 }));
  }
  return bars.join("");
}

function statCards(r: Random, palette: [string, string]): string {
  const values = ["-42 dBm", "72%", "18 ms"];
  return values
    .map((value, index) => {
      const x = 20 + index * 109;
      return (
        `<rect x="${x}" y="${CONTENT_TOP + 34}" width="101" height="70" rx="14" fill="#111a2e" stroke="#1f2b44"/>` +
        label(x + 50, CONTENT_TOP + 66, value, { anchor: "middle", size: 15, fill: index === 0 ? palette[0] : "#f8fafc", weight: 700 }) +
        bar(x + 28, CONTENT_TOP + 78, range(r, 36, 50), 7, "#475569")
      );
    })
    .join("");
}

type ScreenContext = { r: Random; palette: [string, string] };

const SCREENS: Record<ScreenKind, (ctx: ScreenContext) => string> = {
  home: ({ r, palette }) =>
    [
      `<rect x="20" y="${CONTENT_TOP + 34}" width="320" height="150" rx="18" fill="url(#tile)"/>`,
      label(40, CONTENT_TOP + 84, "Quick actions", { size: 17, fill: "#ffffff", weight: 700 }),
      bar(40, CONTENT_TOP + 102, 190, 9, "#ffffff"),
      bar(40, CONTENT_TOP + 118, 130, 8, "#ffffff"),
      ...[0, 1, 2, 3].map((index) => listRow(CONTENT_TOP + 200 + index * 68, r, palette[index % 2], "chevron")),
    ].join(""),

  library: ({ r, palette }) => [
    label(20, CONTENT_TOP + 46, "Recent", { size: 14, fill: "#f8fafc", weight: 700 }),
    gridTiles(r, palette, 4),
  ].join(""),

  editor: ({ r, palette }) =>
    [
      `<rect x="20" y="${CONTENT_TOP + 34}" width="320" height="330" rx="18" fill="#1e293b"/>`,
      `<rect x="44" y="${CONTENT_TOP + 70}" width="272" height="180" rx="10" fill="#0b1220"/>`,
      `<circle cx="${range(r, 110, 250)}" cy="${CONTENT_TOP + range(r, 110, 200)}" r="34" fill="${palette[0]}" opacity="0.8"/>`,
      `<rect x="${range(r, 90, 220)}" y="${CONTENT_TOP + range(r, 120, 190)}" width="70" height="44" rx="8" fill="${palette[1]}" opacity="0.7"/>`,
      ...[0, 1, 2, 3, 4].map((index) => {
        const x = 52 + index * 60;
        const names = ["Cut", "Trim", "Text", "Music", "Fx"];
        return `<circle cx="${x + 10}" cy="${CONTENT_TOP + 412}" r="18" fill="${index === 1 ? palette[0] : "#334155"}"/>` +
          `<path d="M${x + 3} ${CONTENT_TOP + 405} l12 7 -12 7 z" fill="#ffffff"/>` +
          label(x + 10, CONTENT_TOP + 444, names[index], { anchor: "middle", size: 10 });
      }),
      bar(40, CONTENT_TOP + 470, range(r, 120, 220), 30, palette[0], 6),
      bar(40 + range(r, 140, 220), CONTENT_TOP + 470, range(r, 40, 100), 30, palette[1], 6),
    ].join(""),

  settings: ({ r, palette }) =>
    label(20, CONTENT_TOP + 46, "Preferences", { size: 14, fill: "#f8fafc", weight: 700 }) +
    ["General", "Downloads", "Notifications", "Privacy", "About"].map((name, index) => listRow(CONTENT_TOP + 62 + index * 68, r, palette[index % 2], index === 2 ? "toggle" : "chevron")).join(""),

  player: ({ r, palette }) =>
    [
      `<rect x="70" y="${CONTENT_TOP + 44}" width="220" height="220" rx="24" fill="url(#tile)"/>`,
      label(180, CONTENT_TOP + 160, "Track 01", { anchor: "middle", size: 22, fill: "#ffffff", weight: 700 }),
      bar(90, CONTENT_TOP + 292, 180, 9, "#334155"),
      bar(90, CONTENT_TOP + 292, range(r, 60, 170), 9, palette[0]),
      label(90, CONTENT_TOP + 318, "1:24", { size: 10 }),
      label(270, CONTENT_TOP + 318, "3:48", { size: 10, anchor: "end" }),
      ...[-1, 0, 1].map((offset) => {
        const cx = 180 + offset * 76;
        return `<circle cx="${cx}" cy="${CONTENT_TOP + 376}" r="${offset === 0 ? 30 : 22}" fill="${offset === 0 ? palette[0] : "#334155"}"/>` +
          `<path d="M${cx - 7} ${CONTENT_TOP + 368} l14 8 -14 8 z" fill="#ffffff"/>`;
      }),
      label(180, CONTENT_TOP + 444, "Equalizer: Bass boost", { anchor: "middle", size: 12 }),
      ...[0, 1].map((index) => listRow(CONTENT_TOP + 464 + index * 68, r, palette[index % 2], "play")),
    ].join(""),

  game: ({ palette }) =>
    [
      `<rect x="20" y="${CONTENT_TOP + 34}" width="320" height="420" rx="18" fill="#0f172a"/>`,
      label(330, CONTENT_TOP + 62, "SCORE 12,480", { anchor: "end", size: 13, fill: "#f8fafc", weight: 700 }),
      `<rect x="20" y="${CONTENT_TOP + 394}" width="320" height="60" rx="0" fill="#1e293b"/>`,
      `<rect x="20" y="${CONTENT_TOP + 390}" width="320" height="6" fill="${palette[1]}"/>`,
      `<circle cx="96" cy="${CONTENT_TOP + 366}" r="20" fill="${palette[0]}"/>`,
      ...[190, 236, 282].map((x, index) => `<rect x="${x}" y="${CONTENT_TOP + 352 - index * 26}" width="30" height="30" rx="6" fill="${index % 2 === 0 ? palette[1] : "#facc15"}"/>`),
      `<circle cx="150" cy="${CONTENT_TOP + 140}" r="12" fill="#facc15"/>`,
      `<circle cx="250" cy="${CONTENT_TOP + 110}" r="12" fill="#facc15"/>`,
      label(180, CONTENT_TOP + 500, "Tap to jump · swipe to dash", { anchor: "middle", size: 12 }),
    ].join(""),

  levels: ({ palette }) =>
    [1, 2, 3, 4, 5, 6]
      .map((level, index) => {
        const x = 34 + (index % 3) * 100;
        const y = CONTENT_TOP + 60 + Math.floor(index / 3) * 116;
        const locked = level > 4;
        return `<rect x="${x}" y="${y}" width="84" height="96" rx="16" fill="${locked ? "#1e293b" : palette[index % 2]}"/>` +
          label(x + 42, y + 58, String(level), { anchor: "middle", size: 24, fill: "#ffffff", weight: 700 });
      })
      .join("") +
    label(180, CONTENT_TOP + 326, "3 stars to unlock the next pack", { anchor: "middle", size: 12 }),

  chats: ({ r, palette }) =>
    [0, 1, 2, 3, 4].map((index) => listRow(CONTENT_TOP + 50 + index * 68, r, palette[index % 2], index % 3 === 0 ? "badge" : "")).join(""),

  calls: ({ r, palette }) =>
    [
      label(20, CONTENT_TOP + 46, "Today", { size: 14, fill: "#f8fafc", weight: 700 }),
      ...[0, 1, 2].map((index) => listRow(CONTENT_TOP + 62 + index * 68, r, palette[0], "play")),
      label(20, CONTENT_TOP + 292, "Yesterday", { size: 14, fill: "#f8fafc", weight: 700 }),
      ...[0, 1, 2].map((index) => listRow(CONTENT_TOP + 308 + index * 68, r, palette[1], "chevron")),
    ].join(""),

  notes: ({ r, palette }) =>
    [0, 1]
      .map((index) => {
        const y = CONTENT_TOP + 46 + index * 170;
        return `<rect x="20" y="${y}" width="320" height="150" rx="18" fill="#111a2e" stroke="#1f2b44"/>` +
          bar(40, y + 22, range(r, 130, 220), 11, palette[index % 2]) +
          [0, 1, 2].map((line) => bar(40, y + 52 + line * 20, range(r, 150, 250), 8, "#94a3b8")).join("");
      })
      .join("") +
    `<circle cx="304" cy="${NAV_TOP - 44}" r="28" fill="url(#tile)"/><path d="M304 ${NAV_TOP - 56} v24 M292 ${NAV_TOP - 44} h24" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>`,

  board: ({ r, palette }) =>
    [
      label(20, CONTENT_TOP + 46, "To do", { size: 14, fill: "#f8fafc", weight: 700 }),
      label(20, CONTENT_TOP + 68, `${range(r, 3, 9)} tasks`, { size: 11 }),
      ...[0, 1, 2].map((index) => listRow(CONTENT_TOP + 84 + index * 68, r, palette[index % 2], "")),
      label(20, CONTENT_TOP + 316, "Done", { size: 14, fill: "#f8fafc", weight: 700 }),
      ...[0, 1].map((index) => listRow(CONTENT_TOP + 332 + index * 68, r, "#10b981", "")),
    ].join(""),

  stats: ({ r, palette }) => statCards(r, palette) + barChart(r, palette),

  shows: ({ r, palette }) =>
    [
      `<rect x="20" y="${CONTENT_TOP + 34}" width="320" height="190" rx="18" fill="url(#tile)"/>`,
      label(40, CONTENT_TOP + 190, "Continue watching", { size: 14, fill: "#ffffff", weight: 700 }),
      bar(40, CONTENT_TOP + 206, 150, 8, "#ffffff"),
      ...[0, 1].map((index) => {
        const y = CONTENT_TOP + 240 + index * 94;
        return `<rect x="20" y="${y}" width="120" height="82" rx="12" fill="${palette[index % 2]}"/>` +
          bar(152, y + 20, range(r, 100, 180), 9, "#e2e8f0") +
          bar(152, y + 38, range(r, 70, 140), 8, "#475569");
      }),
    ].join(""),
};

function screenSvg(spec: AssetSpec, screen: ScreenKind, index: number): string {
  const r = mulberry32(hashString(`${spec.slug}:${screen}`));
  const [start, end] = spec.palette;
  const title = SCREEN_TITLES[screen];
  const navItems = ["Home", "Library", "Create", "Settings"];
  const nav = navItems
    .map((item, itemIndex) => {
      const cx = 46 + itemIndex * 89;
      const active = itemIndex === index % navItems.length;
      return `<rect x="${cx - 9}" y="${NAV_TOP + 14}" width="18" height="18" rx="5" fill="${active ? start : "#475569"}"/>` +
        label(cx, NAV_TOP + 50, item, { anchor: "middle", size: 10, fill: active ? "#f8fafc" : "#94a3b8", weight: active ? 600 : 400 });
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" role="img" aria-label="${escapeXml(spec.name)} - ${escapeXml(title)} screen">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0b1220"/>
      <stop offset="1" stop-color="#15223b"/>
    </linearGradient>
    <linearGradient id="tile" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${start}"/>
      <stop offset="1" stop-color="${end}"/>
    </linearGradient>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bg)"/>
  <rect x="308" y="22" width="12" height="8" rx="2" fill="#cbd5e1"/>
  <rect x="324" y="19" width="12" height="11" rx="2" fill="#cbd5e1"/>
  <rect x="20" y="56" width="44" height="44" rx="12" fill="url(#tile)"/>
  <text x="42" y="79" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="18" fill="#ffffff">${escapeXml(initials(spec.name))}</text>
  <text x="76" y="74" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="700" fill="#f8fafc">${escapeXml(spec.name)}</text>
  <text x="76" y="93" font-family="Arial, Helvetica, sans-serif" font-size="12" fill="#94a3b8">${escapeXml(title)}</text>
  <text x="24" y="34" font-family="Arial, Helvetica, sans-serif" font-size="13" fill="#e2e8f0">9:41</text>
  ${SCREENS[screen]({ r, palette: spec.palette })}
  <rect x="0" y="${NAV_TOP}" width="${WIDTH}" height="${HEIGHT - NAV_TOP}" fill="#0f172a"/>
  <line x1="0" y1="${NAV_TOP}" x2="${WIDTH}" y2="${NAV_TOP}" stroke="#1e293b"/>
  ${nav}
</svg>
`;
}

export function writeAppAssets(spec: AssetSpec): GeneratedAssets {
  mkdirSync(ICON_DIR, { recursive: true });
  mkdirSync(SCREENSHOT_DIR, { recursive: true });

  writeFileSync(path.join(ICON_DIR, `${spec.slug}.svg`), iconSvg(spec), "utf8");

  const screenshots = spec.screens.map((screen, index) => {
    const fileName = `${spec.slug}-${index + 1}.svg`;
    writeFileSync(path.join(SCREENSHOT_DIR, fileName), screenSvg(spec, screen, index), "utf8");
    return `/screenshots/${fileName}`;
  });

  return { iconUrl: `/icons/${spec.slug}.svg`, screenshots };
}
