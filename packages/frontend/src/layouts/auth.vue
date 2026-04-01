<script setup lang="ts">
const uiStore = useUiStore()
</script>

<template>
  <v-app :theme="uiStore.theme">
    <v-main class="auth-main">
      <v-container
        class="d-flex align-center justify-center"
        style="min-height: 100vh"
      >
        <v-col cols="12" sm="8" md="5" lg="4">
          <div class="text-center mb-8">
            <v-icon size="48" color="primary">mdi-gold</v-icon>
            <h1 class="text-h4 font-weight-bold mt-2">Aurum</h1>
          </div>
          <slot />
        </v-col>
      </v-container>
    </v-main>
  </v-app>
</template>
