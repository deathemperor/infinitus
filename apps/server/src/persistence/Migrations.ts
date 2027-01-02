import * as HostProcess from "@infinitus/shared/HostProcess";
import * as NodeSqliteClient from "@infinitus/shared/nodeSqliteClient";
import * as Migrator from "effect/sql/Migrator";
import * as Effect from "effect/Effect";
import * as SqlClient from "effect/sql/SqlClient";
import * as SqlError from "effect/sql/SqlError";
import * as Option from "effect/Option";
import * as ChildProcess from "effect/process/ChildProcess";
import * as ChildProcessSpawner from "effect/process/ChildProcessSpawner";
import * as Ref from "effect/Ref";
import * as CliError from "effect/cli/CliError";
import * as DatabaseMigrationProgress from "./DatabaseMigrationProgress.ts";
import {
  DATABASE_MIGRATIONS_FINISHED_MESSAGE,
  DATABASE_MIGRATIONS_STARTED_MESSAGE,
  formatDatabaseMigrationProgress,
} from "@infinitus/shared/databaseMigrationLog";
import { PRODUCT_NAME } from "@infinitus/shared/productName";

const migrationEntries = [
  [1, "OrchestrationEvents", () => import("./Migrations/001_OrchestrationEvents.ts")],
  [
    2,
    "OrchestrationCommandReceipts",
    () => import("./Migrations/002_OrchestrationCommandReceipts.ts"),
  ],
  [3, "CheckpointDiffBlobs", () => import("./Migrations/003_CheckpointDiffBlobs.ts")],
  [4, "ProviderSessionRuntime", () => import("./Migrations/004_ProviderSessionRuntime.ts")],
  [5, "Projections", () => import("./Migrations/005_Projections.ts")],
  [
    6,
    "ProjectionThreadSessionRuntimeModeColumns",
    () => import("./Migrations/006_ProjectionThreadSessionRuntimeModeColumns.ts"),
  ],
  [
    7,
    "ProjectionThreadMessageAttachments",
    () => import("./Migrations/007_ProjectionThreadMessageAttachments.ts"),
  ],
  [
    8,
    "ProjectionThreadActivitySequence",
    () => import("./Migrations/008_ProjectionThreadActivitySequence.ts"),
  ],
  [9, "ProviderSessionRuntimeMode", () => import("./Migrations/009_ProviderSessionRuntimeMode.ts")],
  [
    10,
    "ProjectionThreadsRuntimeMode",
    () => import("./Migrations/010_ProjectionThreadsRuntimeMode.ts"),
  ],
  [
    11,
    "OrchestrationThreadCreatedRuntimeMode",
    () => import("./Migrations/011_OrchestrationThreadCreatedRuntimeMode.ts"),
  ],
  [
    12,
    "ProjectionThreadsInteractionMode",
    () => import("./Migrations/012_ProjectionThreadsInteractionMode.ts"),
  ],
  [
    13,
    "ProjectionThreadProposedPlans",
    () => import("./Migrations/013_ProjectionThreadProposedPlans.ts"),
  ],
  [
    14,
    "ProjectionThreadProposedPlanImplementation",
    () => import("./Migrations/014_ProjectionThreadProposedPlanImplementation.ts"),
  ],
  [
    15,
    "ProjectionTurnsSourceProposedPlan",
    () => import("./Migrations/015_ProjectionTurnsSourceProposedPlan.ts"),
  ],
  [
    16,
    "CanonicalizeModelSelections",
    () => import("./Migrations/016_CanonicalizeModelSelections.ts"),
  ],
  [
    17,
    "ProjectionThreadsArchivedAt",
    () => import("./Migrations/017_ProjectionThreadsArchivedAt.ts"),
  ],
  [
    18,
    "ProjectionThreadsArchivedAtIndex",
    () => import("./Migrations/018_ProjectionThreadsArchivedAtIndex.ts"),
  ],
  [
    19,
    "ProjectionSnapshotLookupIndexes",
    () => import("./Migrations/019_ProjectionSnapshotLookupIndexes.ts"),
  ],
  [20, "AuthAccessManagement", () => import("./Migrations/020_AuthAccessManagement.ts")],
  [21, "AuthSessionClientMetadata", () => import("./Migrations/021_AuthSessionClientMetadata.ts")],
  [
    22,
    "AuthSessionLastConnectedAt",
    () => import("./Migrations/022_AuthSessionLastConnectedAt.ts"),
  ],
  [
    23,
    "ProjectionThreadShellSummary",
    () => import("./Migrations/023_ProjectionThreadShellSummary.ts"),
  ],
  [
    24,
    "BackfillProjectionThreadShellSummary",
    () => import("./Migrations/024_BackfillProjectionThreadShellSummary.ts"),
  ],
  [
    25,
    "CleanupInvalidProjectionPendingApprovals",
    () => import("./Migrations/025_CleanupInvalidProjectionPendingApprovals.ts"),
  ],
  [
    26,
    "CanonicalizeModelSelectionOptions",
    () => import("./Migrations/026_CanonicalizeModelSelectionOptions.ts"),
  ],
  [
    27,
    "ProviderSessionRuntimeInstanceId",
    () => import("./Migrations/027_ProviderSessionRuntimeInstanceId.ts"),
  ],
  [
    28,
    "ProjectionThreadSessionInstanceId",
    () => import("./Migrations/028_ProjectionThreadSessionInstanceId.ts"),
  ],
  [
    29,
    "ProjectionThreadDetailOrderingIndexes",
    () => import("./Migrations/029_ProjectionThreadDetailOrderingIndexes.ts"),
  ],
  [
    30,
    "ProjectionThreadShellArchiveIndexes",
    () => import("./Migrations/030_ProjectionThreadShellArchiveIndexes.ts"),
  ],
  [31, "AuthAuthorizationScopes", () => import("./Migrations/031_AuthAuthorizationScopes.ts")],
  [
    32,
    "AuthPairingProofKeyThumbprint",
    () => import("./Migrations/032_AuthPairingProofKeyThumbprint.ts"),
  ],
  [33, "ProjectionThreadsSettled", () => import("./Migrations/033_ProjectionThreadsSettled.ts")],
  [34, "ProjectionThreadsSnoozed", () => import("./Migrations/034_ProjectionThreadsSnoozed.ts")],
  [
    35,
    "ProjectionThreadTitleRegeneration",
    () => import("./Migrations/035_ProjectionThreadTitleRegeneration.ts"),
  ],
  [36, "ProjectionThreadsPinned", () => import("./Migrations/036_ProjectionThreadsPinned.ts")],
  [
    37,
    "ProjectionTurnsKeysetIndex",
    () => import("./Migrations/037_ProjectionTurnsKeysetIndex.ts"),
  ],
  [
    38,
    "ProjectionThreadsPinOrderKey",
    () => import("./Migrations/038_ProjectionThreadsPinOrderKey.ts"),
  ],
  [
    39,
    "ProjectionProjectsDefaultThreadEnvMode",
    () => import("./Migrations/039_ProjectionProjectsDefaultThreadEnvMode.ts"),
  ],
  [
    40,
    "ProjectionProjectFaviconPath",
    () => import("./Migrations/040_ProjectionProjectFaviconPath.ts"),
  ],
  [
    41,
    "AuthSessionClientConnection",
    () => import("./Migrations/041_AuthSessionClientConnection.ts"),
  ],
  [
    42,
    "ProjectionThreadLinkedPullRequest",
    () => import("./Migrations/042_ProjectionThreadLinkedPullRequest.ts"),
  ],
  [
    43,
    "ProjectionThreadsUnsettledAt",
    () => import("./Migrations/043_ProjectionThreadsUnsettledAt.ts"),
  ],
  [
    44,
    "ClearAutomaticProjectModelDefaults",
    () => import("./Migrations/044_ClearAutomaticProjectModelDefaults.ts"),
  ],
  [
    45,
    "ProjectionProjectsAutoPull",
    () => import("./Migrations/045_ProjectionProjectsAutoPull.ts"),
  ],
  [
    46,
    "RepairAutomaticSettlementTimestamps",
    () => import("./Migrations/046_RepairAutomaticSettlementTimestamps.ts"),
  ],
  [47, "ProjectionProjectIcon", () => import("./Migrations/047_ProjectionProjectIcon.ts")],
  [
    48,
    "ProjectionThreadBranchPullRequest",
    () => import("./Migrations/048_ProjectionThreadBranchPullRequest.ts"),
  ],
  [
    49,
    "ProjectionThreadsActiveOrderKey",
    () => import("./Migrations/049_ProjectionThreadsActiveOrderKey.ts"),
  ],
  [
    50,
    "ProjectionThreadPullRequests",
    () => import("./Migrations/050_ProjectionThreadPullRequests.ts"),
  ],
  [
    51,
    "ProjectionThreadQueuedTurns",
    () => import("./Migrations/051_ProjectionThreadQueuedTurns.ts"),
  ],
  [52, "ProjectionThreadsBabysit", () => import("./Migrations/052_ProjectionThreadsBabysit.ts")],
  [53, "ProjectionThreadsSideOf", () => import("./Migrations/053_ProjectionThreadsSideOf.ts")],
  [54, "ProjectionThreadsGroupId", () => import("./Migrations/054_ProjectionThreadsGroupId.ts")],
  [
    55,
    "ProjectionThreadSessionsStatusReason",
    () => import("./Migrations/055_ProjectionThreadSessionsStatusReason.ts"),
  ],
  [56, "ProjectionTurnUsage", () => import("./Migrations/056_ProjectionTurnUsage.ts")],
  [
    57,
    "ProjectionThreadsUsageBaseline",
    () => import("./Migrations/057_ProjectionThreadsUsageBaseline.ts"),
  ],
  [
    58,
    "ProjectionThreadMessageContext",
    () => import("./Migrations/058_ProjectionThreadMessageContext.ts"),
  ],
  [
    59,
    "ProjectionThreadQueuedTurnsContext",
    () => import("./Migrations/059_ProjectionThreadQueuedTurnsContext.ts"),
  ],
  [
    60,
    "ProjectionTurnUsageCompletedAtIndex",
    () => import("./Migrations/060_ProjectionTurnUsageCompletedAtIndex.ts"),
  ],
  [
    61,
    "ProjectionThreadTitleState",
    () => import("./Migrations/061_ProjectionThreadTitleState.ts"),
  ],
  [
    62,
    "ProjectionThreadQueuedTurnsSendAt",
    () => import("./Migrations/062_ProjectionThreadQueuedTurnsSendAt.ts"),
  ],
  [63, "PullRequestFilesViewed", () => import("./Migrations/063_PullRequestFilesViewed.ts")],
  [
    64,
    "ProjectionThreadsAutoSettleDisabledAt",
    () => import("./Migrations/064_ProjectionThreadsAutoSettleDisabledAt.ts"),
  ],
  // Upstream's 55-61, renumbered after the fork's own 51-64 (INFINITUS.md). Upstream's
  // reconcileV2PreviewMigration (OrchestrationV2 released as 53 and 54 in its previews)
  // is not carried: no fork database ever recorded those, and 53 and 54 are taken here.
  // Preserve this migration's schema. Future V2 schema changes need new migrations.
  [65, "OrchestrationV2", () => import("./Migrations/065_OrchestrationV2.ts")],
  [
    66,
    "RemoveRedundantProjectionIndexes",
    () => import("./Migrations/066_RemoveRedundantProjectionIndexes.ts"),
  ],
  [67, "ScheduledTaskWebhooks", () => import("./Migrations/067_ScheduledTaskWebhooks.ts")],
  [68, "WebhookRelayDeliveries", () => import("./Migrations/068_WebhookRelayDeliveries.ts")],
  [69, "McpAppModelContext", () => import("./Migrations/069_McpAppModelContext.ts")],
  [
    70,
    "ThreadSnapshotWindowIndexes",
    () => import("./Migrations/070_ThreadSnapshotWindowIndexes.ts"),
  ],
  [71, "PullRequestReviewGuides", () => import("./Migrations/071_PullRequestReviewGuides.ts")],
  // Upstream's 62-69, renumbered after the fork's own range like the V2 migrations above.
  [72, "ThreadFailureLookupIndex", () => import("./Migrations/072_ThreadFailureLookupIndex.ts")],
  [73, "DropUnusedV1Projections", () => import("./Migrations/073_DropUnusedV1Projections.ts")],
  [
    74,
    "CanonicalizeThreadPullRequestLinks",
    () => import("./Migrations/074_CanonicalizeThreadPullRequestLinks.ts"),
  ],
  [75, "CodexUsageNativeTurnIndex", () => import("./Migrations/075_CodexUsageNativeTurnIndex.ts")],
  [
    76,
    "RepairClientSettlementTimestamps",
    () => import("./Migrations/076_RepairClientSettlementTimestamps.ts"),
  ],
  [77, "WebhookDedupe", () => import("./Migrations/077_WebhookDedupe.ts")],
  [78, "ShellStopRequestIndex", () => import("./Migrations/078_ShellStopRequestIndex.ts")],
  [79, "ThreadMessageSearch", () => import("./Migrations/079_ThreadMessageSearch.ts")],
  // Upstream's 70-77, renumbered after the fork's 79.
  [80, "PeerLinks", () => import("./Migrations/080_PeerLinks.ts")],
  [81, "PeerLinkFence", () => import("./Migrations/081_PeerLinkFence.ts")],
  [82, "WaitingLinkRequestIndex", () => import("./Migrations/082_WaitingLinkRequestIndex.ts")],
  [83, "ActiveTurnItemIndexes", () => import("./Migrations/083_ActiveTurnItemIndexes.ts")],
  [
    84,
    "ExcludeAttachmentPlaceholdersFromSearch",
    () => import("./Migrations/084_ExcludeAttachmentPlaceholdersFromSearch.ts"),
  ],
  [85, "SubagentDeliveryState", () => import("./Migrations/085_SubagentDeliveryState.ts")],
  [
    86,
    "ProjectionProjectsPinArchive",
    () => import("./Migrations/086_ProjectionProjectsPinArchive.ts"),
  ],
  [
    87,
    "RepairBooleanSettledOverride",
    () => import("./Migrations/087_RepairBooleanSettledOverride.ts"),
  ],
  // Upstream's 78-79, renumbered after the fork's 87.
  [
    88,
    "DropOrchestrationEventCorrelationIndex",
    () => import("./Migrations/088_DropOrchestrationEventCorrelationIndex.ts"),
  ],
  [89, "DelegatedRecoveryIndexes", () => import("./Migrations/089_DelegatedRecoveryIndexes.ts")],
  // Upstream's 80, renumbered after the fork's 89.
  [90, "ScheduledTaskThreadMode", () => import("./Migrations/090_ScheduledTaskThreadMode.ts")],
  // Upstream's 81-91, renumbered after the fork's 90.
  [
    91,
    "ProjectionMessageSearchText",
    () => import("./Migrations/091_ProjectionMessageSearchText.ts"),
  ],
  [92, "TurnItemConversationIndex", () => import("./Migrations/092_TurnItemConversationIndex.ts")],
  [93, "CommandReadIndexes", () => import("./Migrations/093_CommandReadIndexes.ts")],
  [94, "LastExecutedRunIndex", () => import("./Migrations/094_LastExecutedRunIndex.ts")],
  [95, "TurnItemCounts", () => import("./Migrations/095_TurnItemCounts.ts")],
  [96, "QueuedTurnInputIndex", () => import("./Migrations/096_QueuedTurnInputIndex.ts")],
  [
    97,
    "ProjectionProjectsCustomTitle",
    () => import("./Migrations/097_ProjectionProjectsCustomTitle.ts"),
  ],
  [98, "TurnItemTypeStatusIndex", () => import("./Migrations/098_TurnItemTypeStatusIndex.ts")],
  [99, "ShellThreadReadIndexes", () => import("./Migrations/099_ShellThreadReadIndexes.ts")],
  [100, "AuthConnectDevices", () => import("./Migrations/100_AuthConnectDevices.ts")],
  [101, "AuthConnectDeniedRequests", () => import("./Migrations/101_AuthConnectDeniedRequests.ts")],
  [
    102,
    "QueuedTurnInputIndexJsonValid",
    () => import("./Migrations/102_QueuedTurnInputIndexJsonValid.ts"),
  ],
  [103, "ProviderTurnAttemptIndex", () => import("./Migrations/103_ProviderTurnAttemptIndex.ts")],
  [
    104,
    "TurnItemMessageOrdinalIndex",
    () => import("./Migrations/104_TurnItemMessageOrdinalIndex.ts"),
  ],
  [105, "TurnItemInlineWorkOutput", () => import("./Migrations/105_TurnItemInlineWorkOutput.ts")],
  [
    106,
    "RepairStaleTitleRegeneration",
    () => import("./Migrations/106_RepairStaleTitleRegeneration.ts"),
  ],
  // Upstream's 97-102, renumbered after the fork's 106.
  [107, "IssueTrackerBindings", () => import("./Migrations/107_IssueTrackerBindings.ts")],
  [108, "ActiveShellIndexIndexes", () => import("./Migrations/108_ActiveShellIndexIndexes.ts")],
  [109, "BackgroundRecoveryIndexes", () => import("./Migrations/109_BackgroundRecoveryIndexes.ts")],
  [110, "TurnStartReadIndexes", () => import("./Migrations/110_TurnStartReadIndexes.ts")],
  [111, "DelegatedTaskReadIndexes", () => import("./Migrations/111_DelegatedTaskReadIndexes.ts")],
  [112, "ThreadItemCounts", () => import("./Migrations/112_ThreadItemCounts.ts")],
  // Upstream's 103-119, renumbered after the fork's 112.
  [
    113,
    "IssueTrackerAdditionalScopes",
    () => import("./Migrations/113_IssueTrackerAdditionalScopes.ts"),
  ],
  [
    114,
    "ProjectionProjectsTrackedFolders",
    () => import("./Migrations/114_ProjectionProjectsTrackedFolders.ts"),
  ],
  [115, "TaskFolders", () => import("./Migrations/115_TaskFolders.ts")],
  [116, "WorktreePathKeyIndex", () => import("./Migrations/116_WorktreePathKeyIndex.ts")],
  [117, "DeferredSlashCommandIndex", () => import("./Migrations/117_DeferredSlashCommandIndex.ts")],
  [118, "AgentFeedback", () => import("./Migrations/118_AgentFeedback.ts")],
  [119, "IssueTrackerAccounts", () => import("./Migrations/119_IssueTrackerAccounts.ts")],
  [120, "Workflows", () => import("./Migrations/120_Workflows.ts")],
  [121, "SupersededRunAttemptIndex", () => import("./Migrations/121_SupersededRunAttemptIndex.ts")],
  [122, "LayoutCommandApprovals", () => import("./Migrations/122_LayoutCommandApprovals.ts")],
  [123, "WorkflowSkippedRuns", () => import("./Migrations/123_WorkflowSkippedRuns.ts")],
  [124, "WorkflowRunIndexes", () => import("./Migrations/124_WorkflowRunIndexes.ts")],
  [125, "WorkflowRunTags", () => import("./Migrations/125_WorkflowRunTags.ts")],
  [126, "ForkHistoryMembership", () => import("./Migrations/126_ForkHistoryMembership.ts")],
  [127, "WorkflowMailSender", () => import("./Migrations/127_WorkflowMailSender.ts")],
  [128, "WorkflowPools", () => import("./Migrations/128_WorkflowPools.ts")],
  [129, "WorkflowRunSubject", () => import("./Migrations/129_WorkflowRunSubject.ts")],
  // Upstream's 120-130, renumbered after the fork's 129.
  [
    130,
    "PeerLinkReachabilityErrors",
    () => import("./Migrations/130_PeerLinkReachabilityErrors.ts"),
  ],
  [131, "AgentFeedbackErrorCode", () => import("./Migrations/131_AgentFeedbackErrorCode.ts")],
  [132, "WorkflowOpenedRunReceipts", () => import("./Migrations/132_WorkflowOpenedRunReceipts.ts")],
  [133, "WorkflowRunTagIndex", () => import("./Migrations/133_WorkflowRunTagIndex.ts")],
  [134, "PullRequestThreadIndex", () => import("./Migrations/134_PullRequestThreadIndex.ts")],
  [
    135,
    "WorkflowRunReferenceLookup",
    () => import("./Migrations/135_WorkflowRunReferenceLookup.ts"),
  ],
  [
    136,
    "ScheduledTaskPendingOutcome",
    () => import("./Migrations/136_ScheduledTaskPendingOutcome.ts"),
  ],
  [137, "ScheduledRunPromptIndex", () => import("./Migrations/137_ScheduledRunPromptIndex.ts")],
  [
    138,
    "RunRestartContinuationIndex",
    () => import("./Migrations/138_RunRestartContinuationIndex.ts"),
  ],
  [139, "PendingSettleScripts", () => import("./Migrations/139_PendingSettleScripts.ts")],
  [140, "CleanMessageSearchIndex", () => import("./Migrations/140_CleanMessageSearchIndex.ts")],
  // Upstream's 131-135, renumbered after the fork's 140.
  [141, "WorkflowRunResultPreviews", () => import("./Migrations/141_WorkflowRunResultPreviews.ts")],
  [
    142,
    "DropCommandReceiptSequenceIndex",
    () => import("./Migrations/142_DropCommandReceiptSequenceIndex.ts"),
  ],
  [
    143,
    "StripStoredToolOutputImageBytes",
    () => import("./Migrations/143_StripStoredToolOutputImageBytes.ts"),
  ],
  [
    144,
    "RefreshLinkLabelSearchText",
    () => import("./Migrations/144_RefreshLinkLabelSearchText.ts"),
  ],
  [145, "ScheduledTaskGateScript", () => import("./Migrations/145_ScheduledTaskGateScript.ts")],
  // Upstream's 136-164, renumbered after the fork's 145.
  [
    146,
    "DropUnusedNodeAndTurnItemIndexes",
    () => import("./Migrations/146_DropUnusedNodeAndTurnItemIndexes.ts"),
  ],
  [147, "EffectClaimIndex", () => import("./Migrations/147_EffectClaimIndex.ts")],
  [
    148,
    "ActiveShellIndexDelegatedFrom",
    () => import("./Migrations/148_ActiveShellIndexDelegatedFrom.ts"),
  ],
  [
    149,
    "TurnItemFoldPlanningIndexes",
    () => import("./Migrations/149_TurnItemFoldPlanningIndexes.ts"),
  ],
  [150, "LimitRecoveryWakeIndex", () => import("./Migrations/150_LimitRecoveryWakeIndex.ts")],
  [151, "PendingHandoffIndex", () => import("./Migrations/151_PendingHandoffIndex.ts")],
  [152, "ThreadWorktreeLookupIndex", () => import("./Migrations/152_ThreadWorktreeLookupIndex.ts")],
  [153, "IssueThreadIndex", () => import("./Migrations/153_IssueThreadIndex.ts")],
  [154, "ScheduledTaskSendMode", () => import("./Migrations/154_ScheduledTaskSendMode.ts")],
  [
    155,
    "SubagentResultTransferIndex",
    () => import("./Migrations/155_SubagentResultTransferIndex.ts"),
  ],
  [156, "EffectOutboxPruneIndex", () => import("./Migrations/156_EffectOutboxPruneIndex.ts")],
  [157, "WorkflowStepThreadIndex", () => import("./Migrations/157_WorkflowStepThreadIndex.ts")],
  [158, "HomeWidgets", () => import("./Migrations/158_HomeWidgets.ts")],
  [
    159,
    "HomeWidgetInlineWorkOutput",
    () => import("./Migrations/159_HomeWidgetInlineWorkOutput.ts"),
  ],
  [160, "ActiveThreadGroupIndex", () => import("./Migrations/160_ActiveThreadGroupIndex.ts")],
  [161, "WebhookTaskDueIndex", () => import("./Migrations/161_WebhookTaskDueIndex.ts")],
  [162, "GuestShareLookupIndex", () => import("./Migrations/162_GuestShareLookupIndex.ts")],
  [163, "RunUpdatedEventIndex", () => import("./Migrations/163_RunUpdatedEventIndex.ts")],
  [
    164,
    "WorkflowRunsByWorkflowIndex",
    () => import("./Migrations/164_WorkflowRunsByWorkflowIndex.ts"),
  ],
  [165, "WorkflowExpiryIndexes", () => import("./Migrations/165_WorkflowExpiryIndexes.ts")],
  [166, "WorkflowRunningStepIndex", () => import("./Migrations/166_WorkflowRunningStepIndex.ts")],
  [167, "FreshContextRunIndex", () => import("./Migrations/167_FreshContextRunIndex.ts")],
  [
    168,
    "WorkflowRunsParentWaitIndex",
    () => import("./Migrations/168_WorkflowRunsParentWaitIndex.ts"),
  ],
  [169, "LiveRunForkIndex", () => import("./Migrations/169_LiveRunForkIndex.ts")],
  [
    170,
    "ProjectSettledThreadsIndex",
    () => import("./Migrations/170_ProjectSettledThreadsIndex.ts"),
  ],
  [
    171,
    "TimelineHistoryReadIndexes",
    () => import("./Migrations/171_TimelineHistoryReadIndexes.ts"),
  ],
  [
    172,
    "LegacyCommandReceiptsIndex",
    () => import("./Migrations/172_LegacyCommandReceiptsIndex.ts"),
  ],
  [173, "ThreadMessageCjkSearch", () => import("./Migrations/173_ThreadMessageCjkSearch.ts")],
  [
    174,
    "ProviderThreadNativeIdIndex",
    () => import("./Migrations/174_ProviderThreadNativeIdIndex.ts"),
  ],
  [175, "ProviderTurnUsageIndex", () => import("./Migrations/175_ProviderTurnUsageIndex.ts")],
  [
    176,
    "PendingMergeBackTransferIndex",
    () => import("./Migrations/176_PendingMergeBackTransferIndex.ts"),
  ],
  [177, "RemoteDelegatedTaskIndex", () => import("./Migrations/177_RemoteDelegatedTaskIndex.ts")],
  [178, "TurnPlanningIndexes", () => import("./Migrations/178_TurnPlanningIndexes.ts")],
  [179, "LiveWindowReadIndexes", () => import("./Migrations/179_LiveWindowReadIndexes.ts")],
  [180, "TaskFolderBaseBranch", () => import("./Migrations/180_TaskFolderBaseBranch.ts")],
  [
    181,
    "DeletedThreadWorktreeIndex",
    () => import("./Migrations/181_DeletedThreadWorktreeIndex.ts"),
  ],
  [
    182,
    "PullRequestWatchCandidateIndex",
    () => import("./Migrations/182_PullRequestWatchCandidateIndex.ts"),
  ],
  [183, "RemoteResultIndex", () => import("./Migrations/183_RemoteResultIndex.ts")],
  [184, "DeletedThreadIndex", () => import("./Migrations/184_DeletedThreadIndex.ts")],
  [185, "RunProviderInstanceIndex", () => import("./Migrations/185_RunProviderInstanceIndex.ts")],
  [186, "WorkflowStepThreadIndexes", () => import("./Migrations/186_WorkflowStepThreadIndexes.ts")],
  [
    187,
    "ProviderAutoUpdateReleases",
    () => import("./Migrations/187_ProviderAutoUpdateReleases.ts"),
  ],
  [188, "ScheduledTaskCreatedFrom", () => import("./Migrations/188_ScheduledTaskCreatedFrom.ts")],
  [189, "ContextHandoffWindowIndex", () => import("./Migrations/189_ContextHandoffWindowIndex.ts")],
  [
    190,
    "ScopedMessageSearchThreadTriggers",
    () => import("./Migrations/190_ScopedMessageSearchThreadTriggers.ts"),
  ],
  [191, "RefreshEscapeSearchText", () => import("./Migrations/191_RefreshEscapeSearchText.ts")],
  [192, "WorkflowStepMessage", () => import("./Migrations/192_WorkflowStepMessage.ts")],
  [
    193,
    "DeletedThreadCleanupClaims",
    () => import("./Migrations/193_DeletedThreadCleanupClaims.ts"),
  ],
  [
    194,
    "LatestAuthoredMessageIndex",
    () => import("./Migrations/194_LatestAuthoredMessageIndex.ts"),
  ],
<<<<<<< HEAD
  [195, "FewerEventIndexWrites", () => import("./Migrations/195_FewerEventIndexWrites.ts")],
=======
  [185, "FewerEventIndexWrites", () => import("./Migrations/185_FewerEventIndexWrites.ts")],
  [186, "ResumingMessageIndex", () => import("./Migrations/186_ResumingMessageIndex.ts")],
  [
    187,
    "RunningNativeSubagentIndex",
    () => import("./Migrations/187_RunningNativeSubagentIndex.ts"),
  ],
  [
    188,
    "RefreshMultilineInlineCodeSearchText",
    () => import("./Migrations/188_RefreshMultilineInlineCodeSearchText.ts"),
  ],
  [
    189,
    "SharedSessionSubagentIndexes",
    () => import("./Migrations/189_SharedSessionSubagentIndexes.ts"),
  ],
  [190, "LaunchNotices", () => import("./Migrations/190_LaunchNotices.ts")],
  [191, "SubagentThreadIndex", () => import("./Migrations/191_SubagentThreadIndex.ts")],
  [192, "RunInstanceExecutionOrder", () => import("./Migrations/192_RunInstanceExecutionOrder.ts")],
  [193, "FewerTurnItemIndexes", () => import("./Migrations/193_FewerTurnItemIndexes.ts")],
  [194, "ProgressWrites", () => import("./Migrations/194_ProgressWrites.ts")],
>>>>>>> upstream-sync-832ff23977-upstream-renamed
] as const;

export const migrationManifest = migrationEntries.map(([id, name]) => [id, name] as const);

// Startup screens warn before steps that scan or rewrite every turn item, event, or message.
const LONG_MIGRATION_IDS: ReadonlySet<number> = new Set([
<<<<<<< HEAD
  70, 72, 74, 76, 78, 79, 82, 83, 91, 92, 95, 96, 98, 102, 104, 105, 109, 140, 143, 144, 149, 159,
  163, 171, 173, 175, 178, 191, 194, 195,
=======
  60, 62, 64, 66, 68, 69, 72, 73, 81, 82, 85, 86, 88, 92, 94, 95, 99, 130, 133, 134, 139, 149, 153,
  161, 163, 165, 168, 181, 184, 185, 186, 188,
>>>>>>> upstream-sync-832ff23977-upstream-renamed
]);

// The newest migration that can outlast the fixed 30-minute deadline of older service launchers on
// a large database. Under one, a remote update refuses a large database with it pending. Move this
// to a newer migration that rebuilds indexes over every turn item, event, or message.
export const LATEST_DEADLINE_BREAKING_MIGRATION_ID = 149;

// Node accounts for the process's cgroup limit. Leave room for the WAL and other allocations.
export const migrationPrefetchBytes = (availableBytes: number) => Math.floor(availableBytes * 0.75);

// SQLite skips overflow pages during index builds, defeating filesystem read-ahead.
// Closing another descriptor here would drop SQLite's POSIX locks. Only a child opens the file.
const migrationPrefetch = Effect.fn("migrationPrefetch")(
  function* () {
    const platform = yield* HostProcess.Platform;
    if (platform !== "darwin" && platform !== "linux") return;
    const spawner = yield* Effect.serviceOption(ChildProcessSpawner.ChildProcessSpawner);
    if (Option.isNone(spawner)) return;
    const sql = yield* SqlClient.SqlClient;
    const [db] = yield* sql<{ file: string; bytes: number }>`
      SELECT file, page_count * page_size AS bytes
      FROM pragma_database_list, pragma_page_count, pragma_page_size
      WHERE name = 'main'
    `;
    const MiB = 1024 * 1024;
    if (!db?.file || db.bytes < 128 * MiB) return;
    const readCommand = (skip: number, count: number) =>
      ChildProcess.make(
        "/bin/dd",
        [`if=${db.file}`, "of=/dev/null", `bs=${MiB}`, `skip=${skip}`, `count=${count}`],
        {
          stdin: "ignore",
          stdout: "ignore",
          stderr: "ignore",
          ...(platform === "linux" ? { forceKillAfter: "2 seconds" } : {}),
        },
      );

    if (platform === "darwin") {
      const totalMemory = yield* HostProcess.TotalMemoryBytes;
      yield* spawner.value.spawn(readCommand(0, Math.floor(totalMemory() / 2 / MiB)));
      return;
    }

    const available = yield* HostProcess.AvailableMemoryBytes;
    const count = Math.min(
      Math.ceil(db.bytes / (4 * MiB)),
      Math.floor(migrationPrefetchBytes(available()) / (4 * MiB)),
    );
    if (count < 1) return;
    // exitCode scopes each child to its read so a failure stops the other readers before migrations run.
    const read = Effect.fn("Migrations.readRange")(function* (skip: number) {
      const code = yield* spawner.value.exitCode(readCommand(skip, count));
      if (code !== 0) return yield* Effect.fail(code);
    });
    return Effect.forEach([0, count, 2 * count, 3 * count], read, {
      concurrency: "unbounded",
      discard: true,
    }).pipe(Effect.ignore);
  },
  Effect.catch(() => Effect.undefined),
);

const makeMigrationLoader = (throughId?: number): Migrator.Loader<never> =>
  Effect.succeed(
    migrationEntries
      .filter(([id]) => throughId === undefined || id <= throughId)
      .map(([id, name, load]) => [id, name, Effect.promise(load)] as const),
  );

// V2's schema migrations start at 55 upstream; the fork's own 51-64 push them to 65 (INFINITUS.md).
const FIRST_V2_MIGRATION_ID = 65;
const manifestNames = new Map<number, string>(migrationManifest);
export const BUILD_MIGRATION_HEAD = Math.max(...migrationManifest.map(([id]) => id));
type MigrationRow = { readonly id: number; readonly name: string };

// A track switch is safe only when this build knows the recorded V2 history. Older
// databases can have site-local migrations before V2, so those remain warnings.
export function checkMigrationHistory(
  recorded: ReadonlyArray<MigrationRow>,
  throughId = BUILD_MIGRATION_HEAD,
) {
  const unknown = recorded.findLast(
    ({ id }) => id >= FIRST_V2_MIGRATION_ID && !manifestNames.has(id),
  );
  if (unknown) {
    return {
      reason: `This ${PRODUCT_NAME} build does not support database migration ${unknown.id}_${unknown.name}. Its latest migration is ${BUILD_MIGRATION_HEAD}. Start the build that wrote the database or update to a release that includes this migration.`,
    };
  }

  const latest = recorded.at(-1)?.id ?? 0;
  const names = new Map(recorded.map(({ id, name }) => [id, name]));
  for (const [id, name] of migrationManifest) {
    if (id < FIRST_V2_MIGRATION_ID || id > latest || id > throughId) continue;
    const actual = names.get(id);
    if (actual !== name) {
      return {
        reason: `This database's migration history would skip ${id}_${name} (recorded: ${actual ?? "nothing"}). Start the build that wrote it, or report this migration history so an upgrade path can be added.`,
      };
    }
  }
  return { latest };
}

/**
 * Callers check the tag of Effect's error, so this extends it. The message says which build to
 * start, so the CLI prints it without a stack trace.
 */
class UnsupportedMigrationHistoryError extends Migrator.MigrationError {
  override get [CliError.userMessage]() {
    return this.message;
  }
}

export const checkMigrations = Effect.fn("checkMigrations")(function* (throughId?: number) {
  const sql = yield* SqlClient.SqlClient;
  const tables = yield* sql`
    SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'effect_sql_migrations'
  `;
  if (tables.length === 0) return { latest: 0 };
  const recorded = yield* sql<MigrationRow>`
    SELECT migration_id AS id, name FROM effect_sql_migrations ORDER BY migration_id
  `;
  const result = checkMigrationHistory(recorded, throughId);
  if (result.reason !== undefined) {
    return yield* new UnsupportedMigrationHistoryError({
      kind: "BadState",
      message: result.reason,
    });
  }
  const divergent = recorded.flatMap(({ id, name }) => {
    const expected = manifestNames.get(id);
    return expected === name ? [] : [`${id}:${name} (this build: ${expected ?? "unknown"})`];
  });
  if (divergent.length > 0) {
    yield* Effect.logWarning(
      "Database migration history diverges from this build; recorded migration ids are skipped, not reconciled by name.",
    ).pipe(Effect.annotateLogs({ divergent }));
  }
  return { latest: result.latest };
});

export const isDatabaseBusy = (cause: unknown) =>
  SqlError.isSqlError(cause) && cause.reason._tag === "LockTimeoutError";

// Closing a writer can checkpoint a WAL left by a crashed server, even without a single write.
export const checkDatabaseFile = Effect.fn("checkDatabaseFile")(function* (
  filename: string,
  options?: {
    readonly writerWorker?: boolean;
    readonly sqliteClientLayer?: typeof NodeSqliteClient.layer;
  },
) {
  const clientLayer = options?.sqliteClientLayer ?? NodeSqliteClient.layer;
  yield* checkMigrations().pipe(
    Effect.provide(
      clientLayer({
        ...(options?.writerWorker === undefined ? {} : { writerWorker: options.writerWorker }),
        filename,
        readonly: true,
      }),
    ),
  );
});

const run = Migrator.make({});

export interface RunMigrationsOptions {
  readonly toMigrationInclusive?: number | undefined;
}

export const runMigrations = Effect.fn("runMigrations")(function* ({
  toMigrationInclusive,
}: RunMigrationsOptions = {}) {
  const progress = yield* Effect.serviceOption(DatabaseMigrationProgress.DatabaseMigrationProgress);
  const { latest: latestRecordedId } = yield* checkMigrations(toMigrationInclusive);
  // The desktop waits past its readiness budget until the finished line follows this one.
  if (latestRecordedId < (toMigrationInclusive ?? BUILD_MIGRATION_HEAD)) {
    yield* Effect.log(DATABASE_MIGRATIONS_STARTED_MESSAGE);
  }
  // Upstream's reconcileV2PreviewMigration is not carried here (INFINITUS.md).
  const pending = migrationEntries.filter(
    ([id]) =>
      id > latestRecordedId && (toMigrationInclusive === undefined || id <= toMigrationInclusive),
  );
  // One transaction per migration: an index build on a large database can take minutes, and a
  // restart then resumes after the last finished migration instead of rolling all of them back.
  const executedMigrations: Array<readonly [id: number, name: string]> = [];
  yield* Effect.gen(function* () {
    const prefetch =
      latestRecordedId > 0 &&
      pending.some(([id]) => id === 149 || id === 159 || id === 163 || id === 195)
        ? yield* migrationPrefetch()
        : undefined;
    for (const [index, [id, name]] of pending.entries()) {
      const step = {
        current: index + 1,
        total: pending.length,
        ...(LONG_MIGRATION_IDS.has(id) || (index === 0 && prefetch) ? { long: true } : {}),
      };
      if (Option.isSome(progress)) {
        yield* Ref.set(progress.value.current, step);
      }
      if (latestRecordedId > 0) {
        yield* Effect.log(formatDatabaseMigrationProgress(step)).pipe(
          Effect.annotateLogs({
            migration: `${id}_${name}`,
            progress: `${index + 1} of ${pending.length}`,
          }),
        );
      }
      if (index === 0 && prefetch) yield* prefetch;
      executedMigrations.push(...(yield* run({ loader: makeMigrationLoader(id) })));
    }
  }).pipe(
    Effect.scoped,
    Effect.ensuring(Option.isSome(progress) ? Ref.set(progress.value.current, null) : Effect.void),
  );
  const migrations = executedMigrations.map(([id, name]) => `${id}_${name}`);
  yield* migrations.length === 0
    ? Effect.logDebug("Database schema is current")
    : Effect.log(DATABASE_MIGRATIONS_FINISHED_MESSAGE).pipe(Effect.annotateLogs({ migrations }));

  return executedMigrations;
});
