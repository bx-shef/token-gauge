<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef, watchEffect } from 'vue'
import { ru } from '@bxshefby/b24ui-nuxt/locale'
import { useColorMode } from '@bxshefby/b24ui-nuxt/composables/color-mode/useColorMode'
import { Icon } from '@iconify/vue'
import { type Account, DAILY_BUDGET, DAYS, STORAGE_KEY, nextDay, readAccounts, remaining } from './gauge'
import { starterIcons } from './utils/starterIcons'
import ContactCard from './components/ContactCard.vue'
import SiteFooter from './components/SiteFooter.vue'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const accounts = ref<Account[]>([])
const storageError = ref(false)
const now = ref(new Date())
const name = ref('')
const editId = ref<string | null>(null)
const formOpen = ref(false)
const deleteOpen = ref(false)
const accountToDelete = ref<Account | null>(null)
const contactOpen = ref(false)
const installOpen = ref(false)
const installPrompt = shallowRef<InstallPromptEvent | null>(null)
const installed = ref(window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true)
const colorMode = useColorMode()
const dark = computed(() => colorMode.value === 'dark')
let timer: ReturnType<typeof setInterval> | undefined

const documentation = [
  { label: 'User Interface', icon: starterIcons.ui, to: 'https://b24-ui.bx-shef.by/', target: '_blank' },
  { label: 'JS SDK', icon: starterIcons.sdk, to: 'https://b24-js-sdk.bx-shef.by/', target: '_blank' },
  { label: 'Иконки', icon: starterIcons.apps, to: 'https://b24-icons.bx-shef.by/', target: '_blank' },
  { label: 'REST API', icon: starterIcons.rest, to: 'https://apidocs.bitrix24.ru/', target: '_blank' },
  { label: 'Реквизиты', icon: starterIcons.receipt, to: 'https://offer.bx-shef.by/legal/', target: '_blank' }
]

watchEffect(() => document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark.value ? '#111820' : '#f5f7fa'))

function onInstallPrompt(event: Event) {
  event.preventDefault()
  installPrompt.value = event as InstallPromptEvent
}

function onInstalled() {
  installed.value = true
  installPrompt.value = null
  installOpen.value = false
}

async function installApp() {
  if (installPrompt.value) {
    const prompt = installPrompt.value
    installPrompt.value = null
    try {
      await prompt.prompt()
      const choice = await prompt.userChoice
      if (choice.outcome === 'accepted') onInstalled()
    } catch {
      installOpen.value = true
    }
  } else {
    installOpen.value = true
  }
}

const weekday = computed(() => new Intl.DateTimeFormat('ru-RU', { weekday: 'long' }).format(now.value))
const date = computed(() => new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(now.value))

function load() {
  try {
    accounts.value = readAccounts(localStorage.getItem(STORAGE_KEY))
    storageError.value = false
  } catch {
    storageError.value = true
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts.value))
    storageError.value = false
  } catch {
    storageError.value = true
  }
}

function onStorage(event: StorageEvent) {
  if (event.key === STORAGE_KEY || event.key === null) load()
}

onMounted(() => {
  load()
  timer = setInterval(() => { now.value = new Date() }, 1000 * 30)
  window.addEventListener('storage', onStorage)
  window.addEventListener('beforeinstallprompt', onInstallPrompt)
  window.addEventListener('appinstalled', onInstalled)
})

onUnmounted(() => {
  clearInterval(timer)
  window.removeEventListener('storage', onStorage)
  window.removeEventListener('beforeinstallprompt', onInstallPrompt)
  window.removeEventListener('appinstalled', onInstalled)
})

function openForm(account?: Account) {
  editId.value = account?.id ?? null
  name.value = account?.name ?? ''
  formOpen.value = true
}

function closeForm() {
  formOpen.value = false
}

function submit() {
  const title = name.value.trim()
  if (!title) return
  if (editId.value) {
    const account = accounts.value.find(item => item.id === editId.value)
    if (account) account.name = title
  } else {
    accounts.value.push({ id: crypto.randomUUID(), name: title, day: 1 })
  }
  save()
  closeForm()
}

function setDay(account: Account, day: number) {
  account.day = day
  save()
}

function requestRemove(account: Account) {
  accountToDelete.value = account
  deleteOpen.value = true
}

function confirmRemove() {
  if (!accountToDelete.value) return
  accounts.value = accounts.value.filter(item => item.id !== accountToDelete.value?.id)
  save()
  deleteOpen.value = false
}
</script>

<template>
  <B24App :locale="ru">
    <B24Header :toggle="false" class="token-header">
      <template #left>
        <a href="/" class="brand">
          <span class="brand-mark"><Icon :icon="starterIcons.speed" /></span>
          Token Gauge
        </a>
      </template>
      <template #right>
        <B24DropdownMenu :items="documentation" :content="{ align: 'end' }">
          <B24Button color="air-tertiary-no-accent" :icon="starterIcons.book" aria-label="Документация">
            <span class="header-label">Документация</span>
          </B24Button>
          <template #item-leading="{ item }">
            <Icon v-if="typeof item.icon === 'string'" :icon="item.icon" class="size-4 shrink-0 text-(--g-secondary)" />
          </template>
        </B24DropdownMenu>
        <B24ColorModeButton :label="dark ? 'Тёмная' : 'Светлая'" class="theme-toggle" :b24ui="{ label: 'header-label' }" />
        <B24Button :icon="starterIcons.contact" color="air-tertiary-no-accent" aria-label="Визитка" title="Визитка" @click="contactOpen = true" />
        <B24Button :icon="starterIcons.github" :b24ui="{ leadingIcon: 'size-[17px]' }" color="air-tertiary-no-accent" aria-label="GitHub" to="https://github.com/bx-shef/token-gauge" target="_blank" />
      </template>
    </B24Header>

    <B24Main>
      <main class="dashboard">
        <section class="hero">
          <div>
            <p class="eyebrow">Недельный бюджет</p>
            <h1>Сколько оставить<br>на конец дня?</h1>
            <p class="hero-description">Распределяйте лимит равномерно — по {{ DAILY_BUDGET }}% в день.</p>
          </div>
          <div class="today">
            <span class="today-label">Сегодня</span>
            <strong>{{ date }}</strong>
            <span class="weekday">{{ weekday }}</span>
          </div>
        </section>

        <section class="account-section" aria-labelledby="account-heading">
          <div class="section-header">
            <div>
              <h2 id="account-heading">Мои аккаунты</h2>
              <p>У каждого аккаунта свой семидневный цикл.</p>
            </div>
            <B24Button color="air-secondary-no-accent" size="md" @click="openForm()">+ Добавить аккаунт</B24Button>
          </div>

          <p v-if="storageError" role="alert" class="storage-alert">Хранилище браузера недоступно. Изменения могут не сохраниться после перезагрузки.</p>

          <div v-if="accounts.length" class="account-grid">
            <article v-for="account in accounts" :key="account.id" class="account-card">
              <header class="card-heading">
                <span class="account-avatar">{{ account.name.slice(0, 1).toUpperCase() }}</span>
                <h3>{{ account.name }}</h3>
                <span class="day-tag">День {{ account.day }} из {{ DAYS }}</span>
              </header>
              <div class="balance">
                <div><span class="balance-label">Остаток к концу дня</span><p class="number">{{ remaining(account.day) }}<span>%</span></p></div>
                <div class="gauge" :style="{ '--amount': remaining(account.day) + '%' }" aria-hidden="true">
                  <span>{{ remaining(account.day) }}</span>
                </div>
              </div>
              <B24Progress :model-value="remaining(account.day)" color="air-primary" aria-label="Остаток лимита" />
              <div class="cycle" aria-label="Дни цикла">
                <div v-for="day in DAYS" :key="day" :class="['cycle-day', { passed: day < account.day, current: day === account.day }]" :aria-label="`День ${day}, ${remaining(day)}%, ${day < account.day ? 'пройден' : day === account.day ? 'текущий' : 'предстоит'}`" :aria-current="day === account.day ? 'step' : undefined">
                  <span>{{ day }}</span><small>{{ remaining(day) }}%</small>
                </div>
              </div>
              <div class="card-actions">
                <B24Button block color="air-secondary-no-accent" @click="setDay(account, 1)">Сброс</B24Button>
                <B24Button block color="air-primary" :icon="starterIcons.arrow" @click="setDay(account, nextDay(account.day))">Дальше</B24Button>
              </div>
              <footer class="card-footer">
                <button type="button" @click="openForm(account)">Переименовать</button>
                <button type="button" @click="requestRemove(account)">Удалить</button>
              </footer>
            </article>
          </div>
          <div v-else class="empty">
            <div class="empty-icon"><Icon :icon="starterIcons.apps" /></div>
            <h3>Добавьте первый аккаунт</h3>
            <p>Первый день начинается с остатка 86%.</p>
            <B24Button color="air-secondary-no-accent" @click="openForm()">Добавить аккаунт</B24Button>
          </div>
        </section>
        <footer class="page-footer"><Icon :icon="starterIcons.shield" /> Данные сохраняются в этом браузере.</footer>
      </main>
    </B24Main>
    <SiteFooter @install="installApp" />

    <ContactCard v-model:open="contactOpen" />

    <B24Modal v-model:open="installOpen" title="Установить Token Gauge" :b24ui="{ content: 'max-w-[460px]' }">
      <template #body>
        <div v-if="installed" class="install-help"><p>Token Gauge уже открыт как приложение.</p></div>
        <div v-else class="install-help">
          <p>Добавьте приложение на домашний экран, чтобы открывать его одним нажатием.</p>
          <p><strong>iPhone / iPad.</strong> В Safari нажмите «Поделиться» и выберите «На экран Домой».</p>
          <p><strong>Android / компьютер.</strong> В Chrome или Edge откройте меню браузера и выберите «Установить приложение» или «Добавить на главный экран».</p>
          <p>После установки Token Gauge работает и без интернета.</p>
        </div>
      </template>
      <template #footer>
        <B24Button block color="air-primary" @click="installOpen = false">Понятно</B24Button>
      </template>
    </B24Modal>

    <B24Modal v-model:open="formOpen" :title="editId ? 'Переименовать аккаунт' : 'Добавить аккаунт'" :b24ui="{ content: 'max-w-[440px]' }">
      <template #body>
        <form id="account-form" class="modal-form" @submit.prevent="submit">
          <label for="account-name">Название аккаунта</label>
          <B24Input id="account-name" v-model="name" class="w-full" placeholder="Например, Рабочий" maxlength="80" required autofocus />
        </form>
      </template>
      <template #footer>
        <div class="modal-actions">
          <B24Button type="button" color="air-secondary-no-accent" @click="closeForm">Отмена</B24Button>
          <B24Button type="submit" form="account-form" :disabled="!name.trim()" color="air-primary">{{ editId ? 'Сохранить' : 'Добавить' }}</B24Button>
        </div>
      </template>
    </B24Modal>

    <B24Modal v-model:open="deleteOpen" title="Удалить аккаунт?" :b24ui="{ content: 'max-w-[440px]' }">
      <template #body>
        <p class="delete-message">Вы действительно хотите удалить аккаунт <strong>«{{ accountToDelete?.name }}»</strong>? Данные его цикла будут удалены.</p>
      </template>
      <template #footer>
        <div class="modal-actions">
          <B24Button color="air-secondary-no-accent" @click="deleteOpen = false">Отмена</B24Button>
          <B24Button color="air-primary-alert" @click="confirmRemove">Удалить</B24Button>
        </div>
      </template>
    </B24Modal>
  </B24App>
</template>
