<script setup lang="ts">
import { Doughnut } from 'vue-chartjs'

interface IAllocationItem {
  type: string
  label: string
  balance: number
  percentage: number
}

interface IProps {
  allocation: IAllocationItem[]
  currency?: string
}

const props = withDefaults(defineProps<IProps>(), { currency: 'EUR' })

const CHART_COLORS = [
  '#c9a84c', '#3b82f6', '#22c55e', '#f59e0b',
  '#8b5cf6', '#ef4444', '#06b6d4', '#64748b',
]

const chartData = computed(() => ({
  labels: props.allocation.map((a) => a.label),
  datasets: [
    {
      data: props.allocation.map((a) => a.balance),
      backgroundColor: CHART_COLORS.slice(0, props.allocation.length),
      borderWidth: 0,
      hoverOffset: 6,
    },
  ],
}))

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '70%',
  plugins: {
    legend: {
      display: false,
    },
    tooltip: {
      callbacks: {
        label: (ctx: { label: string; raw: unknown }) => {
          const val = Number(ctx.raw)
          return ` ${ctx.label} — ${new Intl.NumberFormat('fr-FR', { style: 'currency', currency: props.currency }).format(val)}`
        },
      },
    },
  },
}))

const formatCurrency = (val: number) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: props.currency }).format(val)
</script>

<template>
  <div class="d-flex align-center ga-6 flex-wrap">
    <!-- Donut -->
    <div style="width: 180px; height: 180px; flex-shrink: 0; position: relative">
      <ClientOnly>
        <Doughnut :data="chartData" :options="(chartOptions as never)" />
      </ClientOnly>
    </div>

    <!-- Légende -->
    <div class="flex-1">
      <div
        v-for="(item, i) in allocation"
        :key="item.type"
        class="d-flex align-center justify-space-between mb-2"
      >
        <div class="d-flex align-center ga-2">
          <span
            class="rounded-circle"
            :style="`width:10px;height:10px;background:${CHART_COLORS[i]};flex-shrink:0`"
          />
          <span class="text-body-2">{{ item.label }}</span>
        </div>
        <div class="text-right">
          <span class="text-body-2 font-weight-medium">{{ formatCurrency(item.balance) }}</span>
          <span class="text-caption text-medium-emphasis ml-2">{{ item.percentage }}%</span>
        </div>
      </div>
    </div>
  </div>
</template>
