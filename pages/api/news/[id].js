import dbConnect from '../../../lib/mongodb';
import News from '../../../models/News';

export default async function handler(req, res) {
  await dbConnect();
  const { id } = req.query;

  switch (req.method) {
    case 'GET':
      try {
        const newsItem = await News.findById(id);
        if (!newsItem) return res.status(404).json({ success: false });
        res.status(200).json({ success: true, data: newsItem });
      } catch (error) {
        res.status(400).json({ success: false });
      }
      break;
    case 'PUT':
      try {
        const newsItem = await News.findByIdAndUpdate(id, req.body, { new: true });
        res.status(200).json({ success: true, data: newsItem });
      } catch (error) {
        res.status(400).json({ success: false });
      }
      break;
    case 'DELETE':
      try {
        await News.deleteOne({ _id: id });
        res.status(200).json({ success: true, data: {} });
      } catch (error) {
        res.status(400).json({ success: false });
      }
      break;
    default:
      res.status(400).json({ success: false });
      break;
  }
}
