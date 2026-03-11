import dbConnect from '../../../lib/mongodb';
import Inquiry from '../../../models/Inquiry';

export default async function handler(req, res) {
  await dbConnect();
  if (req.method === 'GET') {
    const inquiries = await Inquiry.find({}).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: inquiries });
  }
  if (req.method === 'POST') {
    // 供未来前台调用的接收接口
    try {
      const inquiry = await Inquiry.create(req.body);
      res.status(201).json({ success: true, data: inquiry });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }
}
