const { Telegraf, Markup } = require('telegraf');
const sqlite3 = require('sqlite3').verbose();

const BOT_TOKEN = process.env.BOT_TOKEN || "8923561969:AAELBftxJNjVgwuuueFHXQMjpmbNHePb4ow";

const OBDIY_CHANNEL_ID = "-1004233404369"; // Obshiy kanal ID
const OBDIY_CHANNEL_URL = "https://t.me/namangan_toshkent_vip";
const DRIVERS_GROUP_ID = "-1004389154865"; // Haydovchilar guruhi ID
const DRIVERS_GROUP_URL = "https://t.me/+L6mEF7uxx6UxNjli";
const ADS_GROUP_ID = "-1004428707346"; // Reklama guruhi ID
const ADS_GROUP_URL = "https://t.me/+003-hRITlnU2ZDBi";

const bot = new Telegraf(BOT_TOKEN);

const db = new sqlite3.Database('./bot_database.db', (err) => {
  if (err) {
    console.error('Baza bilan xatolik:', err.message);
  } else {
    console.log('SQLite bazasiga muvaffaqiyatli ulandi.');
  }
});

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    language TEXT,
    joined_date TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    route TEXT,
    passengers TEXT,
    total_price TEXT,
    fullname TEXT,
    phone TEXT,
    created_at TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS parcels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    route TEXT,
    description TEXT,
    phone TEXT,
    created_at TEXT
  )`);
});

const userState = {};

const langData = {
  uz: {
    choose_lang_text: "Tilni tanlang / Выберите язык:",
    sub_required: "📢 Botdan foydalanish uchun avval kanalimizga obuna bo'lishingiz kerak!\n\nKanal:",
    btn_sub: "Kanalga o'tish 📢",
    btn_check_sub: "✅ Obuna bo'ldim",
    sub_error: "❌ Siz hali kanalga obuna bo'lmadingiz!",
    sub_success: "Rahmat! Obuna tasdiqlandi.",
    choose_role: "Kim sifatida tashrif buyurganingizni tanlang:",
    client: "Mijoz 🚹",
    driver: "Haydovchi 🚗",
    
    btn_book: "🚖 Yo'lovchi 🤵",
    btn_parcel: "📦 Pochta 📬",
    btn_benefits: "💵 Narxlar 💵",
    
    ask_route: "📍 Qayerdan qayerga?",
    route_1: "Namangandan ➡️ Toshkentga",
    route_2: "Toshkentdan ➡️ Namanganga",
    
    ask_passengers: "👥 Nechta kishi?",
    btn_empty_car: "Bo'sh mashina 🚕",
    
    ask_fullname: "👤 Ism va familiyangizni kiriting:",
    ask_phone: "📞 Telefon raqamingizni yuboring:",
    btn_send_contact: "Raqamimni yuborish ☎️",
    
    booking_success: "✅ Buyurtmangiz qabul qilindi va haydovchilar guruhiga yuborildi!",
    
    parcel_intro: "📦 Pochta yuborish\n\nQayerdan qayerga?",
    parcel_desc_prompt: "✍️ Pochta va nima yubormoqchi ekanligingizni batafsil yozib qoldiring:",
    parcel_phone_prompt: "📞 Yuboruvchi/qabul qiluvchi telefon raqamini kiriting:",
    parcel_success: "✅ Pochta buyurtmasi qabul qilindi va haydovchilar guruhiga yuborildi!",

    benefits_text: "-------------------------------\n\n- одам - Келишилади\n\n- почта - Келишилади\n\n-------------------------------",
    back_to_menu: "Bosh menyu"
  },
  ru: {
    choose_lang_text: "Tilni tanlang / Выберите язык:",
    sub_required: "📢 Для использования бота вы должны подписаться на наш канал!\n\nКанал:",
    btn_sub: "Перейти в канал 📢",
    btn_check_sub: "✅ Я подписался",
    sub_error: "❌ Вы еще не подписались на канал!",
    sub_success: "Спасибо! Подписка подтверждена.",
    choose_role: "Выберите кем вы являетесь:",
    client: "Клиент 🚹",
    driver: "Водитель 🚗",
    
    btn_book: "🚖 Пассажир 🤵",
    btn_parcel: "📦 Посылка 📬",
    btn_benefits: "💵 Цены 💵",
    
    ask_route: "📍 Откуда и куда?",
    route_1: "Из Намангана ➡️ в Ташкент",
    route_2: "Из Ташкента ➡️ в Наманган",
    
    ask_passengers: "👥 Сколько человек?",
    btn_empty_car: "Пустая машина 🚕",
    
    ask_fullname: "👤 Введите ваше имя и фамилию:",
    ask_phone: "📞 Отправьте ваш номер телефона:",
    btn_send_contact: "Отправить номер ☎️",
    
    booking_success: "✅ Ваш заказ принят и отправлен в группу водителей!",
    
    parcel_intro: "📦 Отправка посылки\n\nОткуда и куда?",
    parcel_desc_prompt: "✍️ Подробно опишите посылку:",
    parcel_phone_prompt: "📞 Введите номер телефона получателя/отправителя:",
    parcel_success: "✅ Заказ на посылку принят и отправлен в группу водителей!",

    benefits_text: "-------------------------------\n\n- человек - Договорная\n\n- посылка - Договорная\n\n-------------------------------",
    back_to_menu: "Главное меню"
  },
  en: {
    choose_lang_text: "Tilni tanlang / Choose language:",
    sub_required: "📢 You must subscribe to our channel to use the bot!\n\nChannel:",
    btn_sub: "Go to channel 📢",
    btn_check_sub: "✅ I subscribed",
    sub_error: "❌ You haven't subscribed to the channel yet!",
    sub_success: "Thank you! Subscription confirmed.",
    choose_role: "Choose your role:",
    client: "Customer 🚹",
    driver: "Driver 🚗",
    
    btn_book: "🚖 Passenger 🤵",
    btn_parcel: "📦 Parcel 📬",
    btn_benefits: "💵 Prices 💵",
    
    ask_route: "📍 Where from and where to?",
    route_1: "Namangan ➡️ Tashkent",
    route_2: "Tashkent ➡️ Namangan",
    
    ask_passengers: "👥 How many people?",
    btn_empty_car: "Empty car 🚕",
    
    ask_fullname: "👤 Enter your full name:",
    ask_phone: "📞 Send your phone number:",
    btn_send_contact: "Send my number ☎️",
    
    booking_success: "✅ Your order has been accepted and sent to the drivers group!",
    
    parcel_intro: "📦 Send parcel\n\nWhere from and where to?",
    parcel_desc_prompt: "✍️ Describe the parcel details:",
    parcel_phone_prompt: "📞 Enter phone number:",
    parcel_success: "✅ Parcel order accepted and sent to drivers group!",

    benefits_text: "-------------------------------\n\n- person - Negotiable\n\n- parcel - Negotiable\n\n-------------------------------",
    back_to_menu: "Main menu"
  }
};

function getUserLang(userId) {
  return new Promise((resolve) => {
    db.get(`SELECT language FROM users WHERE id = ?`, [userId], (err, row) => {
      if (row && langData[row.language]) {
        resolve(row.language);
      } else {
        resolve('uz');
      }
    });
  });
}

function getClientMenu(lang) {
  const t = langData[lang] || langData['uz'];
  return Markup.keyboard([
    [t.btn_book, t.btn_parcel],
    [t.btn_benefits],
    [t.back_to_menu]
  ]).resize();
}

function getDriverMenu(lang) {
  const t = langData[lang] || langData['uz'];
  return Markup.keyboard([
    ["📢 Reklama berish (E'lon yuborish)"],
    [t.back_to_menu]
  ]).resize();
}

async function checkChannelSubscription(userId) {
  try {
    const channelMember = await bot.telegram.getChatMember(OBDIY_CHANNEL_ID, userId);
    const statuses = ['member', 'creator', 'administrator'];
    return statuses.includes(channelMember.status);
  } catch (e) {
    return false; 
  }
}

bot.start(async (ctx) => {
  const userId = ctx.from.id;
  
  db.run(`INSERT INTO users (id, language, joined_date) VALUES (?, 'uz', ?) 
          ON CONFLICT(id) DO UPDATE SET joined_date = ?`, 
          [userId, new Date().toISOString(), new Date().toISOString()]);
  
  userState[userId] = { step: 'choose_language' };
  return ctx.reply("Tilni tanlang / Выберите язык / Choose language:", Markup.keyboard([
    ["O'zbekcha 🇺🇿", "Русский 🇷🇺", "English 🇬🇧"]
  ]).resize());
});

bot.on('text', async (ctx, next) => {
  const userId = ctx.from.id;
  const text = ctx.message.text;

  if (!userState[userId]) userState[userId] = { step: 'idle' };
  let state = userState[userId];

  if (state.step === 'choose_language') {
    let lang = 'uz';
    if (text.includes("Русский")) lang = 'ru';
    if (text.includes("English")) lang = 'en';

    db.run(`UPDATE users SET language = ? WHERE id = ?`, [lang, userId]);
    
    const isSubscribed = await checkChannelSubscription(userId);
    if (!isSubscribed) {
      userState[userId] = { step: 'wait_subscription' };
      const t = langData[lang];
      return ctx.reply(
        `${t.sub_required} ${OBDIY_CHANNEL_URL}\n\n${t.btn_check_sub} tugmasini bosing:`,
        Markup.inlineKeyboard([
          [Markup.button.url(t.btn_sub, OBDIY_CHANNEL_URL)],
          [Markup.button.callback(t.btn_check_sub, 'check_sub_main')]
        ])
      );
    }

    userState[userId] = { step: 'choose_role' };
    const t = langData[lang];
    return ctx.reply(t.choose_role, Markup.keyboard([
      [t.client, t.driver]
    ]).resize());
  }

  if (text === 'Bosh menyu' || text === 'Главное меню' || text === 'Main menu') {
    const lang = await getUserLang(userId);
    const t = langData[lang];
    userState[userId] = { step: 'choose_role' };
    return ctx.reply(t.choose_role, Markup.keyboard([
      [t.client, t.driver]
    ]).resize());
  }

  if (state.step === 'wait_subscription') {
    const lang = await getUserLang(userId);
    const t = langData[lang];
    const isSubscribed = await checkChannelSubscription(userId);
    if (!isSubscribed) {
      return ctx.reply(
        `${t.sub_error}\n\nKanal: ${OBDIY_CHANNEL_URL}`,
        Markup.inlineKeyboard([
          [Markup.button.url(t.btn_sub, OBDIY_CHANNEL_URL)],
          [Markup.button.callback(t.btn_check_sub, 'check_sub_main')]
        ])
      );
    } else {
      userState[userId] = { step: 'choose_role' };
      return ctx.reply(t.choose_role, Markup.keyboard([
        [t.client, t.driver]
      ]).resize());
    }
  }

  const lang = await getUserLang(userId);
  const t = langData[lang] || langData['uz'];

  if (state.step === 'choose_role') {
    if (text.includes("Mijoz") || text.includes("Клиент") || text.includes("Customer")) {
      userState[userId] = { step: 'client_menu' };
      return ctx.reply("Mijoz menyusi:", getClientMenu(lang));
    } else if (text.includes("Haydovchi") || text.includes("Водитель") || text.includes("Driver")) {
      userState[userId] = { step: 'driver_menu' };
      return ctx.reply("🚗 Haydovchilar menyusi:", getDriverMenu(lang));
    } else {
      return ctx.reply("Iltimos, tugmalardan birini tanlang:");
    }
  }

  if (state.step === 'driver_menu') {
    if (text === "📢 Reklama berish (E'lon yuborish)") {
      userState[userId] = { step: 'driver_broadcast' };
      return ctx.reply("✍️ Reklama guruhiga va obshiy kanalga yubormoqchi bo'lgan e'loningizni rasm bilan yoki matn ko'rinishida yuboring:", {
        parse_mode: 'HTML',
        ...Markup.keyboard([[t.back_to_menu]]).resize()
      });
    }
  }

  if (state.step === 'driver_broadcast') {
    userState[userId] = { step: 'driver_menu' };
    
    const inlineKeyboard = Markup.inlineKeyboard([
      [Markup.button.url('Reklama guruhi 📢', ADS_GROUP_URL)]
    ]);

    const adText = `📢 <b>Haydovchidan e'lon:</b>\n\n${text}`;

    try {
      await bot.telegram.sendMessage(OBDIY_CHANNEL_ID, adText, { parse_mode: 'HTML', ...inlineKeyboard });
      await bot.telegram.sendMessage(ADS_GROUP_ID, adText, { parse_mode: 'HTML', ...inlineKeyboard });
      await ctx.reply("✅ Reklamangiz obshiy kanalga va reklama guruhiga yuborildi!", getDriverMenu(lang));
    } catch (e) {
      await ctx.reply(`❌ Xatolik: ${e.message}`, getDriverMenu(lang));
    }
    return;
  }

  if (text === t.btn_benefits) {
    return ctx.reply(t.benefits_text, { parse_mode: 'HTML', ...getClientMenu(lang) });
  }

  if (text === t.btn_book) {
    userState[userId] = { step: 'book_route' };
    return ctx.reply(t.ask_route, Markup.keyboard([[t.route_1], [t.route_2], [t.back_to_menu]]).resize());
  }

  if (text === t.btn_parcel) {
    userState[userId] = { step: 'parcel_route' };
    return ctx.reply(t.parcel_intro, Markup.keyboard([[t.route_1], [t.route_2], [t.back_to_menu]]).resize());
  }

  if (state.step === 'book_route') {
    state.route = text;
    state.step = 'book_passengers';
    return ctx.reply(t.ask_passengers, Markup.keyboard([
      ['1 👤', '2 👤👤'],
      ['3 👤👤👤', t.btn_empty_car],
      [t.back_to_menu]
    ]).resize());
  }

  if (state.step === 'book_passengers') {
    state.passengers = text;
    state.totalPrice = "Kelishiladi";
    state.step = 'book_fullname';
    return ctx.reply(t.ask_fullname, Markup.keyboard([[t.back_to_menu]]).resize());
  }

  if (state.step === 'book_fullname') {
    state.fullname = text;
    state.step = 'book_phone';
    return ctx.reply(t.ask_phone, Markup.keyboard([[Markup.button.contactRequest(t.btn_send_contact)], [t.back_to_menu]]).resize());
  }

  if (state.step === 'book_phone') {
    state.phone = text;
    await finalizeBooking(ctx, userId, state, lang);
    return;
  }

  if (state.step === 'parcel_route') {
    state.route = text;
    state.step = 'parcel_desc';
    return ctx.reply(t.parcel_desc_prompt, Markup.keyboard([[t.back_to_menu]]).resize());
  }

  if (state.step === 'parcel_desc') {
    state.description = text;
    state.step = 'parcel_phone';
    return ctx.reply(t.parcel_phone_prompt, Markup.keyboard([[Markup.button.contactRequest(t.btn_send_contact)], [t.back_to_menu]]).resize());
  }

  if (state.step === 'parcel_phone') {
    state.phone = text;
    await finalizeParcel(ctx, userId, state, lang);
    return;
  }

  return next();
});

bot.on('photo', async (ctx) => {
  const userId = ctx.from.id;
  const lang = await getUserLang(userId);

  if (!userState[userId]) userState[userId] = { step: 'idle' };
  const state = userState[userId];

  if (state.step === 'driver_broadcast') {
    userState[userId] = { step: 'driver_menu' };

    const photoObj = ctx.message.photo;
    const fileId = photoObj[photoObj.length - 1].file_id;
    const caption = ctx.message.caption || "";
    const fullCaption = `📢 <b>Haydovchidan e'lon:</b>\n\n${caption}`;

    const inlineKeyboard = Markup.inlineKeyboard([
      [Markup.button.url('Reklama guruhi 📢', ADS_GROUP_URL)]
    ]);

    try {
      await bot.telegram.sendPhoto(OBDIY_CHANNEL_ID, fileId, { caption: fullCaption, parse_mode: 'HTML', ...inlineKeyboard });
      await bot.telegram.sendPhoto(ADS_GROUP_ID, fileId, { caption: fullCaption, parse_mode: 'HTML', ...inlineKeyboard });
      await ctx.reply("✅ Rasmli reklamangiz yuborildi!", getDriverMenu(lang));
    } catch (e) {
      await ctx.reply(`❌ Xatolik: ${e.message}`, getDriverMenu(lang));
    }
  }
});

bot.action('check_sub_main', async (ctx) => {
  const userId = ctx.from.id;
  const lang = await getUserLang(userId);
  const t = langData[lang];
  const isSubscribed = await checkChannelSubscription(userId);
  
  if (isSubscribed) {
    await ctx.answerCbQuery(t.sub_success);
    userState[userId] = { step: 'choose_role' };
    try {
      await ctx.editMessageText(t.sub_success);
    } catch (err) {}
    return ctx.reply(t.choose_role, Markup.keyboard([
      [t.client, t.driver]
    ]).resize());
  } else {
    await ctx.answerCbQuery(t.sub_error, { show_alert: true });
  }
});

bot.on('contact', async (ctx) => {
  const userId = ctx.from.id;
  const lang = await getUserLang(userId);
  const state = userState[userId];

  if (state && state.step === 'book_phone') {
    state.phone = ctx.message.contact.phone_number;
    await finalizeBooking(ctx, userId, state, lang);
  } else if (state && state.step === 'parcel_phone') {
    state.phone = ctx.message.contact.phone_number;
    await finalizeParcel(ctx, userId, state, lang);
  }
});

async function finalizeBooking(ctx, userId, state, lang) {
  const t = langData[lang] || langData['uz'];
  db.run(`INSERT INTO bookings (user_id, route, passengers, total_price, fullname, phone, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [userId, state.route, state.passengers, state.totalPrice, state.fullname, state.phone, new Date().toISOString()],
    async () => {
      userState[userId] = { step: 'client_menu' };
      await ctx.reply(t.booking_success, getClientMenu(lang));
      
      let fromPlace = state.route.includes("Namangandan") || state.route.includes("Намангана") ? "Namangandan" : "Toshkentdan";
      let toPlace = fromPlace === "Namangandan" ? "Toshkentga" : "Namanganga";

      const clientUsername = ctx.from.username ? `@${ctx.from.username}` : 'Mavjud emas';
      
      const messageText = `
<b>🚖 YANGI YO'LOVCHI ZAKAZI</b>
━━━━━━━━━━━━━━━━━━━
<b>📍 Yo'nalish:</b> ${fromPlace} ➡️ ${toPlace}
<b>👥 Odam soni:</b> ${state.passengers}
<b>👤 Buyurtmachi:</b> ${state.fullname}
<b>📞 Telefon:</b> <code>${state.phone}</code>
<b>💬 Telegram:</b> ${clientUsername}
━━━━━━━━━━━━━━━━━━━
<b>⏰ Vaqti:</b> ${new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}
`;

      const keyboardButtons = [];
      if (ctx.from.username) {
        keyboardButtons.push([Markup.button.url('👤 Mijoz bilan bog\'lanish (Lichka)', `https://t.me/${ctx.from.username}`)]);
      }
      keyboardButtons.push([Markup.button.url('👥 Haydovchilar guruhi', DRIVERS_GROUP_URL)]);

      const inlineKeyboard = Markup.inlineKeyboard(keyboardButtons);

      try {
        await bot.telegram.sendMessage(DRIVERS_GROUP_ID, messageText, { parse_mode: 'HTML', ...inlineKeyboard });
      } catch (e) {
        console.log("Zakaz yuborishda xatolik:", e.message);
      }
    }
  );
}

async function finalizeParcel(ctx, userId, state, lang) {
  const t = langData[lang] || langData['uz'];
  db.run(`INSERT INTO parcels (user_id, route, description, phone, created_at) VALUES (?, ?, ?, ?, ?)`,
    [userId, state.route, state.description, state.phone, new Date().toISOString()],
    async () => {
      userState[userId] = { step: 'client_menu' };
      await ctx.reply(t.parcel_success, getClientMenu(lang));
      
      let fromPlace = state.route.includes("Namangandan") || state.route.includes("Намангана") ? "Namangandan" : "Toshkentdan";
      let toPlace = fromPlace === "Namangandan" ? "Toshkentga" : "Namanganga";

      const clientUsername = ctx.from.username ? `@${ctx.from.username}` : 'Mavjud emas';

      const messageText = `
<b>📦 YANGI POCHTA ZAKAZI</b>
━━━━━━━━━━━━━━━━━━━
<b>📍 Yo'nalish:</b> ${fromPlace} ➡️ ${toPlace}
<b>📝 Tavsif:</b> ${state.description}
<b>📞 Telefon:</b> <code>${state.phone}</code>
<b>💬 Telegram:</b> ${clientUsername}
━━━━━━━━━━━━━━━━━━━
<b>⏰ Vaqti:</b> ${new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}
`;

      const keyboardButtons = [];
      if (ctx.from.username) {
        keyboardButtons.push([Markup.button.url('👤 Yuboruvchi bilan bog\'lanish', `https://t.me/${ctx.from.username}`)]);
      }
      keyboardButtons.push([Markup.button.url('👥 Haydovchilar guruhi', DRIVERS_GROUP_URL)]);

      const inlineKeyboard = Markup.inlineKeyboard(keyboardButtons);

      try {
        await bot.telegram.sendMessage(DRIVERS_GROUP_ID, messageText, { parse_mode: 'HTML', ...inlineKeyboard });
      } catch (e) {
        console.log("Pochta zakazini yuborishda xatolik:", e.message);
      }
    }
  );
}

bot.launch().then(() => {
    console.log('Bot muvaffaqiyatli ishga tushdi!');
});

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));