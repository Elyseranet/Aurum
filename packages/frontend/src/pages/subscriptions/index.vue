<script setup lang="ts">
import { BILLING_CYCLE } from '@shared/enums'

definePageMeta({ middleware: 'auth' })

const { t } = useI18n()
const { subscriptions, totalMonthly, totalYearly, loading, fetchSummary, createSubscription, updateSubscription, deleteSubscription } = useSubscriptions()

onMounted(() => fetchSummary())

// ── Dialog state ───────────────────────────────────────────────────────────────
const dialog = ref(false)
const deleteDialog = ref(false)
const editingId = ref<string | null>(null)
const idToDelete = ref<string | null>(null)

const form = reactive({
  name: '',
  amount: 0,
  currency: 'EUR',
  billingCycle: BILLING_CYCLE.MONTHLY,
  nextBillingDate: new Date().toISOString().slice(0, 10),
  category: '',
  isActive: true,
})

function openCreate() {
  editingId.value = null
  Object.assign(form, {
    name: '',
    amount: 0,
    currency: 'EUR',
    billingCycle: BILLING_CYCLE.MONTHLY,
    nextBillingDate: new Date().toISOString().slice(0, 10),
    category: '',
    isActive: true,
  })
  dialog.value = true
}

function openEdit(sub: typeof subscriptions.value[0]) {
  editingId.value = sub.id
  Object.assign(form, {
    name: sub.name,
    amount: Number(sub.amount),
    currency: sub.currency,
    billingCycle: sub.billingCycle,
    nextBillingDate: sub.nextBillingDate.slice(0, 10),
    category: sub.category ?? '',
    isActive: sub.isActive,
  })
  dialog.value = true
}

async function submitForm() {
  const payload = {
    name: form.name,
    amount: form.amount,
    currency: form.currency,
    billingCycle: form.billingCycle,
    nextBillingDate: form.nextBillingDate,
    category: form.category || undefined,
    isActive: form.isActive,
  }
  if (editingId.value) {
    await updateSubscription(editingId.value, payload)
  } else {
    await createSubscription(payload as never)
  }
  dialog.value = false
  await fetchSummary()
}

function confirmDelete(id: string) {
  idToDelete.value = id
  deleteDialog.value = true
}

async function doDelete() {
  if (idToDelete.value) {
    await deleteSubscription(idToDelete.value)
    await fetchSummary()
  }
  deleteDialog.value = false
  idToDelete.value = null
}

// ── Helpers ────────────────────────────────────────────────────────────────────
const cycleOptions = Object.values(BILLING_CYCLE).map((v) => ({
  title: t(`subscriptions.cycles.${v}`),
  value: v,
}))

const formatCurrency = (v: number, currency = 'EUR') =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(v)

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })

const cycleLabel = (cycle: BILLING_CYCLE) => t(`subscriptions.cycles.${cycle}`)
</script>

<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <h1 class="text-h4 font-weight-bold">{{ t('subscriptions.title') }}</h1>
      <v-btn color="primary" prepend-icon="mdi-plus" data-cy="add-subscription" @click="openCreate">
        {{ t('subscriptions.addSubscription') }}
      </v-btn>
    </div>

    <v-skeleton-loader v-if="loading" type="card@2" />

    <template v-else>
      <!-- KPIs -->
      <v-row class="mb-4">
        <v-col cols="12" sm="4">
          <v-card color="primary" rounded="xl" class="pa-5">
            <p class="text-caption opacity-80 mb-1 text-uppercase">{{ t('subscriptions.totalMonthly') }}</p>
            <p class="text-h5 font-weight-bold">{{ formatCurrency(totalMonthly) }}</p>
          </v-card>
        </v-col>
        <v-col cols="12" sm="4">
          <v-card color="surface-variant" rounded="xl" class="pa-5">
            <p class="text-caption opacity-80 mb-1 text-uppercase">{{ t('subscriptions.totalYearly') }}</p>
            <p class="text-h5 font-weight-bold">{{ formatCurrency(totalYearly) }}</p>
          </v-card>
        </v-col>
        <v-col cols="12" sm="4">
          <v-card color="surface-variant" rounded="xl" class="pa-5">
            <p class="text-caption opacity-80 mb-1 text-uppercase">Abonnements actifs</p>
            <p class="text-h5 font-weight-bold">{{ subscriptions.length }}</p>
          </v-card>
        </v-col>
      </v-row>

      <!-- List -->
      <v-card v-if="subscriptions.length" rounded="xl">
        <v-list lines="two">
          <v-list-item
            v-for="sub in subscriptions"
            :key="sub.id"
            rounded="lg"
            data-cy="subscription-row"
          >
            <template #prepend>
              <v-avatar
                :color="sub.isActive ? 'primary' : 'surface-variant'"
                size="36"
                class="mr-3"
              >
                <v-icon size="18">mdi-repeat</v-icon>
              </v-avatar>
            </template>

            <template #title>
              <span class="text-body-2 font-weight-medium">{{ sub.name }}</span>
              <v-chip
                v-if="sub.category"
                size="x-small"
                class="ml-2"
                variant="tonal"
                color="primary"
              >
                {{ sub.category }}
              </v-chip>
              <v-chip
                v-if="!sub.isActive"
                size="x-small"
                class="ml-2"
                variant="tonal"
                color="warning"
              >
                {{ t('subscriptions.inactive') }}
              </v-chip>
            </template>

            <template #subtitle>
              <span class="text-caption text-medium-emphasis">
                {{ cycleLabel(sub.billingCycle) }} · prochain: {{ formatDate(sub.nextBillingDate) }}
              </span>
            </template>

            <template #append>
              <div class="d-flex align-center ga-1">
                <span class="text-body-2 font-weight-bold mr-2">
                  {{ formatCurrency(Number(sub.amount), sub.currency) }}
                </span>
                <v-btn
                  icon="mdi-pencil-outline"
                  size="small"
                  variant="text"
                  :aria-label="t('common.edit')"
                  data-cy="edit-subscription"
                  @click="openEdit(sub)"
                />
                <v-btn
                  icon="mdi-delete-outline"
                  size="small"
                  variant="text"
                  color="error"
                  :aria-label="t('common.delete')"
                  data-cy="delete-subscription"
                  @click="confirmDelete(sub.id)"
                />
              </div>
            </template>
          </v-list-item>
        </v-list>
      </v-card>

      <v-empty-state
        v-else
        icon="mdi-repeat-off"
        :title="t('subscriptions.noSubscriptions')"
        :text="t('subscriptions.noSubscriptionsText')"
      />
    </template>

    <!-- Add / Edit dialog -->
    <v-dialog v-model="dialog" max-width="480">
      <v-card rounded="xl">
        <v-card-title class="pa-5 pb-0">
          {{ editingId ? t('subscriptions.editSubscription') : t('subscriptions.addSubscription') }}
        </v-card-title>
        <v-card-text class="pa-5">
          <v-row dense>
            <v-col cols="12">
              <v-text-field
                v-model="form.name"
                :label="t('subscriptions.name')"
                variant="outlined"
                density="compact"
                data-cy="sub-name"
              />
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model.number="form.amount"
                :label="t('subscriptions.amount')"
                type="number"
                variant="outlined"
                density="compact"
                data-cy="sub-amount"
              />
            </v-col>
            <v-col cols="6">
              <v-select
                v-model="form.billingCycle"
                :label="t('subscriptions.billingCycle')"
                :items="cycleOptions"
                variant="outlined"
                density="compact"
                data-cy="sub-cycle"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="form.nextBillingDate"
                :label="t('subscriptions.nextBillingDate')"
                type="date"
                variant="outlined"
                density="compact"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="form.category"
                :label="t('subscriptions.category')"
                variant="outlined"
                density="compact"
                placeholder="Streaming, Logiciel, Sport..."
              />
            </v-col>
            <v-col cols="12">
              <v-switch
                v-model="form.isActive"
                :label="form.isActive ? t('subscriptions.active') : t('subscriptions.inactive')"
                color="primary"
                density="compact"
                hide-details
              />
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions class="pa-5 pt-0">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">{{ t('common.cancel') }}</v-btn>
          <v-btn color="primary" variant="flat" :loading="loading" data-cy="sub-submit" @click="submitForm">
            {{ t('common.save') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete confirmation -->
    <v-dialog v-model="deleteDialog" max-width="360">
      <v-card rounded="xl">
        <v-card-title class="pa-5 pb-2">Supprimer l'abonnement ?</v-card-title>
        <v-card-text class="pa-5 pt-0 text-medium-emphasis">Cette action est irréversible.</v-card-text>
        <v-card-actions class="pa-5 pt-0">
          <v-spacer />
          <v-btn variant="text" @click="deleteDialog = false">{{ t('common.cancel') }}</v-btn>
          <v-btn color="error" variant="flat" data-cy="confirm-delete-sub" @click="doDelete">
            {{ t('common.delete') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>
