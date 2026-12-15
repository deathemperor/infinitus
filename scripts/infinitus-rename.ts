#!/usr/bin/env node
// oxlint-disable effecttsgo/node-builtin-import -- A plain CLI rewriting the tree; no Effect runtime here.
import * as NodeChildProcess from "node:child_process";
import * as NodeFS from "node:fs";
import * as NodePath from "node:path";
import * as NodeProcess from "node:process";

/**
 * The identifier codemod (#1368 slice C): renames every T3 name the fork owns
 * outright, idempotently. On each upstream sync, run it on a branch from
 * `upstream/main`, then merge that into `main`; never "take upstream's file and
 * re-run". `docs/internals/infinitus-rename.md`; `--dry-run` lists, `--check` exits 1.
 */

export interface Rename {
  /** What the entry renames, for the report. */
  readonly what: string;
  readonly pattern: RegExp;
  readonly replacement: string;
  /** Repository-relative path prefix the entry is confined to; everywhere when absent. */
  readonly within?: string;
  /** Prose: a match opening or inside quotes or backticks, or after "real"/"upstream's", is a literal and stays. */
  readonly prose?: true;
  /**
   * Translatable copy: only the English text of a `msg()` or `gt()` call or tagged template, or a `<T>` element in
   * the roots the gt CLI scans, and the strings of their catalogs. The catalogs are keyed by a
   * hash of that text, so `scripts/infinitus-rename-catalogs.ts` re-keys them afterwards.
   */
  readonly copy?: true;
}

/**
 * Ordered: an earlier entry's output must never match a later entry's
 * pattern, and no entry's output may match its own — the test checks both,
 * which is what makes a second run a no-op.
 */
export const RENAMES: ReadonlyArray<Rename> = [
  {
    what: "workspace package scope (@t3tools/* → @infinitus/*: names, imports, filters, lockfile)",
    pattern: /@t3tools\//g,
    replacement: "@infinitus/",
  },
  {
    what: "CSS custom properties --t3-* (theme palette, the desktop's preview annotations)",
    pattern: /--t3-(?=[a-z])/g,
    replacement: "--infinitus-",
  },
  {
    what: "Tailwind font utilities font-t3-*",
    pattern: /\bfont-t3-(?=[a-z])/g,
    replacement: "font-infinitus-",
  },
  {
    what: "the wordmark component (T3Wordmark)",
    // Not T3Mark: that is T3's own artwork, which the upstream mobile
    // variants keep (`withWidgetLogoAsset.cjs`, #1188).
    pattern: /\bT3Wordmark\b/g,
    replacement: "InfinitusWordmark",
  },
  {
    what: "the Connect surfaces (T3Connect*, useT3ConnectAuthPrompt, Configured…T3Connect*)",
    // No leading \b: the name sits inside compounds (ConfiguredT3ConnectSidebarAvatar).
    pattern: /(use)?T3Connect(?=[A-Z])/g,
    replacement: "$1InfinitusConnect",
  },
  {
    what: "the relay's Effect service tags (t3code-relay/<dir>/<Name> → infinitus-relay/…, slice B)",
    // The language service's deterministicKeys rule derives them from the
    // relay's package name, which slice B renamed; upstream's new services
    // otherwise arrive with the old prefix every sync.
    pattern: /(["'`])t3code-relay\//g,
    replacement: "$1infinitus-relay/",
    within: "infra/relay/src/",
  },
  {
    what: "Expo autolinking's gradle project names, derived from the package scope (':t3tools-* → ':infinitus-*)",
    pattern: /':t3tools-/g,
    replacement: "':infinitus-",
  },
  {
    what: "the product name's article in the docs (a T3 Code theme → an Infinitus theme)",
    // Upstream hard-wraps its prose, so the name can straddle a line
    // ("T3\nCode installs"): the break survives, the orphaned "Code " goes.
    // A wrap straight before punctuation ("T3\nCode.") is not handled and
    // leaves a "Code" `--check` cannot see; read the sync's docs diff.
    pattern: /\b([Aa])(\s+)T3(?:[ \t]+Code\b|(\n)Code[ \t])/g,
    replacement: "$1n$2Infinitus$3",
    within: "docs/",
    prose: true,
  },
  {
    what: "the product name in the docs (T3 Code)",
    // Prose, so confined to docs: upstream owns most of those pages and
    // every sync brings its wording back. The literals stay (`prose`): the
    // installed app's `T3 Code (Alpha)`, "Built on T3 Code", "the real T3
    // Code", "upstream's T3 Code" — sentences about the other product.
    pattern: /\bT3(?:[ \t]+Code\b|(\n)Code[ \t])/g,
    replacement: "Infinitus$1",
    within: "docs/",
    prose: true,
  },
  {
    what: "a bare T3's article in the user guides (a T3 theme → an Infinitus theme)",
    pattern: /\b([Aa])(\s+)T3(?! Tools\b| Chat\b)(?![_A-Za-z0-9])/g,
    replacement: "$1n$2Infinitus",
    within: "docs/user/",
    prose: true,
  },
  {
    what: "a bare T3 as the product noun in the user guides",
    // Only the user guides: in docs/internals a bare T3 is as often
    // upstream's (its glyph, mark, Clerk instance) as the product, and the
    // publisher, T3 Tools, Inc., stays everywhere. `= T3` and `T3.workflow`
    // in a workflow example are the file API's global, not the product.
    pattern: /(?<!=\s*)\bT3(?! Tools\b| Chat\b)(?![_A-Za-z0-9])(?!\.[A-Za-z_])/g,
    replacement: "Infinitus",
    within: "docs/user/",
    prose: true,
  },
  {
    what: "the product name's article in translatable copy (a T3 Code server → an Infinitus server)",
    pattern: /\b([Aa])(\s+)T3\s+Code\b/g,
    replacement: "$1n$2Infinitus",
    copy: true,
  },
  {
    what: "the product name in translatable copy (T3 Code)",
    pattern: /\bT3\s+Code\b/g,
    replacement: "Infinitus",
    copy: true,
  },
  {
    what: "Connect's article in translatable copy (a T3 Connect link → an Infinitus Connect link)",
    pattern: /\b([Aa])(\s+)T3\s+Connect\b/g,
    replacement: "$1n$2Infinitus Connect",
    copy: true,
  },
  {
    what: "Connect's name in translatable copy (T3 Connect)",
    pattern: /\bT3\s+Connect\b/g,
    replacement: "Infinitus Connect",
    copy: true,
  },
  {
    what: "a bare T3's article in translatable copy (a T3 thread → an Infinitus thread)",
    pattern: /\b([Aa])(\s+)T3(?!\s+(?:Chat|Tools)\b)(?!\w)/g,
    replacement: "$1n$2Infinitus",
    copy: true,
  },
  {
    what: "a bare T3 as the product noun in translatable copy (T3 home, T3's)",
    pattern: /\bT3(?!\s+(?:Chat|Tools)\b)(?!\w)/g,
    replacement: "Infinitus",
    copy: true,
  },
];

/**
 * Files whose names carry an identifier the table renames; the identifier
 * rule above rewrites the imports, this moves the file. Paths are
 * repository-relative; the test checks each destination exists on `main`
 * (an entry outlives its file otherwise).
 */
export const FILE_RENAMES: ReadonlyArray<readonly [from: string, to: string]> = [
  ["apps/web/src/components/T3Wordmark.tsx", "apps/web/src/components/InfinitusWordmark.tsx"],
  ["apps/mobile/src/components/T3Wordmark.tsx", "apps/mobile/src/components/InfinitusWordmark.tsx"],
  [
    "apps/web/src/components/clerk/T3ConnectSidebarSignIn.tsx",
    "apps/web/src/components/clerk/InfinitusConnectSidebarSignIn.tsx",
  ],
  [
    "apps/web/src/components/clerk/T3ConnectAccountPages.tsx",
    "apps/web/src/components/clerk/InfinitusConnectAccountPages.tsx",
  ],
  [
    "apps/web/src/components/clerk/RemoveT3ConnectEnvironmentDialog.tsx",
    "apps/web/src/components/clerk/RemoveInfinitusConnectEnvironmentDialog.tsx",
  ],
  [
    "apps/web/src/components/clerk/T3ConnectUserProfilePage.tsx",
    "apps/web/src/components/clerk/InfinitusConnectUserProfilePage.tsx",
  ],
  [
    "apps/web/src/components/clerk/useT3ConnectAuthPrompt.tsx",
    "apps/web/src/components/clerk/useInfinitusConnectAuthPrompt.tsx",
  ],
  [
    "apps/mobile/src/features/cloud/T3ConnectProfilePage.tsx",
    "apps/mobile/src/features/cloud/InfinitusConnectProfilePage.tsx",
  ],
  [
    "apps/mobile-nitro/src/features/settings/T3ConnectProfilePage.tsx",
    "apps/mobile-nitro/src/features/settings/InfinitusConnectProfilePage.tsx",
  ],
  ["apps/web/src/cloud/useT3ConnectTurnOn.ts", "apps/web/src/cloud/useInfinitusConnectTurnOn.ts"],
];

/**
 * Left alone, by path prefix: vendored references, and this script's own tests and
 * page (they quote the old names). Mobile native modules under `modules/t3-*` keep
 * their directory names (upstream-variant ids), but their package names and
 * imports are rewritten like everything else's.
 */
export const EXCLUDED_PREFIXES: ReadonlyArray<string> = [
  ".repos/",
  "scripts/infinitus-rename.ts",
  "scripts/infinitus-rename.test.ts",
  "docs/internals/infinitus-rename.md",
];

const TEXT_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".mts",
  ".cts",
  ".js",
  ".mjs",
  ".cjs",
  ".json",
  ".jsonc",
  ".yaml",
  ".yml",
  ".md",
  ".mdx",
  ".css",
  ".html",
  ".svg",
  ".swift",
  ".kt",
  ".sh",
  ".toml",
  ".txt",
  ".gradle",
]);

export function isCandidate(path: string): boolean {
  if (EXCLUDED_PREFIXES.some((prefix) => path.startsWith(prefix))) return false;
  const base = NodePath.basename(path);
  if (base === "pnpm-lock.yaml") return true;
  return TEXT_EXTENSIONS.has(NodePath.extname(base));
}

/** The roots each app's `gt.config.json` scans for copy. */
export const COPY_ROOTS: ReadonlyArray<string> = [
  "apps/web/src/",
  "apps/mobile/src/",
  "apps/mobile-nitro/src/",
  "apps/desktop/src/",
  "packages/client-runtime/src/",
  "packages/shared/src/",
];

function appliesTo(rename: Rename, path: string | undefined): boolean {
  if (rename.copy === true) {
    return path !== undefined && COPY_ROOTS.some((root) => path.startsWith(root));
  }
  return rename.within === undefined || (path?.startsWith(rename.within) ?? false);
}

const CATALOG = /\/i18n\/translations\/[^/]+\.json$/;
/**
 * Every string of a catalog; in source, a `msg()`/`gt()` call's English, a GT v12 tagged template
 * (`` gt`…` ``, `` msg({ context })`…` ``, a plural branch's `` part`…` ``) and a `<T>` element.
 */
const CATALOG_SPANS = /"(?:[^"\\\n]|\\.)*"/g;
/** A template literal with no `${…}` of its own, as it sits inside an outer one's expression. */
const FLAT_TEMPLATE = String.raw`\`(?:[^\`\\]|\\.)*\``;
/** A `${…}` expression two braces deep, holding a plural branch's `` part`…` `` whole. */
const TEMPLATE_EXPRESSION = String.raw`\$\{(?:[^{}\`]|\{(?:[^{}\`]|${FLAT_TEMPLATE})*\}|${FLAT_TEMPLATE})*\}`;
const TAGGED_TEMPLATE = String.raw`(?<![\w$.])(?:msg|gt|part)(?:\(\{[^()\`]*\}\))?\`(?:[^\`\\$]|\\.|\$(?!\{)|${TEMPLATE_EXPRESSION})*\``;
const SOURCE_SPANS = new RegExp(
  [
    String.raw`(?<![\w$.])(?:msg|gt)\(\s*(?:"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|\`(?:[^\`\\]|\\.)*\`)`,
    TAGGED_TEMPLATE,
    String.raw`(?<![\w$.])<T(?:\s[^<>]*)?>[\s\S]*?<\/T>`,
  ].join("|"),
  "g",
);

function copySpans(path: string | undefined): RegExp {
  return path !== undefined && CATALOG.test(path) ? CATALOG_SPANS : SOURCE_SPANS;
}

/** A prose entry's match that is quoted, code-formatted, or named as the other product. */
function isLiteralMention(text: string, offset: number): boolean {
  const before = text.slice(text.lastIndexOf("\n", offset - 1) + 1, offset);
  const odd = (mark: string) => before.split(mark).length % 2 === 0;
  return odd('"') || odd("`") || /["`]$|\b(?:real|upstream's)\s$/.test(before);
}

function skips(rename: Rename, text: string, offset: number): boolean {
  return rename.prose === true && isLiteralMention(text, offset);
}

/** One pass of the table over one file's text; `path` admits the entries confined to it. */
export function applyRenames(text: string, path?: string): string {
  let out = text;
  for (const rename of RENAMES) {
    if (!appliesTo(rename, path)) continue;
    if (rename.copy === true) {
      out = out.replace(copySpans(path), (span) =>
        span.replace(rename.pattern, rename.replacement),
      );
      continue;
    }
    out = out.replace(rename.pattern, (...args: Array<unknown>) => {
      const match = args[0] as string;
      const offset = args.at(-2) as number;
      const groups = args.slice(1, -2) as Array<string | undefined>;
      if (skips(rename, out, offset)) return match;
      return rename.replacement.replace(/\$(\d)/g, (_, n: string) => groups[Number(n) - 1] ?? "");
    });
  }
  return out;
}

/** Which entries still match, for `--check`'s report. */
export function remainingRenames(text: string, path?: string): ReadonlyArray<Rename> {
  return RENAMES.filter((rename) => {
    if (!appliesTo(rename, path)) return false;
    if (rename.copy === true) {
      return [...text.matchAll(copySpans(path))].some(
        (span) => span[0].search(rename.pattern) !== -1,
      );
    }
    return [...text.matchAll(rename.pattern)].some((m) => !skips(rename, text, m.index));
  });
}

function trackedFiles(root: string): ReadonlyArray<string> {
  return NodeChildProcess.execFileSync("git", ["ls-files", "-z"], {
    cwd: root,
    maxBuffer: 64 * 1024 * 1024,
  })
    .toString("utf8")
    .split("\0")
    .filter((path) => path.length > 0);
}

export function run(input: {
  readonly root: string;
  readonly mode: "apply" | "dry-run" | "check";
}): { readonly changed: ReadonlyArray<string>; readonly moved: ReadonlyArray<string> } {
  const changed: string[] = [];
  const moved: string[] = [];
  for (const path of trackedFiles(input.root)) {
    if (!isCandidate(path)) continue;
    const absolute = NodePath.join(input.root, path);
    if (!NodeFS.existsSync(absolute)) continue;
    const before = NodeFS.readFileSync(absolute, "utf8");
    if (input.mode === "check") {
      const remaining = remainingRenames(before, path);
      if (remaining.length > 0) {
        changed.push(`${path}: ${remaining.map((rename) => rename.what).join("; ")}`);
      }
      continue;
    }
    const after = applyRenames(before, path);
    if (after === before) continue;
    changed.push(path);
    if (input.mode === "apply") NodeFS.writeFileSync(absolute, after);
  }
  for (const [from, to] of FILE_RENAMES) {
    const exists = NodeFS.existsSync(NodePath.join(input.root, from));
    if (input.mode === "check") {
      if (exists) changed.push(`${from}: file rename pending → ${to}`);
      continue;
    }
    if (!exists) continue;
    moved.push(`${from} → ${to}`);
    if (input.mode === "apply") {
      NodeChildProcess.execFileSync("git", ["mv", from, to], { cwd: input.root });
    }
  }
  return { changed, moved };
}

if (import.meta.main) {
  // The tree the shell stands in, not the script's own: the sync workflow
  // runs a copy of this file from /tmp against upstream's checkout.
  const root = NodeChildProcess.execFileSync("git", ["rev-parse", "--show-toplevel"], {
    cwd: NodeProcess.cwd(),
  })
    .toString("utf8")
    .trim();
  const mode = NodeProcess.argv.includes("--check")
    ? "check"
    : NodeProcess.argv.includes("--dry-run")
      ? "dry-run"
      : "apply";
  const result = run({ root, mode });
  for (const line of [...result.changed, ...result.moved]) NodeProcess.stdout.write(`${line}\n`);
  if (mode === "check") {
    NodeProcess.stdout.write(
      result.changed.length === 0
        ? "infinitus-rename: no old identifier remains\n"
        : `infinitus-rename: ${result.changed.length} file(s) still carry an old identifier\n`,
    );
    if (result.changed.length > 0) NodeProcess.exit(1);
  } else {
    NodeProcess.stdout.write(
      `infinitus-rename (${mode}): ${result.changed.length} file(s), ${result.moved.length} move(s)\n`,
    );
  }
}
