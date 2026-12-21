import './main.css'
import { createApp } from 'vue'
import { addCollection } from '@iconify/vue'
import b24ui from '@bxshefby/b24ui-nuxt/vue-plugin'
import App from './App.vue'

declare const __STARTER_ICON_DATA__: Parameters<typeof addCollection>[0]
addCollection(__STARTER_ICON_DATA__)

createApp(App).use(b24ui).mount('#app')
