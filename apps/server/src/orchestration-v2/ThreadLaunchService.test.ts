import { assert, it } from "@effect/vitest";
import type * as ProviderAdapter from "@infinitus/provider-core/server/ProviderAdapter";
import {
  CommandId,
  MessageId,
  ProjectId,
  ProviderDriverKind,
  ProviderInstanceId,
  ThreadId,
} from "@infinitus/contracts";
import * as Cause from "effect/Cause";
import * as Deferred from "effect/Deferred";
import * as Effect from "effect/Effect";
import * as Exit from "effect/Exit";
import * as FileSystem from "effect/FileSystem";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";
import * as Path from "effect/Path";
import * as Result from "effect/Result";
import * as Stream from "effect/Stream";

import * as McpToolkitSupport from "../../testkit/McpToolkitSupport.ts";
import * as ServerConfig from "../config.ts";
import * as ManagedProjectFolders from "../project/ManagedProjectFolders.ts";
import * as ProjectService from "../project/ProjectService.ts";
import * as ProjectSetupScriptRunner from "../project/ProjectSetupScriptRunner.ts";
import * as WorktreeSetupTracker from "../project/WorktreeSetupTracker.ts";
import type * as ServerSettings from "../serverSettings.ts";
import * as TextGeneration from "../textGeneration/TextGeneration.ts";
import * as GitVcsDriver from "../vcs/GitVcsDriver.ts";
import * as TaskFolders from "../workspace/TaskFolders.ts";
import {
  approveLayoutCommands,
  layerTaskFoldersWithGit,
  type TaskFoldersTestState,
} from "../workspace/TaskFolders.testkit.ts";
import { CodexProviderCapabilities } from "./Adapters/CodexAdapterSupport.ts";
import * as EffectOutbox from "./EffectOutbox.ts";
import * as ProviderAdapterRegistry from "./ProviderAdapterRegistry.ts";
import * as ThreadLaunch from "./ThreadLaunchService.ts";
import * as ThreadManagement from "./ThreadManagementService.ts";
<<<<<<< HEAD
import * as WorktreeCap from "./WorktreeCap.ts";
import { worktreeCapRefusalMessage } from "./worktreeCap.logic.ts";
import * as ThreadTitleRegeneration from "./ThreadTitleRegenerationService.ts";
import * as ProviderReplayHarness from "./testkit/ProviderReplayHarness.ts";
import * as RemoteDelegation from "../peer/RemoteDelegation.ts";
import type * as ProviderAdapter from "@infinitus/provider-core/server/ProviderAdapter";
=======
import * as NodeCrypto from "@effect/platform-node/NodeCrypto";
import * as NodeServices from "@effect/platform-node/NodeServices";
>>>>>>> upstream-sync-16aad1d166-upstream-renamed

const projectId = ProjectId.make("project:launch-test");
const modelSelection = {
  instanceId: ProviderInstanceId.make("codex"),
  model: "gpt-5.1-codex",
} as const;

const codexAdapter: ProviderAdapter.ProviderAdapter["Service"] = {
  instanceId: modelSelection.instanceId,
  driver: ProviderDriverKind.make("codex"),
  getCapabilities: () => Effect.succeed(CodexProviderCapabilities),
  planSelectionTransition: () => Effect.succeed({ type: "apply_on_next_turn" }),
  openSession: () => Effect.die("provider execution is disabled in launch tests"),
};

interface LaunchFixtureOptions {
  readonly workspaceRoot: string;
  readonly runSetup?: ProjectSetupScriptRunner.ProjectSetupScriptRunner["Service"]["runForThread"];
  readonly taskFolders?: Layer.Layer<TaskFolders.TaskFolders>;
  readonly generateBranchName?: TextGeneration.TextGeneration["Service"]["generateBranchName"];
  readonly serverSettings?: Parameters<typeof ServerSettings.layerTest>[0];
}

<<<<<<< HEAD
function makeHarness(options: HarnessOptions = {}) {
  const layerDatabase = options.databaseLayer ?? SqlitePersistence.layerMemory;
  const layerRegistry = ProviderAdapterRegistry.layerFromAdapters(options.adapters ?? [adapter]);
  const layerOrchestrator = ProviderReplayHarness.layerWithRegistry(
    { name: "thread-launch" },
    layerRegistry,
    { databaseLayer: layerDatabase, runEffectWorker: false },
  );
  const layerServerSettings = ServerSettings.layerTest(options.serverSettings);
  const layerReceipts = CommandReceiptStore.layer.pipe(Layer.provide(layerDatabase));
  const layerThreadManagement = ThreadManagement.layer.pipe(
    Layer.provide(layerOrchestrator),
    Layer.provide(layerServerSettings),
    Layer.provide(layerReceipts),
  );
  const layerOutbox = EffectOutbox.layer.pipe(Layer.provide(layerDatabase));
  const createWorktree = vi.fn(
    options.createWorktree ??
      ((input) =>
        Effect.succeed({
          worktree: { path: "/repo-worktrees/feature", refName: input.newRefName, headSha: "abc" },
        } as never)),
  );
  const renameBranch = vi.fn(
    options.renameBranch ?? ((input) => Effect.succeed({ branch: input.newBranch })),
  );
  const removeWorktree = vi.fn(
    (_input: Parameters<GitWorkflow.GitWorkflowService["Service"]["removeWorktree"]>[0]) =>
      Effect.succeed({ branch: null, savedWorkCommit: null, branchDeleted: false }),
  );
  const deleteLocalBranch = vi.fn(
    (_input: Parameters<GitWorkflow.GitWorkflowService["Service"]["deleteLocalBranch"]>[0]) =>
      Effect.void,
  );
  const runSetup = vi.fn(
    options.runSetup ?? (() => Effect.succeed({ status: "no-script" as const })),
  );
  const closeTerminal = vi.fn(options.closeTerminal ?? (() => Effect.void));
  const generateBranchName = vi.fn(
    options.generateBranchName ?? (() => Effect.succeed({ branch: "generated-branch" })),
  );
  const generateThreadTitle = vi.fn(
    options.generateTitle ?? (() => Effect.succeed({ title: "Generated title" })),
  );
  const layerExternalServices = Layer.mergeAll(
    WorktreeSetupTracker.layer,
    Layer.mock(ProjectCloneTracker.ProjectCloneTracker)({ get: () => Effect.succeed(null) }),
    Layer.mock(TerminalManager.TerminalManager)({ close: closeTerminal }),
    Layer.mock(CheckpointStore.CheckpointStore)({
      isGitRepository: options.isGitRepository ?? (() => Effect.succeed(true)),
    }),
    Layer.succeed(ProjectService.ProjectService, {
      create: () => Effect.die("unused"),
      bootstrap: () => Effect.die("unused"),
      update: () => Effect.die("unused"),
      finishClone: () => Effect.die("unused"),
      delete: () => Effect.die("unused"),
      listPage: () => Effect.die("unused"),
      getById: (id) =>
        Effect.succeed(
          id === projectId
            ? Option.some(project)
            : id === otherProjectId
              ? Option.some(otherProject)
              : Option.none(),
        ),
      getByWorkspaceRoot: () => Effect.succeedSome(project),
      workspaceScanDirectory: () => Effect.die("unused"),
      snapshot: Effect.die("unused"),
      getShell: () => Effect.die("unused"),
      listShells: () => Effect.die("unused"),
      topologyRevision: Effect.succeed(0),
    }),
    Layer.mock(GitWorkflow.GitWorkflowService)({
      repositoryRoot: () => Effect.succeed(project.workspaceRoot),
      createWorktree,
      renameBranch,
      fetchWorktreeBaseCommit:
        options.fetchWorktreeBaseCommit ??
        (() => Effect.succeed({ commitSha: "remote-main-sha", remoteRefName: "origin/main" })),
      hasCommit: options.hasCommit ?? (() => Effect.succeed(false)),
      currentBranch: () => Effect.succeed(null),
      resolveWorktreeBaseRemote: () => Effect.succeed({ remoteName: "origin", branchName: "main" }),
      resolvePrimaryRemoteName: () => Effect.succeed("origin"),
      resolveDefaultBranchName: () => Effect.succeed("main"),
      remoteExists: options.remoteExists ?? (() => Effect.succeed(true)),
      remoteBranchExists: () => Effect.succeed(true),
      listLocalBranchNames: () => Effect.succeed([]),
      removeWorktree,
      deleteLocalBranch,
      ...options.git,
    }),
    Layer.succeed(ProjectSetupScriptRunner.ProjectSetupScriptRunner, {
      runForThread: runSetup,
    }),
    Layer.mock(TextGeneration.TextGeneration)({
      generateThreadTitle,
      generateBranchName,
    }),
    layerServerSettings,
    ProviderRegistryMock.layer(options.providers),
    options.taskFolders ??
      Layer.mock(TaskFolders.TaskFolders)({ plan: () => Effect.succeed(null) }),
    options.managedFolders ??
      Layer.mock(ManagedProjectFolders.ManagedProjectFolders)({
        namedProjectsRoot: "/projects",
        isScratchProject: () => Effect.succeed(false),
        folderForThread: () => Effect.succeedNone,
      }),
  );
  // Fork (#269 H): the worktree limit reads the same projection the orchestrator writes.
  const layerWorktreeCap = WorktreeCap.layer.pipe(
    Layer.provide(
      Layer.mergeAll(
        layerExternalServices,
        ProjectionStore.layer.pipe(Layer.provide(NodeCrypto.layer), Layer.provide(layerDatabase)),
      ),
    ),
  );
  const interceptDispatch = options.dispatch;
  const layerLaunchThreads =
    interceptDispatch === undefined
      ? layerThreadManagement
      : Layer.effect(
          ThreadManagement.ThreadManagementService,
          Effect.gen(function* () {
            const threads = yield* ThreadManagement.ThreadManagementService;
            return ThreadManagement.ThreadManagementService.of({
              ...threads,
              dispatch: (command) => interceptDispatch(command, threads.dispatch),
            });
          }),
        ).pipe(Layer.provide(layerThreadManagement));
  const layerLaunch = ThreadLaunch.layer.pipe(
    Layer.provide(
      Layer.mergeAll(
        layerOrchestrator,
        layerExternalServices,
        layerLaunchThreads,
        layerReceipts,
        layerWorktreeCap,
        ProjectionStore.layer.pipe(Layer.provide(NodeCrypto.layer), Layer.provide(layerDatabase)),
        NodeServices.layer,
        IdAllocator.layer,
        options.getLaunchSettings === undefined
          ? Layer.empty
          : Layer.mock(ServerSettings.ServerSettingsService)({
              getSettings: options.getLaunchSettings,
            }),
      ),
    ),
  );
  const layerProjectedProjects = Layer.mock(ProjectStore.ProjectStoreV2)({
    get: (requestedProjectId) =>
      Effect.succeed(
        requestedProjectId === projectId
          ? Option.some({
              projectId,
              title: project.title,
              workspaceRoot: project.workspaceRoot,
              defaultModelSelection: project.defaultModelSelection,
              defaultThreadEnvMode: null,
              hasCustomTitle: false,
              autoPull: false,
              faviconPath: null,
              projectIcon: null,
              scripts: project.scripts,
              trackedFolders: [],
              pinnedAt: null,
              archivedAt: null,
              createdAt: project.createdAt,
              updatedAt: project.updatedAt,
              deletedAt: project.deletedAt,
            })
          : Option.none(),
      ),
=======
const makeLaunchFixture = (options: LaunchFixtureOptions) => {
  const project = {
    id: projectId,
    title: "Project",
    workspaceRoot: options.workspaceRoot,
    repositoryIdentity: null,
    faviconPath: null,
    defaultModelSelection: modelSelection,
    defaultThreadEnvMode: null,
    scripts: [],
    trackedFolders: [],
    pinnedAt: null,
    archivedAt: null,
    createdAt: "2026-06-20T00:00:00.000Z",
    updatedAt: "2026-06-20T00:00:00.000Z",
    deletedAt: null,
  } as const;

  const setupCalls: Array<ProjectSetupScriptRunner.ProjectSetupScriptRunnerInput> = [];
  const base = McpToolkitSupport.makeMcpTestBaseLayer({
    prefix: "t3-launch-test-",
    name: "thread-launch",
    baseDir: options.workspaceRoot,
    adapterRegistry: ProviderAdapterRegistry.layerFromAdapters([codexAdapter]),
    ...(options.serverSettings === undefined ? {} : { settings: options.serverSettings }),
>>>>>>> upstream-sync-16aad1d166-upstream-renamed
  });
  const overrides = Layer.mergeAll(
    Layer.effect(
      ProjectService.ProjectService,
      Effect.map(ProjectService.ProjectService, (service) =>
        ProjectService.ProjectService.of({
          ...service,
          getById: (id) => Effect.succeed(id === projectId ? Option.some(project) : Option.none()),
          getByWorkspaceRoot: () => Effect.succeedSome(project),
        }),
      ),
    ),
    Layer.succeed(
      ProjectSetupScriptRunner.ProjectSetupScriptRunner,
      ProjectSetupScriptRunner.ProjectSetupScriptRunner.of({
        runForThread: (input) => {
          setupCalls.push(input);
          return options.runSetup?.(input) ?? Effect.succeed({ status: "no-script" as const });
        },
      }),
    ),
    Layer.effect(
      TextGeneration.TextGeneration,
      Effect.map(TextGeneration.TextGeneration, (service) =>
        TextGeneration.TextGeneration.of({
          ...service,
          generateThreadTitle: () => Effect.succeed({ title: "Generated title" }),
          generateBranchName:
            options.generateBranchName ?? (() => Effect.succeed({ branch: "generated-branch" })),
        }),
      ),
    ),
    options.taskFolders ??
      layerTaskFoldersWithGit({
        workspaceRoot: options.workspaceRoot,
        trackedFolders: [],
        thread: null,
      }).pipe(Layer.orDie),
    Layer.effect(
      ManagedProjectFolders.ManagedProjectFolders,
      Effect.map(ManagedProjectFolders.ManagedProjectFolders, (service) =>
        ManagedProjectFolders.ManagedProjectFolders.of({
          ...service,
          scratchRoot: Effect.succeedNone,
          settledScratchRoot: Effect.succeedNone,
          isScratchProject: () => Effect.succeed(false),
          folderForThread: () => Effect.succeedNone,
          namedProjectsRoot: "/projects",
        }),
      ),
    ),
  ).pipe(Layer.provideMerge(base));
  const layerLaunch = Layer.fresh(ThreadLaunch.layer).pipe(Layer.provideMerge(overrides));
  return {
    setupCalls,
    layer: Layer.merge(layerLaunch, EffectOutbox.layer.pipe(Layer.provide(overrides))),
  };
};

const makeGitRepo = Effect.fn("launchTest.makeGitRepo")(function* (prefix: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const git = yield* GitVcsDriver.GitVcsDriver;
  const tmp = yield* fs.realPath(yield* fs.makeTempDirectoryScoped({ prefix }));
  const repo = path.join(tmp, "repo");
  yield* fs.makeDirectory(repo);
  for (const args of [
    ["init", "-b", "main"],
    ["config", "user.email", "launch@example.test"],
    ["config", "user.name", "Launch"],
    ["commit", "--allow-empty", "-m", "initial"],
  ]) {
    yield* git.execute({ operation: "launch-test", cwd: repo, args });
  }
  return { tmp, repo, git };
});

const withGitRepo = <A, E>(
  prefix: string,
  run: (ctx: {
    readonly tmp: string;
    readonly repo: string;
    readonly git: GitVcsDriver.GitVcsDriver["Service"];
  }) => Effect.Effect<A, E, FileSystem.FileSystem | Path.Path>,
) =>
  Effect.gen(function* () {
    const ctx = yield* makeGitRepo(prefix);
    return yield* run(ctx);
  }).pipe(
    Effect.provide(
      GitVcsDriver.layer.pipe(
        Layer.provideMerge(ServerConfig.layerTest(process.cwd(), { prefix })),
        Layer.provideMerge(Layer.mergeAll(NodeServices.layer, NodeCrypto.layer)),
      ),
    ),
    Effect.scoped,
  );

function launchInput(options: {
  readonly command: string;
  readonly thread?: string;
  readonly message?: string;
  readonly workspace?: ThreadLaunch.ThreadLaunchInput["workspaceStrategy"];
}): ThreadLaunch.ThreadLaunchInput {
  return {
    commandId: CommandId.make(options.command),
    ...(options.thread === undefined ? {} : { threadId: ThreadId.make(options.thread) }),
    projectId,
    title: "New thread",
    modelSelection,
    runtimeMode: "full-access",
    interactionMode: "default",
    workspaceStrategy: options.workspace ?? { type: "root" },
    ...(options.message === undefined
      ? {}
      : {
          initialMessage: {
            messageId: MessageId.make(`${options.command}:message`),
            text: options.message,
            attachments: [],
          },
        }),
    createdBy: "user",
    creationSource: "web",
  };
}

<<<<<<< HEAD
const forkSideChat = (
  threads: ThreadManagement.ThreadManagementService["Service"],
  sourceThreadId: ThreadId,
  suffix: string,
) => {
  const targetThreadId = ThreadId.make(`thread:side-chat:${suffix}`);
  return threads
    .dispatch({
      type: "thread.fork",
      commandId: CommandId.make(`fork:side-chat:${suffix}`),
      sourceThreadId,
      targetThreadId,
      sourcePoint: { type: "latest_stable" },
      sideChat: true,
      createdBy: "user",
      creationSource: "web",
    })
    .pipe(Effect.as(targetThreadId));
};

it.effect.each(
  (["new", "existing"] as const).flatMap((target) =>
    (["user", "agent"] as const).map((createdBy) => ({ target, createdBy })),
  ),
)(
  "attributes $createdBy-configured automations in $target threads without changing their prompt",
  ({ target, createdBy }) => {
    const harness = makeHarness();
    const layerScheduledTasks = ScheduledTasks.layer.pipe(
      Layer.provide(
        Layer.mergeAll(
          harness.layer,
          NodeCrypto.layer,
          Scheduler.layer,
          Layer.mock(SecretRequests.SecretRequests)({}),
          ManagedPolicy.layerTest(),
          Layer.mock(RemoteDelegation.RemoteDelegation)({}),
        ),
      ),
    );
    return Effect.gen(function* () {
      const tasks = yield* ScheduledTasks.ScheduledTaskService;
      const launches = yield* ThreadLaunch.ThreadLaunchService;
      const threads = yield* ThreadManagement.ThreadManagementService;
      const existing =
        target === "existing"
          ? yield* launches.launch(
              launchInput({ command: "command:existing", thread: "thread:existing" }),
            )
          : null;
      const { task } = yield* tasks.upsert({
        id: ScheduledTaskId.make("scheduled-task:attribution"),
        title: "Daily audit",
        prompt: "Audit performance and crashes.",
        enabled: false,
        schedule: { type: "interval", everyMs: 60_000 },
        projectId,
        threadId: existing?.threadId ?? null,
        workspaceStrategy: { type: "root" },
        modelSelection,
        runtimeMode: "full-access",
        interactionMode: "default",
        createdBy,
        creationSource: createdBy === "agent" ? "mcp" : "web",
      });
      const result = yield* tasks.runNow({ id: task.id });
      assert.equal(result.task.lastRunStatus, "succeeded");
      const projectThreads = yield* threads.listProjectThreads({
        projectId,
        includeSubagents: false,
      });
      const thread =
        projectThreads.find((candidate) => candidate.id === existing?.threadId) ??
        projectThreads[0];
      assert.isDefined(thread);
      assert.equal(result.threadId, thread!.id);
      const projection = yield* threads.getThreadProjection(thread!.id);
      const wire = yield* encodeThreadProjection(projection);
      assert.equal(wire.messages[0]?.text, task.prompt);
      assert.equal(wire.messages[0]?.scheduledTaskId, task.id);
      assert.equal(wire.messages[0]?.createdBy, createdBy);
      const turnItem = wire.turnItems.find(
        (item): item is Extract<typeof item, { type: "user_message" }> =>
          item.type === "user_message",
      );
      assert.equal(turnItem?.text, task.prompt);
      assert.equal(turnItem?.scheduledTaskId, task.id);
    }).pipe(Effect.provide(Layer.mergeAll(harness.layer, layerScheduledTasks)));
  },
);

it.effect("leaves delegated tasks and workflow agent steps out of the top-level list", () => {
  const harness = makeHarness();
  return Effect.gen(function* () {
    const launches = yield* ThreadLaunch.ThreadLaunchService;
    const threads = yield* ThreadManagement.ThreadManagementService;
    yield* launches.launch(
      launchInput({ command: "command:top-level", thread: "thread:top-level" }),
    );
    const delegated = yield* launches.launch({
      ...launchInput({ command: "command:delegated", thread: "thread:delegated" }),
      createdBy: "agent",
      creationSource: "mcp",
      linkOrigin: { sessionId: "mcp-session:linked", label: "Linked laptop" },
      delegatedFrom: {
        environmentId: EnvironmentId.make("environment:linked"),
        threadId: ThreadId.make("thread:remote-parent"),
        title: "Remote parent",
      },
    });
    const workflowStep = yield* launches.launch({
      ...launchInput({ command: "command:workflow-step", thread: "thread:workflow-step" }),
      createdBy: "system",
      creationSource: "server",
      workflowRun: {
        environmentId: EnvironmentId.make("environment:local"),
        runId: "run:1",
        workflow: "review",
        step: "agent",
      },
    });
    const listed = yield* threads.listProjectThreads({ projectId, includeSubagents: false });
    assert.deepEqual(
      listed.map((thread) => thread.id),
      [ThreadId.make("thread:top-level")],
    );
    const all = yield* threads.listProjectThreads({ projectId, includeSubagents: true });
    assert.includeMembers(
      all.map((thread) => thread.id),
      [delegated.threadId, workflowStep.threadId],
    );
  }).pipe(Effect.provide(harness.layer));
});

it.effect("runs a thread-bound automation on the provider the thread uses now", () => {
  const harness = makeHarness({ adapters: [adapter, claudeAdapter] });
  const layerScheduledTasks = ScheduledTasks.layer.pipe(
    Layer.provide(
      Layer.mergeAll(
        harness.layer,
        NodeCrypto.layer,
        Scheduler.layer,
        Layer.mock(SecretRequests.SecretRequests)({}),
        ManagedPolicy.layerTest(),
      ),
    ),
  );
  return Effect.gen(function* () {
    const tasks = yield* ScheduledTasks.ScheduledTaskService;
    const launches = yield* ThreadLaunch.ThreadLaunchService;
    const threads = yield* ThreadManagement.ThreadManagementService;
    const launched = yield* launches.launch(
      launchInput({ command: "command:switched", thread: "thread:switched" }),
    );
    const { task } = yield* tasks.upsert({
      id: ScheduledTaskId.make("scheduled-task:switched"),
      title: "Hourly check",
      prompt: "Check on the delegated workers.",
      enabled: false,
      schedule: { type: "interval", everyMs: 3_600_000 },
      projectId,
      threadId: launched.threadId,
      workspaceStrategy: { type: "root" },
      modelSelection,
      runtimeMode: "full-access",
      interactionMode: "default",
      createdBy: "agent",
      creationSource: "mcp",
    });
    yield* threads.dispatch({
      type: "thread.model-selection.set",
      commandId: CommandId.make("command:switch-selection"),
      threadId: launched.threadId,
      modelSelection: claudeModelSelection,
    });

    const result = yield* tasks.runNow({ id: task.id });
    assert.equal(result.task.lastRunStatus, "succeeded");
    const projection = yield* threads.getThreadProjection(launched.threadId);
    const message = projection.messages.find((item) => item.scheduledTaskId === task.id);
    const run = projection.runs.find((item) => item.id === message?.runId);
    assert.deepStrictEqual(run?.modelSelection, claudeModelSelection);
    assert.deepStrictEqual(projection.thread.modelSelection, claudeModelSelection);
  }).pipe(Effect.provide(Layer.mergeAll(harness.layer, layerScheduledTasks)));
});

it.effect("retains automation and sender attribution while a message waits in the queue", () => {
  const harness = makeHarness({ runSetup: () => Effect.never });
  return Effect.gen(function* () {
    const launches = yield* ThreadLaunch.ThreadLaunchService;
    const threads = yield* ThreadManagement.ThreadManagementService;
    const launched = yield* launches.launch(
      launchInput({
        command: "command:automation:queue",
        thread: "thread:automation:queue",
        message: "First message",
        workspace: { type: "worktree", baseRef: "main" },
      }),
    );
    const scheduledTaskId = ScheduledTaskId.make("scheduled-task:queued");
    const senderThreadId = ThreadId.make("thread:agent-sender");
    const queued = yield* threads.sendToThread({
      projectId,
      commandId: CommandId.make("command:automation:queued"),
      threadId: launched.threadId,
      messageId: MessageId.make("message:automation:queued"),
      scheduledTaskId,
      senderThreadId,
      text: "Run the audit",
      attachments: [],
      mode: "queue",
      createdBy: "agent",
      creationSource: "mcp",
    });
    assert.equal(queued.delivery, "queued");
    const projection = yield* threads.getThreadProjection(launched.threadId);
    const message = projection.messages.find((item) => item.id === queued.message.id);
    assert.equal(message?.scheduledTaskId, scheduledTaskId);
    assert.equal(message?.senderThreadId, senderThreadId);
    assert.equal(message?.text, "Run the audit");
    // A fresh send queues instead of steering, so it needs no steerable run.
    const fresh = yield* threads.sendToThread({
      projectId,
      commandId: CommandId.make("command:automation:queued-fresh"),
      threadId: launched.threadId,
      messageId: MessageId.make("message:automation:queued-fresh"),
      text: "Start over",
      attachments: [],
      mode: "steer",
      freshContext: true,
      createdBy: "agent",
      creationSource: "mcp",
    });
    assert.equal(fresh.delivery, "queued");
    assert.isTrue(fresh.run.freshContext);
  }).pipe(Effect.provide(harness.layer));
});

// Fork (#269 H): the worktree limit.
it.effect("refuses a worktree launch at the limit before the thread exists (#269 H)", () =>
  Effect.gen(function* () {
    // Setup runs after the worktree is recorded and its slot released.
    const setupStarted = yield* Deferred.make<void>();
    const harness = makeHarness({
      serverSettings: { worktreeMaxCount: 1 },
      runSetup: () =>
        Deferred.succeed(setupStarted, undefined).pipe(Effect.as({ status: "no-script" as const })),
    });
    yield* Effect.gen(function* () {
      const launches = yield* ThreadLaunch.ThreadLaunchService;
      const threads = yield* ThreadManagement.ThreadManagementService;
      const first = yield* launches.launch(
        launchInput({
          command: "command:cap:first",
          thread: "thread:cap:first",
          message: "Build the feature",
          workspace: { type: "worktree", baseRef: "main" },
        }),
      );
      yield* Deferred.await(setupStarted);
      yield* threads.dispatch({
        type: "thread.archive",
        commandId: CommandId.make("command:cap:archive"),
        threadId: first.threadId,
      });

      const refused = yield* launches
        .launch(
          launchInput({
            command: "command:cap:second",
            thread: "thread:cap:second",
            message: "Another feature",
            workspace: { type: "worktree", baseRef: "main" },
          }),
        )
        .pipe(Effect.flip);
      assert.equal(refused._tag, "ThreadLaunchError");
      assert.equal(
        refused._tag === "ThreadLaunchError" ? refused.operation : undefined,
        "provision-worktree",
      );
      assert.equal(
        worktreeCapRefusalMessage(refused),
        "Worktree limit reached: 1 of 1 worktrees are in use. Delete an archived thread to free its worktree (oldest: “New thread”), or raise the Worktree limit in the server's settings.",
      );
      assert.isNull(yield* threads.getThreadShell(ThreadId.make("thread:cap:second")));
      assert.equal(harness.createWorktree.mock.calls.length, 1);

      // The project checkout is never capped.
      const local = yield* launches.launch(
        launchInput({ command: "command:cap:local", thread: "thread:cap:local", message: "Local" }),
      );
      assert.equal(local.threadId, ThreadId.make("thread:cap:local"));
    }).pipe(Effect.provide(harness.layer));
  }),
);

it.effect("counts the worktrees launches started together are still creating (#269 H)", () =>
  Effect.gen(function* () {
    const allowWorktree = yield* Deferred.make<void>();
    const entered = yield* Ref.make(0);
    const bothEntered = yield* Deferred.make<void>();
    const setUp = yield* Ref.make(0);
    const bothSetUp = yield* Deferred.make<void>();
    const harness = makeHarness({
      serverSettings: { worktreeMaxCount: 2 },
      createWorktree: (input) =>
        Ref.updateAndGet(entered, (count) => count + 1).pipe(
          Effect.tap((count) =>
            count === 2 ? Deferred.succeed(bothEntered, undefined) : Effect.void,
          ),
          Effect.andThen(Deferred.await(allowWorktree)),
          Effect.as({
            worktree: { path: "/repo-worktrees/shared", refName: input.newRefName, headSha: "abc" },
          } as never),
        ),
      // Setup runs after the worktree is recorded and its slot released.
      runSetup: () =>
        Ref.updateAndGet(setUp, (count) => count + 1).pipe(
          Effect.tap((count) =>
            count === 2 ? Deferred.succeed(bothSetUp, undefined) : Effect.void,
          ),
          Effect.as({ status: "no-script" as const }),
        ),
    });
    yield* Effect.gen(function* () {
      const launches = yield* ThreadLaunch.ThreadLaunchService;
      const threads = yield* ThreadManagement.ThreadManagementService;
      const launch = (name: string) =>
        launches.launch(
          launchInput({
            command: `command:cap:${name}`,
            thread: `thread:cap:${name}`,
            message: "Build the feature",
            workspace: { type: "worktree", baseRef: "main" },
          }),
        );
      yield* launch("one");
      yield* launch("two");
      yield* Deferred.await(bothEntered);
      // Neither worktree is in the projection yet; the reservations refuse a third.
      const refused = yield* launch("three").pipe(Effect.flip);
      assert.include(worktreeCapRefusalMessage(refused) ?? "", "2 of 2 worktrees are in use");
      assert.isNull(yield* threads.getThreadShell(ThreadId.make("thread:cap:three")));

      yield* Deferred.succeed(allowWorktree, undefined);
      yield* Deferred.await(bothSetUp);
      // Both landed on one path, so one worktree is in use and a slot is free again.
      const third = yield* launch("four");
      assert.equal(third.threadId, ThreadId.make("thread:cap:four"));
    }).pipe(Effect.provide(harness.layer));
  }),
);

it.effect("a run asked for a result stores what its agent submits once it fits the schema", () => {
  const harness = makeHarness({ runSetup: () => Effect.never });
  const outputSchema = {
    type: "object",
    properties: { verdict: { enum: ["merge", "fix-first"] } },
    required: ["verdict"],
  };
  return Effect.gen(function* () {
    const launches = yield* ThreadLaunch.ThreadLaunchService;
    const threads = yield* ThreadManagement.ThreadManagementService;
    const input = launchInput({
      command: "command:output:launch",
      thread: "thread:output",
      message: "Review it",
      workspace: { type: "worktree", baseRef: "main" },
    });
    const launched = yield* launches.launch({
      ...input,
      initialMessage: { ...input.initialMessage!, outputSchema },
    });
    const submit = (command: string, json: string) =>
      threads.submitRunOutput({
        threadId: launched.threadId,
        commandId: CommandId.make(command),
        json,
      });

    const rejected = yield* submit("command:output:bad", '{"verdict":"maybe"}').pipe(Effect.flip);
    assert.equal(rejected._tag, "ThreadManagementRunOutputRejectedError");
    // What did not fit is kept as the cause, for the agent that wrote it and nobody's logs.
    assert.equal(rejected.message, "The result does not match the schema.");
    assert.include(
      String((rejected as { cause?: { message?: string } }).cause?.message),
      "verdict",
    );
    const unparsed = yield* submit("command:output:text", "merge").pipe(Effect.flip);
    assert.include(unparsed.message, "not valid JSON");

    const accepted = yield* submit("command:output:good", '{"verdict":"merge","note":"kept"}');
    const stored = (yield* threads.getThreadProjection(launched.threadId)).runs.find(
      (run) => run.id === accepted.runId,
    );
    assert.deepStrictEqual(stored?.outputSchema, outputSchema);
    // Kept as submitted, including what the schema does not name.
    assert.deepStrictEqual(stored?.output?.value, { verdict: "merge", note: "kept" });

    // Asking for a result never joins the running turn, and a plain turn has nothing to submit to.
    const next = yield* threads.sendToThread({
      projectId,
      commandId: CommandId.make("command:output:next"),
      threadId: launched.threadId,
      messageId: MessageId.make("message:output:next"),
      text: "Review it again",
      attachments: [],
      mode: "steer",
      outputSchema,
      createdBy: "agent",
      creationSource: "mcp",
    });
    assert.equal(next.delivery, "queued");
    assert.deepStrictEqual(next.run.outputSchema, outputSchema);
    assert.isUndefined(next.run.output);
    const unusable = yield* threads
      .sendToThread({
        projectId,
        commandId: CommandId.make("command:output:unusable"),
        threadId: launched.threadId,
        messageId: MessageId.make("message:output:unusable"),
        text: "Review it again",
        attachments: [],
        mode: "queue",
        outputSchema: { $ref: "#/$defs/Missing" },
        createdBy: "agent",
        creationSource: "mcp",
      })
      .pipe(Effect.result);
    assert.isTrue(Result.isFailure(unusable));
  }).pipe(Effect.provide(harness.layer));
});

it.effect("provisions independent launches concurrently instead of behind a global semaphore", () =>
  Effect.gen(function* () {
    const setupCount = yield* Ref.make(0);
    const bothEntered = yield* Deferred.make<void>();
    const allowSetup = yield* Deferred.make<void>();
    const harness = makeHarness({
      runSetup: () =>
        Ref.updateAndGet(setupCount, (count) => count + 1).pipe(
          Effect.tap((count) =>
            count === 2 ? Deferred.succeed(bothEntered, undefined) : Effect.void,
          ),
          Effect.andThen(Deferred.await(allowSetup)),
          Effect.as({ status: "no-script" as const }),
        ),
    });
    yield* Effect.gen(function* () {
      const launches = yield* ThreadLaunch.ThreadLaunchService;
      const results = yield* Effect.all(
        [
          launches.launch(
            launchInput({
              command: "command:launch:concurrent-a",
              thread: "thread:launch:concurrent-a",
              message: "First",
              workspace: { type: "worktree", baseRef: "main" },
            }),
          ),
          launches.launch(
            launchInput({
              command: "command:launch:concurrent-b",
              thread: "thread:launch:concurrent-b",
              message: "Second",
              workspace: { type: "worktree", baseRef: "main" },
            }),
          ),
        ],
        { concurrency: "unbounded" },
      );
      assert.deepEqual(
        results.map((result) => result.projection.runs[0]?.status),
        ["preparing", "preparing"],
      );
      yield* Deferred.await(bothEntered);
      assert.equal(yield* Ref.get(setupCount), 2);
      yield* Deferred.succeed(allowSetup, undefined);
    }).pipe(Effect.provide(harness.layer));
  }),
);

it.effect("keeps native maintenance commands out of steering and restart messages", () =>
  Effect.gen(function* () {
    const harness = makeHarness();
    yield* Effect.gen(function* () {
      const launches = yield* ThreadLaunch.ThreadLaunchService;
      const threads = yield* ThreadManagement.ThreadManagementService;
      const outbox = yield* EffectOutbox.EffectOutboxV2;
      for (const scenario of [
        {
          name: "compact-steer",
          first: "Fix the parser",
          next: " /COMPACT ",
          mode: "steer_active",
        },
        {
          name: "compact-restart",
          first: "Fix the parser",
          next: "/compact",
          mode: "restart_active",
        },
        {
          name: "logout-steer",
          first: "Fix the parser",
          next: "/logout",
          mode: "steer_active",
        },
        {
          name: "logout-restart",
          first: "Fix the parser",
          next: "/logout",
          mode: "restart_active",
        },
        {
          name: "steer-logout",
          first: "/logout",
          next: "Continue with the parser",
          mode: "steer_active",
        },
        {
          name: "steer-compaction",
          first: "/compact",
          next: "Continue with the parser",
          mode: "steer_active",
        },
      ] as const) {
        const launched = yield* launches.launch(
          launchInput({
            command: `${scenario.name}:launch`,
            thread: scenario.name,
            message: scenario.first,
          }),
        );
        const before = yield* threads.getThreadProjection(launched.threadId);
        const targetRun = before.runs[0];
        if (targetRun === undefined) return yield* Effect.die("Launch must create a run");
        const commandId = CommandId.make(`${scenario.name}:message`);
        const dispatch = threads.dispatch({
          type: "message.dispatch",
          commandId,
          threadId: launched.threadId,
          messageId: MessageId.make(`${scenario.name}:message`),
          createdBy: "user",
          creationSource: "web",
          text: scenario.next,
          attachments: [],
          dispatchMode: { type: scenario.mode, targetRunId: targetRun.id },
        });
        if (scenario.mode === "steer_active") {
          yield* dispatch;
          const queued = (yield* threads.getThreadProjection(launched.threadId)).runs[1];
          assert.equal(queued?.status, "queued");
          assert.equal(queued?.userMessageId, MessageId.make(`${scenario.name}:message`));
          continue;
        }
        const failure = yield* dispatch.pipe(Effect.flip);
        assert.include(
          String(failure.cause).toLowerCase(),
          scenario.name.includes("logout") ? "sign" : "context compaction",
        );
        const after = yield* threads.getThreadProjection(launched.threadId);
        assert.deepEqual(after.messages, before.messages);
        assert.deepEqual(after.thread.titleRegeneration, before.thread.titleRegeneration);
        assert.deepEqual(yield* outbox.listByCommandId(commandId), []);
      }
    }).pipe(Effect.provide(harness.layer));
  }),
);

it.effect("arms durable title generation after accepting the first message", () =>
  Effect.gen(function* () {
    const harness = makeHarness({
      generateTitle: (input) =>
        Effect.succeed({
          title: input.previousTitle === undefined ? "Generated title" : "Regenerated title",
        }),
    });
    yield* Effect.gen(function* () {
      const launches = yield* ThreadLaunch.ThreadLaunchService;
      const threads = yield* ThreadManagement.ThreadManagementService;
      const outbox = yield* EffectOutbox.EffectOutboxV2;
      const titleRegeneration = yield* ThreadTitleRegeneration.ThreadTitleRegenerationService;
      const input = {
        ...launchInput({
          command: "command:launch:title-generation",
          thread: "thread:launch:title-generation",
          message: "Generate my title",
        }),
        title: "Generate my title",
        generateTitle: true,
      };
      const launched = yield* launches.launch(input);
      const generationCommandId = input.commandId;

      const projection = yield* threads.getThreadProjection(launched.threadId);
      assert.equal(projection.thread.title, "Generate my title");
      assert.equal(projection.thread.titleRegeneration?.requestId, generationCommandId);
      assert.deepEqual(
        (yield* outbox.listByCommandId(generationCommandId)).map((effect) => effect.request),
        [
          {
            type: "thread-title.generate",
            kind: { type: "initial", messageId: MessageId.make("Generate my title:id") },
          },
        ],
      );
      yield* titleRegeneration.execute({
        threadId: launched.threadId,
        requestId: generationCommandId,
        kind: { type: "initial", messageId: MessageId.make("Generate my title:id") },
      });
      const generated = yield* threads.getThreadProjection(launched.threadId);
      assert.equal(generated.thread.title, "Generated title");
      assert.deepEqual(
        harness.generateThreadTitle.mock.calls[0]?.[0]?.modelSelection,
        DEFAULT_SERVER_SETTINGS.textGenerationModelSelection,
      );

      const manualRequestId = CommandId.make("command:title-generation:manual");
      yield* threads.dispatch({
        type: "thread.metadata.update",
        commandId: manualRequestId,
        threadId: launched.threadId,
        regenerateTitle: true,
      });
      assert.deepEqual(
        (yield* outbox.listByCommandId(manualRequestId)).map((effect) => effect.request),
        [{ type: "thread-title.generate", kind: { type: "regenerate" } }],
      );
      yield* titleRegeneration.execute({
        threadId: launched.threadId,
        requestId: manualRequestId,
        kind: { type: "regenerate" },
      });
      const regenerated = yield* threads.getThreadProjection(launched.threadId);
      assert.equal(regenerated.thread.title, "Regenerated title");
      assert.equal(
        harness.generateThreadTitle.mock.calls[1]?.[0]?.previousTitle,
        "Generated title",
      );

      yield* threads.dispatch({
        type: "thread.metadata.update",
        commandId: CommandId.make("command:title-generation:user-rename"),
        threadId: launched.threadId,
        title: "Keep my title",
      });
      const renamed = yield* threads.getThreadProjection(launched.threadId);
      yield* TestClock.adjust(Duration.seconds(1));
      yield* threads.dispatch({
        type: "thread.title.regeneration.complete",
        commandId: CommandId.make("command:title-generation:stale-completion"),
        threadId: launched.threadId,
        requestId: generationCommandId,
        title: "Stale generated title",
      });
      const afterStaleCompletion = yield* threads.getThreadProjection(launched.threadId);
      assert.equal(afterStaleCompletion.thread.title, "Keep my title");
      assert.equal(
        DateTime.toEpochMillis(afterStaleCompletion.thread.updatedAt),
        DateTime.toEpochMillis(renamed.thread.updatedAt),
      );
    }).pipe(Effect.provide(harness.layer));
  }),
);

it.effect("a rejected initial message leaves no title change and no new thread", () =>
  Effect.gen(function* () {
    const harness = makeHarness({ adapters: [adapter, claudeAdapter] });
    yield* Effect.gen(function* () {
      const launches = yield* ThreadLaunch.ThreadLaunchService;
      const threads = yield* ThreadManagement.ThreadManagementService;
      const outbox = yield* EffectOutbox.EffectOutboxV2;
      const threadId = ThreadId.make("thread:launch:reused-title-failure");
      yield* threads.dispatch({
        type: "thread.create",
        commandId: CommandId.make("command:launch:reused-title-failure:create"),
        threadId,
        projectId,
        title: "Original title",
        modelSelection,
        runtimeMode: "full-access",
        interactionMode: "default",
        branch: null,
        worktreePath: null,
        createdBy: "user",
        creationSource: "web",
      });

      const commandId = CommandId.make("command:launch:reused-title-failure");
      const failed = yield* launches
        .launch({
          ...launchInput({
            command: commandId,
            thread: threadId,
            message: "Generate a provisional title",
          }),
          reuseExistingThread: true,
          title: "Generate a provisional title",
          generateTitle: true,
          modelSelection: {
            instanceId: ProviderInstanceId.make("missing-provider"),
            model: "missing-model",
          },
        })
        .pipe(Effect.exit);

      assert.isTrue(Exit.isFailure(failed));
      const projection = yield* threads.getThreadProjection(threadId);
      assert.equal(projection.thread.title, "Original title");
      assert.isUndefined(projection.thread.titleRegeneration);
      assert.isEmpty(projection.messages);
      assert.isEmpty(yield* outbox.listByCommandId(CommandId.make(`${commandId}:initial-message`)));

      // The orchestrator refuses this goal command, after the launch's own checks pass.
      const newThreadId = ThreadId.make("thread:launch:rejected-new-thread");
      const rejected = yield* launches
        .launch({
          ...launchInput({
            command: "command:launch:rejected-new-thread",
            thread: newThreadId,
            message: "/goal pause",
          }),
          modelSelection: claudeModelSelection,
        })
        .pipe(Effect.flip);
      if (rejected._tag !== "ThreadLaunchError") {
        assert.fail(`expected ThreadLaunchError, got ${rejected._tag}`);
      }
      assert.equal(rejected.operation, "create-thread");
      assert.isNull(yield* threads.getThreadShell(newThreadId));
    }).pipe(Effect.provide(harness.layer));
  }),
);

// Stands `projectId` in for a plain folder, not a Git repository, so Git fails
// there with the error a real one raises. It is the Scratch project unless
// `scratch` is false.
function scratchHarness({ scratch = true }: { readonly scratch?: boolean } = {}) {
  const claimed: Array<ThreadId> = [];
  const scratchRoot = project.workspaceRoot;
  const notARepository = (operation: string, cwd: string) =>
    new GitCommandError({
      operation,
      command: "vcs-route",
      cwd,
      detail: "Failed to resolve the VCS driver for this Git command.",
    });
  const harness = makeHarness({
    managedFolders: Layer.mock(ManagedProjectFolders.ManagedProjectFolders)({
      namedProjectsRoot: "/projects",
      isScratchProject: (id) => Effect.succeed(scratch && id === projectId),
      folderForThread: (input) =>
        Effect.sync(() => {
          if (!scratch || input.projectId !== projectId) return Option.none();
          claimed.push(input.threadId);
          return Option.some(`/scratch/folder-${claimed.length}`);
        }),
    }),
    git: { repositoryRoot: (cwd) => Effect.succeed(cwd === scratchRoot ? null : cwd) },
    // The other project is a repository Git cannot read, which must not count as none.
    isGitRepository: (cwd) =>
      cwd === scratchRoot
        ? Effect.succeed(false)
        : Effect.fail(
            new VcsProcessExitError({
              operation: "GitVcsDriver.probeWorkTree",
              command: "git rev-parse",
              cwd,
              exitCode: 128,
              detail: "fatal: bad config line 1",
            }),
          ),
    remoteExists: (input) =>
      input.cwd === scratchRoot
        ? Effect.fail(notARepository("GitWorkflowService.remoteExists", input.cwd))
        : Effect.succeed(true),
    createWorktree: (input) =>
      input.cwd === scratchRoot
        ? Effect.fail(notARepository("GitWorkflowService.createWorktree", input.cwd))
        : Effect.succeed({
            worktree: {
              path: "/other-repo-worktrees/feature",
              refName: input.newRefName,
              headSha: "abc",
            },
          } as never),
  });
  const layerScheduledTasks = ScheduledTasks.layer.pipe(
    Layer.provide(
      Layer.mergeAll(
        harness.layer,
        NodeCrypto.layer,
        Scheduler.layer,
        Layer.mock(SecretRequests.SecretRequests)({}),
        ManagedPolicy.layerTest(),
      ),
    ),
  );
  return {
    ...harness,
    claimed,
    layer: Layer.mergeAll(harness.layer, layerScheduledTasks),
  };
}

const worktreeStrategy = { type: "worktree", baseRef: "main", startFromOrigin: true } as const;

/** Settles once preparation releases the run, or fails it. */
=======
>>>>>>> upstream-sync-16aad1d166-upstream-renamed
const preparationSettled = (threadId: ThreadId) =>
  Effect.gen(function* () {
    const threads = yield* ThreadManagement.ThreadManagementService;
    const initial = yield* threads.getThreadProjection(threadId);
    const initialStatus = initial.runs[0]?.status;
    if (
      initialStatus === "starting" ||
      initialStatus === "failed" ||
      initialStatus === "cancelled"
    ) {
      return initial;
    }
    yield* threads.streamStoredEventsFrom({ threadId }).pipe(
      Stream.filter((stored) => {
        if (stored.event.type !== "run.updated") return false;
        const status = stored.event.payload.status;
        return status === "starting" || status === "failed" || status === "cancelled";
      }),
      Stream.take(1),
      Stream.runDrain,
    );
    return yield* threads.getThreadProjection(threadId);
  });

it.live("bounds concurrent first launches to one thread per command and replays idempotently", () =>
  withGitRepo("launch-concurrent-", ({ repo }) =>
    Effect.gen(function* () {
      const setupEntered = yield* Deferred.make<void>();
      const allowSetup = yield* Deferred.make<void>();
      const fixture = makeLaunchFixture({
        workspaceRoot: repo,
        runSetup: () =>
          Deferred.succeed(setupEntered, undefined).pipe(
            Effect.andThen(Deferred.await(allowSetup)),
            Effect.as({ status: "no-script" as const }),
          ),
      });
      yield* Effect.gen(function* () {
        const launches = yield* ThreadLaunch.ThreadLaunchService;
        const threads = yield* ThreadManagement.ThreadManagementService;
        const request = launchInput({
          command: "command:launch:concurrent",
          message: "Race me",
          workspace: { type: "worktree", baseRef: "main" },
        });
        const results = yield* Effect.all(
          [launches.launch(request).pipe(Effect.exit), launches.launch(request).pipe(Effect.exit)],
          { concurrency: "unbounded" },
        );
<<<<<<< HEAD
        yield* Deferred.await(setupEntered);
        assert.isTrue(first.resumed);
        assert.isTrue(second.resumed);
        assert.equal(harness.runSetup.mock.calls.length, 1);
        assert.deepEqual(fetched, ["main"]);
        yield* Deferred.succeed(allowSetup, undefined);
      }).pipe(Effect.provide(harness.layer));
    }),
);

it.effect("prepares a launch whose caller goes away after its first message commits", () =>
  Effect.gen(function* () {
    const messageCommitted = yield* Deferred.make<void>();
    const finishDispatch = yield* Deferred.make<void>();
    const setupEntered = yield* Deferred.make<void>();
    const harness = makeHarness({
      runSetup: () =>
        Deferred.succeed(setupEntered, undefined).pipe(Effect.as({ status: "no-script" as const })),
      dispatch: (command, dispatch) =>
        dispatch(command).pipe(
          Effect.tap((result) =>
            result.storedEvents.some((stored) => stored.event.type === "run.created")
              ? Deferred.succeed(messageCommitted, undefined).pipe(
                  Effect.andThen(Deferred.await(finishDispatch)),
                )
              : Effect.void,
          ),
        ),
    });
    yield* Effect.gen(function* () {
      const launches = yield* ThreadLaunch.ThreadLaunchService;
      const launch = yield* Effect.forkChild(
        launches.launch(
          launchInput({
            command: "command:launch:caller-gone",
            thread: "thread:launch:caller-gone",
            message: "Prepare without the caller",
            workspace: { type: "worktree", baseRef: "main" },
          }),
        ),
      );
      yield* Deferred.await(messageCommitted);
      yield* Effect.sync(() => launch.interruptUnsafe());
      yield* Deferred.succeed(finishDispatch, undefined);
      yield* Fiber.await(launch);
      yield* Deferred.await(setupEntered);
    }).pipe(Effect.provide(harness.layer));
  }),
);

it.effect("creates a strong provider-thread mapping for an imported native session", () => {
  const harness = makeHarness();
  return Effect.gen(function* () {
    const launches = yield* ThreadLaunch.ThreadLaunchService;
    const input = {
      ...launchInput({
        command: "command:launch:imported-native-session",
        thread: "thread:launch:imported-native-session",
      }),
      importedNativeThread: {
        ref: {
          driver: ProviderDriverKind.make("codex"),
          nativeId: "native-session-42",
          strength: "strong" as const,
        },
        metadata: {
          title: "Native session",
          updatedAt: "2026-08-23T00:00:00Z",
        },
      },
    };

    const launched = yield* launches.launch(input);

    assert.deepInclude(launched.projection.providerThreads[0], {
      id: IdAllocator.deriveProviderThread({
        driver: input.importedNativeThread.ref.driver,
        providerInstanceId: modelSelection.instanceId,
        nativeThreadId: input.importedNativeThread.ref.nativeId,
      }),
      driver: input.importedNativeThread.ref.driver,
      providerInstanceId: modelSelection.instanceId,
      appThreadId: input.threadId,
      nativeThreadRef: input.importedNativeThread.ref,
      status: "not_loaded",
      nativeMetadata: input.importedNativeThread.metadata,
    });
    assert.equal(
      launched.projection.thread.activeProviderThreadId,
      launched.projection.providerThreads[0]?.id,
    );
  }).pipe(Effect.provide(harness.layer));
});

it.effect("shared intake preserves durable attachment bytes after a lost launch result", () => {
  const harness = makeHarness();
  const layerFiles = ServerConfig.layerTest(process.cwd(), { prefix: "t3-message-intake-" }).pipe(
    Layer.provideMerge(DocumentText.layer.pipe(Layer.provideMerge(NodeServices.layer))),
  );
  return Effect.gen(function* () {
    const config = yield* ServerConfig.ServerConfig;
    const fs = yield* FileSystem.FileSystem;
    const launches = yield* ThreadLaunch.ThreadLaunchService;
    const threads = yield* ThreadManagement.ThreadManagementService;
    const pendingId = createPendingAttachmentId();
    assert.isNotNull(pendingId);
    const attachment: ChatAttachment = {
      type: "image",
      id: ChatAttachmentId.make(pendingId),
      name: "image.png",
      mimeType: "image/png",
      sizeBytes: 4,
    };
    const pendingPath = resolveAttachmentPath({
      attachmentsDir: config.attachmentsDir,
      attachment,
    });
    assert.isNotNull(pendingPath);
    yield* fs.makeDirectory(config.attachmentsDir, { recursive: true });
    yield* fs.writeFile(pendingPath, new Uint8Array([1, 2, 3, 4]));
    const input = {
      ...launchInput({ command: "intake-launch", thread: "intake-thread" }),
      initialMessage: {
        messageId: MessageId.make("intake-first"),
        text: "First [file](t3-context://v1/file/intake-file)",
        context: {
          version: 1 as const,
          records: [
            {
              version: 1 as const,
              contextId: ComposerContextId.make("intake-file"),
              kind: "file" as const,
              label: attachment.name,
              attachmentId: attachment.id,
              name: attachment.name,
              mimeType: attachment.mimeType,
              sizeBytes: attachment.sizeBytes,
            },
          ],
        },
        attachments: [attachment],
      },
    };
    const failed = yield* ThreadMessageIntake.launchThread(input).pipe(
      Effect.provideService(ThreadLaunch.ThreadLaunchService, {
        launch: (request) =>
          launches.launch(request).pipe(
            Effect.andThen(
              new ThreadLaunch.ThreadLaunchError({
                operation: "create-thread",
                commandId: request.commandId,
                projectId,
                cause: "lost result after acceptance",
              }),
            ),
          ),
        checkWorktreeBase: launches.checkWorktreeBase,
        isNonGitProject: launches.isNonGitProject,
        childWorktreeRepositories: launches.childWorktreeRepositories,
        resolveClientWorkspaceStrategy: launches.resolveClientWorkspaceStrategy,
        retryPreparation: launches.retryPreparation,
        prepareRun: launches.prepareRun,
      }),
      Effect.flip,
    );
    assert.equal(failed._tag, "ThreadLaunchError");
    const accepted = yield* threads.getThreadProjection(input.threadId);
    const stored = accepted.messages.find(
      (message) => message.id === input.initialMessage.messageId,
    );
    assert.isDefined(stored);
    assert.notEqual(stored.attachments[0]?.id, attachment.id);
    const record = stored.context?.records[0];
    assert.isDefined(record);
    assert.equal((record as { attachmentId: string }).attachmentId, stored.attachments[0]?.id);
    const userItem = accepted.turnItems.find(
      (item) => item.type === "user_message" && item.messageId === stored.id,
    );
    assert.ok(userItem?.type === "user_message");
    assert.deepEqual(userItem.context, stored.context);
    const storedPath = resolveAttachmentPath({
      attachmentsDir: config.attachmentsDir,
      attachment: stored.attachments[0]!,
    });
    assert.isNotNull(storedPath);
    assert.deepEqual(yield* fs.readFile(storedPath), new Uint8Array([1, 2, 3, 4]));
    assert.deepEqual(yield* fs.readFile(pendingPath), new Uint8Array([1, 2, 3, 4]));

    const replayed = yield* ThreadMessageIntake.launchThread(input);
    assert.equal(replayed.projection.messages[0]?.id, stored.id);
    assert.deepEqual(replayed.projection.messages[0]?.attachments, stored.attachments);
    const claimedFiles = Effect.map(fs.readDirectory(config.attachmentsDir), (files) =>
      files.filter((name) => !name.startsWith("pending-")),
    );
    assert.equal((yield* claimedFiles).length, 1);

    const duplicate = yield* ThreadMessageIntake.launchThread({
      ...input,
      commandId: CommandId.make("intake-duplicate-create"),
      initialMessage: { ...input.initialMessage, messageId: MessageId.make("intake-duplicate") },
    }).pipe(Effect.result);
    assert.ok(Result.isFailure(duplicate));
    assert.ok(duplicate.failure._tag === "ThreadLaunchError");
    assert.equal(duplicate.failure.operation, "create-thread");
    assert.propertyVal(duplicate.failure.cause, "_tag", "OrchestratorThreadAlreadyExistsError");
    assert.equal((yield* claimedFiles).length, 1);
    assert.deepEqual(yield* fs.readFile(storedPath), new Uint8Array([1, 2, 3, 4]));
    assert.deepEqual(yield* fs.readFile(pendingPath), new Uint8Array([1, 2, 3, 4]));

    const missingProject = yield* ThreadMessageIntake.launchThread({
      ...input,
      commandId: CommandId.make("intake-no-project"),
      projectId: ProjectId.make("missing-project"),
    }).pipe(Effect.flip);
    assert.equal(missingProject._tag, "ThreadLaunchError");
    assert.equal((yield* claimedFiles).length, 1);
    const missingThread = yield* dispatchIntakeCommand({
      type: "message.dispatch",
      commandId: CommandId.make("intake-no-thread"),
      threadId: ThreadId.make("missing-thread"),
      messageId: MessageId.make("intake-missing"),
      text: "Missing",
      attachments: [attachment],
      dispatchMode: { type: "start_immediately" },
      createdBy: "user",
      creationSource: "web",
    }).pipe(Effect.flip);
    assert.equal(missingThread._tag, "OrchestratorProjectionError");
    assert.equal((yield* claimedFiles).length, 1);

    const dispatch = dispatchIntakeCommand({
      type: "message.dispatch",
      commandId: CommandId.make("intake-dispatch"),
      threadId: input.threadId,
      messageId: MessageId.make("intake-second"),
      text: "Second",
      attachments: [attachment],
      dispatchMode: { type: "queue_after_active" },
      createdBy: "user",
      creationSource: "web",
    });
    yield* dispatch;
    yield* dispatch;
    const queuedProjection = yield* threads.getThreadProjection(input.threadId);
    const queuedRun = queuedProjection.runs.find(
      (run) => run.userMessageId === MessageId.make("intake-second"),
    );
    assert.isDefined(queuedRun);
    assert.equal(queuedRun.status, "queued");
    const queuedMessage = queuedProjection.messages.find(
      (message) => message.id === queuedRun.userMessageId,
    );
    assert.isDefined(queuedMessage);
    const file: ChatAttachment = {
      type: "file",
      id: ChatAttachmentId.make(createPendingAttachmentId("pdf")),
      name: "queued.pdf",
      mimeType: "application/pdf",
      sizeBytes: 4,
    };
    const filePath = resolveAttachmentPath({
      attachmentsDir: config.attachmentsDir,
      attachment: file,
    });
    assert.isNotNull(filePath);
    yield* fs.writeFile(filePath, new Uint8Array([5, 6, 7, 8]));
    const edit = dispatchIntakeCommand({
      type: "queued-run.edit",
      commandId: CommandId.make("intake-edit"),
      threadId: input.threadId,
      runId: queuedRun.id,
      text: "Edited with a file",
      attachments: [...queuedMessage.attachments, file],
    });
    yield* edit;
    yield* edit;
    const editedProjection = yield* threads.getThreadProjection(input.threadId);
    const editedMessage = editedProjection.messages.find(
      (message) => message.id === queuedRun.userMessageId,
    );
    assert.isDefined(editedMessage);
    assert.equal(editedMessage.attachments.length, 2);
    assert.deepEqual(editedMessage.attachments[0], queuedMessage.attachments[0]);
    assert.notEqual(editedMessage.attachments[1]?.id, file.id);
    const durableFilePath = resolveAttachmentPath({
      attachmentsDir: config.attachmentsDir,
      attachment: editedMessage.attachments[1]!,
    });
    assert.isNotNull(durableFilePath);
    assert.deepEqual(yield* fs.readFile(durableFilePath), new Uint8Array([5, 6, 7, 8]));
    assert.deepEqual(yield* fs.readFile(filePath), new Uint8Array([5, 6, 7, 8]));
    const beforeRejectedEdit = (yield* claimedFiles).length;
    const rejectedEdit = yield* dispatchIntakeCommand({
      type: "queued-run.edit",
      commandId: CommandId.make("intake-edit-rejected"),
      threadId: input.threadId,
      runId: queuedRun.id,
      text: "",
      attachments: [file],
    }).pipe(Effect.flip);
    assert.equal(rejectedEdit._tag, "OrchestratorCommandRejectedError");
    assert.equal((yield* claimedFiles).length, beforeRejectedEdit);
    assert.deepEqual(yield* fs.readFile(filePath), new Uint8Array([5, 6, 7, 8]));
    const send = ThreadMessageIntake.sendToThread({
      commandId: CommandId.make("intake-send"),
      projectId,
      threadId: input.threadId,
      messageId: MessageId.make("intake-third"),
      text: "Third",
      attachments: [attachment],
      mode: "queue",
      createdBy: "agent",
      creationSource: "mcp",
    });
    yield* send;
    yield* send;
    assert.equal((yield* claimedFiles).length, 4);
    const final = yield* threads.getThreadProjection(input.threadId);
    assert.equal(final.messages.length, 3);
    for (const message of final.messages) {
      const path = resolveAttachmentPath({
        attachmentsDir: config.attachmentsDir,
        attachment: message.attachments[0]!,
      });
      assert.isNotNull(path);
      assert.deepEqual(yield* fs.readFile(path), new Uint8Array([1, 2, 3, 4]));
    }
  }).pipe(Effect.provide(Layer.mergeAll(harness.layer, layerFiles)));
});

it.effect("cancels tracked setup before provider work is released", () =>
  Effect.gen(function* () {
    const entered = yield* Deferred.make<void>();
    const renamed = yield* Deferred.make<void>();
    const harness = makeHarness({
      renameBranch: (input) =>
        Deferred.succeed(renamed, undefined).pipe(Effect.as({ branch: input.newBranch })),
      runSetup: () =>
        Deferred.await(renamed).pipe(
          Effect.andThen(Deferred.succeed(entered, undefined)),
          Effect.andThen(Effect.never),
        ),
    });
    yield* Effect.gen(function* () {
      const launches = yield* ThreadLaunch.ThreadLaunchService;
      const tracker = yield* WorktreeSetupTracker.WorktreeSetupTracker;
      const threads = yield* ThreadManagement.ThreadManagementService;
      const outbox = yield* EffectOutbox.EffectOutboxV2;
      const input = launchInput({
        command: "launch:cancel-tracked",
        thread: "thread:cancel-tracked",
        message: "Start",
        workspace: { type: "worktree", baseRef: "main" },
      });
      const launched = yield* launches.launch(input);
      yield* Deferred.await(entered);
      assert.equal((yield* tracker.get(launched.threadId))?.phase, "running");
      assert.isTrue(yield* tracker.cancel(launched.threadId));
      assert.equal((yield* tracker.get(launched.threadId))?.phase, "cancelled");
      const projection = yield* threads.getThreadProjection(launched.threadId);
      assert.equal(projection.runs[0]?.status, "failed");
      assert.isNull(projection.thread.worktreePath);
      assert.deepEqual(harness.deleteLocalBranch.mock.calls[0]?.[0], {
        cwd: "/repo",
        refName: "generated-branch",
        force: true,
      });
      assert.isEmpty(yield* outbox.listByCommandId(CommandId.make(`${input.commandId}:release`)));
    }).pipe(Effect.provide(harness.layer));
  }),
);

// A project whose approved layout command leaves a line in `ran` each time it runs.
const withLayoutProject = <A, E>(
  test: (context: {
    readonly ran: Effect.Effect<string>;
    readonly harness: ReturnType<typeof makeHarness>;
  }) => Effect.Effect<A, E, Layer.Success<ReturnType<typeof makeHarness>["layer"]>>,
  options: Omit<HarnessOptions, "taskFolders"> = {},
) => {
  const state: TaskFoldersTestState = { workspaceRoot: "/unset", trackedFolders: [], thread: null };
  const layerGit = GitVcsDriver.layer.pipe(
    Layer.provideMerge(ServerConfig.layerTest(process.cwd(), { prefix: "t3-launch-layout-" })),
    Layer.provideMerge(Layer.mergeAll(NodeServices.layer, NodeCrypto.layer)),
  );
  const layerTaskFolders = layerTaskFoldersWithGit(state).pipe(
    Layer.provide(layerGit),
    Layer.orDie,
  );
  return Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const git = yield* GitVcsDriver.GitVcsDriver;
    const tmp = yield* fileSystem.realPath(
      yield* fileSystem.makeTempDirectoryScoped({ prefix: "t3-launch-layout-" }),
    );
    const shop = path.join(tmp, "shop");
    const ran = path.join(tmp, "ran");
    yield* fileSystem.makeDirectory(shop);
    for (const args of [
      ["init", "-b", "main"],
      ["config", "user.email", "launch@example.test"],
      ["config", "user.name", "Launch"],
      ["commit", "--allow-empty", "-m", "initial"],
    ]) {
      yield* git.execute({ operation: "launch-test", cwd: shop, args });
    }
    yield* fileSystem.writeFileString(
      path.join(shop, "infinitus.json"),
      JSON.stringify({
        worktreeLayout: {
          create: `echo create >> "${ran}" && git worktree add -q -b "$T3_WORKTREE_BRANCH" "$T3_WORKTREE_PROJECT_PATH"`,
        },
      }),
    );
    state.workspaceRoot = shop;
    yield* Effect.gen(function* () {
      yield* approveLayoutCommands;
      // The one service the approval was recorded with, not a second one with its own records.
      const harness = makeHarness({
        ...options,
        taskFolders: Layer.succeed(TaskFolders.TaskFolders, yield* TaskFolders.TaskFolders),
      });
      return yield* test({
        ran: fileSystem.readFileString(ran).pipe(Effect.orElseSucceed(() => "")),
        harness,
      }).pipe(Effect.provide(harness.layer));
    }).pipe(Effect.provide(layerTaskFolders));
  }).pipe(Effect.provide(Layer.mergeAll(NodeServices.layer, layerGit)), Effect.scoped);
};

it.live(
  "a thread started through a link below full access gets no worktree from a project's layout command",
  () =>
    withLayoutProject(({ ran }) =>
      Effect.gen(function* () {
        const launches = yield* ThreadLaunch.ThreadLaunchService;
        const launch = Effect.fnUntraced(function* (
          name: string,
          access: "full-access" | "auto-accept-edits",
        ) {
          const launched = yield* launches.launch({
            ...launchInput({
              command: `launch:${name}`,
              thread: `thread:${name}`,
              message: "Start",
              workspace: { type: "worktree", baseRef: "main", branch: `feature/${name}` },
            }),
            createdBy: "agent",
            creationSource: "mcp",
            linkOrigin: { sessionId: "mcp-session:linked", label: "Linked laptop", access },
          });
          return yield* preparationSettled(launched.threadId);
        });

        const limited = yield* launch("limited", "auto-accept-edits");
        assert.equal(limited.runs[0]?.status, "failed");
        assert.isNull(limited.thread.worktreePath);
        assert.equal(yield* ran, "");

        // Preparing the same run again reads the link from the thread, not from a request.
        const threads = yield* ThreadManagement.ThreadManagementService;
        yield* launches.retryPreparation({
          commandId: CommandId.make("launch:limited:retry"),
          threadId: limited.thread.id,
          runId: limited.runs[0]!.id,
        });
        yield* threads.streamStoredEventsFrom({ threadId: limited.thread.id }).pipe(
          Stream.filter(
            (stored) =>
              stored.event.type === "run.updated" &&
              (stored.commandId?.endsWith(":release") === true ||
                stored.event.payload.status === "failed"),
          ),
          Stream.take(2),
          Stream.runDrain,
        );
        assert.equal(yield* ran, "");

        // A first message sent into an empty thread the link started names no link; the
        // thread's own link still decides.
        const emptyThreadId = ThreadId.make("thread:limited-empty");
        yield* threads.dispatch({
          type: "thread.create",
          commandId: CommandId.make("launch:limited-empty:create"),
          threadId: emptyThreadId,
          projectId,
          title: "Linked",
          modelSelection,
          runtimeMode: "full-access",
          interactionMode: "default",
          branch: null,
          worktreePath: null,
          createdBy: "agent",
          creationSource: "mcp",
          linkOrigin: {
            sessionId: "mcp-session:linked",
            label: "Linked laptop",
            access: "auto-accept-edits",
          },
        });
        yield* launches.launch({
          ...launchInput({
            command: "launch:limited-empty",
            thread: emptyThreadId,
            message: "Start",
            workspace: { type: "worktree", baseRef: "main", branch: "feature/limited-empty" },
          }),
          reuseExistingThread: true,
        });
        const reused = yield* preparationSettled(emptyThreadId);
        assert.equal(reused.runs[0]?.status, "failed");
        assert.isNull(reused.thread.worktreePath);
        assert.equal(yield* ran, "");

        const full = yield* launch("full", "full-access");
        assert.equal(full.runs[0]?.status, "starting");
        assert.equal(yield* ran, "create\n");
      }),
    ),
);

it.live(
  "an agent's launch runs a project's approved layout command only when the thread that asked is in Full access",
  () =>
    withLayoutProject(({ ran }) =>
      Effect.gen(function* () {
        const launches = yield* ThreadLaunch.ThreadLaunchService;
        const threads = yield* ThreadManagement.ThreadManagementService;
        const asker = Effect.fnUntraced(function* (
          name: string,
          runtimeMode: "full-access" | "auto",
        ) {
          const threadId = ThreadId.make(`thread:asker-${name}`);
          yield* threads.dispatch({
            type: "thread.create",
            commandId: CommandId.make(`asker:${name}`),
            threadId,
            projectId,
            title: "Asker",
            modelSelection,
            runtimeMode,
            interactionMode: "default",
            branch: null,
            worktreePath: null,
            createdBy: "user",
            creationSource: "web",
          });
          return threadId;
        });
        const launch = Effect.fnUntraced(function* (
          name: string,
          runtimeMode: "full-access" | "auto",
          senderThreadId?: ThreadId,
        ) {
          const input = launchInput({
            command: `launch:${name}`,
            thread: `thread:${name}`,
            message: "Start",
            workspace: { type: "worktree", baseRef: "main", branch: `feature/${name}` },
          });
          const launched = yield* launches.launch({
            ...input,
            runtimeMode,
            initialMessage: {
              ...input.initialMessage!,
              ...(senderThreadId === undefined ? {} : { senderThreadId }),
            },
            createdBy: "agent",
            creationSource: "mcp",
          });
          return yield* preparationSettled(launched.threadId);
        });

        // No thread asked, so the new thread's own modes stand in for whoever did.
        const unnamed = yield* launch("unnamed", "auto");
        assert.equal(unnamed.runs[0]?.status, "failed");
        assert.isNull(unnamed.thread.worktreePath);
        assert.equal(yield* ran, "");

        // The thread that asked decides, whatever modes it gave the new one.
        const below = yield* launch("below", "full-access", yield* asker("below", "auto"));
        assert.equal(below.runs[0]?.status, "failed");
        assert.equal(yield* ran, "");

        // Preparing the run again is still that thread's request.
        yield* launches.retryPreparation({
          commandId: CommandId.make("launch:below:retry"),
          threadId: below.thread.id,
          runId: below.runs[0]!.id,
        });
        yield* threads.streamStoredEventsFrom({ threadId: below.thread.id }).pipe(
          Stream.filter(
            (stored) =>
              stored.event.type === "run.updated" &&
              (stored.commandId?.endsWith(":release") === true ||
                stored.event.payload.status === "failed"),
          ),
          Stream.take(2),
          Stream.runDrain,
        );
        assert.equal(yield* ran, "");

        // A thread that asked and can no longer be read is not replaced by the new one.
        const gone = yield* launch("gone", "full-access", ThreadId.make("thread:asker-gone"));
        assert.equal(gone.runs[0]?.status, "failed");
        assert.equal(yield* ran, "");

        // A Full access thread may start a narrower one in a worktree.
        const above = yield* launch("above", "auto", yield* asker("above", "full-access"));
        assert.equal(above.runs[0]?.status, "starting");
        assert.equal(yield* ran, "create\n");
      }),
    ),
);

it.effect(
  "a worktree launch runs the project's setup script only with project command permission",
  () => {
    const harness = makeHarness();
    return Effect.gen(function* () {
      const launches = yield* ThreadLaunch.ThreadLaunchService;
      const tracker = yield* WorktreeSetupTracker.WorktreeSetupTracker;
      const launch = Effect.fnUntraced(function* (
        name: string,
        runtimeMode: "full-access" | "approval-required",
        access?: "auto-accept-edits" | "full-access",
      ) {
        const launched = yield* launches.launch({
          ...launchInput({
            command: `launch:${name}`,
            thread: `thread:${name}`,
            message: "Start",
            workspace: { type: "worktree", baseRef: "main", branch: `feature/${name}` },
          }),
          runtimeMode,
          createdBy: "agent",
          creationSource: "mcp",
          ...(access === undefined
            ? {}
            : { linkOrigin: { sessionId: "mcp-session:linked", label: "Linked laptop", access } }),
        });
        yield* preparationSettled(launched.threadId);
        return (yield* tracker.get(launched.threadId))?.stages.find(
          (stage) => stage.id === "setup-script",
        )?.status;
      });

      assert.equal(yield* launch("supervised", "approval-required"), "skipped");
      assert.equal(yield* launch("limited-link", "full-access", "auto-accept-edits"), "skipped");
      assert.equal(harness.runSetup.mock.calls.length, 0);

      yield* launch("full", "full-access", "full-access");
      assert.equal(harness.runSetup.mock.calls.length, 1);
    }).pipe(Effect.provide(harness.layer));
  },
);

const concurrentTaskFolderUses = [
  "side chat",
  "side chat without a run",
  "independent launch",
] as const;

it.live.each(concurrentTaskFolderUses)("cancels task folder setup with %s", (concurrent) => {
  const state: TaskFoldersTestState = { workspaceRoot: "/unset", trackedFolders: [], thread: null };
  const layerGit = GitVcsDriver.layer.pipe(
    Layer.provideMerge(ServerConfig.layerTest(process.cwd(), { prefix: "t3-launch-folders-" })),
    Layer.provideMerge(Layer.mergeAll(NodeServices.layer, NodeCrypto.layer)),
  );
  const layerTaskFolders = layerTaskFoldersWithGit(state).pipe(
    Layer.provide(layerGit),
    Layer.orDie,
  );
  return Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const git = yield* GitVcsDriver.GitVcsDriver;
    const run = (cwd: string, ...args: ReadonlyArray<string>) =>
      git
        .execute({ operation: "launch-test", cwd, args })
        .pipe(Effect.map((result) => result.stdout.trim()));
    // A project folder that is not a repository, holding two that are.
    const shop = yield* fileSystem.realPath(
      yield* fileSystem.makeTempDirectoryScoped({ prefix: "t3-launch-folders-" }),
    );
    const repositories = [path.join(shop, "api"), path.join(shop, "web")];
    for (const folder of repositories) {
      yield* fileSystem.makeDirectory(folder);
      yield* run(folder, "init", "-b", "main");
      yield* run(folder, "config", "user.email", "launch@example.test");
      yield* run(folder, "config", "user.name", "Launch");
      yield* fileSystem.writeFileString(path.join(folder, "README.md"), "start\n");
      yield* run(folder, "add", ".");
      yield* run(folder, "commit", "-m", "initial");
    }
    state.workspaceRoot = shop;
    state.trackedFolders = repositories.map((folder) => ({
      path: folder,
      name: path.basename(folder),
    }));
    const entered = yield* Deferred.make<void>();
    const parentId = ThreadId.make("thread:task-folder");
    const harness = makeHarness({
      taskFolders: layerTaskFolders,
      runSetup: ({ threadId }) =>
        threadId === parentId
          ? Deferred.succeed(entered, undefined).pipe(Effect.andThen(Effect.never))
          : Effect.succeed({ status: "no-script" }),
    });
    yield* Effect.gen(function* () {
      const launches = yield* ThreadLaunch.ThreadLaunchService;
      const tracker = yield* WorktreeSetupTracker.WorktreeSetupTracker;
      const threads = yield* ThreadManagement.ThreadManagementService;
      const taskFolders = yield* TaskFolders.TaskFolders;
      const launched = yield* launches.launch(
        launchInput({
          command: "launch:task-folder",
          thread: parentId,
          ...(concurrent === "side chat without a run" ? {} : { message: "Start" }),
          workspace: { type: "worktree", baseRef: "main", branch: "feature/launch" },
        }),
      );
      yield* Deferred.await(entered);

      const { thread, runs } = yield* threads.getThreadProjection(launched.threadId);
      if (concurrent === "side chat without a run") {
        assert.isEmpty(runs);
      } else {
        assert.equal(runs[0]?.status, "preparing");
        assert.equal(runs[0]?.workspacePreparation?.type, "worktree");
      }
      const taskFolder = yield* taskFolders.find(thread.worktreePath!);
      assert.equal(thread.worktreePath, taskFolder?.projectPath);
      assert.equal(thread.branch, "feature/launch");
      assert.sameMembers(
        taskFolder!.repositories.map((repository) => repository.repositoryPath),
        repositories,
      );
      for (const repository of taskFolder!.repositories) {
        assert.equal(
          yield* run(repository.worktreePath, "symbolic-ref", "--short", "HEAD"),
          "feature/launch",
        );
      }
      const stages = (yield* tracker.get(launched.threadId))!.stages;
      assert.deepEqual(
        stages.map((stage) => [stage.id, stage.status]),
        [
          ["fetch", "skipped"],
          ["checkout", "done"],
          ["submodules", "skipped"],
          ["setup-script", "running"],
          ["agent", "pending"],
        ],
      );
      assert.match(stages[1]?.detail ?? "", /\(2 of 2\)$/);

      if (concurrent === "independent launch") {
        const checkoutPath = taskFolder!.repositories[0]!.worktreePath;
        const sentinel = path.join(checkoutPath, "sentinel.txt");
        const shared = yield* launches.launch(
          launchInput({
            command: "launch:existing-checkout",
            thread: "thread:existing-checkout",
            workspace: { type: "existing_worktree", worktreePath: checkoutPath },
          }),
        );
        assert.equal(shared.projection.thread.worktreePath, checkoutPath);
        yield* fileSystem.writeFileString(sentinel, "edit");
        assert.isTrue(yield* tracker.cancel(launched.threadId));
        assert.equal(yield* fileSystem.readFileString(sentinel), "edit");
        assert.equal((yield* taskFolders.find(taskFolder!.root))?.root, taskFolder!.root);
        assert.equal(
          (yield* threads.getThreadProjection(launched.threadId)).thread.worktreePath,
          taskFolder!.projectPath,
        );
        const sideChatId = yield* forkSideChat(threads, launched.threadId, "after-cancellation");
        assert.equal(
          (yield* threads.getThreadProjection(sideChatId)).thread.worktreePath,
          taskFolder!.projectPath,
        );
        return;
      }
      const refused = yield* forkSideChat(threads, launched.threadId, "during-setup").pipe(
        Effect.flip,
      );
      assert.equal(refused._tag, "OrchestratorDispatchError");
      assert.isTrue(yield* tracker.cancel(launched.threadId));

      assert.isNull((yield* threads.getThreadProjection(launched.threadId)).thread.worktreePath);
      assert.isNull(yield* taskFolders.find(taskFolder!.root));
      assert.isFalse(yield* fileSystem.exists(taskFolder!.root));
      for (const folder of repositories) {
        assert.equal(yield* run(folder, "branch", "--list", "feature/launch"), "");
        assert.notInclude(yield* run(folder, "worktree", "list", "--porcelain"), taskFolder!.root);
      }
    }).pipe(Effect.provide(harness.layer));
  }).pipe(Effect.provide(layerGit), Effect.scoped);
});

it.effect(
  "deletes a claimed worktree's branch when setup is cancelled before checkout returns",
  () =>
    Effect.gen(function* () {
      const claimed = yield* Deferred.make<void>();
      const harness = makeHarness({
        createWorktree: (_input, options) =>
          (options?.progress?.onWorktreeClaimed?.("/repo-worktrees/feature") ?? Effect.void).pipe(
            Effect.andThen(Deferred.succeed(claimed, undefined)),
            Effect.andThen(Effect.never),
          ),
      });
      yield* Effect.gen(function* () {
        const launches = yield* ThreadLaunch.ThreadLaunchService;
        const tracker = yield* WorktreeSetupTracker.WorktreeSetupTracker;
        const launched = yield* launches.launch(
          launchInput({
            command: "launch:cancel-claimed",
            thread: "thread:cancel-claimed",
            message: "Start",
            workspace: { type: "worktree", baseRef: "main" },
          }),
        );
        yield* Deferred.await(claimed);
        assert.isTrue(yield* tracker.cancel(launched.threadId));
        assert.equal(harness.removeWorktree.mock.calls[0]?.[0].path, "/repo-worktrees/feature");
        assert.equal(
          harness.deleteLocalBranch.mock.calls[0]?.[0].refName,
          harness.createWorktree.mock.calls[0]?.[0].newRefName,
        );
      }).pipe(Effect.provide(harness.layer));
    }),
);

it.effect("starts the agent of a new worktree thread only after its branch is renamed", () =>
  Effect.gen(function* () {
    const branchNameStarted = yield* Deferred.make<void>();
    const allowBranchName = yield* Deferred.make<void>();
    const releasedAtRename = yield* Deferred.make<boolean>();
    let releaseEffects: Effect.Effect<ReadonlyArray<unknown>> = Effect.succeed([]);
    const harness = makeHarness({
      generateBranchName: () =>
        Deferred.succeed(branchNameStarted, undefined).pipe(
          Effect.andThen(Deferred.await(allowBranchName)),
          Effect.as({ branch: "generated-branch" }),
        ),
      renameBranch: (input) =>
        Effect.suspend(() => releaseEffects).pipe(
          Effect.flatMap((effects) => Deferred.succeed(releasedAtRename, effects.length > 0)),
          Effect.as({ branch: input.newBranch }),
        ),
    });
    yield* Effect.gen(function* () {
      const launches = yield* ThreadLaunch.ThreadLaunchService;
      const tracker = yield* WorktreeSetupTracker.WorktreeSetupTracker;
      const outbox = yield* EffectOutbox.EffectOutboxV2;
      const input = launchInput({
        command: "launch:release-after-rename",
        thread: "thread:release-after-rename",
        message: "Start",
        workspace: { type: "worktree", baseRef: "main" },
      });
      releaseEffects = outbox
        .listByCommandId(CommandId.make(`${input.commandId}:release`))
        .pipe(Effect.orDie);
      const launched = yield* launches.launch(input);
      yield* Deferred.await(branchNameStarted);
      yield* tracker.stream(launched.threadId).pipe(
        Stream.filter(
          (snapshot) =>
            snapshot?.stages.some(
              (stage) => stage.id === "setup-script" && stage.status === "skipped",
            ) === true,
        ),
        Stream.runHead,
      );
      yield* Deferred.succeed(allowBranchName, undefined);
      assert.isFalse(
        yield* Deferred.await(releasedAtRename),
        "the agent's run was released while its branch still had the temporary name",
      );
    }).pipe(Effect.provide(harness.layer));
  }),
);

it.effect("names a new worktree thread's branch while its worktree is being created", () =>
  Effect.gen(function* () {
    const branchNameStarted = yield* Deferred.make<void>();
    const renamedTo = yield* Deferred.make<string>();
    const harness = makeHarness({
      generateBranchName: () =>
        Deferred.succeed(branchNameStarted, undefined).pipe(
          Effect.as({ branch: "generated-branch" }),
        ),
      createWorktree: (input) =>
        Deferred.await(branchNameStarted).pipe(
          Effect.as({
            worktree: {
              path: "/repo-worktrees/feature",
              refName: input.newRefName,
              headSha: "abc",
            },
          } as never),
        ),
      renameBranch: (input) =>
        Deferred.succeed(renamedTo, input.newBranch).pipe(Effect.as({ branch: input.newBranch })),
    });
    yield* Effect.gen(function* () {
      const launches = yield* ThreadLaunch.ThreadLaunchService;
      yield* launches.launch(
        launchInput({
          command: "launch:name-during-checkout",
          thread: "thread:name-during-checkout",
          message: "Start",
          workspace: { type: "worktree", baseRef: "main" },
        }),
      );
      assert.equal(yield* Deferred.await(renamedTo), "generated-branch");
    }).pipe(Effect.provide(harness.layer));
  }),
);

it.effect("starts the agent on the temporary branch when branch naming hangs", () =>
  Effect.gen(function* () {
    const branchNameStarted = yield* Deferred.make<void>();
    const harness = makeHarness({
      // A rate-limited provider retries until the CLI's own timeout, minutes later.
      generateBranchName: (input) =>
        Deferred.succeed(branchNameStarted, undefined).pipe(
          Effect.andThen(Effect.never),
          TextGenerationOperations.timeoutResponse({
            operation: "generateBranchName",
            responseTimeout: input.responseTimeout,
          }),
        ),
    });
    yield* Effect.gen(function* () {
      const launches = yield* ThreadLaunch.ThreadLaunchService;
      const tracker = yield* WorktreeSetupTracker.WorktreeSetupTracker;
      const threads = yield* ThreadManagement.ThreadManagementService;
      const launched = yield* launches.launch(
        launchInput({
          command: "launch:rename-hangs",
          thread: "thread:rename-hangs",
          message: "Start",
          workspace: { type: "worktree", baseRef: "main" },
        }),
      );
      yield* Deferred.await(branchNameStarted);
      yield* TestClock.adjust("20 seconds");
      yield* tracker.stream(launched.threadId).pipe(
        Stream.filter((snapshot) => snapshot?.phase === "done"),
        Stream.runHead,
      );
      assert.equal(harness.renameBranch.mock.calls.length, 0);
      const projection = yield* threads.getThreadProjection(launched.threadId);
      const notice = projection.turnItems.find((item) => item.type === "system_notice");
      assert.include(
        notice?.type === "system_notice" ? notice.message : "",
        `stays ${projection.thread.branch}. Text generation failed in generateBranchName: Timed out after 20 seconds.`,
      );
    }).pipe(Effect.provide(harness.layer));
  }),
);

it.effect.each([0])("releases an async setup before its completion with exit %s", (exitCode) =>
  Effect.gen(function* () {
    const completion = yield* Deferred.make<{ exitCode: number | null; durationMs: number }>();
    const harness = makeHarness({
      runSetup: () =>
        Effect.succeed({
          status: "started" as const,
          async: true,
          scriptId: "setup",
          scriptName: "Setup",
          scriptCommand: "vp install",
          terminalId: "setup",
          cwd: "/repo-worktrees/feature",
          completion: Deferred.await(completion),
        }),
    });
    yield* Effect.gen(function* () {
      const launches = yield* ThreadLaunch.ThreadLaunchService;
      const threads = yield* ThreadManagement.ThreadManagementService;
      const tracker = yield* WorktreeSetupTracker.WorktreeSetupTracker;
      const launched = yield* launches.launch(
        launchInput({
          command: `command:launch:async-${exitCode}`,
          thread: `thread:launch:async-${exitCode}`,
          message: "Start during setup",
          workspace: { type: "worktree", baseRef: "main" },
        }),
      );
      yield* tracker.stream(launched.threadId).pipe(
        Stream.filter(
          (snapshot) =>
            snapshot?.stages.some((stage) => stage.id === "agent" && stage.status === "done") ===
            true,
        ),
        Stream.runHead,
      );
      const running = yield* threads.getThreadProjection(launched.threadId);
      assert.equal(running.runs[0]?.status, "starting");
      assert.equal((yield* tracker.get(launched.threadId))?.phase, "running");
      const sideChatId = yield* forkSideChat(threads, launched.threadId, "released-async-setup");
      assert.equal(
        (yield* threads.getThreadProjection(sideChatId)).thread.worktreePath,
        running.thread.worktreePath,
      );
      yield* Deferred.succeed(completion, { exitCode, durationMs: 1 });
      yield* tracker.stream(launched.threadId).pipe(
        Stream.filter((snapshot) => snapshot?.phase === "done"),
        Stream.runHead,
      );
      const settled = yield* tracker.get(launched.threadId);
      assert.equal(
        settled?.stages.find((stage) => stage.id === "setup-script")?.status,
        exitCode === 0 ? "done" : "failed",
      );
      assert.deepInclude(
        settled?.stages.find((stage) => stage.id === "submodules"),
        { status: "skipped", detail: "none" },
      );
      assert.equal(
        (yield* threads.getThreadProjection(launched.threadId)).runs[0]?.status,
        "starting",
      );
    }).pipe(Effect.provide(harness.layer));
  }),
);

it.effect.each(["origin/master"])(
  "refuses a worktree in a non-Git project before checking base %s",
  (baseRef) =>
    Effect.gen(function* () {
      const harness = makeHarness({
        git: { repositoryRoot: () => Effect.succeed(null) },
      });
      yield* Effect.gen(function* () {
        const launches = yield* ThreadLaunch.ThreadLaunchService;
        const result = yield* launches
          .checkWorktreeBase({
            projectId,
            workspaceStrategy: { type: "worktree", baseRef, startFromOrigin: true },
          })
          .pipe(Effect.result);
        assert.isTrue(Result.isFailure(result));
        if (Result.isFailure(result)) {
          assert.instanceOf(result.failure, ThreadLaunch.ThreadLaunchNotRepositoryError);
          assert.deepInclude(result.failure, {
            projectId,
            projectTitle: project.title,
            workspaceRoot: project.workspaceRoot,
          });
=======
        const winner = results.find(Exit.isSuccess);
        assert.isDefined(winner);
        const threadId = winner!.value.threadId;
        for (const result of results) {
          if (Exit.isSuccess(result)) {
            assert.equal(result.value.threadId, threadId);
            continue;
          }
          const error = Cause.findErrorOption(result.cause).pipe(Option.getOrThrow);
          assert.equal(error._tag, "ThreadLaunchError");
          const retried = yield* launches.launch(request);
          assert.equal(retried.threadId, threadId);
>>>>>>> upstream-sync-16aad1d166-upstream-renamed
        }

        const replayed = yield* launches.launch(request);
        assert.equal(replayed.threadId, threadId);

        const listed = yield* threads.listProjectThreads({
          projectId,
          includeSubagents: false,
        });
        assert.equal(listed.length, 1);
        const projection = yield* threads.getThreadProjection(threadId);
        assert.equal(projection.messages.length, 1);
        assert.equal(projection.runs.length, 1);
        yield* Deferred.await(setupEntered);
        assert.equal(fixture.setupCalls.length, 1);
        yield* Deferred.succeed(allowSetup, undefined);
        const settled = yield* preparationSettled(threadId);
        assert.equal(settled.runs[0]?.status, "starting");
      }).pipe(Effect.provide(fixture.layer));
    }),
  ),
);

it.live(
  "a client without a base can launch in a plain folder but must choose a branch in a Git repository",
  () =>
    withGitRepo("launch-check-project-", ({ tmp, repo }) =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem;
        const plain = (yield* Path.Path).join(tmp, "plain");
        yield* fs.makeDirectory(plain);
        const request = { projectId, workspaceStrategy: { type: "worktree" } } as const;
        const resolve = Effect.flatMap(ThreadLaunch.ThreadLaunchService, (launches) =>
          launches.resolveClientWorkspaceStrategy(request),
        );
        assert.deepEqual(
          yield* resolve.pipe(Effect.provide(makeLaunchFixture({ workspaceRoot: plain }).layer)),
          { type: "root" },
        );
        const error = yield* resolve.pipe(
          Effect.provide(makeLaunchFixture({ workspaceRoot: repo }).layer),
          Effect.flip,
        );
        assert.instanceOf(error, ThreadLaunch.ThreadLaunchBaseRefRequiredError);
        const selected = yield* Effect.flatMap(ThreadLaunch.ThreadLaunchService, (launches) =>
          launches.resolveClientWorkspaceStrategy({
            projectId,
            workspaceStrategy: {
              type: "worktree",
              plainProjectBaseRef: "release",
              repositories: [{ path: repo }],
            },
          }),
        ).pipe(Effect.provide(makeLaunchFixture({ workspaceRoot: tmp }).layer));
        assert.deepEqual(selected, {
          type: "worktree",
          baseRef: "release",
          repositories: [{ path: repo }],
        });
      }),
    ),
);

it.live("an agent's launch never starts work above the modes it asks for", () =>
  withGitRepo("launch-mode-ceiling-", ({ repo }) => {
    const fixture = makeLaunchFixture({ workspaceRoot: repo });
    return Effect.gen(function* () {
      const launches = yield* ThreadLaunch.ThreadLaunchService;
      const threads = yield* ThreadManagement.ThreadManagementService;
      const created = yield* launches.launch(
        launchInput({ command: "command:launch:narrowed-retry", thread: "thread:narrowed" }),
      );
      const failed = yield* launches
        .launch({
          ...launchInput({
            command: "command:launch:narrowed-retry",
            thread: "thread:narrowed",
            message: "Run this",
          }),
          runtimeMode: "approval-required",
          interactionMode: "plan",
          createdBy: "agent",
          creationSource: "mcp",
        })
        .pipe(Effect.flip);
      assert.equal(failed._tag, "ThreadLaunchError");
      if (failed._tag === "ThreadLaunchError") {
        assert.equal(failed.operation, "dispatch-message");
      }
      const projection = yield* threads.getThreadProjection(created.threadId);
      assert.equal(projection.runs.length, 0);
      assert.equal(projection.messages.length, 0);
    }).pipe(Effect.provide(fixture.layer));
  }),
);

it.live("a run asked for a result stores what its agent submits once it fits the schema", () =>
  withGitRepo("launch-output-schema-", ({ repo }) => {
    const fixture = makeLaunchFixture({ workspaceRoot: repo, runSetup: () => Effect.never });
    const outputSchema = {
      type: "object",
      properties: { verdict: { enum: ["merge", "fix-first"] } },
      required: ["verdict"],
    };
    return Effect.gen(function* () {
      const launches = yield* ThreadLaunch.ThreadLaunchService;
      const threads = yield* ThreadManagement.ThreadManagementService;
      const input = launchInput({
        command: "command:output:launch",
        thread: "thread:output",
        message: "Review it",
        workspace: { type: "worktree", baseRef: "main" },
      });
      const launched = yield* launches.launch({
        ...input,
        initialMessage: { ...input.initialMessage!, outputSchema },
      });
      const submit = (command: string, json: string) =>
        threads.submitRunOutput({
          threadId: launched.threadId,
          commandId: CommandId.make(command),
          json,
        });

      const rejected = yield* submit("command:output:bad", '{"verdict":"maybe"}').pipe(Effect.flip);
      assert.equal(rejected._tag, "ThreadManagementRunOutputRejectedError");
      const unparsed = yield* submit("command:output:text", "merge").pipe(Effect.flip);
      assert.include(unparsed.message, "not valid JSON");

      const accepted = yield* submit("command:output:good", '{"verdict":"merge","note":"kept"}');
      const stored = (yield* threads.getThreadProjection(launched.threadId)).runs.find(
        (run) => run.id === accepted.runId,
      );
      assert.deepStrictEqual(stored?.outputSchema, outputSchema);
      assert.deepStrictEqual(stored?.output?.value, { verdict: "merge", note: "kept" });

      // Asking for a structured result queues instead of steering into an active run.
      const next = yield* threads.sendToThread({
        projectId,
        commandId: CommandId.make("command:output:next"),
        threadId: launched.threadId,
        messageId: MessageId.make("message:output:next"),
        text: "Review it again",
        attachments: [],
        mode: "steer",
        outputSchema,
        createdBy: "agent",
        creationSource: "mcp",
      });
      assert.equal(next.delivery, "queued");
      assert.deepStrictEqual(next.run.outputSchema, outputSchema);
      assert.isUndefined(next.run.output);

      const unusable = yield* threads
        .sendToThread({
          projectId,
          commandId: CommandId.make("command:output:unusable"),
          threadId: launched.threadId,
          messageId: MessageId.make("message:output:unusable"),
          text: "Review it again",
          attachments: [],
          mode: "queue",
          outputSchema: { $ref: "#/$defs/Missing" },
          createdBy: "agent",
          creationSource: "mcp",
        })
        .pipe(Effect.result);
      assert.isTrue(Result.isFailure(unusable));
    }).pipe(Effect.provide(fixture.layer));
  }),
);

it.live(
  "a worktree launch runs setup scripts and layout commands only with full-access permission",
  () =>
    withGitRepo("launch-layout-auth-", ({ tmp, repo }) =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem;
        const path = yield* Path.Path;
        const ran = path.join(tmp, "ran");
        yield* fs.writeFileString(
          path.join(repo, "t3.json"),
          JSON.stringify({
            worktreeLayout: {
              create: `echo create >> "${ran}" && git worktree add -q -b "$T3_WORKTREE_BRANCH" "$T3_WORKTREE_PROJECT_PATH"`,
            },
          }),
        );
        const state: TaskFoldersTestState = {
          workspaceRoot: repo,
          trackedFolders: [],
          thread: null,
        };
        const layerGit = GitVcsDriver.layer.pipe(
          Layer.provideMerge(ServerConfig.layerTest(repo, { prefix: "t3-launch-layout-" })),
          Layer.provideMerge(Layer.mergeAll(NodeServices.layer, NodeCrypto.layer)),
        );
        const layerTaskFolders = layerTaskFoldersWithGit(state).pipe(
          Layer.provide(layerGit),
          Layer.orDie,
        );
        const readRan = fs.readFileString(ran).pipe(Effect.orElseSucceed(() => ""));

        yield* Effect.gen(function* () {
          yield* approveLayoutCommands;
          const fixture = makeLaunchFixture({
            workspaceRoot: repo,
            taskFolders: Layer.succeed(TaskFolders.TaskFolders, yield* TaskFolders.TaskFolders),
          });
          yield* Effect.gen(function* () {
            const launches = yield* ThreadLaunch.ThreadLaunchService;
            const threads = yield* ThreadManagement.ThreadManagementService;

            // Link below full access is refused before running the layout command.
            const limitedLink = yield* launches.launch({
              ...launchInput({
                command: "launch:limited-link",
                thread: "thread:limited-link",
                message: "Start",
                workspace: { type: "worktree", baseRef: "main", branch: "feature/limited-link" },
              }),
              createdBy: "agent",
              creationSource: "mcp",
              linkOrigin: {
                sessionId: "mcp-session:linked",
                label: "Linked laptop",
                access: "auto-accept-edits",
              },
            });
            const limitedResult = yield* preparationSettled(limitedLink.threadId);
            assert.equal(limitedResult.runs[0]?.status, "failed");
            assert.isNull(limitedResult.thread.worktreePath);
            assert.equal(yield* readRan, "");

            // Agent asker below full access is also refused even when requesting full-access child.
            const askerId = ThreadId.make("thread:asker-auto");
            yield* threads.dispatch({
              type: "thread.create",
              commandId: CommandId.make("asker:auto"),
              threadId: askerId,
              projectId,
              title: "Asker",
              modelSelection,
              runtimeMode: "auto",
              interactionMode: "default",
              branch: null,
              worktreePath: null,
              createdBy: "user",
              creationSource: "web",
            });
            const belowInput = launchInput({
              command: "launch:below-asker",
              thread: "thread:below-asker",
              message: "Start",
              workspace: { type: "worktree", baseRef: "main", branch: "feature/below-asker" },
            });
            const below = yield* launches.launch({
              ...belowInput,
              initialMessage: { ...belowInput.initialMessage!, senderThreadId: askerId },
              createdBy: "agent",
              creationSource: "mcp",
            });
            assert.equal((yield* preparationSettled(below.threadId)).runs[0]?.status, "failed");
            assert.equal(yield* readRan, "");

            // Full-access link runs both the approved layout command and setup script.
            const full = yield* launches.launch({
              ...launchInput({
                command: "launch:full",
                thread: "thread:full",
                message: "Start",
                workspace: { type: "worktree", baseRef: "main", branch: "feature/full" },
              }),
              createdBy: "agent",
              creationSource: "mcp",
              linkOrigin: {
                sessionId: "mcp-session:linked",
                label: "Linked laptop",
                access: "full-access",
              },
            });
            const fullSettled = yield* preparationSettled(full.threadId);
            assert.equal(fullSettled.runs[0]?.status, "starting");
            assert.equal(yield* readRan, "create\n");
            assert.equal(fixture.setupCalls.length, 1);
          }).pipe(Effect.provide(fixture.layer));
        }).pipe(Effect.provide(layerTaskFolders));
      }),
    ),
);

it.live("a plain worktree checkout skips project setup scripts for links below full access", () =>
  withGitRepo("launch-plain-setup-auth-", ({ repo }) => {
    const fixture = makeLaunchFixture({ workspaceRoot: repo });
    return Effect.gen(function* () {
      const launches = yield* ThreadLaunch.ThreadLaunchService;
      const limited = yield* launches.launch({
        ...launchInput({
          command: "launch:plain-limited",
          thread: "thread:plain-limited",
          message: "Start",
          workspace: { type: "worktree", baseRef: "main", branch: "feature/plain-limited" },
        }),
        createdBy: "agent",
        creationSource: "mcp",
        linkOrigin: {
          sessionId: "mcp-session:linked",
          label: "Linked laptop",
          access: "auto-accept-edits",
        },
      });
      assert.equal((yield* preparationSettled(limited.threadId)).runs[0]?.status, "starting");
      assert.equal(fixture.setupCalls.length, 0);

      const full = yield* launches.launch({
        ...launchInput({
          command: "launch:plain-full",
          thread: "thread:plain-full",
          message: "Start",
          workspace: { type: "worktree", baseRef: "main", branch: "feature/plain-full" },
        }),
        createdBy: "agent",
        creationSource: "mcp",
        linkOrigin: {
          sessionId: "mcp-session:linked",
          label: "Linked laptop",
          access: "full-access",
        },
      });
      assert.equal((yield* preparationSettled(full.threadId)).runs[0]?.status, "starting");
      assert.equal(fixture.setupCalls.length, 1);
    }).pipe(Effect.provide(fixture.layer));
  }),
);

it.live(
  "cancels tracked worktree setup before provider work is released and cleans up the worktree",
  () =>
    withGitRepo("launch-cancel-setup-", ({ repo, git }) =>
      Effect.gen(function* () {
        const setupEntered = yield* Deferred.make<void>();
        const fixture = makeLaunchFixture({
          workspaceRoot: repo,
          runSetup: () =>
            Deferred.succeed(setupEntered, undefined).pipe(Effect.andThen(Effect.never)),
        });
        yield* Effect.gen(function* () {
          const launches = yield* ThreadLaunch.ThreadLaunchService;
          const tracker = yield* WorktreeSetupTracker.WorktreeSetupTracker;
          const threads = yield* ThreadManagement.ThreadManagementService;
          const outbox = yield* EffectOutbox.EffectOutboxV2;
          const input = launchInput({
            command: "command:launch:cancel-setup",
            thread: "thread:cancel-setup",
            message: "Start",
            workspace: { type: "worktree", baseRef: "main" },
          });
          const launched = yield* launches.launch(input);
          yield* Deferred.await(setupEntered);
          assert.equal((yield* tracker.get(launched.threadId))?.phase, "running");
          assert.isTrue(yield* tracker.cancel(launched.threadId));
          assert.equal((yield* tracker.get(launched.threadId))?.phase, "cancelled");
          const projection = yield* threads.getThreadProjection(launched.threadId);
          assert.equal(projection.runs[0]?.status, "failed");
          assert.isNull(projection.thread.worktreePath);
          assert.isEmpty(
            yield* outbox.listByCommandId(CommandId.make(`${input.commandId}:release`)),
          );
          assert.notInclude(yield* git.listLocalBranchNames(repo), "generated-branch");
        }).pipe(Effect.provide(fixture.layer));
      }),
    ),
);

it.live("refuses a new worktree whose explicit branch already exists", () =>
  withGitRepo("launch-branch-exists-", ({ tmp, repo, git }) =>
    Effect.gen(function* () {
      const temporaryBranch = "t3code/0b5e7a1c-3f2d-4e8a-9b6c-1d2e3f4a5b6c";
      const command = (args: ReadonlyArray<string>) =>
        git.execute({ operation: "launch-test", cwd: repo, args });
      yield* command(["branch", "feature/idle"]);
      yield* command(["branch", temporaryBranch]);
      yield* command(["tag", "refs/heads/feature/tagged"]);
      yield* command(["worktree", "add", "-b", "feature/taken", `${tmp}/taken`]);

      const fixture = makeLaunchFixture({ workspaceRoot: repo });
      yield* Effect.gen(function* () {
        const launches = yield* ThreadLaunch.ThreadLaunchService;
        const check = (branch: string, baseRef = "main") =>
          launches
            .checkWorktreeBase({
              projectId,
              workspaceStrategy: { type: "worktree", baseRef, branch },
            })
            .pipe(
              Effect.match({
                onSuccess: () => [branch, "accepted"],
                onFailure: (error) => [branch, error._tag],
              }),
            );
        assert.deepEqual(
          yield* Effect.forEach(
            ["feature/idle", "feature/taken", temporaryBranch, "feature/fresh", "feature/tagged"],
            (branch) => check(branch),
          ),
          [
            ["feature/idle", "ThreadLaunchBranchExistsError"],
            ["feature/taken", "ThreadLaunchBranchExistsError"],
            [temporaryBranch, "ThreadLaunchBranchExistsError"],
            ["feature/fresh", "accepted"],
            ["feature/tagged", "accepted"],
          ],
        );
        assert.deepEqual(yield* check("feature/taken", ":/initial"), [
          "feature/taken",
          "ThreadLaunchBranchExistsError",
        ]);
      }).pipe(Effect.provide(fixture.layer));
    }),
  ),
);

it.live(
  "a worktree child of a thread at the root of a plain folder with more than 8 repositories gets a checkout",
  () =>
    withGitRepo("launch-child-many-repos-", ({ tmp, git }) =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem;
        const path = yield* Path.Path;
        const umbrella = path.join(tmp, "umbrella");
        const repositories = Array.from({ length: 9 }, (_, index) =>
          path.join(umbrella, `repo${index + 1}`),
        );
        for (const repository of repositories) {
          yield* fs.makeDirectory(repository, { recursive: true });
          for (const args of [
            ["init", "-b", "main"],
            ["config", "user.email", "launch@example.test"],
            ["config", "user.name", "Launch"],
            ["commit", "--allow-empty", "-m", "initial"],
          ]) {
            yield* git.execute({ operation: "launch-test", cwd: repository, args });
          }
        }
        const state: TaskFoldersTestState = {
          workspaceRoot: umbrella,
          trackedFolders: repositories.map((repository) => ({
            path: repository,
            name: path.basename(repository),
          })),
          thread: null,
        };
        const layerGit = GitVcsDriver.layer.pipe(
          Layer.provideMerge(ServerConfig.layerTest(umbrella, { prefix: "t3-launch-many-" })),
          Layer.provideMerge(Layer.mergeAll(NodeServices.layer, NodeCrypto.layer)),
        );
        const layerTaskFolders = layerTaskFoldersWithGit(state).pipe(
          Layer.provide(layerGit),
          Layer.orDie,
        );

        yield* Effect.gen(function* () {
          const fixture = makeLaunchFixture({
            workspaceRoot: umbrella,
            taskFolders: Layer.succeed(TaskFolders.TaskFolders, yield* TaskFolders.TaskFolders),
          });
          yield* Effect.gen(function* () {
            const launches = yield* ThreadLaunch.ThreadLaunchService;
            // delegate_task has no way to name repositories, so a parent at the project root
            // must still get a worktree child that holds some of them.
            const exit = yield* Effect.exit(
              launches.childWorktreeRepositories({ projectId, parentWorktreePath: null }),
            );
            assert.isTrue(Exit.isSuccess(exit), String(exit));
            assert.deepStrictEqual(
              Exit.isSuccess(exit) ? exit.value?.map((repository) => repository.path) : null,
              repositories,
            );
            // A layout command chooses its own checkouts from an empty selection.
            yield* fs.writeFileString(
              path.join(umbrella, "t3.json"),
              JSON.stringify({ worktreeLayout: { create: "true" } }),
            );
            assert.isUndefined(
              yield* launches.childWorktreeRepositories({ projectId, parentWorktreePath: null }),
            );
          }).pipe(Effect.provide(fixture.layer));
        }).pipe(Effect.provide(layerTaskFolders));
      }),
    ),
);

it.live(
  "a worktree child of a root thread with more than 8 discovered repositories skips a broken one",
  () =>
    withGitRepo("launch-child-broken-", ({ tmp, git }) =>
      Effect.gen(function* () {
        const count = 9;
        const fs = yield* FileSystem.FileSystem;
        const path = yield* Path.Path;
        const umbrella = path.join(tmp, "umbrella");
        const repositories = Array.from({ length: count }, (_, index) =>
          path.join(umbrella, `repo${index + 1}`),
        );
        for (const repository of repositories) {
          yield* fs.makeDirectory(repository, { recursive: true });
          for (const args of [
            ["init", "-b", "main"],
            ["config", "user.email", "launch@example.test"],
            ["config", "user.name", "Launch"],
            ["commit", "--allow-empty", "-m", "initial"],
          ]) {
            yield* git.execute({ operation: "launch-test", cwd: repository, args });
          }
        }
        // Make one auto-discovered nested repository unable to create a worktree.
        yield* fs.writeFileString(path.join(repositories.at(-1)!, ".git", "worktrees"), "");
        const state: TaskFoldersTestState = {
          workspaceRoot: umbrella,
          trackedFolders: [],
          thread: null,
        };
        const layerGit = GitVcsDriver.layer.pipe(
          Layer.provideMerge(ServerConfig.layerTest(umbrella, { prefix: "t3-launch-broken-" })),
          Layer.provideMerge(Layer.mergeAll(NodeServices.layer, NodeCrypto.layer)),
        );
        const layerTaskFolders = layerTaskFoldersWithGit(state).pipe(
          Layer.provide(layerGit),
          Layer.orDie,
        );

        yield* Effect.gen(function* () {
          const taskFolders = yield* TaskFolders.TaskFolders;
          const fixture = makeLaunchFixture({
            workspaceRoot: umbrella,
            taskFolders: Layer.succeed(TaskFolders.TaskFolders, taskFolders),
          });
          yield* Effect.gen(function* () {
            const launches = yield* ThreadLaunch.ThreadLaunchService;
            const childRepositories = yield* launches.childWorktreeRepositories({
              projectId,
              parentWorktreePath: null,
            });
            const launched = yield* launches.launch({
              ...launchInput({
                command: "launch:child-broken",
                thread: "thread:child-broken",
                message: "Start",
                workspace: {
                  type: "worktree",
                  baseRef: "HEAD",
                  // As delegate_task passes them for a parent at the project root.
                  ...(childRepositories === undefined
                    ? {}
                    : { repositories: childRepositories, discoveredOptional: true }),
                },
              }),
              createdBy: "agent",
              creationSource: "mcp",
            });
            const settled = yield* preparationSettled(launched.threadId);
            assert.equal(settled.runs[0]?.status, "starting");
            const worktreePath = settled.thread.worktreePath;
            assert(worktreePath !== null);
            const createdFolder = yield* taskFolders.find(worktreePath);
            assert.lengthOf(createdFolder?.repositories ?? [], count - 1);
          }).pipe(Effect.provide(fixture.layer));
        }).pipe(Effect.provide(layerTaskFolders));
      }),
    ),
);
