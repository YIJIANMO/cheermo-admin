import dbConnect from '../../../lib/mongodb';
import mongoose from 'mongoose';

const SiteConfig = mongoose.models.SiteConfig || mongoose.model('SiteConfig', new mongoose.Schema({}, {strict: false}));

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === 'GET') {
    try {
      const doc = await SiteConfig.findOne({ moduleName: 'settings_smart' }).lean();
      // 🌟 核心修复：直接把 doc.data 传给前台，剥离 _id 和 moduleName 外壳
      const payload = doc ? (doc.data || {}) : {};
      return res.status(200).json({ success: true, data: payload });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const { globalData, langData } = req.body;
      await SiteConfig.findOneAndUpdate(
        { moduleName: 'settings_smart' },
        { data: { globalData, langData } },
        { upsert: true, new: true }
      );
      return res.status(200).json({ success: true });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  res.status(405).json({ message: 'Method Not Allowed' });
}
