// Cloudflare Pages Function: принимает заявку и отправляет её в Telegram.
// Секреты задаются в настройках проекта: TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID.
const reply = (ok, status = 200) => Response.json({ ok }, { status });

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin');
  if (origin !== new URL(request.url).origin) return reply(false, 403);

  let data;
  try {
    data = await request.json();
  } catch {
    return reply(false, 400);
  }

  const clean = (value, max) => String(value ?? '').trim().slice(0, max);
  const name = clean(data?.name, 60);
  const phone = clean(data?.phone, 40);
  if (clean(data?.website, 100)) return reply(false, 400); // поле-ловушка для ботов
  if (!name || !/^(@\w{4,32}|\+?[\d\s()-]{10,20})$/.test(phone)) return reply(false, 400);

  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return reply(false, 503);

  const text = [
    '🚗 Новая заявка с сайта',
    '',
    `Услуга: ${clean(data.service, 80)}`,
    `Имя: ${name}`,
    `Контакт: ${phone}`,
    `Время и авто: ${clean(data.note, 300) || 'Не указано'}`,
    `Как связаться: ${clean(data.channel, 20)}`,
  ].join('\n');

  try {
    const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text }),
    });
    return response.ok ? reply(true) : reply(false, 502);
  } catch {
    return reply(false, 502);
  }
}
