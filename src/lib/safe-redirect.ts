const DEFAULT = "/vagas";

export function safeRelativeRedirect(path: string | null | undefined): string {
  if (!path || typeof path !== "string") return DEFAULT;

  const trimmed = path.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return DEFAULT;
  if (trimmed.includes("://")) return DEFAULT;
  if (trimmed.includes("\\")) return DEFAULT;

  try {
    const decoded = decodeURIComponent(trimmed);
    if (decoded.includes("://") || decoded.startsWith("//")) return DEFAULT;
  } catch {
    return DEFAULT;
  }

  return trimmed;
}