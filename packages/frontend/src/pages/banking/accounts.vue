<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const { t } = useI18n()
const { accounts, totalBalance, loading, fetchAccounts, deleteAccount } = useAccounts()

onMounted(async () => {
  await fetchAccounts()
})

const formatCurrency = (amount: number, currency = 'EUR') =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(amount)

const accountTypeIcon: Record<string, string> = {
  checking: 'mdi-bank',
  savings: 'mdi-piggy-bank',
  investment: 'mdi-chart-line',
  crypto: 'mdi-bitcoin',
  real_estate: 'mdi-home',
  loan: 'mdi-hand-coin',
  credit_card: 'mdi-credit-card',
  other: 'mdi-dots-horizontal',
}
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <h1 class="text-h4 font-weight-bold">{{ t('accounts.title') }}</h1>
      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        rounded="lg"
        data-cy="add-account"
      >
        {{ t('accounts.add') }}
      </v-btn>
    </div>

    <v-progress-linear v-if="loading" indeterminate color="primary" class="mb-4" />

    <v-row v-if="accounts.length">
      <v-col
        v-for="account in accounts"
        :key="account.id"
        cols="12"
        sm="6"
        lg="4"
      >
        <v-card rounded="xl" class="pa-4">
          <div class="d-flex align-center mb-4">
            <v-avatar color="primary" size="40" class="mr-3">
              <v-icon>{{ accountTypeIcon[account.type] || 'mdi-bank' }}</v-icon>
            </v-avatar>
            <div>
              <p class="text-body-1 font-weight-medium">{{ account.name }}</p>
              <p class="text-caption text-medium-emphasis">{{ account.institutionName }}</p>
            </div>
            <v-spacer />
            <v-menu>
              <template #activator="{ props }">
                <v-btn icon size="small" v-bind="props" aria-label="Options du compte">
                  <v-icon>mdi-dots-vertical</v-icon>
                </v-btn>
              </template>
              <v-list>
                <v-list-item
                  prepend-icon="mdi-delete"
                  :title="t('common.delete')"
                  base-color="error"
                  data-cy="delete-account"
                  @click="deleteAccount(account.id)"
                />
              </v-list>
            </v-menu>
          </div>

          <v-chip :color="t(`accounts.types.${account.type}`) ? 'default' : 'default'" size="small" class="mb-3">
            {{ t(`accounts.types.${account.type}`) }}
          </v-chip>

          <p class="text-h5 font-weight-bold">
            {{ formatCurrency(account.balance, account.currency) }}
          </p>
          <p class="text-caption text-medium-emphasis">{{ t('accounts.balance') }}</p>
        </v-card>
      </v-col>
    </v-row>

    <v-empty-state
      v-else-if="!loading"
      icon="mdi-bank-outline"
      :title="t('common.noData')"
    >
      <template #actions>
        <v-btn color="primary" prepend-icon="mdi-plus" data-cy="add-account-empty">
          {{ t('accounts.add') }}
        </v-btn>
      </template>
    </v-empty-state>
  </div>
</template>
