import mongoose from 'mongoose';

const SiteConfigSchema = new mongoose.Schema({
  moduleName: { type: String, required: true }, // 如: 'HomeHero', 'NavItems'
  language: { type: String, required: true },   // '1' 到 '7'
  data: { type: mongoose.Schema.Types.Mixed, default: {} } // 存放灵活的 JSON 数据
}, { 
  timestamps: true 
});

// 确保每种语言的每个模块只有一个唯一配置
SiteConfigSchema.index({ moduleName: 1, language: 1 }, { unique: true });

export default mongoose.models.SiteConfig || mongoose.model('SiteConfig', SiteConfigSchema);
