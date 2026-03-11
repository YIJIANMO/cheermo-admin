const mongoose = require('mongoose');
async function run() {
  await mongoose.connect('mongodb://127.0.0.1:27017/cheermo');
  try {
    // 强制删除所有关于 products 的旧索引
    await mongoose.connection.db.collection('products').dropIndexes();
    console.log("✅ 已成功清理旧索引！");
  } catch (e) {
    console.log("ℹ️ 索引本就为空，无需清理");
  }
  process.exit();
}
run();
