import { ref, watch, type Ref } from 'vue'

/** A ref remembered on this device. Still works, unsaved, if storage is blocked. */
export function stored<T>(key: string, fallback: T, isValid: (value: unknown) => value is T): Ref<T> {
  let initial = fallback
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (isValid(saved)) initial = saved
  } catch {
    // Blocked or unreadable storage: use the fallback.
  }
  const value = ref(initial) as Ref<T>
  watch(value, (next) => {
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      // Nothing to do: the value lasts until the page closes.
    }
  })
  return value
}
