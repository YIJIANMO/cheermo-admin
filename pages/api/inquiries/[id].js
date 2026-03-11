import dbConnect from '../../../lib/mongodb';
import Inquiry from '../../../models/Inquiry';

export default async function handler(req, res) {
  await dbConnect();
  const { id } = req.query;

  if (req.method === 'PUT') {
    try {
      const inquiry = await Inquiry.findByIdAndUpdate(id, req.body, { new: true });
      res.status(200).json({ success: true, data: inquiry });
    } catch (error) {
      res.status(400).json({ success: false });
    }
  } else if (req.method === 'DELETE') {
    try {
      await Inquiry.deleteOne({ _id: id });
      res.status(200).json({ success: true });
    } catch (error) {
      res.status(400).json({ success: false });
    }
  }
}
