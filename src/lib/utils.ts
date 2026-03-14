import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function mimeFromName(name: string): string {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const map: Record<string, string> = {
    jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png",
    gif: "image/gif", webp: "image/webp", svg: "image/svg+xml",
    pdf: "application/pdf",
    mp4: "video/mp4", mov: "video/quicktime", avi: "video/avi",
    mp3: "audio/mpeg", wav: "audio/wav",
    zip: "application/zip", rar: "application/x-rar-compressed",
    txt: "text/plain", csv: "text/csv", json: "application/json",
  };
  return map[ext] ?? "application/octet-stream";
}

export function getFileIcon(mimeType: string): string {
  if (mimeType?.startsWith("image/")) return "🖼️";
  if (mimeType === "application/pdf") return "📄";
  if (mimeType?.startsWith("video/")) return "🎬";
  if (mimeType?.startsWith("audio/")) return "🎵";
  if (
    mimeType?.includes("zip") ||
    mimeType?.includes("rar") ||
    mimeType?.includes("tar")
  )
    return "🗜️";
  if (mimeType?.includes("text/")) return "📝";
  return "📁";
}
