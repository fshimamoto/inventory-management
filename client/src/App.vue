<template>
  <div class="app">
    <AppSidebar
      @show-profile-details="showProfileDetails = true"
      @show-tasks="showTasks = true"
    />

    <div class="app-main">
      <div class="page-bar">
        <FilterBar />
        <!-- One wrapper so the two buttons stay together when the bar wraps on phones. -->
        <div class="page-bar-actions">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </div>

      <main class="main-content">
        <router-view />
      </main>
    </div>

    <ProfileDetailsModal
      :is-open="showProfileDetails"
      @close="showProfileDetails = false"
    />

    <TasksModal
      :is-open="showTasks"
      :tasks="tasks"
      @close="showTasks = false"
      @add-task="addTask"
      @delete-task="deleteTask"
      @toggle-task="toggleTask"
    />
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue'
import { api } from './api'
import { useAuth } from './composables/useAuth'
import { useI18n } from './composables/useI18n'
import FilterBar from './components/FilterBar.vue'
import AppSidebar from './components/AppSidebar.vue'
import ProfileDetailsModal from './components/ProfileDetailsModal.vue'
import TasksModal from './components/TasksModal.vue'
import LanguageSwitcher from './components/LanguageSwitcher.vue'
import ThemeToggle from './components/ThemeToggle.vue'

export default {
  name: 'App',
  components: {
    FilterBar,
    AppSidebar,
    ProfileDetailsModal,
    TasksModal,
    LanguageSwitcher,
    ThemeToggle
  },
  setup() {
    const { currentUser } = useAuth()
    const { t } = useI18n()
    const showProfileDetails = ref(false)
    const showTasks = ref(false)
    const apiTasks = ref([])

    // Merge mock tasks from currentUser with API tasks
    const tasks = computed(() => {
      return [...currentUser.value.tasks, ...apiTasks.value]
    })

    const loadTasks = async () => {
      try {
        apiTasks.value = await api.getTasks()
      } catch (err) {
        console.error('Failed to load tasks:', err)
      }
    }

    const addTask = async (taskData) => {
      try {
        const newTask = await api.createTask(taskData)
        // Add new task to the beginning of the array
        apiTasks.value.unshift(newTask)
      } catch (err) {
        console.error('Failed to add task:', err)
      }
    }

    const deleteTask = async (taskId) => {
      try {
        // Check if it's a mock task (from currentUser)
        const isMockTask = currentUser.value.tasks.some(t => t.id === taskId)

        if (isMockTask) {
          // Remove from mock tasks
          const index = currentUser.value.tasks.findIndex(t => t.id === taskId)
          if (index !== -1) {
            currentUser.value.tasks.splice(index, 1)
          }
        } else {
          // Remove from API tasks
          await api.deleteTask(taskId)
          apiTasks.value = apiTasks.value.filter(t => t.id !== taskId)
        }
      } catch (err) {
        console.error('Failed to delete task:', err)
      }
    }

    const toggleTask = async (taskId) => {
      try {
        // Check if it's a mock task (from currentUser)
        const mockTask = currentUser.value.tasks.find(t => t.id === taskId)

        if (mockTask) {
          // Toggle mock task status
          mockTask.status = mockTask.status === 'pending' ? 'completed' : 'pending'
        } else {
          // Toggle API task
          const updatedTask = await api.toggleTask(taskId)
          const index = apiTasks.value.findIndex(t => t.id === taskId)
          if (index !== -1) {
            apiTasks.value[index] = updatedTask
          }
        }
      } catch (err) {
        console.error('Failed to toggle task:', err)
      }
    }

    onMounted(loadTasks)

    return {
      t,
      showProfileDetails,
      showTasks,
      tasks,
      addTask,
      deleteTask,
      toggleTask
    }
  }
}
</script>

<style>
/*
 * Design tokens. `:root` is the light theme; `[data-theme="dark"]` overrides the
 * same names (the attribute is set on <html> by the inline script in index.html
 * and kept in sync by composables/useTheme.js).
 * Components must use these tokens only: no hard-coded neutral colors.
 */
:root {
  color-scheme: light;

  /* Surfaces */
  --color-bg: #f8fafc;               /* page background */
  --color-surface: #ffffff;          /* cards, page bar, table body */
  --color-surface-subtle: #f8fafc;   /* table header, zebra, header strips inside cards */
  --color-surface-hover: #f1f5f9;    /* row / button / list-item hover */
  --color-surface-raised: #ffffff;   /* modals and dropdowns (lighter than surface in dark) */
  --color-input-bg: #ffffff;         /* text inputs and selects */

  /* Text */
  --color-text: #0f172a;             /* headings, values, primary text */
  --color-text-secondary: #334155;   /* table cells, th, menu items, body copy */
  --color-text-muted: #64748b;       /* labels, captions, hints */
  --color-text-faint: #94a3b8;       /* placeholders, disabled, axis labels */
  --color-on-accent: #ffffff;        /* text/icons on solid primary / semantic / neutral-solid fills */

  /* Borders */
  --color-border: #e2e8f0;           /* card and section borders */
  --color-border-strong: #cbd5e1;    /* card hover, outlined buttons */
  --color-border-subtle: #f1f5f9;    /* row dividers inside tables and lists */
  --color-border-hover: #94a3b8;     /* hover border of selects and outlined buttons */
  --color-input-border: #cbd5e1;     /* resting border of inputs and selects */

  /* Progress tracks and chart scaffolding */
  --color-track: #f1f5f9;            /* empty part of progress bars, donut ring */
  --color-track-strong: #cbd5e1;     /* gridlines, empty bars, axis lines */

  /* Primary */
  --color-primary: #2563eb;          /* solid fills: buttons, badges, active bars (pair with --color-on-accent) */
  --color-primary-hover: #1d4ed8;    /* hover of solid primary fills */
  --color-primary-ink: #2563eb;      /* primary as TEXT / links / icons (lighter in dark for AA) */
  --color-primary-soft: #eff6ff;     /* tinted background: active item, selected row, clickable-row hover */
  --gradient-primary: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); /* avatars, primary CTA; replaces #667eea->#764ba2 */

  /* Semantic colors as text / icons on a surface */
  --color-success: #059669;
  --color-info: #2563eb;
  --color-warning: #ca8a04;
  --color-warning-strong: #ea580c;
  --color-danger: #dc2626;

  /* Status chips: soft background + readable ink */
  --color-success-soft: #d1fae5;
  --color-success-ink: #065f46;
  --color-warning-soft: #fed7aa;
  --color-warning-ink: #92400e;
  --color-danger-soft: #fecaca;
  --color-danger-ink: #991b1b;
  --color-info-soft: #dbeafe;
  --color-info-ink: #1e40af;
  --color-stable-soft: #e0e7ff;      /* "stable" trend badge (indigo) */
  --color-stable-ink: #3730a3;
  --color-purple-soft: #f5f3ff;      /* operational-cost accent surfaces */
  --color-purple-ink: #5b21b6;

  /* Tinted panels (summary cards, alerts): very light surface + matching border */
  --color-success-surface: #f0fdf4;
  --color-success-border: #a7f3d0;
  --color-info-surface: #eff6ff;
  --color-info-border: #bfdbfe;
  --color-warning-surface: #fffbeb;
  --color-warning-border: #fed7aa;
  --color-danger-surface: #fef2f2;
  --color-danger-border: #fecaca;
  --color-purple-surface: #f5f3ff;
  --color-purple-border: #c4b5fd;

  /* Neutral solid button (e.g. "view" actions): white text on top */
  --color-neutral-solid: #64748b;
  --color-neutral-solid-hover: #475569;

  /* Chart fills: saturated, same hue in both themes. Use instead of hard-coded hex. */
  --color-chart-success: #10b981;
  --color-chart-info: #3b82f6;
  --color-chart-info-strong: #2563eb; /* hover of info bars */
  --color-chart-warning: #f59e0b;
  --color-chart-danger: #ef4444;
  --color-chart-purple: #8b5cf6;
  --color-chart-neutral: #64748b;

  /* Overlay and focus */
  --color-overlay: rgba(0, 0, 0, 0.5);          /* modal scrim */
  --color-focus: #2563eb;                        /* outline color for :focus-visible */
  --focus-ring: 0 0 0 3px rgba(37, 99, 235, 0.15); /* box-shadow ring for inputs on focus */

  /* Sidebar (dark slate in both themes) */
  --sidebar-bg: #0f172a;
  --sidebar-text: #e2e8f0;
  --sidebar-text-strong: #ffffff;
  --sidebar-text-muted: #94a3b8;
  --sidebar-hover-bg: rgba(255, 255, 255, 0.06);
  --sidebar-active-bg: rgba(59, 130, 246, 0.18);
  --sidebar-accent: #60a5fa;         /* active bar */
  --sidebar-focus: #93c5fd;          /* focus ring on dark sidebar */
  --sidebar-border: rgba(148, 163, 184, 0.16);

  /* Spacing: 4px scale */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.25rem;
  --space-6: 1.5rem;
  --space-8: 2rem;

  /* Shape and depth */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 12px;
  --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
  --shadow-md: 0 4px 12px rgba(15, 23, 42, 0.08);
  --shadow-lg: 0 10px 25px rgba(15, 23, 42, 0.12);
  --shadow-xl: 0 20px 50px rgba(15, 23, 42, 0.15);  /* modals */

  /* Layout */
  --sidebar-w: 240px;
  --sidebar-w-collapsed: 72px;
  --pagebar-h: 64px;
  --content-max: 1600px;
  --transition: 0.2s ease;
}

[data-theme="dark"] {
  color-scheme: dark;

  --color-bg: #0b1220;
  --color-surface: #131c2e;
  --color-surface-subtle: #182338;
  --color-surface-hover: #1d2a42;
  --color-surface-raised: #1a2540;
  --color-input-bg: #0f1829;

  --color-text: #e2e8f0;
  --color-text-secondary: #cbd5e1;
  --color-text-muted: #94a3b8;
  --color-text-faint: #7b8aa3;
  --color-on-accent: #ffffff;

  --color-border: #243049;
  --color-border-strong: #334155;
  --color-border-subtle: #1c2840;
  --color-border-hover: #475569;
  --color-input-border: #475569;

  --color-track: #243049;
  --color-track-strong: #334155;

  /* White on #2563eb is 5.2:1 (white on #3b82f6 would only be 3.7:1), so fills stay #2563eb. */
  --color-primary: #2563eb;
  --color-primary-hover: #1d4ed8;     /* darker, not lighter: white on #1d4ed8 is 6.7:1 */
  --color-primary-ink: #60a5fa;
  --color-primary-soft: rgba(59, 130, 246, 0.16);
  --gradient-primary: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);

  --color-success: #34d399;
  --color-info: #60a5fa;
  --color-warning: #fbbf24;
  --color-warning-strong: #fb923c;
  --color-danger: #f87171;

  --color-success-soft: rgba(16, 185, 129, 0.16);
  --color-success-ink: #6ee7b7;
  --color-warning-soft: rgba(245, 158, 11, 0.16);
  --color-warning-ink: #fcd34d;
  --color-danger-soft: rgba(239, 68, 68, 0.16);
  --color-danger-ink: #fca5a5;
  --color-info-soft: rgba(59, 130, 246, 0.16);
  --color-info-ink: #93c5fd;
  --color-stable-soft: rgba(99, 102, 241, 0.18);
  --color-stable-ink: #a5b4fc;
  --color-purple-soft: rgba(139, 92, 246, 0.16);
  --color-purple-ink: #c4b5fd;

  --color-success-surface: rgba(16, 185, 129, 0.08);
  --color-success-border: rgba(16, 185, 129, 0.32);
  --color-info-surface: rgba(59, 130, 246, 0.08);
  --color-info-border: rgba(59, 130, 246, 0.32);
  --color-warning-surface: rgba(245, 158, 11, 0.08);
  --color-warning-border: rgba(245, 158, 11, 0.32);
  --color-danger-surface: rgba(239, 68, 68, 0.08);
  --color-danger-border: rgba(239, 68, 68, 0.32);
  --color-purple-surface: rgba(139, 92, 246, 0.08);
  --color-purple-border: rgba(139, 92, 246, 0.36);

  --color-neutral-solid: #475569;
  --color-neutral-solid-hover: #64748b;

  --color-chart-success: #10b981;
  --color-chart-info: #3b82f6;
  --color-chart-info-strong: #60a5fa;
  --color-chart-warning: #f59e0b;
  --color-chart-danger: #ef4444;
  --color-chart-purple: #8b5cf6;
  --color-chart-neutral: #94a3b8;

  --color-overlay: rgba(2, 6, 14, 0.72);
  --color-focus: #60a5fa;
  --focus-ring: 0 0 0 3px rgba(96, 165, 250, 0.35);

  /* Sidebar goes darker than the page so it stays the visual anchor. */
  --sidebar-bg: #070d19;
  --sidebar-border: rgba(148, 163, 184, 0.12);

  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.4);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.45);
  --shadow-lg: 0 10px 25px rgba(0, 0, 0, 0.55);
  --shadow-xl: 0 20px 50px rgba(0, 0, 0, 0.65);
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* No transition on body/background: it would flash on first paint and on theme switch. */
body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background: var(--color-bg);
  color: var(--color-text-secondary);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Native option popups ignore inherited colors in some browsers. */
select option {
  background: var(--color-surface-raised);
  color: var(--color-text);
}

/*
 * Shell: sidebar | main column.
 * z-index order: sidebar (40) < page bar (50) < dropdowns/modals (1000+).
 * Never give .app or .app-main a z-index/transform: it would trap the modals.
 */
.app {
  display: grid;
  /* The sidebar sets its own width (animated); minmax(0, 1fr) stops wide tables from stretching the page. */
  grid-template-columns: auto minmax(0, 1fr);
  min-height: 100vh;
}

.app-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.page-bar {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: flex-end;
  gap: var(--space-4);
  min-height: var(--pagebar-h);
  padding: var(--space-3) var(--space-8);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

.page-bar-actions {
  display: flex;
  align-items: flex-end;
  gap: var(--space-2);
  flex-shrink: 0;
  margin-left: auto;
}

.main-content {
  flex: 1;
  max-width: var(--content-max);
  width: 100%;
  margin: 0 auto;
  padding: var(--space-6) var(--space-8);
}

.page-header {
  margin-bottom: var(--space-6);
}

.page-header h2 {
  font-size: 1.625rem;
  font-weight: 700;
  color: var(--color-text);
  margin-bottom: var(--space-1);
  letter-spacing: -0.025em;
}

.page-header p {
  color: var(--color-text-muted);
  font-size: 0.938rem;
}

.stats-grid {
  display: grid;
  /* min(..., 100%) keeps a single column from overflowing on phones (content is ~256px wide there). */
  grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
  gap: var(--space-5);
  margin-bottom: var(--space-6);
}

.stat-card {
  background: var(--color-surface);
  padding: var(--space-5);
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-sm);
  transition: border-color var(--transition), box-shadow var(--transition);
}

.stat-card:hover {
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-md);
}

.stat-label {
  color: var(--color-text-muted);
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: var(--space-2);
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: var(--color-text);
  letter-spacing: -0.025em;
}

.stat-card.warning .stat-value {
  color: var(--color-warning-strong);
}

.stat-card.success .stat-value {
  color: var(--color-success);
}

.stat-card.danger .stat-value {
  color: var(--color-danger);
}

.stat-card.info .stat-value {
  color: var(--color-info);
}

.card {
  background: var(--color-surface);
  border-radius: var(--radius-md);
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-sm);
  margin-bottom: var(--space-6);
  transition: box-shadow var(--transition), border-color var(--transition);
}

.card:hover {
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-md);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-4);
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--color-border);
}

.card-title {
  font-size: 1.063rem;
  font-weight: 700;
  color: var(--color-text);
  letter-spacing: -0.02em;
}

.table-container {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

thead {
  background: var(--color-surface-subtle);
  border-top: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
}

th {
  text-align: left;
  padding: var(--space-3);
  font-weight: 600;
  color: var(--color-text-muted);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

td {
  padding: var(--space-3);
  border-top: 1px solid var(--color-border-subtle);
  color: var(--color-text-secondary);
  font-size: 0.875rem;
}

tbody tr {
  transition: background-color 0.15s ease;
}

tbody tr:hover {
  background: var(--color-surface-hover);
}

.badge {
  display: inline-block;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-sm);
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.025em;
}

.badge.success,
.badge.increasing {
  background: var(--color-success-soft);
  color: var(--color-success-ink);
}

.badge.warning,
.badge.medium {
  background: var(--color-warning-soft);
  color: var(--color-warning-ink);
}

.badge.danger,
.badge.decreasing,
.badge.high {
  background: var(--color-danger-soft);
  color: var(--color-danger-ink);
}

.badge.info,
.badge.low {
  background: var(--color-info-soft);
  color: var(--color-info-ink);
}

.badge.stable {
  background: var(--color-stable-soft);
  color: var(--color-stable-ink);
}

.loading {
  text-align: center;
  padding: var(--space-8);
  color: var(--color-text-muted);
  font-size: 0.938rem;
}

.error {
  background: var(--color-danger-surface);
  border: 1px solid var(--color-danger-border);
  color: var(--color-danger-ink);
  padding: var(--space-4);
  border-radius: var(--radius-md);
  margin: var(--space-4) 0;
  font-size: 0.938rem;
}

/* Tablet and phone: the sidebar is already forced to 72px, tighten the content gutters. */
@media (max-width: 1023px) {
  .page-bar {
    padding: var(--space-3) var(--space-6);
  }

  .main-content {
    padding: var(--space-5) var(--space-6);
  }
}

@media (max-width: 767px) {
  /* Language switcher + theme toggle move to their own top row; filters take the full width below it. */
  .page-bar {
    /* The wrapped filters make the bar ~180px tall: not worth pinning on a phone. */
    position: static;
    flex-wrap: wrap;
    align-items: stretch;
    padding: var(--space-3) var(--space-4);
    gap: var(--space-3);
  }

  .page-bar > .page-bar-actions {
    order: -1;
    margin-left: auto;
  }

  .page-bar > .filters-bar {
    flex: 1 1 100%;
  }

  .main-content {
    padding: var(--space-4);
  }
}
</style>
