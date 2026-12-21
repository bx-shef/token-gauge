<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { ru } from '@bxshefby/b24ui-nuxt/locale'
import { Icon } from '@iconify/vue'
import { type Account, DAILY_BUDGET, DAYS, STORAGE_KEY, nextDay, readAccounts, remaining } from './gauge'
import { starterIcons } from './utils/starterIcons'

const accounts = ref<Account[]>([])
const storageError = ref(false)
const now = ref(new Date())
const name = ref('')
const editId = ref<string | null>(null)
const formOpen = ref(false)
const nameField = ref<HTMLInputElement | null>(null)
let timer: ReturnType<typeof setInterval> | undefined

const weekday = computed(() => new Intl.DateTimeFormat('ru-RU', { weekday: 'long' }).format(now.value))
const date = computed(() => new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(now.value))
const average = computed(() => accounts.value.length
  ? Math.round(accounts.value.reduce((sum, account) => sum + remaining(account.day), 0) / accounts.value.length)
  : 0)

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
})

onUnmounted(() => {
  clearInterval(timer)
  window.removeEventListener('storage', onStorage)
})

function openForm(account?: Account) {
  editId.value = account?.id ?? null
  name.value = account?.name ?? ''
  formOpen.value = true
  requestAnimationFrame(() => nameField.value?.focus())
}

function closeForm() {
  formOpen.value = false
  editId.value = null
  name.value = ''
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

function remove(account: Account) {
  if (!window.confirm(`Удалить аккаунт «${account.name}»?`)) return
  accounts.value = accounts.value.filter(item => item.id !== account.id)
  if (editId.value === account.id) closeForm()
  save()
}
</script>

<template>
  <B24App :locale="ru">
    <B24Header :toggle="false">
      <template #left>
        <a href="/" class="brand">
          <span class="brand-mark"><Icon :icon="starterIcons.speed" /></span>
          Token Gauge
        </a>
      </template>
      <template #right>
        <B24ColorModeButton />
        <B24Button :icon="starterIcons.github" color="air-tertiary-no-accent" aria-label="GitHub" to="https://github.com/bx-shef/token-gauge" target="_blank" />
      </template>
    </B24Header>

    <B24Main>
      <main class="dashboard">
        <section class="hero">
          <div>
            <p class="eyebrow">Недельный бюджет · ChatGPT</p>
            <h1>Сколько оставить<br>на конец дня?</h1>
            <p class="hero-description">Распределяйте лимит равномерно — по {{ DAILY_BUDGET }}% в день.</p>
          </div>
          <div class="today">
            <span class="today-label">Сегодня</span>
            <strong>{{ weekday }}</strong>
            <span>{{ date }}</span>
          </div>
        </section>

        <div class="overview">
          <div><span>Аккаунты</span><strong>{{ accounts.length }}</strong></div>
          <div><span>Средний остаток</span><strong>{{ accounts.length ? average + '%' : '—' }}</strong></div>
          <div><span>Дневной бюджет</span><strong>{{ DAILY_BUDGET }}<small>%</small></strong></div>
        </div>

        <section class="account-section" aria-labelledby="account-heading">
          <div class="section-header">
            <div>
              <h2 id="account-heading">Мои аккаунты</h2>
              <p>У каждого аккаунта свой семидневный цикл.</p>
            </div>
            <B24Button color="air-primary" size="lg" @click="openForm()">+ Добавить аккаунт</B24Button>
          </div>

          <p v-if="storageError" role="alert" class="storage-alert">Хранилище браузера недоступно. Изменения могут не сохраниться после перезагрузки.</p>

          <form v-if="formOpen" class="account-form" @submit.prevent="submit">
            <label for="account-name">{{ editId ? 'Переименовать аккаунт' : 'Название аккаунта' }}</label>
            <div class="form-controls">
              <input id="account-name" ref="nameField" v-model="name" type="text" placeholder="Например, Рабочий ChatGPT" maxlength="80" required @keydown.esc="closeForm">
              <B24Button type="submit" :disabled="!name.trim()" color="air-primary">{{ editId ? 'Сохранить' : 'Добавить' }}</B24Button>
              <B24Button type="button" color="air-secondary-no-accent" @click="closeForm">Отмена</B24Button>
            </div>
          </form>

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
                <div v-for="day in DAYS" :key="day" :class="['cycle-day', { passed: day < account.day, current: day === account.day }]">
                  <span>{{ day }}</span><small>{{ remaining(day) }}%</small>
                </div>
              </div>
              <div class="card-actions">
                <B24Button block color="air-secondary-no-accent" @click="setDay(account, 1)">Сброс</B24Button>
                <B24Button block color="air-primary" :icon="starterIcons.arrow" @click="setDay(account, nextDay(account.day))">Дальше</B24Button>
              </div>
              <footer class="card-footer">
                <button type="button" @click="openForm(account)">Переименовать</button>
                <button type="button" @click="remove(account)">Удалить</button>
              </footer>
            </article>
          </div>
          <div v-else class="empty">
            <div class="empty-icon"><Icon :icon="starterIcons.apps" /></div>
            <h3>Добавьте первый аккаунт</h3>
            <p>Первый день начинается с остатка 86%.</p>
            <B24Button color="air-primary" @click="openForm()">Добавить аккаунт</B24Button>
          </div>
        </section>
        <footer class="page-footer"><Icon :icon="starterIcons.shield" /> Данные сохраняются в этом браузере.</footer>
      </main>
    </B24Main>
  </B24App>
</template>
