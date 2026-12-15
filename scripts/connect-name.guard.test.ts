// oxlint-disable effecttsgo/node-builtin-import -- A guard test scanning the repository's source files, not runtime code.
import * as NodeFS from "node:fs";
import * as NodePath from "node:path";
import * as NodeURL from "node:url";
import { describe, expect, it } from "vite-plus/test";

/**
 * The relay feature is `CONNECT_NAME` ("Infinitus Connect") on every surface (#1368
 * slice A). This covers the server, phone, shared packages and relay, where no
 * product-name guard existed. Comments may say "T3 Connect"; a string must not.
 */
/** Lines that keep a bare "T3", with the reason. */
const LITERAL_ALLOWED: ReadonlyArray<readonly [file: string, text: string]> = [
  // The wordmark glyph itself (the work log's own-step icon keeps it, #601).
  ["apps/mobile/src/components/InfinitusWordmark.tsx", 'accessibilityLabel="T3"'],
  // A column default in the relay's live database; changing it is a migration.
  ["infra/relay/src/persistence/schema.ts", '.default("T3 Environment")'],
  // Byte-identical to upstream's `.github/triage/PLAYBOOK.md` (its test), which
  // upstream's own triage workflow reads; it names upstream's issue tracker.
  ["apps/server/src/triage/triagePrompt.ts", "T3 Code"],
  // An HTTP header name agents send, not prose.
  ["apps/server/src/mcp/McpHttpServer.ts", "T3-Mode-Limit"],
  // A git commit trailer key existing checkpoints carry, not prose.
  ["apps/server/src/vcs/GitVcsDriver.ts", "T3-Head-Moved-At"],
  // A PowerShell type namespace the keep-awake helper declares, never shown.
  ["apps/server/src/background/KeepAwake.ts", "-Namespace T3 "],
  // `T3` is the global a workflow file's API hangs off; renaming it breaks existing files.
  ["apps/server/src/workflows/WorkflowRuntime.ts", "T3.workflow"],
  ["apps/server/src/workflows/WorkflowRuntime.ts", "T3: { ...t3, workflow }"],
  // Recorded provider fixtures and replay assertions: upstream's transcripts, never shown.
  // The restart note is replayed verbatim against one of them, so it keeps upstream's words.
  ["apps/server/src/orchestration-v2/RestartBackgroundNote.ts", "T3"],
  ["apps/server/src/orchestration-v2/testkit/fixtures/shared.ts", "T3"],
  ["apps/server/src/orchestration-v2/testkit/fixtures/grok_auto_blocked_command/output.ts", "T3"],
  [
    "apps/server/src/orchestration-v2/testkit/fixtures/tool_call_read_only_on_request/output.ts",
    "T3",
  ],
  [
    "apps/server/src/orchestration-v2/testkit/fixtures/tool_call_read_only_on_request/fx_output.ts",
    "T3",
  ],
  [
    "apps/server/src/textGeneration/OpenCode2TextGeneration.fixture.ts",
    "T3 Code generateThreadTitle",
  ],
  // The replay workspaces' git author: the recorded checkpoints were made under it.
  ["packages/provider-testing/src/replayWorkspace.ts", '"T3 Code Test"'],
  // The temporary OpenCode session's title, which its recorded sessions carry.
  ["packages/provider-opencode/src/server/v2/textGeneration.ts", "T3 Code ${input.operation}"],
  // The upstream attribution constants themselves: the licenses screens credit
  // the project this fork is built on, so these two must hold the real upstream
  // names. Every surface reads them instead of writing the literal, which is
  // what this guard is enforcing.
  ["packages/contracts/src/productName.ts", 'UPSTREAM_PRODUCT_NAME = "T3 Code"'],
  ["packages/contracts/src/productName.ts", 'UPSTREAM_PUBLISHER_NAME = "T3 Tools, Inc."'],
];

const ROOTS = [
  "apps/server/src",
  "apps/mobile/src",
  "packages/contracts/src",
  "packages/shared/src",
  "packages/client-runtime/src",
  "packages/ssh/src",
  "packages/provider-acp/src",
  "packages/provider-acp-registry/src",
  "packages/provider-core/src",
  "packages/provider-cursor/src",
  "packages/provider-grok/src",
  "packages/provider-muse/src",
  "packages/provider-opencode/src",
  "packages/provider-pi/src",
  "packages/provider-testing/src",
  "infra/relay/src",
];

/** A bare "T3" used as the product noun ("T3 Account", "Open T3"), #1368.
    Identifiers (`T3CODE_HOME`, `T3_THREAD_ID`, `t3code`) never match, nor does
    T3 Chat, upstream's separate product whose plan the relay can link. */
const BARE_T3 = /\bT3\b(?![_A-Za-z0-9]| Chat\b)/;

const REPO = NodeURL.fileURLToPath(new URL("..", import.meta.url));

function sourceFiles(dir: string): string[] {
  if (!NodeFS.existsSync(dir)) return [];
  return NodeFS.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = NodePath.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "test" ? [] : sourceFiles(full);
    return /\.tsx?$/.test(entry.name) && !entry.name.includes(".test.") ? [full] : [];
  });
}

function withoutComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
}

describe("connect name", () => {
  it("routes every user-facing T3 Connect and bare T3 through the name constants", () => {
    const leftovers = ROOTS.flatMap((root) =>
      sourceFiles(NodePath.join(REPO, root)).flatMap((file) =>
        withoutComments(NodeFS.readFileSync(file, "utf8"))
          .split("\n")
          .filter((line) => line.includes("T3 Connect") || BARE_T3.test(line))
          .filter(
            (line) =>
              !LITERAL_ALLOWED.some(
                ([f, text]) => NodePath.relative(REPO, file) === f && line.includes(text),
              ),
          )
          .map((line) => `${NodePath.relative(REPO, file)}: ${line.trim()}`),
      ),
    );
    expect(leftovers).toEqual([]);
  });
});
