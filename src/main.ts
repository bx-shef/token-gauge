import './main.css'
import { createApp, h } from 'vue'
import { addCollection } from '@iconify/vue'
import { createRouter, createWebHistory, RouterView } from 'vue-router'
import b24ui from '@bxshefby/b24ui-nuxt/vue-plugin'
import App from './App.vue'
import { initializeAnalytics } from './analytics'

declare const __STARTER_ICON_DATA__: Parameters<typeof addCollection>[0]
addCollection(__STARTER_ICON_DATA__)

const router = createRouter({
  history: createWebHistory(),
  routes: [{ path: '/', component: App }]
})

createApp({ render: () => h(RouterView) }).use(router).use(b24ui).mount('#app')
initializeAnalytics()

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(console.warn)
}
