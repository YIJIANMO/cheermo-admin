import dbConnect from '../../../lib/mongodb';
import Product from '../../../models/Product';

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === 'POST') {
    const { slug, globalData, langData } = req.body;
    try {
      const languages = ['1','2','3','4','5','6','7'];
      const promises = languages.map(langId => {
        const fields = langData[langId] || { name: '', desc: '' };
        return Product.findOneAndUpdate(
          { slug: String(slug), language: String(langId) },
          { 
            $set: {
              slug: String(slug),
              language: String(langId),
              category: String(globalData.category || '1'),
              series: globalData.series || '',      // 🌟 修正：从 globalData 存入
              order: Number(globalData.order || 0), // 🌟 新增：存入排序字段
              image: globalData.image || '',
              gallery: globalData.gallery || [],
              specs: globalData.specs || [],
              name: fields.name || '',
              desc: fields.desc || ''               // 🌟 系列移出语言包
            }
          },
          { upsert: true, new: true }
        );
      });
      await Promise.all(promises);
      return res.status(200).json({ success: true });
    } catch (e) {
      return res.status(500).json({ success: false, error: e.message });
    }
  } 
  
  else if (req.method === 'GET') {
    try {
      const rawProducts = await Product.find({}).sort({ updatedAt: -1 });
      const grouped = rawProducts.reduce((acc, item) => {
        const s = item.slug;
        if (!acc[s]) {
          acc[s] = {
            slug: s,
            global: { 
              category: item.category, 
              series: item.series || '',            // 🌟 修正：加入全局返回
              order: item.order || 0,               // 🌟 修正：加入排序返回
              image: item.image, 
              gallery: item.gallery, 
              specs: item.specs 
            },
            langs: {}
          };
        }
        acc[s].langs[String(item.language)] = {
          name: item.name || '',
          desc: item.desc || ''
        };
        return acc;
      }, {});
      return res.status(200).json({ success: true, data: Object.values(grouped) });
    } catch (error) {
      return res.status(500).json({ success: false });
    }
  }

  else if (req.method === 'DELETE') {
    const { slug } = req.query;
    await Product.deleteMany({ slug });
    res.status(200).json({ success: true });
  }
}
