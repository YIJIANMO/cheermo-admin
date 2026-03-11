const { MongoClient } = require('mongodb');
const uri = "mongodb://127.0.0.1:27017/cheermo";
const client = new MongoClient(uri);

async function run() {
  await client.connect();
  const db = client.db();
  
  console.log("=== 🔍 步骤 2：配置表嵌套深度检查 ===");
  const config = await db.collection('siteconfigs').findOne({ moduleName: 'product_series' });
  
  if (config) {
    console.log("文档存在。顶级字段有:", Object.keys(config));
    console.log("data 字段下的内容:", Object.keys(config.data || {}));
    if (config.data?.globalData) {
      console.log("✅ 路径 data.globalData 存在，符合代码要求");
    } else if (config.data?.data?.globalData) {
      console.log("❌ 路径是 data.data.globalData，代码无法直接读取！");
    }
  } else {
    console.log("❌ 未找到 product_series 配置文档");
  }
  await client.close();
}
run();
