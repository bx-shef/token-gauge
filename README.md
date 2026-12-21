# token-gauge

Недельный план лимитов ChatGPT для нескольких аккаунтов. Каждый день расходуем
14% от полного лимита. Плановый остаток по дням — 86, 72, 58, 44, 30, 16, 2%.
Кнопка «Дальше» переводит аккаунт на следующий день и после седьмого начинает
новый цикл. «Сброс» сразу возвращает к первому дню.

Данные хранятся в localStorage текущего браузера. Сервис полностью статический.

## Разработка

Vue, Vite, TypeScript и Bitrix24 UI 3.1.0 на базе
[Starter Vue](https://github.com/bx-shef/b24-ui-template-starter-vue/tree/bb36651eb703566bfd6dcc200ba804ce70f34183).
Требуется Node.js 24.

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm run build
```

## Деплой

GitHub Actions проверяет сборку и публикует Docker-образ в GHCR после обновления main.
Для первого развёртывания нужен публичный образ GHCR и существующая сеть proxy-net
с nginx-proxy, acme-companion и Watchtower.

```sh
mkdir -p /home/bitrix/token-gauge.bx-shef.by
cd /home/bitrix/token-gauge.bx-shef.by
curl -fsSLO https://raw.githubusercontent.com/bx-shef/token-gauge/main/docker-compose.prod.yml
docker compose -f docker-compose.prod.yml up -d
```

DNS домена должен указывать на сервер. После выпуска сертификата приложение
доступно по адресу https://token-gauge.bx-shef.by/.
