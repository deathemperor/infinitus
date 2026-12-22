import { assetImageCacheKey } from "@infinitus/client-runtime/state/asset-image-cache-key";
import type { AssetResource, EnvironmentId } from "@infinitus/contracts";
import type { ImageSource } from "expo-image";

export function assetImageSource(
  environmentId: EnvironmentId,
  resource: AssetResource,
  uri: string,
  fileRevision?: string,
): ImageSource {
  const cacheKey = assetImageCacheKey(environmentId, resource, fileRevision);
  return cacheKey === undefined ? { uri } : { uri, cacheKey };
}
