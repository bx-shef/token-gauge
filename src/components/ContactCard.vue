<script setup lang="ts">
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import { starterIcons } from '../utils/starterIcons'

const open = defineModel<boolean>('open', { default: false })
const bookingUrl = 'https://bel.bitrix24.by/~IEg2A'
const copied = ref(false)

async function copyBooking() {
  try {
    await navigator.clipboard.writeText(bookingUrl)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2200)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <B24Modal v-model:open="open" title="Игорь Шевчик" description="Кастомная разработка и интеграция Bitrix24" :b24ui="{ content: 'max-w-[680px]!' }">
    <template #content="{ close }">
      <div class="contact-card">
        <button type="button" class="contact-close" aria-label="Закрыть" @click="close"><Icon :icon="starterIcons.close" /></button>
        <aside class="contact-visual">
          <img class="contact-photo" src="/igor.jpg" alt="Игорь Шевчик" width="82" height="82">
          <img class="contact-qr" src="/contact-qr.png" alt="QR-код сайта Token Gauge" width="148" height="148">
          <span>Сканируй</span>
          <a href="https://token-gauge.bx-shef.by/">token-gauge.bx-shef.by</a>
        </aside>
        <div class="contact-details">
          <h2>Игорь Шевчик</h2>
          <p class="contact-role">Кастомная разработка и интеграция Bitrix24</p>
          <p class="contact-company">ООО «БэИксШефБай» · УНП 194058497</p>
          <div class="contact-links">
            <a href="tel:+375297360126"><span><Icon :icon="starterIcons.phone" /></span>+375 29 736-01-26</a>
            <a href="mailto:offer@bx-shef.by"><span><Icon :icon="starterIcons.mail" /></span>offer@bx-shef.by</a>
            <a href="https://t.me/bxshefby" target="_blank" rel="noopener noreferrer"><span><Icon :icon="starterIcons.telegram" /></span>@bxshefby</a>
          </div>
          <div class="booking-actions">
            <a :href="bookingUrl" target="_blank" rel="noopener noreferrer"><Icon :icon="starterIcons.calendar" />Назначить созвон</a>
            <button type="button" :aria-label="copied ? 'Скопировано' : 'Скопировать ссылку на созвон'" :title="copied ? 'Скопировано' : 'Скопировать ссылку'" @click="copyBooking"><Icon :icon="copied ? starterIcons.check : starterIcons.copy" /></button>
          </div>
          <div class="contact-more">
            <a href="/igor-shevchik.vcf" download><Icon :icon="starterIcons.contact" /> Контакт</a>
            <a href="https://offer.bx-shef.by/legal/" target="_blank" rel="noopener noreferrer"><Icon :icon="starterIcons.receipt" /> Реквизиты</a>
          </div>
        </div>
      </div>
    </template>
  </B24Modal>
</template>

<style scoped>
.contact-card { position:relative; display:grid; grid-template-columns: 220px 1fr; background:#111925; color:#f1f6fb; border-radius:1.2rem; overflow:hidden; }
.contact-close { position:absolute; z-index:1; top:1rem; right:1rem; padding:.5rem; color:#a1b3c6; cursor:pointer; }
.contact-visual { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:1rem; padding:2.25rem 1.2rem; background:linear-gradient(155deg,#102d3c,#111925); }
.contact-photo { width:82px; height:82px; border-radius:50%; object-fit:cover; border:2px solid #12b9e6; }
.contact-qr { padding:10px; border-radius:.9rem; background:white; width:148px; height:148px; }
.contact-visual span { font-size:.68rem; letter-spacing:.15em; text-transform:uppercase; color:#93a4b4; }
.contact-visual a { font-size:.73rem; color:#93a4b4; margin-top:-.7rem; overflow-wrap:anywhere; }
.contact-details { padding:2.5rem 2rem 2rem; min-width:0; }
.contact-details h2 { font-size:1.2rem; font-weight:750; margin-bottom:.25rem; }
.contact-role { color:#b5c3d0; font-size:.9rem; line-height:1.45; }
.contact-company { color:#8799aa; font-size:.75rem; margin-top:.7rem; }
.contact-links { display:grid; gap:.7rem; margin:1.4rem 0; }
.contact-links a { display:flex; align-items:center; gap:.75rem; font-size:.88rem; }
.contact-links span { display:grid; place-items:center; width:2rem; height:2rem; border-radius:.7rem; background:#123143; color:#15c7f1; font-size:1.1rem; flex-shrink:0; }
.booking-actions { display:flex; align-items:stretch; border-radius:.7rem; overflow:hidden; background:#0dc8ed; color:#062636; font-size:.86rem; font-weight:650; }
.booking-actions a { flex:1; display:flex; justify-content:center; align-items:center; gap:.45rem; padding:.8rem .5rem; }
.booking-actions button { display:grid; place-items:center; border-left:1px solid #0795b8; padding:0 .9rem; cursor:pointer; }
.contact-more { display:flex; justify-content:center; gap:1.3rem; margin-top:.9rem; color:#a1b3c6; font-size:.8rem; }
.contact-more a { display:flex; align-items:center; gap:.3rem; }
.contact-card a:hover { text-decoration:underline; }
@media (max-width: 600px) {
  .contact-card { grid-template-columns:1fr; border-radius:1rem 1rem 0 0; }
  .contact-visual { flex-direction:row; justify-content:flex-start; padding:1.1rem 1rem; gap:.75rem; flex-wrap:wrap; }
  .contact-photo { width:58px; height:58px; }
  .contact-qr { width:88px; height:88px; padding:4px; }
  .contact-visual span { display:none; }
  .contact-visual a { margin:0; font-size:.68rem; }
  .contact-details { padding:1rem 1.1rem 1.25rem; }
  .contact-links { margin:1rem 0; gap:.45rem; }
}
</style>
