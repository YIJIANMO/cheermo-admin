const { MongoClient } = require('mongodb');
const uri = "mongodb://127.0.0.1:27017/cheermo";
const client = new MongoClient(uri);

async function run() {
  try {
    await client.connect();
    const db = client.db();
    
    // 1. 查改色膜产品
    const wrapProduct = await db.collection('products').findOne({ category: { $in: ["4", 4] } });
    console.log("\n--- [产品表采样] ---");
    if (wrapProduct) {
      console.log("找到改色膜产品:", wrapProduct.name);
      console.log("category 字段值:", wrapProduct.category, "(类型:", typeof wrapProduct.category, ")");
      console.log("series 字段值:", wrapProduct.series);
    } else {
      console.log("❌ 没找到分类为 4 的产品！");
    }

    // 2. 查系列配置
    const config = await db.collection('siteconfigs').findOne({ moduleName: 'product_series' });
    console.log("\n--- [配置表采样] ---");
    if (config) {
      console.log("配置文档 ID:", config._id);
      // 检查嵌套层级
      const list = config.data?.globalData?.list || config.data?.data?.globalData?.list;
      if (list) {
        console.log("找到系列列表，长度:", list.length);
        console.log("列表第一个样本:", JSON.stringify(list[0]));
        const wrapSeries = list.filter(s => String(s.categoryId) === "4");
        console.log("改色膜(4)下的系列数量:", wrapSeries.length);
      } else {
        console.log("❌ 没找到 list 数组，请检查嵌套路径！");
        console.log("完整 data 结构:", JSON.stringify(config.data).substring(0, 200));
      }
    } else {
      console.log("❌ 没找到 moduleName 为 product_series 的配置！");
    }

  } finally {
    await client.close();
  }
}
run();
