const mongoose = require('mongoose');
async function check() {
  await mongoose.connect('mongodb://127.0.0.1:27017/cheermo');
  const SiteConfig = mongoose.models.SiteConfig || mongoose.model('SiteConfig', new mongoose.Schema({}, { strict: false }));
  
  // 查找中文版的首页配置
  const data = await SiteConfig.findOne({ moduleName: 'home_blocks', language: '1' });
  console.log("--- 中文版(Language 1) 原始数据结构 ---");
  if (data) {
    console.log(JSON.stringify(data.data.stats, null, 2));
  } else {
    console.log("未找到数据记录");
  }
  process.exit();
}
check();
