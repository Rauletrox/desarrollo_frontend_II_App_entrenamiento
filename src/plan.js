const storageKey = 'ritmo-plan-v1'

export function readPlan() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey))
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return {}
    return Object.fromEntries(
      Object.entries(stored).filter(([, status]) => ['pending', 'completed'].includes(status)),
    )
  } catch {
    return {}
  }
}

export function savePlan(plan) {
  localStorage.setItem(storageKey, JSON.stringify(plan))
}
