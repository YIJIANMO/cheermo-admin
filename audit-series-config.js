const { MongoClient } = require('mongodb');
const uri = "mongodb://127.0.0.1:27017/cheermo";
const client = new MongoClient(uri);

async function run() {
  try {
    await client.connect();
    const db = client.db();
    
    console.log("=== 🔍 正在调取全站系列配置表 (siteconfigs) ===");
    const config = await db.collection('siteconfigs').findOne({ moduleName: 'product_series' });
    
    if (!config) {
      console.log("❌ 错误：未找到 moduleName 为 'product_series' 的配置文档！");
      return;
    }

    const list = config.data?.globalData?.list || [];
    console.log(`📊 配置表中总共有 ${list.length} 个子系列`);

    // 1. 查看漆面保护膜 (ID: 1) 的配置情况
    const cat1Series = list.filter(s => String(s.categoryId) === "1");
    console.log("\n--- [对照组：漆面保护膜 (Category 1)] ---");
    if (cat1Series.length > 0) {
      console.log(`✅ 找到 ${cat1Series.length} 个系列选项卡`);
      console.log(`样本数据结构:`, JSON.stringify(cat1Series[0]));
    } else {
      console.log("⚠️ 警告：配置表中竟然也没有 Category 1 的系列！");
    }

    // 2. 查看改色膜 (ID: 4) 的配置情况
    const cat4Series = list.filter(s => String(s.categoryId) === "4");
    console.log("\n--- [实验组：改色膜 (Category 4)] ---");
    if (cat4Series.length > 0) {
      console.log(`✅ 找到 ${cat4Series.length} 个系列选项卡`);
      console.log(`样本数据结构:`, JSON.stringify(cat4Series[0]));
    } else {
      console.log("❌ 没找到 Category 4 的系列选项卡配置！这就是不显示的原因。");
    }

    // 3. 抽查产品表中的数据
    console.log("\n--- [产品表字段抽查] ---");
    const sampleProduct = await db.collection('products').findOne({ category: "4" });
    if (sampleProduct) {
      console.log(`改色膜产品字段: name=${sampleProduct.name}, series=${sampleProduct.series}, category=${sampleProduct.category}`);
    }

    console.log("\n结论建议：");
    if (cat4Series.length === 0) {
      console.log("💡 原因已明确：配置表 'product_series' 中缺少 categoryId 为 '4' 的条目。我们需要把改色膜的系列手动或自动填入该配置文档。");
    } else {
      console.log("💡 两个大类的配置都有，请对比 categoryId 的类型 (是 '4' 还是 4) 是否一致。");
    }

  } finally {
    await client.close();
  }
}
run();
