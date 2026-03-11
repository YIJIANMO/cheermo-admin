import mongoose from 'mongoose';

const InquirySchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  company: { type: String },
  message: { type: String, required: true },
  status: { type: String, default: 'unread' } // unread (未读) 或 read (已读)
}, { 
  timestamps: true 
});

export default mongoose.models.Inquiry || mongoose.model('Inquiry', InquirySchema);
