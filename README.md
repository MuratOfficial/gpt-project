# GPT Chat

Минималистичное веб-приложение: ввод текста, отправка в ChatGPT API и отображение ответа. Поддерживается голосовой ввод через микрофон (Web Speech API).

## Структура проекта

- `client/` — React (Vite) + Tailwind CSS
- `server/` — Node.js + Express, прокси к OpenAI API

## Требования

- Node.js 18+
- Ключ OpenAI API ([platform.openai.com](https://platform.openai.com/api-keys))

## Запуск

### 1. Бэкенд

```bash
cd server
npm install
```

Скопируйте `server/.env.example` в `server/.env` (в PowerShell: `Copy-Item .env.example .env`) и укажите ваш `OPENAI_API_KEY`:

```
OPENAI_API_KEY=sk-your-api-key-here
PORT=3001
```

Ключ можно получить на [platform.openai.com](https://platform.openai.com/api-keys).

```bash
npm run dev
```

Сервер будет доступен на `http://localhost:3001`.

### 2. Фронтенд

В отдельном терминале:

```bash
cd client
npm install
npm run dev
```

Приложение откроется на `http://localhost:5173`. Запросы к `/api` проксируются на бэкенд. Бэкенд должен быть запущен.

## Функциональность

- **Текст**: поле ввода, кнопка отправки. Enter — отправить, Shift+Enter — новая строка.
- **Голос**: кнопка микрофона (если браузер поддерживает Web Speech API). Речь распознаётся на русском и подставляется в поле ввода.
- **Ответ**: показ ответа ChatGPT, индикатор загрузки, обработка ошибок (API, сеть, валидация).

## Обработка ошибок

- Пустое сообщение, некорректный запрос
- Отсутствие или неверный `OPENAI_API_KEY`
- Ошибки OpenAI (401, 429, таймауты и т.п.)
- Ошибки распознавания голоса и доступа к микрофону

## Технологии

- **Frontend**: React 18, Vite, Tailwind CSS
- **Backend**: Node.js, Express, OpenAI SDK
- **Голос**: Web Speech API (SpeechRecognition)
