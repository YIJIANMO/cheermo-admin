import dbConnect from '../../../lib/mongodb';
import mongoose from 'mongoose';

// 扩展字段，适配专业新闻管理
const NewsSchema = new mongoose.Schema({
  slug: { type: String, required: true },
  language: { type: String, required: true },
  globalData: {
    thumbnail: String,
    date: String,
    category: { type: String, default: 'News' },
    isFeatured: { type: Boolean, default: false },
    author: { type: String, default: 'Cheermo Official' }
  },
  langData: {
    title: String,
    content: String,
    seoTitle: String,
    seoDesc: String,
    seoKeywords: String
  }
}, { timestamps: true });

const News = mongoose.models.News || mongoose.model('News', NewsSchema);

export default async function handler(req, res) {
  await dbConnect();
  
  if (req.method === 'GET') {
    const list = await News.find({}).sort({ 'globalData.date': -1 });
    const grouped = list.reduce((acc, curr) => {
      const key = curr.slug;
      if (!acc[key]) acc[key] = { slug: key, global: curr.globalData, langs: {} };
      acc[key].langs[curr.language] = curr.langData;
      return acc;
    }, {});
    return res.status(200).json({ success: true, data: Object.values(grouped) });
  }

  if (req.method === 'POST') {
    const { slug, globalData, langData } = req.body;
    const LANGUAGES = ['1','2','3','4','5','6','7'];
    
    const promises = LANGUAGES.map(langId => {
      return News.findOneAndUpdate(
        { slug: slug, language: langId },
        { 
          $set: { 
            globalData, 
            langData: langData[langId],
            slug,
            language: langId
          } 
        },
        { upsert: true, new: true }
      );
    });
    await Promise.all(promises);
    return res.status(200).json({ success: true });
  }

  if (req.method === 'DELETE') {
    await News.deleteMany({ slug: req.query.slug });
    return res.status(200).json({ success: true });
  }
}
