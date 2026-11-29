# Прибой — демо-сайт автомойки в Одессе

Статический проект на HTML, CSS и JavaScript без сборки и платных библиотек.

## Структура
- `index.html` — главная страница
- `gallery.html` — галерея и отзывы
- `css/style.css` — стили
- `js/main.js` — меню, анимации, галерея, Telegram
- `functions/api/booking.js` — отправка заявок
- `404.html`, `_headers`, `robots.txt`, `favicon.svg` — для публикации

## Перед запуском
1. Отзовите старый токен бота: @BotFather → /revoke. Новый токен не вставляйте в код.
2. В `js/main.js` проверьте `telegramUsername` и укажите `phone`.
3. В `index.html` замените название, цены, преимущества, контакты и отзывы, затем уберите `noindex`.

## Cloudflare Pages
Папка `functions` не работает при загрузке перетаскиванием. Публикуйте через Git
(Framework preset — None, команда сборки пустая) или командой `npx wrangler pages deploy .`.

В настройках проекта (Variables and Secrets) добавьте секреты
`TELEGRAM_BOT_TOKEN` и `TELEGRAM_CHAT_ID`, затем опубликуйте проект заново.

## Фотографии (Unsplash License)
Загружаются с images.unsplash.com. Авторы: Willian Cittadin (главный экран),
Clément M., mintosko, Andre Tan, Brad Starkey, Zac Nielson, Ivan Kazlouskij.
