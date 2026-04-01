<script setup lang="ts">
const uiStore = useUiStore()
const { notifications, unreadCount, hasUnread, fetchNotifications, markAllRead, markOneRead, deleteOne } = useNotifications()

const notifMenu = ref(false)

onMounted(() => fetchNotifications())

const NOTIF_COLORS: Record<string, string> = {
  info: 'info',
  success: 'success',
  warning: 'warning',
  alert: 'error',
}

const NOTIF_ICONS: Record<string, string> = {
  info: 'mdi-information-outline',
  success: 'mdi-check-circle-outline',
  warning: 'mdi-alert-outline',
  alert: 'mdi-bell-alert-outline',
}
</script>

<template>
  <v-app :theme="uiStore.theme">
    <v-navigation-drawer
      v-model="uiStore.sidebarOpen"
      :rail="false"
      permanent
      color="surface"
    >
      <v-list-item
        prepend-icon="mdi-gold"
        title="Aurum"
        nav
        class="py-4"
      />

      <v-divider />

      <v-list density="compact" nav>
        <v-list-item
          prepend-icon="mdi-view-dashboard"
          :title="$t('nav.dashboard')"
          to="/dashboard"
          rounded="lg"
          data-cy="nav-dashboard"
        />
        <v-list-item
          prepend-icon="mdi-bank"
          :title="$t('nav.accounts')"
          to="/banking/accounts"
          rounded="lg"
          data-cy="nav-accounts"
        />
        <v-list-item
          prepend-icon="mdi-swap-horizontal"
          :title="$t('nav.transactions')"
          to="/banking/transactions"
          rounded="lg"
          data-cy="nav-transactions"
        />
        <v-list-item
          prepend-icon="mdi-chart-pie"
          :title="$t('nav.expenses')"
          to="/expenses"
          rounded="lg"
          data-cy="nav-expenses"
        />
        <v-list-item
          prepend-icon="mdi-chart-line-variant"
          :title="$t('nav.investments')"
          to="/investments"
          rounded="lg"
          data-cy="nav-investments"
        />
        <v-list-item
          prepend-icon="mdi-repeat"
          :title="$t('nav.subscriptions')"
          to="/subscriptions"
          rounded="lg"
          data-cy="nav-subscriptions"
        />
      </v-list>

      <template #append>
        <v-divider />
        <v-list density="compact" nav>
          <v-list-item
            prepend-icon="mdi-cog"
            :title="$t('nav.settings')"
            to="/settings"
            rounded="lg"
          />
        </v-list>
      </template>
    </v-navigation-drawer>

    <v-app-bar color="surface" border="b">
      <v-app-bar-nav-icon
        :aria-label="$t('nav.dashboard')"
        @click="uiStore.toggleSidebar"
      />
      <v-spacer />
      <v-btn
        icon
        :aria-label="uiStore.theme === 'dark' ? 'Mode clair' : 'Mode sombre'"
        @click="uiStore.toggleTheme"
      >
        <v-icon>{{ uiStore.theme === 'dark' ? 'mdi-weather-sunny' : 'mdi-weather-night' }}</v-icon>
      </v-btn>

      <!-- Notification bell -->
      <v-menu v-model="notifMenu" :close-on-content-click="false" max-width="380">
        <template #activator="{ props }">
          <v-btn icon v-bind="props" aria-label="Notifications" data-cy="notif-bell">
            <v-badge
              :content="unreadCount"
              :model-value="hasUnread"
              color="error"
              floating
            >
              <v-icon>mdi-bell-outline</v-icon>
            </v-badge>
          </v-btn>
        </template>

        <v-card rounded="xl" min-width="340">
          <v-card-title class="d-flex align-center justify-space-between pa-4 pb-2">
            <span class="text-subtitle-1 font-weight-semibold">Notifications</span>
            <v-btn
              v-if="hasUnread"
              variant="text"
              size="small"
              color="primary"
              @click="markAllRead"
            >
              Tout marquer lu
            </v-btn>
          </v-card-title>

          <v-divider />

          <v-list v-if="notifications.length" lines="two" max-height="400" style="overflow-y: auto">
            <v-list-item
              v-for="n in notifications"
              :key="n.id"
              :class="{ 'opacity-60': n.isRead }"
              rounded="lg"
              @click="!n.isRead && markOneRead(n.id)"
            >
              <template #prepend>
                <v-avatar :color="NOTIF_COLORS[n.type] ?? 'primary'" size="32" class="mr-2">
                  <v-icon size="16">{{ NOTIF_ICONS[n.type] ?? 'mdi-bell' }}</v-icon>
                </v-avatar>
              </template>
              <template #title>
                <span class="text-body-2 font-weight-medium">{{ n.title }}</span>
                <v-icon v-if="!n.isRead" size="8" color="primary" class="ml-1">mdi-circle</v-icon>
              </template>
              <template #subtitle>
                <span class="text-caption">{{ n.message }}</span>
              </template>
              <template #append>
                <v-btn
                  icon="mdi-close"
                  size="x-small"
                  variant="text"
                  :aria-label="$t('common.delete')"
                  @click.stop="deleteOne(n.id)"
                />
              </template>
            </v-list-item>
          </v-list>

          <div v-else class="pa-6 text-center text-medium-emphasis text-body-2">
            Aucune notification
          </div>
        </v-card>
      </v-menu>
    </v-app-bar>

    <v-main>
      <v-container fluid class="pa-6">
        <slot />
      </v-container>
    </v-main>

    <!-- Toast notifications -->
    <v-snackbar
      v-for="toast in uiStore.toasts"
      :key="toast.id"
      :model-value="true"
      :color="toast.type"
      :timeout="toast.timeout"
      location="bottom right"
      @update:model-value="uiStore.dismissToast(toast.id)"
    >
      {{ toast.message }}
    </v-snackbar>
  </v-app>
</template>
