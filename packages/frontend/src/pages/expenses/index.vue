<script setup lang="ts">
import { Doughnut } from 'vue-chartjs'

definePageMeta({ middleware: 'auth' })

const { t } = useI18n()
const { summary, loading, fetchSummary } = useExpenses()
const { accounts } = useAccounts()

const filter = reactive({ from: getDefaultFrom(), to: getDefaultTo(), accountId: '' })

function getDefaultFrom() {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10)
}

function getDefaultTo() {
  return new Date().toISOString().slice(0, 10)
}

onMounted(() => fetchSummary({ from: filter.from, to: filter.to }))

async function applyFilter() {
  await fetchSummary({
    from: filter.from,
    to: filter.to,
    accountId: filter.accountId || undefined,
  })
}

const CHART_COLORS = ['#c9a84c', '#3b82f6', '#22c55e', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#64748b']

const chartData = computed(() => ({
  labels: summary.value?.byCategory.map((c) => c.categoryLabel) ?? [],
  datasets: [{
    data: summary.value?.byCategory.map((c) => c.total) ?? [],
    backgroundColor: CHART_COLORS,
    borderWidth: 0,
  }],
}))

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '65%',
  plugins: { legend: { display: false } },
}

const formatCurrency = (v: number) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: summary.value?.currency ?? 'EUR' }).format(v)
</script>

<template>
  <div>
    <h1 class="text-h4 font-weight-bold mb-6">{{ t('expenses.title') }}</h1>

    <!-- Filtres -->
    <v-card rounded="xl" class="pa-4 mb-4">
      <v-row dense align="center">
        <v-col cols="6" sm="3">
          <v-text-field
            v-model="filter.from"
            label="Depuis"
            type="date"
            variant="outlined"
            density="compact"
          />
        </v-col>
        <v-col cols="6" sm="3">
          <v-text-field
            v-model="filter.to"
            label="Jusqu'au"
            type="date"
            variant="outlined"
            density="compact"
          />
        </v-col>
        <v-col cols="12" sm="3">
          <v-select
            v-model="filter.accountId"
            label="Compte"
            :items="[{ title: 'Tous les comptes', value: '' }, ...accounts.map(a => ({ title: a.name, value: a.id }))]"
            variant="outlined"
            density="compact"
          />
        </v-col>
        <v-col cols="12" sm="3">
          <v-btn color="primary" block :loading="loading" @click="applyFilter">
            {{ t('common.filter') }}
          </v-btn>
        </v-col>
      </v-row>
    </v-card>

    <v-skeleton-loader v-if="loading" type="card@2" />

    <template v-else-if="summary">
      <!-- KPIs -->
      <v-row class="mb-4">
        <v-col cols="12" sm="4">
          <v-card color="error" rounded="xl" class="pa-5">
            <p class="text-caption opacity-80 mb-1 text-uppercase">{{ t('expenses.totalDebit') }}</p>
            <p class="text-h5 font-weight-bold">{{ formatCurrency(summary.totalDebit) }}</p>
          </v-card>
        </v-col>
        <v-col cols="12" sm="4">
          <v-card color="success" rounded="xl" class="pa-5">
            <p class="text-caption opacity-80 mb-1 text-uppercase">{{ t('expenses.totalCredit') }}</p>
            <p class="text-h5 font-weight-bold">{{ formatCurrency(summary.totalCredit) }}</p>
          </v-card>
        </v-col>
        <v-col cols="12" sm="4">
          <v-card :color="summary.balance >= 0 ? 'primary' : 'surface-variant'" rounded="xl" class="pa-5">
            <p class="text-caption opacity-80 mb-1 text-uppercase">Solde net</p>
            <p class="text-h5 font-weight-bold">
              {{ summary.balance >= 0 ? '+' : '' }}{{ formatCurrency(summary.balance) }}
            </p>
          </v-card>
        </v-col>
      </v-row>

      <!-- Répartition catégories -->
      <v-row v-if="summary.byCategory.length">
        <v-col cols="12" md="5">
          <v-card rounded="xl" class="pa-5">
            <p class="text-subtitle-1 font-weight-semibold mb-4">{{ t('expenses.byCategory') }}</p>
            <ClientOnly>
              <div style="height: 220px">
                <Doughnut :data="chartData" :options="(chartOptions as never)" />
              </div>
            </ClientOnly>
          </v-card>
        </v-col>

        <v-col cols="12" md="7">
          <v-card rounded="xl" class="pa-5">
            <p class="text-subtitle-1 font-weight-semibold mb-4">Détail par catégorie</p>
            <div
              v-for="(cat, i) in summary.byCategory"
              :key="cat.categoryId"
              class="mb-3"
            >
              <div class="d-flex align-center justify-space-between mb-1">
                <div class="d-flex align-center ga-2">
                  <span
                    class="rounded-circle"
                    :style="`width:10px;height:10px;background:${CHART_COLORS[i % CHART_COLORS.length]};flex-shrink:0`"
                  />
                  <span class="text-body-2">{{ cat.categoryLabel }}</span>
                  <span class="text-caption text-medium-emphasis">({{ cat.count }})</span>
                </div>
                <div class="text-right">
                  <span class="text-body-2 font-weight-medium">{{ formatCurrency(cat.total) }}</span>
                  <span class="text-caption text-medium-emphasis ml-2">{{ cat.percentage }}%</span>
                </div>
              </div>
              <v-progress-linear
                :model-value="cat.percentage"
                :color="CHART_COLORS[i % CHART_COLORS.length]"
                height="4"
                rounded
                bg-color="surface-variant"
              />
            </div>
          </v-card>
        </v-col>
      </v-row>

      <v-empty-state
        v-else
        icon="mdi-chart-pie-outline"
        title="Aucune dépense sur cette période"
        text="Ajoutez des transactions pour voir l'analyse de vos dépenses."
      />
    </template>
  </div>
</template>
