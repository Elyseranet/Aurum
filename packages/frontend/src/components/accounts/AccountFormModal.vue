<script setup lang="ts">
import { ACCOUNT_TYPE } from '@shared/enums'
import type { IAccount } from '@shared/interfaces'

interface IProps {
  modelValue: boolean
  account?: IAccount | null
}

interface IEmits {
  (e: 'update:modelValue', val: boolean): void
  (e: 'saved'): void
}

const props = withDefaults(defineProps<IProps>(), { account: null })
const emit = defineEmits<IEmits>()

const { t } = useI18n()
const { createAccount, updateAccount, loading } = useAccounts()

const isEdit = computed(() => !!props.account)

const ACCOUNT_TYPES = [
  { value: ACCOUNT_TYPE.CHECKING,    icon: 'mdi-bank',             labelKey: 'accounts.types.checking' },
  { value: ACCOUNT_TYPE.SAVINGS,     icon: 'mdi-piggy-bank',       labelKey: 'accounts.types.savings' },
  { value: ACCOUNT_TYPE.INVESTMENT,  icon: 'mdi-chart-line',       labelKey: 'accounts.types.investment' },
  { value: ACCOUNT_TYPE.CRYPTO,      icon: 'mdi-bitcoin',          labelKey: 'accounts.types.crypto' },
  { value: ACCOUNT_TYPE.REAL_ESTATE, icon: 'mdi-home',             labelKey: 'accounts.types.real_estate' },
  { value: ACCOUNT_TYPE.LOAN,        icon: 'mdi-hand-coin',        labelKey: 'accounts.types.loan' },
  { value: ACCOUNT_TYPE.CREDIT_CARD, icon: 'mdi-credit-card',      labelKey: 'accounts.types.credit_card' },
  { value: ACCOUNT_TYPE.OTHER,       icon: 'mdi-dots-horizontal',  labelKey: 'accounts.types.other' },
]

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

const FIAT_CURRENCIES   = ['EUR', 'USD', 'GBP', 'CHF', 'CAD', 'AUD', 'JPY', 'CNY', 'MAD', 'TND']
const CRYPTO_CURRENCIES = ['BTC', 'ETH', 'USDT', 'USDC', 'BNB', 'SOL', 'ADA', 'XRP']

const IBAN_TYPES = [ACCOUNT_TYPE.CHECKING, ACCOUNT_TYPE.SAVINGS, ACCOUNT_TYPE.CREDIT_CARD]

const form = reactive({
  type:            ACCOUNT_TYPE.CHECKING as ACCOUNT_TYPE,
  name:            '',
  institutionName: '',
  balance:         0,
  currency:        'EUR',
  iban:            '',
})

const currencies = computed(() =>
  form.type === ACCOUNT_TYPE.CRYPTO ? CRYPTO_CURRENCIES : FIAT_CURRENCIES
)

const showIban = computed(() => IBAN_TYPES.includes(form.type))

watch(() => props.modelValue, (open) => {
  if (!open) return
  if (props.account) {
    form.type            = props.account.type
    form.name            = props.account.name
    form.institutionName = props.account.institutionName
    form.balance         = props.account.balance
    form.currency        = props.account.currency
    form.iban            = props.account.iban ?? ''
  } else {
    form.type            = ACCOUNT_TYPE.CHECKING
    form.name            = ''
    form.institutionName = ''
    form.balance         = 0
    form.currency        = 'EUR'
    form.iban            = ''
  }
})

watch(() => form.type, (type) => {
  form.currency = type === ACCOUNT_TYPE.CRYPTO ? 'BTC' : 'EUR'
  if (!IBAN_TYPES.includes(type)) form.iban = ''
})

function close() {
  emit('update:modelValue', false)
}

async function onSubmit() {
  const payload = {
    type:            form.type,
    name:            form.name.trim(),
    institutionName: form.institutionName.trim(),
    balance:         Number(form.balance),
    currency:        form.currency,
    iban:            showIban.value && form.iban.trim() ? form.iban.trim() : undefined,
  }

  let result
  if (isEdit.value && props.account) {
    result = await updateAccount(props.account.id, payload)
  } else {
    result = await createAccount(payload)
  }

  if (result) {
    emit('saved')
    close()
  }
}
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    max-width="560"
    persistent
    @update:model-value="close"
  >
    <v-card rounded="xl">
      <v-card-title class="d-flex align-center justify-space-between pa-5 pb-3">
        <span class="text-h6 font-weight-bold">
          {{ isEdit ? t('accounts.editTitle') : t('accounts.addTitle') }}
        </span>
        <v-btn icon size="small" variant="text" aria-label="Fermer" @click="close">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-5">
        <v-form @submit.prevent="onSubmit">

          <!-- Type selector -->
          <p class="text-caption font-weight-medium text-medium-emphasis text-uppercase mb-3">
            {{ t('accounts.typeLabel') }}
          </p>
          <v-row class="mb-4" dense>
            <v-col
              v-for="accountType in ACCOUNT_TYPES"
              :key="accountType.value"
              cols="3"
            >
              <v-card
                :color="form.type === accountType.value ? TYPE_COLORS[accountType.value] : undefined"
                :variant="form.type === accountType.value ? 'tonal' : 'outlined'"
                rounded="lg"
                class="pa-2 text-center type-card"
                :class="{ 'type-card--active': form.type === accountType.value }"
                style="cursor: pointer;"
                :data-cy="`account-type-${accountType.value}`"
                @click="form.type = accountType.value"
              >
                <v-icon
                  :color="form.type === accountType.value ? TYPE_COLORS[accountType.value] : 'medium-emphasis'"
                  size="22"
                  class="mb-1"
                >
                  {{ accountType.icon }}
                </v-icon>
                <p class="text-caption" style="line-height:1.2; font-size:10px !important;">
                  {{ t(accountType.labelKey) }}
                </p>
              </v-card>
            </v-col>
          </v-row>

          <!-- Name + Institution -->
          <v-row dense class="mb-1">
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.name"
                :label="t('accounts.accountName')"
                variant="outlined"
                density="comfortable"
                prepend-inner-icon="mdi-label-outline"
                data-cy="account-name"
                required
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.institutionName"
                :label="t('accounts.institution')"
                variant="outlined"
                density="comfortable"
                prepend-inner-icon="mdi-office-building-outline"
                data-cy="account-institution"
                required
              />
            </v-col>
          </v-row>

          <!-- Balance + Currency -->
          <v-row dense class="mb-1">
            <v-col cols="8">
              <v-text-field
                v-model="form.balance"
                :label="t('accounts.balance')"
                type="number"
                variant="outlined"
                density="comfortable"
                prepend-inner-icon="mdi-currency-eur"
                data-cy="account-balance"
              />
            </v-col>
            <v-col cols="4">
              <v-select
                v-model="form.currency"
                :label="t('common.currency')"
                :items="currencies"
                variant="outlined"
                density="comfortable"
                data-cy="account-currency"
              />
            </v-col>
          </v-row>

          <!-- IBAN (conditional) -->
          <v-expand-transition>
            <v-text-field
              v-if="showIban"
              v-model="form.iban"
              label="IBAN"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-bank-outline"
              placeholder="FR76 XXXX XXXX XXXX XXXX XXXX XXX"
              class="mb-1"
              data-cy="account-iban"
            />
          </v-expand-transition>

        </v-form>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="text" @click="close">{{ t('common.cancel') }}</v-btn>
        <v-btn
          color="primary"
          :loading="loading"
          data-cy="account-submit"
          @click="onSubmit"
        >
          {{ isEdit ? t('common.save') : t('accounts.add') }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.type-card {
  transition: all 0.15s ease;
  border-width: 1.5px !important;
}
.type-card:hover {
  opacity: 0.85;
}
.type-card--active {
  border-width: 2px !important;
}
</style>
