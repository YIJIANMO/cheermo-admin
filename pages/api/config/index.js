import dbConnect from '../../../lib/mongodb';
import SiteConfig from '../../../models/SiteConfig';

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === 'GET') {
    const { moduleName, lang } = req.query;
    try {
      // 如果指定了模块名和语言，返回单条数据；否则返回该语言的所有配置
      const filter = { language: lang || '1' };
      if (moduleName) filter.moduleName = moduleName;
      
      const configs = await SiteConfig.find(filter);
      res.status(200).json({ success: true, data: moduleName ? configs[0] : configs });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  if (req.method === 'POST') {
    const { moduleName, language, data } = req.body;
    try {
      // 核心逻辑：如果存在就更新，不存在就创建 (Upsert)
      const config = await SiteConfig.findOneAndUpdate(
        { moduleName, language },
        { data },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
      res.status(200).json({ success: true, data: config });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }
}
