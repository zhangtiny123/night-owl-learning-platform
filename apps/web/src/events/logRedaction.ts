export type LogValue =
  | string
  | number
  | boolean
  | null
  | LogValue[]
  | { readonly [key: string]: LogValue };

export type LogRecord = Record<string, LogValue>;

export const REDACTED_LOG_VALUE = "[REDACTED]";

const sensitiveLogFieldPattern = /(^|_)(authorization|password|passcode|secret|credential|token|api_?key|access_?key|private_?key|session_?id|ssn|social_?security|email|phone|birth_?date|date_?of_?birth|address)(_|$)/i;
const directPiiFieldPattern = /(^|_)(email|phone|mobile|address|birth_?date|date_?of_?birth|ssn|social_?security|first_?name|last_?name|full_?name|legal_?name|preferred_?name|display_?name|student_?name|mentor_?name|user_?name|username|ip_?address|user_?agent)(_|$)/i;
const bearerTokenPattern = /\bbearer\s+[a-z0-9._~+/-]+=*/gi;
const credentialAssignmentPattern = /\b(password|passcode|secret|credential|token|api[_-]?key|authorization|auth[_-]?token|access[_-]?token|refresh[_-]?token|private[_-]?key|session[_-]?id)\b\s*[:=]\s*(?:bearer\s+)?[^,\s|;]+/gi;
const emailAddressPattern = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const socialSecurityNumberPattern = /\b\d{3}-\d{2}-\d{4}\b/g;
const phoneNumberPattern = /(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}\b/g;

function normalizeLogFieldName(fieldName: string) {
  return fieldName.replace(/([a-z])([A-Z])/g, "$1_$2");
}

export function isSensitiveLogField(fieldName: string) {
  return sensitiveLogFieldPattern.test(normalizeLogFieldName(fieldName));
}

export function isDirectPiiField(fieldName: string) {
  return directPiiFieldPattern.test(normalizeLogFieldName(fieldName));
}

export function redactSensitiveLogText(value: string) {
  return value
    .replace(credentialAssignmentPattern, (_match, key: string) => `${key}=${REDACTED_LOG_VALUE}`)
    .replace(bearerTokenPattern, `Bearer ${REDACTED_LOG_VALUE}`)
    .replace(emailAddressPattern, REDACTED_LOG_VALUE)
    .replace(socialSecurityNumberPattern, REDACTED_LOG_VALUE)
    .replace(phoneNumberPattern, REDACTED_LOG_VALUE);
}

export function redactSensitiveLogValue(fieldName: string, value: string | number | boolean | null) {
  if (value === null || typeof value === "number" || typeof value === "boolean") {
    return value;
  }

  if (isSensitiveLogField(fieldName) || isDirectPiiField(fieldName)) {
    return REDACTED_LOG_VALUE;
  }

  return redactSensitiveLogText(value);
}

function redactLogValue(fieldName: string, value: LogValue): LogValue {
  if (isSensitiveLogField(fieldName) || isDirectPiiField(fieldName)) {
    return REDACTED_LOG_VALUE;
  }

  if (typeof value === "string") {
    return redactSensitiveLogText(value);
  }

  if (value === null || typeof value === "number" || typeof value === "boolean") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => redactLogValue(fieldName, item));
  }

  return redactLogRecord(value);
}

export function redactLogRecord(record: { readonly [key: string]: LogValue }): LogRecord {
  return Object.fromEntries(
    Object.entries(record).map(([key, value]) => [key, redactLogValue(key, value)])
  );
}
