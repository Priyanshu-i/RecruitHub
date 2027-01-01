export function formatDate(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDateTime(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function daysUntil(value: Date | string): number {
  const date = typeof value === 'string' ? new Date(value) : value
  return Math.ceil((date.getTime() - Date.now()) / 86_400_000)
}

export function deadlineLabel(value: Date | string): string {
  const days = daysUntil(value)
  if (days < 0) return 'Closed'
  if (days === 0) return 'Closes today'
  if (days === 1) return 'Closes tomorrow'
  return `${days} days left`
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function formatCtc(ctcLpa: number): string {
  return `${ctcLpa % 1 === 0 ? ctcLpa.toFixed(0) : ctcLpa.toFixed(1)} LPA`
}
