const terminalStates = new Set(["passed", "not_passed", "revision_needed"])
const retakeStates = new Set(["passed", "not_passed"])
const submittableStates = new Set(["eligible", "in_progress", "revision_needed"])
const allowedTypes = new Set(["application/pdf", "text/plain", "image/png", "image/jpeg"])
const allowedExtensions = /\.(pdf|txt|png|jpe?g)$/i

export function assessmentDestination(attemptId: number, state: string) {
  return terminalStates.has(state)
    ? `/student/assessments/${attemptId}/result`
    : `/student/assessments/${attemptId}`
}

export function canSubmit(state: string) {
  return submittableStates.has(state)
}

export function canStartNewAttempt(state: string) {
  return retakeStates.has(state)
}

export function validateEvidenceFiles(files: File[]) {
  if (!files.length || files.length > 3) return "Choose between one and three files."
  if (files.some((file) => file.size <= 0 || file.size > 5 * 1024 * 1024)) {
    return "Each file must be non-empty and no larger than 5 MiB."
  }
  if (files.some((file) => !allowedTypes.has(file.type) || !allowedExtensions.test(file.name))) {
    return "Use PDF, plain text, PNG, or JPEG files."
  }
  return null
}

export function newIdempotencyKey(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`
}

export function formatBytes(value: number) {
  return value < 1024 * 1024
    ? `${Math.ceil(value / 1024)} KiB`
    : `${(value / 1024 / 1024).toFixed(1)} MiB`
}

export function formatAssessmentDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(value)
  )
}
