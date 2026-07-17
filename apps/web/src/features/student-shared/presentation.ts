export function humanize(value: string) {
  return value.replaceAll("_", " ").replace(/^./, (letter) => letter.toUpperCase());
}

export function isBlocked(status: string) {
  return ["blocked", "withdrawn"].includes(status.toLowerCase());
}

export function statusTone(status: string): "success" | "warning" | "info" | "neutral" {
  const normalized = status.toLowerCase();
  if (["completed", "demonstrated", "passed", "waived"].includes(normalized)) return "success";
  if (["appealed", "blocked", "escalated", "not_demonstrated", "revision_needed", "withdrawn"].includes(normalized)) return "warning";
  if (["active", "attempted", "enrolled", "learning", "pending", "processing", "ready", "scheduled", "scoring", "submitted", "under_review"].includes(normalized)) return "info";
  return "neutral";
}
