import dbConnect from '../../../lib/mongodb';
import SiteConfig from '../../../models/SiteConfig';

export default async function handler(req, res) {
  await dbConnect();
  if (req.method === 'GET') {
    const configs = await SiteConfig.find({ moduleName: req.query.key });
    const langData = {}; let globalData = {};
    configs.forEach(c => {
      langData[c.language] = c.data;
      if(c.language === '1') globalData = c.data;
    });
    return res.status(200).json({ success: true, data: { globalData, langData } });
  } 

  if (req.method === 'POST') {
    const { key, globalData, langData } = req.body;
    try {
      const languages = ['1','2','3','4','5','6','7'];
      const promises = languages.map(langId => {
        const fields = langData[langId] || {};
        
        // 🌟 深度合并逻辑：确保任何自定义模块都不会丢数据
        const mergedData = JSON.parse(JSON.stringify(globalData));

        if (globalData.stats) mergedData.stats = globalData.stats.map((s, i) => ({ val: s.val || '', label: (fields.stats && fields.stats[i]) ? fields.stats[i].label : '' }));
        if (globalData.items) mergedData.items = globalData.items.map((g, i) => ({ link: g.link || '', title: (fields.items && fields.items[i]) ? fields.items[i].title : '' }));
        if (globalData.banners) mergedData.banners = globalData.banners.map((b, i) => ({ ...b, ...(fields.banners?.[i] || {}) }));
        if (globalData.showcase) mergedData.showcase = globalData.showcase.map((s, i) => ({ ...s, ...(fields.showcase?.[i] || {}) }));

        // 🌟 关键修复：把你在品牌单页填写的 factory 和 contact 对象完整并入！
        if (fields.factory) mergedData.factory = { ...mergedData.factory, ...fields.factory };
        if (fields.contact) mergedData.contact = { ...mergedData.contact, ...fields.contact };

        return SiteConfig.findOneAndUpdate(
          { moduleName: key, language: langId },
          { moduleName: key, language: langId, data: mergedData },
          { upsert: true, new: true }
        );
      });
      await Promise.all(promises);
      return res.status(200).json({ success: true });
    } catch (e) { return res.status(500).json({ success: false, error: e.message }); }
  }
}
