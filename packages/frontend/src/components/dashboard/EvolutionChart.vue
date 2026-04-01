<script setup lang="ts">
import { Line } from 'vue-chartjs'

interface IProps {
  evolution: Array<{ month: string; balance: number }>
  currency?: string
}

const props = withDefaults(defineProps<IProps>(), { currency: 'EUR' })

const chartData = computed(() => ({
  labels: props.evolution.map((e) => e.month),
  datasets: [
    {
      label: 'Patrimoine',
      data: props.evolution.map((e) => e.balance),
      borderColor: '#c9a84c',
      backgroundColor: 'rgba(201, 168, 76, 0.12)',
      borderWidth: 2,
      pointRadius: 4,
      pointBackgroundColor: '#c9a84c',
      tension: 0.4,
      fill: true,
    },
  ],
}))

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (ctx: { raw: unknown }) =>
          ` ${new Intl.NumberFormat('fr-FR', { style: 'currency', currency: props.currency }).format(Number(ctx.raw))}`,
      },
    },
  },
  scales: {
    x: {
      grid: { color: 'rgba(255,255,255,0.06)' },
      ticks: { color: '#8a9bb0', font: { size: 11 } },
    },
    y: {
      grid: { color: 'rgba(255,255,255,0.06)' },
      ticks: {
        color: '#8a9bb0',
        font: { size: 11 },
        callback: (val: unknown) =>
          new Intl.NumberFormat('fr-FR', { notation: 'compact', currency: props.currency }).format(Number(val)),
      },
    },
  },
}))
</script>

<template>
  <ClientOnly>
    <div style="height: 200px">
      <Line :data="chartData" :options="(chartOptions as never)" />
    </div>
    <template #fallback>
      <v-skeleton-loader type="image" height="200" />
    </template>
  </ClientOnly>
</template>
