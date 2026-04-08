import { fileURLToPath } from 'node:url'

const isDev = process.env.NODE_ENV === 'development'

export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',

  devServer: {
    port: 4003,
  },
  devtools: { enabled: isDev },

  modules: [
    'vuetify-nuxt-module',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    '@nuxtjs/i18n',
  ],

  vuetify: {
    moduleOptions: {},
    vuetifyOptions: {
      icons: {
        defaultSet: 'mdi',
      },
      theme: {
        defaultTheme: 'dark',
        themes: {
          dark: {
            dark: true,
            colors: {
              primary: '#c9a84c',
              'primary-darken-1': '#b8944a',
              secondary: '#1a2332',
              background: '#0f1623',
              surface: '#1a2332',
              'surface-variant': '#212f42',
              'on-background': '#f0f4f8',
              'on-surface': '#f0f4f8',
              success: '#22c55e',
              warning: '#f59e0b',
              error: '#ef4444',
              info: '#3b82f6',
            },
          },
          light: {
            dark: false,
            colors: {
              primary: '#b8944a',
              secondary: '#1a2332',
              background: '#f5f7fa',
              surface: '#ffffff',
              'on-background': '#1a2332',
              'on-surface': '#1a2332',
              success: '#22c55e',
              warning: '#f59e0b',
              error: '#ef4444',
              info: '#3b82f6',
            },
          },
        },
      },
      defaults: {
        VBtn: {
          style: 'text-transform: none;',
          elevation: 0,
        },
        VCard: {
          elevation: 0,
        },
        VAppBar: {
          elevation: 0,
        },
      },
    },
  },

  i18n: {
    locales: [
      { code: 'en', iso: 'en-US', file: 'en.json', name: 'English' },
      { code: 'fr', iso: 'fr-FR', file: 'fr.json', name: 'Français' },
    ],
    defaultLocale: 'fr',
    restructureDir: 'src/assets/',
    langDir: 'locales/',
    strategy: 'no_prefix',
  },

  css: [
    'vuetify/styles',
    '@mdi/font/css/materialdesignicons.min.css',
    'assets/scss/main.scss',
  ],

  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      title: 'Aurum — Gestion de patrimoine',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Gérez votre patrimoine en toute simplicité avec Aurum.' },
      ],
      link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
    },
  },

  srcDir: 'src/',

  typescript: {
    strict: true,
    typeCheck: false,
  },

  ssr: false,

  alias: {
    '@shared': fileURLToPath(new URL('../shared/src', import.meta.url)),
  },

  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:4001/api/v1',
    },
  },
})
