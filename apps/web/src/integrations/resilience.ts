import { createCanonicalEvent, type CanonicalEvent } from "../events/canonicalEvents";

export type AdapterErrorClassification =
  | "transient"
  | "timeout"
  | "rate_limited"
  | "vendor_unavailable"
  | "authentication"
  | "validation"
  | "permanent";

export type AdapterFailureSignal = {
  statusCode?: number;
  reason: string;
  timedOut?: boolean;
};

export type AdapterResiliencePolicy = {
  retry: {
    maxAttempts: number;
    backoffMs: [number, number, number];
    retryableClassifications: AdapterErrorClassification[];
  };
  timeout: {
    requestTimeoutMs: number;
  };
  circuitBreaker: {
    failureThreshold: number;
    resetAfterMs: number;
    halfOpenProbeCount: number;
  };
  errorClassification: {
    safeFailureMode: string;
    classifications: AdapterErrorClassification[];
  };
};

export type AdapterResilienceBehavior = {
  resiliencePolicy: AdapterResiliencePolicy;
  classifyError: (failure: AdapterFailureSignal) => AdapterErrorClassification;
};

export type AdapterLogValue =
  | string
  | number
  | boolean
  | null
  | AdapterLogValue[]
  | { [key: string]: AdapterLogValue };

export type AdapterLogRecord = Record<string, AdapterLogValue>;

export type AdapterLogRedactionBehavior = {
  redactLog: (record: AdapterLogRecord) => AdapterLogRecord;
};

export type AdapterHealthStatus = "healthy" | "degraded" | "unavailable";

export type AdapterHealthEventOptions = {
  status?: AdapterHealthStatus;
  checkedAt?: string;
  correlationId?: string;
  reason?: string;
  metrics?: {
    apiLatencyMs?: number;
    errorRatePercent?: number;
    queueDepth?: number;
    eventLagSeconds?: number;
  };
};

export type AdapterHealthEventEmitter = {
  emitHealthEvent: (options?: AdapterHealthEventOptions) => CanonicalEvent;
};

export type AdapterHealthEventMetadata = {
  adapterId: string;
  providerId: string;
  domain: string;
  sourceService?: string;
};

export const adapterResiliencePolicy: AdapterResiliencePolicy = {
  retry: {
    maxAttempts: 3,
    backoffMs: [250, 750, 1500],
    retryableClassifications: ["transient", "timeout", "rate_limited", "vendor_unavailable"]
  },
  timeout: {
    requestTimeoutMs: 5000
  },
  circuitBreaker: {
    failureThreshold: 5,
    resetAfterMs: 30000,
    halfOpenProbeCount: 1
  },
  errorClassification: {
    safeFailureMode: "return_safe_failure_reference_without_secrets_or_pii",
    classifications: [
      "transient",
      "timeout",
      "rate_limited",
      "vendor_unavailable",
      "authentication",
      "validation",
      "permanent"
    ]
  }
};

const REDACTED_ADAPTER_LOG_VALUE = "[REDACTED]";
const sensitiveAdapterLogFieldPattern = /(^|_)(authorization|password|passcode|secret|token|api_?key|access_?key|session_?id|ssn|social_?security|email|phone|birth_?date|date_?of_?birth|address|payload|body|claims|artifact|recording|transcript|answer_?key|secure_?test_?item)(_|$)/i;
const bearerTokenPattern = /\bbearer\s+[a-z0-9._~+/-]+=*/gi;
const credentialAssignmentPattern = /\b(password|passcode|secret|token|api[_-]?key|authorization|auth[_-]?token|access[_-]?token|refresh[_-]?token|session[_-]?id)\b\s*[:=]\s*(?:bearer\s+)?[^,\s|;]+/gi;
const emailAddressPattern = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const socialSecurityNumberPattern = /\b\d{3}-\d{2}-\d{4}\b/g;

function normalizeLogFieldName(fieldName: string) {
  return fieldName.replace(/([a-z])([A-Z])/g, "$1_$2");
}

function isSensitiveAdapterLogField(fieldName: string) {
  return sensitiveAdapterLogFieldPattern.test(normalizeLogFieldName(fieldName));
}

function redactAdapterLogText(value: string) {
  return value
    .replace(credentialAssignmentPattern, (_match, key: string) => `${key}=${REDACTED_ADAPTER_LOG_VALUE}`)
    .replace(bearerTokenPattern, `Bearer ${REDACTED_ADAPTER_LOG_VALUE}`)
    .replace(emailAddressPattern, REDACTED_ADAPTER_LOG_VALUE)
    .replace(socialSecurityNumberPattern, REDACTED_ADAPTER_LOG_VALUE);
}

function redactAdapterLogValue(fieldName: string, value: AdapterLogValue): AdapterLogValue {
  if (isSensitiveAdapterLogField(fieldName)) {
    return REDACTED_ADAPTER_LOG_VALUE;
  }

  if (typeof value === "string") {
    return redactAdapterLogText(value);
  }

  if (value === null || typeof value === "number" || typeof value === "boolean") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => redactAdapterLogValue(fieldName, item));
  }

  return redactSensitiveAdapterLogRecord(value);
}

export function redactSensitiveAdapterLogRecord(record: AdapterLogRecord): AdapterLogRecord {
  return Object.fromEntries(
    Object.entries(record).map(([key, value]) => [key, redactAdapterLogValue(key, value)])
  );
}

export function createAdapterLogRedactionBehavior(): AdapterLogRedactionBehavior {
  return {
    redactLog: redactSensitiveAdapterLogRecord
  };
}

export function classifyAdapterError(failure: AdapterFailureSignal): AdapterErrorClassification {
  if (failure.timedOut) return "timeout";
  if (failure.statusCode === 429) return "rate_limited";
  if (failure.statusCode === 401 || failure.statusCode === 403) return "authentication";
  if (failure.statusCode === 408 || failure.statusCode === 504) return "timeout";
  if (failure.statusCode && failure.statusCode >= 500) return "vendor_unavailable";
  if (failure.statusCode && failure.statusCode >= 400) return "validation";
  if (/timeout/i.test(failure.reason)) return "timeout";
  if (/rate limit|throttle/i.test(failure.reason)) return "rate_limited";
  if (/unavailable|overloaded/i.test(failure.reason)) return "vendor_unavailable";
  if (/validation|invalid/i.test(failure.reason)) return "validation";
  return "transient";
}

export function createAdapterResilienceBehavior(): AdapterResilienceBehavior {
  return {
    resiliencePolicy: {
      ...adapterResiliencePolicy,
      retry: { ...adapterResiliencePolicy.retry, backoffMs: [...adapterResiliencePolicy.retry.backoffMs] },
      timeout: { ...adapterResiliencePolicy.timeout },
      circuitBreaker: { ...adapterResiliencePolicy.circuitBreaker },
      errorClassification: {
        ...adapterResiliencePolicy.errorClassification,
        classifications: [...adapterResiliencePolicy.errorClassification.classifications]
      }
    },
    classifyError: classifyAdapterError
  };
}

export function createAdapterHealthEventEmitter(metadata: AdapterHealthEventMetadata): AdapterHealthEventEmitter {
  return {
    emitHealthEvent(options = {}) {
      const status = options.status ?? "healthy";

      return createCanonicalEvent({
        eventType: "integration.health_reported",
        actorId: "system:integration-health",
        subjectId: metadata.adapterId,
        timestamp: options.checkedAt ?? "2026-07-04T00:00:00Z",
        sourceService: metadata.sourceService ?? "integration-adapter",
        correlationId: options.correlationId ?? `integration-health:${metadata.adapterId}`,
        previousState: {},
        newState: {
          adapterId: metadata.adapterId,
          providerId: metadata.providerId,
          domain: metadata.domain,
          status,
          ...(options.metrics?.apiLatencyMs !== undefined ? { apiLatencyMs: options.metrics.apiLatencyMs } : {}),
          ...(options.metrics?.errorRatePercent !== undefined ? { errorRatePercent: options.metrics.errorRatePercent } : {}),
          ...(options.metrics?.queueDepth !== undefined ? { queueDepth: options.metrics.queueDepth } : {}),
          ...(options.metrics?.eventLagSeconds !== undefined ? { eventLagSeconds: options.metrics.eventLagSeconds } : {})
        },
        ...(options.reason ? { reason: options.reason } : {}),
        payload: {
          adapterId: metadata.adapterId,
          providerId: metadata.providerId,
          domain: metadata.domain,
          status
        }
      });
    }
  };
}

export function hasRequiredAdapterResilienceBehavior(adapter: AdapterResilienceBehavior): boolean {
  const policy = adapter.resiliencePolicy;
  const timeoutClassification = adapter.classifyError({
    statusCode: 504,
    reason: "Gateway timeout",
    timedOut: true
  });
  const vendorClassification = adapter.classifyError({ statusCode: 503, reason: "Vendor unavailable" });

  return (
    policy.retry.maxAttempts > 1 &&
    policy.retry.retryableClassifications.includes("timeout") &&
    policy.retry.retryableClassifications.includes("vendor_unavailable") &&
    policy.timeout.requestTimeoutMs > 0 &&
    policy.circuitBreaker.failureThreshold > 0 &&
    policy.circuitBreaker.resetAfterMs > 0 &&
    policy.errorClassification.classifications.includes("validation") &&
    timeoutClassification === "timeout" &&
    vendorClassification === "vendor_unavailable"
  );
}

export function hasRequiredAdapterLogRedactionBehavior(adapter: AdapterLogRedactionBehavior): boolean {
  const redacted = adapter.redactLog({
    adapterId: "adapter-under-test",
    authorization: "Bearer vendor-token-123",
    requestPayload: {
      studentEmail: "learner@example.edu",
      score: 88
    },
    reason: "password=hunter2 token=abc123 email learner@example.edu ssn 123-45-6789"
  });

  return (
    redacted.adapterId === "adapter-under-test" &&
    redacted.authorization === REDACTED_ADAPTER_LOG_VALUE &&
    redacted.requestPayload === REDACTED_ADAPTER_LOG_VALUE &&
    redacted.reason === `password=${REDACTED_ADAPTER_LOG_VALUE} token=${REDACTED_ADAPTER_LOG_VALUE} email ${REDACTED_ADAPTER_LOG_VALUE} ssn ${REDACTED_ADAPTER_LOG_VALUE}`
  );
}

export function hasRequiredAdapterHealthEventEmitter(adapter: AdapterHealthEventEmitter): boolean {
  const event = adapter.emitHealthEvent({ status: "healthy", checkedAt: "2026-07-04T00:00:00Z" });

  return (
    event.event_type === "integration.health_reported" &&
    event.event_domain === "integration" &&
    event.actor_id === "system:integration-health" &&
    event.subject_id.length > 0 &&
    event.source_service === "integration-adapter" &&
    event.schema_version === "1.0.0" &&
    event.new_state.status === "healthy" &&
    typeof event.new_state.adapterId === "string" &&
    event.new_state.adapterId.length > 0 &&
    typeof event.new_state.providerId === "string" &&
    event.new_state.providerId.length > 0 &&
    typeof event.new_state.domain === "string" &&
    event.new_state.domain.length > 0 &&
    event.payload?.status === "healthy"
  );
}
