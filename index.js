const { connectDB } = require("./db");
const { parseOlx } = require("./parser");

(async () => {
  try {
    await connectDB();
    await parseOlx();
    console.log("Готово!");
    process.exit();
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();
