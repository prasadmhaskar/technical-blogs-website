import { createImageUrlBuilder } from "@sanity/image-url";
import { readEnvironment } from "@/lib/env";

const localArt = new Set([
  "/art/events.webp",
  "/art/retrieval.webp",
  "/art/index.webp",
  "/art/hero.webp",
]);
export function imageUrl(image, width = 1000) {
  if (!image) return null;
  const { mode, projectId, dataset } = readEnvironment();
  if (mode === "fixtures" && localArt.has(image.localPath)) return image.localPath;
  if (!projectId || !image.asset?._ref) return null;
  try {
    return createImageUrlBuilder({ projectId, dataset })
      .image(image)
      .width(width)
      .fit("max")
      .auto("format")
      .url();
  } catch {
    return null;
  }
}
