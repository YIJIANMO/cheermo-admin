import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
  slug: { type: String, required: true },
  language: { type: String, required: true }, 
  category: { type: String, required: true }, 
  name: { type: String, default: '' },        
  series: { type: String, default: '' },      
  order: { type: Number, default: 0 }, 
  desc: { type: String, default: '' },
  image: { type: String, default: '' },
  gallery: [{ type: String }],
  specs: [{ name: String, value: String }]
}, { timestamps: true });

// 🌟 核心：建立复合唯一索引，允许同一个 slug 存在 7 种语言记录
ProductSchema.index({ slug: 1, language: 1 }, { unique: true });

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);
