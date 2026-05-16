# Crystal Ruins

> Атмосферная браузерная головоломка: размещай фигуры на сетке 8×8, очищай линии,
> открывай биомы (лёд, вулкан, призраки, небо), собирай реликвии и осколки.

[![PWA](https://img.shields.io/badge/PWA-ready-5ce6e6)](#pwa)
[![License: MIT](https://img.shields.io/badge/License-MIT-f39c12.svg)](LICENSE)
[![No build step](https://img.shields.io/badge/build-none-00a8ad)](#)

Чистый HTML/CSS/JS — никаких фреймворков, никакой сборки, ноль зависимостей
во время выполнения. Один статический сайт, который можно выложить на любой
хостинг (GitHub Pages, Netlify, Vercel, itch.io, собственный сервер).

---

## Содержание

- [Особенности](#особенности)
- [Управление](#управление)
- [Запуск локально](#запуск-локально)
- [Деплой](#деплой)
  - [GitHub Pages](#github-pages)
  - [Netlify](#netlify)
  - [Vercel](#vercel)
  - [itch.io](#itchio)
  - [Свой сервер / nginx](#свой-сервер--nginx)
- [Структура проекта](#структура-проекта)
- [PWA](#pwa)
- [Регенерация иконок](#регенерация-иконок)
- [Лицензия](#лицензия)
- [Кредиты](#кредиты)

---

## Особенности

- 🎮 **8×8 block-puzzle** с расширенной механикой: трещины, проклятые клетки,
  облака, горящие клетки с таймером, замороженные клетки.
- 🌍 **4 биома**, переключаемые по глубине: ледяные руины, вулкан, призраки, небо.
  Каждый со своим фоном и анимированными частицами.
- 💎 **Реликвии** — активируемые способности (расплавить ряд/колонну,
  «исцелить» и др.) с UI-выбором без `alert/confirm`.
- 📈 **Прогрессия**: счёт, рекорды, осколки, ежедневный челлендж («Алтарь»),
  магазин скинов («Коллекция»), подписка («Хранитель»).
- 🎓 **Туториал** из 6 шагов с возможностью пропустить.
- 🌗 **Светлая и тёмная темы** (по умолчанию светлая), переключение в настройках.
- 🔊 **Звук, вибрация и частицы** — каждое можно выключить.
- 📱 **PWA**: устанавливается на главный экран, работает оффлайн, поддерживает
  safe-area iPhone.
- 🌐 **Никакой телеметрии**, никаких внешних API кроме Google Fonts.

## Управление

| Действие | Как |
|---|---|
| Взять фигуру | Зажать тапом / мышью |
| Поставить фигуру | Отпустить над свободной зоной |
| Реликвия | Тап на иконку реликвии (слева сверху) |
| Пауза | Кнопка ⏸ |
| Звук | Кнопка 🔊 / 🔇 |

## Запуск локально

Это статический сайт — никаких сборок не нужно. Просто отдай файлы любым
сервером (открывать `index.html` через `file://` не получится из-за
service worker и manifest).

```bash
# Python (есть по умолчанию)
python -m http.server 8080

# Node
npx serve .

# PHP
php -S 127.0.0.1:8080
```

Открой <http://localhost:8080>.

## Деплой

### GitHub Pages

Самый простой путь — push в репозиторий и включить Pages.

1. Создай новый репозиторий, например `crystal-ruins`.
2. ```bash
   git init && git add . && git commit -m "Initial release"
   git branch -M main
   git remote add origin <твой URL>
   git push -u origin main
   ```
3. В настройках репо: **Settings → Pages → Build and deployment → Source = GitHub Actions**.
   Workflow уже лежит в `.github/workflows/deploy-pages.yml` и сам опубликует сайт.

После первого пуша игра будет доступна по адресу
`https://<твой-логин>.github.io/crystal-ruins/`.

### Netlify

В корне есть [`netlify.toml`](netlify.toml). Достаточно:

1. Зайти на <https://app.netlify.com/start>.
2. Подключить репозиторий / drag-n-drop папки `crystal-ruins`.
3. Netlify подхватит конфиг и выложит сайт. Никаких build-команд не нужно
   (`publish = "."`).

### Vercel

В корне есть [`vercel.json`](vercel.json). Достаточно:

1. <https://vercel.com/new>.
2. Импортировать репозиторий.
3. Framework Preset = **Other**, Build command **пусто**, Output Directory = `./`.

### itch.io

1. Запакуй содержимое папки `crystal-ruins/` в `crystal-ruins.zip`
   (внутри архива `index.html` лежит на верхнем уровне, **не** в подпапке).
2. На itch.io: «Create new project» → **Kind of project = HTML** → загрузи ZIP →
   поставь галочку «This file will be played in the browser» → опубликуй.

> Совет: на itch.io укажи viewport 420×800 (или включи fullscreen) — игра
> вертикальная, оптимизирована под мобилки.

### Свой сервер / nginx

Минимальная конфигурация:

```nginx
server {
    listen 80;
    server_name example.com;
    root /var/www/crystal-ruins;
    index index.html;

    # Корректные MIME
    types {
        application/manifest+json  webmanifest;
        image/svg+xml              svg;
    }

    # SW должен быть без кеша, чтобы можно было обновлять
    location = /sw.js {
        add_header Cache-Control "no-cache";
    }

    # Всё остальное — долгий кеш
    location ~* \.(css|js|png|svg|ico|woff2)$ {
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
}
```

Не забудь подключить HTTPS (Let's Encrypt) — иначе PWA / Service Worker не
заработают (за исключением `localhost`).

## Структура проекта

```
crystal-ruins/
├── index.html              # разметка + meta (OG, Twitter, PWA)
├── manifest.webmanifest    # PWA-манифест
├── sw.js                   # Service Worker (оффлайн-кэш)
├── css/
│   └── styles.css          # все стили
├── js/
│   └── game.js             # вся игровая логика + регистрация SW
├── icons/                  # иконки + OG-картинка
│   ├── icon.svg
│   ├── icon-192.png
│   ├── icon-512.png
│   ├── icon-maskable-512.png
│   ├── apple-touch-icon.png
│   ├── favicon-32.png / favicon-16.png / favicon.ico
│   ├── og-image.svg / og-image.png
├── scripts/
│   └── generate-icons.js   # генератор PNG-иконок из SVG (sharp)
├── .github/workflows/
│   └── deploy-pages.yml    # автодеплой на GitHub Pages
├── netlify.toml
├── vercel.json
├── robots.txt
├── 404.html
├── LICENSE
└── README.md
```

## PWA

Игра — Progressive Web App:

- регистрирует `sw.js`, который **precache**-ит весь shell приложения;
- работает оффлайн (выйди в Air Mode и обновись — игра запустится);
- устанавливается на главный экран (Chrome → ⋮ → «Установить приложение»,
  iOS Safari → Поделиться → «На экран Домой»);
- использует `display: standalone` и `theme-color` под обе темы.

Если ты обновил файлы и пользователь не видит изменений — увеличь
`CACHE_VERSION` в `sw.js` (например, `v1.0.0` → `v1.0.1`). Старый кэш
очистится автоматически в обработчике `activate`.

## Регенерация иконок

Все PNG-иконки и OG-картинка сгенерированы из `icons/icon.svg` и
`icons/og-image.svg`. Если хочешь поменять — отредактируй SVG и запусти:

```bash
npm install --no-save sharp
node scripts/generate-icons.js
```

## Лицензия

[MIT](LICENSE) © 2026 Crystal Ruins authors.

Шрифты подгружаются с Google Fonts:
[Cinzel](https://fonts.google.com/specimen/Cinzel),
[Orbitron](https://fonts.google.com/specimen/Orbitron) — оба под Open Font License.

## Кредиты

Фоновые фото биомов (закодированы внутри `js/game.js` как base64) —
public domain / CC-лицензированные снимки:

- **Ice** — *Stanley glacier cave* by Smith609 (Wikimedia, CC BY-SA 3.0)
- **Volcano** — *Paricutin 30 613* by R.E. Wilcox / USGS (Public Domain)
- **Ghost** — *Forest in mist* by frielp (Wikimedia, CC BY 2.0)
- **Sky** — *Aerial photograph of clouds* by Pöllö (Wikimedia, CC BY-SA 3.0)
