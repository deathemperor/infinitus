import { useAtomValue } from "@effect/atom-react";
import {
  pullRequestRoutingConnectionKey,
  pullRequestRoutingPermissionFor,
} from "@infinitus/client-runtime/connection";
import {
  PULL_REQUEST_ROUTING_OPTIONS,
  routingEnvironmentLabel,
} from "@infinitus/client-runtime/pull-request-routing-options";
import { useGT, useMessages } from "gt-react-native";
import { useState } from "react";

import * as Dialog from "../../components/ui/Dialog";
import { environmentCatalog } from "../../connection/catalog";
import { useAtomCommand } from "../../state/use-atom-command";
import { SettingsSection } from "../settings/components/SettingsSection";
<<<<<<< HEAD
import { CONNECT_NAME } from "@infinitus/shared/productName";
=======
import { SettingsSelectRow } from "../settings/components/SettingsSelectRow";
>>>>>>> upstream-sync-61c9359150-upstream-renamed

export function PullRequestRoutingSettings(props: { readonly title?: string }) {
  const gt = useGT();
  const m = useMessages();
  const catalog = useAtomValue(environmentCatalog.catalogValueAtom);
  const permissions = useAtomValue(environmentCatalog.pullRequestRoutingPermissionsValueAtom);
  const update = useAtomCommand(environmentCatalog.setPullRequestRoutingPermission);
  const [saving, setSaving] = useState(false);

  return (
<<<<<<< HEAD
    <View className="mt-5 gap-3">
      <SettingsSection title={gt`Pull request routing`}>
        {[...catalog.entries.values()].map((entry) => {
          const environmentId = entry.target.environmentId;
          const selected = pullRequestRoutingPermissionFor(entry, permissions);
          const disabled =
            !catalog.isReady || saving || pullRequestRoutingConnectionKey(entry) === null;
          return (
            <View key={environmentId}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={gt`${{ environment: entry.target.label }} pull request routing`}
                accessibilityState={{ expanded: expanded === environmentId }}
                className="flex-row items-center gap-3 p-4"
                onPress={() => setExpanded(expanded === environmentId ? null : environmentId)}
              >
                <View className="min-w-0 flex-1 gap-0.5">
                  <Text className="text-base font-infinitus-bold text-foreground">
                    {entry.target.label}
                  </Text>
                  <Text className="text-xs text-foreground-muted" numberOfLines={1}>
                    {connectionCatalogDisplayUrl(entry) ?? CONNECT_NAME}
                  </Text>
                </View>
                <Text className="text-sm text-foreground-muted">
                  {m(options.find((option) => option.value === selected)?.label ?? "")}
                </Text>
                <SymbolView
                  name={expanded === environmentId ? "chevron.up" : "chevron.down"}
                  size={12}
                  tintColorClassName="accent-icon-muted"
                />
              </Pressable>
              {expanded === environmentId
                ? options.map((option) => (
                    <ListChoiceRow
                      key={option.value}
                      label={m(option.label)}
                      description={m(option.description)}
                      selected={selected === option.value}
                      disabled={disabled}
                      onPress={() => {
                        setSaving(true);
                        void update({ environmentId, permission: option.value }).then((result) => {
                          setSaving(false);
                          if (result._tag === "Failure")
                            Dialog.alert(
                              gt`Could not save pull request routing permission`,
                              gt`Try again before leaving this screen.`,
                            );
                        });
                      }}
                    />
                  ))
                : null}
            </View>
          );
        })}
      </SettingsSection>
      <Text className="px-2 text-sm text-foreground-muted">
        {gt`Choose environments you trust to share PR data and use each other's source control access. Enable both environments. This applies only to this client.`}
      </Text>
    </View>
=======
    <SettingsSection
      title={props.title}
      footer={gt`Only turn on environments you trust: they share PRs and source control access.`}
    >
      {[...catalog.entries.values()].map((entry) => {
        const { environmentId } = entry.target;
        const label = routingEnvironmentLabel(entry, catalog.entries.values());
        const selected = pullRequestRoutingPermissionFor(entry, permissions);
        const disabled =
          !catalog.isReady || saving || pullRequestRoutingConnectionKey(entry) === null;
        return (
          <SettingsSelectRow
            key={environmentId}
            label={label}
            value={m(
              PULL_REQUEST_ROUTING_OPTIONS.find(({ value }) => value === selected)?.label ?? "",
            )}
            actions={
              disabled
                ? []
                : PULL_REQUEST_ROUTING_OPTIONS.map((option) => ({
                    id: option.value,
                    title: m(option.label),
                    subtitle: m(option.description),
                    state: option.value === selected ? ("on" as const) : undefined,
                  }))
            }
            onSelect={(id) => {
              const option = PULL_REQUEST_ROUTING_OPTIONS.find(({ value }) => value === id);
              if (option === undefined) return;
              setSaving(true);
              void update({ environmentId, permission: option.value }).then((result) => {
                setSaving(false);
                if (result._tag === "Failure")
                  Dialog.alert(
                    gt`Could not save pull request routing permission`,
                    gt`Try again before leaving this screen.`,
                  );
              });
            }}
          />
        );
      })}
    </SettingsSection>
>>>>>>> upstream-sync-61c9359150-upstream-renamed
  );
}
