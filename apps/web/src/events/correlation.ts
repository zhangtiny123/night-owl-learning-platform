export const correlationIdHeader = "X-Correlation-ID" as const;
export const correlationTrace = "REQ-600:correlation-id-propagation" as const;
export const correlationTargetValidationTrace = "REQ-600:target-validation" as const;
export const correlationTraceEvidenceTrace = "REQ-600:trace-evidence" as const;

const unsafeCorrelationCharacters = /[^A-Za-z0-9._:-]+/g;

export function normalizeCorrelationId(correlationId: string | null | undefined): string {
  return (correlationId ?? "").trim().replace(unsafeCorrelationCharacters, "-").slice(0, 120);
}

export function createCorrelationId(prefix = "ui"): string {
  const randomSuffix =
    globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2).padEnd(12, "0");

  return normalizeCorrelationId(`${prefix}-${Date.now().toString(36)}-${randomSuffix}`);
}

export function getOrCreateCorrelationId(correlationId?: string | null): string {
  return normalizeCorrelationId(correlationId) || createCorrelationId();
}

export function createCorrelationHeaders(correlationId?: string | null): Record<typeof correlationIdHeader, string> {
  return {
    [correlationIdHeader]: getOrCreateCorrelationId(correlationId)
  };
}

export const correlationIdTraceEvidence = [
  {
    capability: "Frontend correlation headers",
    evidence: "Frontend request helpers normalize or create X-Correlation-ID before calls leave the browser.",
    trace: correlationTrace
  },
  {
    capability: "Backend and integration propagation",
    evidence: "Backend middleware, integration request metadata, canonical events, and event bus envelopes use the same correlation ID contract.",
    trace: correlationTraceEvidenceTrace
  },
  {
    capability: "Correlation ID target validation",
    evidence: "Target validation covers header propagation, event envelope requirements, and workflow-to-event correlation checks.",
    trace: correlationTargetValidationTrace
  }
] as const;
