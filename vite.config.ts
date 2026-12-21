import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { getIcons } from '@iconify/utils'
import { icons } from '@bxshefby/icons-json'
import { starterIcons } from './src/utils/starterIcons'
import b24ui from '@bxshefby/b24ui-nuxt/vite'

export default defineConfig({
  define: {
    __STARTER_ICON_DATA__: JSON.stringify(getIcons(icons, Object.values(starterIcons).map(name => name.slice('bx24:'.length))))
  },
  plugins: [vue(), b24ui()],
  resolve: { dedupe: ['vue', 'vue-router'] }
})
