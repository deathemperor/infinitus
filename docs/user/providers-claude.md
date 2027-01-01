# Claude

Choose **Set up** on Welcome or **Settings → Providers → Claude Code**. Choose **Claude subscription** or **Anthropic Console** and sign in at claude.ai. For a remote host paste the returned code into Infinitus. Alternatively run `claude auth login` there.

## Multiple accounts and presets

Isolate separate Claude accounts or router presets with distinct `CLAUDE_CONFIG_DIR` directories:

```bash
mkdir -p ~/.claude_personal
CLAUDE_CONFIG_DIR=~/.claude_personal claude auth login
```

Add a second Claude instance with **Add provider** in **Settings → Providers**, pointing **Config folder** to `~/.claude_personal` (leave empty for the default directory). Always use `CLAUDE_CONFIG_DIR` rather than `HOME` so system keychain paths stay intact.

- Existing threads can switch between Claude instances. The Claude session resumes when both instances use the same config directory or link to the same `projects` folder. Otherwise a new session starts with the thread's history handed over.
- Put API keys and endpoint overrides in **Environment variables** (not **Launch arguments**).
- Paths in `--settings` and `--append-system-prompt-file` expand `~` to the server's home directory; other relative paths resolve from the thread's workspace.

## Compact long conversations

<<<<<<< HEAD
- **Auto-compact threshold**: Set **Auto-compact after** (`100000`–`1000000` tokens) in the Claude instance settings to trigger summarization earlier without changing the model's context window.
- **Background compaction** in **Settings → Labs** lets Infinitus prepare a summary on a copy of the conversation. Each summary [counts toward Claude usage](https://code.claude.com/docs/en/settings-reference#precomputecompactionenabled), even if you never use it. Set `"precomputeCompactionEnabled": false` in Claude's settings to skip background summaries while keeping automatic and manual compaction. While a server the agent started is running, such as a dev server or a database, Claude compacts the conversation in place, because switching to the copy would stop that server.
- **Manual compaction**: Send `/compact` in chat.
- **Idle compaction (>200k tokens)**: Configure **Settings → Providers → Advanced → Compact idle threads** (overridable per instance):
  - **When you return** (default): Shows a **Compact** chip next to Send once Claude's prompt cache expires (~1 hour on subscriptions, 5 min on API/Bedrock/Vertex). Click it to switch to **Keep** if you want full history.
  - **Before the cache expires (beta)**: Automatically sends `/compact` shortly before the cache expires while history is still cached (falls back to **When you return** if missed).
  - **Never**: Disables idle compaction prompts.
  - **Scheduled tasks**: After a task continues a thread, Infinitus sends `/compact` right away when the next scheduled run in the same conversation comes after the cache expires. Runs started by a webhook do not trigger this. **Never** turns this off.

## Consult a stronger model

Set **Advisor model** in a Claude instance's runtime settings to let the agent
consult a stronger model mid-turn. Pick Fable, Opus or Sonnet, or enter a full
model ID; the advisor must rank at or above the instance's model, or Claude
skips it. Leave it **Off** to keep Claude Code's own setting. The advisor's
answer stays inside the turn: the thread only shows that the agent consulted
it. An instance that routes through a proxy has no advisor.

## Steering, usage limits, and tasks

- **Steering**: When you steer, Infinitus immediately asks Claude to move eligible shell commands and subagents to the background. Claude can then read your message while the work continues. Other tools may need to finish first. If Claude exits or drops the message, Infinitus queues it for the next turn.
- **Usage limits**: Mid-turn limit hits display the window and reset time; Claude holds the turn until reset, or you can stop and resume later.
- **Task lists**: Add `CLAUDE_CODE_ENABLE_TODO_TOOLS=1` in the instance's **Environment variables** to show Claude's task list progress in web and desktop threads.
- **Auto mode**: Uses Claude Code's native auto mode (disabled if `disableAutoMode` is set in Claude's managed, user, or project settings). See [Permission modes](./permission-modes.md).
=======
Send `/compact` or set **Auto-compact after** on the instance. For threads over 200k tokens use **Settings → Providers → Advanced → Compact idle threads**. Choose **Keep** at send time for full history, or **Never** to disable idle and scheduled compaction. **Settings → Labs → Background compaction** can use tokens even for unused summaries. Set `"precomputeCompactionEnabled": false` in Claude settings to skip them.
>>>>>>> upstream-sync-628b3b6b6f-upstream-renamed

## Skills and MCP sign-in

Use `$` for skills from `<CLAUDE_CONFIG_DIR>/skills`, project `.claude/skills` or plugins. The config directory wins name conflicts. Send `disable-model-invocation` skills one per message. Claude expands only the last skill you mention.

For connectors added on claude.ai, sign in on claude.ai. For MCP servers in **Settings → Tools**, choose **Sign in**, approve in the browser and paste the redirect into **Finish sign-in**.

## Claude in Chrome

Install [Claude in Chrome](https://code.claude.com/docs/en/chrome) on the host and sign in to the same direct Anthropic account. New sessions can use your signed-in browser. API keys, setup tokens, Bedrock, Vertex, WSL and some organizations don't support it.

If detection fails add `--chrome` to **Launch arguments**. To disable, replace it with `--no-chrome` and restart the session. **Agent browser access** only controls automatic enablement.

## OpenRouter and local routers

Create a separate Claude instance with its own config directory (e.g. `~/.claude_openrouter`, after running `/logout` if it had a cached Anthropic login) and set **Environment variables**:

| Variable               | Value                                    |
| ---------------------- | ---------------------------------------- |
| `ANTHROPIC_BASE_URL`   | `https://openrouter.ai/api`              |
| `ANTHROPIC_AUTH_TOKEN` | Your OpenRouter API key (mark Sensitive) |
| `ANTHROPIC_API_KEY`    | Explicitly empty                         |

Add unlisted OpenRouter models via **Add custom model** in the instance settings. See the [OpenRouter Claude Code guide](https://openrouter.ai/docs/cookbook/coding-agents/claude-code-integration) or [Claude Code Router](https://github.com/musistudio/claude-code-router) for local router setup.

**CLIProxyAPI**: To keep Claude's prompt cache working through a [CLIProxyAPI](https://github.com/router-for-me/CLIProxyAPI) hub:

1. Add `t3-code` to `upstream.claude.header-defaults.native-entrypoints` in the hub's config. Without it, the hub rewrites Infinitus's requests, and a thread can write most of its conversation to the cache again.
2. Then add `ENABLE_PROMPT_CACHING_1H=1` to the Claude instance's **Environment variables**. Without it, the cache lasts 5 minutes instead of 1 hour.
