'use strict';

/* ===== Настройки проекта =====
   Здесь только открытые данные. Токен бота хранится на сервере. */
const CONFIG = {
  telegramUsername: 'PavelDurov_monker',
  phone: '+380970000000', // например +380XXXXXXXXX; если пусто, кнопки звонка и Viber скрыты
  viberUrl: 'https://viber.me/380664992516', // необязательно: например 'https://vb.me/...' или 'https://viber.click/...'
};

/* ===== Автоподстановка услуги и ссылка в Telegram ===== */
function initServiceButtons() {
  const serviceSelect = document.getElementById('bookService');
  const nameInput = document.getElementById('bookName');
  const username = CONFIG.telegramUsername.trim();

  document.querySelectorAll('[data-telegram]').forEach((link) => {
    const serviceName = (link.dataset.telegram || '').trim();

    if (serviceName && serviceSelect) {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        const option = Array.from(serviceSelect.options).find((opt) =>
          opt.value.toLowerCase().startsWith(serviceName.toLowerCase())
        );
        if (option) serviceSelect.value = option.value;

        document.getElementById('contacts')?.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => nameInput?.focus({ preventScroll: true }), 450);
      });
    } else if (username) {
      const text = 'Здравствуйте! Хочу записаться на мойку.';
      link.href = `https://t.me/${encodeURIComponent(username)}?text=${encodeURIComponent(text)}`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
  });
}

/* ===== Быстрые подсказки времени ===== */
function initQuickTags() {
  const noteInput = document.getElementById('bookNote');
  if (!noteInput) return;

  document.querySelectorAll('.quick-tag').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fill = btn.dataset.fill || '';
      const current = noteInput.value.trim();
      noteInput.value = current ? `${current}, ${fill.toLowerCase()}` : fill;
      noteInput.focus();
    });
  });
}

/* ===== Подсказка контакта под выбранный канал ===== */
function initChannelHint() {
  const phoneInput = document.getElementById('bookPhone');
  const radios = document.querySelectorAll('input[name="channel"]');
  if (!phoneInput || !radios.length) return;

  const updatePlaceholder = () => {
    const selected = document.querySelector('input[name="channel"]:checked')?.value;
    const isTelegram = selected?.toLowerCase() === 'telegram';

    if (isTelegram) {
      phoneInput.type = 'text';
      phoneInput.setAttribute('inputmode', 'text');
      phoneInput.setAttribute('autocomplete', 'username');
      phoneInput.placeholder = '@username или +380 (XX) XXX-XX-XX';
    } else {
      phoneInput.type = 'tel';
      phoneInput.setAttribute('inputmode', 'tel');
      phoneInput.setAttribute('autocomplete', 'tel');
      phoneInput.placeholder = '+380 (XX) XXX-XX-XX';
    }
  };

  radios.forEach((radio) => radio.addEventListener('change', updatePlaceholder));
  updatePlaceholder();
  phoneInput.updatePlaceholder = updatePlaceholder;
}

/* ===== Отправка формы заявки в Telegram ===== */
function initBookingForm() {
  const form = document.getElementById('bookingForm');
  const status = document.getElementById('telegramStatus');
  const submitBtn = document.getElementById('bookingSubmit');
  const phoneInput = document.getElementById('bookPhone');
  if (!form || !status || !submitBtn) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    status.classList.remove('is-error');

    const data = new FormData(form);
    const service = (data.get('service') || 'Не указана').toString().trim();
    const name = (data.get('name') || '').toString().trim();
    const phone = (data.get('phone') || '').toString().trim();
    const note = (data.get('note') || '').toString().trim() || 'Не указано';
    const channel = (data.get('channel') || 'Звонок').toString().trim();

    const validContact = /^(@\w{4,32}|\+?[\d\s()-]{10,20})$/.test(phone);
    if (!name || !validContact) {
      status.classList.add('is-error');
      status.textContent = 'Укажите имя и телефон (от 10 цифр) или @username.';
      (name ? phoneInput : document.getElementById('bookName')).focus();
      return;
    }

    submitBtn.disabled = true;
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Отправляем...';
    status.textContent = '';

    try {
      const response = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service, name, phone, note, channel, website: data.get('website') }),
      });
      if (!response.ok) throw new Error(`Ошибка отправки: ${response.status}`);

      status.textContent = `Спасибо, ${name}! Заявка отправлена — скоро свяжемся с вами.`;
      form.reset();
      if (typeof phoneInput?.updatePlaceholder === 'function') {
        phoneInput.updatePlaceholder();
      }
    } catch (error) {
      status.classList.add('is-error');
      status.textContent = 'Не удалось отправить заявку. Напишите нам в Telegram.';
      console.error(error);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });
}

/* ===== Кнопки звонка и Viber ===== */
function initPhoneLinks() {
  const status = document.getElementById('telegramStatus');
  const number = CONFIG.phone.replace(/[^\d+]/g, '');
  const viberDigits = number.replace(/\D/g, '');
  const call = document.getElementById('callLink');
  const viber = document.getElementById('viberLink');
  if (!number || !call || !viber) return;

  const customViber = (CONFIG.viberUrl || '').trim();

  call.href = `tel:${number}`;
  viber.href = customViber || `viber://chat?number=${encodeURIComponent(viberDigits)}`;
  if (customViber) {
    viber.target = '_blank';
    viber.rel = 'noopener noreferrer';
  }
  call.hidden = viber.hidden = false;

  // На компьютере номер копируется в буфер обмена
  call.addEventListener('click', (event) => {
    if (window.matchMedia('(pointer: coarse)').matches || !navigator.clipboard) return;
    event.preventDefault();
    navigator.clipboard.writeText(number)
      .then(() => { if (status) status.textContent = `Номер скопирован: ${number}`; })
      .catch(() => { if (status) status.textContent = `Наш номер: ${number}`; });
  });
}

/* ===== Меню и шапка ===== */
function initNavigation() {
  const header = document.getElementById('header');
  const nav = document.getElementById('nav');
  const burger = document.getElementById('burger');
  if (!header || !nav || !burger) return;

  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  };

  burger.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !nav.classList.contains('is-open')) return;
    setOpen(false);
    burger.focus();
  });
  document.addEventListener('click', (event) => {
    if (!header.contains(event.target)) setOpen(false);
  });
  window.matchMedia('(min-width: 1025px)').addEventListener('change', () => setOpen(false));

  const onScroll = () => header.classList.toggle('header--scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ===== Плавное появление блоков ===== */
function initReveal() {
  if (!('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('animate');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
}

/* ===== Просмотр фото ===== */
function initGallery() {
  const dialog = document.getElementById('lightbox');
  const image = document.getElementById('lightboxImage');
  const closeBtn = document.getElementById('lightboxClose');
  if (!dialog || !image || !closeBtn) return;

  const shots = Array.from(document.querySelectorAll('.shot'));
  const count = document.getElementById('lightboxCount');
  let current = 0;

  // Показывает фото по номеру, листание идёт по кругу
  const show = (index) => {
    current = (index + shots.length) % shots.length;
    const shot = shots[current];
    image.src = shot.dataset.full;
    image.alt = shot.querySelector('img').alt;
    if (count) count.textContent = `${current + 1} из ${shots.length}`;
  };

  shots.forEach((shot, index) => {
    shot.addEventListener('click', () => {
      show(index);
      dialog.showModal();
    });
  });

  document.getElementById('lightboxPrev')?.addEventListener('click', () => show(current - 1));
  document.getElementById('lightboxNext')?.addEventListener('click', () => show(current + 1));
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });

  // Свайп на телефоне
  let startX = null;
  dialog.addEventListener('touchstart', (event) => {
    startX = event.touches.length === 1 ? event.touches[0].clientX : null;
  }, { passive: true });
  dialog.addEventListener('touchend', (event) => {
    if (startX === null) return;
    const shift = event.changedTouches[0].clientX - startX;
    if (Math.abs(shift) > 50) show(current + (shift < 0 ? 1 : -1));
    startX = null;
  });

  closeBtn.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

document.documentElement.classList.add('js');
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

initServiceButtons();
initQuickTags();
initChannelHint();
initBookingForm();
initPhoneLinks();
initNavigation();
initReveal();
initGallery();