import { mFallback, msg } from "gt-i18n";
import type { M } from "gt-i18n";

import {
  type LinkedPrompt,
  type NewThreadLink,
  parseNewThreadLink as parseNewThreadLinkWith,
  parseThreadLinkPrompt as parseThreadLinkPromptWith,
  PROMPT_LINK_MAX_PROMPT_LENGTH,
  type PromptLinkError,
  type PromptLinkResult,
  type PromptLinkSourceControl,
} from "./promptLinks.ts";

export interface PromptLinkFormatOptions {
  readonly locale?: string | undefined;
}

function promptLinkErrorMessage(
  error: PromptLinkError,
  resolve: M,
  options?: PromptLinkFormatOptions,
): string {
  switch (error) {
    case "prompt-too-long": {
      const maxLength = options
        ? PROMPT_LINK_MAX_PROMPT_LENGTH.toLocaleString(options.locale)
        : PROMPT_LINK_MAX_PROMPT_LENGTH.toLocaleString("en-US");
      return resolve(
<<<<<<< HEAD
        msg`This prompt is longer than ${{ maxLength: PROMPT_LINK_MAX_PROMPT_LENGTH.toLocaleString("en-US") }} characters, so Infinitus did not open it.`,
=======
        msg`This prompt is longer than ${{ maxLength }} characters, so Infinitus did not open it.`,
>>>>>>> upstream-sync-f0a9d81650-upstream-renamed
      );
    }
    case "prompt-only-hidden":
      return resolve(
        msg(
          "This prompt had only hidden characters, so it may be malicious. Infinitus did not open it.",
        ),
      );
    case "unreadable-pull-request":
      return resolve(msg("This link names a pull request Infinitus cannot read."));
    case "missing-prompt":
      return resolve(msg("This link has no prompt."));
    case "unreadable-repository":
      return resolve(msg("This link names a repository Infinitus cannot read."));
  }
}

/** @public */
export function parseNewThreadLink(
  search: string,
  sourceControl: PromptLinkSourceControl,
  resolve: M = mFallback,
  options?: PromptLinkFormatOptions,
): PromptLinkResult<NewThreadLink> {
  return parseNewThreadLinkWith(search, sourceControl, (error) =>
    promptLinkErrorMessage(error, resolve, options),
  );
}

/** @public */
export function parseThreadLinkPrompt(
  search: string,
  resolve: M = mFallback,
  options?: PromptLinkFormatOptions,
): PromptLinkResult<LinkedPrompt | null> {
  return parseThreadLinkPromptWith(search, (error) =>
    promptLinkErrorMessage(error, resolve, options),
  );
}
