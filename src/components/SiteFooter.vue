<script setup lang="ts">
const emit = defineEmits<{ install: [] }>()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="site-footer">
    <div class="footer-wrap">
      <div class="footer-columns">
        <div>
          <h3>Разработчик</h3>
          <p>ООО «БэИксШефБай»</p>
          <p>УНП 194058497</p>
          <p>220045, г. Минск, пр-т Дзержинского, 127-488</p>
        </div>
        <div>
          <h3>Контакты</h3>
          <p><a href="mailto:offer@bx-shef.by">offer@bx-shef.by</a></p>
          <p><a href="tel:+375297360126">+375 29 736-01-26</a></p>
          <p><a href="https://offer.bx-shef.by/">offer.bx-shef.by</a> — все решения разработчика</p>
          <p><a href="https://offer.bx-shef.by/legal/">Реквизиты</a></p>
        </div>
        <div>
          <h3>Сайт</h3>
          <p><a href="https://cowork.bx-shef.by/toolsai">shef.toolsai — свой AI в коробке →</a></p>
          <p><button type="button" @click="emit('install')">Установить приложение</button></p>
          <p><a href="https://github.com/bx-shef/token-gauge/commits/main/">Что нового</a> · <a href="https://raw.githubusercontent.com/bx-shef/token-gauge/main/README.md">Markdown-версия</a> · <a href="/llms.txt">llms.txt</a></p>
          <p><a href="https://github.com/bx-shef/token-gauge">Исходный код</a> · <a href="https://github.com/bx-shef/token-gauge/blob/main/LICENSE">Лицензия</a></p>
          <p><a href="https://license.bx-shef.by/privacy">Политика конфиденциальности</a> · <a href="https://license.bx-shef.by/cookies">Политика cookie</a> · <button type="button" data-cookie-settings>Настроить cookie</button></p>
        </div>
      </div>
      <p class="footer-legal">ООО «БэИксШефБай» — партнёр «Битрикс24». Программы разработаны партнёром и не являются продуктами компании «1С-Битрикс». «Битрикс24» и «1С-Битрикс» — товарные знаки их правообладателя. © {{ year }} ООО «БэИксШефБай»</p>
    </div>
  </footer>
</template>

<style scoped>
.site-footer { background:var(--g-surface); color:var(--g-secondary); border-top:1px solid var(--g-border); padding:2rem 0; font-size:.82rem; line-height:1.6; overflow-wrap:anywhere; }
.footer-wrap { max-width:1180px; margin:auto; padding:0 1.5rem; }
.footer-columns { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr)); gap:1.25rem 2rem; }
h3 { color:var(--g-text); font-weight:700; margin-bottom:.35rem; font-size:.9rem; }
p { margin:.25rem 0; }
a,button { color:var(--g-accent); text-decoration:underline; cursor:pointer; }
button { text-align:left; }
.footer-legal { border-top:1px solid var(--g-border); padding-top:.8rem; margin-top:1.2rem; }
@media(max-width:600px) { .footer-wrap { padding:0 .85rem; } }
</style>
