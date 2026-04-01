<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const { t } = useI18n()
const { accounts, totalBalance, fetchAccounts, loading } = useAccounts()

onMounted(async () => {
  await fetchAccounts()
})

const formatCurrency = (amount: number, currency = 'EUR') =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(amount)
</script>

<template>
  <div>
    <h1 class="text-h4 font-weight-bold mb-6">{{ t('dashboard.title') }}</h1>

    <!-- Patrimoine total -->
    <v-row class="mb-6">
      <v-col cols="12" md="4">
        <v-card color="primary" rounded="xl" class="pa-6">
          <p class="text-caption text-white opacity-80 mb-1">{{ t('dashboard.totalWealth') }}</p>
          <p class="text-h4 font-weight-bold text-white">
            <v-progress-circular v-if="loading" indeterminate size="24" color="white" />
            <span v-else>{{ formatCurrency(totalBalance) }}</span>
          </p>
        </v-card>
      </v-col>
      <v-col cols="12" md="4">
        <v-card color="surface-variant" rounded="xl" class="pa-6">
          <p class="text-caption text-medium-emphasis mb-1">{{ t('accounts.title') }}</p>
          <p class="text-h4 font-weight-bold">{{ accounts.length }}</p>
        </v-card>
      </v-col>
    </v-row>

    <!-- Comptes récents -->
    <v-card rounded="xl">
      <v-card-title class="pa-6 pb-0">{{ t('accounts.title') }}</v-card-title>
      <v-card-text>
        <v-progress-linear v-if="loading" indeterminate color="primary" />
        <v-list v-else-if="accounts.length">
          <v-list-item
            v-for="account in accounts"
            :key="account.id"
            :title="account.name"
            :subtitle="account.institutionName"
            rounded="lg"
          >
            <template #append>
              <span class="text-body-1 font-weight-medium">
                {{ formatCurrency(account.balance, account.currency) }}
              </span>
            </template>
          </v-list-item>
        </v-list>
        <v-empty-state
          v-else
          icon="mdi-bank-outline"
          :title="t('common.noData')"
        />
      </v-card-text>
    </v-card>
  </div>
</template>
