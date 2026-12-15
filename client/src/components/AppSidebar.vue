<template>
  <aside
    class="sidebar"
    :class="{ 'is-collapsed': isCollapsed }"
  >
    <div
      class="sidebar-brand"
      :title="isCollapsed ? t('nav.companyName') : undefined"
    >
      <span class="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" />
          <path d="M3.3 7.5L12 12.5l8.7-5" />
          <path d="M12 22V12.5" />
        </svg>
      </span>
      <div class="brand-text">
        <h1 class="brand-name">{{ t('nav.companyName') }}</h1>
        <span class="brand-subtitle">{{ t('nav.subtitle') }}</span>
      </div>
    </div>

    <nav class="sidebar-nav" :aria-label="t('nav.mainNavigation')">
      <ul class="nav-list">
        <li v-for="item in navItems" :key="item.path">
          <router-link
            :to="item.path"
            class="nav-link"
            exact-active-class="is-active"
            :title="isCollapsed ? t(item.labelKey) : undefined"
            :aria-label="isCollapsed ? t(item.labelKey) : undefined"
          >
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path v-for="d in item.icon" :key="d" :d="d" />
            </svg>
            <span class="nav-label">{{ t(item.labelKey) }}</span>
          </router-link>
        </li>
      </ul>
    </nav>

    <!-- No overflow:hidden here: the profile dropdown opens outside the sidebar box. -->
    <div class="sidebar-footer">
      <ProfileMenu
        :collapsed="isCollapsed"
        @show-profile-details="emit('show-profile-details')"
        @show-tasks="emit('show-tasks')"
      />

      <!-- Width is forced to icons-only on narrow screens, so the toggle is pointless there. -->
      <button
        v-if="!isNarrow"
        type="button"
        class="collapse-btn"
        :aria-label="collapseLabel"
        :title="collapseLabel"
        @click="toggleCollapsed"
      >
        <svg class="collapse-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" />
        </svg>
        <span class="nav-label">{{ collapseLabel }}</span>
      </button>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import ProfileMenu from './ProfileMenu.vue'
import { useI18n } from '../composables/useI18n'
import { useSidebar } from '../composables/useSidebar'

const emit = defineEmits(['show-profile-details', 'show-tasks'])

const { t } = useI18n()
const { isCollapsed, isNarrow, toggleCollapsed } = useSidebar()

// One entry per route in main.js. Each icon is a list of SVG path strings (24x24 grid).
const navItems = [
  {
    path: '/',
    labelKey: 'nav.overview',
    icon: [
      'M4 3h5a1 1 0 011 1v7a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1z',
      'M15 3h5a1 1 0 011 1v3a1 1 0 01-1 1h-5a1 1 0 01-1-1V4a1 1 0 011-1z',
      'M15 12h5a1 1 0 011 1v7a1 1 0 01-1 1h-5a1 1 0 01-1-1v-7a1 1 0 011-1z',
      'M4 16h5a1 1 0 011 1v3a1 1 0 01-1 1H4a1 1 0 01-1-1v-3a1 1 0 011-1z'
    ]
  },
  {
    path: '/inventory',
    labelKey: 'nav.inventory',
    icon: [
      'M21 8l-9-5-9 5v8l9 5 9-5V8z',
      'M3.3 7.5L12 12.5l8.7-5',
      'M12 22V12.5'
    ]
  },
  {
    path: '/orders',
    labelKey: 'nav.orders',
    icon: [
      'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2',
      'M10 3h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V4a1 1 0 011-1z',
      'M9 12h6',
      'M9 16h4'
    ]
  },
  {
    path: '/spending',
    labelKey: 'nav.finance',
    icon: [
      'M12 2v20',
      'M17 6H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6'
    ]
  },
  {
    path: '/demand',
    labelKey: 'nav.demandForecast',
    icon: [
      'M3 17l6-6 4 4 8-8',
      'M15 7h6v6'
    ]
  },
  {
    path: '/reports',
    labelKey: 'nav.reports',
    icon: [
      'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z',
      'M14 3v5h5',
      'M9 13h6',
      'M9 17h6'
    ]
  }
]

const collapseLabel = computed(() =>
  isCollapsed.value ? t('nav.expandSidebar') : t('nav.collapseSidebar')
)
</script>

<style scoped>
.sidebar {
  position: sticky;
  top: 0;
  align-self: start;
  height: 100vh;
  height: 100dvh;
  width: var(--sidebar-w);
  display: flex;
  flex-direction: column;
  background: var(--sidebar-bg);
  color: var(--sidebar-text);
  border-right: 1px solid var(--sidebar-border);
  /* Below the page bar (50) and far below modals (1000+). */
  z-index: 40;
  transition: width var(--transition);
}

.sidebar.is-collapsed {
  width: var(--sidebar-w-collapsed);
}

/* Brand */
.sidebar-brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: var(--pagebar-h);
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--sidebar-border);
  flex-shrink: 0;
}

.brand-mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border-radius: var(--radius-md);
  background: var(--color-primary);
  color: var(--color-on-accent);
}

.brand-mark svg {
  width: 22px;
  height: 22px;
}

.brand-text {
  min-width: 0;
  overflow: hidden;
  max-width: 200px;
  transition: max-width var(--transition), opacity var(--transition);
}

.brand-name {
  font-size: 0.938rem;
  font-weight: 700;
  line-height: 1.25;
  color: var(--sidebar-text-strong);
  letter-spacing: -0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.brand-subtitle {
  display: block;
  font-size: 0.75rem;
  line-height: 1.3;
  color: var(--sidebar-text-muted);
}

.sidebar.is-collapsed .brand-text {
  max-width: 0;
  opacity: 0;
}

/* Nav list scrolls on its own; brand and footer stay pinned. */
.sidebar-nav {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: var(--space-4) var(--space-3);
}

.nav-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.nav-link,
.collapse-btn {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  height: 40px;
  padding: 0 var(--space-3);
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--sidebar-text-muted);
  font-family: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  transition: background var(--transition), color var(--transition);
}

.nav-link:hover,
.collapse-btn:hover {
  background: var(--sidebar-hover-bg);
  color: var(--sidebar-text);
}

/* Inset ring so the scrolling nav list never clips it. */
.nav-link:focus-visible,
.collapse-btn:focus-visible {
  outline: 2px solid var(--sidebar-focus);
  outline-offset: -2px;
}

.nav-link.is-active {
  background: var(--sidebar-active-bg);
  color: var(--sidebar-text-strong);
}

/* 3px active bar on the left edge */
.nav-link.is-active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: var(--sidebar-accent);
}

.nav-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.nav-label {
  white-space: nowrap;
  overflow: hidden;
  max-width: 180px;
  transition: max-width var(--transition), opacity var(--transition);
}

.sidebar.is-collapsed .nav-label {
  max-width: 0;
  opacity: 0;
}

.sidebar.is-collapsed .nav-link,
.sidebar.is-collapsed .collapse-btn {
  gap: 0;
  padding: 0;
  justify-content: center;
}

/* Footer: profile + collapse toggle. Deliberately no overflow:hidden (dropdown must escape). */
.sidebar-footer {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-3);
  border-top: 1px solid var(--sidebar-border);
  flex-shrink: 0;
}

.collapse-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  transition: transform var(--transition);
}

.sidebar.is-collapsed .collapse-icon {
  transform: rotate(180deg);
}

@media (prefers-reduced-motion: reduce) {
  .sidebar,
  .brand-text,
  .nav-label,
  .collapse-icon {
    transition: none;
  }
}
</style>
