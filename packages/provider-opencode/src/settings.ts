// Shared with the client settings form; keep schema code browser-safe.
import { TrimmedString } from "@infinitus/contracts/baseSchemas";
import { CustomModelSetting } from "@infinitus/contracts/model";
import {
  makeBinaryPathSetting,
  makeProviderSettingsSchema,
  secretSetting,
} from "@infinitus/contracts/settings";
import { SettingsSecretValue } from "@infinitus/contracts/settingsSecretValue";
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import { PRODUCT_NAME } from "@infinitus/shared/productName";

export const OpenCodeSettings = makeProviderSettingsSchema(
  {
    enabled: Schema.Boolean.pipe(
      Schema.withDecodingDefault(Effect.succeed(false)),
      Schema.annotateKey({ providerSettingsForm: { hidden: true } }),
    ),
    binaryPath: makeBinaryPathSetting("opencode").pipe(
      Schema.annotateKey({
        title: "Command",
        description: "Program to run, as a name or a full path.",
        providerSettingsForm: {
          placeholder: "opencode",
          clearWhenEmpty: "omit",
        },
      }),
    ),
    serverUrl: TrimmedString.pipe(
      Schema.withDecodingDefault(Effect.succeed("")),
      Schema.annotateKey({
        title: "Server URL",
<<<<<<< HEAD
        description: `Leave blank to let ${PRODUCT_NAME} spawn the server when needed.`,
=======
        description: "Leave empty and T3 Code starts one.",
>>>>>>> upstream-sync-05d967080d-upstream-renamed
        providerSettingsForm: {
          placeholder: "http://127.0.0.1:4096",
          clearWhenEmpty: "omit",
        },
      }),
    ),
    serverPassword: SettingsSecretValue.pipe(
      secretSetting,
      Schema.withDecodingDefault(Effect.succeed("")),
      Schema.annotateKey({
        title: "Server password",
        description: "Only if that server asks for one.",
        providerSettingsForm: {
          control: "password",
          placeholder: "Optional",
          clearWhenEmpty: "omit",
        },
      }),
    ),
    customModels: Schema.Array(CustomModelSetting).pipe(
      Schema.withDecodingDefault(Effect.succeed([])),
      Schema.annotateKey({ providerSettingsForm: { hidden: true } }),
    ),
  },
  {
    order: ["binaryPath", "serverUrl", "serverPassword"],
  },
);
export type OpenCodeSettings = typeof OpenCodeSettings.Type;
