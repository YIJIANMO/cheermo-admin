import dbConnect from '../../../lib/mongodb';
import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema({
  name: String, email: String, phone: String, company: String, 
  content: String, isRead: { type: Boolean, default: false }
}, { timestamps: true });

const Message = mongoose.models.Message || mongoose.model('Message', MessageSchema);

export default async function handler(req, res) {
  await dbConnect();
  if (req.method === 'GET') {
    const messages = await Message.find({}).sort({ createdAt: -1 });
    const unreadCount = await Message.countDocuments({ isRead: false });
    return res.status(200).json({ success: true, data: messages, unreadCount });
  }
  if (req.method === 'PUT') {
    await Message.findByIdAndUpdate(req.body.id, { isRead: true });
    return res.status(200).json({ success: true });
  }
  if (req.method === 'DELETE') {
    await Message.findByIdAndDelete(req.query.id);
    return res.status(200).json({ success: true });
  }
}
