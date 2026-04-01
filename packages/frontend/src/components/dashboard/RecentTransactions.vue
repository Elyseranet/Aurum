<script setup lang="ts">
interface ITransaction {
  id: string
  label: string
  amount: number
  currency: string
  type: string
  date: string
  categoryLabel: string | null
}

defineProps<{ transactions: ITransaction[] }>()

const { t } = useI18n()

const formatAmount = (amount: number, currency: string) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(amount)

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })
</script>

<template>
  <div>
    <v-list v-if="transactions.length" lines="two">
      <v-list-item
        v-for="tx in transactions"
        :key="tx.id"
        :subtitle="tx.categoryLabel ?? formatDate(tx.date)"
        rounded="lg"
        class="px-0"
      >
        <template #title>
          <span class="text-body-2">{{ tx.label }}</span>
        </template>
        <template #append>
          <span
            class="text-body-2 font-weight-medium"
            :class="Number(tx.amount) >= 0 ? 'text-success' : 'text-error'"
          >
            {{ Number(tx.amount) >= 0 ? '+' : '' }}{{ formatAmount(tx.amount, tx.currency) }}
          </span>
        </template>
      </v-list-item>
    </v-list>
    <v-empty-state
      v-else
      icon="mdi-swap-horizontal"
      :title="t('common.noData')"
      density="compact"
    />
  </div>
</template>
