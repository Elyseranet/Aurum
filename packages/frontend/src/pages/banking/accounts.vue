<script setup lang="ts">
import AccountFormModal from '~/components/accounts/AccountFormModal.vue'
import type { IAccount } from '@shared/interfaces'

definePageMeta({ middleware: 'auth' })

const { t } = useI18n()
const { accounts, totalBalance, loading, fetchAccounts, deleteAccount } = useAccounts()

const showModal  = ref(false)
const editAccount = ref<IAccount | null>(null)

onMounted(fetchAccounts)

const formatCurrency = (amount: number, currency = 'EUR') =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(amount)

const accountTypeIcon: Record<string, string> = {
  checking:    'mdi-bank',
  savings:     'mdi-piggy-bank',
  investment:  'mdi-chart-line',
  crypto:      'mdi-bitcoin',
  real_estate: 'mdi-home',
  loan:        'mdi-hand-coin',
  credit_card: 'mdi-credit-card',
  other:       'mdi-dots-horizontal',
}

const TYPE_COLORS: Record<string, string> = {
  checking:    'blue',
  savings:     'green',
  investment:  'deep-purple',
  crypto:      'orange',
  real_estate: 'brown',
  loan:        'red',
  credit_card: 'indigo',
  other:       'grey',
}

function openAdd() {
  editAccount.value = null
  showModal.value = true
}

function openEdit(account: IAccount) {
  editAccount.value = account
  showModal.value = true
}
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold">{{ t('accounts.title') }}</h1>
        <p v-if="accounts.length" class="text-caption text-medium-emphasis mt-1">
          {{ t('accounts.total') }} :
          <span class="font-weight-semibold text-on-surface">
            {{ formatCurrency(totalBalance) }}
          </span>
        </p>
      </div>
      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        rounded="lg"
        data-cy="add-account"
        @click="openAdd"
      >
        {{ t('accounts.add') }}
      </v-btn>
    </div>

    <v-progress-linear v-if="loading" indeterminate color="primary" class="mb-4" rounded />

    <v-row v-if="accounts.length">
      <v-col
        v-for="account in accounts"
        :key="account.id"
        cols="12"
        sm="6"
        lg="4"
      >
        <v-card rounded="xl" class="pa-4" :opacity="account.isActive ? 1 : 0.6">
          <div class="d-flex align-center mb-4">
            <v-avatar :color="TYPE_COLORS[account.type] || 'primary'" size="40" class="mr-3">
              <v-icon size="20">{{ accountTypeIcon[account.type] || 'mdi-bank' }}</v-icon>
            </v-avatar>
            <div class="flex-1-1 overflow-hidden">
              <p class="text-body-1 font-weight-medium text-truncate">{{ account.name }}</p>
              <p class="text-caption text-medium-emphasis text-truncate">{{ account.institutionName }}</p>
            </div>
            <v-menu>
              <template #activator="{ props }">
                <v-btn icon size="small" variant="text" v-bind="props" aria-label="Options du compte">
                  <v-icon>mdi-dots-vertical</v-icon>
                </v-btn>
              </template>
              <v-list density="compact" rounded="lg">
                <v-list-item
                  prepend-icon="mdi-pencil-outline"
                  :title="t('common.edit')"
                  data-cy="edit-account"
                  @click="openEdit(account)"
                />
                <v-list-item
                  prepend-icon="mdi-delete-outline"
                  :title="t('common.delete')"
                  base-color="error"
                  data-cy="delete-account"
                  @click="deleteAccount(account.id)"
                />
              </v-list>
            </v-menu>
          </div>

          <div class="d-flex align-center justify-space-between">
            <v-chip
              :color="TYPE_COLORS[account.type]"
              size="small"
              variant="tonal"
            >
              {{ t(`accounts.types.${account.type}`) }}
            </v-chip>
            <v-chip v-if="account.iban" size="small" variant="text" class="text-caption font-weight-medium">
              {{ account.iban.slice(0, 8) }}···
            </v-chip>
          </div>

          <div class="mt-3">
            <p class="text-h5 font-weight-bold">
              {{ formatCurrency(account.balance, account.currency) }}
            </p>
            <p class="text-caption text-medium-emphasis">{{ t('accounts.balance') }}</p>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-empty-state
      v-else-if="!loading"
      icon="mdi-bank-outline"
      :title="t('accounts.emptyTitle')"
      :text="t('accounts.emptyText')"
    >
      <template #actions>
        <v-btn color="primary" prepend-icon="mdi-plus" data-cy="add-account-empty" @click="openAdd">
          {{ t('accounts.add') }}
        </v-btn>
      </template>
    </v-empty-state>

    <AccountFormModal
      v-model="showModal"
      :account="editAccount"
      @saved="fetchAccounts"
    />
  </div>
</template>
