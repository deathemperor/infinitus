import { useAtomValue } from "@effect/atom-react";
import { useNavigation, type StaticScreenProps } from "@react-navigation/native";
import {
  connectionErrorText,
  connectionRouteId,
  connectionRoutes,
  type EnvironmentPresentation,
  hostFreezeNotice,
} from "@infinitus/client-runtime/connection";
import {
  environmentDraftAtom,
  renamingAtom,
  savingNameAtom,
} from "@infinitus/client-runtime/environment-editing";
import { environmentNameToSave } from "@infinitus/client-runtime/environment-identity";
import {
  ENVIRONMENT_ACTIONS,
  type EnvironmentNote,
  environmentPageActions,
} from "@infinitus/client-runtime/environment-page";
import { offersLinkedEnvironments } from "@infinitus/client-runtime/link-request";
import { firstSentence } from "@infinitus/client-runtime/provider-page-text";
import { AuthAccessReadScope } from "@infinitus/contracts/auth";
import type { EnvironmentId } from "@infinitus/contracts/baseSchemas";
import type { EnvironmentMachineKind } from "@infinitus/contracts/environment";
import { resolveEnvironmentMachineKind } from "@infinitus/contracts/server";
import { T, useGT, useMessages } from "gt-react-native";
import { type ReactNode, useRef, useState } from "react";
import { Keyboard, type ViewInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PRODUCT_NAME } from "@infinitus/shared/productName";
import { AppText as Text } from "../../components/ui/AppText";
import * as Dialog from "../../components/ui/Dialog";
import { ListActionRow } from "../../components/ui/ListActionRow";
import { ListRow } from "../../components/ui/ListRow";
import { ListRowLayout } from "../../components/ui/ListRowLayout";
import { ScreenScrollView } from "../../components/ui/ScreenScrollView";
import { copyTextWithHaptic } from "../../lib/copyTextWithHaptic";
import { tryOpenExternalUrl } from "../../lib/openExternalUrl";
import { appAtomRegistry } from "../../state/atom-registry";
import { peerLinkEnvironment } from "../../state/peerLinks";
import { environmentPresentations } from "../../state/presentation";
import { useEnvironmentQuery } from "../../state/query";
import { useEnvironmentScope } from "../../state/session";
import { useRemoteConnections } from "../../state/use-remote-environment-registry";
import { useConnectionDiagnosis } from "../connection/ConnectionDiagnosisDetails";
import { useReasonAlert } from "./components/ProblemRow";
import { SettingsScreen } from "./components/SettingsScreen";
import { SettingsSection } from "./components/SettingsSection";
import { SettingsSwitchRow } from "./components/SettingsSwitchRow";
import {
  useEnvironmentAccess,
  useEnvironmentActions,
  useEnvironmentMcpUrl,
  useSaveEnvironmentIdentity,
} from "./environmentActions";
import { EnvironmentHeader } from "./EnvironmentHeader";
import { EnvironmentIconPicker } from "./EnvironmentIconPicker";
import { EnvironmentRoutesSection } from "./EnvironmentRoutesSection";
import { useEnvironmentUpdate } from "./useEnvironmentUpdate";

/** One saved environment: the machine on top, then only what belongs to it. */
export function SettingsEnvironmentDetailRouteScreen({
  route,
}: StaticScreenProps<{ readonly environmentId: EnvironmentId }>) {
  const { environmentId } = route.params;
  const presentation = useAtomValue(environmentPresentations.presentationAtom(environmentId));
  if (presentation === null) {
    return (
      <SettingsScreen title="">
        <Text className="p-5 text-base text-foreground-muted">
          <T>This environment is no longer saved on this device.</T>
        </Text>
      </SettingsScreen>
    );
  }
  return <Environment key={environmentId} presentation={presentation} />;
}

function Environment({ presentation }: { readonly presentation: EnvironmentPresentation }) {
  const gt = useGT();
  const m = useMessages();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const connections = useRemoteConnections();
  const showReason = useReasonAlert();
  const runAction = useEnvironmentActions();
  const saveIdentity = useSaveEnvironmentIdentity();
  const { entry, connection, serverConfig } = presentation;
  const { environmentId, label } = entry.target;
  const outdated = entry.serverUpdateRequired === true;
  const access = useEnvironmentAccess(environmentId, presentation);
  const { connected } = access;
  const { state, diagnosis } = useConnectionDiagnosis(environmentId, presentation);
  const mcpUrl = useEnvironmentMcpUrl(presentation, connected);
  const {
    view: update,
    check,
    install,
  } = useEnvironmentUpdate({ environmentId, label, connected, outdated });

  const renaming = useAtomValue(renamingAtom(environmentId)) && access.canRename;
  const saving = useAtomValue(savingNameAtom(environmentId));
  const pageRef = useRef<ViewInstance>(null);
  const [draggedRoute, setDraggedRoute] = useState<string | null>(null);
  const dragging = connectionRoutes(entry).some(
    ({ target }) => connectionRouteId(target) === draggedRoute,
  );
  // The dragged route went away, so its drag never ends. It must not lock the page if it comes back.
  if (draggedRoute !== null && !dragging) setDraggedRoute(null);
  const saveName = async () => {
    const draft = environmentDraftAtom(environmentId, "name");
    const name = appAtomRegistry.get(draft);
    if (name === null || saving) return;
    Keyboard.dismiss();
    const next = environmentNameToSave(name, label);
    if (next === null) {
      appAtomRegistry.set(draft, null);
      return;
<<<<<<< HEAD
    Dialog.alert(
      environment
        ? gt`Update ${{ environment: environment.environmentLabel }}?`
        : gt`Update environment?`,
      capabilities.serverSelfUpdate === "desktop-managed"
        ? gt`Install ${{ product: PRODUCT_NAME }} ${{ version: targetVersion }}. The desktop app will close and relaunch. Running threads may be interrupted.`
        : gt`Install ${{ product: PRODUCT_NAME }} ${{ version: targetVersion }}. The server will restart and reconnect. Running threads may be interrupted.`,
      [
        { text: gt`Cancel`, style: "cancel" },
        {
          text: gt({ context: "verb, install an update" })`Update`,
          onPress: () =>
            void run("server", async () => {
              if (
                AsyncResult.isFailure(
                  appAtomRegistry.get(environmentSession.sessionStateAtom(environmentId)),
                ) ||
                !canMaintainEnvironment(
                  appAtomRegistry.get(environmentSession.sessionStateValueAtom(environmentId)),
                  connected,
                )
              )
                return;
              const result = await updateServer({
                environmentId,
                input: { targetVersion },
              });
              if (AsyncResult.isFailure(result)) throw squashAtomCommandFailure(result);
              setNotice(gt`Updated to ${{ version: result.value.targetVersion }}.`);
            }),
=======
    }
    appAtomRegistry.set(savingNameAtom(environmentId), true);
    const saved = await saveIdentity(
      environmentId,
      { environmentName: next },
      gt`Could not rename ${{ environment: label }}`,
    );
    appAtomRegistry.set(savingNameAtom(environmentId), false);
    // A name typed while this one was saved is kept.
    if (saved && appAtomRegistry.get(draft) === name) appAtomRegistry.set(draft, null);
  };
  const pickIcon = (kind: EnvironmentMachineKind) => {
    const detected = serverConfig?.environment.platform.machine ?? "server";
    void saveIdentity(
      environmentId,
      { environmentIcon: kind === detected ? null : kind },
      gt`Could not change the icon`,
    );
  };

  const menuItems = environmentPageActions({
    enabled: access.actions.enabled,
    hasMcpUrl: mcpUrl !== null,
    hasDiagnostics: diagnosis !== null,
  }).map((action) => ({
    id: action,
    title: m(ENVIRONMENT_ACTIONS[action].title),
    icon: ENVIRONMENT_ACTIONS[action].icon,
    destructive: action === "remove",
    onPress: () =>
      runAction(action, environmentId, {
        mcpUrl,
        diagnosis,
        label,
        onRemoved: () => {
          if (navigation.isFocused()) navigation.goBack();
>>>>>>> upstream-sync-61c9359150-upstream-renamed
        },
      }),
  }));

  const showDetails = (title: string, reason: string, traceId: string | null) =>
    Dialog.alert(title, traceId === null ? reason : `${reason}\n\n${gt`Trace ID:`} ${traceId}`, [
      { text: gt`Close`, style: "cancel" },
      ...(traceId === null
        ? []
        : [
            {
              text: gt`Copy trace ID`,
              onPress: () => copyTextWithHaptic(traceId, { target: "connection-trace-id" }),
            },
          ]),
    ]);

  const canReadLinks = useEnvironmentScope(environmentId, AuthAccessReadScope);
  const offersLinks = canReadLinks && offersLinkedEnvironments(serverConfig);
  const { offer } = update;
  const pressOffer = () => {
    if (offer === null) return;
    const { targetVersion, problem } = offer;
    if (offer.kind === "install" && targetVersion !== null) {
      if (problem === null) install(targetVersion);
      else showReason(gt`Not updated`, problem, () => install(targetVersion));
    } else if (problem !== null) showReason(offer.title, problem, check);
    else check?.();
  };

  const error = connectionErrorText(connection, m);
  const unsupported = connection.phase === "unsupported" && !outdated;
  const awaitingApproval = entry.enabled && connection.awaitingApproval === true;
  const freeze = connected ? hostFreezeNotice(label, serverConfig?.lastEventLoopStall, m) : null;
  const problemRows: ReactNode[] = [];
  if (freeze !== null) {
    problemRows.push(
      <ListRow
        key="freeze"
        icon="exclamationmark.triangle"
        label={freeze.title}
        description={firstSentence(freeze.description)}
        descriptionTone="warning"
        oneLine
        onPress={() => showDetails(freeze.title, freeze.description, null)}
      />,
    );
  }
  if (diagnosis !== null && !outdated && !awaitingApproval) {
    problemRows.push(
      <ListRow
        key="diagnosis"
        icon="exclamationmark.triangle"
        label={gt`What went wrong`}
        description={diagnosis.headline}
        oneLine
        onPress={() => navigation.navigate("SettingsEnvironmentDiagnosis", { environmentId })}
      />,
    );
  } else if (error !== null && entry.enabled && !connected && !outdated) {
    const title = unsupported
      ? gt`Client not supported`
      : awaitingApproval
        ? gt`Waiting for approval`
        : gt`What went wrong`;
    problemRows.push(
      <ListRow
        key="error"
        icon="exclamationmark.triangle"
        label={title}
        description={firstSentence(error)}
        oneLine
        onPress={() => showDetails(title, error, connection.traceId)}
      />,
    );
  }
  if (entry.enabled && !connected && !unsupported && !outdated && problemRows.length > 0) {
    problemRows.push(
      <ListActionRow
        key="retry"
        icon="arrow.clockwise"
        label={gt`Try now`}
        onPress={() => connections.onReconnectEnvironment(environmentId)}
      />,
    );
  }

  return (
    <SettingsScreen
      title=""
      {...(!renaming
        ? {
            menus: [
              { title: gt`Environment actions`, icon: "ellipsis" as const, items: menuItems },
            ],
          }
        : {
            onClose: () => {
              Keyboard.dismiss();
              appAtomRegistry.set(environmentDraftAtom(environmentId, "name"), null);
            },
            closeAccessibilityLabel: gt`Cancel`,
            confirm: { label: gt`Save`, loading: saving, onPress: () => void saveName() },
          })}
    >
      <ScreenScrollView
        contentInsetAdjustmentBehavior="automatic"
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        scrollEnabled={!dragging}
        showsVerticalScrollIndicator={false}
        className="flex-1"
        contentContainerClassName="gap-6 px-5 pt-4"
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 18) + 18 }}
      >
        <EnvironmentHeader
          presentation={presentation}
          access={access}
          retryAt={state.retryAt}
          saving={saving}
          onSubmitName={() => void saveName()}
          pageRef={pageRef}
        />
        {offer === null ? null : (
          <SettingsSection footer={offer.footer ?? undefined}>
            <ListActionRow
              icon="arrow.up.circle"
              label={offer.title}
              description={offer.line ?? undefined}
              oneLine
              loading={offer.kind === "running"}
              onPress={pressOffer}
            />
<<<<<<< HEAD
            <SettingsSection>
              <ListRow
                icon="person.2"
                label={gt`Sharing & access`}
                description={gt`Clients and pairing links`}
                onPress={() => navigation.navigate("SettingsAccess", { scope: environmentId })}
              />
            </SettingsSection>
            {outdated ? (
              <OutdatedServerUpdateSection
                environmentId={environmentId}
                label={environment.environmentLabel}
              />
            ) : !connected ? (
              <Text className="px-2 text-sm text-foreground-muted">
                <T>Connect this environment to manage it.</T>
              </Text>
            ) : !allowed ? (
              <Text className="px-2 text-sm text-foreground-muted">
                {AsyncResult.isFailure(sessionResult) || session === null || !session.authenticated
                  ? sessionPermissionsUnavailableMessage(
                      {
                        connected,
                        failed: AsyncResult.isFailure(sessionResult),
                        rejected:
                          !AsyncResult.isFailure(sessionResult) && session?.authenticated === false,
                      },
                      messages,
                    )
                  : gt`This connection does not have permission to manage the environment.`}
              </Text>
            ) : null}
            {parsedError ? (
              <Text selectable className="px-2 text-sm text-danger-foreground">
                {parsedError.text}
                {parsedError.moreInfoUrl ? (
                  <>
                    {" "}
                    <Text
                      accessibilityRole="link"
                      className="underline"
                      onPress={() => void tryOpenExternalUrl(parsedError.moreInfoUrl!)}
                    >
                      {gt`More info`}
                    </Text>
                  </>
                ) : null}
              </Text>
            ) : null}
            {notice ? <Text className="px-2 text-sm text-foreground-muted">{notice}</Text> : null}
            {config && !outdated ? (
              <>
                <SettingsSection title={PRODUCT_NAME}>
                  <View className="gap-1 p-4">
                    <Text className="text-base text-foreground">
                      <T>
                        Version <Var>{version}</Var>
                      </T>
                    </Text>
                    {managedPolicy ? (
                      <Text className="text-sm text-foreground-muted">
                        <T>
                          Managed by <Var>{managedPolicy.organization}</Var>
                        </T>
                      </Text>
                    ) : null}
                    {updatesDenial ? (
                      <Text className="text-sm text-foreground-muted">{updatesDenial}</Text>
                    ) : null}
                    {running ? (
                      <Text className="text-sm text-foreground-muted">
                        {updateState.stage === "resuming"
                          ? gt`Restarting and reconnecting…`
                          : gt`Downloading update…`}
                      </Text>
                    ) : updateFailure ? (
                      <Text selectable className="text-sm text-danger-foreground">
                        {updateFailure.text}
                      </Text>
                    ) : null}
                    {checkedRelease && !updatesDenial ? (
                      <Text className="text-sm text-foreground-muted">
                        {checkedRelease.targetVersion
                          ? gt`Version ${{ version: checkedRelease.targetVersion }} is available.`
                          : gt`You are up to date.`}
                      </Text>
                    ) : null}
                    {checkedRelease?.targetVersion &&
                    !updatesDenial &&
                    !supportsEnvironmentUpdate(config.environment.capabilities) ? (
                      <Text className="text-sm text-foreground-muted">
                        {capabilities?.serverSelfUpdate === "desktop-managed"
                          ? gt`Update the desktop app on this machine.`
                          : gt`Update and restart ${{ product: PRODUCT_NAME }} on this machine.`}
                      </Text>
                    ) : null}
                  </View>
                  {updateFailure?.moreInfoUrl ? (
                    <SettingsActionRow
                      icon="safari"
                      label={gt`More info`}
                      onPress={() => void tryOpenExternalUrl(updateFailure.moreInfoUrl!)}
                    />
                  ) : null}
                  {supportUrl ? (
                    <SettingsActionRow
                      icon="questionmark.bubble"
                      label={gt`Get help from ${{ organization: managedPolicy.organization }}`}
                      onPress={() => void tryOpenExternalUrl(supportUrl)}
                    />
                  ) : null}
                  {updatesDenial ? null : (
                    <SettingsActionRow
                      icon="arrow.clockwise"
                      label={gt`Check for updates`}
                      disabled={disabled}
                      loading={pending === "check"}
                      onPress={() => {
                        if (disabled) return;
                        const fromVersion = config.environment.serverVersion;
                        void run("check", async () => {
                          const exit = await checkRelease(async () => fromVersion);
                          // `run` owns the error message, so a failed lookup rethrows to it.
                          if (Exit.isFailure(exit)) throw Cause.squash(exit.cause);
                        });
                      }}
                    />
                  )}
                  {checkedRelease?.targetVersion &&
                  !updatesDenial &&
                  supportsEnvironmentUpdate(config.environment.capabilities) ? (
                    <SettingsActionRow
                      icon="arrow.up.circle"
                      label={gt`Update to ${{ version: checkedRelease.targetVersion }}`}
                      disabled={disabled}
                      loading={pending === "server" || running}
                      onPress={requestServerUpdate}
                    />
                  ) : null}
                </SettingsSection>
                <SettingsSection title={gt`Providers`}>
                  <SettingsActionRow
                    icon="arrow.clockwise"
                    label={gt`Refresh providers`}
                    disabled={busy || !canRead}
                    loading={pending === "refresh"}
                    onPress={() => {
                      if (busy || !canRead) return;
                      void run("refresh", async () => {
                        if (!readEnvironmentScope(environmentId, AuthOrchestrationReadScope))
                          return;
                        const result = await refreshProviders({
                          environmentId,
                          input: { refreshModels: true, reloadSecrets: true },
                        });
                        if (AsyncResult.isFailure(result)) throw squashAtomCommandFailure(result);
                        setNotice(gt`Provider status refreshed.`);
                      });
                    }}
                  />
                  {config.providers
                    .filter((provider) => provider.enabled)
                    .map((provider) => (
                      <View key={provider.instanceId}>
                        <View className="gap-1 p-4">
                          <View className="flex-row items-center gap-2">
                            <ProviderIcon
                              provider={provider.driver}
                              iconUrl={provider.iconUrl}
                              size={18}
                            />
                            <Text className="min-w-0 flex-1 text-base font-infinitus-medium text-foreground">
                              {provider.displayName ?? provider.driver}
                            </Text>
                          </View>
                          <Text className="text-sm text-foreground-muted">
                            {provider.versionAdvisory?.latestVersion
                              ? gt`${{
                                  version: provider.installed
                                    ? (provider.version ?? gt`Version unknown`)
                                    : provider.driver !== "acpRegistry" &&
                                        isProviderCheckPending(provider)
                                      ? gt`Checking…`
                                      : gt`Not installed`,
                                }} · Latest ${{ latest: provider.versionAdvisory.latestVersion }}`
                              : provider.installed
                                ? (provider.version ?? gt`Version unknown`)
                                : provider.driver !== "acpRegistry" &&
                                    isProviderCheckPending(provider)
                                  ? gt`Checking…`
                                  : gt`Not installed`}
                          </Text>
                          {provider.updateState && provider.updateState.status !== "idle" ? (
                            <Text
                              selectable
                              className={
                                provider.updateState.status === "failed"
                                  ? "text-sm text-danger-foreground"
                                  : "text-sm text-foreground-muted"
                              }
                            >
                              {provider.updateState.message ??
                                {
                                  queued: gt`Update queued`,
                                  running: gt`Update running`,
                                  succeeded: gt`Update succeeded`,
                                  failed: gt`Update failed`,
                                  unchanged: gt`Update unchanged`,
                                }[provider.updateState.status]}
                            </Text>
                          ) : null}
                          {provider.compatibilityAdvisory?.message ? (
                            <Text selectable className="text-sm text-foreground-muted">
                              {provider.compatibilityAdvisory.message}
                            </Text>
                          ) : null}
                          {provider.unavailableReason || provider.message ? (
                            <Text selectable className="text-sm text-foreground-muted">
                              {provider.unavailableReason ?? provider.message}
                            </Text>
                          ) : null}
                          {provider.versionAdvisory?.status === "behind_latest" &&
                          !provider.versionAdvisory.canUpdate ? (
                            <Text className="text-sm text-foreground-muted">
                              <T>Update this provider on the environment's machine.</T>
                            </Text>
                          ) : null}
                        </View>
                        {canUpdateEnvironmentProvider(provider) ? (
                          <SettingsActionRow
                            icon="arrow.up.circle"
                            label={gt`Update ${{ provider: provider.displayName ?? provider.driver }}`}
                            disabled={
                              providerUpdateBlocked ||
                              updatingProviders.has(provider.instanceId) ||
                              !canManageProviders
                            }
                            loading={updatingProviders.has(provider.instanceId)}
                            onPress={() => requestProviderUpdate(provider)}
                          />
                        ) : null}
                      </View>
                    ))}
                </SettingsSection>
              </>
            ) : null}
          </>
=======
          </SettingsSection>
>>>>>>> upstream-sync-61c9359150-upstream-renamed
        )}
        {problemRows.length === 0 ? null : (
          <SettingsSection separated>{problemRows}</SettingsSection>
        )}
        <SettingsSection
          separated
          footer={
            entry.enabled
              ? undefined
              : gt`Its threads are hidden on this device. Nothing changes on the machine.`
          }
        >
          <SettingsSwitchRow
            icon="power"
            label={gt`Use on this device`}
            value={access.actions.enabled}
            disabled={!access.actions.canSwitch}
            onValueChange={(enabled) =>
              void connections.onSetEnvironmentEnabled(environmentId, enabled)
            }
          />
          <SettingsSwitchRow
            icon="pin"
            label={gt`Pin to top`}
            value={entry.pinned === true}
            onValueChange={(pinned) =>
              void connections.onSetEnvironmentPinned(environmentId, pinned)
            }
          />
        </SettingsSection>
        <EnvironmentRoutesSection
          presentation={presentation}
          active={access.route}
          failure={state.lastFailure}
          onDragging={setDraggedRoute}
          onOpen={(routeId) =>
            navigation.navigate("SettingsEnvironmentRoute", { environmentId, routeId })
          }
          onAdd={() => navigation.navigate("SettingsEnvironmentNew", { routeFor: environmentId })}
        />
        {connected && (offersLinks || update.version !== null) ? (
          <SettingsSection separated>
            {offersLinks ? (
              <LinkedEnvironmentsRow
                environmentId={environmentId}
                onOpen={() => navigation.navigate("SettingsLinkedEnvironments", { environmentId })}
              />
            ) : null}
            {update.version === null ? null : (
              <VersionRow version={update.version} note={update.note} onCheck={check} />
            )}
          </SettingsSection>
        ) : null}
      </ScreenScrollView>
      <EnvironmentIconPicker
        environmentId={environmentId}
        selected={resolveEnvironmentMachineKind(serverConfig)}
        allowed={access.canChangeIcon}
        onPick={pickIcon}
        pageRef={pageRef}
      />
    </SettingsScreen>
  );
}

function LinkedEnvironmentsRow(props: {
  readonly environmentId: EnvironmentId;
  readonly onOpen: () => void;
}) {
  const gt = useGT();
  const { environmentId } = props;
  // The names, since a full list makes the environment ask every linked machine whether it answers.
  const { data } = useEnvironmentQuery(peerLinkEnvironment.names({ environmentId, input: {} }));
  const count = data?.links.length;
  return (
    <ListRow
      icon="link"
      label={gt`Linked environments`}
      oneLine
      // Expired links have no name here, so without any name there can still be links to renew.
      detail={count === undefined || count === 0 ? "" : String(count)}
      onPress={props.onOpen}
    />
  );
}

function VersionRow(props: {
  readonly version: string;
  readonly note: EnvironmentNote | null;
  readonly onCheck: (() => void) | undefined;
}) {
  const gt = useGT();
  const { note, onCheck, version } = props;
  if (note === null) {
    return <ListRowLayout icon="cube" label="T3 Code" detail={version} oneLine />;
  }
  const { link } = note;
  return (
    <ListRow
      icon="cube"
      label="T3 Code"
      detail={version}
      oneLine
      onPress={() =>
        Dialog.alert(note.title, note.text, [
          { text: gt`Close`, style: "cancel" },
          ...(link === undefined
            ? []
            : [{ text: link.title, onPress: () => void tryOpenExternalUrl(link.url) }]),
          ...(onCheck === undefined ? [] : [{ text: gt`Check again`, onPress: onCheck }]),
        ])
      }
    />
  );
}
