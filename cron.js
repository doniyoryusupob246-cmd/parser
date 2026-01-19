const cron = require("node-cron");
const { parseOlx } = require("./parser");

function startCron() {
  cron.schedule("*/2 * * * *", async () => {
    console.log("Парсю свежие объявления...");
    await parseOlx();
  });
}

module.exports = { startCron };
