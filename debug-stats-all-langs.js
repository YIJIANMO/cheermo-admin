const mongoose = require('mongoose');
async function run() {
  await mongoose.connect('mongodb://127.0.0.1:27017/cheermo');
  const SiteConfig = mongoose.models.SiteConfig || mongoose.model('SiteConfig', new mongoose.Schema({}, { strict: false }));
  
  const results = await SiteConfig.find({ moduleName: 'home_blocks' }).lean();
  console.log("--- 7国语言实力背书统计存储现状 ---");
  results.forEach(res => {
    console.log(`语言 ID: ${res.language}`);
    console.log(JSON.stringify(res.data.stats, null, 2));
    console.log("----------------------------------");
  });
  process.exit();
}
run();
