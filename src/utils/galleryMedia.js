// Shared media resolution helpers for gallery albums and Memory Lane

export const MOMENTS_FILES = new Set([
  "WhatsApp Video 2026-06-14 at 3.07.44 PM (1).mp4",
  "WhatsApp Video 2026-06-14 at 3.07.44 PM.mp4",
  "WhatsApp Video 2026-06-16 at 11.10.11 AM.mp4",
  "WhatsApp Video 2026-06-16 at 12.30.37 PM.mp4",
  "WhatsApp Video 2026-06-16 at 12.30.40 PM.mp4",
  "WhatsApp Video 2026-06-16 at 12.30.44 PM.mp4",
  "WhatsApp Video 2026-06-16 at 2.46.43 PM.mp4",
  "WhatsApp Video 2026-06-16 at 4.59.49 PM.mp4",
  "WhatsApp Video 2026-06-16 at 5.07.35 PM.mp4",
  "WhatsApp Video 2026-06-16 at 5.07.38 PM.mp4",
  "WhatsApp Video 2026-06-16 at 5.07.41 PM.mp4",
]);

export function isGalleryVideoFile(file) {
  return /\.(mp4|webm|mov|m4v|ogg)$/i.test(file || "");
}

export function isGalleryMediaAvailable(folder, file) {
  if (isGalleryVideoFile(file) && folder !== "last 5 months my gallery" && !MOMENTS_FILES.has(file)) {
    return false;
  }
  return true;
}

export function getGalleryMediaSrc(folder, file) {
  if (isGalleryVideoFile(file) && folder !== "last 5 months my gallery" && MOMENTS_FILES.has(file)) {
    return encodeURI(`/moments/${file}`);
  }
  if (folder === "last 5 months my gallery") {
    return encodeURI(`/last 5 months my gallery/${file}`);
  }
  return encodeURI(`/image/${folder}/${file}`);
}
