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
