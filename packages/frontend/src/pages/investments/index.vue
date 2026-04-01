<script setup lang="ts">
import { Doughnut } from 'vue-chartjs'
import { ASSET_CLASS } from '@shared/enums'

definePageMeta({ middleware: 'auth' })

const { t } = useI18n()
const { assets, totalValue, breakdown, loading, fetchPortfolio, createAsset, updateAsset, deleteAsset } = useAssets()

onMounted(() => fetchPortfolio())

// ── Dialog state ───────────────────────────────────────────────────────────────
const dialog = ref(false)
const deleteDialog = ref(false)
const editingAsset = ref<string | null>(null)
const assetToDelete = ref<string | null>(null)

const form = reactive({
  name: '',
  class: ASSET_CLASS.EQUITIES,
  value: 0,
  currency: 'EUR',
  quantity: null as number | null,
  unitPrice: null as number | null,
  ticker: '',
  isin: '',
})

function openCreate() {
  editingAsset.value = null
  Object.assign(form, { name: '', class: ASSET_CLASS.EQUITIES, value: 0, currency: 'EUR', quantity: null, unitPrice: null, ticker: '', isin: '' })
  dialog.value = true
}

function openEdit(asset: typeof assets.value[0]) {
  editingAsset.value = asset.id
  Object.assign(form, {
    name: asset.name,
    class: asset.class,
    value: Number(asset.value),
    currency: asset.currency,
    quantity: asset.quantity ?? null,
    unitPrice: asset.unitPrice ?? null,
    ticker: asset.ticker ?? '',
    isin: asset.isin ?? '',
  })
  dialog.value = true
}

async function submitForm() {
  const payload = {
    name: form.name,
    class: form.class,
    value: form.value,
    currency: form.currency,
    quantity: form.quantity,
    unitPrice: form.unitPrice,
    ticker: form.ticker || undefined,
    isin: form.isin || undefined,
  }
  if (editingAsset.value) {
    await updateAsset(editingAsset.value, payload)
  } else {
    await createAsset(payload as never)
  }
  dialog.value = false
  await fetchPortfolio()
}

function confirmDelete(id: string) {
  assetToDelete.value = id
  deleteDialog.value = true
}

async function doDelete() {
  if (assetToDelete.value) {
    await deleteAsset(assetToDelete.value)
    await fetchPortfolio()
  }
  deleteDialog.value = false
  assetToDelete.value = null
}

// ── Chart ──────────────────────────────────────────────────────────────────────
const CHART_COLORS = ['#c9a84c', '#3b82f6', '#22c55e', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#64748b']

const chartData = computed(() => ({
  labels: breakdown.value.map((b) => b.label),
  datasets: [{
    data: breakdown.value.map((b) => b.value),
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

// ── Helpers ────────────────────────────────────────────────────────────────────
const classOptions = Object.values(ASSET_CLASS).map((v) => ({
  title: t(`investments.classes.${v}`),
  value: v,
}))

const formatCurrency = (v: number, currency = 'EUR') =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(v)
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <h1 class="text-h4 font-weight-bold">{{ t('investments.title') }}</h1>
      <v-btn color="primary" prepend-icon="mdi-plus" data-cy="add-asset" @click="openCreate">
        {{ t('investments.addAsset') }}
      </v-btn>
    </div>

    <v-skeleton-loader v-if="loading" type="card@2" />

    <template v-else>
      <!-- KPI total -->
      <v-row class="mb-4">
        <v-col cols="12" sm="4">
          <v-card color="primary" rounded="xl" class="pa-5">
            <p class="text-caption opacity-80 mb-1 text-uppercase">{{ t('investments.totalValue') }}</p>
            <p class="text-h5 font-weight-bold">{{ formatCurrency(totalValue) }}</p>
          </v-card>
        </v-col>
        <v-col cols="12" sm="4">
          <v-card color="surface-variant" rounded="xl" class="pa-5">
            <p class="text-caption opacity-80 mb-1 text-uppercase">Nombre d'actifs</p>
            <p class="text-h5 font-weight-bold">{{ assets.length }}</p>
          </v-card>
        </v-col>
        <v-col cols="12" sm="4">
          <v-card color="surface-variant" rounded="xl" class="pa-5">
            <p class="text-caption opacity-80 mb-1 text-uppercase">Classes d'actifs</p>
            <p class="text-h5 font-weight-bold">{{ breakdown.length }}</p>
          </v-card>
        </v-col>
      </v-row>

      <v-row v-if="assets.length">
        <!-- Allocation chart -->
        <v-col cols="12" md="5">
          <v-card rounded="xl" class="pa-5">
            <p class="text-subtitle-1 font-weight-semibold mb-4">{{ t('investments.allocation') }}</p>
            <ClientOnly>
              <div style="height: 220px">
                <Doughnut :data="chartData" :options="(chartOptions as never)" />
              </div>
            </ClientOnly>
            <div class="mt-4">
              <div
                v-for="(item, i) in breakdown"
                :key="item.class"
                class="d-flex align-center justify-space-between mb-2"
              >
                <div class="d-flex align-center ga-2">
                  <span
                    class="rounded-circle"
                    :style="`width:10px;height:10px;background:${CHART_COLORS[i % CHART_COLORS.length]};flex-shrink:0`"
                  />
                  <span class="text-body-2">{{ item.label }}</span>
                </div>
                <div class="text-right">
                  <span class="text-body-2 font-weight-medium">{{ formatCurrency(item.value) }}</span>
                  <span class="text-caption text-medium-emphasis ml-2">{{ item.percentage }}%</span>
                </div>
              </div>
            </div>
          </v-card>
        </v-col>

        <!-- Asset list -->
        <v-col cols="12" md="7">
          <v-card rounded="xl">
            <v-list lines="two">
              <v-list-item
                v-for="asset in assets"
                :key="asset.id"
                rounded="lg"
                data-cy="asset-row"
              >
                <template #prepend>
                  <v-avatar color="primary" size="36" class="mr-3">
                    <v-icon size="18">mdi-chart-line</v-icon>
                  </v-avatar>
                </template>

                <template #title>
                  <span class="text-body-2 font-weight-medium">{{ asset.name }}</span>
                  <v-chip
                    size="x-small"
                    class="ml-2"
                    variant="tonal"
                    color="primary"
                  >
                    {{ t(`investments.classes.${asset.class}`) }}
                  </v-chip>
                </template>

                <template #subtitle>
                  <span class="text-caption text-medium-emphasis">
                    <span v-if="asset.ticker">{{ asset.ticker }}</span>
                    <span v-if="asset.ticker && asset.quantity"> · </span>
                    <span v-if="asset.quantity">{{ asset.quantity }} unités</span>
                  </span>
                </template>

                <template #append>
                  <div class="d-flex align-center ga-1">
                    <span class="text-body-2 font-weight-bold mr-2">
                      {{ formatCurrency(Number(asset.value), asset.currency) }}
                    </span>
                    <v-btn
                      icon="mdi-pencil-outline"
                      size="small"
                      variant="text"
                      :aria-label="t('common.edit')"
                      data-cy="edit-asset"
                      @click="openEdit(asset)"
                    />
                    <v-btn
                      icon="mdi-delete-outline"
                      size="small"
                      variant="text"
                      color="error"
                      :aria-label="t('common.delete')"
                      data-cy="delete-asset"
                      @click="confirmDelete(asset.id)"
                    />
                  </div>
                </template>
              </v-list-item>
            </v-list>
          </v-card>
        </v-col>
      </v-row>

      <v-empty-state
        v-else
        icon="mdi-chart-line-variant"
        :title="t('investments.noAssets')"
        :text="t('investments.noAssetsText')"
      />
    </template>

    <!-- Add / Edit dialog -->
    <v-dialog v-model="dialog" max-width="520">
      <v-card rounded="xl">
        <v-card-title class="pa-5 pb-0">
          {{ editingAsset ? t('investments.editAsset') : t('investments.addAsset') }}
        </v-card-title>
        <v-card-text class="pa-5">
          <v-row dense>
            <v-col cols="12">
              <v-text-field
                v-model="form.name"
                :label="t('investments.name')"
                variant="outlined"
                density="compact"
                data-cy="asset-name"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select
                v-model="form.class"
                :label="t('investments.class')"
                :items="classOptions"
                variant="outlined"
                density="compact"
                data-cy="asset-class"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model.number="form.value"
                :label="t('investments.value')"
                type="number"
                variant="outlined"
                density="compact"
                data-cy="asset-value"
              />
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model.number="form.quantity"
                :label="t('investments.quantity')"
                type="number"
                variant="outlined"
                density="compact"
              />
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model.number="form.unitPrice"
                :label="t('investments.unitPrice')"
                type="number"
                variant="outlined"
                density="compact"
              />
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model="form.ticker"
                :label="t('investments.ticker')"
                variant="outlined"
                density="compact"
              />
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model="form.isin"
                :label="t('investments.isin')"
                variant="outlined"
                density="compact"
              />
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions class="pa-5 pt-0">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">{{ t('common.cancel') }}</v-btn>
          <v-btn color="primary" variant="flat" :loading="loading" data-cy="asset-submit" @click="submitForm">
            {{ t('common.save') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete confirmation dialog -->
    <v-dialog v-model="deleteDialog" max-width="360">
      <v-card rounded="xl">
        <v-card-title class="pa-5 pb-2">Supprimer l'investissement ?</v-card-title>
        <v-card-text class="pa-5 pt-0 text-medium-emphasis">Cette action est irréversible.</v-card-text>
        <v-card-actions class="pa-5 pt-0">
          <v-spacer />
          <v-btn variant="text" @click="deleteDialog = false">{{ t('common.cancel') }}</v-btn>
          <v-btn color="error" variant="flat" data-cy="confirm-delete-asset" @click="doDelete">
            {{ t('common.delete') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>
