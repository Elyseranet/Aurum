export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('app:error', (error) => {
    console.error('[app:error]', error)
  })

  nuxtApp.hook('vue:error', (error, instance, info) => {
    console.error('[vue:error]', error, info)
  })

  nuxtApp.hook('app:chunkError', (options) => {
    console.error('[app:chunkError]', options)
  })
})
