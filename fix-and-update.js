const mongoose = require('mongoose');
async function run() {
  await mongoose.connect('mongodb://127.0.0.1:27017/cheermo');
  try {
    // 清理旧的索引冲突
    await mongoose.connection.db.collection('products').dropIndexes();
    console.log("✅ 旧索引已清理");
  } catch (e) {}
  process.exit();
}
run();
