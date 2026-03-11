const { MongoClient } = require('mongodb');
const uri = "mongodb://127.0.0.1:27017/cheermo";
const client = new MongoClient(uri);

async function run() {
  await client.connect();
  const db = client.db();
  
  console.log("=== 🔍 步骤 3：分类匹配检查 ===");
  const config = await db.collection('siteconfigs').findOne({ moduleName: 'product_series' });
  const list = config?.data?.globalData?.list || config?.data?.data?.globalData?.list || [];
  
  console.log(`列表中共有 ${list.length} 个分类。`);
  const wrapItems = list.filter(item => String(item.categoryId) === "4");
  console.log(`categoryId 为 "4" 的条目数量: ${wrapItems.length}`);
  
  if (wrapItems.length > 0) {
    console.log("改色膜样本条目:", JSON.stringify(wrapItems[0]));
  }
  
  const ppfItems = list.filter(item => String(item.categoryId) === "1");
  console.log(`categoryId 为 "1" (漆面保护膜) 的条目数量: ${ppfItems.length}`);
  
  await client.close();
}
run();
