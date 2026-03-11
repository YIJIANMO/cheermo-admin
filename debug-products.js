const mongoose = require('mongoose');
const MONGODB_URI = 'mongodb://127.0.0.1:27017/cheermo';

async function debug() {
  await mongoose.connect(MONGODB_URI);
  const Product = mongoose.models.Product || mongoose.model('Product', new mongoose.Schema({}, { strict: false }));
  
  const all = await Product.find({}).limit(5).lean();
  console.log("--- 数据库前 5 条记录原始数据 ---");
  console.log(JSON.stringify(all, null, 2));
  
  const unNamed = await Product.find({ name: { $in: [null, "", undefined] } });
  console.log("\n--- 异常排查 ---");
  console.log("总数:", await Product.countDocuments());
  console.log("没有名字(name)的记录数:", unNamed.length);
  
  const langStats = await Product.aggregate([{ $group: { _id: "$language", count: { $sum: 1 } } }]);
  console.log("各语言分布状况:", langStats);

  process.exit();
}
debug();
