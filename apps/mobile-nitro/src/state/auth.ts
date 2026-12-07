import { createAuthEnvironmentAtoms } from "@infinitus/client-runtime/state/auth";

import { connectionAtomRuntime } from "../connection/runtime.ts";

export const authEnvironment = createAuthEnvironmentAtoms(connectionAtomRuntime);
