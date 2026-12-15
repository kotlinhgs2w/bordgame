# BOARDGAMES UNIVERSE

Бесплатная платформа настольных игр. Стек: React + TypeScript + Vite, Node/Express API, Socket.IO, SQLite и Android-обёртка Capacitor.

## Запуск локально

Требуется Node.js 20+.

~~~bash
npm install
cp .env.example .env
# Укажи в .env длинный случайный JWT_SECRET
npm run dev:server
# В другом терминале:
npm run dev
~~~

Клиент: http://localhost:5173. API: http://localhost:3001/api/health. Vite проксирует /api и /socket.io на локальный сервер.

## Что уже реализовано

- Регистрация и вход по email/паролю; пароли хешируются bcrypt.
- JWT-сессии, SQLite-хранилище пользователей, комнат, друзей и сообщений.
- Поиск пользователей, заявки в друзья и принятие заявок.
- Создание комнат и вход по коду.
- Реальное время через Socket.IO: обновления игры и сообщения в комнатах/личных чатах.
- Серверная проверка ходов для онлайн-крестиков-ноликов и шахмат.
- Шахматная доска с легальными ходами через chess.js.
- Мафия: распределение ролей, ночной выбор мафии, защита доктора, проверка детектива, голосование и определение победителя.
- Локальные крестики-нолики против минимакс-бота.
- GitHub Actions для проверок и Android APK.

## Проверки

~~~bash
npm run typecheck
npm test
npm run build
~~~

## Развёртывание API через Docker

На сервере с Docker установи Node.js не требуется: скопируй .env.example в .env, задай JWT_SECRET и выполни `docker compose up -d --build`. SQLite хранится в постоянном Docker volume. Открой порт 3001 только через HTTPS reverse proxy и задай CLIENT_ORIGIN для домена клиента.

## Android APK

Workflow .github/workflows/android.yml создаёт Android-проект Capacitor, собирает debug APK и публикует его как GitHub Actions artifact boardgames-universe-debug-apk. Workflow запускается при push в main, по тегу v* или вручную через Actions → Android APK → Run workflow.

Это debug APK для тестирования, не подписанный release. Для сетевого подключения APK добавь GitHub Actions Variables VITE_API_URL и VITE_SOCKET_URL с публичными HTTPS/WSS адресами API. Для публичного релиза нужно настроить signing secrets и отдельный release workflow.

## Важные ограничения перед публичным запуском

- Сервер нужно развернуть на хостинге с постоянным диском и поддержкой WebSocket; SQLite-файл не должен теряться при перезапуске.
- Задай JWT_SECRET и CLIENT_ORIGIN в переменных окружения хостинга. Не публикуй .env.
- Для нескольких серверных экземпляров потребуется PostgreSQL и общий Socket.IO adapter.
- Нужны дополнительное нагрузочное тестирование, модерация/жалобы, восстановление пароля и проверка email.
- Мафия реализует основной игровой цикл; ведущий вручную переключает фазы. Нужны таймеры, готовность игроков и расширенная настройка ролей.
- APK собирается из web-клиента. Для доступа к онлайн-играм в установленном APK сервер должен быть доступен по публичному HTTPS URL; перед релизом задай VITE_API_URL и VITE_SOCKET_URL либо настрой production endpoint.

## Архитектура

- src/games — локальные правила игр.
- src/lib — HTTP API и Socket.IO клиент.
- server — API, авторизация, SQLite и игровые действия.
- src/RoomGame.tsx — интерфейс онлайн-комнат.
