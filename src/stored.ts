import { ref, watch, type Ref } from 'vue'

/** A ref remembered on this device. Still works, unsaved, if storage is blocked. */
export function stored<T>(key: string, fallback: T, isValid: (value: unknown) => value is T): Ref<T> {
  function read(otherwise: T): T {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
      return isValid(saved) ? saved : fallback
    } catch {
      return otherwise // Blocked or unreadable storage.
    }
  }
  const value = ref(read(fallback)) as Ref<T>
  watch(value, (next) => {
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      // Nothing to do: the value lasts until the page closes.
    }
  })
  // Another tab, or another page before pressing Back, may have saved something newer.
  // Without this, the next change here would overwrite it.
  addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) value.value = read(value.value)
  })
  addEventListener('pageshow', (event) => {
    if (event.persisted) value.value = read(value.value)
  })
  return value
}
