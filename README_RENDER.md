# «Рейс 00:00» — Деплой на Render.com

Проект не требует внешних npm-зависимостей (чистый Node.js + встроенный WebSocket-сервер для кооператива).

## Как захостить на Render.com (2 минуты)

1. Распакуйте архив и загрузите все файлы в новый репозиторий на **GitHub** (можно приватный).
2. Зайдите на [render.com](https://render.com) → **New +** → **Web Service** (или **Blueprint**, т.к. `render.yaml` уже внутри).
3. Подключите ваш GitHub-репозиторий и проверьте параметры:
   - **Runtime**: `Node`
   - **Build Command**: оставьте пустым (или `echo ready`)
   - **Start Command**: `npm start`
   - **Health Check Path**: `/healthz`
   - **Instance Type**: `Free`
4. Нажмите **Create Web Service** — через минуту игра откроется по адресу `https://<ваш-проект>.onrender.com`, а кооператив автоматически заработает по защищённому `wss://`!

## Своя музыка и видео
Вы можете положить свои `.mp3` и `.mp4` в `public/assets/audio/` и `public/assets/video/` и указать пути в `public/js/core/media_manifest.js` (подробнее — в README внутри этих папок).
