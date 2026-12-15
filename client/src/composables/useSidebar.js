import { ref, computed, watch } from 'vue'

// Shared sidebar state (singleton pattern, same as useFilters).
// Everything below lives at module scope so that calling useSidebar() from
// several components does not register extra listeners or watchers.

const STORAGE_KEY = 'sidebar-collapsed'
const NARROW_QUERY = '(max-width: 1023px)'

// localStorage can throw (private mode, blocked storage), so every access is guarded.
const readStoredCollapsed = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true'
  } catch (err) {
    return false
  }
}

const collapsed = ref(readStoredCollapsed())

watch(collapsed, (value) => {
  try {
    localStorage.setItem(STORAGE_KEY, String(value))
  } catch (err) {
    // Ignore: the preference just won't persist.
  }
})

// Below 1024px the sidebar is forced into icons-only mode, regardless of the
// stored preference. The stored preference itself is left untouched so it is
// honoured again when the viewport grows back.
const hasMatchMedia = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
const narrowQuery = hasMatchMedia ? window.matchMedia(NARROW_QUERY) : null
const isNarrow = ref(narrowQuery ? narrowQuery.matches : false)

if (narrowQuery) {
  const onChange = (event) => {
    isNarrow.value = event.matches
  }
  // Safari < 14 only supports the deprecated addListener API.
  if (typeof narrowQuery.addEventListener === 'function') {
    narrowQuery.addEventListener('change', onChange)
  } else if (typeof narrowQuery.addListener === 'function') {
    narrowQuery.addListener(onChange)
  }
}

const isCollapsed = computed(() => collapsed.value || isNarrow.value)

export function useSidebar() {
  const toggleCollapsed = () => {
    collapsed.value = !collapsed.value
  }

  return {
    // State
    collapsed,
    isNarrow,

    // Computed
    isCollapsed,

    // Methods
    toggleCollapsed
  }
}
