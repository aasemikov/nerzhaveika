# Ателье Нержавейки · BestMetal

Лендинг компании по производству премиальной мебели из нержавеющей стали.

## Стек
- HTML5 (семантическая разметка)
- SCSS (архитектура 7-to-1)
- Vanilla JS (ES Modules)

## Структура

- `index.html` — входная страница.
- `src/scss/` — исходники стилей.
- `src/js/` — JavaScript-модули.
- `src/assets/` — изображения, шрифты, иконки и видео.
- `css/main.css` — скомпилированный CSS для GitHub Pages.

## Локальный запуск

Из корня проекта установите зависимости, соберите стили и запустите HTTP-сервер:

```bash
npm ci
npm run build
python3 -m http.server 8000
```

Откройте `http://localhost:8000/`. Команда `npm run dev` в отдельном терминале пересобирает CSS при изменении SCSS. Команда `npm run build:dev` создаёт читаемый CSS и карту исходников.

## GitHub Pages

В GitHub откройте **Settings → Pages**, выберите **Deploy from a branch**, затем ветку с готовым сайтом и каталог **/(root)**.

GitHub Pages отдаёт готовый CSS из ветки. После изменений SCSS запустите `npm run build` и включите обновлённый `css/main.css` в коммит вместе с исходниками.
