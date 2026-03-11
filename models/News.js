import mongoose from 'mongoose';

const NewsSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true }, // 用于 URL，比如 new-factory-opening
  language: { type: String, required: true },
  excerpt: { type: String }, // 新闻列表展示的简短摘要
  content: { type: String, required: true }, // 新闻正文 (支持 HTML/富文本)
  image: { type: String }, // 封面大图
  date: { type: Date, default: Date.now } // 发布日期
}, { 
  timestamps: true 
});

export default mongoose.models.News || mongoose.model('News', NewsSchema);
