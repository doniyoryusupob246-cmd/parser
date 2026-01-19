const TelegramBot = require('node-telegram-bot-api');
const { parseOlx } = require('./parser');
const { connectDB, Ad } = require('./db');
const { startCron } = require('./cron');

const token = '8341023118:AAGgsKkQe8FxFE-QpsINX-_D_R1K5HGFoKE';

// (async () => {
//   await connectDB();
//   console.log('DB connected');

//   await parseOlx();
//   console.log('OLX parsed');

//   const bot = new TelegramBot(token, { polling: true });

//   console.log('Bot started');

//   bot.onText(/\/start/, (msg) => {
//     bot.sendMessage(msg.chat.id, 'Привет! Я нахожу квартиры с OLX.\n\nНапиши: /flats');
//   });
//   bot.onText(/\/flats/, async (msg) => {
//     try {
//       const flats = await parseOlx(0);

//       for (const flat of flats.slice(0, 5)) {
//         await bot.sendMessage(msg.chat.id, `🏠 ${flat.title}\n\n💰 ${flat.price}\n\n${flat.url}`);
//       }
//     } catch (e) {
//       console.log(e);
//       bot.sendMessage(msg.chat.id, 'Что-то пошло не так 😅');
//     }
//   });
// })();
const userOffsets = {};

(async () => {
  await connectDB();
  console.log('DB connected');

  // 🔥 Парсим ОДИН раз при старте
  await parseOlx(200);

  // ⏰ И дальше обновляем по крону
  startCron();

  const bot = new TelegramBot(token, { polling: true });
  console.log('Bot started');

  bot.onText(/\/start/, (msg) => {
    bot.sendMessage(msg.chat.id, 'Привет! Я нахожу квартиры с OLX 🏠\n\nНапиши: /flats');
  });

  bot.onText(/\/flats/, async (msg) => {
    try {
      const chatId = msg.chat.id;

      // если пользователь первый раз — начинаем с 0
      if (!userOffsets[chatId]) {
        userOffsets[chatId] = 0;
      }

      const limit = 10;
      const offset = userOffsets[chatId];

      const flats = await Ad.find().sort({ createdAt: -1 }).skip(offset).limit(limit);

      if (!flats.length) {
        return bot.sendMessage(chatId, 'Квартиры закончились 😅\nСкоро будут новые.');
      }

      for (const flat of flats) {
        await bot.sendMessage(
          chatId,
          `🏠 ${flat.title}\n\n💰 ${flat.price}\n📍 ${flat.rayon}\n\n${flat.url}`,
        );
      }

      // ⬅️ двигаем указатель
      userOffsets[chatId] += flats.length;
    } catch (e) {
      console.error(e);
      bot.sendMessage(msg.chat.id, 'Ошибка при загрузке квартир 😬');
    }
  });

  // bot.onText(/\/flats/, async (msg) => {
  //   try {
  //     // ✅ БЕРЁМ ИЗ БАЗЫ
  //     const flats = await Ad.find().sort({ createdAt: -1 }).limit(5);

  //     if (!flats.length) {
  //       return bot.sendMessage(msg.chat.id, 'Пока нет квартир 😕');
  //     }

  //     for (const flat of flats) {
  //       await bot.sendMessage(
  //         msg.chat.id,
  //         `🏠 ${flat.title}\n\n💰 ${flat.price}\n📍 ${flat.rayon}\n\n${flat.url}`,
  //       );
  //     }
  //   } catch (e) {
  //     console.error(e);
  //     bot.sendMessage(msg.chat.id, 'Ошибка при получении данных 😅');
  //   }
  // });
})();
