<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const { t } = useI18n()
const { summary, loading, fetchSummary } = useDashboard()

onMounted(() => fetchSummary())

const formatCurrency = (amount: number, currency = 'EUR') =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(amount)

const evolutionTrend = computed(() => {
  const evo = summary.value?.evolution
  if (!evo || evo.length < 2) return null
  const diff = evo[evo.length - 1].balance - evo[0].balance
  const pct = evo[0].balance > 0 ? (diff / evo[0].balance) * 100 : 0
  return { diff, pct: Math.round(pct * 10) / 10, positive: diff >= 0 }
})
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <h1 class="text-h4 font-weight-bold">{{ t('dashboard.title') }}</h1>
      <v-btn
        icon
        size="small"
        variant="text"
        :loading="loading"
        aria-label="Actualiser le tableau de bord"
        @click="fetchSummary(true)"
      >
        <v-icon>mdi-refresh</v-icon>
      </v-btn>
    </div>

    <!-- KPIs -->
    <v-row class="mb-4">
      <v-col cols="12" sm="6" lg="3">
        <v-card color="primary" rounded="xl" class="pa-5">
          <p class="text-caption font-weight-medium opacity-80 mb-2 text-uppercase">
            {{ t('dashboard.totalWealth') }}
          </p>
          <v-skeleton-loader v-if="loading" type="text" color="transparent" />
          <p v-else class="text-h4 font-weight-bold">
            {{ formatCurrency(summary?.totalBalance ?? 0) }}
          </p>
          <div v-if="evolutionTrend" class="d-flex align-center mt-2 opacity-80">
            <v-icon size="16">
              {{ evolutionTrend.positive ? 'mdi-trending-up' : 'mdi-trending-down' }}
            </v-icon>
            <span class="text-caption ml-1">
              {{ evolutionTrend.positive ? '+' : '' }}{{ evolutionTrend.pct }}% sur 6 mois
            </span>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <v-card color="surface-variant" rounded="xl" class="pa-5">
          <p class="text-caption font-weight-medium text-medium-emphasis mb-2 text-uppercase">
            {{ t('accounts.title') }}
          </p>
          <v-skeleton-loader v-if="loading" type="text" />
          <p v-else class="text-h4 font-weight-bold">{{ summary?.accountsCount ?? 0 }}</p>
          <p class="text-caption text-medium-emphasis mt-2">comptes actifs</p>
        </v-card>
      </v-col>
    </v-row>

    <v-row>
      <!-- Évolution sur 6 mois -->
      <v-col cols="12" lg="7">
        <v-card rounded="xl" class="pa-5">
          <p class="text-subtitle-1 font-weight-semibold mb-4">
            {{ t('dashboard.monthlyEvolution') }}
          </p>
          <v-skeleton-loader v-if="loading" type="image" height="200" />
          <EvolutionChart
            v-else-if="summary?.evolution?.length"
            :evolution="summary.evolution"
          />
          <v-empty-state v-else icon="mdi-chart-line" :title="t('common.noData')" density="compact" />
        </v-card>
      </v-col>

      <!-- Répartition -->
      <v-col cols="12" lg="5">
        <v-card rounded="xl" class="pa-5">
          <p class="text-subtitle-1 font-weight-semibold mb-4">
            {{ t('dashboard.allocationBreakdown') }}
          </p>
          <v-skeleton-loader v-if="loading" type="image" height="200" />
          <AllocationChart
            v-else-if="summary?.allocation?.length"
            :allocation="summary.allocation"
          />
          <v-empty-state v-else icon="mdi-chart-pie" :title="t('common.noData')" density="compact" />
        </v-card>
      </v-col>

      <!-- Transactions récentes -->
      <v-col cols="12">
        <v-card rounded="xl" class="pa-5">
          <div class="d-flex align-center justify-space-between mb-2">
            <p class="text-subtitle-1 font-weight-semibold">Transactions récentes</p>
            <v-btn variant="text" size="small" color="primary" to="/banking/transactions">
              Voir tout
            </v-btn>
          </div>
          <v-skeleton-loader v-if="loading" type="list-item-two-line@5" />
          <RecentTransactions
            v-else
            :transactions="summary?.recentTransactions ?? []"
          />
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>
