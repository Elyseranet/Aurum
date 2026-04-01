<script setup lang="ts">
const uiStore = useUiStore()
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
