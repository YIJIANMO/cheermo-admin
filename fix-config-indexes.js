const mongoose = require('mongoose');
async function run() {
  await mongoose.connect('mongodb://127.0.0.1:27017/cheermo');
  try {
    const collection = mongoose.connection.db.collection('siteconfigs');
    // 1. 删除所有旧索引
    await collection.dropIndexes();
    console.log("✅ 已清理 siteconfigs 的旧索引");
    
    // 2. 建立正确的复合唯一索引：允许同一个模块名存在 7 种语言
    await collection.createIndex({ moduleName: 1, language: 1 }, { unique: true });
    console.log("✅ 已建立复合唯一索引 { moduleName, language }");
  } catch (e) {
    console.log("ℹ️ 提示:", e.message);
  }
  process.exit();
}
run();
