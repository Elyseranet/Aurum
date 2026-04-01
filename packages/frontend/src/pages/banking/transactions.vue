<script setup lang="ts">
import type { ITransactionFilter } from '@shared/interfaces'
import { TRANSACTION_TYPE } from '@shared/enums'

definePageMeta({ middleware: 'auth' })

const { t } = useI18n()
const { transactions, total, page, totalPages, loading, fetchTransactions, changePage } = useTransactions()
const { accounts } = useAccounts()

const filter = reactive<ITransactionFilter>({
  accountId: undefined,
  type: undefined,
  from: undefined,
  to: undefined,
  search: undefined,
})

onMounted(async () => {
  await fetchTransactions(filter)
})

async function applyFilter() {
  await fetchTransactions(filter)
}

async function resetFilter() {
  filter.accountId = undefined
  filter.type = undefined
  filter.from = undefined
  filter.to = undefined
  filter.search = undefined
  await fetchTransactions()
}

const formatCurrency = (amount: number, currency = 'EUR') =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(amount)

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })

const typeOptions = Object.values(TRANSACTION_TYPE).map((v) => ({
  title: t(`transactions.types.${v}`),
  value: v,
}))
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <h1 class="text-h4 font-weight-bold">{{ t('transactions.title') }}</h1>
      <span class="text-caption text-medium-emphasis">{{ total }} transaction(s)</span>
    </div>

    <!-- Filtres -->
    <v-card rounded="xl" class="pa-4 mb-4">
      <v-row dense>
        <v-col cols="12" sm="4">
          <v-text-field
            v-model="filter.search"
            :label="t('common.search')"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            clearable
            data-cy="tx-search"
            @keyup.enter="applyFilter"
          />
        </v-col>
        <v-col cols="6" sm="2">
          <v-select
            v-model="filter.type"
            :label="t('transactions.type')"
            :items="typeOptions"
            variant="outlined"
            density="compact"
            clearable
          />
        </v-col>
        <v-col cols="6" sm="2">
          <v-select
            v-model="filter.accountId"
            :label="t('transactions.account')"
            :items="accounts.map(a => ({ title: a.name, value: a.id }))"
            variant="outlined"
            density="compact"
            clearable
          />
        </v-col>
        <v-col cols="6" sm="2">
          <v-text-field
            v-model="filter.from"
            :label="'Depuis'"
            type="date"
            variant="outlined"
            density="compact"
          />
        </v-col>
        <v-col cols="6" sm="2">
          <v-text-field
            v-model="filter.to"
            :label="'Jusqu\'au'"
            type="date"
            variant="outlined"
            density="compact"
          />
        </v-col>
      </v-row>
      <div class="d-flex ga-2 justify-end mt-1">
        <v-btn variant="text" size="small" @click="resetFilter">{{ t('common.reset') }}</v-btn>
        <v-btn color="primary" size="small" :loading="loading" data-cy="tx-filter" @click="applyFilter">
          {{ t('common.filter') }}
        </v-btn>
      </div>
    </v-card>

    <!-- Liste -->
    <v-card rounded="xl">
      <v-progress-linear v-if="loading" indeterminate color="primary" />

      <v-list v-if="transactions.length" lines="two">
        <v-list-item
          v-for="tx in transactions"
          :key="tx.id"
          rounded="lg"
          data-cy="transaction-row"
        >
          <template #prepend>
            <v-avatar
              :color="Number(tx.amount) >= 0 ? 'success' : 'error'"
              size="36"
              class="mr-3"
            >
              <v-icon size="18">
                {{ Number(tx.amount) >= 0 ? 'mdi-arrow-down' : 'mdi-arrow-up' }}
              </v-icon>
            </v-avatar>
          </template>

          <template #title>
            <span class="text-body-2 font-weight-medium">{{ tx.label }}</span>
          </template>

          <template #subtitle>
            <span class="text-caption text-medium-emphasis">
              {{ formatDate(tx.date) }}
              <span v-if="tx.categoryLabel"> · {{ tx.categoryLabel }}</span>
            </span>
          </template>

          <template #append>
            <span
              class="text-body-2 font-weight-bold"
              :class="Number(tx.amount) >= 0 ? 'text-success' : 'text-error'"
            >
              {{ Number(tx.amount) >= 0 ? '+' : '' }}{{ formatCurrency(Number(tx.amount), tx.currency) }}
            </span>
          </template>
        </v-list-item>
      </v-list>

      <v-empty-state
        v-else-if="!loading"
        icon="mdi-swap-horizontal"
        :title="t('common.noData')"
        class="py-8"
      />
    </v-card>

    <!-- Pagination -->
    <div v-if="totalPages > 1" class="d-flex justify-center mt-4">
      <v-pagination
        :model-value="page"
        :length="totalPages"
        :total-visible="5"
        @update:model-value="(p) => changePage(p, filter)"
      />
    </div>
  </div>
</template>
