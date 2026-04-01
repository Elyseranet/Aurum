<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const { t } = useI18n()
</script>

<template>
  <div>
    <h1 class="text-h4 font-weight-bold mb-6">{{ t('expenses.title') }}</h1>

    <v-empty-state
      icon="mdi-chart-pie-outline"
      title="Bientôt disponible"
      text="L'analyse des dépenses sera disponible dans la prochaine version."
    />
  </div>
</template>
