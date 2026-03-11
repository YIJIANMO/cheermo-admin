import dbConnect from '../../../lib/mongodb';
import News from '../../../models/News';

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === 'GET') {
    const { lang } = req.query;
    const filter = lang ? { language: lang } : {};
    const newsList = await News.find(filter).sort({ date: -1, createdAt: -1 });
    return res.status(200).json({ success: true, data: newsList });
  }

  if (req.method === 'POST') {
    try {
      const newsItem = await News.create(req.body);
      res.status(201).json({ success: true, data: newsItem });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }
}
