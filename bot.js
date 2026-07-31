'use strict';

const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const { Telegraf, Markup } = require('telegraf');

// BotFather'dan YANGI olgan tokeningizni shu yerga yozing.
const BOT_TOKEN = 'YANGI_BOT_TOKENINGIZ';

const OBDIY_CHANNEL_ID = '-1004233404369';
const OBDIY_CHANNEL_URL = 'https://t.me/namangan_toshkent_vip';

const DRIVERS_GROUP_ID = '-1004389154865';
const DRIVERS_GROUP_URL = 'https://t.me/+L6mEF7uxx6UxNjli';

const ADS_GROUP_ID = '-1004428707346';
const ADS_GROUP_URL = 'https://t.me/+003-hRITlnU2ZDBi';

if (BOT_TOKEN === 'YANGI_BOT_TOKENINGIZ') {
  throw new Error('BOT_TOKEN ichiga BotFather tokenini yozing.');
}

const bot = new Telegraf(BOT_TOKEN);
const db = new sqlite3.Database(path.join(__dirname, 'bot_database.db'));
const userState = {};

const T = {
  uz: {
    chooseLanguage: 'Tilni tanlang:',
    chooseRole: 'Kim sifatida kirdingiz?',
    client: '🚖 Mijoz',
    driver: '🚗 Haydovchi',
    passenger: '🚕 Yo‘lovchi buyurtma',
    parcel: '📦 Pochta yuborish',
    prices: '💰 Narxlar',
    ad: '📢 Reklama berish',
    back: '🔙 Bosh menyu',
    subscribe: '📢 Botdan foydalanish uchun avval kanalga obuna bo‘ling.',
    channel: 'Kanalga o‘tish',
    check: '✅ Obuna bo‘ldim',
    notSubscribed: '❌ Hali kanalga obuna bo‘lmagansiz.',
    subscribed: '✅ Obuna tasdiqlandi.',
    chooseRoute: '📍 Yo‘nalishni tanlang:',
    nToT: 'Namangandan ➡️ Toshkentga',
    tToN: 'Toshkentdan ➡️ Namanganga',
    passengers: '👥 Nechta yo‘lovchi?',
    emptyCar: '🚕 Bo‘sh mashina',
    fullname: '👤 Ism va familiyangizni yozing:',
    phone: '📞 Telefon raqamingizni yuboring:',
    phoneButton: '📱 Raqamimni yuborish',
    parcelDescription: '✍️ Pochta haqida batafsil yozing:',
    bookingSuccess: '✅ Buyurtmangiz qabul qilindi va haydovchilar guruhiga yuborildi!',
    parcelSuccess: '✅ Pochta buyurtmasi haydovchilar guruhiga yuborildi!',
    adPrompt: '📢 Reklama uchun matn yoki rasm yuboring:',
    adSuccess: '✅ Reklama kanal va guruhga yuborildi!',
    priceText: '💰 Narxlar:\n\n🚕 Yo‘lovchi — kelishiladi\n📦 Pochta — kelishiladi',
    error: '❌ Xatolik yuz berdi. Keyinroq qayta urinib ko‘ring.'
  },

  ru: {
    chooseLanguage: 'Выберите язык:',
    chooseRole: 'Кто вы?',
    client: '🚖 Клиент',
    driver: '🚗 Водитель',
    passenger: '🚕 Заказать пассажира',
    parcel: '📦 Отправить посылку',
    prices: '💰 Цены',
    ad: '📢 Разместить рекламу',
    back: '🔙 Главное меню',
    subscribe: '📢 Чтобы пользоваться ботом, подпишитесь на канал.',
    channel: 'Перейти в канал',
    check: '✅ Я подписался',
    notSubscribed: '❌ Вы ещё не подписались на канал.',
    subscribed: '✅ Подписка подтверждена.',
    chooseRoute: '📍 Выберите направление:',
    nToT: 'Наманган ➡️ Ташкент',
    tToN: 'Ташкент ➡️ Наманган',
    passengers: '👥 Сколько пассажиров?',
    emptyCar: '🚕 Пустая машина',
    fullname: '👤 Напишите имя и фамилию:',
    phone: '📞 Отправьте номер телефона:',
    phoneButton: '📱 Отправить номер',
    parcelDescription: '✍️ Подробно опишите посылку:',
    bookingSuccess: '✅ Заказ принят и отправлен водителям!',
    parcelSuccess: '✅ Заказ посылки отправлен водителям!',
    adPrompt: '📢 Отправьте текст или фото рекламы:',
    adSuccess: '✅ Реклама отправлена!',
    priceText: '💰 Цены:\n\n🚕 Пассажир — договорная\n📦 Посылка — договорная',
    error: '❌ Ошибка. Попробуйте позже.'
  },

  en: {
    chooseLanguage: 'Choose language:',
    chooseRole: 'Choose your role:',
    client: '🚖 Customer',
    driver: '🚗 Driver',
    passenger: '🚕 Passenger booking',
    parcel: '📦 Send parcel',
    prices: '💰 Prices',
    ad: '📢 Post advertisement',
    back: '🔙 Main menu',
    subscribe: '📢 Subscribe to the channel first.',
    channel: 'Open channel',
    check: '✅ I subscribed',
    notSubscribed: '❌ You have not subscribed yet.',
    subscribed: '✅ Subscription confirmed.',
    chooseRoute: '📍 Choose route:',
    nToT: 'Namangan ➡️ Tashkent',
    tToN: 'Tashkent ➡️ Namangan',
    passengers: '👥 How many passengers?',
    emptyCar: '🚕 Empty car',
    fullname: '👤 Enter full name:',
    phone: '📞 Send phone number:',
    phoneButton: '📱 Send my number',
    parcelDescription: '✍️ Describe the parcel:',
    bookingSuccess: '✅ Booking sent to drivers!',
    parcelSuccess: '✅ Parcel request sent to drivers!',
    adPrompt: '📢 Send advertisement text or photo:',
    adSuccess: '✅ Advertisement sent!',
    priceText: '💰 Prices:\n\n🚕 Passenger — negotiable\n📦 Parcel — negotiable',
    error: '❌ An error occurred. Try again later.'
  }
};

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      language TEXT NOT NULL DEFAULT 'uz',
      joined_date TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      route TEXT NOT NULL,
      passengers TEXT NOT NULL,
      fullname TEXT NOT NULL,
      phone TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS parcels (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      route TEXT NOT NULL,
      description TEXT NOT NULL,
      phone TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `);
});

function dbRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (error) {
      if (error) reject(error);
      else resolve(this);
    });
  });
}

function dbGet(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (error, row) => {
      if (error) reject(error);
      else resolve(row);
    });
  });
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function stateOf(userId) {
  if (!userState[userId]) {
    userState[userId] = {
      step: 'idle',
      lang: 'uz'
    };
  }

  return userState[userId];
}

function clearOrder(userId) {
  const state = stateOf(userId);

  state.step = 'idle';
  delete state.route;
  delete state.passengers;
  delete state.fullname;
  delete state.phone;
  delete state.description;
}

async function getLanguage(userId) {
  const row = await dbGet(
    'SELECT language FROM users WHERE id = ?',
    [userId]
  );

  return row && T[row.language] ? row.language : 'uz';
}

function roleKeyboard(lang) {
  const t = T[lang];

  return Markup.keyboard([
    [t.client, t.driver]
  ]).resize();
}

function clientKeyboard(lang) {
  const t = T[lang];

  return Markup.keyboard([
    [t.passenger, t.parcel],
    [t.prices],
    [t.back]
  ]).resize();
}

function driverKeyboard(lang) {
  const t = T[lang];

  return Markup.keyboard([
    [t.ad],
    [t.back]
  ]).resize();
}

function routeKeyboard(lang) {
  const t = T[lang];

  return Markup.keyboard([
    [t.nToT],
    [t.tToN],
    [t.back]
  ]).resize();
}

function subscriptionKeyboard(lang) {
  const t = T[lang];

  return Markup.inlineKeyboard([
    [Markup.button.url(`📢 ${t.channel}`, OBDIY_CHANNEL_URL)],
    [Markup.button.callback(t.check, 'check_subscription')]
  ]);
}

async function isSubscribed(userId) {
  try {
    const member = await bot.telegram.getChatMember(
      OBDIY_CHANNEL_ID,
      userId
    );

    return [
      'member',
      'administrator',
      'creator',
      'owner'
    ].includes(member.status);
  } catch (error) {
    console.error('Obuna tekshiruvi xatosi:', error.message);
    return false;
  }
}

async function showRoleMenu(ctx, lang) {
  clearOrder(ctx.from.id);

  const state = stateOf(ctx.from.id);
  state.step = 'choose_role';
  state.lang = lang;

  await ctx.reply(T[lang].chooseRole, roleKeyboard(lang));
}

async function checkSubscriptionAndContinue(ctx, lang) {
  const subscribed = await isSubscribed(ctx.from.id);

  if (subscribed) {
    return showRoleMenu(ctx, lang);
  }

  const state = stateOf(ctx.from.id);
  state.step = 'wait_subscription';
  state.lang = lang;

  return ctx.reply(
    `${T[lang].subscribe}\n\n${OBDIY_CHANNEL_URL}`,
    subscriptionKeyboard(lang)
  );
}

bot.start(async (ctx) => {
  const userId = ctx.from.id;

  try {
    await dbRun(`
      INSERT INTO users (id, language, joined_date)
      VALUES (?, 'uz', ?)
      ON CONFLICT(id) DO NOTHING
    `, [userId, new Date().toISOString()]);

    const state = stateOf(userId);
    state.step = 'choose_language';

    await ctx.reply(
      'Tilni tanlang / Выберите язык / Choose language:',
      Markup.inlineKeyboard([
        [
          Markup.button.callback('🇺🇿 O‘zbekcha', 'language_uz'),
          Markup.button.callback('🇷🇺 Русский', 'language_ru'),
          Markup.button.callback('🇬🇧 English', 'language_en')
        ]
      ])
    );
  } catch (error) {
    console.error(error);
    await ctx.reply('Xatolik yuz berdi.');
  }
});

bot.action(/^language_(uz|ru|en)$/, async (ctx) => {
  const lang = ctx.match[1];
  const userId = ctx.from.id;

  await ctx.answerCbQuery();

  try {
    await dbRun(
      'UPDATE users SET language = ? WHERE id = ?',
      [lang, userId]
    );

    stateOf(userId).lang = lang;

    await checkSubscriptionAndContinue(ctx, lang);
  } catch (error) {
    console.error(error);
    await ctx.reply(T[lang].error);
  }
});

bot.action('check_subscription', async (ctx) => {
  const lang = await getLanguage(ctx.from.id);

  if (!(await isSubscribed(ctx.from.id))) {
    return ctx.answerCbQuery(T[lang].notSubscribed, {
      show_alert: true
    });
  }

  await ctx.answerCbQuery(T[lang].subscribed);

  try {
    await ctx.editMessageText(T[lang].subscribed);
  } catch (_) {}

  await showRoleMenu(ctx, lang);
});

bot.on('text', async (ctx) => {
  const userId = ctx.from.id;
  const message = ctx.message.text.trim();
  const lang = await getLanguage(userId);
  const t = T[lang];
  const state = stateOf(userId);

  if (message === t.back) {
    return showRoleMenu(ctx, lang);
  }

  if (state.step === 'wait_subscription') {
    return checkSubscriptionAndContinue(ctx, lang);
  }

  if (state.step === 'choose_role') {
    if (message === t.client) {
      state.step = 'client_menu';
      return ctx.reply('✅', clientKeyboard(lang));
    }

    if (message === t.driver) {
      state.step = 'driver_menu';
      return ctx.reply('✅', driverKeyboard(lang));
    }

    return ctx.reply(t.chooseRole, roleKeyboard(lang));
  }

  if (state.step === 'client_menu') {
    if (message === t.prices) {
      return ctx.reply(t.priceText, clientKeyboard(lang));
    }

    if (message === t.passenger) {
      state.step = 'booking_route';
      return ctx.reply(t.chooseRoute, routeKeyboard(lang));
    }

    if (message === t.parcel) {
      state.step = 'parcel_route';
      return ctx.reply(t.chooseRoute, routeKeyboard(lang));
    }
  }

  if (state.step === 'driver_menu' && message === t.ad) {
    state.step = 'driver_ad';

    return ctx.reply(
      t.adPrompt,
      Markup.keyboard([[t.back]]).resize()
    );
  }

  if (state.step === 'driver_ad') {
    try {
      await bot.telegram.copyMessage(
        OBDIY_CHANNEL_ID,
        ctx.chat.id,
        ctx.message.message_id
      );

      await bot.telegram.copyMessage(
        ADS_GROUP_ID,
        ctx.chat.id,
        ctx.message.message_id
      );

      state.step = 'driver_menu';

      return ctx.reply(t.adSuccess, driverKeyboard(lang));
    } catch (error) {
      console.error('Reklama yuborilmadi:', error.response?.description || error.message);

      return ctx.reply(t.error, driverKeyboard(lang));
    }
  }

  if (state.step === 'booking_route') {
    if (message !== t.nToT && message !== t.tToN) {
      return ctx.reply(t.chooseRoute, routeKeyboard(lang));
    }

    state.route = message;
    state.step = 'booking_passengers';

    return ctx.reply(
      t.passengers,
      Markup.keyboard([
        ['1 👤', '2 👤👤'],
        ['3 👤👤👤', t.emptyCar],
        [t.back]
      ]).resize()
    );
  }

  if (state.step === 'booking_passengers') {
    state.passengers = message;
    state.step = 'booking_fullname';

    return ctx.reply(
      t.fullname,
      Markup.keyboard([[t.back]]).resize()
    );
  }

  if (state.step === 'booking_fullname') {
    if (message.split(/\s+/).length < 2) {
      return ctx.reply(t.fullname);
    }

    state.fullname = message;
    state.step = 'booking_phone';

    return ctx.reply(
      t.phone,
      Markup.keyboard([
        [Markup.button.contactRequest(t.phoneButton)],
        [t.back]
      ]).resize()
    );
  }

  if (state.step === 'booking_phone') {
    if (!/\d{7,}/.test(message.replace(/\D/g, ''))) {
      return ctx.reply(t.phone);
    }

    state.phone = message;
    return finalizeBooking(ctx, state, lang);
  }

  if (state.step === 'parcel_route') {
    if (message !== t.nToT && message !== t.tToN) {
      return ctx.reply(t.chooseRoute, routeKeyboard(lang));
    }

    state.route = message;
    state.step = 'parcel_description';

    return ctx.reply(
      t.parcelDescription,
      Markup.keyboard([[t.back]]).resize()
    );
  }

  if (state.step === 'parcel_description') {
    if (message.length < 3) {
      return ctx.reply(t.parcelDescription);
    }

    state.description = message;
    state.step = 'parcel_phone';

    return ctx.reply(
      t.phone,
      Markup.keyboard([
        [Markup.button.contactRequest(t.phoneButton)],
        [t.back]
      ]).resize()
    );
  }

  if (state.step === 'parcel_phone') {
    if (!/\d{7,}/.test(message.replace(/\D/g, ''))) {
      return ctx.reply(t.phone);
    }

    state.phone = message;
    return finalizeParcel(ctx, state, lang);
  }
});

bot.on('contact', async (ctx) => {
  const userId = ctx.from.id;
  const lang = await getLanguage(userId);
  const state = stateOf(userId);
  const contact = ctx.message.contact;

  if (contact.user_id && contact.user_id !== userId) {
    return ctx.reply(T[lang].phone);
  }

  if (state.step === 'booking_phone') {
    state.phone = contact.phone_number;
    return finalizeBooking(ctx, state, lang);
  }

  if (state.step === 'parcel_phone') {
    state.phone = contact.phone_number;
    return finalizeParcel(ctx, state, lang);
  }
});

bot.on('photo', async (ctx) => {
  const userId = ctx.from.id;
  const lang = await getLanguage(userId);
  const state = stateOf(userId);

  if (state.step !== 'driver_ad') return;

  try {
    await bot.telegram.copyMessage(
      OBDIY_CHANNEL_ID,
      ctx.chat.id,
      ctx.message.message_id
    );

    await bot.telegram.copyMessage(
      ADS_GROUP_ID,
      ctx.chat.id,
      ctx.message.message_id
    );

    state.step = 'driver_menu';

    await ctx.reply(T[lang].adSuccess, driverKeyboard(lang));
  } catch (error) {
    console.error('Rasm yuborilmadi:', error.response?.description || error.message);

    await ctx.reply(T[lang].error, driverKeyboard(lang));
  }
});

async function finalizeBooking(ctx, state, lang) {
  const t = T[lang];

  try {
    await dbRun(`
      INSERT INTO bookings (
        user_id, route, passengers, fullname, phone, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      ctx.from.id,
      state.route,
      state.passengers,
      state.fullname,
      state.phone,
      new Date().toISOString()
    ]);

    const username = ctx.from.username
      ? `@${ctx.from.username}`
      : 'Mavjud emas';

    const orderText =
      '<b>🚕 YANGI YO‘LOVCHI ZAKAZI</b>\n' +
      '━━━━━━━━━━━━━━━━━━\n' +
      `<b>📍 Yo‘nalish:</b> ${escapeHtml(state.route)}\n` +
      `<b>👥 Odam soni:</b> ${escapeHtml(state.passengers)}\n` +
      `<b>👤 Buyurtmachi:</b> ${escapeHtml(state.fullname)}\n` +
      `<b>📞 Telefon:</b> <code>${escapeHtml(state.phone)}</code>\n` +
      `<b>💬 Telegram:</b> ${escapeHtml(username)}\n` +
      '━━━━━━━━━━━━━━━━━━\n' +
      `<b>⏰ Vaqti:</b> ${new Date().toLocaleString('uz-UZ')}`;

    const buttons = [];

    if (ctx.from.username) {
      buttons.push([
        Markup.button.url(
          '👤 Mijoz bilan bog‘lanish',
          `https://t.me/${ctx.from.username}`
        )
      ]);
    }

    buttons.push([
      Markup.button.url(
        '👥 Haydovchilar guruhi',
        DRIVERS_GROUP_URL
      )
    ]);

    // Avval guruhga yuboradi. Faqat muvaffaqiyatli bo'lsa mijozga tasdiq beradi.
    await bot.telegram.sendMessage(
      DRIVERS_GROUP_ID,
      orderText,
      {
        parse_mode: 'HTML',
        ...Markup.inlineKeyboard(buttons)
      }
    );

    clearOrder(ctx.from.id);

    await ctx.reply(t.bookingSuccess, clientKeyboard(lang));
  } catch (error) {
    console.error(
      'Zakaz yuborilmadi:',
      error.response?.description || error.message
    );

    await ctx.reply(
      '❌ Buyurtma haydovchilar guruhiga yuborilmadi. Keyinroq qayta urinib ko‘ring.',
      clientKeyboard(lang)
    );
  }
}

async function finalizeParcel(ctx, state, lang) {
  const t = T[lang];

  try {
    await dbRun(`
      INSERT INTO parcels (
        user_id, route, description, phone, created_at
      )
      VALUES (?, ?, ?, ?, ?)
    `, [
      ctx.from.id,
      state.route,
      state.description,
      state.phone,
      new Date().toISOString()
    ]);

    const username = ctx.from.username
      ? `@${ctx.from.username}`
      : 'Mavjud emas';

    const orderText =
      '<b>📦 YANGI POCHTA ZAKAZI</b>\n' +
      '━━━━━━━━━━━━━━━━━━\n' +
      `<b>📍 Yo‘nalish:</b> ${escapeHtml(state.route)}\n` +
      `<b>📝 Tavsif:</b> ${escapeHtml(state.description)}\n` +
      `<b>📞 Telefon:</b> <code>${escapeHtml(state.phone)}</code>\n` +
      `<b>💬 Telegram:</b> ${escapeHtml(username)}\n` +
      '━━━━━━━━━━━━━━━━━━\n' +
      `<b>⏰ Vaqti:</b> ${new Date().toLocaleString('uz-UZ')}`;

    const buttons = [];

    if (ctx.from.username) {
      buttons.push([
        Markup.button.url(
          '👤 Yuboruvchi bilan bog‘lanish',
          `https://t.me/${ctx.from.username}`
        )
      ]);
    }

    buttons.push([
      Markup.button.url(
        '👥 Haydovchilar guruhi',
        DRIVERS_GROUP_URL
      )
    ]);

    await bot.telegram.sendMessage(
      DRIVERS_GROUP_ID,
      orderText,
      {
        parse_mode: 'HTML',
        ...Markup.inlineKeyboard(buttons)
      }
    );

    clearOrder(ctx.from.id);

    await ctx.reply(t.parcelSuccess, clientKeyboard(lang));
  } catch (error) {
    console.error(
      'Pochta yuborilmadi:',
      error.response?.description || error.message
    );

    await ctx.reply(
      '❌ Pochta buyurtmasi haydovchilar guruhiga yuborilmadi.',
      clientKeyboard(lang)
    );
  }
}

bot.catch((error) => {
  console.error('Bot xatosi:', error);
});

bot.launch().then(() => {
  console.log('✅ Bot ishga tushdi.');
});

process.once('SIGINT', () => {
  db.close();
  bot.stop('SIGINT');
});

process.once('SIGTERM', () => {
  db.close();
  bot.stop('SIGTERM');
});