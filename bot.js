const { Telegraf, Markup } = require('telegraf');
const sqlite3 = require('sqlite3').verbose();

const BOT_TOKEN = process.env.BOT_TOKEN || "8923561969:AAELBftxJNjVgwuuueFHXQMjpmbNHePb4ow";
const ADMIN_ID = 867717817;

const OBDIY_CHANNEL_ID = "-1004233404369";
const OBDIY_CHANNEL_URL = "https://t.me/namangan_toshkent_vip";
const DRIVERS_GROUP_ID = "-1004389154865";
const DRIVERS_GROUP_URL = "https://t.me/namangan_toshkent_vip_chat";
const ADS_GROUP_ID = "-1004428707346"; // Reklama guruhi ID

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

    benefits_text: "-------------------------------\n\n- odam - Kelishiladi\n\n- pochta - Kelishiladi\n\n-------------------------------",
    back_to_menu: "Bosh menyu"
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

function getAdminMenu() {
  return Markup.keyboard([
    ["📊 Statistika", "📢 Reklama tarqatish"],
    ["🔙 Chiqish"]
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

// 👑 ADMIN COMMAND
bot.command('admin', async (ctx) => {
  const userId = ctx.from.id;
  if (userId === ADMIN_ID) {
    userState[userId] = { step: 'admin_panel' };
    return ctx.reply("👑 Admin panelga xush kelibsiz:", getAdminMenu());
  } else {
    return ctx.reply("❌ Sizda bu buyruqdan foydalanish huquqi yo'q.");
  }
});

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

  // 👑 ADMIN PANEL LOGIKASI
  if (userId === ADMIN_ID) {
    if (text === "👑 Admin Panel") {
      userState[userId] = { step: 'admin_panel' };
      return ctx.reply("👑 Admin panel:", getAdminMenu());
    }

    if (state.step === 'admin_panel') {
      if (text === "📊 Statistika") {
        db.get(`SELECT COUNT(*) as count FROM users`, (err, row) => {
          const totalUsers = row ? row.count : 0;
          db.get(`SELECT COUNT(*) as count FROM bookings`, (err2, row2) => {
            const totalBookings = row2 ? row2.count : 0;
            return ctx.reply(`📊 **Bot Statistikasi:**\n\n👤 Jami foydalanuvchilar: ${totalUsers} ta\n🚖 Jami zakazlar: ${totalBookings} ta`, { parse_mode: 'HTML' });
          });
        });
        return;
      }

      if (text === "📢 Reklama tarqatish") {
        userState[userId] = { step: 'admin_broadcast_wait' };
        return ctx.reply("✍️ Asosiy kanalga, reklama guruhiga va barcha foydalanuvchilarga yubormoqchi bo'lgan e'loningizni yuboring:", Markup.keyboard([["🔙 Chiqish"]]).resize());
      }

      if (text === "🔙 Chiqish") {
        userState[userId] = { step: 'choose_role' };
        return ctx.reply("Admin paneldan chiqildi.", Markup.keyboard([["O'zbekcha 🇺🇿"]]).resize());
      }
    }

    if (state.step === 'admin_broadcast_wait') {
      if (text === "🔙 Chiqish" || text === "🔙 Chixish") {
        userState[userId] = { step: 'admin_panel' };
        return ctx.reply("Admin panel:", getAdminMenu());
      }

      userState[userId] = { step: 'admin_panel' };
      ctx.reply("⏳ E'lon kanalga, reklama guruhiga va foydalanuvchilarga tarqatilmoqda...");

      // 1. Asosiy kanalga yuborish
      try {
        await bot.telegram.sendMessage(OBDIY_CHANNEL_ID, text, { parse_mode: 'HTML' });
      } catch (e) {
        console.log("Kanalga yuborishda xato:", e.message);
      }

      // 2. Reklama guruhiga yuborish
      try {
        await bot.telegram.sendMessage(ADS_GROUP_ID, text, { parse_mode: 'HTML' });
      } catch (e) {
        console.log("Reklama guruhiga yuborishda xato:", e.message);
      }

      // 3. Barcha bot foydalanuvchilariga tarqatish
      db.all(`SELECT id FROM users`, async (err, rows) => {
        if (err || !rows) return ctx.reply("Foydalanuvchilar topilmadi.");
        
        let success = 0;
        let failed = 0;

        for (const row of rows) {
          try {
            await bot.telegram.sendMessage(row.id, text, { parse_mode: 'HTML' });
            success++;
          } catch (e) {
            failed++;
          }
        }
        await ctx.reply(`✅ E'lon muvaffaqiyatli tarqatildi!\n\n• Asosiy kanal & Reklama guruhi: yuborildi\n• Foydalanuvchilar: ${success} ta\n• Xatolik: ${failed} ta`, getAdminMenu());
      });
      return;
    }
  }

  if (state.step === 'choose_language') {
    let lang = 'uz';
    if (text.includes("Русский")) lang = 'ru';
    if (text.includes("English")) lang = 'en';

    db.run(`UPDATE users SET language = ? WHERE id = ?`, [lang, userId]);
    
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
      
      const adTemplate = 
        "<b>🚗 HAYDOVCHI E'LONI</b>\n\n" +
        "<b>📍 Yo'nalish:</b> Namangan ➡️ Toshkent\n" +
        "<b>⏰ Vaqti:</b> 07:00 da\n" +
        "<b>💺 Bo'sh joylar:</b> 3 ta\n" +
        "<b>📞 Tel:</b> +998901234567";

      return ctx.reply(`✍️ Marhamat, o'z e'loningizni yuboring (Namuna):\n\n${adTemplate}`, {
        parse_mode: 'HTML',
        ...Markup.keyboard([[t.back_to_menu]]).resize()
      });
    }
  }

  if (state.step === 'driver_broadcast') {
    userState[userId] = { step: 'driver_menu' };
    await sendDriverAd(ctx, userId, text, null, lang);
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

// Admin rasmli e'lon tashlasa ham barcha joyga tarqatish
bot.on('photo', async (ctx) => {
  const userId = ctx.from.id;
  const lang = await getUserLang(userId);

  if (!userState[userId]) userState[userId] = { step: 'idle' };
  const state = userState[userId];

  if (userId === ADMIN_ID && state.step === 'admin_broadcast_wait') {
    userState[userId] = { step: 'admin_panel' };
    const photoObj = ctx.message.photo;
    const fileId = photoObj[photoObj.length - 1].file_id;
    const caption = ctx.message.caption || "";

    ctx.reply("⏳ Rasmli e'lon kanalga, reklama guruhiga va foydalanuvchilarga tarqatilmoqda...");

    // 1. Asosiy kanalga yuborish
    try {
      await bot.telegram.sendPhoto(OBDIY_CHANNEL_ID, fileId, { caption: caption, parse_mode: 'HTML' });
    } catch (e) {
      console.log("Kanalga rasm yuborishda xato:", e.message);
    }

    // 2. Reklama guruhiga yuborish
    try {
      await bot.telegram.sendPhoto(ADS_GROUP_ID, fileId, { caption: caption, parse_mode: 'HTML' });
    } catch (e) {
      console.log("Reklama guruhiga rasm yuborishda xato:", e.message);
    }

    // 3. Foydalanuvchilarga yuborish
    db.all(`SELECT id FROM users`, async (err, rows) => {
      if (err || !rows) return ctx.reply("Foydalanuvchilar topilmadi.");
      
      let success = 0;
      let failed = 0;

      for (const row of rows) {
        try {
          await bot.telegram.sendPhoto(row.id, fileId, { caption: caption, parse_mode: 'HTML' });
          success++;
        } catch (e) {
          failed++;
        }
      }
      await ctx.reply(`✅ Rasmli e'lon tarqatildi!\n\nMuvaffaqiyatli: ${success} ta\nXatolik: ${failed} ta`, getAdminMenu());
    });
    return;
  }

  if (state.step === 'driver_broadcast') {
    userState[userId] = { step: 'driver_menu' };

    const photoObj = ctx.message.photo;
    const fileId = photoObj[photoObj.length - 1].file_id;
    const caption = ctx.message.caption || "";

    await sendDriverAd(ctx, userId, caption, fileId, lang);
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

async function sendDriverAd(ctx, userId, adText, fileId, lang) {
  let driverChatUrl = `https://t.me/namangan_toshkent_vip_chat`;
  if (ctx.from.username) {
    driverChatUrl = `https://t.me/${ctx.from.username}`;
  }

  const inlineKeyboard = Markup.inlineKeyboard([
    [Markup.button.url('Shafyor lichkasiga yozish 👤', driverChatUrl)]
  ]);

  let successMsg = "✅ E'loningiz yuborildi!";

  try {
    if (fileId) {
      await bot.telegram.sendPhoto(OBDIY_CHANNEL_ID, fileId, { caption: adText, parse_mode: 'HTML', ...inlineKeyboard });
    } else {
      await bot.telegram.sendMessage(OBDIY_CHANNEL_ID, adText, { parse_mode: 'HTML', ...inlineKeyboard });
    }
  } catch (err) {
    console.log("Asosiy kanalga yuborishda xato:", err.message);
  }

  try {
    if (fileId) {
      await bot.telegram.sendPhoto(ADS_GROUP_ID, fileId, { caption: adText, parse_mode: 'HTML', ...inlineKeyboard });
    } else {
      await bot.telegram.sendMessage(ADS_GROUP_ID, adText, { parse_mode: 'HTML', ...inlineKeyboard });
    }
    successMsg = "✅ E'loningiz kanalga va reklama guruhiga muvaffaqiyatli yuborildi!";
  } catch (err) {
    console.log("Reklama guruhiga yuborishda xato:", err.message);
    successMsg = "⚠️ E'lon kanalga ketdi, lekin reklama guruhiga yuborilmadi.";
  }

  await ctx.reply(successMsg, getDriverMenu(lang));
}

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