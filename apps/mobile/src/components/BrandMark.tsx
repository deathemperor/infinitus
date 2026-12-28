import Constants from "expo-constants";
import { Image } from "expo-image";
import { msg, T, useMessages } from "gt-react-native";
import { View } from "react-native";

import { AppText as Text } from "./ui/AppText";
import { resolveMobileBrandMarkVariant, resolveMobileStageLabel } from "../lib/mobileBranding";
import { PRODUCT_NAME } from "@infinitus/shared/productName";

const appVariant = Constants.expoConfig?.extra?.appVariant;
const BRAND_MARK_SOURCES = {
  infinitus: require("../../../../assets/infinitus/infinitus-web-apple-touch-180.png"),
  development: require("../../../../assets/dev/blueprint-web-apple-touch-180.png"),
  preview: require("../../../../assets/nightly/nightly-web-apple-touch-180.png"),
  prod: require("../../../../assets/prod/t3-black-web-apple-touch-180.png"),
} as const;
const BRAND_MARK_SOURCE = BRAND_MARK_SOURCES[resolveMobileBrandMarkVariant(appVariant)];
const STAGE_LABELS = {
  Alpha: msg({ context: "app release stage badge" })`Alpha`,
  Dev: msg({ context: "app release stage badge" })`Dev`,
  Nightly: msg({ context: "app release stage badge" })`Nightly`,
} as const;
const DEFAULT_STAGE_LABEL = STAGE_LABELS[resolveMobileStageLabel(appVariant)];

export function BrandMark(props: { readonly compact?: boolean; readonly stageLabel?: string }) {
  const m = useMessages();
  const compact = props.compact ?? false;
  const iconSize = compact ? 32 : 44;
  const stageLabel = props.stageLabel ?? (DEFAULT_STAGE_LABEL ? m(DEFAULT_STAGE_LABEL) : null);

  return (
    <View className="flex-row items-center gap-3">
      <Image
        source={BRAND_MARK_SOURCE}
        accessibilityIgnoresInvertColors
        style={{
          width: iconSize,
          height: iconSize,
          borderRadius: compact ? 10 : 14,
        }}
      />
      <View className="gap-1">
        <View className="flex-row items-center gap-2">
          <Text className="text-lg font-infinitus-bold tracking-[-0.4px] text-foreground">
            {PRODUCT_NAME}
          </Text>
          {stageLabel ? (
            <View className="rounded-full bg-subtle px-2 py-1">
              <Text className="text-3xs font-infinitus-bold tracking-[1.1px] text-foreground-muted">
                {stageLabel.toUpperCase()}
              </Text>
            </View>
          ) : null}
        </View>
        {!compact ? (
          <Text className="text-xs font-medium text-foreground-muted">
            <T>Mobile control surface for your live coding environments</T>
          </Text>
        ) : null}
      </View>
    </View>
  );
}
