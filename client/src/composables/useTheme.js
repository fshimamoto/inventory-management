import { ref, watch } from 'vue'

// Shared theme state (singleton pattern, same as useSidebar).
// Everything below lives at module scope so that calling useTheme() from
// several components does not register extra listeners or watchers.
//
// The inline script in index.html applies the same rule before first paint:
// a stored 'light' | 'dark' wins, otherwise follow prefers-color-scheme.

const STORAGE_KEY = 'theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

const isValidTheme = (value) => value === 'light' || value === 'dark'

// localStorage can throw (private mode, blocked storage), so every access is guarded.
// Any value other than 'light' / 'dark' is treated as "no manual choice".
const readStoredTheme = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return isValidTheme(stored) ? stored : null
  } catch (err) {
    return null
  }
}

const hasMatchMedia = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
const darkQuery = hasMatchMedia ? window.matchMedia(DARK_QUERY) : null
const systemTheme = () => (darkQuery && darkQuery.matches ? 'dark' : 'light')

const storedTheme = readStoredTheme()

// True while the user has not picked a theme: only then do OS changes apply.
// Set to false by toggleTheme(); the persisted value keeps it false on later visits.
let followingSystem = storedTheme === null

const theme = ref(storedTheme || systemTheme())

// Reflect the theme on <html> so the [data-theme="dark"] token block applies.
// immediate: also covers init, in case the inline script in index.html did not run.
watch(theme, (value) => {
  document.documentElement.dataset.theme = value
}, { immediate: true })

if (darkQuery) {
  const onSystemChange = () => {
    if (followingSystem) {
      theme.value = systemTheme()
    }
  }
  // Safari < 14 only supports the deprecated addListener API.
  if (typeof darkQuery.addEventListener === 'function') {
    darkQuery.addEventListener('change', onSystemChange)
  } else if (typeof darkQuery.addListener === 'function') {
    darkQuery.addListener(onSystemChange)
  }
}

export function useTheme() {
  const toggleTheme = () => {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    // A manual choice is persisted and stops following the system.
    followingSystem = false
    try {
      localStorage.setItem(STORAGE_KEY, theme.value)
    } catch (err) {
      // Ignore: the choice just won't survive a reload.
    }
  }

  return {
    // State
    theme,

    // Methods
    toggleTheme
  }
}
